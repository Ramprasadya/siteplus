
import "dotenv/config";

import { setServers } from "node:dns";

import { Worker } from "bullmq";

import { createQueueConnection } from "@sitepulse/redis";

import {
  QUEUE_NAMES,
  JOB_NAMES,
} from "@sitepulse/queue";

import { processHttpCheck } from "./processors/http-check.processor";

import {
  startSchedulerReconciliation,
  stopSchedulerReconciliation,
} from "./services/scheduler-reconciliation";


import {
  startNotificationWorker,
  stopNotificationWorker,
} from "./workers/notification.worker";

import {
  closeEmailTransporter,
} from "./services/email.service";

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  setServers(dnsServers);
}

const connection = createQueueConnection("worker");

const worker = new Worker(
  QUEUE_NAMES.MONITORING,

  // BullMQ automatically provides the job parameter
  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job name:", job.name);
    console.log("Job data:", job.data);
startNotificationWorker();
    // Handle HTTP monitoring jobs
    if (job.name === JOB_NAMES.HTTP_CHECK) {
      return await processHttpCheck(job);
    }

    // Handle test jobs
    if (job.name === JOB_NAMES.TEST) {
      await new Promise((resolve) => {
        setTimeout(resolve, 2000);
      });

      return {
        success: true,
        message: "Test job processed successfully",
        processedAt: new Date().toISOString(),
      };
    }

    throw new Error(`Unknown job: ${job.name}`);
  },

  {
    connection,
    concurrency: 5,
  }
);

worker.on("ready", () => {
  console.log("SitePulse worker is ready");
});

worker.on("completed", (job, result) => {
  console.log(`Job ${job.id} completed`);
  console.log("Result:", result);
});

worker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

worker.on("error", (error) => {
  console.error("Worker error:", error.message);
});

let shuttingDown = false;

async function shutdown() {
  if (shuttingDown) return;
  await stopNotificationWorker();

closeEmailTransporter();

  shuttingDown = true;

  console.log("Shutting down worker...");

  await worker.close();
  await connection.quit();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

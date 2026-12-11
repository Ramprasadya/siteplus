import "dotenv/config";

import { setServers } from "node:dns";

import { Worker } from "bullmq";

import { createQueueConnection } from "@sitepulse/redis";

import {
  QUEUE_NAMES,
  JOB_NAMES,
  getMonitoringQueue,
  getNotificationQueue
} from "@sitepulse/queue";

import { Monitor } from "@sitepulse/database";

import {
  processHttpCheck,
} from "./processors/http-check.processor";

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

import {
  startNotificationDispatcher,
  stopNotificationDispatcher,
} from "./services/notification-dispatcher";

import { validateWorkerEnv } from "./config/env";

// ========================================
// DNS Configuration
// ========================================

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  setServers(dnsServers);

  console.log("DNS servers configured:", dnsServers);
}

// ========================================
// Redis Connection
// ========================================
validateWorkerEnv();
const connection = createQueueConnection("worker");

let shuttingDown = false;

// ========================================
// Monitoring Worker
// ========================================

const worker = new Worker(
  QUEUE_NAMES.MONITORING,

  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job name:", job.name);
    console.log("Job data:", job.data);

    // HTTP monitoring jobs
    if (job.name === JOB_NAMES.HTTP_CHECK) {
      return await processHttpCheck(job);
    }

    // Test jobs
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

// ========================================
// Monitoring Worker Events
// ========================================

worker.on("ready", () => {
  console.log("[Monitoring Worker] Ready");

  if (!shuttingDown) {
    startSchedulerReconciliation(60000);
  }
});

worker.on("completed", (job, result) => {
  console.log(`Job ${job.id} completed`);
  console.log("Result:", result);
});

worker.on("failed", (job, error) => {
  console.error(
    `Job ${job?.id} failed:`,
    error.message
  );
});

worker.on("error", (error) => {
  console.error(
    "[Monitoring Worker] Error:",
    error.message
  );
});

// ========================================
// Start Notification Worker
// ========================================

startNotificationWorker();
startNotificationDispatcher(10000);

// ========================================
// Graceful Shutdown
// ========================================

async function shutdown() {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log("Shutting down SitePulse worker...");

  try {
    await stopSchedulerReconciliation();

    await stopNotificationDispatcher();

    await worker.close();

    await stopNotificationWorker();

    closeEmailTransporter();

    await getMonitoringQueue().close();

    await getNotificationQueue().close();

    if (connection.status !== "end") {
      await connection.quit();
    }

    await Monitor.db.close();

    console.log("SitePulse worker stopped");

    process.exitCode = 0;

  } catch (error) {
    console.error("Shutdown failed:", error);

    process.exitCode = 1;
  }
}

// ========================================
// Process Signal Handlers
// ========================================

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
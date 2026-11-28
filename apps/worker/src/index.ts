import "dotenv/config";

import { Worker } from "bullmq";

import { createQueueConnection } from "@sitepulse/redis";

import {
  QUEUE_NAMES,
  JOB_NAMES,
} from "@sitepulse/queue";

const connection = createQueueConnection("worker");

const worker = new Worker(
  QUEUE_NAMES.MONITORING,

  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job name:", job.name);
    console.log("Job data:", job.data);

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

  shuttingDown = true;

  console.log("Shutting down worker...");

  await worker.close();
  await connection.quit();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
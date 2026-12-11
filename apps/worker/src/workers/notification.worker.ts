
import {
  Worker,
  UnrecoverableError,
} from "bullmq";

import {
  createQueueConnection,
} from "@sitepulse/redis";

import {
  QUEUE_NAMES,
  JOB_NAMES,
  type EmailJobData,
} from "@sitepulse/queue";

import {
  processEmailJob,
} from "../jobs/send-email";

let notificationWorker:
  Worker<EmailJobData> | null = null;

export function startNotificationWorker():
  Worker<EmailJobData> {

  if (notificationWorker) {
    return notificationWorker;
  }

  notificationWorker = new Worker<EmailJobData>(
    QUEUE_NAMES.NOTIFICATIONS,

    async (job) => {
      if (job.name === JOB_NAMES.SEND_EMAIL) {
        return processEmailJob(job);
      }

      throw new UnrecoverableError(
        `Unknown notification job: ${job.name}`
      );
    },

    {
      connection: createQueueConnection("worker"),

      concurrency: 3,

      limiter: {
        max: 10,
        duration: 1000,
      },
    }
  );

  notificationWorker.on("ready", () => {
    console.log("[Notification Worker] Ready");
  });

  notificationWorker.on("completed", (job) => {
    console.log(
      "[Notification Worker] Completed:",
      job.id
    );
  });

  notificationWorker.on("failed", (job, error) => {
    console.error(
      "[Notification Worker] Failed:",
      job?.id,
      error.message
    );
  });

  notificationWorker.on("error", (error) => {
    console.error(
      "[Notification Worker] Error:",
      error.message
    );
  });

  return notificationWorker;
}

export async function stopNotificationWorker():
  Promise<void> {

  if (!notificationWorker) {
    return;
  }

  await notificationWorker.close();

  notificationWorker = null;
}

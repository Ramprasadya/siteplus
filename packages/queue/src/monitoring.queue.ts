import { Queue } from "bullmq";
import { createQueueConnection } from "@sitepulse/redis";
import { QUEUE_NAMES } from "./constants";

let monitoringConnection:
  ReturnType<typeof createQueueConnection> | null = null;

const globalForQueue = globalThis as typeof globalThis & {
  monitoringQueue?: Queue;
};

export function getMonitoringQueue(): Queue {
  if (globalForQueue.monitoringQueue) {
    return globalForQueue.monitoringQueue;
  }

  const queue = new Queue(QUEUE_NAMES.MONITORING, {
    connection: createQueueConnection("producer"),

    defaultJobOptions: {
      attempts: 3,

      backoff: {
        type: "exponential",
        delay: 2000,
      },

      removeOnComplete: {
        count: 100,
      },

      removeOnFail: {
        count: 500,
      },
    },
  });

  queue.on("error", (error) => {
    console.error("Monitoring queue error:", error.message);
  });

  globalForQueue.monitoringQueue = queue;

  return queue;
}
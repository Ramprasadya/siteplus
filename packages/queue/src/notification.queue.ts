
import { Queue } from "bullmq";

import {
  createQueueConnection,
} from "@sitepulse/redis";

import {
  QUEUE_NAMES,
  JOB_NAMES,
} from "./constants";

export interface EmailJobData {
  to: string;

  event:
    | "incident.opened"
    | "incident.resolved";

  monitorName: string;
  monitorUrl: string;

  workspaceId: string;
  monitorId: string;

  statusCode: number | null;
  occurredAt: string;

  duration?: number | null;
  notificationId?: string;
}

let notificationQueue:
  Queue<EmailJobData> | null = null;

export function getNotificationQueue():
  Queue<EmailJobData> {

  if (!notificationQueue) {
    notificationQueue = new Queue<EmailJobData>(
      QUEUE_NAMES.NOTIFICATIONS,
      {
        connection: createQueueConnection("producer"),

        defaultJobOptions: {
          attempts: 5,

          backoff: {
            type: "exponential",
            delay: 5000,
          },

          removeOnComplete: {
            count: 1000,
            age: 7 * 24 * 60 * 60,
          },

          removeOnFail: {
            count: 1000,
            age: 30 * 24 * 60 * 60,
          },
        },
      }
    );
  }

  return notificationQueue;
}

export async function enqueueEmail(
  data: EmailJobData,
  notificationId: string
): Promise<string | undefined> {

  const job = await getNotificationQueue().add(
    JOB_NAMES.SEND_EMAIL,
    data,
    {
      jobId: `notification-${notificationId}`,
    }
  );

  return job.id;
}

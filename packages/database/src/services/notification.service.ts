
import type { ClientSession } from "mongoose";

import {
  Notification,
  type NotificationEvent,
} from "../models/notification.model";

interface CreateNotificationInput {
  workspaceId: string;
  monitorId: string;
  incidentId: string;

  event: NotificationEvent;

  recipient: string;

  monitorName: string;
  monitorUrl: string;

  statusCode: number | null;
  occurredAt: Date;

  duration?: number | null;
}

export async function createNotification(
  input: CreateNotificationInput,
  session?: ClientSession
) {
  const recipient = input.recipient
    .trim()
    .toLowerCase();

  const deduplicationKey = [
    input.workspaceId,
    input.incidentId,
    input.event,
    "email",
    recipient,
  ].join(":");

  const notification =
    await Notification.findOneAndUpdate(
      {
        deduplicationKey,
      },
      {
        $setOnInsert: {
          ...input,

          recipient,

          channel: "email",
          status: "pending",

          duration: input.duration ?? null,

          deduplicationKey,

          attempts: 0,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
        runValidators: true,
        session,
      }
    );

  if (!notification) {
    throw new Error(
      "Unable to create notification"
    );
  }

  return notification;
}

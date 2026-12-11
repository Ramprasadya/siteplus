
import {
  connectDB,
  Notification,
} from "@sitepulse/database";

import {
  enqueueEmail,
} from "@sitepulse/queue";

export async function dispatchPendingNotifications() {
  await connectDB();

  const notifications = await Notification.find({
    status: "pending",
  })
    .sort({ createdAt: 1 })
    .limit(50)
    .lean();

  let queued = 0;
  let failed = 0;

  for (const notification of notifications) {
    try {
      const jobId = await enqueueEmail(
        {
          to: notification.recipient,

          event: notification.event,

          monitorName: notification.monitorName,
          monitorUrl: notification.monitorUrl,

          workspaceId:
            notification.workspaceId.toString(),

          monitorId:
            notification.monitorId.toString(),

          statusCode: notification.statusCode,

          occurredAt:
            notification.occurredAt.toISOString(),

          duration: notification.duration,

          notificationId:
            notification._id.toString(),
        },
        notification._id.toString()
      );

      // Avoid overwriting processing or sent
      // if the worker has already started.
      await Notification.updateOne(
        {
          _id: notification._id,
          status: "pending",
        },
        {
          $set: {
            status: "queued",
            jobId,
            queuedAt: new Date(),
            lastError: null,
          },
        }
      );

      queued++;

    } catch (error) {
      failed++;

      console.error(
        "[Dispatcher] Unable to enqueue:",
        notification._id.toString(),
        error
      );

      await Notification.updateOne(
        {
          _id: notification._id,
          status: "pending",
        },
        {
          $set: {
            lastError:
              "Unable to enqueue notification",
          },
        }
      );
    }
  }

  return {
    scanned: notifications.length,
    queued,
    failed,
  };
}

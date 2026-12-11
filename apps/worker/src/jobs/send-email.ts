
import type { Job } from "bullmq";

import {
  connectDB,
  Notification,
} from "@sitepulse/database";

import type {
  EmailJobData,
} from "@sitepulse/queue";

import {
  sendEmail,
} from "../services/email.service";

import {
  createIncidentEmail,
} from "../templates/incident-email";

export async function processEmailJob(
  job: Job<EmailJobData>
) {
  const data = job.data;

  const notificationId = data.notificationId;

  if (notificationId) {
    await connectDB();

    const notification =
      await Notification.findById(notificationId);

    if (!notification) {
      return {
        skipped: true,
        reason: "Notification not found",
      };
    }

    if (notification.status === "sent") {
      return {
        skipped: true,
        reason: "Notification already sent",
      };
    }

    const updated = await Notification.updateOne(
      {
        _id: notificationId,
        status: {
          $in: [
            "pending",
            "queued",
            "processing",
          ],
        },
      },
      {
        $set: {
          status: "processing",
          lastError: null,
        },

        $inc: {
          attempts: 1,
        },
      }
    );

    if (updated.matchedCount === 0) {
      return {
        skipped: true,
        reason: "Notification no longer eligible",
      };
    }
  }

  let result;

  try {
    const email = createIncidentEmail(data);

    result = await sendEmail({
      to: data.to,

      subject: email.subject,
      html: email.html,
      text: email.text,
    });

  } catch (error) {
    const lastError =
      error instanceof Error
        ? error.message
        : "Unknown email delivery error";

    const maxAttempts = job.opts.attempts ?? 1;

    const isFinalAttempt =
      job.attemptsMade + 1 >= maxAttempts;

    if (notificationId) {
      await Notification.updateOne(
        {
          _id: notificationId,
          status: "processing",
        },
        {
          $set: {
            status: isFinalAttempt
              ? "failed"
              : "queued",

            lastError: lastError.slice(0, 500),
          },
        }
      );
    }

    // BullMQ handles automatic retries.
    throw error;
  }

  if (notificationId) {
    await Notification.updateOne(
      {
        _id: notificationId,
        status: "processing",
      },
      {
        $set: {
          status: "sent",

          messageId: result.messageId,
          sentAt: new Date(),

          lastError: null,
        },
      }
    );
  }

  if (
    process.env.NODE_ENV !== "production" &&
    result.previewUrl
  ) {
    console.log(
      "[Notification] Email preview:",
      result.previewUrl
    );
  }

  console.log("[Notification] Email accepted", {
    jobId: job.id,
    notificationId,
    messageId: result.messageId,
  });

  return {
    messageId: result.messageId,
    acceptedAt: new Date().toISOString(),
  };
}

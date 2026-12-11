import type { Job } from "bullmq";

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

  console.log("[Notification] Processing", {
    jobId: job.id,
    event: data.event,
  });

  const email = createIncidentEmail(data);

  const result = await sendEmail({
    to: data.to,

    subject: email.subject,
    html: email.html,
    text: email.text,
  });

  if (
    process.env.NODE_ENV !== "production" &&
    result.previewUrl
  ) {
    console.log(
      "[Notification] Email preview:",
      result.previewUrl
    );
  }

  console.log("[Notification] SMTP accepted", {
    jobId: job.id,
    messageId: result.messageId,
  });

  return {
    messageId: result.messageId,
    acceptedAt: new Date().toISOString(),
  };
}
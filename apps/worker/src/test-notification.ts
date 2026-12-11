
import "dotenv/config";

import { randomUUID } from "node:crypto";

import {
  enqueueEmail,
  getNotificationQueue,
} from "@sitepulse/queue";

async function main() {
  const event =
    process.argv[2] === "resolved"
      ? "incident.resolved"
      : "incident.opened";

  const jobId = await enqueueEmail(
    {
      to: "test@example.com",

      event,

      monitorName: "SitePulse Test Website",

      monitorUrl: "https://example.com",

      workspaceId: "000000000000000000000001",

      monitorId: "000000000000000000000002",

      statusCode:
        event === "incident.resolved"
          ? 200
          : 503,

      occurredAt: new Date().toISOString(),

      duration:
        event === "incident.resolved"
          ? 240
          : null,
    },
    randomUUID()
  );

  console.log("Notification queued:", jobId);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getNotificationQueue().close();
  });

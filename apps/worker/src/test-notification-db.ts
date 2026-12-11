
import "dotenv/config";

import { setServers } from "node:dns";
import { randomBytes } from "node:crypto";

import {
  connectDB,
  Notification,
  createNotification,
} from "@sitepulse/database";

import {
  getNotificationQueue,
} from "@sitepulse/queue";

import {
  dispatchPendingNotifications,
} from "./services/notification-dispatcher";

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  setServers(dnsServers);
}

async function main() {
  await connectDB();

  // Ensure the unique index exists.
  await Notification.init();

  const input = {
    workspaceId: "000000000000000000000001",

    monitorId: "000000000000000000000002",

    incidentId: randomBytes(12).toString("hex"),

    event: "incident.opened" as const,

    recipient: "test@example.com",

    monitorName: "Test Website",

    monitorUrl: "https://example.com",

    statusCode: 503,

    occurredAt: new Date(),

    duration: null,
  };

  const first =
    await createNotification(input);

  console.log(
    "Notification created:",
    first._id.toString()
  );

  const second =
    await createNotification(input);

  console.log(
    "Duplicate request:",
    second._id.toString()
  );

  console.log(
    "Deduplication working:",
    first._id.toString() === second._id.toString()
  );

  const result =
    await dispatchPendingNotifications();

  console.table(result);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getNotificationQueue().close();
    await Notification.db.close();
  });

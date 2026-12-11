
import "dotenv/config";

import { randomUUID } from "node:crypto";

import {
  connectDB,
  Monitor,
  MonitorCheck,
  Incident,
  evaluateIncident,
} from "@sitepulse/database";

async function main() {
  const db = await connectDB();

  let monitorId: string | undefined;

  const workspaceId = "000000000000000000000001";

  try {
    const monitor = await Monitor.create({
      workspaceId,
      name: "Incident Test Monitor",
      url: "https://example.com",
      isActive: true,
    });

    monitorId = monitor._id.toString();

    const statuses = [
      "up",
      "down",
      "down",
      "down",
      "down",
      "up",
    ] as const;

    const baseTime = Date.now() - 5 * 60 * 1000;

    for (const [index, status] of statuses.entries()) {
      const check = await MonitorCheck.create({
        jobId: randomUUID(),
        monitorId,
        workspaceId,

        status,

        statusCode: status === "up" ? 200 : 503,

        responseTime: 150,

        error: status === "down" ? "HTTP 503" : null,

        checkedAt: new Date(
          baseTime + index * 60 * 1000
        ),
      });

      const result = await evaluateIncident(
        monitorId,
        workspaceId,
        check._id.toString()
      );

      console.log({
        check: index + 1,
        status,
        event: result?.event ?? null,
      });
    }

    const incidents = await Incident.find({
      monitorId,
    }).lean();

    console.log("Final incident records:");
    console.log(incidents);

    if (
      incidents.length !== 1 ||
      incidents[0]?.status !== "resolved" ||
      incidents[0]?.duration !== 240
    ) {
      throw new Error("Incident lifecycle test failed");
    }

    console.log("Incident lifecycle test passed");

  } finally {
    // Remove only records belonging to this test monitor.
    try {
      if (monitorId) {
        await Incident.deleteMany({ monitorId });
        await MonitorCheck.deleteMany({ monitorId });
        await Monitor.deleteOne({ _id: monitorId });
      }
    } finally {
      await db.disconnect();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

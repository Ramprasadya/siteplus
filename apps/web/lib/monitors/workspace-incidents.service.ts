
import "server-only";

import {
  connectDB,
  Incident,
  Monitor,
} from "@sitepulse/database";

export async function getWorkspaceIncidents(
  workspaceId: string
) {
  await connectDB();

  const filter = {
    workspaceId,
  };

  const [
    incidents,
    monitors,
    total,
    open,
    resolved,
  ] = await Promise.all([

    Incident.find(filter)
      .sort({ startedAt: -1 })
      .limit(100)
      .lean(),

    Monitor.find({
      workspaceId,
    })
      .select("name")
      .lean(),

    Incident.countDocuments(filter),

    Incident.countDocuments({
      ...filter,
      status: "open",
    }),

    Incident.countDocuments({
      ...filter,
      status: "resolved",
    }),
  ]);

  const monitorNames = new Map(
    monitors.map((monitor) => [
      monitor._id.toString(),
      monitor.name,
    ])
  );

  return {
    summary: {
      total,
      open,
      resolved,
    },

    incidents: incidents.map((incident) => ({
      id: incident._id.toString(),

      monitorId:
        incident.monitorId.toString(),

      monitorName: monitorNames.get(
        incident.monitorId.toString()
      ) ?? "Deleted monitor",

      status: incident.status,

      cause: incident.cause,

      statusCode:
        incident.statusCode ?? null,

      startedAt:
        incident.startedAt.toISOString(),

      detectedAt:
        incident.detectedAt.toISOString(),

      resolvedAt:
        incident.resolvedAt?.toISOString() ?? null,

      duration:
        incident.duration ?? null,
    })),
  };
}


import "server-only";

import {
  connectDB,
  Workspace,
  Monitor,
  MonitorCheck,
  Incident,
} from "@sitepulse/database";

export async function getPublicStatusPage(
  slug: string
) {

  if (
    !slug ||
    slug.length > 200
  ) {
    return null;
  }

  await connectDB();

  const workspace = await Workspace.findOne({
    slug,
    "statusPage.enabled": true,
  })
    .select("slug statusPage")
    .lean();

  if (!workspace) {
    return null;
  }

  const monitors = await Monitor.find({
    workspaceId: workspace._id,
    isPublic: true,
  })
    .select(
      "name status isActive interval lastCheckedAt scheduleStatus"
    )
    .sort({ createdAt: 1 })
    .limit(50)
    .lean();

  const services = await Promise.all(
    monitors.map(async (monitor) => {

      const checks = await MonitorCheck.find({
        workspaceId: workspace._id,
        monitorId: monitor._id,
      })
        .select("status checkedAt")
        .sort({ checkedAt: -1 })
        .limit(40)
        .lean();

      const successfulChecks = checks.filter(
        (check) => check.status === "up"
      ).length;

      const successRate = checks.length > 0
        ? (successfulChecks / checks.length) * 100
        : null;

      const stale =
        !monitor.lastCheckedAt ||
        Date.now() - monitor.lastCheckedAt.getTime() >
          monitor.interval * 2000 + 60000;

      const status = !monitor.isActive
        ? "paused" as const
        : monitor.scheduleStatus !== "scheduled" || stale
          ? "unknown" as const
          : monitor.status;

      return {
        id: monitor._id.toString(),

        name: monitor.name,

        status,

        successRate,

        history: checks.reverse().map((check) => ({
          status: check.status,

          checkedAt:
            check.checkedAt.toISOString(),
        })),
      };
    })
  );

  const publicMonitorIds = monitors.map(
    (monitor) => monitor._id
  );

  const incidents = await Incident.find({
    workspaceId: workspace._id,
    monitorId: {
      $in: publicMonitorIds,
    },
  })
    .select(
      "monitorId status startedAt resolvedAt"
    )
    .sort({ startedAt: -1 })
    .limit(10)
    .lean();

  const monitorNames = new Map(
    monitors.map((monitor) => [
      monitor._id.toString(),
      monitor.name,
    ])
  );

  return {
    title: workspace.statusPage.title,

    description:
      workspace.statusPage.description,

    services,

    incidents: incidents.map((incident) => ({
      id: incident._id.toString(),

      monitorName: monitorNames.get(
        incident.monitorId.toString()
      ) ?? "Service",

      status: incident.status,

      startedAt:
        incident.startedAt.toISOString(),

      resolvedAt:
        incident.resolvedAt?.toISOString() ?? null,
    })),

    updatedAt: new Date().toISOString(),
  };
}


import "server-only";
import type { MonitorData } from "../../lib/monitors/monitor.types";
import {
  MonitorCheck,
  Incident,
  getMonitorAnalytics,
} from "@sitepulse/database";

import { getMonitor } from "./monitor.service";

export type AnalyticsRange = "24h" | "7d" | "30d";

const RANGE_DURATION: Record<AnalyticsRange, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

export function parseAnalyticsRange(
  value: unknown
): AnalyticsRange {

  if (value === "7d" || value === "30d") {
    return value;
  }

  return "24h";
}

export async function getMonitorDetails(
  workspaceId: string,
  monitorId: string,
  range: AnalyticsRange = "24h"
) {

  // Verify that the monitor belongs
  // to the requested workspace.
  const monitor = await getMonitor(
    workspaceId,
    monitorId
  );

  const from = new Date(
    Date.now() - RANGE_DURATION[range]
  );

  const [analytics, checks, incidents, openIncidents] =
    await Promise.all([

      getMonitorAnalytics(
        monitorId,
        workspaceId,
        range
      ),

      MonitorCheck.find({
        monitorId: monitor._id,
        workspaceId,
        checkedAt: {
          $gte: from,
        },
      })
        .sort({ checkedAt: -1 })
        .limit(100)
        .lean(),

      Incident.find({
        monitorId: monitor._id,
        workspaceId,

        $or: [
          {
            startedAt: { $gte: from },
          },
          {
            status: "open",
          },
          {
            resolvedAt: { $gte: from },
          },
        ],
      })
        .sort({ startedAt: -1 })
        .limit(20)
        .lean(),

      Incident.countDocuments({
        monitorId: monitor._id,
        workspaceId,
        status: "open",
      }),

    ]);

  return {
    range,

    monitor: {
      id: monitor._id.toString(),
      name: monitor.name,
      url: monitor.url,

      type: monitor.type,
      method: monitor.method,

      interval: monitor.interval,
      timeout: monitor.timeout,

      status: monitor.status,
      isActive: monitor.isActive,
      scheduleStatus: (
  monitor.scheduleStatus ?? "pending"
) as MonitorData["scheduleStatus"],

      lastResponseTime:
        monitor.lastResponseTime ?? null,

      lastStatusCode:
        monitor.lastStatusCode ?? null,

      lastCheckedAt:
        monitor.lastCheckedAt?.toISOString() ?? null,

      createdAt:
        monitor.createdAt.toISOString(),
    },

    analytics,

    history: checks.reverse().map((check) => ({
      id: check._id.toString(),

      status: check.status,
      statusCode: check.statusCode ?? null,
      responseTime: check.responseTime ?? null,

      error: check.error ?? null,

      checkedAt: check.checkedAt.toISOString(),
    })),

    incidents: incidents.map((incident) => ({
      id: incident._id.toString(),

      status: incident.status,
      cause: incident.cause,

      statusCode:
        incident.statusCode ?? null,

      startedAt:
        incident.startedAt.toISOString(),

      resolvedAt:
        incident.resolvedAt?.toISOString() ?? null,

      duration: incident.duration ?? null,
    })),

    openIncidents,
  };
}

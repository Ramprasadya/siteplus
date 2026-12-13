
import "server-only";

import { ObjectId } from "mongodb";

import {
  connectDB,
  Monitor,
  MonitorCheck,
} from "@sitepulse/database";

export type WorkspaceAnalyticsRange =
  | "24h"
  | "7d"
  | "30d";

const RANGE_MS: Record<
  WorkspaceAnalyticsRange,
  number
> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

export function parseWorkspaceAnalyticsRange(
  value?: string
): WorkspaceAnalyticsRange {
  if (
    value === "24h" ||
    value === "7d" ||
    value === "30d"
  ) {
    return value;
  }

  return "7d";
}

interface AnalyticsSummary {
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  avgResponseTime: number | null;
}

interface ChartPoint {
  time: Date;
  avgResponseTime: number | null;
  totalChecks: number;
  successfulChecks: number;
}

interface MonitorAnalytics {
  _id: ObjectId;
  totalChecks: number;
  successfulChecks: number;
  avgResponseTime: number | null;
}

export async function getWorkspaceAnalytics(
  workspaceId: string,
  range: WorkspaceAnalyticsRange
) {
  await connectDB();

  const now = new Date();

  const startDate = new Date(
    now.getTime() - RANGE_MS[range]
  );

  const workspaceObjectId =
    new ObjectId(workspaceId);

  const match = {
    workspaceId: workspaceObjectId,

    checkedAt: {
      $gte: startDate,
      $lte: now,
    },
  };

  const successfulResponseTime = {
    $cond: [
      { $eq: ["$status", "up"] },
      "$responseTime",
      null,
    ],
  };

  const successfulChecks = {
    $sum: {
      $cond: [
        { $eq: ["$status", "up"] },
        1,
        0,
      ],
    },
  };

  const [
    summaryResults,
    chartResults,
    monitorResults,
    monitors,
  ] = await Promise.all([

    // Overall workspace statistics

    MonitorCheck.aggregate<AnalyticsSummary>([
      { $match: match },

      {
        $group: {
          _id: null,

          totalChecks: { $sum: 1 },

          successfulChecks,

          failedChecks: {
            $sum: {
              $cond: [
                { $eq: ["$status", "down"] },
                1,
                0,
              ],
            },
          },

          avgResponseTime: {
            $avg: successfulResponseTime,
          },
        },
      },
    ]),

    // Time-series analytics

    MonitorCheck.aggregate<ChartPoint>([
      { $match: match },

      {
        $group: {
          _id: {
            $dateTrunc: {
              date: "$checkedAt",

              unit:
                range === "24h"
                  ? "hour"
                  : "day",

              timezone: "UTC",
            },
          },

          avgResponseTime: {
            $avg: successfulResponseTime,
          },

          totalChecks: { $sum: 1 },

          successfulChecks,
        },
      },

      {
        $project: {
          _id: 0,
          time: "$_id",
          avgResponseTime: 1,
          totalChecks: 1,
          successfulChecks: 1,
        },
      },

      { $sort: { time: 1 } },
    ]),

    // Individual monitor statistics

    MonitorCheck.aggregate<MonitorAnalytics>([
      { $match: match },

      {
        $group: {
          _id: "$monitorId",

          totalChecks: { $sum: 1 },

          successfulChecks,

          avgResponseTime: {
            $avg: successfulResponseTime,
          },
        },
      },
    ]),

    // Include monitors without check history

    Monitor.find({
      workspaceId: workspaceObjectId,
    })
      .select("name status isActive")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const summary = summaryResults[0] ?? {
    totalChecks: 0,
    successfulChecks: 0,
    failedChecks: 0,
    avgResponseTime: null,
  };

  const analyticsMap = new Map(
    monitorResults.map((item) => [
      item._id.toString(),
      item,
    ])
  );

  return {
    range,

    summary: {
      totalChecks: summary.totalChecks,

      successfulChecks:
        summary.successfulChecks,

      failedChecks: summary.failedChecks,

      avgResponseTime:
        summary.avgResponseTime === null
          ? null
          : Math.round(summary.avgResponseTime),

      successRate:
        summary.totalChecks > 0
          ? (
              summary.successfulChecks /
              summary.totalChecks
            ) * 100
          : null,
    },

    chart: chartResults.map((item) => ({
      time: item.time.toISOString(),

      avgResponseTime:
        item.avgResponseTime === null
          ? null
          : Math.round(item.avgResponseTime),

      totalChecks: item.totalChecks,

      successRate:
        item.totalChecks > 0
          ? (
              item.successfulChecks /
              item.totalChecks
            ) * 100
          : null,
    })),

    monitors: monitors.map((monitor) => {
      const stats = analyticsMap.get(
        monitor._id.toString()
      );

      return {
        id: monitor._id.toString(),

        name: monitor.name,

        status: monitor.isActive
          ? monitor.status
          : "paused",

        totalChecks: stats?.totalChecks ?? 0,

        successRate: stats?.totalChecks
          ? (
              stats.successfulChecks /
              stats.totalChecks
            ) * 100
          : null,

        avgResponseTime:
          stats?.avgResponseTime != null
            ? Math.round(stats.avgResponseTime)
            : null,
      };
    }),
  };
}

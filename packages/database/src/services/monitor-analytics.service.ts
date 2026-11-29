
import mongoose from "mongoose";

import { connectDB } from "../connection";
import { MonitorCheck } from "../models/monitor-check.model";

export type AnalyticsRange = "24h" | "7d" | "30d";

const RANGE_MS: Record<AnalyticsRange, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

interface AggregatedStats {
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  avgResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  responseTimes: number[];
}

export interface MonitorAnalytics {
  monitorId: string;
  range: AnalyticsRange;
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  successRate: number | null;
  avgResponseTime: number | null;
  minResponseTime: number | null;
  maxResponseTime: number | null;
  p95ResponseTime: number | null;
}

export async function getMonitorAnalytics(
  monitorId: string,
  workspaceId: string,
  range: AnalyticsRange = "24h"
): Promise<MonitorAnalytics> {
  await connectDB();

  const endDate = new Date();

  const startDate = new Date(
    endDate.getTime() - RANGE_MS[range]
  );

  const [stats] =
    await MonitorCheck.aggregate<AggregatedStats>([
      {
        $match: {
          monitorId: new mongoose.Types.ObjectId(monitorId),
          workspaceId: new mongoose.Types.ObjectId(workspaceId),
          checkedAt: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },

      {
        $group: {
          _id: null,

          totalChecks: {
            $sum: 1,
          },

          successfulChecks: {
            $sum: {
              $cond: [
                { $eq: ["$status", "up"] },
                1,
                0,
              ],
            },
          },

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
            $avg: "$responseTime",
          },

          minResponseTime: {
            $min: "$responseTime",
          },

          maxResponseTime: {
            $max: "$responseTime",
          },

          responseTimes: {
            $push: "$responseTime",
          },
        },
      },
    ]);

  if (!stats) {
    return {
      monitorId,
      range,
      totalChecks: 0,
      successfulChecks: 0,
      failedChecks: 0,
      successRate: null,
      avgResponseTime: null,
      minResponseTime: null,
      maxResponseTime: null,
      p95ResponseTime: null,
    };
  }

  const sortedTimes = stats.responseTimes.sort(
    (a, b) => a - b
  );

  const p95Index =
    Math.ceil(sortedTimes.length * 0.95) - 1;

  const successRate =
    (stats.successfulChecks / stats.totalChecks) * 100;

  return {
    monitorId,
    range,

    totalChecks: stats.totalChecks,

    successfulChecks: stats.successfulChecks,

    failedChecks: stats.failedChecks,

    successRate: Number(successRate.toFixed(2)),

    avgResponseTime: Number(
      stats.avgResponseTime.toFixed(2)
    ),

    minResponseTime: stats.minResponseTime,

    maxResponseTime: stats.maxResponseTime,

    p95ResponseTime: sortedTimes[p95Index] ?? null,
  };
}

export async function getMonitorHistory(
  monitorId: string,
  workspaceId: string,
  limit = 100
) {
  await connectDB();

  const safeLimit = Math.min(
    Math.max(Math.trunc(limit), 1),
    500
  );

  const history = await MonitorCheck.find({
    monitorId,
    workspaceId,
  })
    .select(
      "status statusCode responseTime error checkedAt -_id"
    )
    .sort({
      checkedAt: -1,
    })
    .limit(safeLimit)
    .lean();

  return history.reverse();
}
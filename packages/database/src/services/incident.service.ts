
import { connectDB } from "../connection";
import { Incident } from "../models/incident.model";
import { MonitorCheck } from "../models/monitor-check.model";

const FAILURE_THRESHOLD = 3;

export interface IncidentResult {
  action: "created" | "resolved" | "unchanged" | "skipped";
  incidentId?: string;
}

export async function evaluateIncident(
  monitorId: string,
  workspaceId: string,
  checkId: string
): Promise<IncidentResult> {
  await connectDB();

  await Incident.init();

  const recentChecks = await MonitorCheck.find({
    monitorId,
    workspaceId,
  })
    .sort({
      checkedAt: -1,
      _id: -1,
    })
    .limit(FAILURE_THRESHOLD)
    .lean();

  const latestCheck = recentChecks[0];

  if (!latestCheck) {
    return { action: "skipped" };
  }

  // Ignore older jobs that finish after a newer check.
  if (latestCheck._id.toString() !== checkId) {
    return { action: "skipped" };
  }

  const activeIncident = await Incident.findOne({
    monitorId,
    workspaceId,
    status: "open",
  });

  // Case 1: Website recovered.
  if (latestCheck.status === "up") {
    if (!activeIncident) {
      return { action: "unchanged" };
    }

    if (latestCheck.checkedAt < activeIncident.detectedAt) {
      return { action: "skipped" };
    }

    const resolvedAt = latestCheck.checkedAt;

    const duration = Math.max(
      0,
      Math.floor(
        (
          resolvedAt.getTime() -
          activeIncident.startedAt.getTime()
        ) / 1000
      )
    );

    const result = await Incident.updateOne(
      {
        _id: activeIncident._id,
        status: "open",
      },
      {
        $set: {
          status: "resolved",
          resolvedAt,
          duration,
        },
      }
    );

    if (!result.modifiedCount) {
      return { action: "unchanged" };
    }

    return {
      action: "resolved",
      incidentId: activeIncident._id.toString(),
    };
  }

  // Case 2: Website is still down.
  if (activeIncident) {
    return { action: "unchanged" };
  }

  // Case 3: Check consecutive failures.
  const hasConsecutiveFailures =
    recentChecks.length === FAILURE_THRESHOLD &&
    recentChecks.every((check) => check.status === "down");

  if (!hasConsecutiveFailures) {
    return { action: "unchanged" };
  }

  // Checks are sorted newest to oldest.
  const firstFailure =
    recentChecks[recentChecks.length - 1]!;

  // Prevent a retried check from reopening an old incident.
  const previousIncident = await Incident.findOne({
    monitorId,
    workspaceId,
    status: "resolved",
    resolvedAt: { $gte: latestCheck.checkedAt },
  }).lean();

  if (previousIncident) {
    return { action: "skipped" };
  }

  try {
    const incident = await Incident.create({
      monitorId,
      workspaceId,
      status: "open",

      cause: latestCheck.error || "Website unavailable",
      statusCode: latestCheck.statusCode,

      startedAt: firstFailure.checkedAt,
      detectedAt: latestCheck.checkedAt,

      resolvedAt: null,
      duration: null,
    });

    return {
      action: "created",
      incidentId: incident._id.toString(),
    };

  } catch (error) {
    // Another worker may have already created the incident.
    if (
      (error as { code?: number }).code === 11000
    ) {
      return { action: "unchanged" };
    }

    throw error;
  }
}

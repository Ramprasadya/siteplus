
import { Incident } from "../models/incident.model";
import { Monitor } from "../models/monitor.model";
import { MonitorCheck } from "../models/monitor-check.model";

import {
  createIncidentNotification,
} from "./incident-notification.service";

const FAILURE_THRESHOLD = 3;

export async function evaluateIncident(
  monitorId: string,
  workspaceId: string,
  checkId: string
) {
  return Incident.db.transaction(async (session) => {

    const monitor = await Monitor.findOne({
      _id: monitorId,
      workspaceId,
      isActive: true,
    }).session(session);

    if (!monitor) {
      return null;
    }

    const checks = await MonitorCheck.find({
      monitorId,
      workspaceId,
    })
      .sort({
        checkedAt: -1,
        _id: -1,
      })
      .limit(FAILURE_THRESHOLD)
      .session(session);

    const latestCheck = checks[0];

    if (!latestCheck) {
      return null;
    }

    // Ignore stale monitoring results.
    if (latestCheck._id.toString() !== checkId) {
      return null;
    }

    const openIncident = await Incident.findOne({
      monitorId,
      workspaceId,
      status: "open",
    }).session(session);

    // ====================================
    // Resolve an existing incident
    // ====================================

    if (latestCheck.status === "up") {

      if (!openIncident) {
        return null;
      }

      const resolvedAt = latestCheck.checkedAt;

      const duration = Math.max(
        0,
        Math.floor(
          (
            resolvedAt.getTime() -
            openIncident.startedAt.getTime()
          ) / 1000
        )
      );

      openIncident.status = "resolved";
      openIncident.resolvedAt = resolvedAt;
      openIncident.duration = duration;

      await openIncident.save({ session });

      await createIncidentNotification(
        {
          workspaceId,
          monitorId,

          incidentId:
            openIncident._id.toString(),

          event: "incident.resolved",

          statusCode:
            latestCheck.statusCode ?? null,

          occurredAt: resolvedAt,
          duration,
        },
        session
      );

      return {
        event: "incident.resolved" as const,

        incidentId:
          openIncident._id.toString(),

        duration,
      };
    }

    // ====================================
    // Prevent duplicate open incidents
    // ====================================

    if (openIncident) {
      return null;
    }

    // ====================================
    // Verify consecutive failures
    // ====================================

    const consecutiveFailures =
      checks.length === FAILURE_THRESHOLD &&
      checks.every(
        (check) => check.status === "down"
      );

    if (!consecutiveFailures) {
      return null;
    }

    const firstFailedCheck =
      checks[checks.length - 1]!;

    // Do not reopen an already resolved incident
    // using the same historical failure records.

    const previousIncident = await Incident.findOne({
      monitorId,
      workspaceId,
      status: "resolved",
    })
      .sort({ resolvedAt: -1 })
      .session(session);

    if (
      previousIncident?.resolvedAt &&
      firstFailedCheck.checkedAt <=
        previousIncident.resolvedAt
    ) {
      return null;
    }

    // ====================================
    // Create a new incident
    // ====================================

    const incident = new Incident({
      workspaceId,
      monitorId,

      status: "open",

      cause:
        latestCheck.error ||
        `HTTP ${latestCheck.statusCode ?? "failure"}`,

      statusCode:
        latestCheck.statusCode ?? null,

      startedAt:
        firstFailedCheck.checkedAt,

      detectedAt:
        latestCheck.checkedAt,

      resolvedAt: null,

      duration: null,
    });

    await incident.save({ session });

    await createIncidentNotification(
      {
        workspaceId,
        monitorId,

        incidentId:
          incident._id.toString(),

        event: "incident.opened",

        statusCode:
          latestCheck.statusCode ?? null,

        occurredAt:
          latestCheck.checkedAt,

        duration: null,
      },
      session
    );

    return {
      event: "incident.opened" as const,

      incidentId:
        incident._id.toString(),
    };
  });
}

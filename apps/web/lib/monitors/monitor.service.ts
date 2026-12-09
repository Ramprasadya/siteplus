
import "server-only";

import {
  connectDB,
  Monitor,
} from "@sitepulse/database";

import {
  validateUrl,
} from "@sitepulse/monitoring";

import {
  scheduleMonitor,
} from "@sitepulse/queue";

import type {
  CreateMonitorInput,
} from "@sitepulse/validation";

interface CreateMonitorOptions {
  workspaceId: string;
  input: CreateMonitorInput;
}

export async function createMonitor({
  workspaceId,
  input,
}: CreateMonitorOptions) {

  // Validate and normalize the URL.
  const normalizedUrl = validateUrl(input.url);

  await connectDB();

  // Create the MongoDB document first.
  const monitor = await Monitor.create({

    workspaceId,

    name: input.name,

    url: normalizedUrl.toString(),

    type: input.type,

    method: input.method,

    interval: input.interval,

    timeout: input.timeout,

    status: "pending",

    isActive: true,

    scheduleStatus: "pending",

    scheduleError: null,

    lastCheckedAt: null,

    lastResponseTime: null,

    lastStatusCode: null,
  });

  const monitorId = monitor._id.toString();

  // Register the background scheduler.
  try {

    await scheduleMonitor(
      monitorId,
      monitor.interval
    );

  } catch (error) {

    console.error(
      "Monitor scheduler creation failed:",
      monitorId,
      error
    );

    // Preserve the document so scheduling
    // can be retried later.
    await Monitor.updateOne(
      {
        _id: monitor._id,
        workspaceId,
      },
      {
        $set: {
          scheduleStatus: "failed",
          scheduleError: "Unable to register scheduler",
        },
      }
    );

    return {
      id: monitorId,
      name: monitor.name,
      url: monitor.url,
      type: monitor.type,
      method: monitor.method,
      interval: monitor.interval,
      timeout: monitor.timeout,
      status: monitor.status,
      isActive: monitor.isActive,
      scheduleStatus: "failed" as const,
    };
  }

  // Scheduler registration succeeded.
  await Monitor.updateOne(
    {
      _id: monitor._id,
      workspaceId,
    },
    {
      $set: {
        scheduleStatus: "scheduled",
        scheduleError: null,
      },
    }
  );

  return {
    id: monitorId,
    name: monitor.name,
    url: monitor.url,
    type: monitor.type,
    method: monitor.method,
    interval: monitor.interval,
    timeout: monitor.timeout,
    status: monitor.status,
    isActive: monitor.isActive,
    scheduleStatus: "scheduled" as const,
  };
}

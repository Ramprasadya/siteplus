
import "server-only";

import {
  connectDB,
  Monitor,
} from "@sitepulse/database";

import {
  validateUrl,
} from "@sitepulse/monitoring";

import type {
  CreateMonitorInput,
} from "@sitepulse/validation";

import {
  MonitorCheck,
  Incident,
  isValidObjectId,
} from "@sitepulse/database";

import {
  scheduleMonitor,
  removeMonitorSchedule,
  getMonitoringQueue,
  JOB_NAMES,
} from "@sitepulse/queue";

import type {
  UpdateMonitorInput,
} from "@sitepulse/validation";

import { MonitorError } from "./monitor-error";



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

  const MAX_MONITORS_PER_WORKSPACE = 10;

const monitorCount = await Monitor.countDocuments({
  workspaceId,
});

if (monitorCount >= MAX_MONITORS_PER_WORKSPACE) {
  throw new MonitorError(
    409,
    `You can create a maximum of ${MAX_MONITORS_PER_WORKSPACE} monitors per workspace`
  );
}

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


export async function getMonitor(
  workspaceId: string,
  monitorId: string
) {

  if (!isValidObjectId(monitorId)) {
    throw new MonitorError(
      400,
      "Invalid monitor ID"
    );
  }

  await connectDB();

  const monitor = await Monitor.findOne({
    _id: monitorId,
    workspaceId,
  });

  if (!monitor) {
    throw new MonitorError(
      404,
      "Monitor not found"
    );
  }

  return monitor;
}

async function syncMonitorSchedule(
  workspaceId: string,
  monitorId: string
) {
  const monitor = await getMonitor(
    workspaceId,
    monitorId
  );

  const filter = {
    _id: monitor._id,
    workspaceId,
    configVersion: monitor.configVersion,
  };

  try {
    if (monitor.isActive) {
      await scheduleMonitor(
        monitorId,
        monitor.interval
      );
    } else {
      await removeMonitorSchedule(monitorId);
    }
  } catch (error) {
    console.error(
      "Scheduler synchronization failed",
      monitorId,
      error
    );

    await Monitor.updateOne(filter, {
      $set: {
        scheduleStatus: "failed",
        scheduleError: "Unable to synchronize scheduler",
      },
    });

    throw new MonitorError(
      503,
      "Configuration saved, but scheduler synchronization failed"
    );
  }

  const result = await Monitor.updateOne(filter, {
    $set: {
      scheduleStatus: monitor.isActive
        ? "scheduled"
        : "paused",

      scheduleError: null,
    },
  });

  if (result.matchedCount === 0) {
    throw new MonitorError(
      409,
      "Monitor configuration changed. Please retry."
    );
  }

  return getMonitor(workspaceId, monitorId);
}

export async function updateMonitor(
  workspaceId: string,
  monitorId: string,
  input: UpdateMonitorInput
) {

  const monitor = await getMonitor(
    workspaceId,
    monitorId
  );

  const changes = { ...input };

  if (changes.url !== undefined) {
    changes.url = validateUrl(
      changes.url
    ).toString();
  }

  const targetChanged =
    (
      changes.url !== undefined &&
      changes.url !== monitor.url
    ) ||
    (
      changes.method !== undefined &&
      changes.method !== monitor.method
    );

  const result = await Monitor.updateOne(
    {
      _id: monitor._id,
      workspaceId,
      configVersion: monitor.configVersion,
    },
    {
      $set: {
        ...changes,

        scheduleStatus: "pending",
        scheduleError: null,

        ...(targetChanged
          ? {
              status: "pending",
              lastCheckedAt: null,
              lastResponseTime: null,
              lastStatusCode: null,
            }
          : {}),
      },

      $inc: {
        configVersion: 1,
      },
    }
  );

  if (result.matchedCount === 0) {
    throw new MonitorError(
      409,
      "Monitor was modified. Please retry."
    );
  }

  return syncMonitorSchedule(
    workspaceId,
    monitorId
  );
}



export async function pauseMonitor(
  workspaceId: string,
  monitorId: string
) {

  const monitor = await getMonitor(
    workspaceId,
    monitorId
  );

  const result = await Monitor.updateOne(
    {
      _id: monitor._id,
      workspaceId,
      configVersion: monitor.configVersion,
    },
    {
      $set: {
        isActive: false,
        scheduleStatus: "pending",
        scheduleError: null,
      },

      $inc: {
        configVersion: 1,
      },
    }
  );

  if (result.matchedCount === 0) {
    throw new MonitorError(
      409,
      "Monitor was modified. Please retry."
    );
  }

  return syncMonitorSchedule(
    workspaceId,
    monitorId
  );
}


export async function resumeMonitor(
  workspaceId: string,
  monitorId: string
) {

  const monitor = await getMonitor(
    workspaceId,
    monitorId
  );

  const result = await Monitor.updateOne(
    {
      _id: monitor._id,
      workspaceId,
      configVersion: monitor.configVersion,
    },
    {
      $set: {
        isActive: true,

        status: "pending",

        scheduleStatus: "pending",
        scheduleError: null,
      },

      $inc: {
        configVersion: 1,
      },
    }
  );

  if (result.matchedCount === 0) {
    throw new MonitorError(
      409,
      "Monitor was modified. Please retry."
    );
  }

  return syncMonitorSchedule(
    workspaceId,
    monitorId
  );
}


export async function deleteMonitor(
  workspaceId: string,
  monitorId: string
) {

  // Stop new monitoring requests first.
  const paused = await pauseMonitor(
    workspaceId,
    monitorId
  );

  // Delete related MongoDB documents atomically.
  await Monitor.db.transaction(
    async (session) => {

      const deleted = await Monitor.deleteOne(
        {
          _id: paused._id,
          workspaceId,
          isActive: false,
          configVersion: paused.configVersion,
        },
        { session }
      );

      if (deleted.deletedCount !== 1) {
        throw new MonitorError(
          409,
          "Monitor was modified. Please retry."
        );
      }

      await MonitorCheck.deleteMany(
        {
          monitorId: paused._id,
          workspaceId,
        },
        { session }
      );

      await Incident.deleteMany(
        {
          monitorId: paused._id,
          workspaceId,
        },
        { session }
      );
    }
  );

  return {
    id: monitorId,
    deleted: true,
  };
}


export async function triggerMonitorCheck(
  workspaceId: string,
  monitorId: string
) {

  const monitor = await getMonitor(
    workspaceId,
    monitorId
  );

  if (!monitor.isActive) {
    throw new MonitorError(
      409,
      "Resume the monitor before checking"
    );
  }

  // Allow one manual check every 30 seconds.
  const cooldown = 30000;

  const now = new Date();

  const previousAllowedTime = new Date(
    now.getTime() - cooldown
  );

  const result = await Monitor.updateOne(
    {
      _id: monitor._id,
      workspaceId,
      isActive: true,
      configVersion: monitor.configVersion,

      $or: [
        { lastManualCheckAt: null },
        {
          lastManualCheckAt: {
            $lte: previousAllowedTime,
          },
        },
      ],
    },
    {
      $set: {
        lastManualCheckAt: now,
      },
    }
  );

  if (result.matchedCount === 0) {
    throw new MonitorError(
      429,
      "Check already requested or monitor changed. Please wait and retry."
    );
  }

  try {

    const queue = getMonitoringQueue();

    const job = await queue.add(
      JOB_NAMES.HTTP_CHECK,
      {
        monitorId,
      }
    );

    return {
      monitorId,
      jobId: job.id,
      status: "queued",
    };

  } catch (error) {

    console.error(
      "Manual monitor check failed",
      error
    );

    throw new MonitorError(
      503,
      "Unable to queue check. Please retry shortly."
    );
  }
}



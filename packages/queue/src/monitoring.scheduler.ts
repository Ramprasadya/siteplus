import { getMonitoringQueue } from "./monitoring.queue";
import { JOB_NAMES } from "./constants";
import type { HttpCheckJobData } from "./types";

export function getSchedulerId(monitorId: string) {
  return `monitor-${monitorId}`;
}

export async function scheduleMonitor(
  monitorId: string,
  interval: number
) {
  const allowedIntervals = [60, 300, 600, 1800, 3600];

  if (!allowedIntervals.includes(interval)) {
    throw new Error("Invalid monitoring interval");
  }

  const queue = getMonitoringQueue();

  const schedulerId = getSchedulerId(monitorId);

  const data: HttpCheckJobData = {
    monitorId,
  };

  const job = await queue.upsertJobScheduler(
    schedulerId,
    {
      every: interval * 1000,
    },
    {
      name: JOB_NAMES.HTTP_CHECK,
      data,
      opts: {
        attempts: 3,

        backoff: {
          type: "exponential",
          delay: 2000,
        },

        removeOnComplete: {
          count: 100,
        },

        removeOnFail: {
          count: 500,
        },
      },
    }
  );

  return {
    schedulerId,
    jobId: job.id,
    interval,
  };
}

export async function removeMonitorSchedule(
  monitorId: string
) {
  const queue = getMonitoringQueue();

  return queue.removeJobScheduler(
    getSchedulerId(monitorId)
  );
}

export async function getMonitorSchedule(
  monitorId: string
) {
  const queue = getMonitoringQueue();

  return queue.getJobScheduler(
    getSchedulerId(monitorId)
  );
}
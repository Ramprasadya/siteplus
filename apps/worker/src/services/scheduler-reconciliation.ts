
import {
  connectDB,
  Monitor,
} from "@sitepulse/database";

import {
  scheduleMonitor,
  removeMonitorSchedule,
  getMonitorSchedule,
  getMonitoringQueue,
} from "@sitepulse/queue";

interface ReconciliationResult {
  scanned: number;
  created: number;
  updated: number;
  removed: number;
  unchanged: number;
  failed: number;
}

export async function reconcileMonitorSchedules():
  Promise<ReconciliationResult> {

  await connectDB();

  const result: ReconciliationResult = {
    scanned: 0,
    created: 0,
    updated: 0,
    removed: 0,
    unchanged: 0,
    failed: 0,
  };

  // Use a cursor instead of loading
  // every monitor into memory.
  const cursor = Monitor.find()
    .lean()
    .cursor();

  for await (const monitor of cursor) {

    result.scanned++;

    const monitorId = monitor._id.toString();

    const filter = {
      _id: monitor._id,
      configVersion: monitor.configVersion,
    };

    try {

      const scheduler = await getMonitorSchedule(
        monitorId
      );

      // Check whether the configuration changed
      // while we were retrieving the scheduler.
      const current = await Monitor.exists(filter);

      if (!current) {
        continue;
      }

      if (monitor.isActive) {

        const expectedInterval =
          monitor.interval * 1000;

        if (!scheduler) {

          await scheduleMonitor(
            monitorId,
            monitor.interval
          );

          result.created++;

          console.log(
            "[Reconciliation] Scheduler created:",
            monitorId
          );

        } else if (
          Number(scheduler.every) !== expectedInterval
        ) {

          await scheduleMonitor(
            monitorId,
            monitor.interval
          );

          result.updated++;

          console.log(
            "[Reconciliation] Scheduler updated:",
            monitorId
          );

        } else {

          result.unchanged++;
        }

      } else {

        if (scheduler) {

          await removeMonitorSchedule(monitorId);

          result.removed++;

          console.log(
            "[Reconciliation] Scheduler removed:",
            monitorId
          );

        } else {

          result.unchanged++;
        }
      }

      const expectedStatus = monitor.isActive
        ? "scheduled"
        : "paused";

      if (
        monitor.scheduleStatus !== expectedStatus ||
        monitor.scheduleError != null
      ) {

        await Monitor.updateOne(
          filter,
          {
            $set: {
              scheduleStatus: expectedStatus,
              scheduleError: null,
            },
          }
        );
      }

    } catch (error) {

      result.failed++;

      console.error(
        "[Reconciliation] Monitor failed:",
        monitorId,
        error
      );

      await Monitor.updateOne(
        filter,
        {
          $set: {
            scheduleStatus: "failed",
            scheduleError:
              "Scheduler reconciliation failed",
          },
        }
      ).catch(console.error);
    }
  }

  return result;
}

export async function cleanupOrphanedSchedulers():
  Promise<number> {

  await connectDB();

  const queue = getMonitoringQueue();

  const schedulers = await queue.getJobSchedulers(
    0,
    -1,
    true
  );

  let removed = 0;

  for (const scheduler of schedulers) {

    const schedulerId = scheduler.key;

    // Only process SitePulse monitor schedulers.
    const match = /^monitor-([a-fA-F0-9]{24})$/
      .exec(schedulerId);

    if (!match) {
      continue;
    }

    const monitorId = match[1]!;

    const exists = await Monitor.exists({
      _id: monitorId,
    });

    if (exists) {
      continue;
    }

    const deleted = await removeMonitorSchedule(
      monitorId
    );

    if (deleted) {
      removed++;

      console.log(
        "[Reconciliation] Orphan removed:",
        schedulerId
      );
    }
  }

  return removed;
}

export async function runReconciliation() {

  const startedAt = Date.now();

  console.log(
    "[Reconciliation] Started"
  );

  const monitors =
    await reconcileMonitorSchedules();

  const orphaned =
    await cleanupOrphanedSchedulers();

  const result = {
    ...monitors,

    orphaned,

    duration: Date.now() - startedAt,
  };

  console.log(
    "[Reconciliation] Completed",
    result
  );

  return result;
}


let running = false;

let stopped = true;

let timer: ReturnType<typeof setTimeout> | null =
  null;

let currentRun: Promise<void> | null = null;

export function startSchedulerReconciliation(
  interval = 60000
): void {

  if (!stopped) {
    return;
  }

  stopped = false;

  async function execute() {

    if (stopped || running) {
      return;
    }

    running = true;

    try {

      await runReconciliation();

    } catch (error) {

      console.error(
        "[Reconciliation] Execution failed:",
        error
      );

    } finally {

      running = false;

      if (!stopped) {

        timer = setTimeout(() => {

          currentRun = execute();

        }, interval);
      }
    }
  }

  currentRun = execute();
}

export async function stopSchedulerReconciliation():
  Promise<void> {

  stopped = true;

  if (timer) {

    clearTimeout(timer);

    timer = null;
  }

  await currentRun;
}

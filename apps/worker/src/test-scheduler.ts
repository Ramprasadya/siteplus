import "dotenv/config";

import {
  getMonitorSchedule,
  getMonitoringQueue,
} from "@sitepulse/queue";

async function main() {
  const monitorId = process.argv[2];

  if (!monitorId) {
    throw new Error("Provide a monitor ID");
  }

  const queue = getMonitoringQueue();

  console.log("Queue name:", queue.name);

  console.log("Searching for:", `monitor-${monitorId}`);

  const scheduler = await getMonitorSchedule(monitorId);

  console.log("Monitor scheduler:", scheduler);

  const allSchedulers = await queue.getJobSchedulers(
    0,
    -1,
    true
  );

  console.log("Total schedulers:", allSchedulers.length);

  console.dir(allSchedulers, { depth: null });

  console.log(
    "Job counts:",
    await queue.getJobCounts()
  );
}

main()
  .catch(console.error)
  .finally(async () => {
    await getMonitoringQueue().close();
  });
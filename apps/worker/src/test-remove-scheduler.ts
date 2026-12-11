import "dotenv/config";

import {
  removeMonitorSchedule,
  getMonitoringQueue,
} from "@sitepulse/queue";

async function main() {

  const monitorId = process.argv[2];

  if (
    !monitorId ||
    !/^[a-fA-F0-9]{24}$/.test(monitorId)
  ) {
    throw new Error("Provide a valid monitor ID");
  }

  const removed = await removeMonitorSchedule(
    monitorId
  );

  console.log("Scheduler removed:", removed);
}

main()
  .catch(console.error)
  .finally(async () => {
    await getMonitoringQueue().close();
  });
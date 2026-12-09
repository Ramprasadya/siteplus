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

  const result = await getMonitorSchedule(
    monitorId
  );

  console.log(result);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getMonitoringQueue().close();
  });
import "dotenv/config";

import { setServers } from "node:dns";

import { Monitor } from "@sitepulse/database";

import {
  getMonitoringQueue,
} from "@sitepulse/queue";

import {
  runReconciliation,
} from "./services/scheduler-reconciliation";

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  setServers(dnsServers);
}

async function main() {

  const result = await runReconciliation();

  console.table(result);
}

main()
  .catch((error) => {

    console.error(error);

    process.exitCode = 1;

  })
  .finally(async () => {

    await getMonitoringQueue().close();

    await Monitor.db.close();
  });
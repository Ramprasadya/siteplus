import { checkHttp } from "@sitepulse/monitoring";

async function main() {
  console.log("Starting website monitoring...");

  const result = await checkHttp({
    url: "https://example.com",
    method: "GET",
    timeout: 10000,
  });

  console.log("Monitoring result:");
  console.table(result);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
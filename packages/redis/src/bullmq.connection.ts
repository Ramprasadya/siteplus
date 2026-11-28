import Redis from "ioredis";

export function createQueueConnection(
  type: "producer" | "worker"
) {
  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    throw new Error("REDIS_URL is not configured");
  }

  return new Redis(redisUrl, {
    maxRetriesPerRequest: type === "worker" ? null : 1,
    enableOfflineQueue: type === "worker",
    connectTimeout: 5000,
  });
}
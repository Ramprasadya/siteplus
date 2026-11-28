import Redis from "ioredis";

const globalForRedis = globalThis as typeof globalThis & {
  redisClient?: Redis;
};

export function getRedis(): Redis {
  if (globalForRedis.redisClient) {
    return globalForRedis.redisClient;
  }

  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    throw new Error("REDIS_URL is not configured");
  }

  const redis = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    connectTimeout: 5000,
    enableOfflineQueue: false,
    lazyConnect: true,
  });

  redis.on("error", (error) => {
    console.error("Redis connection error:", error.message);
  });

  globalForRedis.redisClient = redis;

  return redis;
}
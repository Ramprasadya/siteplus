import Redis from "ioredis";

const globalForRedis = globalThis as typeof globalThis & {
  redisClient?: Redis;
};
let connecting: Promise<void> | null = null;

function isRedisReady(redis: Redis): boolean {
  return redis.status === "ready";
}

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



export async function getReadyRedis(): Promise<Redis> {
  const redis = getRedis();

  if (isRedisReady(redis)) {
    return redis;
  }

  if (redis.status === "wait") {
    if (!connecting) {
      connecting = redis.connect().finally(() => {
        connecting = null;
      });
    }
  }

  if (connecting) {
    await connecting;
  }

  if (!isRedisReady(redis)) {
    throw new Error("Redis is unavailable");
  }

  return redis;
}
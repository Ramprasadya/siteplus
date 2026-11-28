import { NextResponse } from "next/server";
import { connectDB } from "@sitepulse/database";
import { getRedis } from "@sitepulse/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [mongodb, redis] = await Promise.allSettled([
    (async () => {
      const db = await connectDB();

      await db.connection.db!.admin().ping();

      return true;
    })(),

    (async () => {
      const client = getRedis();

      if (client.status === "wait") {
        await client.connect();
      }

      return (await client.ping()) === "PONG";
    })(),
  ]);

  const databaseHealthy =
    mongodb.status === "fulfilled" &&
    mongodb.value === true;

  const redisHealthy =
    redis.status === "fulfilled" &&
    redis.value === true;

  const healthy = databaseHealthy && redisHealthy;

  return NextResponse.json(
    {
      success: healthy,
      services: {
        mongodb: databaseHealthy
          ? "connected"
          : "disconnected",

        redis: redisHealthy
          ? "connected"
          : "disconnected",
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,
    }
  );
}
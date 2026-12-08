
import { getRedis } from "./connection";
import { getReadyRedis } from "./connection";

interface RateLimitOptions {
  key: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
}

const RATE_LIMIT_SCRIPT = `
  local count = redis.call("INCR", KEYS[1])

  if count == 1 then
    redis.call("EXPIRE", KEYS[1], ARGV[1])
  end

  local ttl = redis.call("TTL", KEYS[1])

  return {count, ttl}
`;

export async function rateLimit({
  key,
  limit,
  windowSeconds,
}: RateLimitOptions): Promise<RateLimitResult> {

 const redis = await getReadyRedis();
 
  const result = await redis.eval(
    RATE_LIMIT_SCRIPT,
    1,
    `sitepulse:rate-limit:${key}`,
    windowSeconds
  ) as [number, number];

  const [count, ttl] = result;

  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfter: Math.max(0, ttl),
  };
}

import { redis } from "../config/redis";
import { env } from "../config/env";

export async function checkRateLimit(sender: string) {
  const hourKey = new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
  const key = `rate:${sender}:${hourKey}`;

  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 3600);

  return count <= env.MAX_EMAILS_PER_HOUR;
}

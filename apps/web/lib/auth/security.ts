import "server-only";

import { createHash } from "node:crypto";
import { rateLimit } from "@sitepulse/redis";

function hashIdentifier(value: string): string {
  return createHash("sha256")
    .update(value.trim().toLowerCase())
    .digest("hex");
}

export async function checkLoginLimit(email: string) {
  return rateLimit({
    key: `login:${hashIdentifier(email)}`,
    limit: 5,
    windowSeconds: 15 * 60,
  });
}

export async function checkRegistrationLimit(
  email: string
) {
  return rateLimit({
    key: `register:${hashIdentifier(email)}`,
    limit: 3,
    windowSeconds: 60 * 60,
  });
} 
import "server-only";

import {
  AuthorizationError,
} from "./authorization-error";

export function requireSameOrigin(
  request: Request
): void {

  const appUrl = process.env.AUTH_URL;

  if (!appUrl) {
    throw new Error("AUTH_URL is not configured");
  }

  const expectedOrigin = new URL(appUrl).origin;

  const requestOrigin =
    request.headers.get("origin");

  if (requestOrigin !== expectedOrigin) {
    throw new AuthorizationError(
      403,
      "Invalid request origin"
    );
  }
}
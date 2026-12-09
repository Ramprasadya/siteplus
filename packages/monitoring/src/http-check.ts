
import { performance } from "node:perf_hooks";

import { safeRequest } from "./security/safe-request";

import type {
  HttpCheckOptions,
  HttpCheckResult,
} from "./types";

export async function checkHttp({
  url,
  method = "GET",
  timeout = 10000,
}: HttpCheckOptions): Promise<HttpCheckResult> {

  const startedAt = performance.now();

  try {

    const result = await safeRequest({
      url,
      method,
      timeout,
    });

    const isUp =
      result.statusCode >= 200 &&
      result.statusCode < 300;

    return {
      url,

      status: isUp ? "up" : "down",

      statusCode: result.statusCode,

      responseTime: result.responseTime,

      error: isUp
        ? null
        : `HTTP ${result.statusCode}`,

      checkedAt: new Date(),
    };

  } catch (error) {

    return {
      url,

      status: "down",

      statusCode: null,

      responseTime: Math.round(
        performance.now() - startedAt
      ),

      error:
        error instanceof Error
          ? error.message
          : "Monitoring request failed",

      checkedAt: new Date(),
    };
  }
}

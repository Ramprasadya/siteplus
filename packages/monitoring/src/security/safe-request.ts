
import http from "node:http";
import https from "node:https";
import { performance } from "node:perf_hooks";

import {
  resolveSafeTarget,
} from "./validate-url";

interface SafeRequestOptions {
  url: string;
  method?: "GET" | "HEAD";
  timeout?: number;
}

export interface SafeRequestResult {
  statusCode: number;
  responseTime: number;
}

export async function safeRequest({
  url,
  method = "GET",
  timeout = 10000,
}: SafeRequestOptions): Promise<SafeRequestResult> {

  if (method !== "GET" && method !== "HEAD") {
    throw new Error("Unsupported HTTP method");
  }

  if (
    !Number.isFinite(timeout) ||
    timeout < 1000 ||
    timeout > 30000
  ) {
    throw new Error("Invalid request timeout");
  }

  const startedAt = performance.now();

  // Covers both DNS resolution and the HTTP request.
  const signal = AbortSignal.timeout(timeout);

  const target = await new Promise<
    Awaited<ReturnType<typeof resolveSafeTarget>>
  >((resolve, reject) => {

    const onAbort = () => {
      reject(new Error("DNS resolution timed out"));
    };

    signal.addEventListener("abort", onAbort, {
      once: true,
    });

    resolveSafeTarget(url)
      .then(resolve, reject)
      .finally(() => {
        signal.removeEventListener(
          "abort",
          onAbort
        );
      });
  });

  signal.throwIfAborted();

  const isHttps = target.url.protocol === "https:";

  const transport = isHttps ? https : http;

  return new Promise((resolve, reject) => {

    const request = transport.request(
      {
        protocol: target.url.protocol,

        // Connect directly to the validated IP.
        hostname: target.address,

        port: isHttps ? 443 : 80,

        path:
          target.url.pathname +
          target.url.search,

        method,

        family: 4,

        agent: false,

        signal,

        headers: {
          Host: target.url.host,
          "User-Agent": "SitePulse-Monitor/1.0",
          Accept: "*/*",
          Connection: "close",
        },

        ...(isHttps
          ? {
              // Preserve TLS hostname verification.
              servername: target.url.hostname,
              rejectUnauthorized: true,
            }
          : {}),
      },

      (response) => {

        const responseTime = Math.round(
          performance.now() - startedAt
        );

        const statusCode = response.statusCode;

        // Only response headers are needed.
        // Do not download arbitrary response bodies.
        response.destroy();

        if (statusCode === undefined) {
          reject(new Error("Missing HTTP status"));
          return;
        }

        resolve({
          statusCode,
          responseTime,
        });
      }
    );

    request.once("error", reject);

    request.end();
  });
}

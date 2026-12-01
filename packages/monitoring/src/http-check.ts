import type {
  HttpCheckOptions,
  HttpCheckResult,
} from "./types";



const ALLOWED_URLS = new Set([
  "https://example.com/",
]);

export async function checkHttp({
  url,
  method = "GET",
  timeout = 10000,
}: HttpCheckOptions): Promise<HttpCheckResult> {

  const target = new URL(url);

  // Temporary restriction for development.
  if (!ALLOWED_URLS.has(target.href)) {
    throw new Error("Monitoring URL is not allowed");
  }

  const startedAt = performance.now();
  const checkedAt = new Date();

  try {
    const response = await fetch(target, {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(timeout),
      cache: "no-store",
      headers: {
        "User-Agent": "SitePulse-Monitor/1.0",
      },
    });

    const responseTime = Math.round(
      performance.now() - startedAt
    );

    const statusCode = response.status;

    const isUp =
      statusCode >= 200 && statusCode < 300;

    // We only need response headers, not the full body.
    await response.body?.cancel();

    return {
      url,
      status: isUp ? "up" : "down",
      statusCode,
      responseTime,
      error: isUp ? null : `HTTP ${statusCode}`,
      checkedAt,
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
          : "Unknown monitoring error",
      checkedAt,
    };
  }
}
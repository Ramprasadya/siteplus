export function validateWorkerEnv(): void {
  const required = [
    "MONGODB_URI",
    "REDIS_URL",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASSWORD",
    "SMTP_FROM",
    "APP_URL",
  ];

  const missing = required.filter(
    (key) => !process.env[key]?.trim()
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing environment variables: ${missing.join(", ")}`
    );
  }

  const smtpPort = Number(process.env.SMTP_PORT);

  if (
    !Number.isInteger(smtpPort) ||
    smtpPort < 1 ||
    smtpPort > 65535
  ) {
    throw new Error("Invalid SMTP_PORT");
  }

  const appUrl = new URL(process.env.APP_URL!);

  if (!["http:", "https:"].includes(appUrl.protocol)) {
    throw new Error("Invalid APP_URL protocol");
  }

  if (
    process.env.NODE_ENV === "production" &&
    appUrl.protocol !== "https:"
  ) {
    throw new Error("Production APP_URL must use HTTPS");
  }

  console.log("[Environment] Worker configuration validated");
}
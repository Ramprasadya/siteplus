
import nodemailer from "nodemailer";

import type { Transporter } from "nodemailer";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

let transporter: Transporter | null = null;

function requireEnv(key: string): string {
  const value = process.env[key];

  if (!value) {
    throw new Error(
      `Missing environment variable: ${key}`
    );
  }

  return value;
}

export function getEmailTransporter(): Transporter {
  if (transporter) {
    return transporter;
  }

  const port = Number(requireEnv("SMTP_PORT"));

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid SMTP_PORT");
  }

  const secure = process.env.SMTP_SECURE === "true";

  transporter = nodemailer.createTransport({
    host: requireEnv("SMTP_HOST"),

    port,

    secure,

    requireTLS: !secure,

    auth: {
      user: requireEnv("SMTP_USER"),
      pass: requireEnv("SMTP_PASSWORD"),
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
  });

  return transporter;
}

export async function verifyEmailConnection() {
  const transport = getEmailTransporter();

  await transport.verify();

  console.log("[Email] SMTP connection verified");
}

export async function sendEmail(
  input: SendEmailInput
) {
  const transport = getEmailTransporter();

  const info = await transport.sendMail({
    from: requireEnv("SMTP_FROM"),

    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,

    disableFileAccess: true,
    disableUrlAccess: true,
  });

  if (info?.accepted?.length === 0) {
    throw new Error("SMTP server accepted no recipients");
  }

  const previewUrl = nodemailer.getTestMessageUrl(info);

  return {
    messageId: info.messageId,
    previewUrl: previewUrl || null,
  };
}

export function closeEmailTransporter() {
  transporter?.close();
  transporter = null;
}

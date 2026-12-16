import "dotenv/config";
import nodemailer from "nodemailer";

async function main() {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    requireTLS: true,

    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
  });

  try {
    await transporter.verify();

    console.log("SMTP authentication successful!");
    console.log("SMTP server is ready to send emails.");
  } finally {
    transporter.close();
  }
}

main().catch((error) => {
  console.error("SMTP verification failed:", error.message);
  process.exitCode = 1;
});
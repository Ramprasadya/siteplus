import "dotenv/config";

import {
  sendEmail,
  verifyEmailConnection,
  closeEmailTransporter,
} from "./services/email.service";

console.log({
host: process.env.SMTP_HOST,
port: process.env.SMTP_PORT,
secure: process.env.SMTP_SECURE,
user: process.env.SMTP_USER,
passwordLength: process.env.SMTP_PASSWORD?.length,
passwordExists: Boolean(process.env.SMTP_PASSWORD),
passwordContainsSpaces: /\s/.test(
  process.env.SMTP_PASSWORD ?? ""
),
});
async function main() {


  await verifyEmailConnection();

  const result = await sendEmail({
    to: "yadavramprasad563@gmail.com",

    subject: "SitePulse email service test",

    text: "Your SitePulse email service is working.",

    html: `
      <h1>SitePulse</h1>

      <p>Your email notification service is working.</p>

      <p>You are ready to send monitoring alerts.</p>
    `,
  });

  console.log("Email accepted:", result);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    closeEmailTransporter();
  });
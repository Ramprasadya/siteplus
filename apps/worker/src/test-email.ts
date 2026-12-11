import "dotenv/config";

import {
  sendEmail,
  verifyEmailConnection,
  closeEmailTransporter,
} from "./services/email.service";

async function main() {
  await verifyEmailConnection();

  const result = await sendEmail({
    to: "test@example.com",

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
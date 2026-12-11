import nodemailer from "nodemailer";

async function main() {
  const account = await nodemailer.createTestAccount();

  console.log(`
SMTP_HOST=${account.smtp.host}
SMTP_PORT=${account.smtp.port}
SMTP_SECURE=${account.smtp.secure}
SMTP_USER=${account.user}
SMTP_PASSWORD=${account.pass}
SMTP_FROM="SitePulse <${account.user}>"
  `);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
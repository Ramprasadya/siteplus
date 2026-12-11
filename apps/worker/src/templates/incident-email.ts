
export interface IncidentEmailInput {
  event: "incident.opened" | "incident.resolved";

  monitorName: string;
  monitorUrl: string;

  workspaceId: string;
  monitorId: string;

  statusCode: number | null;
  occurredAt: string;

  duration?: number | null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function createIncidentEmail(
  input: IncidentEmailInput
) {
  const recovered =
    input.event === "incident.resolved";

  const color = recovered
    ? "#059669"
    : "#dc2626";

  const title = recovered
    ? "Website recovered"
    : "Website is down";

  const description = recovered
    ? "Your monitored website is operational again."
    : "SitePulse has detected an incident.";

  const name = escapeHtml(input.monitorName);
  const url = escapeHtml(input.monitorUrl);

  const status = input.statusCode ?? "No response";

  const occurredAt = new Date(
    input.occurredAt
  ).toISOString();

  const appUrl =
    process.env.APP_URL ?? "http://localhost:3000";

  const dashboardUrl = new URL(
    `/dashboard/${encodeURIComponent(input.workspaceId)}/monitors/${encodeURIComponent(input.monitorId)}`,
    appUrl
  ).toString();

  const duration =
    input.duration != null
      ? `${Math.floor(input.duration / 60)}m ${input.duration % 60}s`
      : "Not available";

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="
        margin:0;
        padding:24px;
        background:#f4f4f5;
        font-family:Arial,sans-serif;
        color:#18181b;
      ">
        <div style="
          max-width:580px;
          margin:auto;
          background:#ffffff;
          border:1px solid #e4e4e7;
          border-radius:12px;
          padding:32px;
        ">

          <h2 style="margin:0 0 24px;">
            SitePulse
          </h2>

          <div style="
            border-left:4px solid ${color};
            padding:16px;
            background:#fafafa;
          ">
            <h1 style="
              font-size:24px;
              margin:0 0 12px;
              color:${color};
            ">
              ${title}
            </h1>

            <p style="margin:0;color:#52525b;">
              ${description}
            </p>
          </div>

          <table style="
            width:100%;
            margin:24px 0;
            border-collapse:collapse;
          ">
            <tr>
              <td style="padding:12px 0;color:#71717a;">
                Monitor
              </td>

              <td style="padding:12px 0;">
                ${name}
              </td>
            </tr>

            <tr>
              <td style="padding:12px 0;color:#71717a;">
                URL
              </td>

              <td style="padding:12px 0;word-break:break-all;">
                ${url}
              </td>
            </tr>

            <tr>
              <td style="padding:12px 0;color:#71717a;">
                HTTP status
              </td>

              <td style="padding:12px 0;color:${color};">
                ${status}
              </td>
            </tr>

            <tr>
              <td style="padding:12px 0;color:#71717a;">
                Event time (UTC)
              </td>

              <td style="padding:12px 0;">
                ${occurredAt}
              </td>
            </tr>

            ${
              recovered
                ? `
                  <tr>
                    <td style="padding:12px 0;color:#71717a;">
                      Observed downtime
                    </td>
                    <td style="padding:12px 0;">
                      ${duration}
                    </td>
                  </tr>
                `
                : ""
            }

          </table>

          <a
            href="${escapeHtml(dashboardUrl)}"
            style="
              display:block;
              padding:14px;
              background:#18181b;
              color:#ffffff;
              text-align:center;
              border-radius:8px;
              text-decoration:none;
            "
          >
            View monitor details
          </a>

          <p style="
            font-size:12px;
            color:#a1a1aa;
            margin-top:24px;
          ">
            Automated monitoring notification from SitePulse.
          </p>

        </div>
      </body>
    </html>
  `;

  return {
    subject: `[SitePulse] ${title}: ${input.monitorName.replace(/[\r\n]/g, " ")}`,

    html,

    text: [
      title,
      description,
      `Monitor: ${input.monitorName}`,
      `URL: ${input.monitorUrl}`,
      `HTTP status: ${status}`,
      `Event time: ${occurredAt}`,
      ...(recovered
        ? [`Observed downtime: ${duration}`]
        : []),
      `Dashboard: ${dashboardUrl}`,
    ].join("\n"),
  };
}

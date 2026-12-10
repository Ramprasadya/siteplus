
import { NextResponse } from "next/server";

import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspacePermission,
} from "../../../../../../../lib/auth/authorization";

import {
  getMonitorDetails,
  parseAnalyticsRange,
} from "../../../../../../../lib/monitors/monitor-analytics.service";

import {
  handleMonitorError,
  type MonitorRouteContext,
} from "../../../../../../../lib/monitors/monitor-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: MonitorRouteContext
): Promise<NextResponse> {

  try {

    const { workspaceId, monitorId } =
      await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.ANALYTICS_VIEW
      );

    // Analytics also exposes incident data.
    await requireWorkspacePermission(
      workspaceId,
      PERMISSIONS.INCIDENT_VIEW
    );

    await requireWorkspacePermission(
      workspaceId,
      PERMISSIONS.MONITOR_VIEW
    );

    const url = new URL(request.url);

    const range = parseAnalyticsRange(
      url.searchParams.get("range")
    );

    const data = await getMonitorDetails(
      access.workspaceId,
      monitorId,
      range
    );

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {
    return handleMonitorError(error);
  }
}

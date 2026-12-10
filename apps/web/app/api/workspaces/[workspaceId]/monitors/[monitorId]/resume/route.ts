
import { NextResponse } from "next/server";

import { PERMISSIONS } from "@sitepulse/database";

import {
  requireWorkspacePermission,
} from "../../../../../../../lib/auth/authorization";

import {
  requireSameOrigin,
} from "../../../../../../../lib/auth/require-same-origin";

import {
  resumeMonitor,
} from "../../../../../../../lib/monitors/monitor.service";

import {
  handleMonitorError,
  type MonitorRouteContext,
} from "../../../../../../../lib/monitors/monitor-route";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: MonitorRouteContext
): Promise<NextResponse> {

  try {

    requireSameOrigin(request);

    const { workspaceId, monitorId } =
      await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.MONITOR_UPDATE
      );

    const monitor = await resumeMonitor(
      access.workspaceId,
      monitorId
    );

    return NextResponse.json({
      success: true,
      message: "Monitor resumed",
      data: monitor,
    });

  } catch (error) {
    return handleMonitorError(error);
  }
}

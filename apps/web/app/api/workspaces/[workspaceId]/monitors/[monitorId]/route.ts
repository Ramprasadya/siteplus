
import { NextResponse } from "next/server";

import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  updateMonitorSchema,
} from "@sitepulse/validation";

import {
  requireWorkspacePermission,
} from "../../../../../../lib/auth/authorization";

import {
  requireSameOrigin,
} from "../../../../../../lib/auth/require-same-origin";

import {
  getMonitor,
  updateMonitor,
  deleteMonitor,
} from "../../../../../../lib/monitors/monitor.service";

import {
  handleMonitorError,
  type MonitorRouteContext,
} from "../../../../../../lib/monitors/monitor-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Get monitor details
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
        PERMISSIONS.MONITOR_VIEW
      );

    const monitor = await getMonitor(
      access.workspaceId,
      monitorId
    );

    return NextResponse.json({
      success: true,
      data: monitor,
    });

  } catch (error) {
    return handleMonitorError(error);
  }
}

// Update monitor
export async function PATCH(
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

    const body = await request
      .json()
      .catch(() => null);

    const validation =
      updateMonitorSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors:
            validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const monitor = await updateMonitor(
      access.workspaceId,
      monitorId,
      validation.data
    );

    return NextResponse.json({
      success: true,
      message: "Monitor updated",
      data: monitor,
    });

  } catch (error) {
    return handleMonitorError(error);
  }
}

// Delete monitor
export async function DELETE(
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
        PERMISSIONS.MONITOR_DELETE
      );

    const result = await deleteMonitor(
      access.workspaceId,
      monitorId
    );

    return NextResponse.json({
      success: true,
      message: "Monitor deleted",
      data: result,
    });

  } catch (error) {
    return handleMonitorError(error);
  }
}

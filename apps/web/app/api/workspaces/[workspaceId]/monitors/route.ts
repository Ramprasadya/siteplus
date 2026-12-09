
import { NextResponse } from "next/server";

import {
  Monitor,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspacePermission,
} from "../../../../../lib/auth/authorization";

import {
  AuthorizationError,
} from "../../../../../lib/auth/authorization-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{
    workspaceId: string;
  }>;
}

export async function GET(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse> {

  try {

    const { workspaceId } = await params;

    const access = await requireWorkspacePermission(
      workspaceId,
      PERMISSIONS.MONITOR_VIEW
    );

    const monitors = await Monitor.find({
      workspaceId: access.workspaceId,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      success: true,

      data: monitors,

      count: monitors.length,
    });

  } catch (error) {

    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.status }
      );
    }

    console.error("Monitor retrieval error", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve monitors",
      },
      { status: 500 }
    );
  }
}

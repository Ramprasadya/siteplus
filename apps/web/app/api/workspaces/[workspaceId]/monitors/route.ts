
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

import {
  createMonitorSchema,
} from "@sitepulse/validation";

import {
  UnsafeUrlError,
} from "@sitepulse/monitoring";

import {
  createMonitor,
} from "../../../../../lib/monitors/monitor.service";

import {
  requireSameOrigin,
} from "../../../../../lib/auth/require-same-origin";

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


export async function POST(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse> {

  try {

    // 1. Protect cookie-authenticated mutations.
    requireSameOrigin(request);

    // 2. Retrieve route parameters.
    const { workspaceId } = await params;

    // 3. Verify workspace access and permission.
    const access = await requireWorkspacePermission(
      workspaceId,
      PERMISSIONS.MONITOR_CREATE
    );

    // 4. Validate request body.
    const body = await request
      .json()
      .catch(() => null);

    const validation =
      createMonitorSchema.safeParse(body);

    if (!validation.success) {

      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors:
            validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 5. Create monitor and scheduler.
    const monitor = await createMonitor({

      workspaceId: access.workspaceId,

      input: validation.data,
    });

    // 6. Return the persisted monitor.
    return NextResponse.json(
      {
        success: true,

        message:
          monitor.scheduleStatus === "scheduled"
            ? "Monitor created successfully"
            : "Monitor created, but scheduling failed",

        data: monitor,
      },
      { status: 201 }
    );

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

    if (error instanceof UnsafeUrlError) {

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 400 }
      );
    }

    console.error(
      "Monitor creation failed",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create monitor",
      },
      { status: 500 }
    );
  }
}

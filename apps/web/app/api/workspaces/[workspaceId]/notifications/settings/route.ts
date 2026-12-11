
import { NextResponse } from "next/server";

import {
  Workspace,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  notificationSettingsSchema,
} from "@sitepulse/validation";

import {
  requireWorkspacePermission,
} from "../../../../../../lib/auth/authorization";

import {
  requireSameOrigin,
} from "../../../../../../lib/auth/require-same-origin";

import {
  AuthorizationError,
} from "../../../../../../lib/auth/authorization-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{
    workspaceId: string;
  }>;
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse> {
  try {
    requireSameOrigin(request);

    const { workspaceId } = await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.WORKSPACE_UPDATE
      );

    const body = await request
      .json()
      .catch(() => null);

    const validation =
      notificationSettingsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid notification settings",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const workspace =
      await Workspace.findByIdAndUpdate(
        access.workspaceId,
        {
          $set: {
            notificationSettings: validation.data,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!workspace) {
      return NextResponse.json(
        {
          success: false,
          message: "Workspace not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Notification settings updated",
      data: workspace.notificationSettings,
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

    console.error(
      "Notification settings update failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

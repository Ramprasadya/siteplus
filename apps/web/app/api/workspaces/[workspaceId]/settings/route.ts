
import { NextResponse } from "next/server";

import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  updateWorkspaceSettingsSchema,
} from "@sitepulse/validation";

import {
  requireWorkspacePermission,
} from "../../../../../lib/auth/authorization";

import {
  AuthorizationError,
} from "../../../../../lib/auth/authorization-error";

import {
  requireSameOrigin,
} from "../../../../../lib/auth/require-same-origin";

import {
  updateWorkspaceName,
  WorkspaceManagementError,
} from "../../../../../lib/auth/workspace-management.service";

export const runtime = "nodejs";

interface Context {
  params: Promise<{
    workspaceId: string;
  }>;
}

export async function PATCH(
  request: Request,
  { params }: Context
) {
  try {
    requireSameOrigin(request);

    const { workspaceId } = await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.WORKSPACE_UPDATE
      );

    const body = await request.json()
      .catch(() => null);

    const validation =
      updateWorkspaceSettingsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid workspace name",
        },
        { status: 400 }
      );
    }

    const workspace = await updateWorkspaceName(
      access.workspaceId,
      validation.data.name
    );

    return NextResponse.json({
      success: true,
      message: "Workspace settings updated",
      data: workspace,
    });

  } catch (error) {

    if (
      error instanceof AuthorizationError ||
      error instanceof WorkspaceManagementError
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.status }
      );
    }

    console.error(
      "[Workspace Settings]",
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


import { NextResponse } from "next/server";

import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  updateWorkspaceMemberSchema,
} from "@sitepulse/validation";

import {
  requireWorkspacePermission,
} from "../../../../../../lib/auth/authorization";

import {
  AuthorizationError,
} from "../../../../../../lib/auth/authorization-error";

import {
  requireSameOrigin,
} from "../../../../../../lib/auth/require-same-origin";

import {
  updateWorkspaceMember,
  removeWorkspaceMember,
  WorkspaceManagementError,
} from "../../../../../../lib/auth/workspace-management.service";

export const runtime = "nodejs";

interface Context {
  params: Promise<{
    workspaceId: string;
    memberId: string;
  }>;
}

function handleError(error: unknown) {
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

  console.error("[Member Management]", error);

  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    { status: 500 }
  );
}

export async function PATCH(
  request: Request,
  { params }: Context
) {
  try {
    requireSameOrigin(request);

    const {
      workspaceId,
      memberId,
    } = await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.MEMBER_UPDATE_ROLE
      );

    const body = await request.json()
      .catch(() => null);

    const validation =
      updateWorkspaceMemberSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid member role",
        },
        { status: 400 }
      );
    }

    const member = await updateWorkspaceMember(
      access.workspaceId,
      access.userId,
      memberId,
      validation.data.role
    );

    return NextResponse.json({
      success: true,
      message: "Member role updated",
      data: member,
    });

  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    requireSameOrigin(request);

    const {
      workspaceId,
      memberId,
    } = await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.MEMBER_REMOVE
      );

    await removeWorkspaceMember(
      access.workspaceId,
      access.userId,
      memberId
    );

    return NextResponse.json({
      success: true,
      message: "Member removed successfully",
    });

  } catch (error) {
    return handleError(error);
  }
}

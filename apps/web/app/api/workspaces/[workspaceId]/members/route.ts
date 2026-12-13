
import { NextResponse } from "next/server";

import {
  PERMISSIONS,
} from "@sitepulse/database";

import {
  addWorkspaceMemberSchema,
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
  getWorkspaceMembers,
  addWorkspaceMember,
  WorkspaceManagementError,
} from "../../../../../lib/auth/workspace-management.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Context {
  params: Promise<{
    workspaceId: string;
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

  console.error("[Workspace Members]", error);

  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    { status: 500 }
  );
}

export async function GET(
  request: Request,
  { params }: Context
) {
  try {
    const { workspaceId } = await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.MEMBER_VIEW
      );

    const members = await getWorkspaceMembers(
      access.workspaceId
    );

    return NextResponse.json({
      success: true,
      data: members,
    });

  } catch (error) {
    return handleError(error);
  }
}

export async function POST(
  request: Request,
  { params }: Context
) {
  try {
    requireSameOrigin(request);

    const { workspaceId } = await params;

    const access =
      await requireWorkspacePermission(
        workspaceId,
        PERMISSIONS.MEMBER_INVITE
      );

    if (access.role !== "owner") {
      return NextResponse.json(
        {
          success: false,
          message: "Only owners can add members",
        },
        { status: 403 }
      );
    }

    const body = await request.json()
      .catch(() => null);

    const validation =
      addWorkspaceMemberSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or role",
        },
        { status: 400 }
      );
    }

    const member = await addWorkspaceMember(
      access.workspaceId,
      access.userId,
      validation.data.email,
      validation.data.role
    );

    return NextResponse.json(
      {
        success: true,
        message: "Member added successfully",
        data: member,
      },
      { status: 201 }
    );

  } catch (error) {
    return handleError(error);
  }
}

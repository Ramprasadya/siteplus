
import { NextResponse } from "next/server";

import {
  PERMISSIONS,
  ROLE_PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspacePermission,
} from "../../../../lib/auth/authorization";

import {
  AuthorizationError,
} from "../../../../lib/auth/authorization-error";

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
      PERMISSIONS.WORKSPACE_VIEW
    );

    return NextResponse.json({
      success: true,

      data: {
        ...access.workspace,

        role: access.role,

        permissions: ROLE_PERMISSIONS[access.role],
      },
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

    console.error("Workspace details error", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

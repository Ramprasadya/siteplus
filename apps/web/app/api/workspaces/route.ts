
import { NextRequest, NextResponse } from "next/server";

import {
  createWorkspace,
  getUserWorkspaces,
} from "@sitepulse/database";

import {
  createWorkspaceSchema,
} from "@sitepulse/validation";

import {
  getApiUser,
} from "../../../lib/auth/get-api-user";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET: Retrieve authenticated user's workspaces.
export async function GET(): Promise<NextResponse> {
  try {

    const user = await getApiUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const workspaces = await getUserWorkspaces(
      user.id
    );

    return NextResponse.json({
      success: true,
      data: workspaces,
    });

  } catch (error) {

    console.error("Workspace retrieval failed", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve workspaces",
      },
      { status: 500 }
    );
  }
}

// POST: Create a new team workspace.
export async function POST(
  request: NextRequest
): Promise<NextResponse> {
  try {

    // Protect cookie-authenticated mutations.
    const expectedOrigin = new URL(
      process.env.AUTH_URL!
    ).origin;

    if (
      request.headers.get("origin") !== expectedOrigin
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request origin",
        },
        { status: 403 }
      );
    }

    const user = await getApiUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);

    const validation =
      createWorkspaceSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const workspace = await createWorkspace({
      name: validation.data.name,
      userId: user.id,
      type: "team",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Workspace created successfully",
        data: workspace,
      },
      { status: 201 }
    );

  } catch (error) {

    console.error("Workspace creation failed", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create workspace",
      },
      { status: 500 }
    );
  }
}

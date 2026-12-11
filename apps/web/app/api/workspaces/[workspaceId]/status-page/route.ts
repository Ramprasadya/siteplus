
import { NextResponse } from "next/server";

import {
  Workspace,
  Monitor,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  statusPageSchema,
} from "@sitepulse/validation";

import {
  requireWorkspacePermission,
} from "../../../../../lib/auth/authorization";

import {
  requireSameOrigin,
} from "../../../../../lib/auth/require-same-origin";

import {
  AuthorizationError,
} from "../../../../../lib/auth/authorization-error";

export const runtime = "nodejs";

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

    const body = await request.json()
      .catch(() => null);

    const validation =
      statusPageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid status page settings",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      enabled,
      title,
      description,
      monitorIds,
    } = validation.data;

    const uniqueIds = [...new Set(
      monitorIds.map((id) => id.toLowerCase())
    )];

    const result = await Workspace.db.transaction(
      async (session) => {

        // Verify ownership of every selected monitor.
        const count = await Monitor.countDocuments({
          _id: { $in: uniqueIds },
          workspaceId: access.workspaceId,
        }).session(session);

        if (count !== uniqueIds.length) {
          return null;
        }

        const workspace =
          await Workspace.findByIdAndUpdate(
            access.workspaceId,
            {
              $set: {
                statusPage: {
                  enabled,
                  title,
                  description,
                },
              },
            },
            {
              session,
              returnDocument: "after",
              runValidators: true,
              strict: "throw",
            }
          );

        if (!workspace) {
          throw new Error("Workspace not found");
        }

        // Unpublish previously selected monitors.
        await Monitor.updateMany(
          {
            workspaceId: access.workspaceId,
            isPublic: true,
            _id: { $nin: uniqueIds },
          },
          {
            $set: { isPublic: false },
          },
          {
            session,
            strict: "throw",
          }
        );

        // Publish selected monitors.
        await Monitor.updateMany(
          {
            workspaceId: access.workspaceId,
            _id: { $in: uniqueIds },
          },
          {
            $set: { isPublic: true },
          },
          {
            session,
            strict: "throw",
          }
        );

        return {
          enabled: workspace.statusPage.enabled,
          title: workspace.statusPage.title,
          description: workspace.statusPage.description,
          slug: workspace.slug,
          monitorIds: uniqueIds,
        };
      }
    );

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid monitor selection",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Status page settings updated",
      data: result,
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
      "Status page settings failed:",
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

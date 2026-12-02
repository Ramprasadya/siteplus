
import { NextRequest, NextResponse } from "next/server";

import {
  connectDB,
  Incident,
} from "@sitepulse/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MONITOR_ID = "000000000000000000000002";

const WORKSPACE_ID = "000000000000000000000001";

export async function GET(
  request: NextRequest
): Promise<NextResponse> {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }

  try {
    await connectDB();

    const requestedStatus =
      request.nextUrl.searchParams.get("status") || "all";


    if (
      requestedStatus !== "all" &&
      requestedStatus !== "open" &&
      requestedStatus !== "resolved"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid incident status",
        },
        { status: 400 }
      );
    }

    const status = requestedStatus as "all" | "open" | "resolved";

    const filter = {
      monitorId: MONITOR_ID,
      workspaceId: WORKSPACE_ID,

      ...(status !== "all" ? { status } : {}),
    };

    const [incidents, openCount, resolvedCount] =
      await Promise.all([
        Incident.find(filter)
          .sort({ startedAt: -1 })
          .limit(100)
          .lean(),

        Incident.countDocuments({
          monitorId: MONITOR_ID,
          workspaceId: WORKSPACE_ID,
          status: "open",
        }),

        Incident.countDocuments({
          monitorId: MONITOR_ID,
          workspaceId: WORKSPACE_ID,
          status: "resolved",
        }),
      ]);

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalIncidents: openCount + resolvedCount,
          activeIncidents: openCount,
          resolvedIncidents: resolvedCount,
        },
        incidents,
      },
    });

  } catch (error) {
    console.error("Incident API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve incidents",
      },
      { status: 500 }
    );
  }
}

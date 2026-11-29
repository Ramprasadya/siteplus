
import { NextRequest, NextResponse } from "next/server";

import {
  connectDB,
  Monitor,
  getMonitorAnalytics,
  getMonitorHistory,
  type AnalyticsRange,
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
    const range =
      request.nextUrl.searchParams.get("range") || "24h";

    if (!["24h", "7d", "30d"].includes(range)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid analytics range",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const monitor = await Monitor.findOne({
      _id: MONITOR_ID,
      workspaceId: WORKSPACE_ID,
    }).lean();

    if (!monitor) {
      return NextResponse.json(
        {
          success: false,
          message: "Monitor not found",
        },
        { status: 404 }
      );
    }

    const [analytics, history] = await Promise.all([
      getMonitorAnalytics(
        MONITOR_ID,
        WORKSPACE_ID,
        range as AnalyticsRange
      ),

      getMonitorHistory(
        MONITOR_ID,
        WORKSPACE_ID,
        100
      ),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        monitor,
        analytics,
        history,
      },
    });

  } catch (error) {
    console.error("Analytics error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve analytics",
      },
      { status: 500 }
    );
  }
}

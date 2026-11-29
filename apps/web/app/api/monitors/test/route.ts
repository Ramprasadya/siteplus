
import { NextResponse } from "next/server";

import {
  connectDB,
  Monitor,
} from "@sitepulse/database";

import {
  scheduleMonitor,
  removeMonitorSchedule,
  getMonitorSchedule,
} from "@sitepulse/queue";

export const runtime = "nodejs";

const MONITOR_ID = "000000000000000000000002";

const WORKSPACE_ID = "000000000000000000000001";

export async function POST() : Promise<NextResponse> {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }

  try {
    await connectDB();

    const monitor = await Monitor.findOneAndUpdate(
      {
        _id: MONITOR_ID,
      },
      {
        $setOnInsert: {
          workspaceId: WORKSPACE_ID,
          name: "Example Website",
          url: "https://example.com",
          type: "http",
          method: "GET",
          timeout: 10000,
          status: "pending",
        },

        $set: {
          interval: 60,
          isActive: true,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    const scheduler = await scheduleMonitor(
      monitor._id.toString(),
      monitor.interval
    );

    return NextResponse.json(
      {
        success: true,
        message: "Recurring monitoring started",
        monitorId: monitor._id,
        scheduler,
      },
      { status: 202 }
    );

  } catch (error) {
    console.error("Scheduling error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to schedule monitor",
      },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }

  try {
    const scheduler = await getMonitorSchedule(
      MONITOR_ID
    );

    return NextResponse.json({
      success: true,
      scheduler: scheduler ?? null,
    });
  } catch (error) {
    console.error("Scheduler error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve scheduler",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(): Promise<NextResponse> {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }

  try {
    await connectDB();

    await Monitor.updateOne(
      { _id: MONITOR_ID },
      {
        $set: {
          isActive: false,
        },
      }
    );

    const removed = await removeMonitorSchedule(
      MONITOR_ID
    );

    return NextResponse.json({
      success: true,
      message: "Monitoring stopped",
      schedulerRemoved: removed,
    });

  } catch (error) {
    console.error("Stop monitoring error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to stop monitoring",
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";

import {
  getMonitoringQueue,
  JOB_NAMES,
} from "@sitepulse/queue";

export const runtime = "nodejs";

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }

  try {
    const queue = getMonitoringQueue();

    await queue.waitUntilReady();

    const job = await queue.add(JOB_NAMES.TEST, {
      message: "Hello from Next.js",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Job added successfully",
        jobId: job.id,
      },
      { status: 202 }
    );

  } catch (error) {
    console.error("Failed to add job:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to add job",
      },
      { status: 503 }
    );
  }
}
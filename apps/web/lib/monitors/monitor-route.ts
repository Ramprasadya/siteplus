import { NextResponse } from "next/server";

import { UnsafeUrlError } from "@sitepulse/monitoring";

import {
  AuthorizationError,
} from "../auth/authorization-error";

import { MonitorError } from "./monitor-error";

export interface MonitorRouteContext {
  params: Promise<{
    workspaceId: string;
    monitorId: string;
  }>;
}

export function handleMonitorError(
  error: unknown
): NextResponse {

  if (
    error instanceof AuthorizationError ||
    error instanceof MonitorError
  ) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: error.status }
    );
  }

  if (error instanceof UnsafeUrlError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 400 }
    );
  }

  console.error("Monitor operation failed", error);

  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    { status: 500 }
  );
}
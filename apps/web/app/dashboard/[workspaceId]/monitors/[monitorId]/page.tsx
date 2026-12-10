
import { notFound } from "next/navigation";

import {
  PERMISSIONS,
  hasPermission,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../../lib/auth/require-workspace";

import {
  getMonitorDetails,
  parseAnalyticsRange,
} from "../../../../../lib/monitors/monitor-analytics.service";

import {
  MonitorError,
} from "../../../../../lib/monitors/monitor-error";

import {
  MonitorDetails,
} from "../../../../../lib/monitors/monitor-details";

interface MonitorDetailsPageProps {
  params: Promise<{
    workspaceId: string;
    monitorId: string;
  }>;

  searchParams: Promise<{
    range?: string | string[];
  }>;
}

export default async function MonitorDetailsPage({
  params,
  searchParams,
}: MonitorDetailsPageProps) {

  const { workspaceId, monitorId } = await params;

  const query = await searchParams;

  const range = parseAnalyticsRange(
    query.range
  );

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.MONITOR_VIEW
  );

  if (
    !hasPermission(
      access.role,
      PERMISSIONS.ANALYTICS_VIEW
    ) ||
    !hasPermission(
      access.role,
      PERMISSIONS.INCIDENT_VIEW
    )
  ) {
    notFound();
  }

  try {

    const data = await getMonitorDetails(
      access.workspaceId,
      monitorId,
      range
    );

    return (
      <MonitorDetails
        workspaceId={access.workspaceId}
        data={data}
      />
    );

  } catch (error) {

    if (
      error instanceof MonitorError &&
      (
        error.status === 400 ||
        error.status === 404
      )
    ) {
      notFound();
    }

    throw error;
  }
}

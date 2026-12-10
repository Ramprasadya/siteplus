
import {
  Monitor,
  PERMISSIONS,
  hasPermission,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  MonitorList,
} from "../../../../components/monitors/monitor-list";

import type {
  MonitorData,
  MonitorPermissions,
} from "../../../../components/monitors/monitor.types";

interface MonitorsPageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function MonitorsPage({
  params,
}: MonitorsPageProps) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.MONITOR_VIEW
  );

  const documents = await Monitor.find({
    workspaceId: access.workspaceId,
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const monitors: MonitorData[] = documents.map(
    (monitor) => ({

      id: monitor._id.toString(),

      name: monitor.name,
      url: monitor.url,

      type: monitor.type,
      method: monitor.method,

      interval: monitor.interval,
      timeout: monitor.timeout,

      status: monitor.status,

      isActive: monitor.isActive,

      scheduleStatus:
        monitor.scheduleStatus ?? "pending",

      lastResponseTime:
        monitor.lastResponseTime ?? null,

      lastStatusCode:
        monitor.lastStatusCode ?? null,

      lastCheckedAt:
        monitor.lastCheckedAt
          ? monitor.lastCheckedAt.toISOString()
          : null,

      createdAt:
        monitor.createdAt.toISOString(),
    })
  );

  const permissions: MonitorPermissions = {

    canCreate: hasPermission(
      access.role,
      PERMISSIONS.MONITOR_CREATE
    ),

    canUpdate: hasPermission(
      access.role,
      PERMISSIONS.MONITOR_UPDATE
    ),

    canDelete: hasPermission(
      access.role,
      PERMISSIONS.MONITOR_DELETE
    ),
  };

  return (
    <MonitorList
      workspaceId={access.workspaceId}
      monitors={monitors}
      permissions={permissions}
    />
  );
}

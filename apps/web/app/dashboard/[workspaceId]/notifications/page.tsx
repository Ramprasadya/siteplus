
import { notFound } from "next/navigation";

import {
  Workspace,
  Notification,
  PERMISSIONS,
} from "@sitepulse/database";

import {
  requireWorkspace,
} from "../../../../lib/auth/require-workspace";

import {
  NotificationSettings,
} from "../../../../components/notifications/notification-settings";

import {
  NotificationHistory,
} from "../../../../components/notifications/notification-history";

import type {
  NotificationData,
  NotificationSettingsData,
} from "../../../../components/notifications/notification.types";

interface NotificationsPageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function NotificationsPage({
  params,
}: NotificationsPageProps) {

  const { workspaceId } = await params;

  const access = await requireWorkspace(
    workspaceId,
    PERMISSIONS.WORKSPACE_UPDATE
  );

  const filter = {
    workspaceId: access.workspaceId,
  };

  const [
    workspace,
    documents,
    total,
    sent,
    pending,
    failed,
  ] = await Promise.all([

    Workspace.findById(
      access.workspaceId
    ).lean(),

    Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),

    Notification.countDocuments(filter),

    Notification.countDocuments({
      ...filter,
      status: "sent",
    }),

    Notification.countDocuments({
      ...filter,
      status: {
        $in: [
          "pending",
          "queued",
          "processing",
        ],
      },
    }),

    Notification.countDocuments({
      ...filter,
      status: "failed",
    }),

  ]);

  if (!workspace) {
    notFound();
  }

  const settings: NotificationSettingsData = {
    emailEnabled:
      workspace.notificationSettings
        ?.emailEnabled ?? true,

    downtimeAlerts:
      workspace.notificationSettings
        ?.downtimeAlerts ?? true,

    recoveryAlerts:
      workspace.notificationSettings
        ?.recoveryAlerts ?? true,
  };

  const notifications: NotificationData[] =
    documents.map((item) => ({
      id: item._id.toString(),

      monitorId: item.monitorId.toString(),
      monitorName: item.monitorName,

      event: item.event,
      recipient: item.recipient,

      status: item.status,
      attempts: item.attempts,

      statusCode: item.statusCode ?? null,

      occurredAt: item.occurredAt.toISOString(),

      sentAt:
        item.sentAt?.toISOString() ?? null,

      createdAt:
        item.createdAt.toISOString(),
    }));

  return (
    <div className="space-y-6">

      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          Notifications
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          Manage incident alerts and monitor email delivery.
        </p>
      </header>

      <NotificationSettings
        key={access.workspaceId}
        workspaceId={access.workspaceId}
        initialSettings={settings}
      />

      <NotificationHistory
        notifications={notifications}
        summary={{
          total,
          sent,
          pending,
          failed,
        }}
      />

    </div>
  );
}

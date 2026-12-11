export interface NotificationSettingsData {
  emailEnabled: boolean;
  downtimeAlerts: boolean;
  recoveryAlerts: boolean;
}

export type NotificationStatus =
  | "pending"
  | "queued"
  | "processing"
  | "sent"
  | "failed";

export interface NotificationData {
  id: string;

  monitorId: string;
  monitorName: string;

  event:
    | "incident.opened"
    | "incident.resolved";

  recipient: string;

  status: NotificationStatus;

  attempts: number;

  statusCode: number | null;

  occurredAt: string;

  sentAt: string | null;

  createdAt: string;
}

export interface NotificationSummary {
  total: number;
  sent: number;
  pending: number;
  failed: number;
}
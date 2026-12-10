export type MonitorType = "http" | "api";

export type HttpMethod = "GET" | "HEAD";

export type MonitorHealthStatus =
  | "up"
  | "down"
  | "pending";

export type ScheduleStatus =
  | "pending"
  | "scheduled"
  | "failed"
  | "paused";

export interface MonitorData {
  id: string;

  name: string;
  url: string;

  type: MonitorType;
  method: HttpMethod;

  interval: number;
  timeout: number;

  status: MonitorHealthStatus;

  isActive: boolean;

  scheduleStatus: ScheduleStatus;

  lastResponseTime: number | null;
  lastStatusCode: number | null;
  lastCheckedAt: string | null;

  createdAt: string;
}

export interface MonitorPermissions {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}
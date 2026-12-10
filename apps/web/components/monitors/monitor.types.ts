export interface MonitorData {
  id: string;

  name: string;
  url: string;

  type: "http" | "api";
  method: "GET" | "HEAD";

  interval: number;
  timeout: number;

  status: "up" | "down" | "pending";

  isActive: boolean;

  scheduleStatus:
    | "pending"
    | "scheduled"
    | "failed"
    | "paused";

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
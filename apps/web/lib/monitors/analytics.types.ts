export type AnalyticsRange = "24h" | "7d" | "30d";

export interface CheckHistoryItem {
  id: string;

  status: "up" | "down";
  statusCode: number | null;

  responseTime: number | null;
  error: string | null;

  checkedAt: string;
}

export interface IncidentItem {
  id: string;

  status: "open" | "resolved";
  cause: string;

  statusCode: number | null;

  startedAt: string;
  resolvedAt: string | null;

  duration: number | null;
}
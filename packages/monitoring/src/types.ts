export interface HttpCheckOptions {
  url: string;
  method?: "GET" | "HEAD";
  timeout?: number;
}

export interface HttpCheckResult {
  url: string;
  status: "up" | "down";
  statusCode: number | null;
  responseTime: number;
  error: string | null;
  checkedAt: Date;
}
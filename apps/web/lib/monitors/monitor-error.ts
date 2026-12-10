export class MonitorError extends Error {
  constructor(
    public readonly status:
      | 400
      | 404
      | 409
      | 429
      | 503,
    message: string
  ) {
    super(message);

    this.name = "MonitorError";
  }
}
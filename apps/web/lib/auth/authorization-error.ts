export class AuthorizationError extends Error {
  constructor(
    public readonly status: 400 | 401 | 403 | 404,
    message: string
  ) {
    super(message);

    this.name = "AuthorizationError";
  }
}
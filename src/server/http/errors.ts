export class AppError extends Error {
  code: string;
  details?: unknown;
  status: number;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function badRequest(code: string, message: string, details?: unknown): AppError {
  return new AppError(400, code, message, details)
}

export function tooManyRequests(
  code = 'TOO_MANY_REQUESTS',
  message = 'Too many requests.',
  details?: unknown,
): AppError {
  return new AppError(429, code, message, details)
}

export function internalServerError(
  code = "INTERNAL_SERVER_ERROR",
  message = "Sorry. An internal error occurred",
): AppError {
  return new AppError(500, code, message);
}

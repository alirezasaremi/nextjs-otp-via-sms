export class ApiClientError extends Error {
  code?: string
  details?: unknown
  status?: number

  constructor(message: string, options?: { code?: string; details?: unknown; status?: number }) {
    super(message)
    this.name = 'ApiClientError'
    this.code = options?.code
    this.details = options?.details
    this.status = options?.status
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError
}

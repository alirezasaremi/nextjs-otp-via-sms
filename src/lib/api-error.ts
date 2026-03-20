import axios from "axios";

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


export function getApiErrorMessage(error: unknown, fallback: string,): string {
  if (axios.isAxiosError(error)) {
    const message = error?.response?.data.message || error.response?.data?.error?.message
    if (typeof message === 'string' && message.trim().length > 0) {
      return message
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }

  return fallback
}
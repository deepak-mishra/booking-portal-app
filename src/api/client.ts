import type { z } from 'zod'
import { apiErrorSchema, type ApiError } from './schemas.ts'

const UNKNOWN_ERROR: ApiError = {
  code: 'server_error',
  message: 'Something went wrong',
}

export class RequestError extends Error {
  readonly status: number
  readonly details: ApiError

  constructor(status: number, details: ApiError) {
    super(details.message)
    this.name = 'RequestError'
    this.status = status
    this.details = details
  }
}

export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api${path}`, options)
  if (!response.ok) {
    // The error may be an HTML page instead of JSON.
    const body: unknown = await response.json().catch(() => null)
    const apiError = apiErrorSchema.safeParse(body)
    throw new RequestError(response.status, apiError.data ?? UNKNOWN_ERROR)
  }

  return schema.parse(await response.json())
}

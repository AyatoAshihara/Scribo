/**
 * Type-safe API client for fetching data from the FastAPI backend
 * Base URL uses relative paths which work with same-origin proxy
 */

interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  body?: unknown
}

class APIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: unknown
  ) {
    super(message)
    this.name = 'APIError'
  }
}

/**
 * Type-safe fetch helper for API requests
 * @param url - API endpoint path (e.g., '/api/problems')
 * @param options - Fetch options (method, headers, body)
 * @returns Promise resolving to typed response data
 */
export async function api<T = unknown>(
  url: string,
  options: RequestConfig = {}
): Promise<T> {
  const { method = 'GET', headers = {}, body } = options

  const fullUrl = url.startsWith('/') ? url : `/${url}`
  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  }

  if (body) {
    config.body = JSON.stringify(body)
  }

  try {
    const response = await fetch(fullUrl, config)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new APIError(
        response.status,
        `API Error: ${response.status} ${response.statusText}`,
        errorData
      )
    }

    // Handle empty responses (e.g., 204 No Content)
    if (response.status === 204) {
      return undefined as T
    }

    return response.json() as Promise<T>
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }

    // Handle network errors
    throw new APIError(
      0,
      error instanceof Error ? error.message : 'Unknown error occurred',
      error
    )
  }
}

/**
 * Helper functions for common HTTP methods
 */
export const apiMethods = {
  get: <T = unknown>(url: string, options?: RequestConfig) =>
    api<T>(url, { ...options, method: 'GET' }),

  post: <T = unknown>(url: string, body?: unknown, options?: RequestConfig) =>
    api<T>(url, { ...options, method: 'POST', body }),

  put: <T = unknown>(url: string, body?: unknown, options?: RequestConfig) =>
    api<T>(url, { ...options, method: 'PUT', body }),

  patch: <T = unknown>(url: string, body?: unknown, options?: RequestConfig) =>
    api<T>(url, { ...options, method: 'PATCH', body }),

  delete: <T = unknown>(url: string, options?: RequestConfig) =>
    api<T>(url, { ...options, method: 'DELETE' }),
}

export { APIError }

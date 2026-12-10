const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim()
export const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '')

const TOKEN_STORAGE_KEY = 'avtren_admin_token'
const DEFAULT_TIMEOUT_MS = 8000

export class ApiError extends Error {
  readonly status: number
  readonly detail: string
  readonly retryAfter?: number

  constructor(status: number, detail: string, retryAfter?: number) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
    this.retryAfter = retryAfter
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearStoredToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function resolveMediaUrl(url: string): string {
  if (!url) return url
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url
  }
  if (url.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${url}`
  }
  return url
}

function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath
}

interface ValidationErrorDetail {
  msg?: string
}

interface ErrorBody {
  detail?: string | ValidationErrorDetail[]
}

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as ErrorBody
    if (typeof data.detail === 'string' && data.detail.trim()) {
      return data.detail
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const messages = data.detail
        .map((item) => item.msg)
        .filter((msg): msg is string => typeof msg === 'string' && msg.length > 0)
      if (messages.length > 0) {
        return messages.join('; ')
      }
    }
  } catch {
    // Fallback to HTTP status text when body is not JSON
  }
  return response.statusText || `HTTP ${response.status}`
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: BodyInit | object
  headers?: Record<string, string>
  auth?: boolean
  token?: string
  timeoutMs?: number
  signal?: AbortSignal
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    headers = {},
    auth = false,
    token,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal,
  } = options

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)

  const onExternalAbort = () => controller.abort()
  if (signal) {
    if (signal.aborted) {
      controller.abort()
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  }

  const authToken = token ?? (auth ? getStoredToken() : null)
  if (authToken) {
    requestHeaders.Authorization = `Bearer ${authToken}`
  }

  let preparedBody: BodyInit | undefined
  if (body !== undefined) {
    if (
      typeof body === 'string' ||
      body instanceof FormData ||
      body instanceof URLSearchParams ||
      body instanceof Blob
    ) {
      preparedBody = body
    } else {
      requestHeaders['Content-Type'] = 'application/json'
      preparedBody = JSON.stringify(body)
    }
  }

  try {
    const response = await fetch(buildApiUrl(path), {
      method,
      headers: requestHeaders,
      body: preparedBody,
      signal: controller.signal,
    })

    if (!response.ok) {
      const detail = await parseErrorDetail(response)
      const retryHeader = response.headers.get('Retry-After')
      const retryAfter = retryHeader ? Number.parseInt(retryHeader, 10) : undefined
      throw new ApiError(
        response.status,
        detail,
        Number.isFinite(retryAfter) ? retryAfter : undefined,
      )
    }

    if (response.status === 204) {
      return undefined as T
    }

    return (await response.json()) as T
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(408, 'Превышено время ожидания ответа сервера')
    }
    throw new ApiError(0, 'Сервер временно недоступен')
  } finally {
    window.clearTimeout(timeoutId)
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort)
    }
  }
}

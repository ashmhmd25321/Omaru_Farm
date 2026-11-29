/** Origin for API calls. Empty string = same-origin relative paths (Vite /api proxy in local dev). */
const rawBase = import.meta.env.VITE_API_BASE_URL ?? ''

export const API_BASE = String(rawBase).replace(/\/+$/, '')

/**
 * Join API base + path without creating `/api/api/...`.
 * Paths should usually start with `/api/...`.
 */
export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  // If base is "/api" (or ends with "/api") and path already includes "/api",
  // return the path as-is (or strip the duplicate prefix from base).
  if (API_BASE === '/api' && normalizedPath.startsWith('/api')) {
    return normalizedPath
  }
  if (API_BASE.endsWith('/api') && normalizedPath.startsWith('/api')) {
    return `${API_BASE.slice(0, -4)}${normalizedPath}`
  }

  return `${API_BASE}${normalizedPath}`
}

/**
 * Parse an API response as JSON without throwing cryptic "<!DOCTYPE" errors when
 * the server (or a proxy) returns HTML instead.
 */
export async function readApiJson<T = Record<string, unknown>>(
  res: Response,
  fallbackMessage = 'Request failed',
): Promise<T> {
  const text = await res.text()
  const trimmed = text.trim()
  if (!trimmed) {
    if (!res.ok) throw new Error(fallbackMessage)
    return {} as T
  }
  try {
    return JSON.parse(trimmed) as T
  } catch {
    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
      throw new Error(
        res.ok
          ? 'Server returned a web page instead of data. Please refresh and try again.'
          : `Request failed (${res.status}). Please refresh and try again.`,
      )
    }
    throw new Error(res.ok ? 'Could not read server response' : fallbackMessage)
  }
}

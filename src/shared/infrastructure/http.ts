export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
type Credentials = {
  token: () => string | null
  revision: () => number
  refresh: () => Promise<boolean>
  clear: () => void
}
let credentials: Credentials | null = null
export function configureCredentials(value: Credentials) {
  credentials = value
}
const configured =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:5080/api/v1' : '/api/v1')
const base = configured.replace(/\/$/, '')
export type RequestOptions = {
  method?: string
  body?: unknown
  signal?: AbortSignal
  authenticated?: boolean
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
  retried = false,
): Promise<T> {
  if (!path.startsWith('/') || path.startsWith('//'))
    throw new ApiError('Ruta de API no válida.', 0)
  const url = new URL(base, globalThis.location?.origin || 'http://localhost')
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new ApiError('Revisa la dirección configurada para la API.', 0)
  if (globalThis.location?.protocol === 'https:' && url.protocol !== 'https:')
    throw new ApiError('La API publicada necesita HTTPS.', 0)
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const token = options.authenticated === false ? null : credentials?.token()
  const revision = credentials?.revision()
  if (token) headers.Authorization = `Bearer ${token}`
  let response: Response
  try {
    response = await fetch(base + path, {
      method: options.method || 'GET',
      headers,
      credentials: 'omit',
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal
        ? AbortSignal.any([options.signal, AbortSignal.timeout(15000)])
        : AbortSignal.timeout(15000),
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(
      'No pudimos conectar con la API. Comprueba que está en ejecución e inténtalo otra vez.',
      0,
    )
  }
  if (response.status === 401 && token && !retried && options.authenticated !== false) {
    if (credentials?.revision() === revision) {
      const renewed = await credentials?.refresh()
      if (credentials?.revision() === revision) {
        if (renewed) return request<T>(path, options, true)
        credentials?.clear()
      }
    }
  }
  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as {
      title?: string
      errors?: Record<string, string[]>
    }
    const validation = problem.errors && Object.values(problem.errors).flat().join(' ')
    throw new ApiError(
      response.status === 429
        ? 'Demasiados intentos. Espera un minuto antes de continuar.'
        : validation || problem.title || 'No se pudo completar la operación.',
      response.status,
    )
  }
  if (response.status === 204) return null as T
  return response.json() as Promise<T>
}
export function query(values: Record<string, string | number | null | undefined>) {
  const result = new URLSearchParams()
  for (const [key, value] of Object.entries(values))
    if (value !== '' && value != null) result.set(key, String(value))
  return result.size ? '?' + result.toString() : ''
}
export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'No pudimos completar la operación.'
}
export function safeLink(value?: string | null): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : undefined
  } catch {
    return undefined
  }
}
export function asset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

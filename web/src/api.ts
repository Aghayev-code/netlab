import { lang } from './i18n/index.ts'
export class ApiFailure extends Error { constructor(public status: number, public code: string, message: string) { super(message) } }
let onSignedOut = () => {}
export const whenSignedOut = (f: () => void) => { onSignedOut = f }
async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  let r: Response
  try { r = await fetch(url, { method, headers: { 'x-lang': lang, ...(body === undefined ? {} : { 'content-type': 'application/json' }) }, body: body === undefined ? undefined : JSON.stringify(body) }) } catch { throw new ApiFailure(0, 'offline', 'The server cannot be reached. Check your connection and try again.') }
  const j = await r.json().catch(() => null)
  if (!r.ok) { if (r.status === 401 && j?.error === 'signed_out') onSignedOut(); throw new ApiFailure(r.status, j?.error ?? 'server', j?.message ?? 'Something went wrong. Please try again.') }
  return j as T
}
export const api = { get: <T,>(u: string) => call<T>('GET', u), post: <T,>(u: string, b: unknown = {}) => call<T>('POST', u, b), put: <T,>(u: string, b: unknown) => call<T>('PUT', u, b) }

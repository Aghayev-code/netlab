import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import type { Db } from './db.ts'
import type { User } from '../shared/api.ts'

const N = 2 ** 15, KEY = 32, opts = { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }
const derive = (pw: string, salt: Buffer) => new Promise<Buffer>((ok, no) => scrypt(pw.normalize('NFKC'), salt, KEY, opts, (e, k) => (e ? no(e) : ok(k))))
export async function hashPassword(pw: string) { const s = randomBytes(16); return `scrypt$${N}$${s.toString('base64')}$${(await derive(pw, s)).toString('base64')}` }
export async function verifyPassword(pw: string, stored: string) { const [, , s, h] = stored.split('$'); return timingSafeEqual(await derive(pw, Buffer.from(s, 'base64')), Buffer.from(h, 'base64')) }
/** Compared against when the account does not exist, so that response time does not reveal which emails are registered. */
export const DUMMY = await hashPassword(randomBytes(16).toString('hex'))

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789' // no characters that are easily confused
export const temporaryPassword = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-')

export const SESSION_DAYS = 30
const sha = (t: string) => createHash('sha256').update(t).digest('hex') // only the hash is stored
export async function createSession(db: Db, userId: string) {
  const token = randomBytes(32).toString('base64url')
  await db.q('DELETE FROM sessions WHERE expires_at < now()')
  await db.q(`INSERT INTO sessions(token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '${SESSION_DAYS} days')`, [sha(token), userId])
  return token
}
export async function sessionUser(db: Db, token: string | undefined): Promise<User | null> {
  if (!token) return null
  const [u] = await db.q<{ id: string; email: string; name: string; created_at: string | Date }>('SELECT u.id, u.email, u.name, u.created_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()', [sha(token)])
  return u ? { id: u.id, email: u.email, name: u.name, createdAt: new Date(u.created_at).toISOString() } : null
}
export const dropSession = (db: Db, token: string) => db.q('DELETE FROM sessions WHERE token_hash = $1', [sha(token)])
export const dropAllSessions = (db: Db, userId: string) => db.q('DELETE FROM sessions WHERE user_id = $1', [userId])
export const dropOtherSessions = (db: Db, userId: string, token: string) => db.q('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [userId, sha(token)])

/** Fixed-window limiter, per process. Enough for a single instance; move to the database before scaling out. */
export class Limiter {
  private hits = new Map<string, { n: number; until: number }>()
  constructor(private max: number, private windowMs: number) {}
  clear(key: string) { this.hits.delete(key) }
  hit(key: string): boolean {
    const now = Date.now(), h = this.hits.get(key)
    if (this.hits.size > 10000) for (const [k, v] of this.hits) if (v.until < now) this.hits.delete(k)
    if (!h || h.until < now) { this.hits.set(key, { n: 1, until: now + this.windowMs }); return true }
    return ++h.n <= this.max
  }
}

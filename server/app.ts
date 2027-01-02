import { validVlanList } from '../shared/sim/build.ts'
import cookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import fastifyStatic from '@fastify/static'
import Fastify, { type FastifyRequest } from 'fastify'
import { existsSync } from 'node:fs'
import { z } from 'zod'
import type { Course } from '../content/load.ts'
import type { AdminDetail, AdminUser, AdminUsers, User } from '../shared/api.ts'
import { MAX_PROOF } from '../shared/proof.ts'
import { FIELD_CAPTURES, fieldPcap } from '../shared/field-captures.ts'
import type { Lang } from '../shared/i18n.ts'
import type { LabSubmission } from '../shared/labs.ts'
import { createSession, dropAllSessions, dropOtherSessions, dropSession, DUMMY, hashPassword, Limiter, SESSION_DAYS, sessionUser as storedUser, temporaryPassword, verifyPassword } from './auth.ts'
import type { Db } from './db.ts'
import { ApiError, Learning } from './learning.ts'

const s = (n: number) => z.string().max(n), ip = s(18)
const iface = z.strictObject({ id: s(20), mac: z.string().regex(/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/), up: z.boolean(), ip: ip.optional(), prefix: z.number().int().min(0).max(32).optional(), mode: z.enum(['access', 'trunk']).optional(), vlan: z.number().int().min(1).max(4094).optional(), radio: z.boolean().optional(), allowed: z.string().max(60).refine(validVlanList).optional(), native: z.number().int().min(1).max(4094).optional(), isolated: z.boolean().optional(), trusted: z.boolean().optional(), parent: s(20).optional(), mtu: z.number().int().min(576).max(9216).optional(), phy: z.enum(['100full', '100half', '10half']).optional(), helper: ip.optional(), vrrp: z.strictObject({ ip, priority: z.number().int().min(1).max(254), track: s(20).optional() }).optional(), ip6: s(43).optional(), ra: z.enum(['on', 'high']).optional(), cost: z.number().int().min(1).max(65535).optional(), area: z.number().int().min(0).max(999).optional(), passive: z.boolean().optional(), desc: s(80).optional() })
const secret = z.enum(['password', 'secret']), word = s(40)
const port = z.number().int().min(1).max(65535), pool = z.strictObject({ start: ip, end: ip, prefix: z.number().int().min(8).max(30), gateway: ip.optional(), dns: ip.optional() })
const device = z.strictObject({
  id: s(30), type: z.enum(['pc', 'laptop', 'server', 'switch', 'hub', 'router', 'firewall', 'ap']), name: z.string().min(1).max(30), x: z.number(), y: z.number(), ifaces: z.array(iface).min(1).max(24),
  os: z.enum(['windows', 'linux']).optional(), gateway: ip.optional(), dns: ip.optional(), dhcp: z.boolean().optional(), routes: z.array(z.strictObject({ dest: s(20), nextHop: ip.or(z.literal('null0')), distance: z.number().int().min(1).max(254).optional() })).max(20).optional(),
  acl: z.array(z.strictObject({ action: z.enum(['permit', 'deny']), proto: z.enum(['any', 'icmp', 'tcp', 'udp']), src: s(20), dst: s(20), port: z.number().int().min(1).max(65535).optional() })).max(30).optional(),
  services: z.strictObject({ http: z.boolean().optional(), ssh: z.boolean().optional(), dns: z.record(s(100), ip).refine((r) => Object.keys(r).length <= 30).optional(), dhcp: pool.optional(), pools: z.array(pool).max(8).optional(), reserved: z.record(s(17), ip).refine((r) => Object.keys(r).length <= 30).optional(), https: z.strictObject({ name: s(100), issuer: z.enum(['public', 'self']), expired: z.boolean().optional() }).optional() }).optional(),
  nat: z.strictObject({ outside: s(20), overload: z.boolean(), statics: z.array(z.strictObject({ ext: ip, extPort: port.optional(), int: ip, intPort: port.optional() })).max(20) }).optional(),
  ospf: z.strictObject({ originate: z.boolean().optional(), rid: ip.optional(), networks: z.array(z.strictObject({ net: ip, wild: ip, area: z.number().int().min(0).max(999) })).max(20).optional() }).optional(),
  vlans: z.record(s(4), s(32)).refine((r) => Object.keys(r).length <= 60).optional(), startup: s(20_000).refine((t) => { try { return saved.safeParse(JSON.parse(t)).success } catch { return false } }).optional(),
  admin: z.strictObject({ enable: z.strictObject({ kind: secret, value: word }).optional(), users: z.array(z.strictObject({ name: word, kind: secret, value: word })).max(8).optional(), domain: word.optional(), rsa: z.number().int().min(360).max(4096).optional(), vty: z.strictObject({ login: z.enum(['line', 'local']).optional(), input: z.enum(['ssh', 'telnet', 'all', 'none']).optional(), password: word.optional() }).optional() }).optional(),
  hostfw: z.strictObject({ on: z.boolean(), rules: z.array(z.strictObject({ action: z.enum(['allow', 'deny']), proto: z.enum(['tcp', 'udp']).optional(), port: z.number().int().min(1).max(65535), src: s(43) })).max(30) }).optional(),
  snooping: z.boolean().optional(), stp: z.number().int().min(0).max(61440).optional(),
  v6: z.strictObject({ auto: z.boolean().optional(), gateway: s(50).optional(), routes: z.array(z.strictObject({ dest: s(43), nextHop: s(50) })).max(20).optional(), raGuard: z.boolean().optional(), routing: z.boolean().optional() }).optional(),
  wifi: z.strictObject({ ssid: s(32), key: s(63) }).optional(),
})
const saved: z.ZodType = device.pick({ ifaces: true, routes: true, nat: true, ospf: true, stp: true, snooping: true, v6: true, vlans: true, admin: true })
const end = z.tuple([s(30), s(20)])
export const Topo = z.strictObject({ devices: z.array(device).max(24), links: z.array(z.strictObject({ id: s(12), a: end, b: end, noise: z.enum(['a', 'b']).optional() })).max(48) })
  .refine((t) => new Set(t.devices.map((d) => d.id)).size === t.devices.length && new Set(t.devices.map((d) => d.name)).size === t.devices.length, 'Device names must be unique.')
  .refine((t) => { const e = t.links.flatMap((l) => [l.a.join('|'), l.b.join('|')]); return new Set(e).size === e.length && t.links.every((l) => l.a[0] !== l.b[0]) }, 'A port can hold only one cable.')
const LabBody = z.strictObject({ net: Topo, log: z.array(z.strictObject({ dev: s(30), cmd: s(200) })).max(400), answers: z.record(s(20), s(200)) })
const Answers = z.strictObject({ attempt: z.number().int().min(0), answers: z.record(s(200), z.union([s(200), z.array(s(20)).max(20), z.record(s(20), s(20))])) })
const password = z.string().min(10, 'Use at least 10 characters.').max(200)
const Signup = z.strictObject({ email: z.email('Enter a valid email address.').max(200), name: z.string().trim().min(1, 'Enter your name.').max(80), password })
const Login = z.strictObject({ email: s(200), password: s(200) })

export interface AppConfig { db: Db; course: Course; translations?: Partial<Record<Lang, Course>>; webDir?: string; secure: boolean; trustProxy?: boolean; clientIpHeader?: string; origin?: string; admins?: string[] }
export async function buildApp({ db, course, translations = {}, webDir, secure, trustProxy, clientIpHeader, origin, admins = [] }: AppConfig) {
  const app = Fastify({ bodyLimit: 256 * 1024, trustProxy: trustProxy ?? false, logger: process.env.LOG ? { level: process.env.LOG } : false })
  const base = new Learning(db, course), byLang = new Map(Object.entries(translations).map(([l, c]) => [l, new Learning(db, c!)])), learnIn = (req: FastifyRequest) => byLang.get(String(req.headers['x-lang'])) ?? base, COOKIE = secure ? '__Host-netlab' : 'netlab'
  const byIp = new Limiter(30, 15 * 60_000), byAccount = new Limiter(10, 15 * 60_000), submits = new Limiter(60, 60_000)
  // Only set the header name when a proxy overwrites that header; otherwise clients could choose their own address.
  const clientIp = (r: FastifyRequest) => { const h = clientIpHeader && r.headers[clientIpHeader.toLowerCase()]; return typeof h === 'string' && h ? h : r.ip }
  const adminEmails = new Set(admins.map((x) => x.trim().toLowerCase()).filter(Boolean)), isAdmin = (email: string) => adminEmails.has(email)
  const sessionUser = async (d: Db, token: string | undefined): Promise<User | null> => { const u = await storedUser(d, token); return u && isAdmin(u.email) ? { ...u, admin: true } : u }
  await app.register(cookie)
  await app.register(helmet, { contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:'], fontSrc: ["'self'", 'data:'], connectSrc: ["'self'"], frameAncestors: ["'none'"], upgradeInsecureRequests: secure ? [] : null } }, hsts: secure })

  app.setErrorHandler((e: Error & { statusCode?: number }, req, rep) => {
    if (e instanceof ApiError) return rep.code(e.status).send({ error: e.code, message: e.message })
    if (e instanceof z.ZodError) return rep.code(422).send({ error: 'invalid', message: e.issues[0]?.message ?? 'Invalid input.', field: e.issues[0]?.path.join('.') })
    if (e.statusCode && e.statusCode < 500) return rep.code(e.statusCode).send({ error: 'bad_request', message: e.message })
    console.error(req.method, req.url, e)
    return rep.code(500).send({ error: 'server', message: 'Something went wrong on our side. Your progress is safe; please try again.' })
  })
  // Same-origin check on every state-changing request, on top of the SameSite=Strict cookie.
  app.addHook('onRequest', async (req) => {
    if (req.method === 'GET' || req.method === 'HEAD') return
    const o = req.headers.origin
    if (o && o !== origin && new URL(o).host !== req.headers.host && !(!secure && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o))) throw new ApiError(403, 'origin', 'Cross-site request refused.')
  })
  const auth = async (req: FastifyRequest): Promise<User> => { const u = await sessionUser(db, req.cookies[COOKIE]); if (!u) throw new ApiError(401, 'signed_out', 'Please sign in.'); return u }
  const learner = (u: User) => ({ id: u.id, openAll: u.admin })
  const admin = async (req: FastifyRequest): Promise<User> => { const u = await auth(req); if (!u.admin) throw new ApiError(403, 'forbidden', 'Only administrators can do this.'); return u }
  const setCookie = { httpOnly: true, sameSite: 'strict' as const, secure, path: '/', maxAge: SESSION_DAYS * 86400 }
  const body = <T extends z.ZodType>(schema: T, req: FastifyRequest): z.infer<T> => schema.parse(req.body)
  const limit = (l: Limiter, key: string) => { if (!l.hit(key)) throw new ApiError(429, 'slow_down', 'Too many attempts. Please wait a few minutes.') }

  // No query here: frequent health checks would keep a free database that sleeps when idle awake. Start-up fails without a database.
  app.get('/api/health', async () => ({ ok: true }))
  app.post('/api/auth/signup', async (req, rep) => {
    limit(byIp, `s${clientIp(req)}`)
    const b = body(Signup, req), email = b.email.trim().toLowerCase()
    // Email addresses are not verified, so nobody may register an address that carries administrator rights: sign up first, configure it afterwards.
    if (isAdmin(email)) throw new ApiError(409, 'exists', 'An account with this email already exists. Sign in instead.')
    const [u] = await db.q<{ id: string }>('INSERT INTO users(email, name, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id', [email, b.name, await hashPassword(b.password)])
    if (!u) throw new ApiError(409, 'exists', 'An account with this email already exists. Sign in instead.')
    const token = await createSession(db, u.id)
    rep.setCookie(COOKIE, token, setCookie)
    return sessionUser(db, token)
  })
  app.post('/api/auth/login', async (req, rep) => {
    const b = body(Login, req), email = b.email.trim().toLowerCase()
    limit(byIp, clientIp(req)); limit(byAccount, email)
    const [u] = await db.q<{ id: string; password_hash: string }>('SELECT id, password_hash FROM users WHERE email = $1', [email])
    if (!(await verifyPassword(b.password, u?.password_hash ?? DUMMY)) || !u) throw new ApiError(401, 'credentials', 'Email or password is not correct.')
    const token = await createSession(db, u.id)
    rep.setCookie(COOKIE, token, setCookie)
    return sessionUser(db, token)
  })
  app.post('/api/auth/logout', async (req, rep) => { const t = req.cookies[COOKIE]; if (t) await dropSession(db, t); rep.clearCookie(COOKIE, setCookie); return { ok: true } })
  app.get('/api/me', async (req) => ({ user: await sessionUser(db, req.cookies[COOKIE]) }))
  const checkPw = async (u: User, pw: string) => { limit(byAccount, u.email); const [r] = await db.q<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [u.id]); if (!(await verifyPassword(pw, r.password_hash))) throw new ApiError(401, 'credentials', 'Your current password is not correct.') }
  app.post('/api/me/password', async (req) => { const u = await auth(req), b = body(z.strictObject({ current: s(200), next: password }), req); await checkPw(u, b.current); await db.q('UPDATE users SET password_hash = $2 WHERE id = $1', [u.id, await hashPassword(b.next)]); await dropOtherSessions(db, u.id, req.cookies[COOKIE]!); return { ok: true } })
  app.post('/api/me/name', async (req) => { const u = await auth(req), b = body(Signup.pick({ name: true }), req); await db.q('UPDATE users SET name = $2 WHERE id = $1', [u.id, b.name]); return { ...u, name: b.name } })
  app.post('/api/me/delete', async (req, rep) => { const u = await auth(req); await checkPw(u, body(z.strictObject({ password: s(200) }), req).password); await db.q('DELETE FROM users WHERE id = $1', [u.id]); rep.clearCookie(COOKIE, setCookie); return { ok: true } })

  app.get('/api/path', async (req) => learnIn(req).path(learner(await auth(req))))
  app.get('/api/history', async (req) => learnIn(req).history((await auth(req)).id))
  app.get<{ Querystring: { id?: string } }>('/api/stage', async (req) => learnIn(req).stage(learner(await auth(req)), String(req.query.id ?? '')))
  app.get<{ Querystring: { id?: string } }>('/api/field', async (req) => learnIn(req).field(learner(await auth(req)), String(req.query.id ?? '')))
  app.get<{ Params: { file: string } }>('/api/captures/:file', async (req, rep) => {
    await auth(req)
    const id = req.params.file.replace(/\.pcap$/, '')
    if (!Object.hasOwn(FIELD_CAPTURES, id)) throw new ApiError(404, 'not_found', 'This capture does not exist.')
    return rep.type('application/vnd.tcpdump.pcap').header('Content-Disposition', `attachment; filename="netlab-${id}.pcap"`).send(Buffer.from(fieldPcap(id)))
  })
  app.post<{ Querystring: { id?: string } }>('/api/step/:kind', async (req) => {
    const u = await auth(req), id = String(req.query.id ?? ''), kind = (req.params as { kind: string }).kind
    limit(submits, u.id)
    if (kind === 'theory') return learnIn(req).readTheory(learner(u), id, body(z.strictObject({ sections: z.array(s(10)).max(50) }), req).sections)
    if (kind === 'answers') { const b = body(Answers, req); return learnIn(req).submitAnswers(learner(u), id, b.answers, b.attempt) }
    if (kind === 'lab') return learnIn(req).submitLab(learner(u), id, body(LabBody, req) as LabSubmission)
    if (kind === 'proof') return learnIn(req).submitProof(learner(u), id, body(z.strictObject({ text: s(MAX_PROOF).optional(), counts: z.array(z.number().int().min(0).max(1e6)).max(10).optional() }), req))
    throw new ApiError(404, 'not_found', 'Unknown step type.')
  })
  const wsKey = z.string().regex(/^[a-z0-9-]{1,40}$/)
  app.get('/api/workspace/:key', async (req) => { const u = await auth(req), k = wsKey.parse((req.params as { key: string }).key); const [r] = await db.q<{ state: unknown }>('SELECT state FROM workspaces WHERE user_id = $1 AND key = $2', [u.id, k]); return { state: r?.state ?? null } })
  app.put('/api/workspace/:key', async (req) => {
    const u = await auth(req), k = wsKey.parse((req.params as { key: string }).key), b = body(LabBody, req)
    if (k !== 'sandbox' && ![...course.byStep.values()].some((x) => x.step.lab === k)) throw new ApiError(404, 'not_found', 'Unknown workspace.')
    await db.q('INSERT INTO workspaces(user_id, key, state) VALUES ($1, $2, $3) ON CONFLICT (user_id, key) DO UPDATE SET state = $3, updated_at = now()', [u.id, k, JSON.stringify(b)])
    return { ok: true }
  })

  // ---- administration
  type Row = { id: string; name: string; email: string; created_at: string | Date; last: string | Date; attempts: number; steps: string[] | null; finished: string[] | null }
  const listed = (r: Row): AdminUser => ({ id: r.id, name: r.name, email: r.email, createdAt: new Date(r.created_at).toISOString(), lastActive: new Date(r.last).toISOString(), attempts: r.attempts, admin: isAdmin(r.email), ...base.summary(r.steps ?? [], r.finished ?? []) })
  const USERS = `SELECT u.id, u.name, u.email, u.created_at,
      greatest(u.created_at, (SELECT max(created_at) FROM sessions WHERE user_id = u.id), (SELECT max(created_at) FROM attempts WHERE user_id = u.id), (SELECT max(passed_at) FROM step_passes WHERE user_id = u.id)) AS last,
      (SELECT count(*)::int FROM attempts WHERE user_id = u.id) AS attempts, (SELECT array_agg(step_id) FROM step_passes WHERE user_id = u.id) AS steps, (SELECT array_agg(stage_id) FROM stage_opens WHERE user_id = u.id AND done) AS finished FROM users u`
  const UserId = z.strictObject({ id: z.uuid() })
  app.get('/api/admin/users', async (req): Promise<AdminUsers> => {
    await admin(req)
    const { search, page } = z.object({ search: s(200).default(''), page: z.coerce.number().int().min(0).max(100000).default(0) }).parse(req.query), match = "position(lower($1) in lower(u.name || ' ' || u.email)) > 0"
    const [n] = await db.q<{ total: number; fresh: number; active: number; matches: number }>(`SELECT count(*)::int AS total, (count(*) FILTER (WHERE created_at > now() - interval '7 days'))::int AS fresh, (count(*) FILTER (WHERE ${match}))::int AS matches,
      (SELECT count(DISTINCT user_id)::int FROM (SELECT user_id FROM sessions WHERE created_at > now() - interval '7 days' UNION ALL SELECT user_id FROM step_passes WHERE passed_at > now() - interval '7 days' UNION ALL SELECT user_id FROM attempts WHERE created_at > now() - interval '7 days') a) AS active FROM users u`, [search.trim()])
    const rows = await db.q<Row>(`${USERS} WHERE ${match} ORDER BY u.created_at DESC, u.id LIMIT 50 OFFSET $2`, [search.trim(), page * 50])
    return { ...n, stages: course.stages.length, modules: course.modules.filter((m) => m.exam).length, users: rows.map(listed) }
  })
  const target = async (req: FastifyRequest) => { const { id } = UserId.parse(req.params), [r] = await db.q<Row>(`${USERS} WHERE u.id = $1`, [id]); if (!r) throw new ApiError(404, 'not_found', 'This user does not exist.'); return listed(r) }
  app.get('/api/admin/users/:id', async (req): Promise<AdminDetail> => { await admin(req); const user = await target(req); return { user, path: await learnIn(req).path({ id: user.id }), history: await learnIn(req).history(user.id) } })
  // Sets a random password that is shown once. The administrator confirms with the own password, so an unattended browser is not enough.
  app.post('/api/admin/users/:id/password', async (req) => {
    const me = await admin(req), b = body(z.strictObject({ current: s(200) }), req), user = await target(req)
    if (user.admin) throw new ApiError(409, 'admin', 'Administrators change their password on their own account page.')
    await checkPw(me, b.current)
    const temporary = temporaryPassword()
    await db.q('UPDATE users SET password_hash = $2 WHERE id = $1', [user.id, await hashPassword(temporary)]); await dropAllSessions(db, user.id); byAccount.clear(user.email)
    console.log(`admin ${me.id} reset the password of user ${user.id}`)
    return { password: temporary }
  })

  if (webDir && existsSync(webDir)) await app.register(fastifyStatic, { root: webDir, setHeaders: (r, p) => { r.header('Cache-Control', p.includes('assets') ? 'public, max-age=31536000, immutable' : 'no-cache') } })
  app.setNotFoundHandler((req, rep) => (req.url.startsWith('/api/') || req.method !== 'GET' || !webDir || !existsSync(webDir) ? rep.code(404).send({ error: 'not_found', message: 'Not found.' }) : rep.type('text/html').sendFile('index.html')))
  return app
}

import { join, resolve } from 'node:path'
import { loadCourse } from '../content/load.ts'
import { buildApp } from './app.ts'
import { openDb } from './db.ts'
import { Learning } from './learning.ts'

const prod = process.env.NODE_ENV === 'production', root = resolve(process.env.APP_ROOT ?? process.cwd())
if (prod && !process.env.DATABASE_URL && process.env.ALLOW_EMBEDDED_DB !== 'true') { console.error('DATABASE_URL is required in production. Set ALLOW_EMBEDDED_DB=true only for a demo whose data may be lost.'); process.exit(1) }
const db = await openDb(process.env.DATABASE_URL, process.env.DATA_DIR ?? join(root, '.data/pg'))
const course = loadCourse(join(root, 'content')), translations = { az: loadCourse(join(root, 'content'), 'az') }
const admins = (process.env.ADMIN_EMAIL ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
for (const [i, email] of admins.entries()) if (!(await db.q('SELECT 1 FROM users WHERE email = $1', [email])).length) console.warn(`ADMIN_EMAIL entry ${i + 1} has no account. Remove it, sign up with that address, then set it again.`)
await new Learning(db, course).rememberEarlier()
const app = await buildApp({ db, course, translations, webDir: join(root, 'dist/web'), secure: prod && process.env.INSECURE_COOKIES !== 'true', trustProxy: process.env.TRUST_PROXY === 'true', clientIpHeader: process.env.CLIENT_IP_HEADER, origin: process.env.PUBLIC_ORIGIN, admins })
const port = +(process.env.PORT ?? 8080)
await app.listen({ port, host: prod ? '0.0.0.0' : '127.0.0.1' })
console.log(`NETLAB API on http://127.0.0.1:${port} · ${course.stages.length} stages · ${process.env.DATABASE_URL ? 'PostgreSQL' : 'embedded PostgreSQL (PGlite)'}`)
for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, async () => { await app.close(); await db.close(); process.exit(0) })

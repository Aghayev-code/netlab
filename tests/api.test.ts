import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { LABS } from '../content/labs.ts'
import { loadCourse } from '../content/load.ts'
import { MAX_PROOF } from '../shared/proof.ts'
import { earlierOrders } from '../content/earlier-orders.ts'
import { buildApp } from '../server/app.ts'
import { openDb, type Db } from '../server/db.ts'
import { Learning } from '../server/learning.ts'
import { deriveProgress } from '../shared/progress.ts'
import type { FieldView, PathView, StageView, StepView, SubmitResult } from '../shared/api.ts'
import { hash, type Answer, type Question } from '../shared/questions.ts'
import { solve } from './solutions.ts'

const course = loadCourse(join(import.meta.dirname, '../content'))
let db: Db, app: Awaited<ReturnType<typeof buildApp>>, managed: typeof app
beforeAll(async () => { db = await openDb(process.env.TEST_DATABASE_URL); if (process.env.TEST_DATABASE_URL) await db.q('TRUNCATE users CASCADE'); app = await buildApp({ db, course, secure: false }); managed = await buildApp({ db, course, secure: false, admins: [' Boss@example.test'] }) })
afterAll(async () => { await app.close(); await managed.close(); await db.close() })

/** Answers from the authored content, looked up by question id – the way a perfect learner would answer. */
const bank = new Map<string, Question>([...course.stages.flatMap((s) => s.steps.flatMap((x) => x.questions ?? [])), ...[...course.fields.values()].flatMap((f) => f.step.questions!)].map((q) => [q.id, q]))
function right(id: string): Answer {
  const q = bank.get(id)!, o = (t: string) => hash(`${q.id}|${t}`)
  switch (q.type) {
    case 'single': return o(q.options.find((x) => x.correct)!.text)
    case 'multi': return q.options.filter((x) => x.correct).map((x) => o(x.text))
    case 'match': return Object.fromEntries(q.pairs.map(([l, r]) => [o(l), o(r)]))
    case 'sort': return Object.fromEntries(q.groups.flatMap((g) => g.items.map((i) => [o(i), o(g.name)])))
    case 'order': return q.items.map(o)
    case 'input': return q.accept[0]
  }
}
function wrong(id: string): Answer { const q = bank.get(id)!, r = right(id), o = (t: string) => hash(`${q.id}|${t}`); return q.type === 'input' ? 'definitely wrong' : q.type === 'single' ? o(q.options.find((x) => !x.correct)!.text) : q.type === 'multi' ? [o(q.options.find((x) => !x.correct)!.text)] : q.type === 'order' ? [...(r as string[])].reverse() : Object.fromEntries(Object.keys(r).map((k) => [k, 'x'])) }

class Client {
  cookie = ''; server = app
  async req<T = any>(method: 'GET' | 'POST' | 'PUT', url: string, payload?: object, headers: Record<string, string> = {}) {
    const r = await this.server.inject({ method, url, payload, headers: { ...(this.cookie ? { cookie: this.cookie } : {}), ...headers }, remoteAddress: `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` })
    const c = r.headers['set-cookie']; if (c) this.cookie = String(c).split(';')[0]
    return { status: r.statusCode, body: r.json() as T }
  }
  get = <T = any>(u: string) => this.req<T>('GET', u); post = <T = any>(u: string, b: object = {}, h?: Record<string, string>) => this.req<T>('POST', u, b, h)
  stage = async (id: string) => (await this.get<StageView>(`/api/stage?id=${encodeURIComponent(id)}`)).body
  submit = (s: StepView, pick: (id: string) => Answer) => this.post<SubmitResult>(`/api/step/answers?id=${encodeURIComponent(s.id)}`, { attempt: s.attempts, answers: Object.fromEntries(s.questions!.map((q) => [q.id, pick(q.id)])) })
}
let n = 0
const join_ = async () => { const c = new Client(), email = `learner${++n}@example.test`; const r = await c.post('/api/auth/signup', { email, name: 'Test Learner', password: 'correct horse battery' }); expect(r.status).toBe(200); return { c, email } }
/** Passes one stage step by step, through the public API only. */
async function complete(c: Client, id: string): Promise<SubmitResult> {
  let last!: SubmitResult
  for (let guard = 0; guard < 8; guard++) {
    const s = await c.stage(id), step = s.steps.find((x) => x.state !== 'done')
    if (!step) return last
    const url = `?id=${encodeURIComponent(step.id)}`
    const r = step.kind === 'theory' ? await c.post<SubmitResult>(`/api/step/theory${url}`, { sections: step.sections!.map((x) => x.id) }) : step.kind === 'lab' ? await c.post<SubmitResult>(`/api/step/lab${url}`, solve(step.lab!.id)) : await c.submit(step, right)
    expect(r.status, `${step.id} ${JSON.stringify(r.body).slice(0, 300)}`).toBe(200); expect(r.body.passed, `${step.id} ${JSON.stringify(r.body).slice(0, 900)}`).toBe(true); last = r.body
  }
  throw new Error(`${id} not completed`)
}

describe('a changed order', () => {
  it('locks nothing that a learner had open in an earlier order of the course, and nothing that was open later', { timeout: 60_000 }, async () => {
    // One learner for every position in module 4 in both published orders, as the database looked before the record existed.
    const users: { id: string; open: string[]; done: string[] }[] = []
    for (const order of earlierOrders(course.stages)) {
      const passed = new Set<string>()
      for (const s of order) { for (const x of s.steps) passed.add(x.id); if (s.module === 'network-devices' || s.module === 'osi-model') continue; if (s.module === 'ethernet-mac') break
        const st = [...deriveProgress(order, passed).stages.values()].filter((y) => course.byStage.has(y.id)), [u] = await db.q<{ id: string }>("INSERT INTO users(email, name, password_hash) VALUES ($1, 'Earlier', 'x') RETURNING id", [`earlier${users.length}@example.test`])
        await db.q('INSERT INTO step_passes(user_id, step_id) SELECT $1, unnest($2::text[])', [u.id, [...passed]])
        users.push({ id: u.id, done: st.filter((y) => y.state === 'done').map((y) => y.id), open: st.filter((y) => y.state !== 'locked').map((y) => y.id) }) }
    }
    const learning = new Learning(db, course); expect(await learning.rememberEarlier()).toBeGreaterThanOrEqual(users.length); expect(await learning.rememberEarlier()).toBe(0)
    let kept = 0
    for (const u of users) {
      const now = new Map((await learning.path({ id: u.id })).modules.flatMap((m) => [...m.subs.flatMap((s) => s.stages), ...(m.exam ? [m.exam] : [])]).map((s) => [s.id, s.state]))
      expect(u.open.filter((id) => now.get(id) === 'locked')).toEqual([]); expect(u.done.filter((id) => now.get(id) !== 'done')).toEqual([])
      const opened = (await db.q<{ stage_id: string }>('SELECT stage_id FROM stage_opens WHERE user_id = $1 AND NOT done', [u.id])).map((r) => r.stage_id); kept += opened.length; expect(opened.length).toBeLessThan(25) // nobody is given the whole course
    }
    expect(kept).toBeGreaterThan(users.length)
    // Later: what a pass opens is written down at once.
    const { c, email } = await join_(), first = course.stages[0].id; await complete(c, first)
    const rows = await db.q<{ stage_id: string }>('SELECT stage_id FROM stage_opens o JOIN users u ON u.id = o.user_id WHERE u.email = $1', [email]); expect(rows.map((r) => r.stage_id)).toContain(course.stages[1].id)
  })
})

describe('accounts', () => {
  it('signs up, out and in; refuses weak or duplicate data', async () => {
    const { c, email } = await join_()
    expect((await c.get('/api/me')).body.user).toMatchObject({ email, name: 'Test Learner' }); expect(JSON.stringify((await c.get('/api/me')).body)).not.toContain('hash')
    await c.post('/api/auth/logout'); expect((await c.get('/api/path')).status).toBe(401)
    expect((await c.post('/api/auth/login', { email, password: 'wrong password!!' })).status).toBe(401)
    expect((await c.post('/api/auth/login', { email: email.toUpperCase(), password: 'correct horse battery' })).status).toBe(200)
    expect((await c.post('/api/auth/signup', { email, name: 'x', password: 'correct horse battery' })).status).toBe(409)
    expect((await c.post('/api/auth/signup', { email: 'nope', name: 'x', password: 'correct horse battery' })).status).toBe(422)
    expect((await c.post('/api/auth/signup', { email: 'a@example.test', name: 'x', password: 'short' })).status).toBe(422)
  })
  it('changes the password, ends other sessions, deletes the account', async () => {
    const { c, email } = await join_(), other = new Client(); await other.post('/api/auth/login', { email, password: 'correct horse battery' })
    expect((await c.post('/api/me/password', { current: 'nope nope nope', next: 'new password 123' })).status).toBe(401)
    expect((await c.post('/api/me/password', { current: 'correct horse battery', next: 'new password 123' })).status).toBe(200)
    expect((await other.get('/api/path')).status).toBe(401); expect((await c.get('/api/path')).status).toBe(200)
    expect((await c.post('/api/me/delete', { password: 'new password 123' })).status).toBe(200)
    expect((await new Client().post('/api/auth/login', { email, password: 'new password 123' })).status).toBe(401)
  })
  it('refuses cross-site requests and brute force', async () => {
    const { c, email } = await join_()
    expect((await c.post('/api/me/name', { name: 'x' }, { origin: 'https://evil.example' })).status).toBe(403)
    const codes: number[] = []; for (let i = 0; i < 12; i++) codes.push((await new Client().post('/api/auth/login', { email, password: `guess number ${i}` })).status)
    expect(codes.at(-1)).toBe(429)
  })
})

describe('learning', () => {
  const [first, second] = course.stages
  it('a new learner starts at lesson 1; everything else is locked', async () => {
    const { c } = await join_(), p = (await c.get<PathView>('/api/path')).body
    expect(p.modules).toHaveLength(21); expect(p.current?.id).toBe(first.id); expect(p.modules.slice(1).every((m) => m.state === 'locked')).toBe(true)
    expect((await c.get(`/api/stage?id=${second.id}`)).status).toBe(403); expect((await c.get('/api/stage?id=nope')).status).toBe(404)
    const s = await c.stage(first.id); expect(s.steps[0].state).toBe('open'); expect(s.steps[1]).not.toHaveProperty('questions')
    expect((await c.post(`/api/step/answers?id=${encodeURIComponent(s.steps[1].id)}`, { attempt: 0, answers: {} })).status).toBe(403)
    expect((await c.post(`/api/step/theory?id=${encodeURIComponent(s.steps[0].id)}`, { sections: ['s1'] })).status).toBe(422)
  })
  it('explains wrong answers, keeps the step open, then passes and unlocks', async () => {
    const { c } = await join_(); let s = await c.stage(first.id)
    await c.post(`/api/step/theory?id=${encodeURIComponent(s.steps[0].id)}`, { sections: s.steps[0].sections!.map((x) => x.id) })
    s = await c.stage(first.id); const check = s.steps[1]; expect(check.state).toBe('open')
    const raw = JSON.stringify(s); expect(raw).not.toContain('"correct"'); expect(raw).not.toContain('"explain"'); expect(raw).not.toContain('"why"')
    expect((await c.post(`/api/step/answers?id=${encodeURIComponent(check.id)}`, { attempt: 0, answers: {} })).status).toBe(422)
    const bad = (await c.submit(check, wrong)).body
    expect(bad.passed).toBe(false); expect(bad.answersAfter).toBe('second'); expect(bad.results!.every((r) => !r.correct && r.held && !r.explain && !r.solution)).toBe(true) // the first try gives nothing away
    const more = (await c.submit((await c.stage(first.id)).steps[1], wrong)).body; expect(more.passed).toBe(false); expect(more.results!.every((r) => r.explain.length > 10 && r.solution)).toBe(true)
    expect((await c.submit(check, right)).status).toBe(409) // same attempt number twice
    await complete(c, first.id)
    const p = (await c.get<PathView>('/api/path')).body; expect(p.current?.id).toBe(second.id); expect(p.completed).toBe(1)
    const h = (await c.get('/api/history')).body; expect(h.filter((x: any) => !x.passed)).toHaveLength(2); expect(h.length).toBeGreaterThanOrEqual(2)
    expect((await c.stage(first.id)).state).toBe('done') // still open for review
  })
  it('challenges and exams never show an answer before they are passed', async () => {
    const { c } = await join_(), [u] = await db.q<{ id: string }>("SELECT id FROM users ORDER BY created_at DESC LIMIT 1")
    for (const kind of ['challenge', 'exam']) {
      const at = course.stages.find((s) => s.steps.some((x) => x.kind === kind))!
      for (const s of course.stages) { for (const x of s.steps) if (s !== at || x.kind !== kind) await db.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [u.id, x.id]); if (s === at) break }
      for (let i = 0; i < 3; i++) { const r = (await c.submit((await c.stage(at.id)).steps.find((x) => x.kind === kind)!, wrong)).body; expect(r.passed).toBe(false); expect(r.answersAfter).toBe('passed'); if (kind === 'exam') expect(r.results).toBeUndefined(); else for (const x of r.results!.filter((y) => !y.correct)) expect([x.solution, x.explain]).toEqual(['', '']) }
      const ok = (await c.submit((await c.stage(at.id)).steps.find((x) => x.kind === kind)!, right)).body; expect(ok.passed).toBe(true); expect(ok.results!.every((r) => r.explain)).toBe(true)
    }
  })
  it('labs: options in an order of their own, tasks to keep are marked, and a third diagnosis needs new evidence', async () => {
    const { c } = await join_(), [u] = await db.q<{ id: string }>("SELECT id FROM users ORDER BY created_at DESC LIMIT 1"), at = course.stages.find((s) => s.steps.some((x) => x.lab === 'rule-never-hit'))!
    for (const s of course.stages) { for (const x of s.steps) if (x.kind !== 'lab' || s !== at) await db.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [u.id, x.id]); if (s === at) break }
    const step = (await c.stage(at.id)).steps.find((x) => x.kind === 'lab')!, sol = solve('rule-never-hit'), t2 = step.lab!.tasks.find((t) => t.id === 't2')!
    expect(step.lab!.tasks.filter((t) => t.keep).map((t) => t.id)).toEqual(['t4']); expect([...t2.options!].sort()).toEqual([...LABS['rule-never-hit'].tasks[1].options!].sort())
    const send = async (answer: string, log = sol.log) => (await c.post(`/api/step/lab?id=${encodeURIComponent(step.id)}`, { ...sol, log, answers: { ...sol.answers, t2: answer } })).body as SubmitResult
    const [w1, w2] = t2.options!.filter((o) => o !== sol.answers.t2)
    expect((await send(w1)).passed).toBe(false); expect((await send(w2)).passed).toBe(false)
    for (let i = 0; i < 2; i++) { const r = await send(sol.answers.t2); expect(r.passed).toBe(false); expect(r.lab!.find((x) => x.id === 't2')!.message).toMatch(/^Two diagnoses were wrong/) }
    expect((await send(sol.answers.t2, [...sol.log, { dev: 'TRAIN1', cmd: 'curl http://10.71.20.5' }])).passed).toBe(true)
  })
  it('a full run through every published module works through the API, one user does not affect another, and progress survives a restart', { timeout: 60_000 }, async () => {
    const { c } = await join_(), { c: idle } = await join_()
    const { Limiter } = await import('../server/auth.ts'), hit = Limiter.prototype.hit; Limiter.prototype.hit = () => true
    try { for (const s of course.stages) { const r = await complete(c, s.id); expect(r.stageDone, s.id).toBe(true) } } finally { Limiter.prototype.hit = hit }
    const p = (await c.get<PathView>('/api/path')).body
    expect(p.completed).toBe(course.stages.length); expect(p.current).toBeUndefined(); const n = course.modules.filter((m) => m.ready).length; expect(p.modules.map((m) => m.state)).toEqual(p.modules.map((_, i) => (i < n ? 'done' : i === n ? 'open' : 'locked')))
    expect((await idle.get<PathView>('/api/path')).body.completed).toBe(0)
    const again = await buildApp({ db, course, secure: false }), r = await again.inject({ url: '/api/path', headers: { cookie: c.cookie } }); expect(r.json().completed).toBe(course.stages.length); await again.close()
  })
  it('stores and validates workspaces', async () => {
    const { c } = await join_(), sub = solve('first-lan')
    expect((await c.get('/api/workspace/first-lan')).body.state).toBeNull(); expect((await c.req('PUT', '/api/workspace/first-lan', sub)).status).toBe(200)
    expect((await c.get('/api/workspace/first-lan')).body.state).toEqual(sub)
    expect((await c.req('PUT', '/api/workspace/unknown-lab', sub)).status).toBe(404)
    const bad = structuredClone(sub) as any; bad.net.devices[0].evil = '<script>'; expect((await c.req('PUT', '/api/workspace/sandbox', bad)).status).toBe(422)
    bad.net = structuredClone(sub.net); bad.net.devices[1].name = bad.net.devices[0].name; expect((await c.req('PUT', '/api/workspace/sandbox', bad)).status).toBe(422)
  })
})

describe('labs with real tools', () => {
  const lab = [...course.fields.values()].find((f) => f.module === course.modules.at(-1)!.id && f.capture)!, url = `/api/field?id=${encodeURIComponent(lab.id)}`
  it('are open from the start, are marked and do not touch the learning path', async () => {
    const { c } = await join_(), d = (await c.get<FieldView>(url)).body
    expect(d.done).toBe(false); expect(d.others.length).toBeGreaterThanOrEqual(3); expect(JSON.stringify(d)).not.toContain('correct'); expect(JSON.stringify(d)).not.toContain('accept')
    const bad = (await c.submit(d.step, wrong)).body; expect(bad.passed).toBe(false); expect((await c.get<FieldView>(url)).body.done).toBe(false)
    const ok = (await c.submit((await c.get<FieldView>(url)).body.step, right)).body; expect(ok.passed).toBe(true); expect((await c.get<FieldView>(url)).body.done).toBe(true)
    const p = (await c.get<PathView>('/api/path')).body; expect(p.completed).toBe(0); expect(p.current!.id).toBe(course.stages[0].id)
    expect(p.modules.at(-1)!.field.filter((f) => f.done).map((f) => f.id)).toEqual([lab.id]); expect(p.modules.flatMap((m) => m.field)).toHaveLength(course.fields.size)
    expect((await c.get('/api/field?id=field/none/none')).status).toBe(404); expect((await c.get('/api/field')).status).toBe(404)
  })
  it('check evidence on the server, keep only that it was accepted, and count it apart from the questions', async () => {
    const { c } = await join_(), id = 'field/troubleshooting/mtu-real', q = `/api/step/proof?id=${id}`, view = async () => (await c.get<FieldView>(`/api/field?id=${id}`)).body
    const d = await view(); expect(d.proof).toMatchObject({ kind: 'text', done: false }); expect(JSON.stringify(d.proof)).not.toContain('pattern')
    const post = (body: object, url = q) => c.post<{ passed: boolean; results: boolean[] }>(url, body)
    expect((await post({ text: '  ' })).status).toBe(422); expect((await post({ counts: [1, 1] })).status).toBe(422); expect((await post({ text: 'x'.repeat(MAX_PROOF + 1) })).status).toBe(422); expect((await post({ text: 'a', passed: true })).status).toBe(422)
    expect((await post({ text: 'I have done it' })).body).toEqual({ passed: false, results: [false, false] }); expect((await view()).proof!.done).toBe(false)
    const secret = 'Reply from 192.0.2.77: bytes=1464 time=12ms TTL=56\nPacket needs to be fragmented but DF set.'
    expect((await post({ text: secret })).body).toEqual({ passed: true, results: [true, true] }); const after = await view(); expect(after.proof!.done).toBe(true); expect(after.done).toBe(false)
    expect(JSON.stringify(await db.q('SELECT * FROM step_passes'))).not.toContain('192.0.2.77')
    const p = (await c.get<PathView>('/api/path')).body, mine = p.modules.flatMap((m) => m.field).filter((f) => f.proven); expect(mine.map((f) => f.id)).toEqual([id]); expect(p.completed).toBe(0)
    const rec = '/api/step/proof?id=field/networking-fundamentals/record-your-own-ping'; expect((await post({ counts: [4, 3] }, rec)).body.passed).toBe(false); expect((await post({ counts: [4, 4] }, rec)).body.passed).toBe(true)
    expect((await post({ text: 'x' }, '/api/step/proof?id=field/dns/browser-timing')).status).toBe(404); expect((await post({ text: 'x' }, `/api/step/proof?id=${encodeURIComponent(lab.id)}`)).status).toBe(404)
    expect((await app.inject({ method: 'POST', url: q, payload: { text: secret } })).statusCode).toBe(401)
  })
  it('hand out the capture files to signed-in learners only', async () => {
    const { c } = await join_(), file = `/api/captures/${lab.capture}.pcap`, r = await app.inject({ url: file, headers: { cookie: c.cookie } })
    expect(r.statusCode).toBe(200); expect(r.headers['content-disposition']).toBe(`attachment; filename="netlab-${lab.capture}.pcap"`); expect(r.rawPayload.readUInt32BE(0)).toBe(0xa1b2c3d4)
    expect((await app.inject({ url: file })).statusCode).toBe(401); expect((await c.get('/api/captures/constructor')).status).toBe(404); expect((await c.get('/api/captures/..%2f..%2fpackage.json')).status).toBe(404)
  })
})

describe('administration', () => {
  it('is closed to learners, opens everything for the administrator and resets passwords', async () => {
    const boss = new Client(), pw = 'the password of the boss'
    expect((await boss.post('/api/auth/signup', { email: 'boss@example.test', name: 'Boss', password: pw })).status).toBe(200) // before the address is configured
    expect((await boss.get('/api/admin/users')).status).toBe(403)
    boss.server = managed
    const thief = new Client(); thief.server = managed; await boss.post('/api/me/name', { name: 'The Boss' })
    expect((await thief.post('/api/auth/signup', { email: 'BOSS@example.test', name: 'x', password: pw })).status).toBe(409)
    const free = await buildApp({ db, course, secure: false, admins: ['unregistered@example.test'] }); thief.server = free
    expect((await thief.post('/api/auth/signup', { email: 'unregistered@example.test', name: 'x', password: pw })).status).toBe(409); await free.close()
    const { c, email } = await join_(); c.server = managed; await complete(c, course.stages[0].id)
    const id = (await c.get('/api/me')).body.user.id; expect((await c.get('/api/me')).body.user.admin).toBeUndefined()
    for (const r of [await c.get('/api/admin/users'), await c.get(`/api/admin/users/${id}`), await c.post(`/api/admin/users/${id}/password`, { current: 'correct horse battery' })]) expect(r.status).toBe(403)
    const anon = new Client(); anon.server = managed; expect((await anon.get('/api/admin/users')).status).toBe(401)

    expect((await boss.get('/api/me')).body.user.admin).toBe(true)
    const p = (await boss.get<PathView>('/api/path')).body, last = course.stages.at(-1)!
    expect(p.completed).toBe(0); expect(p.modules.every((m) => m.state === 'open')).toBe(true); expect(p.current!.id).toBe(course.stages[0].id)
    expect((await boss.stage(last.id)).steps.every((x) => x.state === 'open')).toBe(true); expect((await complete(boss, last.id)).passed).toBe(true)
    expect((await boss.get<PathView>('/api/path')).body.completed).toBe(1); expect((await c.get(`/api/stage?id=${last.id}`)).status).toBe(403)

    const list = (await boss.get(`/api/admin/users?search=${encodeURIComponent(email.toUpperCase())}`)).body
    expect(list.users).toHaveLength(1); expect(list.matches).toBe(1); expect(list.total).toBeGreaterThan(2); expect(list.users[0]).toMatchObject({ id, email, completed: 1, exams: 0, admin: false }); expect(JSON.stringify(list)).not.toContain('scrypt')
    expect((await boss.get('/api/admin/users?search=%25')).body.users).toHaveLength(0)
    const one = (await boss.get(`/api/admin/users/${id}`)).body; expect(one.path.completed).toBe(1); expect(one.path.modules[1].state).toBe('locked'); expect(one.history.length).toBeGreaterThan(0)
    expect((await boss.get('/api/admin/users/nope')).status).toBe(422); expect((await boss.get('/api/admin/users/00000000-0000-4000-8000-000000000000')).status).toBe(404)

    expect((await boss.post(`/api/admin/users/${id}/password`, { current: 'wrong' })).status).toBe(401); expect((await c.get('/api/path')).status).toBe(200)
    const t = (await boss.post(`/api/admin/users/${id}/password`, { current: pw })).body.password; expect(t).toMatch(/^([a-z2-9]{4}-){3}[a-z2-9]{4}$/)
    expect((await c.get('/api/path')).status).toBe(401); expect((await c.post('/api/auth/login', { email, password: 'correct horse battery' })).status).toBe(401); expect((await c.post('/api/auth/login', { email, password: t })).status).toBe(200)
    expect((await boss.post(`/api/admin/users/${(await boss.get('/api/me')).body.user.id}/password`, { current: pw })).status).toBe(409)
  })
})

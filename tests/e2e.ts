/** Browser test of the built app against an in-memory database. Run `npm run build` first. SHOTS=dir saves screenshots. */
import { createRequire } from 'node:module'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { SCENES } from '../shared/visualizer.ts'
import { loadCourse } from '../content/load.ts'
import { buildApp } from '../server/app.ts'
import { hashPassword, Limiter } from '../server/auth.ts'
import { openDb } from '../server/db.ts'
import { writePcap } from '../shared/pcap.ts'
import { type Question } from '../shared/questions.ts'

const { chromium } = createRequire(import.meta.url)('playwright'), root = join(import.meta.dirname, '..'), course = loadCourse(join(root, 'content')), az = loadCourse(join(root, 'content'), 'az'), db = await openDb(undefined)
Limiter.prototype.hit = () => true
const app = await buildApp({ db, course, translations: { az }, webDir: join(root, 'dist/web'), secure: false }), base = await app.listen({ port: 0, host: '127.0.0.1' })
const browser = await chromium.launch(), SHOTS = process.env.SHOTS, problems: string[] = []
const open = async (o = {}) => { const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: +(process.env.SCALE ?? 1), ...o }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e: Error) => problems.push(`${p.url()}: ${e.message}`)); p.on('console', (m: any) => { if (m.type() === 'error' && !/40[139]/.test(m.text())) problems.push(`${p.url()}: ${m.text()}`) }); return p }
const page = await open(), log = (s: string) => console.log(`ok  ${s}`)
const shot = async (n: string, p = page, full = false) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${n}.png`), fullPage: full }) }
const bank = new Map<string, Question>([course, az].flatMap((course) => [...course.stages.flatMap((s) => s.steps.flatMap((x) => x.questions ?? [])), ...[...course.fields.values()].flatMap((f) => f.step.questions!)]).map((q) => [q.prompt.replace(/[`*]/g, ''), q]))
/** Answers the visible question set by operating the controls. `right=false` makes the first choice question wrong. */
async function answer(right = true, pg = page) {
  let spoil = !right
  const qs = pg.locator('.question'), n = await qs.count(); assert(n > 0)
  for (let i = 0; i < n; i++) {
    const el = qs.nth(i), text = (await el.locator('h3 > span').nth(1).innerText()).trim(), q = bank.get(text); assert(q, `unknown question ${text}`)
    const plain = (s: string) => s.replace(/[`*]/g, ''), pick = (t: string) => el.locator('.opts label').filter({ has: pg.getByText(plain(t), { exact: true }) }).first()
    if (q.type === 'single' || q.type === 'multi') { if (spoil) { await pick(q.options.find((o) => !o.correct)!.text).click(); spoil = false } else for (const o of q.options.filter((x) => x.correct)) await pick(o.text).click() }
    else if (q.type === 'match') for (const [l, r] of q.pairs) await el.locator('.match label').filter({ has: pg.locator('span', { hasText: plain(l) }) }).locator('select').first().selectOption({ label: plain(r) })
    else if (q.type === 'input') await el.locator('.answer').fill(q.accept[0])
    else if (q.type === 'sort') { let first = true; for (const g of q.groups) for (const it of g.items) { const chip = el.locator('.pool .chip').filter({ has: pg.getByText(plain(it), { exact: true }) }).or(el.locator('.pool .chip', { hasText: plain(it) })).first(), bin = el.locator('.bin').filter({ has: pg.locator('.bin-head', { hasText: plain(g.name) }) }).first(); if (first) { await chip.dragTo(bin); first = false } else { await chip.click(); await bin.locator('.bin-head').click() } } assert.equal(await el.locator('.pool .chip').count(), 0) }
    else if (q.type === 'order') for (let k = 0; k < q.items.length; k++) { for (let guard = 0; guard < 12; guard++) { const texts: string[] = await el.locator('.order li > span').allInnerTexts(), at = texts.findIndex((x) => x.trim() === plain(q.items[k])); assert(at >= 0); if (at <= k) break; await el.locator('.order li').nth(at).getByRole('button', { name: /up$|yuxarı qaldır$/ }).click() } if (k === q.items.length - 1 && await el.getByRole('button', { name: 'Keep this order' }).count()) await el.getByRole('button', { name: 'Keep this order' }).click() }
  }
  await pg.getByRole('button', { name: /^(Check answers|Cavabları yoxla)$/ }).click(); await pg.locator('#outcome').waitFor()
}
async function readTheory(pg = page) { for (const e of await pg.locator('[data-end]').all()) await e.scrollIntoViewIfNeeded(); await pg.locator('.theory .submit .btn.primary').click(); await pg.locator('.question').first().waitFor() }

const overflow = async (p: any, name: string) => { const o = await p.evaluate((w: number) => document.documentElement.scrollWidth - w, p.viewportSize().width); if (o > 1) problems.push(`${name}: page is ${o}px wider than the screen at ${p.viewportSize().width}px`) }

try {
  // ---- account and first lesson
  await page.goto(`${base}/signup`); await shot('signup')
  await page.getByLabel('Name').fill('Sam Rivera'); await page.getByLabel('Email').fill('sam@example.test'); await page.getByLabel('Password').fill('a long password'); await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('heading', { name: 'Welcome, Sam Rivera' }).waitFor(); await shot('dashboard-new'); log('sign up → dashboard')
  await page.getByRole('link', { name: /Start the first lesson/ }).click(); await page.locator('.theory').waitFor(); await shot('lesson-theory')
  assert(await page.locator('.theory .submit .btn.primary').isDisabled(), 'continue must be disabled before reading'); assert(await page.locator('.steps button').nth(1).isDisabled())
  await readTheory(); log('theory gate')
  await answer(false); const passed = await page.locator('#outcome.ok').count(); assert(await page.locator('.question.bad .feedback').count() >= 1); await shot('check-feedback', page, true)
  if (!passed) { await page.getByRole('button', { name: 'Try again' }).first().click(); await answer(); }
  await page.locator('#outcome.ok').waitFor(); log('wrong answers are explained, check passes')
  // ---- finish the first submodule entirely by clicking
  const [m1] = course.modules, sub = m1.subs[0]; let guard = 0
  while (guard++ < 14) {
    await page.locator('#outcome .btn.primary').click(); await page.waitForFunction(() => !document.querySelector('#outcome')); await page.locator('.theory, .question').first().waitFor()
    const at = decodeURIComponent(new URL(page.url()).pathname); if (!at.includes(`/${sub.id}/`)) break
    if (await page.locator('.theory').count()) await readTheory(); await answer(); await page.locator('#outcome.ok').waitFor()
  }
  log(`submodule “${sub.title}” completed by hand, next submodule opened`)
  const user = (await db.q<{ id: string }>('SELECT id FROM users'))[0].id
  const passUntil = async (stage: string, step?: string) => { for (const s of course.stages) { for (const x of s.steps) { if (s.id === stage && (!step || x.kind === step)) return; await db.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [user, x.id]) } if (s.id === stage) return } }
  // ---- Azerbaijani, with a learner of its own beside the rest: switch, pages at three widths, graded answers
  const azerbaijani = (async () => {
    const z = await open(); await z.goto(`${base}/signup`); await z.getByRole('button', { name: 'Azərbaycanca' }).click()
    await z.getByLabel('Ad', { exact: true }).fill('Aysel'); await z.getByLabel('E-poçt').fill('aysel@example.test'); await z.getByLabel('Şifrə').fill('uzun bir şifrə'); await z.getByRole('button', { name: 'Hesab yarat' }).click(); await z.getByRole('heading', { name: 'Xoş gəldiniz, Aysel' }).waitFor(); assert.equal(await z.locator('html').getAttribute('lang'), 'az')
    const [first] = az.stages, lab = az.stages.find((s) => s.steps.some((x) => x.lab === 'first-lan'))!, field = [...az.fields.values()][0], rest = az.modules.find((m) => m.english), id = (await db.q<{ id: string }>("SELECT id FROM users WHERE name = 'Aysel'"))[0].id
    await z.goto(`${base}/learn/${first.id}?step=theory`); await z.locator('.theory').waitFor(); await readTheory(z); await answer(true, z); await z.locator('#outcome.ok').waitFor()
    for (const s of course.stages.slice(0, course.stages.findIndex((x) => x.id === lab.id) + 1)) for (const x of s.steps) await db.q('INSERT INTO step_passes(user_id, step_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [id, x.id])
    const urls = ['/', '/path', `/path/${az.modules[0].id}`, '/labs', '/prepare', '/tools', '/results', '/account', `/learn/${first.id}?step=theory`, `/learn/${first.id}?step=check`, `/learn/${lab.id}?step=lab`, `/${field.id}`, '/tools/visualizer', '/tools/sandbox', '/tools/subnet', '/tools/capture', '/tools/flow']
    await Promise.all([1440, 768, 390].map(async (width) => { const w = await open({ viewport: { width, height: 900 }, storageState: await z.context().storageState() }); for (const u of urls) { await w.goto(base + u); await w.locator('h1').first().waitFor(); await w.waitForFunction(() => !document.querySelector('.loading')); await overflow(w, `az ${u} ${width}`); if (width !== 768) await shot(`az${u.replace(/[^a-z]+/g, '-')}-${width}`, w, true) } await w.context().close() }))
    if (rest) { await z.goto(`${base}/path/${rest.id}`); await z.getByText('Bu modul hələ tərcümə olunmayıb').waitFor() }
    await z.goto(`${base}/results`); await z.getByRole('heading', { name: 'Nəticələr' }).waitFor(); await z.goto(`${base}/account`); await z.getByRole('button', { name: 'English' }).first().click(); await z.getByRole('heading', { name: 'Account', exact: true }).waitFor(); await z.context().close(); log('Azerbaijani: switch both ways, three widths, graded answers')
  })(); azerbaijani.catch(() => {})
  // ---- first lab, built with the mouse and keyboard
  const labStage = course.stages.find((s) => s.steps.some((x) => x.lab === 'first-lan'))!; await passUntil(labStage.id, 'lab')
  await page.goto(`${base}/learn/${labStage.id}?step=lab`); await page.locator('.workspace').waitFor(); await shot('lab-start')
  await page.getByRole('button', { name: 'Check my network' }).click(); await page.getByText(/of 5 tasks complete/).waitFor(); assert.equal(await page.locator('#outcome').count(), 0)
  await page.getByRole('button', { name: 'Switch', exact: true }).click()
  const dev = (n: string) => page.locator(`[data-dev=${n}]`), box = async (n: string) => { const b = (await dev(n).locator('rect').first().boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] }
  const [x, y] = await box('SW1'); await page.mouse.move(x, y); await page.mouse.down(); const [px, py] = await box('PC1'), [qx] = await box('PC2'); await page.mouse.move((px + qx) / 2, py + 60, { steps: 6 }); await page.mouse.up()
  const [nx] = await box('SW1'); assert(Math.abs(nx - (px + qx) / 2) < 8, 'dragging moves a device')
  await page.getByRole('button', { name: 'Cable', exact: true }).click(); for (const n of ['PC1', 'SW1', 'PC2', 'SW1']) await dev(n).click(); assert.equal(await page.locator('.topo-link.up').count(), 2)
  await page.getByRole('button', { name: 'Select', exact: true }).click()
  for (const [n, ip] of [['PC1', '192.168.10.1'], ['PC2', '192.168.10.2']]) { await dev(n).click(); await page.getByRole('tab', { name: 'Settings' }).click(); await page.getByLabel('IP address').fill(ip); await page.getByLabel('IP address').press('Enter'); await page.waitForFunction(() => [...document.querySelectorAll<HTMLInputElement>('.settings input')].some((e) => e.placeholder === '24' && e.value === '24')) }
  await dev('PC1').click(); await page.getByRole('tab', { name: 'Terminal' }).click(); await page.getByLabel('Command for PC1').fill('ping 192.168.10.2'); await page.getByLabel('Command for PC1').press('Enter')
  await page.getByText(/Reply from 192\.168\.10\.2/).first().waitFor(); await shot('lab-ping'); await page.getByRole('tab', { name: 'Packet view' }).click(); await page.locator('.trace-log li').first().waitFor(); await shot('lab-packets')
  await page.locator('.save.saved').waitFor(); await page.reload(); await page.locator('[data-dev=SW1]').waitFor(); assert.equal(await page.locator('.topo-link.up').count(), 2); log('lab workspace survives a reload')
  await page.getByRole('button', { name: 'Check my network' }).click(); await page.getByRole('heading', { name: 'Lab completed' }).waitFor(); await shot('lab-done'); log('first lab built and verified through the interface')
  // ---- every page, tool and lesson step renders
  await passUntil('')
  const other = course.modules[7].id
  const routes: [string, string][] = [['dashboard', '/'], ['path', '/path'], ['module', `/path/${m1.id}`], ['outline', `/path/${other}`], ['labs', '/labs'], ['prepare', '/prepare'], ['field', '/field/dns/dns-mix'], ['field-docker', '/field/dns/docker-dns-server'], ['tools', '/tools'], ['visualizer', '/tools/visualizer?show=tcp'], ['results', '/results'], ['account', '/account'], ...['sandbox', 'flow', 'terminal', 'subnet', 'split', 'vlsm', 'bits', 'transfer', 'seq', 'capture', 'osi', 'encapsulation', 'header', 'import', 'flowtable', 'qos', 'fabric', 'load', 'counter', 'rules', 'zone', 'link', 'airtime', 'drill', 'ipv6', 'wildcard', 'channels'].map((t): [string, string] => [`tool-${t}`, `/tools/${t}`])]
  const small = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: await page.context().storageState() }), tablet = await open({ viewport: { width: 1024, height: 768 }, storageState: await page.context().storageState() })
  await Promise.all(([['', page], ['-mobile', small], ['-tablet', tablet]] as const).map(async ([suffix, p]) => { for (const [n, u] of routes) { await p.goto(base + u); await p.locator('h1').first().waitFor(); await p.waitForFunction(() => !document.querySelector('.loading')); assert.equal(await p.locator('.failure').count(), 0, u); await overflow(p, u); if (suffix !== '-tablet' || ['dashboard', 'tool-sandbox'].includes(n)) await shot(n + suffix, p) } }))
  log(`${routes.length} pages at three widths`)
  const steps = course.stages.flatMap((s) => s.steps.map((x) => [s.id, x.kind] as const)), todo = [...steps]
  const worker = async (o: object) => { const p = await open({ ...o, storageState: await page.context().storageState() }); for (let s = todo.shift(); s; s = todo.shift()) { await p.goto(`${base}/learn/${s[0]}?step=${s[1]}`); await p.locator('.lesson-main .theory, .lesson-main .question, .lesson-main .workspace').first().waitFor(); assert.equal(await p.locator('.failure').count(), 0, s[0]); await overflow(p, s.join('#')) } }
  const sweep = Promise.all([worker({}), worker({ viewport: { width: 390, height: 844 } }), worker({}), worker({ viewport: { width: 390, height: 844 } })]).then(() => log(`${steps.length} lesson steps render`)); sweep.catch(() => {}) // beside the checks below
  // ---- labs with real tools, plain words, ways back
  const lesson = course.stages.filter((s) => s.kind === 'lesson')[1]; await page.goto(`${base}/learn/${lesson.id}?step=theory`); await page.locator('.theory').waitFor()
  assert.equal(await page.locator('.plain').count(), lesson.steps[0].sections!.filter((x) => x.plain).length); await page.locator('.plain').first().scrollIntoViewIfNeeded(); await shot('plain')
  // the two explanations stand side by side on every width; exercises can be copied and their capture downloaded
  const withTry = course.stages.find((s) => s.kind === 'lesson' && (['wireshark', 'powershell'] as const).every((k) => s.steps[0].sections!.some((x) => x.tries?.some((e) => e.tool === k && (k === 'powershell' || e.capture)))))!, tries = withTry.steps[0].sections!.flatMap((x) => x.tries ?? [])
  for (const [n, p] of [['try', page], ['try-mobile', small]] as const) {
    await p.goto(`${base}/learn/${withTry.id}?step=theory`); await p.locator('.try').first().waitFor(); assert.equal(await p.locator('.try').count(), tries.length)
    const [l, r] = await Promise.all([0, 1].map((i) => p.locator('.plain').first().locator('p').nth(i).boundingBox())); assert(l && r && Math.abs(l.y - r.y) < 1 && r.x > l.x + l.width && Math.abs(l.height - r.height) < 1, `${n}: explanations are not side by side`)
    await p.locator('.plain').first().scrollIntoViewIfNeeded(); await shot(n, p, true)
  }
  await page.goto(`${base}/learn/${withTry.id}?step=theory`); await page.context().grantPermissions(['clipboard-read', 'clipboard-write']); const ps = tries.find((x) => x.tool === 'powershell')!, cap = tries.find((x) => x.capture)!
  await page.locator('.try', { hasText: ps.title }).getByRole('button', { name: 'Copy commands' }).click(); await page.getByRole('button', { name: 'Copied' }).waitFor(); assert.equal(await page.evaluate(() => navigator.clipboard.readText()), ps.commands.map((c) => c.text).join('\n'))
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: `netlab-${cap.capture}.pcap` }).first().click()]); assert.equal(file.suggestedFilename(), `netlab-${cap.capture}.pcap`); log('explanations side by side, exercises copied and downloaded')
  await page.goto(`${base}/learn/${lesson.id}?step=theory`); await page.locator('.theory').waitFor()
  await page.locator('.back a').first().click(); await page.waitForURL(`${base}/path/${lesson.module}`)
  const back: [string, string][] = [['/tools/subnet', '/tools'], ['/field/dns/dns-mix', '/path/dns'], [`/path/${m1.id}`, '/path']]
  for (const [from, to] of back) { await page.goto(base + from); await page.locator('.back a').first().click(); await page.waitForURL(base + to) }
  const field = [...course.fields.values()]
  for (const f of field) { await small.goto(`${base}/${f.id}`); await small.locator('.question').first().waitFor(); await overflow(small, f.id) }
  await page.goto(`${base}/${field[0].id}`); const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: /Download netlab-/ }).click()]); assert.equal(dl.suggestedFilename(), `netlab-${field[0].capture}.pcap`)
  await page.goto(`${base}/tools/import`); await page.getByLabel(/Capture file/).setInputFiles(await dl.path()); await page.getByText(/\d+ of \d+ packets/).waitFor()
  await page.goto(`${base}/${field[0].id}`); await page.locator('.question').first().waitFor(); await answer(); await page.locator('#outcome.ok').waitFor(); await shot('field-done', page, true)
  await page.goto(`${base}/field/troubleshooting/mtu-real`); await page.locator('.evidence textarea').fill('Request timed out.'); await page.getByRole('button', { name: 'Check my output' }).click(); await page.locator('.evidence .result.bad').waitFor(); assert.equal(await page.locator('.evidence .rules .ok').count(), 0)
  await page.locator('.evidence textarea').fill('ping -f -l 1464 example.com\nReply from 192.0.2.10: bytes=1464 time=12ms TTL=56\nping -f -l 1472 example.com\nPacket needs to be fragmented but DF set.'); await page.getByRole('button', { name: 'Check my output' }).click(); await page.locator('.evidence .result.ok').waitFor(); await shot('evidence', page, true)
  const sent: string[] = [], spy = (r: { url(): string; postData(): string | null }) => { if (r.url().includes('/api/step/proof')) sent.push(r.postData() ?? '') }; page.on('request', spy)
  const echo = (type: number) => { const b = Buffer.alloc(74); b.writeUInt16BE(0x0800, 12); b[14] = 0x45; b.writeUInt16BE(60, 16); b[22] = 64; b[23] = 1; b.set([192, 168, 1, 23, 192, 168, 1, 1], 26); b[34] = type; return new Uint8Array(b) }
  await page.goto(`${base}/field/networking-fundamentals/record-your-own-ping`); const pick = page.locator('.evidence input[type=file]')
  for (const [n, res] of [[1, 'bad'], [4, 'ok']] as const) { await pick.setInputFiles({ name: 'mine.pcap', mimeType: 'application/octet-stream', buffer: Buffer.from(writePcap(Array.from({ length: 2 * n }, (_, i) => ({ time: i, data: echo(i % 2 ? 0 : 8) })))) }); await page.locator(`.evidence .result.${res}`).waitFor() }
  assert.equal(sent.length, 2); assert(sent.every((x) => /^\{"counts":\[[\d,]+\]\}$/.test(x)), 'only numbers leave the browser')
  page.off('request', spy); log(`${field.length} real-tool labs, capture download, plain words, back buttons and evidence`)
  // ---- tools do what they say
  // the visualiser: every process to its last step, by hand and by itself, at two widths
  await Promise.all(([['', page], ['-mobile', small]] as const).map(async ([sfx, p]) => { for (const sc of Object.values(SCENES)) {
    await p.goto(`${base}/tools/visualizer?show=${sc.id}`); await p.locator('.vis').waitFor()
    for (const [v] of sc.variants) { await p.getByLabel('What happens?').selectOption(v); const all = sc.build(v); for (let i = 1; i < all.length; i++) { await p.getByRole('button', { name: 'Next step' }).click(); await p.getByRole('heading', { name: all[i].title }).waitFor(); if (v === sc.variants[0][0] && i === (sc.id === 'dns' ? 4 : 3)) { await p.waitForTimeout(450); await shot(`vis-${sc.id}-moving${sfx}`, p); await p.waitForTimeout(1300); await shot(`vis-${sc.id}${sfx}`, p, true) } } assert(await p.getByRole('button', { name: 'Next step' }).isDisabled()) }
    await overflow(p, `visualizer ${sc.id}`)
  } }))
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.goto(`${base}/tools/visualizer?show=tcp`); await page.getByLabel('Speed').selectOption('0.5'); await page.getByRole('button', { name: 'Next step' }).click()
  const xs: number[] = []; for (let i = 0; i < 60; i++) { const m = (await page.locator('.token').getAttribute('transform'))!.match(/[\d.]+/); xs.push(+m![0]); await page.waitForTimeout(25) }
  assert(new Set(xs.map(Math.round)).size > 8 && xs.at(-1)! < xs[0] - 200, `the packet travels from the server to the client: ${xs.map(Math.round)}`)
  await shot('vis-travel')
  await page.goto(`${base}/tools/visualizer?show=tcp`); await page.getByLabel('What happens?').selectOption('closed'); await page.getByLabel('Speed').selectOption('2'); await page.getByRole('button', { name: 'Play' }).click(); await page.getByRole('button', { name: 'Pause' }).waitFor(); await page.getByRole('heading', { name: 'RST: nobody here' }).waitFor(); await page.getByRole('button', { name: 'Play' }).waitFor({ timeout: 15000 }); log('visualiser: five processes, all outcomes, plays by itself'); await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${base}/tools/flow`); await page.getByRole('button', { name: 'Send' }).click(); await page.locator('.trace-log li').first().waitFor(); for (let i = 0; i < 9; i++) await page.getByRole('button', { name: 'Next step' }).click(); await shot('flow-running')
  await page.goto(`${base}/tools/subnet`); await page.getByLabel('IPv4 address').fill('172.16.45.200/20'); await page.getByText('172.16.32.0/20').waitFor(); await page.goto(`${base}/tools/vlsm`); await page.getByText('192.168.10.128/26').first().waitFor()
  await page.goto(`${base}/tools/capture`); await page.getByLabel('Display filter').fill('tcp.flags.syn == 1'); await page.getByText('2 of').waitFor(); await page.getByLabel('Display filter').fill('zzz'); await page.getByText('Filter not understood').waitFor()
  const { samplePcap } = await import('../shared/samples.ts'), { FLOW_START } = await import('../shared/flowtable.ts')
  await page.goto(`${base}/tools/import`); await page.getByLabel(/Capture file/).setInputFiles({ name: 'own.pcap', mimeType: 'application/octet-stream', buffer: Buffer.from(samplePcap('morning')) }); await page.getByText('72 of 72 packets').waitFor(); await page.getByLabel('Display filter').fill('tcp.stream == 3'); await page.getByRole('button', { name: 'Packet 49' }).click(); await page.getByRole('button', { name: /Follow this TCP/ }).click(); await page.getByText(/password=Copier-114/).last().waitFor(); await shot('import-stream', page, true)
  await page.getByRole('button', { name: 'Conversations' }).click(); await page.getByRole('cell', { name: '192.168.1.30:80' }).waitFor(); await page.getByLabel(/Capture file/).setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.alloc(100, 'a') }); await page.getByText(/not a pcap/).waitFor()
  await page.goto(`${base}/tools/flowtable`); await page.getByText('2 of 6 goals met.').waitFor(); await page.getByLabel('Forwarding rules').fill(`${FLOW_START}\ns2 priority=10 dst=10.0.0.1 out=2`); await page.getByText('3 of 6 goals met.').waitFor()
  await page.goto(`${base}/tools/qos`); await page.getByText(/Calls (suffer|break up)/).waitFor(); await page.getByLabel('Queueing').selectOption('llq'); await page.getByText('Calls stay clear').waitFor(); log('capture import, flow table and queue simulator')
  const th = (f: string) => course.stages.find((s) => s.steps[0].sections?.some((x) => x.body.includes(`::${f}`)))!.id
  await page.goto(`${base}/learn/${th('packets')}?step=theory`); await page.getByRole('button', { name: 'Send message' }).click(); await page.getByText(/Message complete/).waitFor({ timeout: 20000 }); await page.locator('.fig-packets').scrollIntoViewIfNeeded(); await shot('fig-packets')
  await page.goto(`${base}/learn/${th('topologies')}?step=theory`); await page.getByRole('button', { name: 'Device Switch' }).click(); await page.getByText('0 of 15').waitFor(); await page.locator('.fig-shapes').scrollIntoViewIfNeeded(); await shot('fig-topologies'); log('figures react to input')
  await sweep
  // ---- command line: modes, a pasted configuration, a typed answer, saving, and HTTPS in the settings
  const at = (lab: string) => course.stages.find((s) => s.steps.some((x) => x.lab === lab))!.id, device = (id: string, p = page) => p.locator(`[data-dev=${id}] rect`).first()
  await passUntil(at('https-three-warnings'), 'lab'); await page.goto(`${base}/learn/${at('cli-first-steps')}?step=lab`); await device('R1').click(); await page.getByText('In this lab you configure routers').waitFor(); await shot('cli-settings'); await page.getByRole('button', { name: 'Open the terminal' }).click()
  const cmdline = page.getByLabel('Command for R1'), put = async (...l: string[]) => { for (const x of l) { await cmdline.fill(x); await cmdline.press('Enter') } }, sign = (t: string, p = page) => p.locator('.term-in > span', { hasText: t }).waitFor()
  await sign('R1>'); await put('show ip interface brief', 'configure terminal'); await page.getByText('this needs the privileged mode').waitFor(); await shot('cli-refused'); await put('enable', 'configure terminal', 'interface g0/1'); await sign('R1(config-if)#'); await put('no shutdown', 'description Warehouse', 'do ping 10.91.2.10'); await page.getByText('Success rate is 100 percent').waitFor(); await shot('cli-config')
  await put('end', 'copy running-config startup-config', 'show running-config'); await page.getByText('description Warehouse').last().waitFor(); await page.getByRole('tab', { name: 'Tasks' }).click(); await page.getByLabel('Somebody switched the port off by command').check(); await page.getByLabel('Command', { exact: true }).fill('END'); await shot('cli-tasks', page, true)
  await page.getByRole('button', { name: 'Check my network' }).click(); await page.getByRole('heading', { name: 'Lab completed' }).waitFor(); log('a lab on the command line, from the first prompt to the saved configuration')
  await page.goto(`${base}/learn/${at('cli-from-plan')}?step=lab`); await device('R1').click(); await page.getByRole('button', { name: 'Open the terminal' }).click(); await sign('R1>')
  await cmdline.evaluate((el: HTMLInputElement) => { const d = new DataTransfer(); d.setData('text', 'enable\nconf t\nint g0/0\n ip address 10.93.1.1 255.255.255.192\n no shutdown\nint g0/1\n ip address 10.93.1.129 255.255.255.252\n no shutdown\n'); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })) })
  await sign('R1(config-if)#'); await put('do show ip interface brief'); await page.getByText(/g0\/1 +10\.93\.1\.129/).waitFor(); await page.locator('.save.saved').waitFor(); log('a pasted configuration runs line by line')
  await page.goto(`${base}/learn/${at('https-three-warnings')}?step=lab`); await device('SHOP').click(); await page.getByRole('button', { name: 'Renew it' }).click(); await page.getByText('The certificate is in date.').waitFor(); await shot('https-settings'); await device('PC1').click(); await page.getByRole('tab', { name: 'Terminal' }).click()
  const pc = page.getByLabel('Command for PC1'); for (const c of ['curl https://shop.office.test', 'curl -v https://intranet.office.test', 'curl https://wiki.office.test']) { await pc.fill(c); await pc.press('Enter') } await page.getByText(/200 OK/).waitFor(); await page.getByText(/subject: CN=portal/).waitFor(); await page.getByText(/self-signed certificate/).waitFor(); await shot('https-curl'); log('certificates in settings and terminal')
  await small.goto(`${base}/learn/${at('cli-first-steps')}?step=lab`); await device('R1', small).click(); await small.getByRole('tab', { name: 'Terminal' }).click(); await small.getByLabel('Command for R1').fill('ip route'); await small.getByLabel('Command for R1').press('Enter'); await overflow(small, 'command line'); await shot('cli-mobile', small, true)
  // ---- administration, on a second server with the same database
  await db.q("INSERT INTO users(email, name, password_hash) VALUES ('boss@example.test', 'Alex Boss', $1)", [await hashPassword('password of the boss')])
  const managed = await buildApp({ db, course, webDir: join(root, 'dist/web'), secure: false, admins: ['boss@example.test'] }), mbase = await managed.listen({ port: 0, host: '127.0.0.1' }), ap = await open()
  await ap.goto(`${mbase}/signin`); await ap.getByLabel('Email').fill('boss@example.test'); await ap.getByLabel('Password').fill('password of the boss'); await ap.getByRole('button', { name: 'Sign in' }).click(); await ap.getByRole('link', { name: 'Admin' }).click()
  await ap.getByRole('link', { name: 'Sam Rivera' }).waitFor(); await shot('admin', ap); const as = await open({ viewport: { width: 390, height: 844 }, storageState: await ap.context().storageState() }); await as.goto(`${mbase}/admin`); await as.getByRole('link', { name: 'Sam Rivera' }).waitFor(); await overflow(as, 'admin'); await shot('admin-mobile', as)
  await ap.getByRole('link', { name: 'Sam Rivera' }).click(); await ap.getByLabel('Confirm with your own password').fill('password of the boss'); await ap.getByRole('button', { name: 'Set a new password' }).click(); const fresh = await ap.locator('.secret').innerText(); await shot('admin-user', ap)
  await ap.goto(`${mbase}/path`); await ap.getByText('you can open every stage').waitFor(); assert.equal(await ap.locator('.mods li.locked').count(), 0); await managed.close()
  await page.goto(base); await page.getByLabel('Email').fill('sam@example.test'); await page.getByLabel('Password').fill(fresh); await page.getByRole('button', { name: 'Sign in' }).click(); await page.getByRole('link', { name: 'Account', exact: true }).waitFor(); assert.equal(await page.getByRole('link', { name: 'Admin' }).count(), 0); await page.goto(`${base}/admin`); await page.getByText('Page not found').waitFor(); log('administration: list, password reset, open course')
  await page.goto(`${base}/account`); await page.getByRole('button', { name: 'Sign out' }).click(); await page.getByRole('heading', { name: 'Sign in' }).waitFor(); log('sign out')
  await azerbaijani; assert.deepEqual(problems, []); console.log('All browser checks passed.')
} catch (e) { await shot('failure'); if (problems.length) console.error([...new Set(problems)].join('\n')); console.error(e); process.exitCode = 1 } finally { await browser.close(); await app.close(); await db.close() }

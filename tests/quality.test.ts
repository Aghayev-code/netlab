import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { loadCourse, type Course } from '../content/load.ts'
import { dictFile, readDict } from '../scripts/i18n.ts'
import { CAPTURES } from '../shared/captures.ts'
import { deriveProgress, passMark } from '../shared/progress.ts'
import { grade, type Question } from '../shared/questions.ts'
import { sliding } from '../shared/tcp.ts'

const dir = join(import.meta.dirname, '../content'), en = loadCourse(dir), az = loadCourse(dir, 'az')
/** Modules whose questions and wording have been revised to the standard of docs/TCP_IP_PILOT_QUALITY_REVIEW.md. Add a module here when it is revised. */
const REVISED = ['nat-pat', 'dhcp', 'vlans-trunking', 'subnetting', 'osi-model', 'network-devices', 'networking-fundamentals', 'advanced-networking', 'tcp-ip-model', 'routing-protocols', 'network-security', 'ipv6-addressing', 'ethernet-mac', 'ipv4-addressing', 'switching', 'routing-fundamentals', 'dns', 'network-services', 'wireless-networking', 'troubleshooting', 'monitoring-analysis']
type Single = Question & { type: 'single' }
const size = (s: string) => s.replace(/[`*]/g, '').length
const longest = (q: Question): boolean => q.type === 'single' && q.options.every((o) => o.correct || size(o.text) < size(q.options.find((x) => x.correct)!.text))

describe.each(REVISED)('questions of %s', (id) => {
  const of = (c: Course) => c.stages.filter((s) => s.module === id).flatMap((s) => s.steps.filter((x) => x.questions))
  it.each([['English', en], ['Azerbaijani', az]] as const)('do not give the answer away by its length: %s', (_, c) => {
    const qs = of(c).flatMap((s) => s.questions!).filter((q): q is Single => q.type === 'single'), mean = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length
    expect(qs.filter((q) => longest(q)).length / qs.length).toBeLessThanOrEqual(0.35)
    const right = mean(qs.flatMap((q) => q.options.filter((o) => o.correct).map((o) => size(o.text)))), wrong = mean(qs.flatMap((q) => q.options.filter((o) => !o.correct).map((o) => size(o.text))))
    expect(right / wrong).toBeGreaterThan(0.8); expect(right / wrong).toBeLessThan(1.25)
    // Somebody who always picks the longest answer passes next to nothing.
    const passed = of(c).filter((s) => s.questions!.filter(longest).length >= passMark(s.questions!.length, s.threshold))
    expect(passed.filter((s) => s.kind !== 'check').map((s) => s.id)).toEqual([]); expect(passed.length, passed.map((s) => s.id).join()).toBeLessThanOrEqual(2)
  })
  it('explain most wrong answers', () => {
    const wrong = of(en).flatMap((s) => s.questions!).filter((q): q is Single => q.type === 'single').flatMap((q) => q.options.filter((o) => !o.correct))
    expect(wrong.filter((o) => o.why).length / wrong.length).toBeGreaterThanOrEqual(0.6)
  })
})

/** One word for one thing. Left: what must not appear in the Azerbaijani text, right: the word used instead. */
const GLOSSARY: [RegExp, string][] = [
  [/\bclient/i, 'müştəri'], [/\bhandshake/i, 'əl sıxması'], [/alan tərəf/i, 'alıcı'], [/(?<![a-zəıöüğşç])sıra nömrə/i, 'ardıcıllıq nömrəsi'], [/süzgəc/i, 'filtr'],
  [/\b(router|host)-(?!to)/i, 'routerin, hostda: no hyphen'], [/\bflag(?!s\b|\))/i, 'bayraq'], [/(scaling|router|dhcp)\S* seçim(?!inə)/i, 'opsiya'], [/^(Doğru|Yanlış): /, 'Düzgün, Səhv'],
]
describe('Azerbaijani wording', () => {
  it.each(REVISED)('%s uses one term for one thing', (id) => {
    const bad = Object.entries(readDict(dictFile(id))).filter(([k, v]) => k !== v).flatMap(([, v]) => { const t = v.replace(/`[^`]*`/g, ''); return GLOSSARY.filter(([re]) => re.test(t)).map(([, use]) => `${use}: ${v.slice(0, 120)}`) })
    expect(bad).toEqual([])
  })
  it('course texts are not looked up in the interface dictionary', async () => {
    vi.stubGlobal('localStorage', { getItem: () => 'az' }); vi.stubGlobal('document', { documentElement: {} }); vi.resetModules()
    const { startLanguage } = await import('../web/src/i18n/index.ts'); await startLanguage()
    const { jsx } = await import('../web/src/i18n/jsx-runtime.ts'), { Inline, Markdown } = await import('../web/src/ui/Markdown.tsx'), html = (t: unknown, p: object) => renderToStaticMarkup(createElement(t as never, p))
    expect(renderToStaticMarkup(jsx('span', { children: 'Request' }))).toBe('<span>Sorğu</span>')   // a label of the interface
    expect(renderToStaticMarkup(jsx('option', { children: 'Request', translate: 'no' }))).toBe('<option>Request</option>')
    expect(html(Inline, { text: 'Request' })).toBe('Request'); expect(html(Inline, { text: '*Request* and **Request**' })).toBe('<em>Request</em> and <strong>Request</strong>')
    expect(html(Markdown, { src: '| Request | Source |\n|---|---|\n| Protocol | Valid |' })).toMatch(/Request.*Source.*Protocol.*Valid/)
    vi.unstubAllGlobals()
  })
})

describe('order of module 4', () => {
  const at = (x: string) => { const i = en.stages.findIndex((s) => s.id === `tcp-ip-model/${x}`); expect(i, x).toBeGreaterThanOrEqual(0); return i }
  it('explains before it uses: handshake, header, options, closing; congestion control before QUIC', () => {
    const order = ['tcp-connection/three-way-handshake', 'tcp-segment/header-in-detail', 'tcp-segment/options', 'tcp-connection/teardown', 'tcp-connection/broken-connections', 'tcp-reliability/seq-ack', 'tcp-reliability/retransmission', 'tcp-reliability/windows', 'tcp-congestion/modern-congestion', 'modern-transport/head-of-line', 'app-services/dns-at-work'].map(at)
    expect(order).toEqual([...order].sort((a, b) => a - b)); expect(en.byStage.get('tcp-ip-model/tcp-connection/three-way-handshake')!.sub).toBe('tcp-segment')
  })
})

describe('a lesson that was open once', () => {
  const stages = ['a', 'b', 'c', 'd'].map((id) => ({ id, module: 'm', sub: 's', steps: [{ id: `${id}1`, kind: 'theory' as const }, { id: `${id}2`, kind: 'check' as const }] }))
  const states = (order: string, passed: string[], opened: string[], done: string[] = []) => [...deriveProgress([...order].map((x) => stages.find((s) => s.id === x)!), new Set(passed), false, new Map([...opened.map((x) => [x, false] as const), ...done.map((x) => [x, true] as const)])).stages.values()].map((s) => `${s.id}:${s.state}`)
  it('stays open when the order changes, and opens nothing else', () => {
    expect(states('abcd', ['a1', 'a2'], [])).toEqual(['a:done', 'b:open', 'c:locked', 'd:locked'])
    expect(states('acdb', ['a1', 'a2'], [])).toEqual(['a:done', 'c:open', 'd:locked', 'b:locked'])
    expect(states('acdb', ['a1', 'a2'], ['b'])).toEqual(['a:done', 'c:open', 'd:locked', 'b:open'])
  })
  it('stays completed when it gets a new exercise', () => {
    expect(states('abcd', ['a1'], [])).toEqual(['a:started', 'b:locked', 'c:locked', 'd:locked'])
    expect(states('abcd', ['a1'], [], ['a'])).toEqual(['a:done', 'b:open', 'c:locked', 'd:locked'])
  })
})

describe('sliding window', () => {
  const base = { line: 100, rtt: 100, buffer: 64 * 1024, read: 1000, pause: false }, KB = 1024
  it('gives the numbers of the practice', () => {
    const rate = (o: Partial<typeof base>) => +sliding({ ...base, ...o }).rate.toFixed(1)
    expect([rate({}), rate({ line: 1000 }), rate({ rtt: 20 }), rate({ buffer: 1024 * KB }), rate({ buffer: 4096 * KB }), rate({ buffer: 256 * KB }), rate({ read: 2 })]).toEqual([5.2, 5.2, 26.2, 83.9, 100, 21, 2])
    expect([sliding(base).limit, sliding({ ...base, buffer: 4096 * KB }).limit, sliding({ ...base, read: 2 }).limit]).toEqual(['window', 'line', 'program'])
  })
  it('never lets the sender pass the window or the receiver overflow', () => {
    for (const o of [{}, { read: 2 }, { read: 0 }, { pause: true }, { rtt: 5, read: 50 }, { buffer: 16 * KB, pause: true }]) {
      const r = sliding({ ...base, ...o }), b = o.buffer ?? base.buffer
      for (const p of r.points) { expect(p.sent).toBeLessThanOrEqual(p.edge + 1e-6); expect(p.arrived - p.read).toBeLessThanOrEqual(b + 1e-6); expect(p.read).toBeLessThanOrEqual(p.arrived + 1e-6); expect(p.acked).toBeLessThanOrEqual(p.sent + 1e-6) }
    }
    const stop = sliding({ ...base, pause: true }); expect(stop.zero).toBe(1); expect(Math.min(...stop.points.map((p) => p.window))).toBe(0); expect(stop.points.at(-1)!.window).toBeGreaterThan(60 * KB)
  })
})

describe('practices of the revised lessons', () => {
  it('the conversation in the capture has the numbers that are asked for', () => {
    const t = (no: number, k: string) => CAPTURES.web.packets[no - 1].info.match(new RegExp(`${k}=(\\d+)`))?.[1]
    expect([t(9, 'Ack'), t(11, 'Ack'), t(11, 'Seq'), t(12, 'Seq'), t(13, 'Seq'), t(14, 'Ack')]).toEqual(['79', '513', '79', '79', '513', '514']); expect(CAPTURES.web.packets[11].info).toContain('FIN')
  })
  it('a decimal comma counts like a decimal point', () => {
    const q: Question = { id: 'x', prompt: '', explain: '', type: 'input', accept: ['5.2'] }
    expect(grade(q, '5,2').correct).toBe(true); expect(grade(q, '52').correct).toBe(false); expect(grade({ ...q, accept: ['65536'] }, '65,536').correct).toBe(true)
  })
})

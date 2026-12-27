import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadCourse } from '../content/load.ts'
import { SCENES } from '../shared/visualizer.ts'

const course = loadCourse(join(import.meta.dirname, '../content')), runs = Object.values(SCENES).flatMap((s) => s.variants.map(([v]) => ({ s, v, steps: s.build(v) })))
describe('network visualiser', () => {
  it('has the five processes, each with several outcomes and links that exist', () => {
    expect(Object.keys(SCENES)).toEqual(['osi', 'tcpip', 'dns', 'dhcp', 'tcp'])
    for (const s of Object.values(SCENES)) { expect(s.variants.length, s.id).toBeGreaterThanOrEqual(2); expect(course.modules.some((m) => m.id === s.module), s.id).toBe(true); expect(course.fields.has(`field/${s.field}`), s.field).toBe(true) }
  })
  it('moves packets only along existing links and explains every step twice', () => {
    for (const { s, v, steps } of runs) {
      const links = new Set(s.links.flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`])), ids = new Set(s.nodes.map((n) => n.id)); expect(steps.length, `${s.id}/${v}`).toBeGreaterThanOrEqual(2)
      for (const x of steps) {
        const at = `${s.id}/${v}: ${x.title}`; expect(x.simple.length, at).toBeGreaterThan(24); expect(x.example.length, at).toBeGreaterThan(20)
        for (const p of x.paths) { for (const n of p) expect(ids.has(n), `${at} ${n}`).toBe(true); p.slice(1).forEach((n, i) => expect(links.has(`${p[i]} ${n}`), `${at} ${p[i]}-${n}`).toBe(true)) }
        if (x.paths[0].length > 1) expect(x.layers?.length, at).toBeGreaterThan(0)
      }
    }
  })
  it('a packet leaves from where the last one arrived, in the layer models', () => {
    for (const { s, steps } of runs.filter((r) => r.s.heads)) steps.slice(1).forEach((x, i) => { if (x.paths[0].length > 1) expect(x.paths[0][0], `${s.id}: ${x.title}`).toBe(steps[i].paths[0].at(-1)) })
  })
  it('TCP numbers add up: every ACK confirms exactly the bytes that have arrived without a gap', () => {
    const f = (x: ReturnType<(typeof SCENES)['tcp']['build']>[number], name: string, k: string) => x.layers?.find((l) => l.name === name)?.fields.find((y) => y[0] === k)?.[1]
    for (const v of ['full', 'loss', 'closed']) {
      const got: Record<string, number | undefined> = {}
      for (const x of SCENES.tcp.build(v).filter((y) => y.layers)) {
        const from = x.paths[0][0], to = from === 'c' ? 's' : 'c', flags = f(x, 'TCP', 'Flags')!, seq = +f(x, 'TCP', 'Seq')!, ack = f(x, 'TCP', 'Ack')
        if (ack) expect(+ack, `${v}: ${x.title}`).toBe(got[from])
        if (x.lost) continue
        const next = seq + +(f(x, 'Content', 'Bytes') ?? 0) + (/SYN|FIN/.test(flags) ? 1 : 0); if (got[to] === undefined || seq === got[to]) got[to] = next
      }
    }
  })
})

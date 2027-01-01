import { describe, expect, it } from 'vitest'
import { Net } from '../shared/sim/engine.ts'
import { bundle, guard, regions, send, spread, startLearner, STP_NETS, tree } from '../shared/swtools.ts'
import { net } from '../shared/sim/build.ts'

describe('switching models', () => {
  it('compute the same tree as the simulator', () => {
    for (const [id, n] of Object.entries(STP_NETS)) for (const first of ['', ...n.age]) for (const cut of ['', ...n.links.map(([a, b]) => `${a}–${b}`)]) {
      const b = net(); for (const s of n.age) b.add('switch', s, 0, 0, { stp: s === first ? 4096 : 32768 }) // MAC addresses rise in the order of creation
      const l = n.links.filter(([x, y]) => `${x}–${y}` !== cut); b.wire(...l.map(([x, y]) => `${x} ${y}`)); const t = b.done(), name = (i: string) => t.devices.find((d) => d.id === i)!
      for (const k of t.links) { const c = l.find(([x, y]) => x === name(k.a[0]).name && y === name(k.b[0]).name)![2]; for (const [d, i] of [k.a, k.b]) name(d).ifaces.find((x) => x.id === i)!.cost = c }
      const sim = new Net(t).stp, mine = tree(n, first, cut), ends = [...sim.blocked].map((x) => { const [d, i] = x.split('|'), k = t.links.find((z) => (z.a[0] === d && z.a[1] === i) || (z.b[0] === d && z.b[1] === i))!; return `${name(d).name}>${name(k.a[0] === d ? k.b[0] : k.a[0]).name}` }).sort()
      expect([name(sim.root!).name, ends], `${id} ${first} ${cut}`).toEqual([mine.root, mine.blocked.map((x) => x.join('>')).sort()])
      if (!mine.lost.length) expect(mine.blocked).toHaveLength(l.length - n.sw.length + 1)
    }
    expect(tree(STP_NETS.mixed).cost).toEqual({ S1: 0, S2: 4, S4: 8, S3: 12, S5: 23 })
    expect(tree(STP_NETS.campus).root).toBe('ACC2')
  })
  it('learn, flood and send to an old port', () => {
    let s = startLearner(), r = send(s, 'A', 'C'); expect(r.sent).toMatchObject({ how: 'flood', ports: [2, 3, 4], learned: 'new', arrived: true })
    r = send(r.next, 'C', 'A'); expect(r.sent).toMatchObject({ how: 'one', ports: [1] }); s = { ...r.next, at: { ...r.next.at, C: 5 } }
    r = send(s, 'A', 'C'); expect(r.sent).toMatchObject({ how: 'one', ports: [3], arrived: false }); r = send(r.next, 'C', 'all'); expect(r.sent.learned).toBe('moved'); expect(send(r.next, 'A', 'C').sent.ports).toEqual([5])
  })
  it('spread conversations over a bundle', () => {
    const t = (k: string, h: 'mac' | 'ip' | 'port', n = 4) => spread(k, h, n).total
    expect([t('office', 'mac'), t('office', 'ip'), t('streams', 'ip'), t('streams', 'port'), t('single', 'port')]).toEqual([1000, 3200, 1000, 3000, 1000])
  })
  it('agree on a bundle', () => {
    expect([bundle('active', 'passive'), bundle('passive', 'passive'), bundle('on', 'active'), bundle('on', 'on'), bundle('on', 'on', true), bundle('active', 'active', true), bundle('active', 'off')]).toEqual(['up', 'single', 'loop', 'unchecked', 'loop', 'partly', 'single'])
    const c = { name: 'CAMPUS', rev: 3, map: 'all' as const }; expect(regions([c, c, { ...c, rev: 4 }])).toEqual([[0, 1], [2]])
  })
  it('protect only as a chain', () => {
    const bad = (g: Partial<Parameters<typeof guard>[0]>) => guard({ trust: false, snoop: false, arp: false, src: false, manual: false, ...g }).filter((x) => !x.good).map((x) => x.id)
    expect(bad({})).toEqual(['rogue', 'spoof', 'forged']); expect(bad({ arp: true })).toEqual(['rogue', 'pc', 'printer', 'gateway', 'forged'])
    expect(bad({ snoop: true })).toEqual(['lease', 'pc', 'spoof', 'forged']); expect(bad({ trust: true, snoop: true, arp: true, src: true, manual: true })).toEqual([])
  })
})

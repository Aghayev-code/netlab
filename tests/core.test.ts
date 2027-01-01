import { describe, expect, it } from 'vitest'
import { maskToPrefix, parseCidr, parseIp, planVlsm, splitSubnet, subnetInfo } from '../shared/ip.ts'
import { deriveProgress, passMark } from '../shared/progress.ts'
import { answered, grade, toPublic, type Question } from '../shared/questions.ts'
import { net } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'

describe('ip arithmetic', () => {
  it('parses strictly', () => { for (const bad of ['256.1.1.1', '1.1.1', '1.1.1.1.1', 'a.b.c.d', '', '1..1.1', ' ']) expect(parseIp(bad), bad).toBeNull(); expect(parseIp('255.255.255.255')).toBe(4294967295) })
  it('covers edge prefixes', () => {
    const at = (c: string) => { const x = parseCidr(c)!; return subnetInfo(x.ip, x.prefix) }
    expect(at('10.1.2.3/32').usable).toBe(1); expect(at('10.1.2.2/31').usable).toBe(2); expect(at('10.1.2.3/30')).toMatchObject({ network: '10.1.2.0', broadcast: '10.1.2.3', first: '10.1.2.1', last: '10.1.2.2', usable: 2 })
    expect(at('200.1.1.1/0')).toMatchObject({ network: '0.0.0.0', broadcast: '255.255.255.255' })
    expect(at('172.31.255.255/12').scope).toContain('Private'); expect(at('172.32.0.1/12').scope).toBe('Public')
    expect(maskToPrefix('255.255.240.0')).toBe(20); expect(maskToPrefix('255.0.255.0')).toBeNull()
  })
  it('splits and plans', () => {
    expect(splitSubnet(parseIp('192.168.1.0')!, 24, 26).map((s) => s.network)).toEqual(['192.168.1.0', '192.168.1.64', '192.168.1.128', '192.168.1.192'])
    const r = planVlsm(parseIp('192.168.10.0')!, 24, [{ name: 'link', hosts: 2 }, { name: 'a', hosts: 100 }, { name: 'b', hosts: 50 }])
    expect(r.rows.map((x) => `${x.name} ${x.subnet.network}/${x.subnet.prefix}`)).toEqual(['a 192.168.10.0/25', 'b 192.168.10.128/26', 'link 192.168.10.192/30'])
    expect(planVlsm(parseIp('10.0.0.0')!, 28, [{ name: 'x', hosts: 20 }]).error).toBeTruthy()
  })
})

describe('progression engine', () => {
  const stages = ['a', 'b', 'c'].map((id) => ({ id, module: 'm', sub: 's', steps: [{ id: `${id}1`, kind: 'theory' as const }, { id: `${id}2`, kind: 'check' as const }] }))
  const st = (...p: string[]) => { const r = deriveProgress(stages, new Set(p)); return [...r.stages.values()].map((s) => `${s.state}:${s.steps.map((x) => x.state[0]).join('')}`).concat(r.current ?? '-') }
  it('unlocks strictly in order', () => {
    expect(st()).toEqual(['open:ol', 'locked:ll', 'locked:ll', 'a'])
    expect(st('a1')).toEqual(['started:do', 'locked:ll', 'locked:ll', 'a'])
    expect(st('a1', 'a2')).toEqual(['done:dd', 'open:ol', 'locked:ll', 'b'])
    expect(st('a1', 'a2', 'b1', 'b2', 'c1', 'c2')).toEqual(['done:dd', 'done:dd', 'done:dd', '-'])
  })
  it('new content before the learner’s place is open and closes nothing', () => {
    expect(st('b1')).toEqual(['open:ol', 'started:do', 'locked:ll', 'b'])            // halfway through a lesson when another one appears before it
    expect(st('b1', 'b2')).toEqual(['open:ol', 'done:dd', 'open:ol', 'c'])           // the next lesson still opens
    expect(st('b1', 'b2', 'c1', 'c2')).toEqual(['open:ol', 'done:dd', 'done:dd', 'a']) // at the end, the new lesson is what remains
    expect(st('a1', 'b1', 'b2')).toEqual(['started:do', 'done:dd', 'open:ol', 'c'])
  })
  it('a new step in a finished lesson reopens that lesson only', () => expect(st('a1', 'b1', 'b2', 'c1')).toEqual(['started:do', 'done:dd', 'started:do', 'c']))
  it('rounds pass marks up', () => { expect(passMark(3, 0.66)).toBe(2); expect(passMark(20, 0.8)).toBe(16); expect(passMark(4, 0.75)).toBe(3) })
})

describe('questions', () => {
  const multi: Question = { id: 'm', prompt: 'p', explain: 'e', type: 'multi', options: [{ text: 'A', correct: true }, { text: 'B', correct: true }, { text: 'C', correct: false, why: 'because' }] }
  const ids = (q: Question) => Object.fromEntries((toPublic(q, 's') as { options: { id: string; text: string }[] }).options.map((o) => [o.text, o.id]))
  it('needs exactly the right set', () => { const i = ids(multi); expect(grade(multi, [i.A, i.B]).correct).toBe(true); expect(grade(multi, [i.A]).correct).toBe(false); const w = grade(multi, [i.A, i.B, i.C]); expect(w.correct).toBe(false); expect(w.notes[0]).toContain('because') })
  it('accepts equivalent spellings', () => {
    const q = (...accept: string[]): Question => ({ id: 'i', prompt: '', explain: '', type: 'input', accept })
    for (const [acc, given] of [['/26', '26'], ['11000000', '1100 0000'], ['00:1a:2b:3c:4d:5e', '00-1A-2B-3C-4D-5E'], ['65536', '65,536'], ['0xC0', 'c0'], ['Loopback', ' loopback. ']]) expect(grade(q(acc), given).correct, given).toBe(true)
    expect(grade(q('192.168.1.1'), '192.168.1.11').correct).toBe(false)
  })
  it('order is never presented solved, and unanswered input is detected', () => {
    const o: Question = { id: 'o', prompt: '', explain: '', type: 'order', items: ['1', '2', '3'] }
    for (let i = 0; i < 40; i++) { const p = toPublic(o, `x${i}`); if (p.type === 'order') expect(p.items.map((x) => x.text)).not.toEqual(['1', '2', '3']) }
    expect(answered(toPublic(o, 'x'), undefined)).toBe(false)
  })
})

describe('simulator', () => {
  it('detects loops instead of hanging', () => {
    const t = net().add('pc', 'A', 0, 0, { ip: '10.0.0.1/24' }).add('switch', 'S1', 0, 0).add('switch', 'S2', 0, 0).add('switch', 'S3', 0, 0).add('pc', 'B', 0, 0, { ip: '10.0.0.2/24' }).wire('A S1', 'S1 S2', 'S2 S3', 'S3 S1', 'B S2').done()
    const n = new Net(t), s = Date.now(); n.ping('A', '10.0.0.2'); expect(n.loopDetected).toBe(true); expect(Date.now() - s).toBeLessThan(1500)
  })
  it('isolates VLANs and carries tags over trunks', () => {
    const trunk = { mode: 'trunk' as const }
    const t = net().add('pc', 'A', 0, 0, { ip: '10.0.0.1/24' }).add('switch', 'S1', 0, 0, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/8': trunk } }).add('switch', 'S2', 0, 0, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 20 }, 'fa0/8': trunk } }).add('pc', 'B', 0, 0, { ip: '10.0.0.2/24' }).add('pc', 'C', 0, 0, { ip: '10.0.0.3/24' }).wire('A S1:fa0/1', 'S1:fa0/8 S2:fa0/8', 'B S2:fa0/1', 'C S2:fa0/2').done()
    const n = new Net(t), r = n.ping('A', '10.0.0.2'); expect(r.ok).toBe(true); expect(r.trace.some((x) => x.frame?.vlan === 10)).toBe(true); expect(n.ping('A', '10.0.0.3').ok).toBe(false)
  })
  it('a missing return route breaks the ping', () => {
    const t = net().add('pc', 'A', 0, 0, { ip: '10.0.1.2/24', gateway: '10.0.1.1' }).add('router', 'R', 0, 0, { ips: { 'g0/0': '10.0.1.1/24', 'g0/1': '10.0.2.1/24' } }).add('pc', 'B', 0, 0, { ip: '10.0.2.2/24' }).wire('A R:g0/0', 'B R:g0/1').done()
    expect(new Net(t).ping('A', '10.0.2.2').ok).toBe(false)
  })
  it('the terminal survives nonsense', () => { const n = new Net(net().add('pc', 'A', 0, 0).add('router', 'R', 0, 0).add('switch', 'S', 0, 0).done()); for (const d of ['A', 'R', 'S']) for (const c of ['', 'ping', 'ping x', 'rm -rf /', 'show', 'show ip', 'tracert', 'nslookup', 'arp', 'curl', 'curl ::', 'ping 1.2.3.4', 'ipconfig /renew', 'netstat']) expect(Array.isArray(exec(n, d, c).out)).toBe(true) })
})

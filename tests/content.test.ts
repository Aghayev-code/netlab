import { RULE_SETS } from '../shared/acl.ts'
import { LOADS } from '../shared/metrics.ts'
import { ZONES } from '../shared/zone.ts'
import { describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { loadCourse } from '../content/load.ts'
import { LABS } from '../content/labs.ts'
import { PRESETS } from '../shared/presets.ts'
import { CAPTURES, filterPackets } from '../shared/captures.ts'
import { SEQUENCES } from '../shared/protocols.ts'
import { Net } from '../shared/sim/engine.ts'
import { exec } from '../shared/sim/terminal.ts'
import { subnetInfo, parseIp } from '../shared/ip.ts'
import type { Fig } from '../shared/api.ts'

const course = loadCourse(join(import.meta.dirname, '../content'))
const FIGS = ['natsides', 'natpunch', 'leaseline', 'relaypath', 'logbeside', 'portmodes', 'tagjourney', 'trunkmatrix', 'blockruler', 'wronganswer', 'planfault', 'threeways', 'evidence', 'statetable', 'framepath', 'cablepins', 'climodes', 'whodecides', 'rfccard', 'safelab', 'unitcheck', 'latencymix', 'watchgap', 'slobudget', 'probepoints', 'threeslow', 'hostdrops', 'casefile', 'incidentline', 'pingpattern', 'mtrtwo', 'normalband', 'ringbuffer', 'frametime', 'fouraddr', 'corridorwalk', 'sixband', 'eapcheck', 'spectrum', 'floorplan', 'loraair', 'krbvisit', 'radiusx', 'chainbuild', 'poolcheck', 'sshpaths', 'httprounds', 'dnsmsg', 'digtree', 'trustchain', 'bigdns', 'serialcheck', 'lpmview', 'walkfill', 'gateshare', 'vrfbox', 'floatroute', 'bothends', 'stpmap', 'maclearn', 'laghash', 'lacppair', 'mstregion', 'guardchain', 'hostview', 'configlife', 'planmap', 'fragments', 'framewire', 'poebudget', 'poeloss', 'snooptree', 'readings', 'raflags', 'srcselect', 'eyeballs', 'lifetimes', 'topologies', 'signal', 'bits', 'subnet', 'transfer', 'packets', 'delivery', 'encapsulation', 'osi', 'header', 'seq', 'flow', 'terminal', 'capture', 'split', 'vlsm', 'drill', 'ipv6', 'wildcard', 'channels', 'zone', 'link', 'airtime', 'rules', 'import', 'load', 'counter', 'qos', 'fabric', 'flowtable', 'cwnd', 'sliding', 'spf', 'rip', 'dr', 'bestpath', 'rpki', 'outage', 'mtree', 'portscan', 'flood', 'zonemap', 'certcheck', 'crypto', 'tunnel', 'alarms', 'vulnrank', 'access', 'cloudpath', 'restapi', 'kubepath', 'availability', 'bytes']

describe('curriculum', () => {
  it('has 21 modules; each has as many submodules as its subject needs, each with at least 2 lessons', () => {
    expect(course.modules.map((m) => m.num)).toEqual(Array.from({ length: 21 }, (_, i) => i + 1))
    for (const m of course.modules) { expect(m.subs.length, m.id).toBeGreaterThanOrEqual(6); expect(m.subs.length, m.id).toBeLessThanOrEqual(24); expect(new Set(m.subs.map((s) => s.id)).size, m.id).toBe(m.subs.length); for (const s of m.subs) expect(s.outline?.lessons.length ?? s.stages.filter((x) => x.kind === 'lesson').length, `${m.id}/${s.id}`).toBeGreaterThanOrEqual(2) }
  })
  it('published modules come without gaps, with substantial theory and an example in every lesson', () => {
    const ready = course.modules.filter((m) => m.ready).map((m) => m.num); expect(ready.length).toBeGreaterThanOrEqual(4); expect(ready).toEqual(ready.map((_, i) => i + 1))
    for (const s of course.stages.filter((x) => x.kind === 'lesson')) {
      const t = s.steps[0], words = t.sections!.map((x) => x.body).join(' ').split(/\s+/).length
      expect(words, s.id).toBeGreaterThan(230)
      expect(t.sections!.some((x) => x.title.startsWith('In practice')), s.id).toBe(true)
      expect(s.steps.find((x) => x.kind === 'check')!.questions!.length, s.id).toBeGreaterThanOrEqual(3)
    }
  })
  it('uses every lab exactly once and only known figures', () => {
    const used = course.stages.flatMap((s) => s.steps.filter((x) => x.lab).map((x) => x.lab!))
    expect(used.sort()).toEqual(Object.keys(LABS).sort())
    const figs: Fig[] = course.stages.flatMap((s) => s.steps.flatMap((x) => [...(x.fig ? [x.fig] : []), ...(x.sections ?? []).flatMap((y) => [...y.body.matchAll(/^::(\S+)\s*(.*)$/gm)].map((m) => ({ name: m[1], opts: Object.fromEntries(m[2].split('|')[0].trim().split(/\s+/).filter(Boolean).map((k) => k.split('=') as [string, string])) })))]))
    expect(figs.length).toBeGreaterThan(60)
    for (const f of figs) {
      expect(FIGS).toContain(f.name)
      if (f.opts.net) { expect(PRESETS, f.opts.net).toHaveProperty(f.opts.net); const t = PRESETS[f.opts.net](); for (const k of ['from', 'to', 'dev', 'table']) if (f.opts[k]) expect(t.devices.some((d) => d.id === f.opts[k]), `${f.opts.net}:${f.opts[k]}`).toBe(true) }
      if (f.name === 'seq') expect(SEQUENCES).toHaveProperty(f.opts.id)
      if (f.name === 'rules') expect(RULE_SETS).toHaveProperty(f.opts.id)
      if (f.name === 'load') expect(LOADS).toHaveProperty(f.opts.id)
      if (f.opts.filter) expect(filterPackets(CAPTURES[f.opts.id].packets, f.opts.filter.replace(/"/g, '')).error, f.opts.filter).toBeUndefined()
      if (f.name === 'zone') expect(ZONES).toHaveProperty(f.opts.id)
      if (f.name === 'capture') expect(CAPTURES).toHaveProperty(f.opts.id)
    }
  })
  it('exams have at least 12 own questions', () => { for (const m of course.modules.filter((x) => x.ready)) expect(m.exam!.steps[0].questions!.length, m.id).toBeGreaterThanOrEqual(12) })
})

/** Practice answers must agree with what the tools actually show. */
describe('answers derived from tools', () => {
  const run = (p: string, dev: string, ...cmds: string[]) => { const n = new Net(PRESETS[p]()); return cmds.map((c) => exec(n, dev, c).out.join('\n')) }
  it('terminal practices', () => {
    expect(run('two-subnets', 'PC1', 'ipconfig')[0]).toMatch(/Default Gateway.*192\.168\.1\.1/)
    const arp = run('two-subnets', 'PC1', 'ping 192.168.1.20', 'ping 10.0.0.10', 'arp -a')[2]
    expect(arp).toContain('192.168.1.20'); expect(arp).toContain('192.168.1.1 '); expect(arp).not.toContain('10.0.0.10')
    expect(run('internet', 'PC1', 'nslookup www.example.test')[0]).toMatch(/198\.51\.100\.53[\s\S]*198\.51\.100\.7/)
    expect(run('internet', 'PC1', 'nslookup nothing.example.test')[0]).toContain('Non-existent domain')
    expect(run('internet', 'PC1', 'ping 198.51.100.7')[0]).toContain('TTL=61')
    expect(run('internet', 'PC1', 'ping www.example.test')[0]).toContain('TTL=61')
    expect(run('internet', 'PC1', 'tracert 198.51.100.7')[0]).toMatch(/1 +192\.168\.1\.1\n +2 +203\.0\.113\.2\n +3 +203\.0\.113\.6\n +4 +198\.51\.100\.7/)
    expect(run('internet', 'PC1', 'ping 192.168.1.77')[0]).toContain('Reply from 192.168.1.10: Destination host unreachable')
    expect(run('internet', 'PC1', 'ping 172.20.0.1')[0]).toContain('Reply from 192.168.1.1: Destination net unreachable')
    expect(run('internet', 'PC1', 'arp -d', 'ping 198.51.100.7', 'arp -a')[2].match(/dynamic/g)).toHaveLength(1)
    expect(run('internet', 'PC1', 'ping 192.168.1.99', 'arp -a')[1]).not.toContain('192.168.1.99')
    expect(run('internet', 'NS', 'traceroute 192.168.1.10')[0]).toContain('Trace complete')
    const rt = run('internet', 'R1', 'show ip route')[0]
    expect(rt.match(/^C /gm)).toHaveLength(2); expect(rt).toMatch(/198\.51\.100\.0\/24.*via 203\.0\.113\.2/)
    expect(run('services', 'SRV', 'ss')[0].split('\n')).toHaveLength(5)
    expect(run('services', 'PC1', 'curl http://intranet.netlab.test')[0]).toContain('200 OK')
    expect(run('services', 'SRV', 'ip addr')[0]).toContain('10.50.0.2/24')
  })
  it('terminal practices, modules 5 and up', () => {
    const big = run('internet', 'PC1', 'ping -f -l 1472 198.51.100.7', 'ping -f -l 1473 198.51.100.7', 'ping -l 3000 198.51.100.7')
    expect(big[0]).toContain('bytes=1472'); expect(big[1]).toContain('DF set'); expect(big[2]).toContain('Reply from 198.51.100.7')
  })
  it('flow practices', () => {
    const lan = new Net(PRESETS.lan()); lan.ping('A', '192.168.1.20'); expect(lan.mac.get('SW1')!.size).toBe(2)
    const again = lan.ping('A', '192.168.1.20'); expect(again.trace.some((s) => s.kind === 'hop' && ['C', 'D'].includes(s.to!))).toBe(false)
    expect(lan.ping('C', '192.168.1.10').trace.find((s) => s.kind === 'flood')!.text).toContain('broadcast')
    const hub = new Net(PRESETS.hub()); expect(hub.ping('A', '192.168.1.20').trace.find((s) => s.kind === 'flood')!.text).toContain('(3)')
    const two = hub.ping('A', '192.168.1.20'); expect(two.trace.filter((s) => s.kind === 'hop' && s.to === 'C')).toHaveLength(2)
    const inet = () => new Net(PRESETS.internet())
    expect(inet().ping('PC1', '198.51.100.7', 2).from).toBe('203.0.113.2')
    expect(inet().ping('PC1', '198.51.100.7', 1).from).toBe('192.168.1.1')
    expect(inet().ping('PC1', '198.51.100.7', 3).ok).toBe(false)
    expect(inet().ping('PC1', '198.51.100.7', 4).ok).toBe(true)
    const web = inet().tcp('PC1', '198.51.100.7'); expect(web.ok).toBe(true); expect(web.trace.find((s) => s.kind === 'hop')!.frame!.arp!.tip).toBe('192.168.1.1')
  })
  it('subnet and capture practices', () => {
    expect(subnetInfo(parseIp('172.16.45.200')!, 20)).toMatchObject({ network: '172.16.32.0', broadcast: '172.16.47.255' })
    expect(subnetInfo(parseIp('192.168.50.77')!, 27)).toMatchObject({ network: '192.168.50.64', broadcast: '192.168.50.95' })
    const f = (c: string, e: string) => filterPackets(CAPTURES[c].packets, e).packets
    expect(f('web', 'tcp.flags.syn == 1')).toHaveLength(2)
    expect(f('lan', 'arp')).toHaveLength(4)
    expect(f('trouble', 'tcp.port == 8080')).toHaveLength(3)
    expect(f('trouble', 'tcp.flags.reset == 1')).toHaveLength(1)
    expect(f('ipv6', 'icmpv6.type == 134').map((p) => p.src)).toEqual(['fe80::1', 'fe80::bad'])
    expect(f('ipv6', 'icmpv6.type == 135')).toHaveLength(3)
    expect(f('slow', 'tcp.analysis.retransmission').map((p) => p.no)).toEqual([14])
    expect(f('slow', 'tcp.analysis.duplicate_ack')).toHaveLength(3)
    expect(f('attack', 'tcp.flags.syn == 1 and tcp.flags.ack == 1').map((p) => p.tags['tcp.srcport'])).toEqual(['22', '80', '445'])
    expect(filterPackets(CAPTURES.web.packets, 'nonsense').error).toBeTruthy()
    const t = (no: number) => +CAPTURES.web.packets[no - 1].time * 1000
    expect(Math.round(t(6) - t(5))).toBe(24); expect(Math.round(t(4) - t(3))).toBe(18)
  })
})

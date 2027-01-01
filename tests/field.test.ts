import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { loadCourse } from '../content/load.ts'
import { FIELD_CAPTURES, fieldPcap } from '../shared/field-captures.ts'
import { REAL_TOOLS } from '../shared/realtools.ts'

const course = loadCourse(join(import.meta.dirname, '../content')), labs = [...course.fields.values()]
const hasTshark = spawnSync('tshark', ['-v']).status === 0, dir = mkdtempSync(join(tmpdir(), 'netlab-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

/**
 * What tshark itself reads from the file, for every typed answer of a Wireshark lab, in the order of the questions.
 * The expected answer in content/field must equal this value, so a changed capture cannot leave a wrong answer behind.
 */
type Read = [filter: string, field: string, pick?: (lines: string[]) => string | number]
const count = (l: string[]) => l.length, uniq = (l: string[]) => [...new Set(l)].join(' ')
const TYPED: Record<string, Read[]> = {
  overlay: [['frame.number == 7', 'vxlan.vni'], ['vxlan', 'udp.dstport', (l) => uniq(l.map((x) => x.split(',')[0]))], ['frame.number == 7', 'frame.len,ip.len', (l) => { const [frame, , inner] = l[0].split(','); return +frame - (+inner + 14) }]],
  'known-sizes': [['udp.length == 20', 'frame.len', (l) => l[0]], ['tcp.len > 0 and frame.number > 12', 'frame.number', count]],
  'two-logins': [['telnet and ip.src == 10.20.99.10', 'telnet.data', (l) => l.join('').split('\\r\\n')[1]], ['ssh.protocol', 'ssh.protocol', (l) => l[0]]],
  'three-transfers': [['tcp.port == 8081 and tcp.analysis.retransmission', 'frame.number', count], ['tcp.port == 8082 and tcp.analysis.zero_window', 'frame.number', count], ['tcp.port == 8083', 'tcp.time_delta', (l) => Math.max(...l.map(Number)).toFixed(1)]],
  'probe-run': [['http.response and !(frame contains "in stock")', 'frame.number', count], ['http.response', 'http.time', (l) => (+l[4]).toFixed(1)]],
  'two-days': [['dns.flags.response == 0 and dns.qry.name == "plan.clinic.test" and frame.number > 32', 'frame.time_relative', (l) => Math.round(+l[1] - +l[0])], ['dns.flags.response == 0 and dns.id == 0x0c', 'ip.dst', (l) => l[0]]],
  'four-tickets': [['tcp.flags.reset == 1', 'tcp.srcport', uniq], ['dns.flags.rcode == 3', 'frame.number', count]],
  'two-servers': [['dhcp.option.dhcp == 2 and ip.src != 192.168.1.1', 'ip.src', uniq], ['dhcp.option.dhcp == 5', 'dhcp.option.domain_name_server', (l) => l[0]]],
  'hole-punch': [['stun.type == 0x0101 and ip.dst == 203.0.113.9 and ip.src == 192.0.2.10', 'stun.att.port'], ['stun.type == 0x0101 and ip.dst == 203.0.113.50', 'stun.att.port'], ['ip.src == 203.0.113.50 and ip.dst == 198.51.100.4', 'udp.srcport']],
  'lease-trouble': [['dhcp.option.dhcp == 3 and dhcp.id == 0xf66df31d', 'dhcp.option.requested_ip_address'], ['arp.opcode == 2', 'eth.src'], ['dhcp.option.dhcp == 5', 'dhcp.ip.your', (l) => l.at(-1)!]],
  'dns-mix': [['dns.resp.type == 5', 'dns.cname'], ['dns.time > 1', 'dns.time', (l) => (+l[0]).toFixed(2)]],
  'aaa': [['radius.code == 2', 'radius.Tunnel_Private_Group_Id'], ['radius.Acct_Session_Time', 'radius.Acct_Session_Time'], ['ip.src == 192.168.1.3', 'frame.number', count]],
  'tickets': [['kerberos.error_code == 24', 'kerberos.error_code'], ['kerberos.error_code == 7', 'frame.number']],
  'dns-long': [['dns.flags.truncated == 1', 'frame.number', count], ['dns.length', 'dns.length', (l) => l.at(-1)!], ['ip.dst == 192.168.1.6 and tcp.flags.syn == 1', 'frame.number', count]],
  'igmp-joins': [['frame.number == 6', 'ip.src'], ['frame.number == 5', 'igmp.saddr'], ['frame.number == 3', 'eth.dst']],
  'ethernet-mix': [['lldp', 'lldp.port.id'], ['frame.number == 4', 'eth.dst']],
  'two-claims': [['arp.src.proto_ipv4 == 0.0.0.0', 'frame.number', (l) => l.length], ['frame.number == 10', 'eth.src'], ['frame.number == 16', 'ip.ttl']],
  fragments: [['ip.flags.mf == 1 or ip.frag_offset > 0', 'ip.src', (l) => l.filter((x) => x === l[0]).length], ['ip.frag_offset > 0', 'ip.frag_offset', (l) => +l[0] * 8], ['ip.ttl < 60', 'ip.ttl', (l) => 64 - +l[0]], ['ip.dsfield.dscp > 0', 'ip.dsfield.dscp', uniq]],
  'ipv6-join': [['frame.number == 1', 'ipv6.src'], ['icmpv6.type == 134', 'icmpv6.opt.prefix', (l) => `${l[0]}/64`], ['icmpv6.type >= 133 and icmpv6.type <= 136', 'ipv6.hlim', uniq], ['icmpv6.type == 134', 'icmpv6.opt.mtu']],
  dhcpv6: [['dhcpv6.msgtype == 7', 'dhcpv6.iaaddr.ip'], ['dhcpv6.msgtype == 7', 'dhcpv6.dns_server'], ['dhcpv6.msgtype == 1', 'ipv6.dst']],
  'poll-and-log': [['snmp.value.counter', 'snmp.value.counter', (l) => ((+l[1] - +l[0]) * 8) / 60 / 1e6], ['syslog contains "LINK-3"', 'syslog.msg', (l) => uniq(l.map((x) => x.match(/Gi[\d/]+\d/)![0]))], ['syslog contains "CONFIG_I"', 'syslog.msg', (l) => l[0].match(/by (\w+) on/)![1]]],
  'inside-outside': [['tcp.flags.syn == 1 and tcp.flags.ack == 0 and ip.src == 203.0.113.0/24', 'ip.src', uniq], ['tcp.flags.syn == 1 and tcp.flags.ack == 0 and ip.src == 203.0.113.5', 'tcp.srcport', (l) => l.find((x) => +x > 60000)!]],
  'hub-or-switch': [['frame.time_relative >= 60 and eth.addr != 02:00:5e:00:00:0d and eth.dst != ff:ff:ff:ff:ff:ff', 'frame.number', (l) => l[0]]],
  scan: [['frame.number == 1', 'arp.src.proto_ipv4'], ['arp.opcode == 2 and arp.src.proto_ipv4 == 192.168.1.1', 'eth.src', (l) => l.at(-1)!]],
  mail: [['smtp.req.command == "RCPT" and frame.number == 18', 'smtp.req.parameter', (l) => l[0].match(/<(.+)>/)![1]], ['smtp.response.code >= 500', 'smtp.response.code']],
  'first-look': [['dns.a', 'dns.a'], ['arp', 'frame.number', count], ['tcp.flags.syn == 1 and tcp.flags.ack == 0', 'tcp.dstport']],
  'five-stacks': [['arp', 'eth.type', uniq], ['dns.flags.response == 0', 'ip.proto', (l) => l[0]], ['frame.number == 10', 'frame.len,tcp.len', (l) => +l[0].split(',')[0] - +l[0].split(',')[1]]],
  'two-networks': [['icmp.type == 11', 'ip.src', (l) => l[0].split(',')[0]]],
  'ospf-hello': [['ospf.msg == 1 and ospf.hello.hello_interval == 5', 'ip.src', uniq], ['ip.src == 10.0.0.2', 'ospf.hello.hello_interval', uniq], ['ospf.msg == 1', 'ip.dst', uniq]],
  'wrong-mask': [['arp.dst.proto_ipv4 == 192.168.50.140', 'arp.src.proto_ipv4', uniq], ['ip.dst == 192.168.50.127', 'ip.dst', uniq]],
  'two-ways': [['ip.src == 10.1.0.10', 'eth.src', uniq], ['ip.dst == 10.1.0.10', 'eth.dst', uniq], ['tcp.srcport == 51600 and tcp.flags.syn == 1', 'frame.number', count]],
  'lacp-talk': [['lacp.actor.state.defaulted == 1', 'frame.number', (l) => l.length], ['eth.src == 02:00:5e:00:0b:11', 'lacp.actor.port', uniq], ['lacp.actor.state.distributing == 1', 'frame.number', (l) => l[0]]],
  'root-change': [['stp', 'stp.root.prio', (l) => +l.at(-1)!], ['stp.root.prio == 4096 or stp.root.prio == 0', 'frame.number', (l) => l[0]], ['stp', 'stp.hello', uniq]],
  'three-answers': [['tcp.flags.reset == 1', 'tcp.srcport', uniq], ['ip.dst == 203.0.113.9 and tcp.flags.syn == 1', 'frame.number', count], ['tcp.flags.syn == 1 and tcp.flags.ack == 0', 'tcp.options.mss_val', uniq]],
  'tcp-stories': [['tcp.analysis.duplicate_ack', 'tcp.ack', uniq], ['tcp.analysis.window_update', 'frame.number', uniq], ['tcp.flags.reset == 1', 'tcp.srcport', uniq], ['tcp.stream == 3 and tcp.analysis.retransmission', 'frame.number', count]],
  'stuck-upload': [['tcp.analysis.retransmission', 'frame.number', count]],
  'leaking-trunk': [['arp.opcode == 1 and arp.src.proto_ipv4 == 10.8.99.2', 'vlan.id', (l) => l[0]], ['not vlan', 'frame.number', count]],
  trunk: [['ip.src == 10.0.10.15', 'vlan.id', (l) => l[0]], ['frame.number == 15', 'vlan.id', (l) => l[0].split(',')[1]]],
  join: [['wlan_rsna_eapol.keydes.msgnr == 1 and wlan.da == 02:00:5e:00:17:b2', 'frame.number', count], ['wlan.fc.type_subtype == 12', 'wlan.fixed.reason_code', (l) => parseInt(l[0], 16)], ['dns.a', 'dns.a']],
  walk: [['wlan.fc.type_subtype == 4', 'wlan_radio.channel', (l) => new Set(l).size], ['wlan.fc.type == 2 and wlan.bssid == 02:00:5e:00:17:11', 'wlan_radio.signal_dbm', (l) => l.at(-1)!], ['wlan.fc.retry == 1', 'frame.number', count]],
  eap: [['tls.alert_message.desc', 'tls.alert_message.desc'], ['frame.number == 8', 'x509sat.uTF8String', (l) => l[0].split(',')[1]], ['x509sat.uTF8String contains "laptop-09"', 'frame.number']],
  wifi: [['wlan.fc.type_subtype == 8', 'wlan.ssid,wlan.ds.current_channel', (l) => uniq(l.filter((x) => x.startsWith('<MISSING>')).map((x) => x.split(',')[1]))], ['wlan.fc.type_subtype == 12', 'frame.number', count]],
}
const KEY = ['-o', 'wlan.enable_decryption:TRUE', '-o', 'uat:80211_keys:"wpa-pwd","Green-Lamp-58:STUDIO"'] // the key that step 5 of the lab asks for
const tshark = (cap: string, ...args: string[]) => { const f = join(dir, `${cap}.pcap`); writeFileSync(f, fieldPcap(cap)); return execFileSync('tshark', ['-r', f, ...(cap === 'join' ? KEY : []), ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean) }

describe('labs with real tools', () => {
  it('every module has a Wireshark lab with a ready capture and two labs with other tools', () => {
    for (const m of course.modules) {
      const own = labs.filter((f) => f.module === m.id), caps = own.filter((f) => f.capture)
      expect(own.length, m.id).toBeGreaterThanOrEqual(3); expect(caps.length, m.id).toBeGreaterThanOrEqual(1); for (const c of caps) expect(c.tools, c.id).toContain('wireshark')
      expect(own.filter((f) => f.tools.some((t) => t !== 'wireshark')).length, m.id).toBeGreaterThanOrEqual(2)
    }
    expect(labs.map((f) => f.capture).filter(Boolean).sort()).toEqual(Object.keys(FIELD_CAPTURES).sort())
    for (const f of labs) for (const t of f.tools) expect(REAL_TOOLS[t], `${f.id}: ${t}`).toBeDefined()
    expect(new Set(labs.flatMap((f) => f.tools)).size).toBeGreaterThanOrEqual(8)
  })
  it('every lab has several numbered steps, an everyday example and at least three questions', () => {
    for (const f of labs) { expect(f.how.match(/^\d+\. /gm)?.length ?? 0, f.id).toBeGreaterThanOrEqual(4); expect(f.step.questions!.length, f.id).toBeGreaterThanOrEqual(3); expect(f.plain.example.length, f.id).toBeGreaterThan(24); expect(f.minutes, f.id).toBeGreaterThan(4) }
  })
  it('every typed capture question has a reading to compare with', () => {
    for (const f of labs.filter((x) => x.capture)) expect(TYPED[f.capture!]?.length, f.capture).toBe(f.step.questions!.filter((q) => q.type === 'input').length)
  })
  it.skipIf(!hasTshark)('Wireshark reads every capture without a malformed packet', { timeout: 90_000 }, () => {
    for (const c of Object.keys(FIELD_CAPTURES)) { expect(tshark(c, '-Y', '_ws.malformed'), c).toEqual([]); expect(tshark(c).length, c).toBeGreaterThan(5) }
  })
  it.skipIf(!hasTshark)('the typed answers are what Wireshark shows', { timeout: 120_000 }, () => {
    const bad: string[] = []
    for (const f of labs.filter((x) => x.capture)) f.step.questions!.filter((q) => q.type === 'input').forEach((q, i) => {
      const [filter, field, pick = (l: string[]) => l[0]] = TYPED[f.capture!][i]
      let got: string
      try { got = String(pick(tshark(f.capture!, '-Y', filter, '-T', 'fields', '-E', 'separator=,', ...field.split(',').flatMap((x) => ['-e', x])))) } catch (e) { got = `error ${(e as Error).message.slice(0, 80)}` }
      if (q.type === 'input' && !q.accept.includes(got)) bad.push(`${f.capture} #${i + 1}: Wireshark ${got}, lesson ${q.accept[0]}`)
    })
    expect(bad).toEqual([])
  })
})

describe('plain words', () => {
  it('stand under every theory section, with an everyday example', () => {
    const seen = new Set<string>(); let n = 0
    for (const s of course.stages.filter((x) => x.kind === 'lesson')) for (const sec of s.steps[0].sections!.filter((x) => !x.title.startsWith('In practice'))) {
      expect(sec.plain, `${s.id}: ${sec.title}`).toBeDefined(); expect(sec.plain!.simple.length, `${s.id}: ${sec.title}`).toBeGreaterThan(24); expect(sec.plain!.example.length, `${s.id}: ${sec.title}`).toBeGreaterThan(24)
      expect(seen.has(sec.plain!.example), `repeated: ${sec.plain!.example}`).toBe(false); seen.add(sec.plain!.example); n++
    }
    expect(n).toBe(1904)
  })
})

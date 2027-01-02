/** Simulated command line. Every answer is computed from the current simulated network, never canned. */
import { broadcastOf, fmtIp, maskOf, parseIp } from '../ip.ts'
import { isHost, isRouter } from './build.ts'
import { iperf, phyOf } from './phy.ts'
import { ospfNeighbors } from './control.ts'
import type { Net } from './engine.ts'
import { parse6, short6 } from '../ip6.ts'
import { isV6 } from './six.ts'
import type { Device, OpResult } from './types.ts'

export interface TermResult { out: string[]; op?: OpResult; clear?: boolean }
const col = (s: string | number, n: number) => String(s).padEnd(n)
const WIN = ['ping', 'tracert', 'ipconfig', 'nslookup', 'arp', 'netstat', 'curl', 'iperf3', 'hostname', 'help', 'cls']
const LIN = ['ping', 'traceroute', 'ip', 'ifconfig', 'dhclient', 'nslookup', 'arp', 'ss', 'netstat', 'curl', 'iperf3', 'ethtool', 'hostname', 'help', 'clear']
const IOS = ['ping', 'traceroute', 'show ip route', 'show ip interface brief', 'show ip ospf neighbor', 'show vrrp', 'show ip nat translations', 'show arp', 'help', 'clear']
const SW = ['show mac address-table', 'show vlan brief', 'show interfaces status', 'show interfaces counters', 'show interfaces fa0/1', 'show interfaces trunk', 'show spanning-tree', 'help', 'clear']

export const promptOf = (d: Device) => (!isHost(d) ? `${d.name}#` : d.os === 'windows' ? 'C:\\>' : `student@${d.name.toLowerCase()}:~$`)
export const commandsOf = (d: Device) => (d.type === 'switch' || d.type === 'ap' ? SW : isRouter(d) ? IOS : d.os === 'windows' ? WIN : LIN)

const V6WIN = ['netsh interface ipv6 show neighbors'], V6LIN = ['ip -6 addr', 'ip -6 route', 'ip -6 neigh'], V6IOS = ['show ipv6 route', 'show ipv6 interface brief', 'show ipv6 neighbors']
const v6Commands = (net: Net, d: Device) => (!net.six.active || d.type === 'switch' || d.type === 'ap' ? [] : isRouter(d) ? V6IOS : d.os === 'windows' ? V6WIN : V6LIN)
const zone = (net: Net, d: Device) => d.ifaces.flatMap((i) => net.six.addrs(d, i).map((a) => ({ i, a, ip: short6(a.ip), ll: (a.ip[0] & 0xffc0) === 0xfe80 })))
const neighbours = (net: Net, d: Device) => [...net.six.neigh.get(d.id) ?? []]

/** Writes a command out in full, as a network device understands it: “sh ip ro” is “show ip route”. */
export function fullCommand(net: Net, d: Device, line: string): string {
  const w = line.trim().toLowerCase().split(/\s+/)
  if (isHost(d) || (w[0] !== 'show' && w[0] !== 'sh')) return line.trim()
  const rest = w.slice(1), typed = rest.join(' '), all = [...commandsOf(d), ...v6Commands(net, d)].filter((k) => k.startsWith('show ') && !k.endsWith('fa0/1')).map((k) => k.slice(5))
  if (all.includes(typed)) return `show ${typed}`
  const hits = all.filter((k) => { const c = k.split(' '); return rest.length > 0 && rest.length <= c.length && rest.every((x, i) => c[i].startsWith(x)) })
  if (hits.length === 1) return `show ${hits[0]}`
  if (hits.length && d.type === 'switch' && rest.length === 1 && hits.every((h) => h.startsWith('interfaces'))) return 'show interfaces status'
  return hits.length ? (new Set(hits.map((h) => h.split(' ')[rest.length - 1])).size > 1 ? `% Ambiguous command: "${w.join(' ')}"` : '% Incomplete command.') : `show ${typed}`
}
/** True if the command line was not understood at all, so nothing was observed. */
export const refused = (r: TermResult) => /is not recognized as|command not found|^% (Invalid|Ambiguous|Incomplete)|^Usage:|^Supported:/.test(r.out[0] ?? '')

export function exec(net: Net, devId: string, line: string): TermResult {
  const d = net.device(devId)!, argv = line.trim().split(/\s+/), cmd = argv[0]?.toLowerCase() ?? '', a = argv.slice(1), win = d.os === 'windows'
  if (!cmd) return { out: [] }
  const known = [...commandsOf(d), ...v6Commands(net, d)]
  const unknown = { out: [win ? `'${argv[0]}' is not recognized as an internal or external command.` : isHost(d) ? `${argv[0]}: command not found` : '% Invalid input detected.', 'Type "help" to list the commands this simulator supports.'] }
  if (cmd === 'clear' || cmd === 'cls') return { out: [], clear: true }
  if (cmd === 'help' || cmd === '?') return { out: ['Commands supported by this simulator:', ...known.map((k) => `  ${k}`)] }
  if (cmd === 'show' || (cmd === 'sh' && !isHost(d))) {
    const full = fullCommand(net, d, line)
    return full.startsWith('%') ? { out: [full] } : show(net, d, full.replace(/^show /, '')) ?? unknown
  }
  if (!known.some((k) => k.split(' ')[0] === cmd)) return unknown
  switch (cmd) {
    case 'netsh': return /^interface\s+ipv6\s+show\s+nei/i.test(a.join(' ')) ? { out: ['Internet Address                              Physical Address   Type', ...neighbours(net, d).map(([i, m]) => `${col(i, 46)}${col(m.toLowerCase().replaceAll(':', '-'), 19)}Reachable`)] } : { out: ['Supported: netsh interface ipv6 show neighbors'] }
    case 'hostname': return { out: [d.name] }
    case 'ping': return ping(net, d, a)
    case 'tracert': case 'traceroute': return trace(net, d, a)
    case 'ipconfig': return ipconfig(net, d, a)
    case 'ifconfig': return { out: ifconfig(net, d) }
    case 'ip': return ip(net, d, a) ?? { out: ['Usage: ip { addr | link | route | neigh }'] }
    case 'dhclient': { if (!d.dhcp) return { out: ['This interface uses a static configuration.'] }; const r = net.dhcp(d.id); return { out: [r.ok ? `bound to ${r.answer}` : 'No DHCPOFFERS received.'], op: r } }
    case 'arp': {
      if (a[0] === '-d') { net.arp.get(d.id)!.clear(); return { out: ['ARP cache cleared.'] } }
      const e = [...net.arp.get(d.id)!]
      if (!e.length) return { out: ['No ARP entries found.'] }
      return { out: win ? ['  Internet Address      Physical Address      Type', ...e.map(([i, m]) => `  ${col(i, 22)}${col(m.toLowerCase().replaceAll(':', '-'), 22)}dynamic`)] : ['Address            HWtype  HWaddress           Iface', ...e.map(([i, m]) => `${col(i, 19)}ether   ${col(m.toLowerCase(), 20)}${d.ifaces[0].id}`)] }
    }
    case 'nslookup': {
      if (!a[0]) return { out: ['Usage: nslookup name [server]'] }
      const srv = a[1] ?? net.dnsOf(d)
      const r = net.resolve(d.id, a[0], a[1])
      const head = [`Server:   ${srv ?? 'none configured'}`, `Address:  ${srv ?? '-'}`, '']
      if (r.ok) return { out: [...head, `Name:     ${a[0]}`, `Address:  ${r.answer}`], op: r }
      return { out: [...head, r.code === 'nxdomain' ? `*** ${srv} can't find ${a[0]}: Non-existent domain` : r.code === 'no-dns' ? '*** No DNS server is configured on this device.' : `*** Request to ${srv} timed out.`], op: r }
    }
    case 'curl': {
      if (!a[0]) return { out: ['Usage: curl http://name-or-address[:port]'] }
      const b = /^(?:http:\/\/)?\[([^\]]+)\](?::(\d+))?/.exec(a[0]), m = b && isV6(b[1]) ? [b[0], short6(parse6(b[1])!), b[2]] : /^(?:http:\/\/)?([^/:]+)(?::(\d+))?/.exec(a[0])
      if (!m) return { out: ['curl: (3) malformed URL'] }
      const r = net.tcp(d.id, m[1], m[2] ? +m[2] : 80)
      return { out: [r.ok ? (r.answer ? r.answer.replace(/^200 OK /, 'HTTP/1.1 200 OK\n\n') : r.reason) : r.code.startsWith('dns') ? `curl: (6) Could not resolve host: ${m[1]}` : r.code === 'refused' ? `curl: (7) Failed to connect to ${m[1]}: Connection refused` : `curl: (28) Failed to connect to ${m[1]}: Connection timed out`].flatMap((x) => x.split('\n')), op: r }
    }
    case 'ethtool': {
      const i = d.ifaces.find((x) => x.id === a[0]), e = i && phyOf(net, d, i)
      if (!i) return { out: [`Usage: ethtool ${d.ifaces[0].id}`] }
      return { out: [`Settings for ${i.id}:`, `  Speed: ${e ? `${e.speed}Mb/s` : 'Unknown!'}`, `  Duplex: ${e ? (e.duplex === 'full' ? 'Full' : 'Half') : 'Unknown!'}`, `  Auto-negotiation: ${i.phy ? 'off' : 'on'}`, `  Link detected: ${e ? 'yes' : 'no'}`, ...(e ? [`  rx_crc_errors: ${e.crc}`, `  rx_runts: ${e.runts}`, `  tx_collisions: ${e.collisions}`, `  tx_late_collisions: ${e.late}`] : [])] }
    }
    case 'iperf3': {
      const ip = a[0] === '-c' && a[1] && parseIp(a[1]) !== null ? a[1] : null
      if (!ip) return { out: ['Usage: iperf3 -c address', 'Every host in this simulator answers on port 5201.'] }
      const r = iperf(net, d.id, ip); if (!r.ok) return { out: ['iperf3: error - unable to connect to server', r.reason] }
      const n = (x: number) => (x >= 100 ? x.toFixed(0) : x.toFixed(1)), row = (t: string, mbit: number, retr: number | string, end = '') => `${col(t, 18)}${col(`${n(mbit * (end ? 1.25e6 : 1.25e5) / 1048576)} MBytes`, 14)}${col(`${n(mbit)} Mbits/sec`, 18)}${retr}${end}`
      return { out: [`Connecting to host ${ip}, port 5201`, col('Interval', 18) + col('Transfer', 14) + col('Bitrate', 18) + 'Retr', row('0.00-1.00 sec', r.mbit, Math.ceil(r.retr / 10)), row('1.00-2.00 sec', r.mbit, Math.floor(r.retr / 10)), '...', row('0.00-10.00 sec', r.mbit, r.retr, '   sender')] }
    }
    case 'netstat': case 'ss': {
      const l = net.listening(d)
      return { out: [col('Proto', 8) + col('Local address', 24) + 'State', ...(l.length ? l.map((x) => col(x.proto, 8) + col(`0.0.0.0:${x.port}`, 24) + (x.proto === 'tcp' ? 'LISTEN' : 'UNCONN') + `   (${x.name})`) : ['(no listening services)'])] }
    }
  }
  return unknown
}

function target(net: Net, d: Device, t: string): { ip?: string; err?: string } {
  if (parseIp(t) !== null) return { ip: fmtIp(parseIp(t)!) }
  if (isV6(t)) { const [x, z] = t.split('%'); return { ip: short6(parse6(x)!) + (z ? `%${z}` : '') } }
  if (t === 'localhost') return { ip: '127.0.0.1' }
  const r = net.resolve(d.id, t)
  return r.ok ? { ip: r.answer } : { err: d.os === 'windows' ? `Ping request could not find host ${t}. Please check the name and try again.` : `${t}: Name or service not known` }
}
function ping(net: Net, d: Device, a: string[]): TermResult {
  let count = d.os === 'windows' ? 4 : 3, ttl: number | undefined, host = '', size: number | undefined, df = false, endless = false
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '-l' || a[i] === '-s') size = (a.some(isV6) ? 48 : 28) + Math.max(0, Math.min(9188, +a[++i] || 0))
    else if (a[i] === '-6' || a[i] === '-4') continue
    else if (a[i] === '-f') df = true
    else if (a[i] === '-M') { df = a[++i] === 'do' }
    else if (a[i] === '-n' || a[i] === '-c') count = Math.max(1, Math.min(10, +a[++i] || 1))
    else if (a[i] === '-t' && d.os === 'windows') { endless = true; count = 10 }
    else if (a[i] === '-i' && isHost(d) && d.os !== 'windows') i++ // on Linux this is the pause between two pings
    else if (a[i] === '-i' || a[i] === '-t') ttl = Math.max(1, Math.min(255, +a[++i] || 1))
    else host = a[i]
  }
  if (!host) return { out: ['Usage: ping address'] }
  const t = target(net, d, host)
  if (!t.ip) return { out: [t.err!] }
  const six = t.ip.includes(':'), head = six ? 48 : 28
  const win = d.os === 'windows', out = [win ? `Pinging ${host === t.ip ? t.ip : `${host} [${t.ip}]`} with ${size ? size - head : 32} bytes of data:` : `PING ${host} (${t.ip}) ${size ? `${size - head}(${size})` : '56(84)'} bytes of data.`]
  const cast = six ? false : d.ifaces.some((i) => { const x = net.addr(d, i); return x && x.prefix < 31 && broadcastOf(parseIp(x.ip)!, x.prefix) === parseIp(t.ip) }) || t.ip === '255.255.255.255'
  if (cast) return { out: win ? [...out, ...Array<string>(count).fill('Request timed out.'), '', `${t.ip} is the broadcast address of a subnet, not a device. Most systems do not answer a ping to it.`] : ['ping: Do you want to ping broadcast? Then -b. If not, check your local firewall rules'] }
  let ok = 0, heard = 0, first: OpResult | undefined
  for (let i = 0; i < count; i++) {
    const r = net.ping(d.id, t.ip, ttl, size, df)
    first ??= r
    if (r.ok) ok++
    if (r.ok || (r.code !== 'frag' && r.from)) heard++ // Windows counts every reply, also “unreachable”
    if (r.ok && (r.answers?.length ?? 0) > 1) { out.push(...r.answers!.map((x, k) => win ? `Reply from ${x}: time<1ms` : `64 bytes from ${x}: icmp_seq=${i + 1} ttl=64${k ? ' (DUP!)' : ''}`)); continue }
    out.push(r.ok ? (win ? six ? `Reply from ${r.from}: time<1ms` : `Reply from ${r.from}: bytes=${size ? size - head : 32} TTL=${r.ttl}` : `${size ? size - head + 8 : 64} bytes from ${r.from}: icmp_seq=${i + 1} ttl=${r.ttl}`)
      : r.code === 'frag' && six ? (win ? 'Packet too big.' : `From ${r.from ?? 'local'} icmp_seq=${i + 1} Packet too big`)
      : r.code === 'frag' ? (win ? 'Packet needs to be fragmented but DF set.' : `From ${r.from ?? 'local'} icmp_seq=${i + 1} Frag needed and DF set`)
      : r.code === 'ttl' ? (win ? `Reply from ${r.from}: TTL expired in transit.` : `From ${r.from} icmp_seq=${i + 1} Time to live exceeded`)
        : r.code === 'arp-timeout' || r.code.startsWith('unreach') ? (win ? `Reply from ${r.from}: Destination ${r.code === 'unreach-net' ? 'net' : 'host'} unreachable.` : `From ${r.from} icmp_seq=${i + 1} Destination ${r.code === 'unreach-net' ? 'Net' : 'Host'} Unreachable`)
          : r.code === 'timeout' ? (win ? 'Request timed out.' : `(no answer for icmp_seq=${i + 1})`)
            : win ? 'PING: transmit failed. General failure.' : 'ping: connect: Network is unreachable')
    if (!win && ['no-ip', 'no-route', 'link-down'].includes(r.code)) return { out, op: first }
  }
  const lost = count - (win ? heard : ok)
  if (endless) out.push('^C  (stopped here after 10; a real one runs until you press Ctrl+C)')
  out.push('', win ? `    Packets: Sent = ${count}, Received = ${heard}, Lost = ${lost} (${Math.round((lost / count) * 100)}% loss)` : `${count} packets transmitted, ${ok} received, ${Math.round((lost / count) * 100)}% packet loss`)
  return { out, op: first }
}
function trace(net: Net, d: Device, a: string[]): TermResult {
  const host = a.filter((x) => !x.startsWith('-')).at(-1)
  if (!host) return { out: ['Usage: traceroute address'] }
  const t = target(net, d, host)
  if (!t.ip) return { out: [t.err!] }
  const r = net.traceroute(d.id, t.ip)
  return { out: [`Tracing route to ${t.ip} (maximum 15 hops)`, ...r.hops.map((h, i) => `  ${col(i + 1, 4)}${h ?? '*        Request timed out.'}`), '', r.reason] }
}
function ipconfig(net: Net, d: Device, a: string[]): TermResult {
  const f = a[0]?.toLowerCase()
  if (f === '/release') { if (!d.dhcp) return { out: ['The operation failed: the adapter is not enabled for DHCP.'] }; net.leases.delete(d.id); return { out: ['The DHCP lease has been released.'] } }
  if (f === '/renew') { if (!d.dhcp) return { out: ['The operation failed: the adapter is not enabled for DHCP.'] }; const r = net.dhcp(d.id); return { out: r.ok ? ['Lease renewed.', ...ipconfig(net, d, []).out] : ['An error occurred while renewing interface Ethernet0:', 'unable to contact your DHCP server. Request has timed out.'], op: r } }
  if (f && f !== '/all') return { out: ['Supported: ipconfig, ipconfig /all, ipconfig /release, ipconfig /renew'] }
  const i = d.ifaces[0], s = net.linkState(d, i), ad = net.addr(d, i), all = f === '/all'
  const row = (k: string, v: string) => `   ${k.padEnd(32, ' .')} : ${v}`
  const out = [`${i.radio ? 'Wireless LAN' : 'Ethernet'} adapter ${i.radio ? 'Wi-Fi' : 'Ethernet0'}:`, '']
  if (!s.up) out.push(row('Media State', 'Media disconnected'))
  if (all) out.push(row('Physical Address', i.mac.replaceAll(':', '-')), row('DHCP Enabled', d.dhcp ? 'Yes' : 'No'))
  if (ad) out.push(row('IPv4 Address', ad.ip), row('Subnet Mask', fmtIp(maskOf(ad.prefix))))
  else if (d.dhcp && s.up) { const apipa = `169.254.${parseInt(i.mac.slice(12, 14), 16)}.${parseInt(i.mac.slice(15, 17), 16) + 9}`; out.push(row('Autoconfiguration IPv4 Address', apipa), row('Subnet Mask', '255.255.0.0')) }
  for (const x of zone(net, d)) out.push(row(x.ll ? 'Link-local IPv6 Address' : 'IPv6 Address', x.ip + (x.ll ? '%1' : '')))
  const g6 = net.six.active ? net.six.gateway(d) : undefined
  out.push(row('Default Gateway', [g6, net.gatewayOf(d)].filter(Boolean).join(', ')))
  if (all) { const l = net.leases.get(d.id); if (l?.server) out.push(row('DHCP Server', l.server)); out.push(row('DNS Servers', net.dnsOf(d) ?? '')) }
  return { out }
}
function ifconfig(net: Net, d: Device): string[] {
  return d.ifaces.flatMap((i) => { const a = net.addr(d, i), up = net.linkState(d, i).up; return [`${i.id}: flags=<${i.up ? 'UP,' : ''}BROADCAST${up ? ',RUNNING' : ''},MULTICAST>  mtu 1500`, ...(a ? [`        inet ${a.ip}  netmask ${fmtIp(maskOf(a.prefix))}`] : []), `        ether ${i.mac.toLowerCase()}`, ''] })
}
function ip(net: Net, d: Device, a: string[]): TermResult | null {
  if (a[0] === '-6') {
    const s = a[1] ?? '', is = (w: string) => !!s && w.startsWith(s)
    if (is('address')) return { out: d.ifaces.flatMap((i, n) => { const z = zone(net, d).filter((x) => x.i === i); return z.length ? [`${n + 2}: ${i.id}: mtu ${i.mtu ?? 1500} state ${net.linkState(d, i).up ? 'UP' : 'DOWN'}`, ...z.map((x) => `    inet6 ${x.ip}/${x.a.prefix} scope ${x.ll ? 'link' : `global${d.v6?.auto ? ' dynamic' : ''}`}`)] : [] }) }
    if (is('route')) { const r = net.six.routes(d); return { out: [...r.map((x) => (x.nextHop ? `${x.prefix ? x.dest : 'default'} via ${x.nextHop} dev ${x.iface.id}${x.source === 'ND' ? ' proto ra' : ''}` : `${x.dest} dev ${x.iface.id} proto kernel`)), ...(zone(net, d).length ? [`fe80::/64 dev ${d.ifaces[0].id} proto kernel`] : ['(routing table is empty)'])] } }
    if (is('neighbour')) { const e = neighbours(net, d); return { out: e.length ? e.map(([i, m]) => `${i} dev ${d.ifaces[0].id} lladdr ${m.toLowerCase()} REACHABLE`) : ['(neighbour table is empty)'] } }
    return { out: ['Usage: ip -6 { addr | route | neigh }'] }
  }
  const s = a[0] ?? ''
  if ('address'.startsWith(s) && s) return { out: d.ifaces.flatMap((i, n) => { const ad = net.addr(d, i), up = net.linkState(d, i).up; return [`${n + 2}: ${i.id}: <BROADCAST,MULTICAST${i.up ? ',UP' : ''}${up ? ',LOWER_UP' : ''}> mtu 1500 state ${up ? 'UP' : 'DOWN'}`, `    link/ether ${i.mac.toLowerCase()} brd ff:ff:ff:ff:ff:ff`, ...(ad ? [`    inet ${ad.ip}/${ad.prefix} scope global ${i.id}`] : [])] }) }
  if ('link'.startsWith(s) && s) return { out: d.ifaces.map((i, n) => `${n + 2}: ${i.id}: state ${net.linkState(d, i).up ? 'UP' : 'DOWN'} link/ether ${i.mac.toLowerCase()}`) }
  if ('route'.startsWith(s) && s) { const r = net.routes(d); return { out: r.length ? r.map((x) => (x.source === 'C' ? `${x.dest} dev ${x.iface.id} proto kernel scope link` : `${x.prefix === 0 ? 'default' : x.dest} via ${x.nextHop} dev ${x.iface.id}`)) : ['(routing table is empty)'] } }
  if ('neighbour'.startsWith(s) && s || s === 'neigh') { const e = [...net.arp.get(d.id)!]; return { out: e.length ? e.map(([i, m]) => `${i} dev ${d.ifaces[0].id} lladdr ${m.toLowerCase()} REACHABLE`) : ['(neighbour table is empty)'] } }
  return null
}
function show(net: Net, d: Device, what: string): TermResult | null {
  if (isRouter(d)) {
    if (what === 'ip route') { const r = net.routes(d); return { out: ['Codes: C - connected, S - static, O - OSPF', '', ...(r.length ? r.map((x) => `${x.source}${x.prefix === 0 ? '*' : ' '}   ${col(x.dest, 20)}${x.source === 'C' ? 'is directly connected' : `[${x.source === 'O' ? `110/${x.metric}` : `${x.distance ?? 1}/0`}] via ${x.nextHop}`}, ${x.iface.id}`) : ['(no routes)'])] } }
    if (what === 'ip interface brief') return { out: [col('Interface', 12) + col('IP-Address', 18) + col('Status', 24) + 'Protocol', ...d.ifaces.map((i) => col(i.id, 12) + col(i.ip ?? 'unassigned', 18) + col(i.up ? 'up' : 'administratively down', 24) + (net.linkState(d, i).up ? 'up' : 'down'))] }
    if (what === 'ipv6 route') { const r = net.six.routes(d); return { out: ['Codes: C - connected, S - static', '', ...(r.length ? r.map((x) => `${x.source}   ${col(x.dest, 28)}${x.nextHop ? `via ${x.nextHop}, ${x.iface.id}` : `is directly connected, ${x.iface.id}`}`) : ['(no routes)'])] } }
    if (what === 'ipv6 interface brief') return { out: d.ifaces.flatMap((i) => [`${col(i.id, 12)}[${i.up ? 'up' : 'administratively down'}/${net.linkState(d, i).up ? 'up' : 'down'}]${i.ra && i.ip6 ? '  advertises itself as a router' : ''}`, ...(zone(net, d).filter((x) => x.i === i).map((x) => `    ${x.ip}${x.ll ? '' : `/${x.a.prefix}`}`))]) }
    if (what.startsWith('ipv6 nei')) { const e = neighbours(net, d); return { out: e.length ? e.map(([i, m]) => `${col(i, 40)}${m.toLowerCase()}  REACH`) : ['(neighbour table is empty)'] } }
    if (what === 'vrrp') { const v = d.ifaces.filter((i) => i.vrrp); return { out: v.length ? [col('Interface', 12) + col('Priority', 10) + col('State', 10) + 'Virtual address', ...v.map((i) => col(i.id, 12) + col(net.vrrpPriority(d, i), 10) + col(net.vrrpActive(d, i) ? 'Master' : net.linkState(d, i).up ? 'Backup' : 'Init', 10) + i.vrrp!.ip)] : ['% VRRP is not configured on this router.'] } }
    if (what === 'ip ospf neighbor') { const n = ospfNeighbors(net, d); return { out: !d.ospf ? ['% OSPF is not enabled on this router.'] : [col('Neighbor', 14) + col('State', 10) + col('Address', 18) + 'Interface', ...n.map((x) => col(x.peer.name, 14) + col('FULL', 10) + col(x.ip, 18) + x.iface.id), ...(n.length ? [] : ['(no neighbors)'])] } }
    if (what === 'ip nat translations') { const e = net.nat.filter((x) => x.dev === d.id), p = (ip: string, n?: number) => (n ? `${ip}:${n}` : ip); return { out: !d.nat ? ['% NAT is not configured on this router.'] : [col('Pro', 6) + col('Inside global', 24) + col('Inside local', 24) + 'Outside', ...d.nat.statics.map((x) => col('---', 6) + col(p(x.ext, x.extPort), 24) + col(p(x.int, x.intPort ?? x.extPort), 24) + '(static)'), ...e.map((x) => col(x.proto.toLowerCase(), 6) + col(p(x.global, x.gport), 24) + col(p(x.inside, x.port), 24) + x.remote)] } }
    if (what === 'arp') { const e = [...net.arp.get(d.id)!]; return { out: e.length ? e.map(([i, m]) => `Internet  ${col(i, 18)}${m.toLowerCase()}  ARPA`) : ['(ARP table is empty)'] } }
  } else if (!isHost(d)) {
    if (what === 'mac address-table') { const m = [...net.mac.get(d.id)!.values()].sort((a, b) => a.vlan - b.vlan || a.iface.localeCompare(b.iface)); return { out: [col('Vlan', 8) + col('Mac Address', 22) + col('Type', 12) + 'Port', ...m.map((e) => col(e.vlan, 8) + col(e.mac.toLowerCase(), 22) + col('DYNAMIC', 12) + e.iface), ...(m.length ? [] : ['(empty: no frames seen yet)'])] } }
    if (what === 'interfaces trunk') { const t = d.ifaces.filter((i) => i.mode === 'trunk'); return { out: [col('Port', 10) + col('Mode', 8) + col('Encapsulation', 16) + col('Status', 14) + col('Native VLAN', 14) + 'Allowed VLANs', ...t.map((i) => col(i.id, 10) + col('on', 8) + col('802.1q', 16) + col(net.linkState(d, i).up ? 'trunking' : 'not-trunking', 14) + col(i.native ?? 1, 14) + (i.allowed ?? '1-4094')), ...(t.length ? [] : ['(no trunk ports)'])] } }
    if (what === 'spanning-tree') { const s = net.stp.info.get(d.id), root = net.stp.root && net.device(net.stp.root); return { out: !s || !root ? ['Spanning Tree is not enabled on this switch.'] : [`Root bridge   priority ${root.stp}  address ${root.ifaces[0].mac.toLowerCase()}${root === d ? '   (this bridge is the root)' : `   cost ${s.cost}  port ${s.rootPort}`}`, `This bridge   priority ${d.stp}  address ${d.ifaces[0].mac.toLowerCase()}`, '', col('Port', 10) + col('Role', 14) + col('State', 12) + 'Cost', ...[...s.ports].map(([i, r]) => col(i, 10) + col(r.role === 'blocked' ? 'alternate' : r.role, 14) + col(r.role === 'blocked' ? 'blocking' : 'forwarding', 12) + r.cost)] } }
    if (what === 'vlan brief') { const v = new Map<number, string[]>(); for (const i of d.ifaces) if (i.mode !== 'trunk') v.set(i.vlan ?? 1, [...(v.get(i.vlan ?? 1) ?? []), i.id]); return { out: [col('VLAN', 8) + 'Ports', ...[...v].sort((a, b) => a[0] - b[0]).map(([k, p]) => col(k, 8) + p.join(', '))] } }
    if (what === 'interfaces status') return { out: [col('Port', 10) + col('Status', 16) + col('Vlan', 8) + col('Duplex', 10) + 'Speed', ...d.ifaces.map((i) => { const e = phyOf(net, d, i), a = e?.auto ? 'a-' : ''; return col(i.id, 10) + col(net.linkState(d, i).up ? 'connected' : i.up ? 'notconnect' : 'disabled', 16) + col(i.mode === 'trunk' ? 'trunk' : String(i.vlan ?? 1), 8) + col(e ? a + e.duplex : 'auto', 10) + (e ? a + e.speed : 'auto') })] }
    if (what === 'interfaces counters') return { out: [col('Port', 10) + col('Mode', 14) + col('CRC', 9) + col('Runts', 8) + col('Collisions', 12) + 'Late collisions', ...d.ifaces.flatMap((i) => { const e = phyOf(net, d, i); return e ? [col(i.id, 10) + col(`${e.speed} ${e.duplex}`, 14) + col(e.crc, 9) + col(e.runts, 8) + col(e.collisions, 12) + e.late] : [] }), '', 'Counters: one hour at normal load with the present settings.'] }
    const one = /^int\S* (\S+)$/.exec(what), port = one && d.ifaces.find((i) => i.id === one[1])
    if (port) {
      const e = phyOf(net, d, port), st = net.linkState(d, port)
      return { out: [`${port.id} is ${port.up ? (st.up ? 'up' : 'down') : 'administratively down'}, line protocol is ${st.up ? 'up' : 'down'}`, ...(e ? [`  ${e.duplex === 'full' ? 'Full' : 'Half'}-duplex, ${e.speed}Mb/s, ${e.auto ? 'auto-negotiation' : 'fixed'}`, '  Last clearing of counters 1:00:00', `  ${e.crc + e.runts} input errors, ${e.crc} CRC, ${e.runts} runts, 0 giants`, `  ${e.late} output errors, ${e.collisions - e.late} collisions, ${e.late} late collision`, '  Total output drops: 0'] : [])] }
    }
  }
  return null
}

import { useEffect, useState } from 'react'
import { CAPTURES, filterPackets } from '../../../shared/captures.ts'

type Opts = Record<string, string>
const OSI: [number, string, string, string, string, string, string][] = [
  [7, 'Application', 'Gives programs access to network services', 'Data', 'Names, URLs', 'Hosts, proxies, application firewalls', 'HTTP, DNS, SMTP, DHCP, SSH'],
  [6, 'Presentation', 'Common representation: character sets, compression, encryption', 'Data', 'none', 'Hosts', 'TLS (partly), JPEG, UTF-8'],
  [5, 'Session', 'Opens, manages and closes dialogues; checkpoints', 'Data', 'Session IDs', 'Hosts', 'RPC, NetBIOS, SIP (partly)'],
  [4, 'Transport', 'End-to-end delivery between applications', 'Segment or datagram', 'Port numbers', 'Hosts, stateful firewalls, layer 4 load balancers', 'TCP, UDP, QUIC (on UDP)'],
  [3, 'Network', 'Finds a path across networks', 'Packet', 'IP addresses', 'Routers, layer 3 switches', 'IPv4, IPv6, ICMP, OSPF'],
  [2, 'Data link', 'Delivers frames on one link and detects damaged ones', 'Frame', 'MAC addresses', 'Switches, access points, network cards', 'Ethernet, Wi-Fi, 802.1Q'],
  [1, 'Physical', 'Turns bits into electrical, optical or radio signals', 'Bits', 'none', 'Cables, hubs, repeaters, transceivers', '1000BASE-T, fibre, radio'],
]
const TCPIP: [string, number[], string, string][] = [
  ['Application', [7, 6, 5], 'Everything the application does itself: formats, encryption, dialogues', 'HTTP, DNS, DHCP, TLS, SSH, SMTP'],
  ['Transport', [4], 'Connections, reliability, ports', 'TCP, UDP'], ['Internet', [3], 'Addressing and routing between networks', 'IPv4, IPv6, ICMP'], ['Link', [2, 1], 'Delivery on one link, by whatever technology', 'Ethernet, Wi-Fi, ARP'],
]
export function Osi({ opts }: { opts: Opts }) {
  const [on, setOn] = useState(3), compare = opts.mode === 'compare', l = OSI.find((x) => x[0] === on)!, t = TCPIP.find((x) => x[1].includes(on))!
  return (
    <div className="fig-osi">
      <div className={`osi ${compare ? 'compare' : ''}`}>
        <div className="col">{compare && <h4>OSI</h4>}{OSI.map((x) => <button key={x[0]} aria-pressed={on === x[0]} className={`l${x[0]} ${compare && t[1].includes(x[0]) ? 'same' : ''}`} onClick={() => setOn(x[0])}><b>{x[0]}</b> {x[1]}</button>)}</div>
        {compare && <div className="col tcp"><h4>TCP/IP</h4>{TCPIP.map((x) => <button key={x[0]} style={{ flexGrow: x[1].length }} aria-pressed={t === x} onClick={() => setOn(x[1].at(-1)!)}>{x[0]}</button>)}</div>}
        <div className="osi-detail" role="status">
          {compare ? <><h4>{t[0]} layer</h4><p>{t[2]}.</p><dl className="kv"><div><dt>Corresponds to OSI</dt><dd>{t[1].map((n) => `${n} ${OSI.find((x) => x[0] === n)![1]}`).join(', ')}</dd></div><div><dt>Protocols</dt><dd>{t[3]}</dd></div></dl><h4>OSI layer {l[0]}, {l[1]}</h4><p>{l[2]}.</p></>
            : <><h4>Layer {l[0]}: {l[1]}</h4><p>{l[2]}.</p><dl className="kv"><div><dt>Unit of data</dt><dd>{l[3]}</dd></div><div><dt>Addresses</dt><dd>{l[4]}</dd></div><div><dt>Devices</dt><dd>{l[5]}</dd></div><div><dt>Examples</dt><dd>{l[6]}</dd></div></dl></>}
        </div>
      </div>
    </div>
  )
}

export function Encapsulation({ opts }: { opts: Opts }) {
  const osi = opts.model !== 'tcpip'
  const down = osi ? ['7 Application: the message is created', '6 Presentation: encoded, compressed or encrypted', '5 Session: assigned to a dialogue', '4 Transport: a TCP header with ports is added', '3 Network: an IP header with addresses is added', '2 Data link: Ethernet header and checksum (FCS) are added', '1 Physical: sent as bits'] : ['Application: the message is created', 'Transport: a TCP header with ports is added', 'Internet: an IP header with addresses is added', 'Link: Ethernet header and checksum (FCS) are added, then sent as bits']
  const up = osi ? ['1 Physical: bits received', '2 Data link: checksum verified, Ethernet header removed', '3 Network: IP header read and removed', '4 Transport: TCP header read and removed, port selects the application', '5 Session: matched to the dialogue', '6 Presentation: decrypted and decoded', '7 Application: the message arrives'] : ['Link: bits received, checksum verified, Ethernet header removed', 'Internet: IP header read and removed', 'Transport: TCP header read and removed, port selects the application', 'Application: the message arrives']
  const steps = [...down, ...up], [i, setI] = useState(0), n = down.length, side = i < n ? 'Sender' : 'Receiver'
  const has = (s: string, k: 'tcp' | 'ip' | 'eth') => { const d = i < n, idx = d ? i : i - n, at = (d ? down : up).findIndex((x) => x.includes(k === 'tcp' ? 'TCP header' : k === 'ip' ? 'IP header' : 'Ethernet header')); return s ? (d ? idx >= at : idx < at) : false }
  const parts: [string, string, string, boolean][] = [['eth', 'Ethernet', '14 B', has(side, 'eth')], ['ip', 'IP', '20 B', has(side, 'ip')], ['tcp', 'TCP', '20 B', has(side, 'tcp')], ['data', 'GET /index.html', '300 B', true], ['eth', 'FCS', '4 B', has(side, 'eth')]]
  const size = parts.filter((p) => p[3]).reduce((a, p) => a + parseInt(p[2]), 0), unit = has(side, 'eth') ? 'Frame' : has(side, 'ip') ? 'Packet' : has(side, 'tcp') ? 'Segment' : 'Message'
  return (
    <div className="fig-encap">
      <div className="encap-stage"><span className="encap-side">{side}</span><div className="pdu" role="img" aria-label={`${unit}: ${parts.filter((p) => p[3]).map((p) => p[1]).join(', ')}`}>{parts.map((p, k) => p[3] && <span key={k} className={`p-${p[0]}`}><b>{p[1]}</b><small>{p[2]}</small></span>)}</div><p className="mono small">{unit}, {size} bytes</p></div>
      <p className="step-text" role="status">{steps[i]}</p>
      <div className="player"><button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button><button className="btn primary" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next step</button><input type="range" min={0} max={steps.length - 1} value={i} onChange={(e) => setI(+e.target.value)} aria-label="Step" /><span className="mono small">{i + 1}/{steps.length}</span></div>
    </div>
  )
}

type HF = [string, number, string] // name, bits, meaning
const HEADERS: Record<string, { title: string; unit: string; fields: HF[] }> = {
  ethernet: { title: 'Ethernet II frame', unit: '', fields: [['Destination MAC', 48, 'Adapter that should accept the frame. All ones (FF:FF:FF:FF:FF:FF) means everyone in the broadcast domain.'], ['Source MAC', 48, 'Adapter that sent the frame on this link. Switches learn from this field.'], ['EtherType', 16, 'What the payload is: 0x0800 IPv4, 0x0806 ARP, 0x86DD IPv6, 0x8100 VLAN tag.'], ['Payload (46–1500 bytes)', 80, 'The packet being carried. Shorter content is padded to 46 bytes.'], ['FCS', 32, 'Checksum (CRC-32) over the frame. If it does not match, the frame is discarded silently.']] },
  ipv4: { title: 'IPv4 header (20 bytes without options)', unit: '', fields: [['Version', 4, 'Always 4 for IPv4.'], ['IHL', 4, 'Header length in 32-bit words. 5 means 20 bytes.'], ['DSCP', 6, 'Priority class of the packet, used for quality of service.'], ['ECN', 2, 'Lets routers signal congestion without dropping.'], ['Total length', 16, 'Header plus content in bytes, at most 65,535.'], ['Identification', 16, 'Fragments of the same original packet share this number.'], ['Flags', 3, 'DF: do not fragment. MF: more fragments follow.'], ['Fragment offset', 13, 'Position of the fragment, in units of 8 bytes.'], ['Time to live', 8, 'Every router subtracts 1. At 0 the packet is dropped, which stops endless loops.'], ['Protocol', 8, 'What follows: 1 ICMP, 6 TCP, 17 UDP.'], ['Header checksum', 16, 'Protects the header only. Recalculated at every hop because the TTL changes.'], ['Source address', 32, 'IP address of the sender. Stays the same end to end unless NAT rewrites it.'], ['Destination address', 32, 'IP address of the receiver. Routers decide by this field.']] },
  tcp: { title: 'TCP header (20 bytes without options)', unit: '', fields: [['Source port', 16, 'Port of the sending application, usually ephemeral on the client.'], ['Destination port', 16, 'Port of the service, for example 443.'], ['Sequence number', 32, 'Number of the first byte in this segment.'], ['Acknowledgement number', 32, 'The next byte the receiver expects. Everything before it has arrived.'], ['Data offset', 4, 'Header length in 32-bit words.'], ['Reserved', 4, 'Not used, set to zero.'], ['Flags', 8, 'CWR, ECE, URG, ACK, PSH, RST, SYN, FIN: opening, confirming, resetting, closing.'], ['Window', 16, 'How many more bytes the receiver can accept: flow control.'], ['Checksum', 16, 'Covers header, content and parts of the IP header.'], ['Urgent pointer', 16, 'Hardly used today.']] },
  udp: { title: 'UDP header (8 bytes)', unit: '', fields: [['Source port', 16, 'Port of the sender. May be 0 if no answer is expected.'], ['Destination port', 16, 'Port of the service, for example 53 for DNS.'], ['Length', 16, 'Header plus content in bytes, at least 8.'], ['Checksum', 16, 'Detects damage. Optional with IPv4, mandatory with IPv6.']] },
  ipv6: { title: 'IPv6 header (always 40 bytes)', unit: '', fields: [['Version', 4, 'Always 6.'], ['Traffic class', 8, 'DSCP and ECN, as in IPv4.'], ['Flow label', 20, 'Marks packets of one conversation, so that load balancing keeps them on one path without reading ports.'], ['Payload length', 16, 'Length of everything after this header, extension headers included.'], ['Next header', 8, 'What follows: 6 TCP, 17 UDP, 58 ICMPv6, or an extension header such as 44 (fragment).'], ['Hop limit', 8, 'The TTL under an honest name: minus 1 per router.'], ['Source address', 128, 'Address of the sender.'], ['Destination address', 128, 'Address of the receiver.']] },
  dot1q: { title: '802.1Q tag (4 bytes, after the source MAC)', unit: '', fields: [['TPID', 16, '0x8100: announces that a tag follows. It stands where the EtherType normally is.'], ['PCP', 3, 'Priority 0 to 7 for quality of service on layer 2. Voice usually has 5.'], ['DEI', 1, 'May be dropped first under congestion.'], ['VLAN ID', 12, '1 to 4094. 0 means “priority only”, 4095 is reserved.']] },
}
export function Header({ opts }: { opts: Opts }) {
  const [name, setName] = useState(opts.name ?? 'ipv4'), [on, setOn] = useState(0), h = HEADERS[name], f = h.fields[on]
  return (
    <div className="fig-header">
      <div className="controls"><label>Header<select value={name} onChange={(e) => { setName(e.target.value); setOn(0) }}>{Object.entries(HEADERS).map(([k, v]) => <option key={k} value={k}>{v.title}</option>)}</select></label></div>
      <div className={`hgrid ${name}`}>{h.fields.map((x, i) => <button key={x[0]} aria-pressed={i === on} style={{ gridColumn: name === 'ethernet' ? undefined : `span ${Math.min(32, x[1])}` }} title={x[0]} onClick={() => setOn(i)}>{x[1] < 3 ? '' : x[0]}</button>)}</div>
      <div role="status"><h4>{f[0]} <span className="muted">{f[0].startsWith('Payload') ? '' : f[1] % 8 ? `${f[1]} bits` : f[1] === 8 ? '1 byte' : `${f[1] / 8} bytes`}</span></h4><p>{f[2]}</p></div>
    </div>
  )
}

export function CaptureFig({ opts }: { opts: Opts }) {
  const [id, setId] = useState(opts.id ?? 'web'), c = CAPTURES[id], [expr, setExpr] = useState(''), [no, setNo] = useState(1), r = filterPackets(c.packets, expr), cur = c.packets.find((p) => p.no === no)!
  const show = r.packets.some((p) => p.no === no) ? cur : r.packets[0]
  return (
    <div className="fig-cap">
      <div className="controls">{!opts.id && <label>Capture<select value={id} onChange={(e) => { setId(e.target.value); setNo(1); setExpr('') }}>{Object.values(CAPTURES).map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
        <label className="grow">Display filter<input className="mono" value={expr} maxLength={120} placeholder="for example: tcp.port == 80 and ip.addr == 192.168.1.10" spellCheck={false} autoCapitalize="off" aria-invalid={!!r.error} onChange={(e) => setExpr(e.target.value)} /></label></div>
      <p className="muted small">{c.note} {r.error ? '' : `${r.packets.length} of ${c.packets.length} packets shown.`}</p>
      {r.error && <p className="err small" role="status">{r.error}</p>}
      <div className="table-wrap tall" tabIndex={0} aria-label="Packet list"><table className="data cap"><thead><tr><th>No.</th><th>Time (s)</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Bytes</th><th>Information</th></tr></thead><tbody>
        {r.packets.map((p) => <tr key={p.no} className={`${show?.no === p.no ? 'on' : ''} pr-${p.proto.toLowerCase()}`} onClick={() => setNo(p.no)}><td><button className="link-btn" onClick={() => setNo(p.no)} aria-label={`Packet ${p.no}`}>{p.no}</button></td><td>{p.time}</td><td>{p.src}</td><td>{p.dst}</td><td>{p.proto}</td><td>{p.len}</td><td className="info">{p.info}</td></tr>)}
      </tbody></table></div>
      {show && <div className="layers" key={`${id}${show.no}`}>{show.layers.map((l, i) => <details key={i} open={i === show.layers.length - 1}><summary>{l.name}</summary><dl className="kv">{l.fields.map(([k, v], j) => <div key={j}><dt>{k}</dt><dd className="mono">{v}</dd></div>)}</dl></details>)}</div>}
      <p className="muted small">A prepared teaching capture. For real traffic use Wireshark; its display filters look the same.</p>
    </div>
  )
}

// ---- topologies
type G = { nodes: [number, number, string][]; links: [number, number][] }
const ring = (n: number, r = 150): [number, number, string][] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [400 + r * 1.5 * Math.cos(a), 200 + r * Math.sin(a), String.fromCharCode(65 + i)] })
const SHAPES: Record<string, () => G> = {
  Star: () => ({ nodes: [...ring(6), [400, 200, 'Switch']], links: [0, 1, 2, 3, 4, 5].map((i) => [i, 6]) }),
  Bus: () => ({ nodes: [0, 1, 2, 3, 4, 5].map((i) => [100 + i * 120, 200, String.fromCharCode(65 + i)]), links: [0, 1, 2, 3, 4].map((i) => [i, i + 1]) }),
  Ring: () => ({ nodes: ring(6), links: [0, 1, 2, 3, 4, 5].map((i) => [i, (i + 1) % 6]) }),
  'Full mesh': () => ({ nodes: ring(6), links: [0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2, 3, 4, 5].filter((j) => j > i).map((j): [number, number] => [i, j])) }),
  'Partial mesh': () => ({ nodes: ring(6), links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [1, 4]] }),
  Tree: () => ({ nodes: [[400, 50, 'Core'], [220, 190, 'SW1'], [580, 190, 'SW2'], [110, 330, 'A'], [220, 330, 'B'], [330, 330, 'C'], [470, 330, 'D'], [580, 330, 'E'], [690, 330, 'F']], links: [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8]] }),
}
export function Topologies() {
  const [shape, setShape] = useState('Star'), [cut, setCut] = useState<Set<string>>(new Set()), g = SHAPES[shape](), hosts = g.nodes.map((n, i) => [n[2], i] as const).filter(([n]) => n.length === 1), k = (l: [number, number]) => l.join('-')
  const toggle = (x: string) => { const s = new Set(cut); if (!s.delete(x)) s.add(x); setCut(s) }
  const live = g.links.filter((l) => !cut.has(k(l)) && !cut.has(`n${l[0]}`) && !cut.has(`n${l[1]}`)), group = g.nodes.map((_, i) => i)
  const bus = shape === 'Bus' && cut.size > 0 // a broken bus loses its termination: reflections disturb the whole cable
  for (let r = 0; r < g.nodes.length; r++) for (const [a, b] of live) group[a] = group[b] = Math.min(group[a], group[b])
  let pairs = 0, ok = 0
  for (const [, a] of hosts) for (const [, b] of hosts) if (a < b) { pairs++; if (!bus && group[a] === group[b] && !cut.has(`n${a}`) && !cut.has(`n${b}`)) ok++ }
  const key = (x: string) => (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(x) } }
  return (
    <div className="fig-shapes">
      <div className="controls"><div className="seg wrap" role="group" aria-label="Topology">{Object.keys(SHAPES).map((s) => <button key={s} aria-pressed={s === shape} onClick={() => { setShape(s); setCut(new Set()) }}>{s}</button>)}</div><button className="btn" disabled={!cut.size} onClick={() => setCut(new Set())}>Repair all</button></div>
      <div className="topo-scroll"><svg className="shapes" viewBox="0 0 800 390" role="group" aria-label={`${shape} topology`}>
        {g.links.map((l) => { const [a, b] = [g.nodes[l[0]], g.nodes[l[1]]]; return <g key={k(l)} className={`${cut.has(k(l)) ? 'cut' : ''} ${bus || !live.includes(l) ? 'dead' : ''}`} role="button" tabIndex={0} aria-pressed={cut.has(k(l))} aria-label={`Link ${a[2]}–${b[2]}`} onClick={() => toggle(k(l))} onKeyDown={key(k(l))}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} /><line className="hit" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} /></g> })}
        {g.nodes.map((n, i) => <g key={i} className={`node ${cut.has(`n${i}`) ? 'cut' : ''} ${n[2].length > 1 ? 'mid' : ''}`} role="button" tabIndex={0} aria-pressed={cut.has(`n${i}`)} aria-label={`Device ${n[2]}`} onClick={() => toggle(`n${i}`)} onKeyDown={key(`n${i}`)}>{n[2].length > 1 ? <rect x={n[0] - 34} y={n[1] - 18} width={68} height={36} rx={6} /> : <circle cx={n[0]} cy={n[1]} r={20} />}<text x={n[0]} y={n[1] + 5} textAnchor="middle">{n[2]}</text></g>)}
      </svg></div>
      <p role="status"><b>{ok} of {pairs}</b> pairs of stations can communicate, using {g.links.length} links.{bus ? ' On a cut bus the open ends reflect the signal, so the whole cable fails.' : ''}{shape === 'Ring' && cut.size === 1 ? ' A bidirectional ring survives a single break.' : ''}</p>
    </div>
  )
}

// ---- packet switching
const PN: Record<string, [number, number]> = { S: [70, 190], A: [230, 80], B: [230, 300], C: [400, 190], D: [570, 80], E: [570, 300], R: [730, 190] }
const PL = [['S', 'A'], ['S', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'D'], ['B', 'E'], ['C', 'D'], ['C', 'E'], ['D', 'R'], ['E', 'R']]
interface Pk { n: number; at: string; to?: string; state: 'wait' | 'moving' | 'done' | 'lost'; resent?: boolean }
export function Packets() {
  const fresh = (): Pk[] => Array.from({ length: 8 }, (_, i) => ({ n: i + 1, at: 'S', state: 'wait' })), [cut, setCut] = useState<Set<string>>(new Set()), [pk, setPk] = useState<Pk[]>(fresh), [run, setRun] = useState(false), [tick, setTick] = useState(0), [order, setOrder] = useState<number[]>([]), [lost, setLost] = useState(0)
  const id = (a: string, b: string) => [a, b].sort().join('')
  const next = (from: string, n: number): string | undefined => { // shortest working way; equal ways are shared between packets
    const dist: Record<string, number> = { R: 0 }, q = ['R']
    while (q.length) { const x = q.shift()!; for (const [a, b] of PL) for (const [u, v] of [[a, b], [b, a]]) if (u === x && !(v in dist) && !cut.has(id(a, b))) { dist[v] = dist[x] + 1; q.push(v) } }
    const o = PL.flatMap(([a, b]) => (a === from ? [b] : b === from ? [a] : [])).filter((v) => !cut.has(id(from, v)) && dist[v] < (dist[from] ?? Infinity))
    return o.length ? o[n % o.length] : undefined
  }
  const step = () => {
    let started = 0, dead = 0; const arrived: number[] = []
    setPk(pk.map((p): Pk => {
      if (p.state === 'moving') {
        const here = cut.has(id(p.at, p.to!)) ? null : p.to!
        if (!here) { dead++; return { ...p, state: 'lost', at: 'S', to: undefined } }
        if (here === 'R') { arrived.push(p.n); return { ...p, at: 'R', to: undefined, state: 'done' } }
        const to = next(here, p.n); return to ? { ...p, at: here, to } : (dead++, { ...p, state: 'lost', at: 'S', to: undefined })
      }
      if ((p.state === 'wait' || p.state === 'lost') && started < 2) { const to = next('S', p.n); if (to) { started++; return { ...p, to, state: 'moving', resent: p.resent || p.state === 'lost' } } }
      return p
    }))
    if (arrived.length) setOrder([...order, ...arrived]); if (dead) setLost(lost + dead); setTick(tick + 1)
  }
  const done = pk.every((p) => p.state === 'done'), stuck = !next('S', 0)
  useEffect(() => { if (!run) return; if (done) { setRun(false); return } const t = setTimeout(step, 900); return () => clearTimeout(t) })
  const reset = () => { setPk(fresh()); setRun(false); setOrder([]); setLost(0); setTick(0) }
  return (
    <div className="fig-packets">
      <div className="controls"><button className="btn primary" disabled={run || done} onClick={() => setRun(true)}>{tick ? 'Continue' : 'Send message'}</button><button className="btn" disabled={!run} onClick={() => setRun(false)}>Pause</button><button className="btn" disabled={run || done} onClick={step}>One step</button><button className="btn" onClick={() => { reset(); setCut(new Set()) }}>Start over</button></div>
      <div className="topo-scroll"><svg className="shapes" viewBox="0 0 800 380" role="group" aria-label="Packet-switched network">
        {PL.map(([a, b]) => <g key={a + b} className={cut.has(id(a, b)) ? 'cut' : ''} role="button" tabIndex={0} aria-label={`Link ${a}–${b}`} aria-pressed={cut.has(id(a, b))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const s = new Set(cut); if (!s.delete(id(a, b))) s.add(id(a, b)); setCut(s) } }} onClick={() => { const s = new Set(cut); if (!s.delete(id(a, b))) s.add(id(a, b)); setCut(s) }}><line x1={PN[a][0]} y1={PN[a][1]} x2={PN[b][0]} y2={PN[b][1]} /><line className="hit" x1={PN[a][0]} y1={PN[a][1]} x2={PN[b][0]} y2={PN[b][1]} /></g>)}
        {Object.entries(PN).map(([n, [x, y]]) => <g key={n} className="node static"><circle cx={x} cy={y} r={20} /><text x={x} y={y + 5} textAnchor="middle">{n}</text></g>)}
        {pk.filter((p) => p.state === 'moving').map((p) => <g key={p.n} className="pk" style={{ transform: `translate(${(PN[p.at][0] + PN[p.to!][0]) / 2 + ((p.n % 3) - 1) * 24}px, ${(PN[p.at][1] + PN[p.to!][1]) / 2}px)` }}><rect x={-11} y={-11} width={22} height={22} rx={4} /><text y={5} textAnchor="middle">{p.n}</text></g>)}
      </svg></div>
      <div className="slots"><span>Receiver R</span>{pk.map((p) => <b key={p.n} className={p.state === 'done' ? `in ${p.resent ? 'again' : ''}` : ''}>{p.state === 'done' ? p.n : ''}</b>)}</div>
      <p role="status">{stuck && !done ? 'No path from S to R is left. Repair a link.' : done ? `Message complete. Order of arrival: ${order.join(', ')}. Packets lost and sent again: ${lost}.` : `Arrived so far: ${order.join(', ') || 'none'}.${lost ? ` Lost and sent again: ${lost}.` : ''}`}</p>
      <p className="muted small">Click a link to cut it. Packets on it are lost and the sender repeats them; later packets take another way.</p>
    </div>
  )
}

const MODES: Record<string, { to: number[]; copies: string; note: string }> = {
  Unicast: { to: [2], copies: '1 per receiver', note: 'One sender, one receiver. If three devices need the same content, the sender transmits it three times.' },
  Multicast: { to: [1, 4, 5], copies: '1 for the whole group', note: 'Only members of the group receive the stream. The network copies it where paths divide.' },
  Broadcast: { to: [1, 2, 3, 4, 5], copies: '1 for the whole local network', note: 'Everyone in the broadcast domain receives and processes it, interested or not. Routers do not pass it on.' },
  Anycast: { to: [3], copies: '1', note: 'Several devices share one address, and routing delivers to the nearest. Here B and C offer the same service, and C is nearer.' },
}
export function Delivery() {
  const [m, setM] = useState('Unicast'), n = ring(6, 140), x = MODES[m]
  return (
    <div className="fig-shapes">
      <div className="controls"><div className="seg wrap" role="group" aria-label="Delivery mode">{Object.keys(MODES).map((k) => <button key={k} aria-pressed={k === m} onClick={() => setM(k)}>{k}</button>)}</div></div>
      <div className="topo-scroll"><svg className="shapes delivery" viewBox="0 0 800 400" role="img" aria-label={`${m}: A sends to ${x.to.map((i) => n[i][2]).join(', ')}`}>
        {n.map((p, i) => <line key={i} className={i === 0 || x.to.includes(i) ? 'on' : ''} x1={400} y1={200} x2={p[0]} y2={p[1]} />)}
        <g className="node mid static"><rect x={362} y={182} width={76} height={36} rx={6} /><text x={400} y={205} textAnchor="middle">Network</text></g>
        {n.map((p, i) => <g key={i} className={`node static ${i === 0 ? 'from' : x.to.includes(i) ? 'to' : ''} ${m === 'Anycast' && i === 1 ? 'alt' : ''}`}><circle cx={p[0]} cy={p[1]} r={22} /><text x={p[0]} y={p[1] + 5} textAnchor="middle">{p[2]}</text></g>)}
      </svg></div>
      <dl className="kv"><div><dt>A reaches</dt><dd>{x.to.map((i) => n[i][2]).join(', ')}</dd></div><div><dt>Copies A sends</dt><dd>{x.copies}</dd></div></dl><p role="status">{x.note}</p>
    </div>
  )
}

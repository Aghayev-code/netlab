import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { DeviceType } from '../../../shared/sim/types.ts'
import { FIGURES } from '../figures/index.tsx'
import { useWorkspace, Workspace } from '../sim/Workspace.tsx'
import { Back, Loading, useTitle } from '../ui/common.tsx'

const ALL: [string, [string, string, string][]][] = [
  ['See it move', [['visualizer', 'Interactive network visualiser', 'Watch OSI, TCP/IP, DNS, DHCP and TCP as an animation, step by step, with the content of every packet.']]],
  ['Build and test', [['sandbox', 'Network sandbox', 'Place devices, cable and configure them, then test with real commands. Saved to your account.'], ['flow', 'Packet flow visualiser', 'Send a ping or web request through a ready-made network and follow every frame.'], ['terminal', 'Troubleshooting terminal', 'ping, tracert, ipconfig, ip, arp, nslookup, netstat and ss on simulated hosts and routers.']]],
  ['Addresses and numbers', [['subnet', 'Subnet visualiser', 'Network, broadcast, host range and type of any address, with every bit visible.'], ['split', 'Subnet division', 'Divide a block into equal subnets.'], ['vlsm', 'VLSM planner', 'Fit networks of different sizes into one block.'], ['drill', 'Subnetting drill', 'Generated tasks against the clock, with an explanation for every mistake.'], ['ipv6', 'IPv6 explorer', 'Shorten, expand and classify addresses; derive EUI-64.'], ['wildcard', 'Wildcard matcher', 'See which addresses an access rule covers.'], ['channels', 'Wi-Fi channels', 'Place access points in the 2.4 GHz band without overlap.'], ['rules', 'Rule set checker', 'Find shadowed, superfluous and risky firewall rules and test packets.'], ['link', 'Link budget calculator', 'Distance, walls and antennas in, signal strength and data rate out.'], ['qos', 'Queue simulator', 'Watch delay and loss of voice, video, web and backup on a full line.'], ['fabric', 'Fabric calculator', 'Leaves, spines and oversubscription for a data centre.'], ['load', 'Averages and bursts', 'See what a five-minute average hides.'], ['counter', 'Counter calculator', 'Turn two SNMP readings into a rate, including a counter wrap.'], ['airtime', 'Airtime calculator', 'See how a slow client affects everyone in the same Wi-Fi.'], ['bits', 'Binary switchboard', 'Convert between binary, decimal and hexadecimal.'], ['transfer', 'Transfer time calculator', 'See whether bandwidth or delay dominates.']]],
  ['Routing', [['spf', 'Map and shortest paths', 'Spread a link-state message and run Dijkstra step by step with your own costs.'], ['rip', 'RIP round by round', 'How distances spread, and why they count to 16 after a failure.'], ['dr', 'Designated router', 'Switch routers on and off and see who speaks for the segment.'], ['bestpath', 'BGP path selection', 'Change the attributes of three paths and see which step decides.'], ['rpki', 'Origin validation', 'Compare an announcement with a signed ROA.'], ['outage', 'Length of an interruption', 'What BFD, timers and a prepared spare path bring.'], ['mtree', 'Multicast trees', 'Count the copies of a stream with and without multicast.']]],
  ['Security', [['portscan', 'Port scan from three places', 'What a scan sees from outside, from the LAN and on the server, and when an alarm notices it.'], ['flood', 'Overload', 'Fill a line or a connection table, and find out where a filter helps.'], ['zonemap', 'Zone matrix', 'Permit and forbid connections between zones, and see how far an intruder gets.'], ['certcheck', 'Certificate check', 'Name, date, chain and root: which check fails, and with which message?'], ['crypto', 'Hash and key exchange', 'Compare real SHA-256 values, and follow Diffie–Hellman with small numbers.'], ['tunnel', 'Packet size in the tunnel', 'Calculate the overhead of IPsec and WireGuard, and the right MSS.']]],
  ['Protocols and models', [['seq', 'Protocol sequences', 'ARP, TCP, DHCP, DNS, NAT, IPv6, OSPF, BGP, TLS, Wi-Fi, VPN and more, step by step and with faults.'], ['capture', 'Packet analysis', 'Read prepared captures with display filters.'], ['import', 'Capture file analyser', 'Open your own .pcap or .pcapng file in the browser: filters, conversations, streams. Nothing is uploaded.'], ['zone', 'DNS zone editor', 'Write a zone file, have it checked, and query it like an authoritative server.'], ['flowtable', 'Flow table editor', 'Program three switches the way an SDN controller does.'], ['osi', 'Layer explorer', 'OSI and TCP/IP side by side.'], ['encapsulation', 'Encapsulation', 'Follow a message down and up the stack.'], ['header', 'Header explorer', 'Ethernet, VLAN tag, IPv4, IPv6, TCP and UDP field by field.'], ['bytes', 'Byte explorer', 'Real packets as raw bytes: find out what every single one means.'], ['sliding', 'Sliding window', 'What limits a transfer: the line, the receiver’s window or the program behind it?'], ['cwnd', 'Congestion window', 'How a TCP sender finds the speed of a line, and how it reacts to loss.']]],
]
export function Tools() {
  useTitle('Tools')
  return <div className="page"><header className="page-head"><h1>Tools</h1><p className="muted">The same tools your lessons use, open at any time.</p></header>{ALL.map(([g, ts]) => <section key={g}><h2>{g}</h2><ul className="toollist">{ts.map(([id, t, d]) => <li key={id}><Link to={`/tools/${id}`}><h3>{t}</h3><p>{d}</p></Link></li>)}</ul></section>)}</div>
}
export function Tool() {
  const { id = '' } = useParams(), show = useSearchParams()[0].get('show'), t = ALL.flatMap(([, x]) => x).find(([k]) => k === id), F = FIGURES[id]?.C
  useTitle(t?.[1] ?? 'Tool')
  if (!t) return <div className="panel failure"><h1>Tool not found</h1><Link className="btn primary" to="/tools">All tools</Link></div>
  const sim = ['sandbox', 'flow', 'terminal'].includes(id)
  return (
    <div className="page wide"><Back to="/tools">All tools</Back><header className="page-head"><h1>{t[1]}</h1><p className="muted">{t[2]}</p></header>
      {id === 'sandbox' ? <Sandbox /> : <div className="figure"><F opts={id === 'osi' ? { mode: 'compare' } : show ? { start: show } : {}} /></div>}
      {sim && <SimNote />}
    </div>
  )
}
export const SimNote = () => <p className="muted small simnote">This is a teaching simulation, not an emulator: it models addressing, ARP, switching, VLANs, Spanning Tree, static routing, OSPF, shared gateways (VRRP), NAT, firewall rules, DHCP, DNS and TCP connections. It calculates the settled state of a network and leaves out timing, convergence, IPv6 and real device software. For those, continue in Packet Tracer, GNS3 or on hardware.</p>
const PALETTE: DeviceType[] = ['pc', 'laptop', 'server', 'switch', 'hub', 'router', 'firewall', 'ap'], EMPTY = () => ({ devices: [], links: [] })
function Sandbox() {
  const { ws, update, save } = useWorkspace('sandbox', EMPTY)
  return ws ? <Workspace ws={ws} update={update} save={save} palette={PALETTE} title="Network sandbox" onReset={() => update(() => ({ net: EMPTY(), log: [], answers: {} }))} /> : <Loading />
}

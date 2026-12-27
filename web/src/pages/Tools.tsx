import { Link, useParams } from 'react-router-dom'
import type { DeviceType } from '../../../shared/sim/types.ts'
import { FIGURES } from '../figures/index.tsx'
import { Split, Vlsm } from '../figures/numbers.tsx'
import { useWorkspace, Workspace } from '../sim/Workspace.tsx'
import { Loading, useTitle } from '../ui/common.tsx'

const ALL: [string, [string, string, string][]][] = [
  ['Build and test', [['sandbox', 'Network sandbox', 'Place devices, cable and configure them, then test with real commands. Saved to your account.'], ['flow', 'Packet flow visualiser', 'Send a ping or web request through a ready-made network and follow every frame.'], ['terminal', 'Troubleshooting terminal', 'ping, tracert, ipconfig, ip, arp, nslookup, netstat and ss on simulated hosts and routers.']]],
  ['Addresses and numbers', [['subnet', 'Subnet visualiser', 'Network, broadcast, host range and type of any address, with every bit visible.'], ['split', 'Subnet division', 'Divide a block into equal subnets.'], ['vlsm', 'VLSM planner', 'Fit networks of different sizes into one block.'], ['bits', 'Binary switchboard', 'Convert between binary, decimal and hexadecimal.'], ['transfer', 'Transfer time calculator', 'See whether bandwidth or delay dominates.']]],
  ['Protocols and models', [['seq', 'Protocol sequences', 'ARP, TCP, UDP, DHCP, DNS, NAT, HTTP and VLAN tagging, step by step and with faults.'], ['capture', 'Packet analysis', 'Read prepared captures with display filters.'], ['osi', 'Layer explorer', 'OSI and TCP/IP side by side.'], ['encapsulation', 'Encapsulation', 'Follow a message down and up the stack.'], ['header', 'Header explorer', 'Ethernet, IPv4, TCP and UDP field by field.']]],
]
export function Tools() {
  useTitle('Tools')
  return <div className="page"><header className="page-head"><h1>Tools</h1><p className="muted">The same tools your lessons use, open at any time.</p></header>{ALL.map(([g, ts]) => <section key={g}><h2>{g}</h2><ul className="toollist">{ts.map(([id, t, d]) => <li key={id}><Link to={`/tools/${id}`}><h3>{t}</h3><p>{d}</p></Link></li>)}</ul></section>)}</div>
}
export function Tool() {
  const { id = '' } = useParams(), t = ALL.flatMap(([, x]) => x).find(([k]) => k === id), F = FIGURES[id]?.C
  useTitle(t?.[1] ?? 'Tool')
  if (!t) return <div className="panel failure"><h1>Tool not found</h1><Link className="btn primary" to="/tools">All tools</Link></div>
  const sim = ['sandbox', 'flow', 'terminal'].includes(id)
  return (
    <div className="page wide"><p className="crumbs"><Link to="/tools">Tools</Link> › {t[1]}</p><header className="page-head"><h1>{t[1]}</h1><p className="muted">{t[2]}</p></header>
      {id === 'sandbox' ? <Sandbox /> : <div className="figure">{id === 'split' ? <Split /> : id === 'vlsm' ? <Vlsm /> : <F opts={id === 'osi' ? { mode: 'compare' } : {}} />}</div>}
      {sim && <SimNote />}
    </div>
  )
}
export const SimNote = () => <p className="muted small simnote">This is a teaching simulation, not an emulator: it models addressing, ARP, switching, VLANs, static routing, firewall rules, DHCP, DNS and TCP connections. It does not run real device software and leaves out timing, spanning tree, NAT and routing protocols. For those, continue in Packet Tracer, GNS3 or on hardware.</p>
const PALETTE: DeviceType[] = ['pc', 'laptop', 'server', 'switch', 'hub', 'router', 'firewall', 'ap'], EMPTY = () => ({ devices: [], links: [] })
function Sandbox() {
  const { ws, update, save } = useWorkspace('sandbox', EMPTY)
  return ws ? <Workspace ws={ws} update={update} save={save} palette={PALETTE} title="Network sandbox" onReset={() => update(() => ({ net: EMPTY(), log: [], answers: {} }))} /> : <Loading />
}

import { BrickWall, HardDrive, Laptop, Monitor, Move, Network, Server, Wifi } from 'lucide-react'
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { DEVICE_LABEL } from '../../../shared/sim/build.ts'
import { network6, short6 } from '../../../shared/ip6.ts'
import { Net } from '../../../shared/sim/engine.ts'
import type { Device, DeviceType, Frame, Topology, TraceStep } from '../../../shared/sim/types.ts'

export const ICON: Record<DeviceType, typeof Monitor> = { pc: Monitor, laptop: Laptop, server: Server, switch: Network, hub: HardDrive, router: Move, firewall: BrickWall, ap: Wifi }
export const W = 800, H = 470
export const frameKind = (f?: Frame) => (!f ? 'data' : f.arp || f.ip?.nd ? 'arp' : f.ip?.icmp ? (f.ip.icmp.type === 'echo-request' || f.ip.icmp.type === 'echo-reply' ? 'icmp' : 'error') : f.ip?.proto === 'TCP' ? 'tcp' : 'udp')
export const frameTag = (f?: Frame): string => { if (!f) return ''; if (f.arp) return 'ARP'; const p = f.ip!; if (p.nd) return p.nd.op; if (p.icmp) return 'ICMP'; if (p.data) return 'dns' in p.data ? 'DNS' : 'dhcp' in p.data ? 'DHCP' : 'HTTP'; return p.flags?.split(',')[0] ?? p.proto }

interface Props {
  net: Net; topo?: Topology; now?: TraceStep[]; label: string; selected?: string; selectedLink?: string; pending?: string
  onDevice?: (id: string) => void; onLink?: (id: string) => void; onBackground?: () => void; onMove?: (id: string, x: number, y: number) => void; children?: ReactNode
}
/** Draws a topology and, during playback, the frames that are on the wires at this moment. */
export function TopologyView({ net, topo = net.topo, now = [], label, selected, selectedLink, pending, onDevice, onLink, onBackground, onMove, children }: Props) {
  // The drawing grows with its lowest device, so that no name or address is cut off.
  const h = Math.max(H, ...topo.devices.map((d) => d.y + 60))
  const svg = useRef<SVGSVGElement>(null), drag = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null)
  const at = (id: string) => topo.devices.find((d) => d.id === id)
  const point = (e: PointerEvent) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse()); return [p.x, p.y] }
  const hops = now.filter((s) => s.kind === 'hop' && s.to), busy = new Set(now.map((s) => s.dev)), dropped = new Set(now.filter((s) => s.kind === 'drop').map((s) => s.dev))
  const clamp = (v: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, v)))
  const down = (d: Device) => (e: PointerEvent<SVGGElement>) => { if (!onMove) return; const [x, y] = point(e); drag.current = { id: d.id, dx: d.x - x, dy: d.y - y, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => { const g = drag.current; if (!g || !onMove) return; const [x, y] = point(e), d = at(g.id)!; const nx = clamp(x + g.dx, 40, W - 40), ny = clamp(y + g.dy, 34, h - 60); if (g.moved || Math.hypot(nx - d.x, ny - d.y) > 4) { g.moved = true; onMove(g.id, nx, ny) } }
  const up = () => { setTimeout(() => { drag.current = null }) }
  const key = (d: Device) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDevice?.(d.id) }
    const k: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }, m = k[e.key]
    if (m && onMove) { e.preventDefault(); onMove(d.id, clamp(d.x + m[0], 40, W - 40), clamp(d.y + m[1], 34, h - 60)) }
  }
  return (
    <div className="topo-scroll">
      <svg ref={svg} className="topo" viewBox={`0 0 ${W} ${h}`} role="group" aria-label={label} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { if (e.target === svg.current) onBackground?.() }}>
        {topo.links.map((l) => {
          const a = at(l.a[0]), b = at(l.b[0]); if (!a || !b) return null
          const ia = a.ifaces.find((i) => i.id === l.a[1])!, s = net.device(a.id) ? net.linkState(net.device(a.id)!, ia) : { up: false }
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / len, uy = (b.y - a.y) / len
          const port = (d: Device, id: string, sx: number, sy: number) => { const off = Math.min(len * 0.6, sy > 0.4 ? 84 : 50); return <text key={d.id} className="topo-port" x={d.x + sx * off - sy * 11} y={d.y + sy * off + (Math.abs(ux) > 0.8 ? -6 : 4)} textAnchor="middle">{id}</text> }
          const showPort = (d: Device) => !['pc', 'laptop', 'server'].includes(d.type) && !(d.type === 'ap' || d.type === 'hub')
          const name = `Cable ${a.name} to ${b.name}, ${s.up ? 'up' : 'down'}`
          return (
            <g key={l.id} className={`topo-link ${s.up ? 'up' : 'down'} ${ia.radio ? 'radio' : ''} ${selectedLink === l.id ? 'selected' : ''} ${now.some((h) => h.link === l.id) ? 'busy' : ''}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
              {onLink && <line className="hit" x1={a.x} y1={a.y} x2={b.x} y2={b.y} role="button" tabIndex={0} aria-label={name} onClick={() => onLink(l.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onLink(l.id) } }} />}
              {showPort(a) && port(a, l.a[1], ux, uy)}{showPort(b) && port(b, l.b[1], -ux, -uy)}
            </g>
          )
        })}
        {topo.devices.map((d) => {
          const I = ICON[d.type], nd = net.device(d.id) ?? d, ips = d.ifaces.map((i) => net.addr(nd, nd.ifaces.find((x) => x.id === i.id) ?? i)).filter((x) => !!x).map((x) => `${x.ip}/${x.prefix}`).concat(net.six.active ? nd.ifaces.flatMap((i) => net.six.addrs(nd, i).slice(1, 2).map((a) => (d.v6?.auto ? `${short6(network6(a.ip, a.prefix))}/${a.prefix} auto` : `${short6(a.ip)}/${a.prefix}`))) : []), act = !!onDevice
          return (
            <g key={d.id} data-dev={d.id} transform={`translate(${d.x} ${d.y})`} className={`topo-dev t-${d.type} ${selected === d.id ? 'selected' : ''} ${pending === d.id ? 'pending' : ''} ${busy.has(d.id) ? 'busy' : ''} ${dropped.has(d.id) ? 'dropped' : ''} ${act ? 'act' : ''}`}
              {...(act ? { role: 'button', tabIndex: 0, 'aria-label': `${d.name}, ${DEVICE_LABEL[d.type]}${ips.length ? `, ${ips.join(' and ')}` : ''}`, 'aria-pressed': selected === d.id, onKeyDown: key(d), onClick: () => { if (!drag.current?.moved) onDevice!(d.id) } } : {})} onPointerDown={down(d)}>
              <rect x={-29} y={-23} width={58} height={46} rx={7} />
              <I x={-13} y={-13} width={26} height={26} strokeWidth={1.6} />
              <text className="topo-name" y={39} textAnchor="middle">{d.name}</text>
              {ips.slice(0, 3).map((x, i) => <text key={i} className="topo-ip" y={54 + i * 13} textAnchor="middle">{x}</text>)}
            </g>
          )
        })}
        {hops.map((h, i) => {
          const a = at(h.dev), b = at(h.to!); if (!a || !b) return null
          return <g key={`${h.t}-${i}-${h.dev}-${h.to}`} className={`topo-packet k-${frameKind(h.frame)}`} style={{ '--x1': `${a.x}px`, '--y1': `${a.y}px`, '--x2': `${b.x}px`, '--y2': `${b.y}px` } as CSSProperties}><rect x={-21} y={-11} width={42} height={22} rx={5} /><text y={4} textAnchor="middle">{frameTag(h.frame)}</text></g>
        })}
        {children}
      </svg>
    </div>
  )
}

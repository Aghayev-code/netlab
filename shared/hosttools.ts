/** Models behind the figures of module 6: what a host does with its three values, which setting survives a restart, blocks that can be written as one route, fragments. */
import { fmtIp, parseIp, sameSubnet as same } from './ip.ts'

const sameSubnet = (a: string, b: string, p: number) => same(parseIp(a)!, parseIp(b)!, p)

// ---- the decision of a host. The cable is always 10.1.5.0/24 with router .1; the learner sets the PC.
export interface HostSettings { ip: string; prefix: number; gw: string; proxy: boolean }
export const TARGETS = ['10.1.5.90', '10.1.5.210', '10.1.7.9', '198.51.100.7'] as const
export type Outcome = 'ok' | 'detour' | 'noarp' | 'nogw' | 'noreply'
export interface View { target: string; local: boolean; asks: string | null; out: Outcome }
const ROUTER = '10.1.5.1', onCable = (ip: string) => sameSubnet(ip, ROUTER, 24)
export function hostView(s: HostSettings): View[] {
  return TARGETS.map((target) => {
    const local = sameSubnet(s.ip, target, s.prefix)
    if (!local && (!s.gw || !sameSubnet(s.ip, s.gw, s.prefix))) return { target, local, asks: null, out: 'nogw' }
    const asks = local ? target : s.gw
    const answered = asks === ROUTER || (onCable(target) && asks === target) || (s.proxy && !onCable(asks))
    if (!answered) return { target, local, asks, out: 'noarp' }
    // the other side always has correct settings: its reply ends on this cable only if the address of the PC belongs here
    if (!onCable(s.ip)) return { target, local, asks, out: 'noreply' }
    return { target, local, asks, out: !local && onCable(target) ? 'detour' : 'ok' }
  })
}

// ---- running and stored configuration
export type System = 'linux' | 'windows' | 'router'
export interface Conf { now: string[]; stored: string[] }
const OLD = '192.168.1.20/24', NEW = '10.83.10.20/24'
export const startConf = (): Conf => ({ now: [OLD], stored: [OLD] })
const add = (l: string[], x: string) => (l.includes(x) ? l : [...l, x])
export const CONF_STEPS: Record<System, { cmd: string; run: (c: Conf) => Conf }[]> = {
  linux: [
    { cmd: 'ip addr add 10.83.10.20/24 dev eth0', run: (c) => ({ ...c, now: add(c.now, NEW) }) },
    { cmd: 'nano /etc/netplan/01-lan.yaml', run: (c) => ({ ...c, stored: [NEW] }) },
    { cmd: 'netplan apply', run: (c) => ({ ...c, now: c.stored }) },
  ],
  windows: [
    { cmd: 'New-NetIPAddress 10.83.10.20 … -PolicyStore ActiveStore', run: (c) => ({ ...c, now: add(c.now, NEW) }) },
    { cmd: 'New-NetIPAddress 10.83.10.20 …', run: (c) => ({ now: add(c.now, NEW), stored: add(c.stored, NEW) }) },
    { cmd: 'Remove-NetIPAddress 192.168.1.20', run: (c) => ({ now: c.now.filter((x) => x !== OLD), stored: c.stored.filter((x) => x !== OLD) }) },
  ],
  router: [
    { cmd: 'ip address 10.83.10.20 255.255.255.0', run: (c) => ({ ...c, now: [NEW] }) },
    { cmd: 'copy running-config startup-config', run: (c) => ({ ...c, stored: c.now }) },
  ],
}
export const restart = (c: Conf): Conf => ({ now: c.stored, stored: c.stored })

// ---- an address plan: how many lines do the other sites need?
/** Fewest prefixes that cover exactly these /24 networks. */
export function mergeBlocks(nets: string[]): string[] {
  let l = [...new Set(nets)].map((n) => ({ n: parseIp(n)!, p: 24 })).sort((a, b) => a.n - b.n)
  for (let again = true; again;) {
    again = false; const out: typeof l = []
    for (const x of l) { const y = out.at(-1), size = 2 ** (32 - x.p); if (y && y.p === x.p && y.n + size === x.n && y.n % (size * 2) === 0) { out.pop(); out.push({ n: y.n, p: x.p - 1 }); again = true } else out.push(x) }
    l = out
  }
  return l.map((x) => `${fmtIp(x.n)}/${x.p}`)
}
export const SITES = ['Baku', 'Ganja', 'Sumgait'] as const
export const USES = ['office', 'phones', 'servers', 'guests', 'management'] as const
/** The order in which the networks were requested over the years: [site, use]. */
const REQUESTS: [number, number][] = [[0, 0], [1, 0], [0, 2], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 2], [1, 3], [2, 3]]
export function addressPlan(kind: 'requests' | 'hierarchy', n: number) {
  const nets = REQUESTS.slice(0, n).map(([site, use], i) => ({ site, use, net: kind === 'requests' ? `10.80.${i}.0` : `10.${81 + site}.${[10, 20, 30, 40, 99][use]}.0` }))
  const routes = SITES.map((_, s) => { const own = nets.filter((x) => x.site === s).map((x) => x.net); return !own.length ? [] : kind === 'hierarchy' ? [`10.${81 + s}.0.0/16`] : mergeBlocks(own) })
  return { nets, routes }
}

// ---- fragments
export interface Fragment { data: number; offset: number; mf: 0 | 1; size: number }
export function fragments(data: number, mtu: number): Fragment[] {
  const max = Math.floor((mtu - 20) / 8) * 8, out: Fragment[] = []
  if (data + 20 <= mtu) return [{ data, offset: 0, mf: 0, size: data + 20 }]
  for (let at = 0; at < data; at += max) { const n = Math.min(max, data - at); out.push({ data: n, offset: at / 8, mf: at + n < data ? 1 : 0, size: n + 20 }) }
  return out
}

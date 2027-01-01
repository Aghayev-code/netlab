import type { Device, DeviceType, Iface, Link, Topology } from './types.ts'

export const DEVICE_LABEL: Record<DeviceType, string> = {
  pc: 'Computer', laptop: 'Laptop (Wi-Fi)', server: 'Server', switch: 'Switch', hub: 'Hub', router: 'Router', firewall: 'Firewall', ap: 'Access point',
}
export const isHost = (d: Device) => d.type === 'pc' || d.type === 'laptop' || d.type === 'server'
export const isRouter = (d: Device) => d.type === 'router' || d.type === 'firewall'
/** Does a trunk carry this VLAN? `list` as in "10,20-30"; undefined means every VLAN. */
export const inVlanList = (list: string | undefined, vlan: number) => list === undefined || list.split(',').some((x) => { const [a, b = a] = x.split('-').map(Number); return vlan >= a && vlan <= b })
export const validVlanList = (s: string) => /^\d{1,4}(-\d{1,4})?(,\d{1,4}(-\d{1,4})?)*$/.test(s) && s.split(/[,-]/).every((n) => +n >= 1 && +n <= 4094)
export const isBridge = (d: Device) => d.type === 'switch' || d.type === 'ap'

const PORTS: Record<DeviceType, string[]> = {
  pc: ['eth0'], laptop: ['wlan0'], server: ['eth0'], hub: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  switch: Array.from({ length: 8 }, (_, i) => `fa0/${i + 1}`), router: ['g0/0', 'g0/1', 'g0/2', 'g0/3'],
  firewall: ['inside', 'outside', 'dmz'], ap: ['eth0', ...Array.from({ length: 6 }, (_, i) => `wl${i + 1}`)],
}

/** MAC addresses are derived from device number and port, with the locally administered bit set (02-…). */
const macFor = (n: number, port: number) => ['02', '00', '5E', (n >> 8) & 255, n & 255, port + 1].map((x) => (typeof x === 'string' ? x : x.toString(16).padStart(2, '0').toUpperCase())).join(':')

export function makeDevice(type: DeviceType, id: string, n: number, x: number, y: number, extra: Partial<Device> = {}): Device {
  const ifaces: Iface[] = PORTS[type].map((p, i) => ({
    id: p, mac: macFor(n, i), up: true,
    ...(type === 'switch' ? { mode: 'access' as const, vlan: 1 } : {}),
    ...(p.startsWith('wl') ? { radio: true } : {}),
  }))
  return { id, type, name: id, x, y, ifaces, ...(type === 'pc' || type === 'laptop' ? { os: 'windows' as const } : type === 'server' ? { os: 'linux' as const } : {}), ...(isRouter({ type } as Device) ? { routes: [] } : {}), ...(type === 'firewall' ? { acl: [] } : {}), ...extra }
}

export const subIface = (d: Device, parent: string, vlan: number): Iface => ({ id: `${parent}.${vlan}`, mac: d.ifaces.find((i) => i.id === parent)!.mac, up: true, parent, vlan })

export function freeIface(t: Topology, d: Device, radio: boolean): Iface | undefined {
  const used = new Set(t.links.flatMap((l) => [l.a, l.b]).filter(([dev]) => dev === d.id).map(([, i]) => i))
  return d.ifaces.find((i) => !i.parent && !used.has(i.id) && !!i.radio === radio)
}

/** Connect two devices on their first free matching ports, or explain why that is impossible. */
export function connect(t: Topology, aId: string, bId: string): { link?: Link; error?: string } {
  const a = t.devices.find((d) => d.id === aId), b = t.devices.find((d) => d.id === bId)
  if (!a || !b || a === b) return { error: 'Pick two different devices.' }
  if (t.links.some((l) => (l.a[0] === aId && l.b[0] === bId) || (l.a[0] === bId && l.b[0] === aId))) return { error: `${a.name} and ${b.name} are already connected.` }
  const radio = a.type === 'laptop' || b.type === 'laptop'
  if (radio && a.type !== 'ap' && b.type !== 'ap') return { error: 'This laptop only has a Wi-Fi adapter: connect it to an access point.' }
  const ia = freeIface(t, a, radio), ib = freeIface(t, b, radio)
  if (!ia || !ib) return { error: `${(!ia ? a : b).name} has no free ${radio ? 'radio slot' : 'port'}.` }
  let n = t.links.length + 1
  while (t.links.some((l) => l.id === `l${n}`)) n++
  return { link: { id: `l${n}`, a: [a.id, ia.id], b: [b.id, ib.id] } }
}

// ---- compact builder used by labs, presets and tests
type Spec = Partial<Omit<Device, 'ifaces'>> & { ip?: string; ips?: Record<string, string>; ports?: Record<string, Partial<Iface>>; subs?: Record<string, string> }
export class Builder {
  t: Topology = { devices: [], links: [] }
  add(type: DeviceType, id: string, x: number, y: number, spec: Spec = {}): this {
    const { ip, ips, ports, subs, ...rest } = spec
    const d = makeDevice(type, id, this.t.devices.length + 1, x, y, rest)
    const set = (ifId: string, cidr: string) => { const i = d.ifaces.find((f) => f.id === ifId)!; const [a, p] = cidr.split('/'); i.ip = a; i.prefix = +p }
    if (ip) set(d.ifaces[0].id, ip)
    for (const [k, v] of Object.entries(ips ?? {})) set(k, v)
    for (const [k, v] of Object.entries(subs ?? {})) { d.ifaces.push(subIface(d, k.split('.')[0], +k.split('.')[1])); set(k, v) }
    for (const [k, v] of Object.entries(ports ?? {})) Object.assign(d.ifaces.find((f) => f.id === k)!, v)
    this.t.devices.push(d)
    return this
  }
  /** "PC1 SW1" or "PC1:eth0 R1:g0/1" */
  wire(...pairs: string[]): this {
    for (const p of pairs) {
      const [l, r] = p.split(' ').map((s) => { const k = s.indexOf(':'); return k < 0 ? [s] : [s.slice(0, k), s.slice(k + 1)] })
      const res = connect(this.t, l[0], r[0])
      if (!res.link) throw new Error(`${p}: ${res.error}`)
      if (l[1]) res.link.a[1] = l[1]
      if (r[1]) res.link.b[1] = r[1]
      this.t.links.push(res.link)
    }
    return this
  }
  /** The cable of `dev` is damaged; frames towards `to` arrive broken. */
  noise(dev: string, to: string): this { const l = this.t.links.find((x) => [x.a[0], x.b[0]].includes(dev) && [x.a[0], x.b[0]].includes(to))!; l.noise = l.a[0] === to ? 'a' : 'b'; return this }
  done(): Topology { return this.t }
}
export const net = () => new Builder()

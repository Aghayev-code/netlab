export type DeviceType = 'pc' | 'laptop' | 'server' | 'switch' | 'hub' | 'router' | 'firewall' | 'ap'
export interface Iface {
  id: string; mac: string; up: boolean; ip?: string; prefix?: number
  mode?: 'access' | 'trunk'; vlan?: number // switch ports
  radio?: boolean
}
export interface Route { dest: string; nextHop: string } // dest in CIDR
export interface AclRule { action: 'permit' | 'deny'; proto: 'any' | 'icmp' | 'tcp' | 'udp'; src: string; dst: string; port?: number }
export interface DhcpPool { start: string; end: string; prefix: number; gateway?: string; dns?: string }
export interface Device {
  id: string; type: DeviceType; name: string; x: number; y: number; ifaces: Iface[]
  os?: 'windows' | 'linux'
  gateway?: string; dns?: string; dhcp?: boolean
  routes?: Route[]; acl?: AclRule[]
  services?: { http?: boolean; ssh?: boolean; dns?: Record<string, string>; dhcp?: DhcpPool }
  wifi?: { ssid: string; key: string }
}
export interface Link { id: string; a: [string, string]; b: [string, string] }
export interface Topology { devices: Device[]; links: Link[] }

export type AppData =
  | { dns: { name: string; answer?: string; rcode?: 'NOERROR' | 'NXDOMAIN' } }
  | { dhcp: { op: 'DISCOVER' | 'OFFER' | 'REQUEST' | 'ACK'; mac: string; yiaddr?: string; prefix?: number; gateway?: string; dns?: string; server?: string } }
  | { http: string }
export interface IpPacket {
  src: string; dst: string; ttl: number; proto: 'ICMP' | 'TCP' | 'UDP'
  icmp?: { type: 'echo-request' | 'echo-reply' | 'time-exceeded' | 'unreachable'; code?: 'net' | 'host' | 'port' | 'admin'; seq: number }
  sport?: number; dport?: number; flags?: string; data?: AppData
}
export interface Arp { op: 'request' | 'reply'; sip: string; smac: string; tip: string; tmac?: string }
export interface Frame { uid: number; src: string; dst: string; vlan?: number; arp?: Arp; ip?: IpPacket }

/** One thing that happened. Steps with the same `t` happen at the same moment. */
export interface TraceStep {
  t: number; dev: string; layer: 1 | 2 | 3 | 4 | 7
  kind: 'hop' | 'learn' | 'forward' | 'flood' | 'ignore' | 'drop' | 'route' | 'arp' | 'deliver' | 'info'
  text: string; link?: string; to?: string; frame?: Frame
}
export interface OpResult { ok: boolean; reason: string; code: string; from?: string; ttl?: number; hops?: number; answer?: string; trace: TraceStep[] }

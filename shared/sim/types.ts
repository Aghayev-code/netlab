export type DeviceType = 'pc' | 'laptop' | 'server' | 'switch' | 'hub' | 'router' | 'firewall' | 'ap'
/** Fixed speed and duplex mode of a port; undefined = auto-negotiation. */
export type Phy = '100full' | '100half' | '10half'
export interface Iface {
  id: string; mac: string; up: boolean; ip?: string; prefix?: number
  mode?: 'access' | 'trunk'; vlan?: number // switch ports
  allowed?: string; native?: number // trunk: "10,20-30" (undefined = all) and the untagged VLAN (default 1)
  isolated?: boolean // protected port: no traffic to other isolated ports of the same switch
  trusted?: boolean // DHCP snooping: server messages may enter here
  radio?: boolean
  parent?: string // router sub-interface: tagged with `vlan` on the parent port
  mtu?: number // IP MTU, default 1500
  phy?: Phy
  helper?: string // DHCP relay target
  vrrp?: { ip: string; priority: number; track?: string } // shared gateway address; `track`: priority falls by 30 while that interface is down
  ip6?: string // IPv6 address with prefix, e.g. 2001:db8:1::1/64; fe80::1/64 sets the link-local address alone
  ra?: 'on' | 'high' // router: send router advertisements, with normal or high preference
  desc?: string // description, for people only
  cost?: number; area?: number; passive?: boolean // OSPF; `cost` is also the Spanning Tree path cost of a switch port
}
export interface Route { dest: string; nextHop: string; distance?: number } // dest in CIDR; nextHop may be "null0"; distance default 1
export interface AclRule { action: 'permit' | 'deny'; proto: 'any' | 'icmp' | 'tcp' | 'udp'; src: string; dst: string; port?: number }
export interface DhcpPool { start: string; end: string; prefix: number; gateway?: string; dns?: string }
export interface NatStatic { ext: string; extPort?: number; int: string; intPort?: number }
export interface Nat { outside: string; overload: boolean; statics: NatStatic[] }
/** Certificate of a web server. `public`: issued by an authority that every client knows. */
export interface Cert { name: string; issuer: 'public' | 'self'; expired?: boolean }
export interface HostRule { action: 'allow' | 'deny'; proto?: 'tcp' | 'udp'; port: number; src: string } // src: "any", or an IPv4 or IPv6 address or network
/** Access to the device itself. Secrets are kept as a checksum, passwords as they were typed: the difference is part of the lesson. */
export interface Admin { enable?: { kind: 'password' | 'secret'; value: string }; users?: { name: string; kind: 'password' | 'secret'; value: string }[]; domain?: string; rsa?: number; vty?: { login?: 'line' | 'local'; input?: 'ssh' | 'telnet' | 'all' | 'none'; password?: string } }
export interface Device {
  id: string; type: DeviceType; name: string; x: number; y: number; ifaces: Iface[]
  os?: 'windows' | 'linux'
  gateway?: string; dns?: string; dhcp?: boolean
  snooping?: boolean // switch: DHCP server messages only from trusted ports
  routes?: Route[]; acl?: AclRule[]
  services?: { http?: boolean; ssh?: boolean; dns?: Record<string, string>; dhcp?: DhcpPool; pools?: DhcpPool[]; reserved?: Record<string, string>; https?: Cert } // pools: further subnets served through a relay; reserved: MAC → address
  wifi?: { ssid: string; key: string }
  nat?: Nat
  v6?: { auto?: boolean; gateway?: string; routes?: { dest: string; nextHop: string }[]; raGuard?: boolean; routing?: boolean } // present = the device uses IPv6; auto: configure from router advertisements; raGuard: switch, advertisements only from trusted ports
  ospf?: { originate?: boolean; rid?: string; networks?: { net: string; wild: string; area: number }[] } // networks: only matching interfaces take part; undefined = all
  vlans?: Record<string, string> // switch: names of the VLANs that were created
  admin?: Admin
  startup?: string // saved configuration, see ios.ts; undefined = as delivered
  hostfw?: { on: boolean; rules: HostRule[] } // Linux host: firewall for incoming connections, first match wins, the rest is dropped
  stp?: number // bridge priority; undefined = Spanning Tree switched off
}
export interface Link { id: string; a: [string, string]; b: [string, string]; noise?: 'a' | 'b' } // noise: a damaged cable, frames towards this end arrive broken
export interface Topology { devices: Device[]; links: Link[] }

export type AppData =
  | { dns: { name: string; answer?: string; rcode?: 'NOERROR' | 'NXDOMAIN' } }
  | { dhcp: { op: 'DISCOVER' | 'OFFER' | 'REQUEST' | 'ACK'; mac: string; yiaddr?: string; prefix?: number; gateway?: string; dns?: string; server?: string; giaddr?: string } }
  | { http: string }
export interface IpPacket {
  src: string; dst: string; ttl: number; proto: 'ICMP' | 'TCP' | 'UDP'
  icmp?: { type: 'echo-request' | 'echo-reply' | 'time-exceeded' | 'unreachable'; code?: 'net' | 'host' | 'port' | 'admin' | 'frag'; seq: number; about?: { proto: string; dst: string } }
  size?: number; df?: boolean
  nd?: { op: 'RS' | 'RA' | 'NS' | 'NA'; target?: string; mac?: string; prefix?: string; high?: boolean } // IPv6 neighbour discovery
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
export interface OpResult { ok: boolean; reason: string; code: string; from?: string; ttl?: number; hops?: number; answer?: string; answers?: string[]; trace: TraceStep[] }

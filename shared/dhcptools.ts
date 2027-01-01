/** The life of one lease: when the client asks, whom it asks, and what an outage of the server does to it. Times in minutes since the lease was obtained. */
export type Ask = { at: number; how: 'own' | 'all'; ok: boolean }
export type Life = { t1: number; t2: number; asks: Ask[]; renewed: number | null; lost: number | null }
/** Retries follow RFC 2131: half of the time left until T2 (or until the end), but never less than one minute. */
export function life(lease: number, down: number, up: number): Life {
  const t1 = lease / 2, t2 = lease * 0.875, asks: Ask[] = []
  for (let t = t1, guard = 0; t < lease && guard < 60; guard++) {
    const how = t < t2 ? 'own' as const : 'all' as const, ok = t < down || t >= up
    asks.push({ at: t, how, ok }); if (ok) return { t1, t2, asks, renewed: t, lost: null }
    const end = how === 'own' ? t2 : lease, next = t + Math.max(1, (end - t) / 2)
    t = how === 'own' && (next >= t2 || t2 - next < 1) ? t2 : next
  }
  return { t1, t2, asks, renewed: null, lost: lease }
}
export const clock = (m: number) => { const s = Math.round(m); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

/** One Discover on its way through a relay, and the place where each fault ends it. */
export const RELAY_FAULTS = ['none', 'norelay', 'helper', 'scope', 'full', 'back'] as const
export type RelayFault = (typeof RELAY_FAULTS)[number]
export type Hop = { at: 'client' | 'router-in' | 'router-out' | 'server' | 'server-out' | 'back' | 'done'; src: string; dst: string; giaddr: string; what: 'Discover' | 'Offer' }
const C = '10.0.20.1', SV = '10.0.99.5', WRONG = '10.0.99.6', BC = '255.255.255.255'
export function relayPath(f: RelayFault): { hops: Hop[]; seen: [client: boolean, relay: boolean, server: boolean]; offer: boolean } {
  const dst = f === 'helper' ? WRONG : SV
  const all: Hop[] = [
    { at: 'client', src: '0.0.0.0', dst: BC, giaddr: '0.0.0.0', what: 'Discover' }, { at: 'router-in', src: '0.0.0.0', dst: BC, giaddr: '0.0.0.0', what: 'Discover' },
    { at: 'router-out', src: C, dst, giaddr: C, what: 'Discover' }, { at: 'server', src: C, dst: SV, giaddr: C, what: 'Discover' },
    { at: 'server-out', src: SV, dst: C, giaddr: C, what: 'Offer' }, { at: 'back', src: SV, dst: C, giaddr: C, what: 'Offer' }, { at: 'done', src: C, dst: BC, giaddr: C, what: 'Offer' },
  ]
  const n = { none: 7, norelay: 2, helper: 3, scope: 4, full: 4, back: 5 }[f]
  return { hops: all.slice(0, n), seen: [true, n >= 3, n >= 4], offer: n >= 5 }
}

/** Lines of a real Kea 2.4 server, each with what a capture on the server showed at the same time. */
export type LogCase = { id: string; log: string[]; wire: string[]; cause: LogCause; }
export const LOG_CAUSES = ['fine', 'scope', 'full', 'busy', 'moved', 'path'] as const
export type LogCause = (typeof LOG_CAUSES)[number]
export const LOG_CASES: LogCase[] = [
  { id: 'A', cause: 'scope', log: ['DHCP4_PACKET_NAK_0001 tid=0x648ba101: failed to select a subnet for incoming packet, src 10.70.99.1, type DHCPDISCOVER', 'DHCP4_PACKET_NAK_0001 tid=0x648ba101: failed to select a subnet for incoming packet, src 10.70.99.1, type DHCPDISCOVER'], wire: ['0.000  10.70.99.1 → 10.70.99.5  Discover', '2.052  10.70.99.1 → 10.70.99.5  Discover'] },
  { id: 'B', cause: 'busy', log: ['DHCP4_LEASE_ALLOC tid=0x7d6a6e04: lease 10.70.20.100 has been allocated for 3600 seconds', 'DHCP4_DECLINE_LEASE Received DHCPDECLINE for addr 10.70.20.100 … The lease will be unavailable for 86400 seconds.', 'DHCP4_LEASE_ALLOC tid=0xa537d401: lease 10.70.20.101 has been allocated for 3600 seconds'], wire: ['0.000  Discover', '0.001  Offer', '0.040  Request', '0.041  ACK', '0.136  Decline', '2.200  Discover', '2.201  Offer', '2.256  Request', '2.257  ACK'] },
  { id: 'C', cause: 'full', log: ['ALLOC_ENGINE_V4_ALLOC_FAIL_SUBNET tid=0xf00de71b: failed to allocate an IPv4 lease in the subnet 10.70.20.0/24, subnet-id 20', 'ALLOC_ENGINE_V4_ALLOC_FAIL tid=0xf00de71b: failed to allocate an IPv4 address after 1 attempt(s)'], wire: ['0.000  10.70.99.1 → 10.70.99.5  Discover', '2.048  10.70.99.1 → 10.70.99.5  Discover'] },
  { id: 'D', cause: 'path', log: [], wire: [] },
  { id: 'E', cause: 'moved', log: ['DHCP4_INIT_REBOOT tid=0xf66df31d: client is in INIT-REBOOT state and requests address 10.70.30.55', 'DHCP4_LEASE_ADVERT tid=0x303b5234: lease 10.70.20.100 will be advertised', 'DHCP4_LEASE_ALLOC tid=0x303b5234: lease 10.70.20.100 has been allocated for 3600 seconds'], wire: ['0.000  Request', '0.001  NAK', '0.004  Discover', '0.004  Offer', '0.004  Request', '0.005  ACK'] },
  { id: 'F', cause: 'fine', log: ['DHCP4_LEASE_ADVERT tid=0x8e9c2f0f: lease 10.70.20.60 will be advertised', 'DHCP4_LEASE_ALLOC tid=0x8e9c2f0f: lease 10.70.20.60 has been allocated for 3600 seconds'], wire: ['0.000  Discover', '0.001  Offer', '0.028  Request', '0.029  ACK'] },
]

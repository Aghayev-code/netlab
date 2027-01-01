/** Logic behind the figures of module 10: port modes, the tag on its way, VLANs on a chain of trunks. */
export const MODES = ['access', 'trunk', 'fixed', 'auto', 'desirable'] as const
export type Mode = (typeof MODES)[number]
export type Outcome = 'access' | 'trunk' | 'mismatch'
/** `fixed` is a trunk that does not negotiate (nonegotiate): it forwards tagged but says nothing to the other side. */
export function portResult(a: Mode, b: Mode): { a: 'access' | 'trunk'; b: 'access' | 'trunk'; link: Outcome } {
  const side = (me: Mode, other: Mode): 'access' | 'trunk' => (me === 'access' ? 'access' : me === 'trunk' || me === 'fixed' ? 'trunk' : me === 'auto' ? (other === 'trunk' || other === 'desirable' ? 'trunk' : 'access') : other === 'access' || other === 'fixed' ? 'access' : 'trunk')
  const x = side(a, b), y = side(b, a)
  return { a: x, b: y, link: x !== y ? 'mismatch' : x }
}

export const FAULTS = ['none', 'port', 'database', 'allowed', 'native'] as const
export type Fault = (typeof FAULTS)[number]
export type Spot = 'pc1' | 'sw1' | 'cable1' | 'sw2' | 'cable2' | 'sw3' | 'pc2'
export interface Stop { at: Spot; vlan: number | null; tag: number | null; end?: Fault | 'there' }
/** PC1 (VLAN 10 on SW1) sends to PC2 (VLAN 10 on SW3); SW2 only passes it on. */
export function journey(fault: Fault): Stop[] {
  const out: Stop[] = [{ at: 'pc1', vlan: null, tag: null }]; let v = fault === 'port' ? 1 : 10
  const sw = (at: Spot) => out.push({ at, vlan: v, tag: null }), native = (sw: 1 | 2 | 3) => (fault === 'native' && sw === 1 ? 10 : 1)
  const wire = (at: Spot, from: 1 | 2, to: 2 | 3) => { const tag = v === native(from) ? null : v; out.push({ at, vlan: null, tag }); v = tag ?? native(to) }
  sw('sw1'); wire('cable1', 1, 2); sw('sw2')
  if (fault === 'database') { out.at(-1)!.end = 'database'; return out }
  if (fault === 'allowed') { out.at(-1)!.end = 'allowed'; return out }
  wire('cable2', 2, 3); sw('sw3')
  if (v !== 10) { out.at(-1)!.end = fault; return out }
  out.push({ at: 'pc2', vlan: null, tag: null, end: 'there' }); return out
}

/** CORE has the gateways of all VLANs. Trunks: 0 CORE–SW-B, 1 SW-B–SW-C, 2 CORE–SW-D. */
export const NAMES = ['SW-B', 'SW-C', 'SW-D'] as const, VLANS = [10, 20, 30] as const
export const TRUNKS = ['CORE – SW-B', 'SW-B – SW-C', 'CORE – SW-D'] as const
export const needed = (members: number[][]): number[][] => [VLANS.filter((v) => members[0].includes(v) || members[1].includes(v)), VLANS.filter((v) => members[1].includes(v)), VLANS.filter((v) => members[2].includes(v))]
export function prune(members: number[][], allowed: number[][]) {
  const n = needed(members), missing = n.map((x, i) => x.filter((v) => !allowed[i].includes(v))), extra = allowed.map((x, i) => x.filter((v) => !n[i].includes(v)))
  const reach = (sw: number, v: number) => (sw === 2 ? allowed[2] : allowed[0]).includes(v) && (sw !== 1 || allowed[1].includes(v))
  return { needed: n, missing, extra, cut: members.flatMap((m, i) => m.filter((v) => !reach(i, v)).map((v) => ({ sw: NAMES[i], v }))) }
}

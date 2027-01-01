/** Logic behind the figures of module 3: one fault searched in three ways, and a fault that is narrowed down by evidence. */
export const TESTS = ['link', 'neighbour', 'ping', 'port', 'cert', 'page'] as const
export type Test = (typeof TESTS)[number]
export type Way = 'up' | 'down' | 'half'
/** Tests are made from index 0 (cable) to 5 (page). A fault at k makes test k and everything above it fail. */
export function hunt(way: Way, fault: number): { test: Test; ok: boolean }[] {
  const out: { test: Test; ok: boolean }[] = [], run = (i: number) => { const ok = i < fault; out.push({ test: TESTS[i], ok }); return ok }
  if (way === 'up') { for (let i = 0; i < TESTS.length; i++) if (!run(i)) break }
  else if (way === 'down') { for (let i = TESTS.length - 1; i >= 0; i--) if (run(i)) break }
  else { let lo = 0, hi = TESTS.length - 1; for (let i = 2; lo <= hi; i = (lo + hi) >> 1) { if (run(i)) lo = i + 1; else hi = i - 1 } }
  return out
}
export const average = (way: Way) => TESTS.reduce((n, _, k) => n + hunt(way, k).length, 0) / TESTS.length

export type Cause = 'cable' | 'vlan' | 'gateway' | 'dns' | 'filter' | 'stopped' | 'expired' | 'broken'
export const CAUSES: { id: Cause; layer: number }[] = [{ id: 'cable', layer: 1 }, { id: 'vlan', layer: 2 }, { id: 'gateway', layer: 3 }, { id: 'filter', layer: 4 }, { id: 'stopped', layer: 4 }, { id: 'expired', layer: 6 }, { id: 'dns', layer: 7 }, { id: 'broken', layer: 7 }]
export const PROBES = ['link', 'arp', 'number', 'name', 'port', 'page'] as const
export type Probe = (typeof PROBES)[number]
/** Short code of the result of every test for every cause. */
const SEE: Record<Cause, Record<Probe, string>> = {
  cable: { link: 'down', arp: 'none', number: 'none', name: 'none', port: 'none', page: 'none' },
  vlan: { link: 'up', arp: 'none', number: 'none', name: 'none', port: 'none', page: 'none' },
  gateway: { link: 'up', arp: 'ok', number: 'none', name: 'none', port: 'none', page: 'none' },
  filter: { link: 'up', arp: 'ok', number: 'ok', name: 'ok', port: 'none', page: 'none' },
  stopped: { link: 'up', arp: 'ok', number: 'ok', name: 'ok', port: 'refused', page: 'none' },
  expired: { link: 'up', arp: 'ok', number: 'ok', name: 'ok', port: 'ok', page: 'cert' },
  dns: { link: 'up', arp: 'ok', number: 'ok', name: 'none', port: 'ok', page: 'none' },
  broken: { link: 'up', arp: 'ok', number: 'ok', name: 'ok', port: 'ok', page: '500' },
}
export const probe = (c: Cause, p: Probe) => SEE[c][p]
export const left = (c: Cause, done: Probe[]) => CAUSES.filter((x) => done.every((p) => SEE[x.id][p] === SEE[c][p])).map((x) => x.id)
export const CASES: Cause[] = ['stopped', 'vlan', 'dns', 'expired', 'gateway', 'filter', 'broken', 'cable']

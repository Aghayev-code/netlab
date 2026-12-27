/** Three switches without any intelligence of their own: they only do what the rules of a controller say. */
export const HOSTS: Record<string, { ip: string; sw: string }> = { H1: { ip: '10.0.0.1', sw: 's1' }, H2: { ip: '10.0.0.2', sw: 's2' }, WEB: { ip: '10.0.0.3', sw: 's3' } }
/** Port 1 leads to the host, 2 and 3 to the other switches. */
export const PORTS: Record<string, Record<number, string>> = { s1: { 1: 'H1', 2: 's2', 3: 's3' }, s2: { 1: 'H2', 2: 's1', 3: 's3' }, s3: { 1: 'WEB', 2: 's1', 3: 's2' } }
export interface FlowRule { line: number; sw: string; priority: number; in?: number; src?: string; dst?: string; proto?: string; dport?: number; out: number | null; text: string }
export interface FlowPacket { src: string; dst: string; proto: 'tcp' | 'icmp'; dport?: number }
export function parseFlows(text: string): { rules: FlowRule[]; errors: { line: number; text: string }[] } {
  const rules: FlowRule[] = [], errors: { line: number; text: string }[] = []
  text.split('\n').forEach((raw, i) => {
    const line = i + 1, t = raw.replace(/#.*/, '').trim().toLowerCase(); if (!t) return
    const [sw, ...parts] = t.split(/\s+/), r: FlowRule = { line, sw, priority: 0, out: null, text: t }, bad = (m: string) => errors.push({ line, text: m }); let action = false
    if (!PORTS[sw]) return bad(`Begin with a switch: s1, s2 or s3, not “${sw}”.`)
    for (const p of parts) {
      const [k, v] = p.split('='), n = Number(v)
      if (p === 'drop') action = true
      else if (k === 'out' && PORTS[sw][n]) { r.out = n; action = true }
      else if (k === 'in' && PORTS[sw][n]) r.in = n
      else if (k === 'priority' && Number.isInteger(n) && n >= 0 && n <= 65535) r.priority = n
      else if ((k === 'src' || k === 'dst') && Object.values(HOSTS).some((h) => h.ip === v)) r[k] = v
      else if (k === 'proto' && (v === 'tcp' || v === 'icmp')) r.proto = v
      else if (k === 'dport' && Number.isInteger(n) && n > 0 && n < 65536) r.dport = n
      else return bad(`“${p}” is not understood here.`)
    }
    if (!action) return bad('An action is missing: out=1, out=2, out=3 or drop.')
    if (r.dport !== undefined && r.proto !== 'tcp') return bad('dport needs proto=tcp.')
    rules.push(r)
  })
  return { rules, errors }
}
export function forward(rules: FlowRule[], p: FlowPacket): { path: string[]; ok: boolean; why: string; used: number[] } {
  let sw = HOSTS[p.src].sw, port = 1; const path = [p.src, sw], used: number[] = [], src = HOSTS[p.src].ip, dst = HOSTS[p.dst].ip
  for (let hop = 0; hop < 8; hop++) {
    const r = rules.filter((x) => x.sw === sw && (x.in ?? port) === port && (x.src ?? src) === src && (x.dst ?? dst) === dst && (x.proto ?? p.proto) === p.proto && (x.dport ?? p.dport) === p.dport).sort((a, b) => b.priority - a.priority || a.line - b.line)[0]
    if (!r) return { path, ok: false, why: `no rule matches on ${sw}, the packet is dropped`, used }
    used.push(r.line)
    if (r.out === null) return { path, ok: false, why: `dropped by line ${r.line} on ${sw}`, used }
    const next = PORTS[sw][r.out]; path.push(next)
    if (HOSTS[next]) return { path, ok: next === p.dst, why: next === p.dst ? 'delivered' : `delivered to the wrong host ${next}`, used }
    port = +Object.entries(PORTS[next]).find(([, v]) => v === sw)![0]; sw = next
  }
  return { path, ok: false, why: 'the packet circles between the switches', used }
}
export const GOALS: { text: string; ok: (r: FlowRule[]) => boolean; packet: FlowPacket }[] = [
  { text: 'H1 reaches H2 by ping', packet: { src: 'H1', dst: 'H2', proto: 'icmp' }, ok: (r) => forward(r, { src: 'H1', dst: 'H2', proto: 'icmp' }).ok },
  { text: 'H2 can answer H1', packet: { src: 'H2', dst: 'H1', proto: 'icmp' }, ok: (r) => forward(r, { src: 'H2', dst: 'H1', proto: 'icmp' }).ok },
  { text: 'H1 opens WEB on port 80, and the way there leads through s2', packet: { src: 'H1', dst: 'WEB', proto: 'tcp', dport: 80 }, ok: (r) => { const x = forward(r, { src: 'H1', dst: 'WEB', proto: 'tcp', dport: 80 }); return x.ok && x.path.includes('s2') } },
  { text: 'The answers of WEB go to H1 directly, without s2', packet: { src: 'WEB', dst: 'H1', proto: 'tcp', dport: 50000 }, ok: (r) => { const x = forward(r, { src: 'WEB', dst: 'H1', proto: 'tcp', dport: 50000 }); return x.ok && !x.path.includes('s2') } },
  { text: 'H2 opens WEB on port 80', packet: { src: 'H2', dst: 'WEB', proto: 'tcp', dport: 80 }, ok: (r) => forward(r, { src: 'H2', dst: 'WEB', proto: 'tcp', dport: 80 }).ok },
  { text: 'H2 does not reach WEB on port 23', packet: { src: 'H2', dst: 'WEB', proto: 'tcp', dport: 23 }, ok: (r) => !forward(r, { src: 'H2', dst: 'WEB', proto: 'tcp', dport: 23 }).ok },
]
export const FLOW_START = `# switch  priority  conditions  action
# port 1 = own host.  s1: 2 = s2, 3 = s3.  s2: 2 = s1, 3 = s3.  s3: 2 = s1, 3 = s2
s1 priority=10 dst=10.0.0.1 out=1
s1 priority=10 dst=10.0.0.2 out=2
s2 priority=10 dst=10.0.0.2 out=1
s3 priority=10 dst=10.0.0.3 out=1`

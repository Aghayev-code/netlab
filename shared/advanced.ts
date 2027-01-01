// Teaching models for module 21: cloud reachability, a small REST interface, a Kubernetes service and availability.

// ---- Cloud: why does the instance not answer?
export interface CloudState { route: 'igw' | 'nat' | 'none'; publicIp: boolean; sg: 'open' | 'office' | 'closed'; aclIn: boolean; aclOut: boolean; service: 'all' | 'local' | 'off' }
export type CloudStep = 'route' | 'publicIp' | 'sg' | 'aclIn' | 'aclOut' | 'service'
export const CLOUD_OK: CloudState = { route: 'igw', publicIp: true, sg: 'office', aclIn: true, aclOut: true, service: 'all' }
/** Result for a client in the office on the Internet, and the first step that stops it. */
export function cloudReach(s: CloudState): { result: 'answer' | 'timeout' | 'refused'; stop?: CloudStep } {
  if (!s.publicIp) return { result: 'timeout', stop: 'publicIp' }
  if (s.route !== 'igw') return { result: 'timeout', stop: 'route' }
  if (!s.aclIn) return { result: 'timeout', stop: 'aclIn' }
  if (s.sg === 'closed') return { result: 'timeout', stop: 'sg' }
  // A refusal is an answer as well: it has to pass the outgoing rules of the stateless list.
  if (!s.aclOut) return { result: 'timeout', stop: 'aclOut' }
  return s.service === 'all' ? { result: 'answer' } : { result: 'refused', stop: 'service' }
}

// ---- REST: a switch with VLANs behind an interface
export interface Vlan { id: number; name: string; ports: string[] }
export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type Token = 'none' | 'read' | 'write'
export const VLANS: Vlan[] = [{ id: 10, name: 'staff', ports: ['gi1', 'gi2'] }, { id: 20, name: 'voice', ports: ['gi3'] }]
export interface Reply { status: number; body?: unknown; vlans: Vlan[]; changed: boolean }
const valid = (v: Partial<Vlan>, part = false): string | undefined => {
  if (!part || v.id !== undefined) if (!Number.isInteger(v.id) || v.id! < 1 || v.id! > 4094) return 'id must be a whole number from 1 to 4094'
  if (v.name !== undefined && (typeof v.name !== 'string' || !v.name.trim())) return 'name must be a text'
  if (!part && v.name === undefined) return 'name is missing'
  if (v.ports !== undefined && (!Array.isArray(v.ports) || v.ports.some((p) => typeof p !== 'string'))) return 'ports must be a list of texts'
}
export function rest(vlans: Vlan[], req: { method: Method; path: string; body?: string; token: Token }): Reply {
  const say = (status: number, body?: unknown, next = vlans): Reply => ({ status, body, vlans: next, changed: JSON.stringify(next) !== JSON.stringify(vlans) })
  if (req.token === 'none') return say(401, { error: 'token missing' })
  const m = req.path.trim().match(/^\/api\/vlans(?:\/(\d+))?\/?$/)
  if (!m) return say(404, { error: 'no such resource' })
  const id = m[1] === undefined ? undefined : +m[1], old = vlans.find((v) => v.id === id)
  if (req.method === 'GET') return id === undefined ? say(200, vlans) : old ? say(200, old) : say(404, { error: `VLAN ${id} does not exist` })
  if (req.token === 'read') return say(403, { error: 'this token may only read' })
  if (req.method === 'POST' ? id !== undefined : id === undefined) return say(405, { error: 'method not allowed here' })
  if (req.method === 'DELETE') return old ? say(204, undefined, vlans.filter((v) => v !== old)) : say(404, { error: `VLAN ${id} does not exist` })
  let b: Partial<Vlan>
  try { b = JSON.parse(req.body || '') } catch { return say(400, { error: 'body is not valid JSON' }) }
  if (typeof b !== 'object' || b === null || Array.isArray(b)) return say(400, { error: 'body must be an object' })
  if (req.method === 'PATCH') {
    if (!old) return say(404, { error: `VLAN ${id} does not exist` })
    if (b.id !== undefined && b.id !== id) return say(409, { error: 'the id cannot be changed' })
    const bad = valid(b, true); if (bad) return say(422, { error: bad })
    const v = { id: old.id, name: b.name ?? old.name, ports: b.ports ?? old.ports }; return say(200, v, vlans.map((x) => (x === old ? v : x)))
  }
  const bad = valid({ ...(req.method === 'PUT' ? { id } : {}), ...b }); if (bad) return say(422, { error: bad })
  if (req.method === 'PUT' && b.id !== undefined && b.id !== id) return say(409, { error: 'the id in the body differs from the path' })
  const v: Vlan = { id: req.method === 'PUT' ? id! : b.id!, name: b.name!, ports: b.ports ?? [] }
  if (req.method === 'POST') return vlans.some((x) => x.id === v.id) ? say(409, { error: `VLAN ${v.id} already exists` }) : say(201, v, [...vlans, v].sort((a, c) => a.id - c.id))
  return old ? say(200, v, vlans.map((x) => (x === old ? v : x))) : say(201, v, [...vlans, v].sort((a, c) => a.id - c.id))
}

// ---- Kubernetes: the way to a service
export interface KubeState { selector: string; label: string; ready: boolean; targetPort: number; listen: number; policy: 'none' | 'shop' | 'other'; cni: 'enforces' | 'ignores' }
export const KUBE_OK: KubeState = { selector: 'db', label: 'db', ready: true, targetPort: 5432, listen: 5432, policy: 'none', cni: 'enforces' }
export type KubeStop = 'label' | 'ready' | 'policy' | 'port'
/** What a pod with the label app=shop experiences when it calls db:5432. */
export function kubeReach(s: KubeState): { endpoints: number; result: 'answer' | 'timeout' | 'refused'; stop?: KubeStop } {
  const hit = s.selector.trim() === s.label.trim(), endpoints = hit && s.ready ? 1 : 0
  if (!endpoints) return { endpoints, result: 'refused', stop: hit ? 'ready' : 'label' }
  if (s.policy === 'other' && s.cni === 'enforces') return { endpoints, result: 'timeout', stop: 'policy' }
  return s.targetPort === s.listen ? { endpoints, result: 'answer' } : { endpoints, result: 'refused', stop: 'port' }
}

// ---- Availability of a chain with redundant links
export interface Part { a: number; copies: number }
/** a in percent; `common` is the share of time, in percent, in which a shared cause takes out all copies of a redundant part. */
export function availability(parts: Part[], common = 0): { each: number[]; total: number; hours: number } {
  const each = parts.map((p) => { const one = p.a / 100; return p.copies < 2 ? one : (1 - (1 - one) ** p.copies) * (1 - common / 100) }), total = each.reduce((x, y) => x * y, 1)
  return { each: each.map((x) => x * 100), total: total * 100, hours: (1 - total) * 8760 }
}

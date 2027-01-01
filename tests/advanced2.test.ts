import { describe, expect, it } from 'vitest'
import { availability, CLOUD_OK, cloudReach, KUBE_OK, kubeReach, rest, VLANS, type Method, type Token } from '../shared/advanced.ts'
import { MORE_SEQUENCES as PROTOCOLS } from '../shared/protocols2.ts'

describe('cloud path', () => {
  const r = (p: object) => cloudReach({ ...CLOUD_OK, ...p })
  it('answers, refuses or stays silent', () => {
    expect(r({})).toEqual({ result: 'answer' }); expect(r({ service: 'local' }).result).toBe('refused'); expect(r({ service: 'off' }).stop).toBe('service')
    for (const p of [{ route: 'nat' }, { route: 'none' }, { publicIp: false }, { aclIn: false }, { aclOut: false }, { sg: 'closed' }]) expect(r(p).result).toBe('timeout')
  })
  it('hides a refusal behind a missing way back', () => { expect(r({ service: 'off', aclOut: false })).toEqual({ result: 'timeout', stop: 'aclOut' }) })
})
describe('REST interface', () => {
  const call = (method: Method, path: string, body?: unknown, token: Token = 'write', vlans = VLANS) => rest(vlans, { method, path, token, body: typeof body === 'string' ? body : JSON.stringify(body) })
  it('reads', () => { expect(call('GET', '/api/vlans').body).toEqual(VLANS); expect(call('GET', '/api/vlans/20').status).toBe(200); expect(call('GET', '/api/vlans/99').status).toBe(404); expect(call('GET', '/vlans').status).toBe(404) })
  it('knows who may do what', () => { expect(call('GET', '/api/vlans', undefined, 'none').status).toBe(401); expect(call('GET', '/api/vlans', undefined, 'read').status).toBe(200); expect(call('DELETE', '/api/vlans/10', undefined, 'read').status).toBe(403) })
  it('creates once with POST, as often as you like with PUT', () => {
    const v = { id: 40, name: 'cameras' }, a = call('POST', '/api/vlans', v); expect([a.status, a.changed]).toEqual([201, true]); const b = call('POST', '/api/vlans', v, 'write', a.vlans); expect([b.status, b.changed]).toEqual([409, false])
    const c = call('PUT', '/api/vlans/40', v); expect([c.status, c.changed]).toEqual([201, true]); const d = call('PUT', '/api/vlans/40', v, 'write', c.vlans); expect([d.status, d.changed]).toEqual([200, false])
  })
  it('replaces with PUT and adds with PATCH', () => { expect(call('PUT', '/api/vlans/10', { name: 'office' }).body).toEqual({ id: 10, name: 'office', ports: [] }); expect(call('PATCH', '/api/vlans/10', { name: 'office' }).body).toEqual({ id: 10, name: 'office', ports: ['gi1', 'gi2'] }) })
  it('rejects nonsense without changing anything', () => {
    for (const [m, p, b, s] of [['POST', '/api/vlans', '{id:1}', 400], ['POST', '/api/vlans', { id: 5000, name: 'x' }, 422], ['POST', '/api/vlans', { id: 30 }, 422], ['POST', '/api/vlans/30', { id: 30, name: 'x' }, 405], ['DELETE', '/api/vlans', undefined, 405], ['PUT', '/api/vlans/30', { id: 31, name: 'x' }, 409], ['PATCH', '/api/vlans/30', { name: 'x' }, 404], ['POST', '/api/vlans', '[]', 400], ['POST', '/api/vlans', 'null', 400]] as const) { const r = call(m, p, b); expect([m, p, r.status, r.changed]).toEqual([m, p, s, false]) }
    const d = call('DELETE', '/api/vlans/10'); expect([d.status, d.vlans.length]).toEqual([204, 1]); expect(call('DELETE', '/api/vlans/10', undefined, 'write', d.vlans).status).toBe(404)
  })
})
describe('Kubernetes service', () => {
  const r = (p: object) => kubeReach({ ...KUBE_OK, ...p })
  it('finds the first obstacle', () => {
    expect(r({})).toEqual({ endpoints: 1, result: 'answer' }); expect(r({ label: 'database' })).toEqual({ endpoints: 0, result: 'refused', stop: 'label' }); expect(r({ ready: false }).stop).toBe('ready'); expect(r({ targetPort: 5433 })).toEqual({ endpoints: 1, result: 'refused', stop: 'port' })
    expect(r({ policy: 'other' }).result).toBe('timeout'); expect(r({ policy: 'other', cni: 'ignores' }).result).toBe('answer'); expect(r({ policy: 'shop' }).result).toBe('answer')
  })
})
describe('availability', () => {
  it('multiplies chains and doubles links', () => {
    const c = availability([{ a: 99.9, copies: 1 }, { a: 99.5, copies: 1 }, { a: 99.9, copies: 1 }]); expect(c.total).toBeCloseTo(99.301, 3); expect(c.hours).toBeCloseTo(61.2, 1)
    expect(availability([{ a: 99.5, copies: 2 }]).total).toBeCloseTo(99.9975, 4); expect(availability([{ a: 99.5, copies: 2 }], 0.1).total).toBeCloseTo(99.8975, 3); expect(availability([{ a: 99, copies: 1 }], 5).total).toBeCloseTo(99)
  })
})
describe('new sequences', () => {
  const last = (id: string, o: Record<string, string>) => PROTOCOLS[id].build(o).at(-1)!.label
  it('end as the lessons say', () => {
    expect(last('mpls', { php: 'yes' })).toContain('IP 10.5.0.7'); expect(PROTOCOLS.mpls.build({ php: 'no' })[3].label).toBe('[55] [301] IP'); expect(last('evpn', { by: 'evpn' })).toBe('Data to the VM'); expect(last('container', { net: 'def', host: 'name' })).toBe('Name not found'); expect(last('container', { net: 'same', host: 'local' })).toBe('RST')
    expect(PROTOCOLS.netconf.build({ ok: 'no' }).some((s) => s.label === 'Clock at zero')).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { analyse, decide, firstDifference, parseRules, readPacket, RULE_SETS } from '../shared/acl.ts'
const R = (t: string) => { const p = parseRules(t); expect(p.errors).toEqual([]); return p.rules }
describe('rule sets', () => {
  it('reports lines it cannot read', () => expect(parseRules('allow tcp any any\npermit icmp any any 80\npermit tcp any 10.0.0.300 80\npermit tcp any any 0').errors.map((e) => e.line)).toEqual([1, 2, 3, 4]))
  it('first match wins, the rest is denied', () => {
    const r = R(RULE_SETS.clean.text), t = (...a: [string, string, string, string]) => { const d = decide(r, readPacket(...a)!); return [d.action, d.rule?.line] }
    expect(t('tcp', '198.51.100.1', '172.16.0.80', '443')).toEqual(['permit', 2]); expect(t('tcp', '10.1.9.4', '10.1.5.3', '443')).toEqual(['deny', 4]); expect(t('udp', '10.1.0.4', '10.1.5.53', '53')).toEqual(['permit', 6]); expect(analyse(r)).toEqual([])
    expect(decide([], readPacket('icmp', '1.1.1.1', '2.2.2.2', '')!)).toEqual({ action: 'deny', rule: undefined })
  })
  it('finds dead and risky rules', () => {
    const f = analyse(R(RULE_SETS.shadow.text)); expect(f.filter((x) => x.level === 'dead').map((x) => x.line)).toEqual([2, 3, 4, 6]); expect(f.find((x) => x.line === 2)!.text).toContain('opposite'); expect(f.some((x) => x.line === 5 && x.level === 'note')).toBe(true)
  })
  it('compares two rule sets exactly', () => {
    const old = R(RULE_SETS.grown.text), lean = R(`permit tcp any 172.16.0.80 80\npermit tcp any 172.16.0.80 443\npermit tcp any 172.16.0.25 25\npermit tcp 10.3.1.0/24 172.16.0.0/24 22\ndeny ip 10.3.50.0/24 any\npermit tcp 10.3.0.0/16 any 443\npermit udp 10.3.0.0/16 9.9.9.9 53`)
    expect(firstDifference(old, lean)).toBeNull()
    const d = firstDifference(old, lean.slice(0, -1))!; expect(d.proto).toBe('udp'); expect(d.port).toBe(53)
    expect(firstDifference(old, lean.map((r) => (r.port?.from === 25 ? { ...r, port: { from: 25, to: 26 } } : r)))!.port).toBe(26)
    const dead = new Set(analyse(old).filter((x) => x.level === 'dead').map((x) => x.line)); expect(firstDifference(old, old.filter((r) => r.line !== [...dead][0]))).toBeNull()
  })
})

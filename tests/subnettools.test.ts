import { expect, it } from 'vitest'
import { parseIp } from '../shared/ip.ts'
import { flaw, PLANS, ruler, slip, solution, subnetTask, type Kind } from '../shared/subnettools.ts'

const s = (k: Kind, a: string, g: string) => { const [i, p] = a.split('/'); return slip(k, parseIp(i)!, +p, g) }
it('draws neighbouring blocks', () => {
  const r = ruler(parseIp('192.168.1.150')!, 28); expect(r.size).toBe(16); expect(r.blocks.map((b) => b.first)).toEqual(['192.168.1.128', '192.168.1.144', '192.168.1.160', '192.168.1.176']); expect(r.blocks.find((b) => b.mine)!.last).toBe('192.168.1.159')
})
it('recognises the typical mistakes', () => {
  expect(s('network', '192.168.1.150/28', '192.168.1.144')).toBe('right'); expect(s('network', '192.168.1.150/28', '192.168.1.160')).toBe('next'); expect(s('network', '192.168.1.150/28', '192.168.1.128')).toBe('before')
  expect(s('broadcast', '192.168.1.150/28', '192.168.1.160')).toBe('next'); expect(s('broadcast', '172.16.77.5/20', '172.16.79.0')).toBe('fill'); expect(s('broadcast', '172.16.77.5/20', '172.16.64.255')).toBe('fill')
  expect(s('broadcast', '10.0.0.77/27', '10.0.0.127')).toBe('double'); expect(s('broadcast', '10.0.0.203/29', '10.0.0.200')).toBe('swapped'); expect(s('last', '10.0.0.203/29', '10.0.0.207')).toBe('host'); expect(s('network', '10.0.0.200/26', '10.0.0.200')).toBe('itself'); expect(s('last', '10.0.0.3/29', 'abc')).toBe('format')
  for (let i = 0; i < 300; i++) { const t = subnetTask(1 + (i % 3), () => ((i * 7919) % 997) / 997); expect(slip(t.kind, t.ip, t.prefix, solution(t.kind, t.ip, t.prefix))).toBe('right') }
})
it('finds one fault per plan, and none in the fourth', () => expect(PLANS.map(flaw)).toEqual([{ row: 2, why: 'overlap' }, { row: 2, why: 'align' }, { row: 1, why: 'small' }, null, { row: 3, why: 'outside' }]))

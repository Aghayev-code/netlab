import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadCourse } from '../content/load.ts'
import { grade } from '../shared/questions.ts'

const ask = (accept: string, answer: string, more: object = {}) => grade({ id: 'q', type: 'input', prompt: 'How many?', explain: '', accept: [accept], ...more }, answer).correct
describe('typed answers', () => {
  it.each([['192.168.1.0/24', '192.168.1.0 /24'], ['2001:db8::1', '2001:0db8:0:0::1'], ['2001:db8::/64', '2001:DB8:0::/64'], ['ipconfig /all', 'ipconfig/all'], ['62', '62 hosts'], ['tcp.port == 443', 'tcp.port==443'], ['a && b', 'a&&b'], ['02:00:5e:00:01:01', '02-00-5E-00-01-01'], ['0x0800', '0800'], ['0800', '0x0800'], ['1000', '1,000'], ['/26', '26']])('%s also as %s', (want, got) => { expect(ask(want, got)).toBe(true) })
  it.each([['10', '0x10'], ['62', '62 mbit'], ['100', '100 kbit'], ['2001:db8::1', '2001:db8::11'], ['show ip route', 'showiproute'], ['192.168.1.0/24', '192.168.1.0/25'], ['62', '62 63']])('%s not as %s', (want, got) => { expect(ask(want, got)).toBe(false) })
  it('the unit of the question may be written along, another one not', () => { expect(ask('100', '100 Mbit/s', { unit: 'Mbit/s' })).toBe(true); expect(ask('100', '100 kbit/s', { unit: 'Mbit/s' })).toBe(false) })
  it('hexadecimal questions accept the prefix', () => { expect(ask('11', '0x11', { prompt: 'Which value in hexadecimal?' })).toBe(true) })
  it('every stored answer passes its own question', () => {
    const c = loadCourse(join(import.meta.dirname, '../content')), all = [...c.stages.flatMap((s) => s.steps), ...[...c.fields.values()].map((f) => f.step)].flatMap((s) => s.questions ?? [])
    for (const q of all) if (q.type === 'input') for (const a of q.accept) expect(grade(q, a).correct, `${q.id}: ${a}`).toBe(true)
  })
})

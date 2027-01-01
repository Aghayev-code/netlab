import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CURRICULUM } from '../content/curriculum.ts'
import { loadCourse } from '../content/load.ts'
import { sameShape } from '../content/translate.ts'
import { AREAS, dictFile, readDict, source } from '../scripts/i18n.ts'
import { translator } from '../shared/i18n.ts'

const root = join(import.meta.dirname, '..'), dir = join(root, 'content'), en = loadCourse(dir), az = loadCourse(dir, 'az')
const extra = readDict(join(root, 'web/src/i18n/az/extra.json')), done = CURRICULUM.map((m) => m.id).filter((id) => existsSync(dictFile(id)))

describe('translation', () => {
  it('covers the interface, tools, simulator labs, module titles and every module that has a dictionary', () => {
    for (const a of [...Object.keys(AREAS), 'course', ...done]) {
      const d = readDict(dictFile(a)), s = source(a), now = new Set(s)
      expect(s.filter((t) => d[t] === undefined), `${a}: missing`).toEqual([])
      if (a !== 'ui') expect(Object.keys(d).filter((t) => !now.has(t)), `${a}: no longer in the source`).toEqual([])
      expect(Object.entries(d).flatMap(([k, v]) => { const why = sameShape(k, v); return why ? [`${why}: ${k}`] : [] }), a).toEqual([])
    }
  })
  it('keeps structure, ids and correct answers', () => {
    expect(az.stages.map((s) => s.steps.map((x) => x.id))).toEqual(en.stages.map((s) => s.steps.map((x) => x.id)))
    const all = (c: typeof en) => [...[...c.byStep.values()].map((x) => x.step), ...[...c.fields.values()].map((f) => f.step)]
    const shape = (c: typeof en) => all(c).flatMap((s) => (s.questions ?? []).map((q) => [q.id, q.type, 'options' in q ? q.options.map((o) => o.correct) : 'pairs' in q ? q.pairs.length : 'items' in q ? q.items.length : 'groups' in q ? q.groups.map((g) => g.items.length) : q.accept]))
    expect(shape(az)).toEqual(shape(en))
    expect(az.modules.filter((m) => !m.english).map((m) => m.id)).toEqual(done); expect(en.modules.some((m) => m.english)).toBe(false)
    expect(az.stages[0].title).not.toBe(en.stages[0].title)
  })
  it('carries no marks of the source format into the translation', () => {
    const mark = /^(\?\w*|[-+=>!]|###) /, bad = readdirSync(join(dir, 'az')).flatMap((f) => Object.entries(readDict(join(dir, 'az', f))).filter(([k, v]) => mark.test(v) && !mark.test(k)).map(([k]) => `${f}: ${k}`))
    expect(bad).toEqual([])
  })
  it('leaves no two answers of a question with the same text', () => {
    const same = [...[...az.byStep.values()].map((x) => x.step), ...[...az.fields.values()].map((f) => f.step)].flatMap((s) => s.questions ?? []).filter((q) => { const t = 'options' in q ? q.options.map((o) => o.text) : 'pairs' in q ? q.pairs.map((p) => p[0]) : 'items' in q ? q.items : 'groups' in q ? q.groups.flatMap((g) => g.items) : []; return new Set(t).size < t.length })
    expect(same.map((q) => q.prompt)).toEqual([])
  })
  it('fits patterns to numbers and known texts, not to ordinary sentences', () => {
    const tr = translator({ '{0} of {1}': '{0} / {1}', 'Packet {0}': 'Paket {0}', 'Welcome back, {0}': 'Xoş gəldiniz, {0}', 'Data link': 'Kanal', '{0}: {1}': '{0}: {1}', ...extra })
    expect(tr('3 of 5')).toBe('3 / 5'); expect(tr('End to End')).toBeUndefined(); expect(tr('51000 to 80')).toBe('51000 → 80'); expect(tr('Structure of an IPv4 Address')).toBeUndefined()
    expect(tr('Packet 7')).toBe('Paket 7'); expect(tr('Packet Tracer: break a network')).toBe('Packet Tracer: break a network')
    expect(tr('Packet needs to be fragmented but DF set')).toBe('Packet needs to be fragmented but DF set')
    expect(tr('Welcome back, Aysel')).toBe('Xoş gəldiniz, Aysel'); expect(tr(' Data link ')).toBe(' Kanal ')
  })
})

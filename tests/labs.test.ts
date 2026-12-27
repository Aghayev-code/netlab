import { describe, expect, it } from 'vitest'
import { LABS } from '../content/labs.ts'
import { gradeLab, publicLab } from '../shared/labs.ts'
import { Topo } from '../server/app.ts'
import { solve, solved } from './solutions.ts'

describe('labs', () => {
  it('every lab has a reference solution', () => expect(solved.sort()).toEqual(Object.keys(LABS).sort()))
  it.each(Object.keys(LABS))('%s: unsolved at the start, solved by the reference solution', (id) => {
    const lab = LABS[id], before = gradeLab(lab, { net: structuredClone(lab.start), log: [], answers: {} })
    expect(before.passed).toBe(false); expect(before.correct).toBeLessThan(lab.tasks.length / 2 + 1)
    const s = solve(id), after = gradeLab(lab, s)
    expect(after.results.filter((r) => !r.ok)).toEqual([])
    expect(after.passed).toBe(true)
    expect(Topo.safeParse(s.net).error?.message).toBeUndefined()
  })
  it('refuses changes to locked devices and foreign equipment', () => {
    const s = solve('firewall-dmz'); s.net.devices.find((d) => d.id === 'WEB1')!.services = { http: true }
    expect(gradeLab(LABS['firewall-dmz'], s)).toMatchObject({ passed: false, correct: 0 })
    const r = solve('bottom-up'); r.net.devices = r.net.devices.filter((d) => d.id !== 'R1'); r.net.links = r.net.links.filter((l) => l.a[0] !== 'R1' && l.b[0] !== 'R1')
    expect(gradeLab(LABS['bottom-up'], r).tampered).toContain('R1 must stay')
  })
  it('troubleshooting labs do not reveal the cause', () => {
    const lab = LABS['bottom-up'], r = gradeLab(lab, { net: structuredClone(lab.start), log: [], answers: {} })
    for (const x of r.results) expect(x.message).toMatch(/^This does not work yet/)
  })
  it('field order in a locked device is not a change', () => {
    const lab = LABS['bastion-host'], sub = solve('bastion-host'), files = sub.net.devices.find((d) => d.id === 'FILES')!
    files.services = Object.fromEntries(Object.entries(files.services!).reverse())
    expect(gradeLab(lab, sub).passed).toBe(true)
    files.services = { ssh: true }
    expect(gradeLab(lab, sub).tampered).toContain('FILES')
  })
  it('the public lab contains neither checks nor debrief', () => { const s = JSON.stringify(publicLab(LABS['ip-conflict'])); expect(s).not.toContain('checks'); expect(s).not.toContain(LABS['ip-conflict'].debrief); expect(s).not.toContain('answered last') })
})

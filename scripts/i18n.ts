/**
 * Helper for translators.
 *   npx tsx scripts/i18n.ts list <area>            numbered texts of an area that have no translation yet
 *   npx tsx scripts/i18n.ts add <area> <file>      takes "number<TAB>translation" lines for that list
 *   npx tsx scripts/i18n.ts status
 * Areas: ui, tools, labs, course (titles) and every module id.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseSync } from 'vite'
import { CURRICULUM } from '../content/curriculum.ts'
import { sameShape, units } from '../content/translate.ts'

const root = join(import.meta.dirname, '..'), walk = (d: string): string[] => readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]))
const UI = [...walk('web/src').filter((f) => /\.tsx?$/.test(f) && !/i18n|figures/.test(f)), 'server/app.ts', 'server/auth.ts', 'server/learning.ts', 'shared/realtools.ts']
const TOOLS = [...walk('web/src/figures'), ...walk('shared').filter((f) => !/api|captures?\.ts|proof|capture-types|i18n|pcap|questions|progress|realtools|presets|samples|sim\/ios|types/.test(f))]
export const AREAS: Record<string, string[]> = { ui: UI, tools: TOOLS, labs: ['content/labs.ts', 'content/labs2.ts', 'content/labs3.ts', 'content/labs4.ts'] }

/** All texts in a source file that a person may see: JSX runs, literals and templates that look like prose. */
export function texts(file: string): string[] {
  type N = { type: string; [k: string]: any }
  const src = readFileSync(join(root, file), 'utf8'), out: string[] = [], tree = parseSync(file, src).program as unknown as N
  const prose = (s: string, jsx = false) => { const t = s.trim(), w = t.replace(/\{\d\}/g, ''); return /[A-Za-z]{2}/.test(w) && (jsx || (/^[A-Z“(…]/.test(w) && !/^[A-Z0-9_ :/.+-]+$/.test(w)) || /[a-z]{2,},? [a-zA-Z]{2,}/.test(w)) && !/^([a-z]+:\/\/|\/|\.|@)/.test(t) }
  const push = (s: string, jsx = false) => { const t = s.trim(); if (prose(t, jsx) && !/\b(SELECT|INSERT INTO|DELETE FROM|UPDATE \w+ SET|WHERE)\b|lower\(|^admin \{|^(Content-Disposition|Cache-Control|public, max-age.*)$/.test(t)) out.push(t) }
  const kids = (n: N): N[] => Object.entries(n).filter(([k]) => k !== 'parent').flatMap(([, v]) => (Array.isArray(v) ? v : [v])).filter((v) => v && typeof v === 'object' && typeof v.type === 'string')
  const hasJsx = (n: N): boolean => /^JSX(Element|Fragment)$/.test(n.type) || kids(n).some(hasJsx)
  const visit = (n: N): void => {
    if (/^(Import|TS(Type|Interface|Union|Array|Literal|Function)|ExportAll)/.test(n.type) && !/^TS(TypeAssertion)/.test(n.type)) return
    if (n.type === 'JSXAttribute' && ['className', 'd', 'viewBox', 'to', 'key', 'id', 'type', 'role', 'autoComplete', 'transform', 'style', 'href', 'points', 'textAnchor', 'fill'].includes(n.name.name)) return
    if (n.type === 'JSXElement' && n.openingElement.name.name === 'Cmd') return // commands, the same in every language
    if (n.type === 'JSXElement' || n.type === 'JSXFragment') {
      let run = '', i = 0, any = false; const flush = () => { if (any) push(run, true); run = ''; i = 0; any = false }
      for (const c of n.children as N[]) {
        if (c.type === 'JSXText') { const a = (c.value as string).split('\n'), t = a.length > 1 ? a.map((l, k) => { let x = l; if (k) x = x.trimStart(); if (k < a.length - 1) x = x.trimEnd(); return x }).filter(Boolean).join(' ') : a[0]; if (/[A-Za-z]/.test(t)) any = true; run += t } else if (c.type === 'JSXExpressionContainer') {
          const e = c.expression as N; if (e.type === 'Literal' && typeof e.value === 'string') run += e.value; else if (!hasJsx(e)) run += `{${i++}}`; else flush()
        } else flush()
      }
      flush()
    }
    if (n.type === 'Literal' && typeof n.value === 'string') push(n.value)
    if (n.type === 'TemplateLiteral') push((n.quasis as N[]).map((q, i) => (i ? `{${i - 1}}` : '') + q.value.cooked).join(''))
    kids(n).forEach(visit)
  }
  visit(tree); return out
}
export const dictFile = (area: string) => join(root, area in AREAS ? `web/src/i18n/az/${area}.json` : `content/az/${area}.json`)
export const readDict = (f: string): Record<string, string> => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {})
export function source(area: string): string[] {
  if (AREAS[area]) { const other = area === 'ui' ? [] : Object.keys(readDict(dictFile('ui'))); const o = new Set(other); return [...new Set(AREAS[area].flatMap(texts))].filter((t) => !o.has(t)) }
  if (area === 'course') return CURRICULUM.flatMap((m) => [m.title, m.summary])
  return [...new Set(['modules', 'plain', 'field', 'try'].flatMap((d) => units(readFileSync(join(root, 'content', d, `${area}.md`), 'utf8'), d)))]
}
if (process.argv[1]?.endsWith('i18n.ts')) {
  const [cmd, area, file] = process.argv.slice(2)
  if (cmd === 'status') for (const a of [...Object.keys(AREAS), 'course', ...CURRICULUM.map((m) => m.id)]) { const s = source(a), d = readDict(dictFile(a)), n = s.filter((x) => d[x] !== undefined); console.log(`${a.padEnd(26)} ${n.length}/${s.length}  ${s.join('').length} characters`) }
  else {
    const d = readDict(dictFile(area)), todo = source(area).filter((x) => d[x] === undefined)
    if (cmd === 'list') todo.forEach((t, i) => console.log(`${i + 1}\t${t}`))
    else if (cmd === 'add') {
      const bad: string[] = []
      for (const l of readFileSync(file, 'utf8').split('\n').filter(Boolean)) { const m = /^(\d+)[\t ]+(.*)$/.exec(l), en = m && todo[+m[1] - 1]; if (!en) { bad.push(`? ${l}`); continue } const why = sameShape(en, m[2]); if (why) bad.push(`${m[1]} ${why}: ${en.slice(0, 160)} | ${m[2].slice(0, 160)}`); else d[en] = m[2] === '=' ? en : m[2] }
      writeFileSync(dictFile(area), `${JSON.stringify(d, null, 1)}\n`); console.log(bad.join('\n') || 'all accepted', `\n${todo.filter((x) => d[x] === undefined).length} left`)
    }
  }
}

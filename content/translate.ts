/** Translates the plain-text course files line by line. Commands, code, file structure and accepted answers stay as they are. */
import type { Dict } from '../shared/i18n.ts'

type Edit = (text: string) => string
const words = (s: string) => /[A-Za-z]{2}|\ba \/\d/.test(s.replace(/`[^`]*`/g, ''))
export function mapLines(src: string, area: string, f: Edit): string {
  let code = false, input = false
  const t = (s: string) => (words(s) ? f(s) : s)
  return src.split('\n').map((l) => {
    if (l.startsWith('```')) { code = !code; return l }
    if (code || !l.trim()) return l
    if (l.startsWith('%% ') || l.startsWith('== ')) {
      const p = l.slice(3).split('|').map((x) => x.trim()), at = area === 'try' ? [2] : l[0] === '%' && area === 'modules' ? [1, 2] : [1]
      return `${l.slice(0, 3)}${p.map((x, i) => (at.includes(i) ? t(x) : x)).join(' | ')}`
    }
    if (area === 'try') return /^[>=] /.test(l) ? l : l.startsWith('! ') ? `! ${t(l.slice(2))}` : t(l)
    if (l.startsWith('::')) { const i = l.indexOf('|'); return i < 0 ? l : `${l.slice(0, i)}| ${t(l.slice(i + 1).trim())}` }
    let m = area === 'field' ? /^(\* )(.*?)( ~~ .*)$/.exec(l) : null; if (m) return m[1] + t(m[2]) + m[3]
    m = /^(@example |@plain |@proof |@record |### |= |~ )(.*)$/.exec(l); if (m) return m[1] + t(m[2])
    m = /^@practice ([^|]*)\|(.*)$/.exec(l); if (m) return `@practice ${t(m[1].trim())} |${m[2]}`
    if (l.startsWith('@')) return l
    m = /^\?(\w*) (.*)$/.exec(l); if (m) { input = m[1] === 'input'; return `?${m[1]} ${t(m[2].trim())}` }
    m = /^([+-] |\d+\. |\s{2,}[-*] |\s{2,}\d+\. )(.*)$/.exec(l); if (m) return m[1] === '+ ' && input ? l : m[1] + t(m[2].trim())
    return t(l)
  }).join('\n')
}
/** The texts of a course file that can be translated. */
export function units(src: string, area: string): string[] { const out: string[] = []; mapLines(src, area, (s) => { out.push(s); return s }); return out }
export const translate = (src: string, area: string, dict: Dict) => mapLines(src, area, (s) => dict[s] ?? s)

/** Why a translation cannot stand in for the original: separators, code and placeholders must be the same. */
export function sameShape(en: string, az: string): string | undefined {
  if (az === '=') return undefined
  const all = (s: string, re: RegExp) => (s.match(re) ?? []).sort().join('¦')
  if (!az.trim()) return 'empty'
  for (const [name, re] of [['separator', / :: | -> |\|\|/g], ['code', /`[^`]+`/g], ['placeholder', /\{\d\}/g]] as const) if (all(en, re) !== all(az, re)) return name
  if (en.startsWith('|') && en.split('|').length !== az.split('|').length) return 'table cells'
  const nums = (s: string) => all(s.replace(/`[^`]*`/g, ''), /\d+(?:[.,:/]\d+)*/g).replace(/,/g, '.'); if (nums(en) !== nums(az)) return `numbers ${nums(en)} / ${nums(az)}`
  return undefined
}

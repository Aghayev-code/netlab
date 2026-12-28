/** Translation by source text: the English sentence is the key. `{0}`, `{1}` … stand for changing parts. A missing entry stays English. */
export type Dict = Record<string, string>
export type Lang = 'en' | 'az'
export const LANGS: Lang[] = ['en', 'az']
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function translator(dict: Dict) {
  const exact = new Map(Object.entries(dict)), seen = new Map<string, string | undefined>()
  const patterns = Object.entries(dict).filter(([k]) => /\{\d\}/.test(k)).map(([k, v]) => {
    const order: string[] = [], src = k.split(/(\{\d\})/).map((p) => { const m = /^\{(\d)\}$/.exec(p); if (!m) return esc(p); order.push(m[1]); return '([\\s\\S]*?)' }).join('')
    return { fixed: k.replace(/\{\d\}/g, '').length, strict: (k.replace(/\{\d\}/g, '').match(/[A-Za-z]/g) ?? []).length < 6 && !k.includes(':'), re: new RegExp(`^${src}$`), order, to: v }
  }).sort((a, b) => b.fixed - a.fixed) // the most specific pattern wins
  // A pattern with little fixed text (“{0} of {1}”) would also fit ordinary sentences: its parts must be numbers, names or known texts.
  const known = (x: string) => !/\b[A-Za-z][a-z]{2}/.test(x) || tr(x) !== undefined
  const look = (s: string): string | undefined => {
    const hit = exact.get(s); if (hit !== undefined) return hit
    if (s.length > 400) return undefined
    for (const p of patterns) { const m = p.re.exec(s); if (m && (!p.strict || m.slice(1).every(known))) return p.to.replace(/\{(\d)\}/g, (_, n: string) => { const x = m[p.order.indexOf(n) + 1]; return tr(x) ?? x }) }
    return undefined
  }
  /** Translation of a text, or undefined. White space around it is kept. */
  function tr(s: string): string | undefined {
    if (!/[A-Za-z]{2}/.test(s)) return undefined
    if (seen.has(s)) return seen.get(s)
    const t = s.trim(), hit = look(t), out = hit === undefined ? undefined : s.slice(0, s.indexOf(t)) + hit + s.slice(s.indexOf(t) + t.length)
    if (seen.size > 5000) seen.clear()
    seen.set(s, out); return out
  }
  return tr
}

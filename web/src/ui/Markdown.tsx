import { createElement, Fragment, memo, type ReactNode } from 'react'
import type { Fig } from '../../../shared/api.ts'
import { Figure } from '../figures/index.tsx'

/**
 * Course texts arrive in the learner’s language. They are built with createElement, which, unlike JSX here (i18n/jsx-runtime),
 * looks nothing up in the interface dictionary: a protocol message called “Request” must not become the button text of that name.
 */
export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [], re = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g
  let last = 0, m: RegExpExecArray | null
  while ((m = re.exec(text))) { if (m.index > last) out.push(text.slice(last, m.index)); out.push(m[1] ? <code key={m.index}>{m[1]}</code> : m[2] ? <strong key={m.index}><Inline text={m[2]} /></strong> : createElement('em', { key: m.index }, m[3])); last = re.lastIndex }
  out.push(text.slice(last))
  return createElement(Fragment, null, ...out.map((x, i) => createElement(Fragment, { key: i }, x)))
}
const cells = (l: string) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
/** The small Markdown subset documented in docs/CONTENT.md. Output is React elements, never raw HTML. */
export const Markdown = memo(function Markdown({ src }: { src: string }) {
  const L = src.split('\n'), out: ReactNode[] = []
  for (let i = 0; i < L.length;) {
    const l = L[i], k = i
    if (!l.trim()) { i++; continue }
    if (l.startsWith('```')) { const b: string[] = []; for (i++; i < L.length && !L[i].startsWith('```'); i++) b.push(L[i]); i++; out.push(<pre key={k} tabIndex={0}>{b.join('\n')}</pre>); continue }
    if (l.startsWith('::')) { const [head, ...cap] = l.slice(2).split('|'), [name, ...o] = head.trim().split(/\s+/); const fig: Fig = { name, opts: Object.fromEntries(o.map((x) => { const e = x.indexOf('='); return [x.slice(0, e), x.slice(e + 1)] })), caption: cap.join('|').trim() || undefined }; out.push(<Figure key={k} fig={fig} />); i++; continue }
    if (l.startsWith('|')) { const rows: string[][] = []; for (; i < L.length && L[i].startsWith('|'); i++) if (!/^\|[\s:|-]+\|?$/.test(L[i])) rows.push(cells(L[i])); out.push(<div className="table-wrap" key={k} tabIndex={0}><table className="data"><thead><tr>{rows[0].map((c, j) => <th key={j}><Inline text={c} /></th>)}</tr></thead><tbody>{rows.slice(1).map((r, j) => <tr key={j}>{r.map((c, n) => <td key={n}><Inline text={c} /></td>)}</tr>)}</tbody></table></div>); continue }
    const li = /^(?:([-*])|\d+\.)\s+/
    if (li.test(l)) { const items: string[] = [], ul = !!li.exec(l)![1], first = parseInt(l.trim(), 10); for (; i < L.length && (li.test(L[i]) || /^\s{2,}\S/.test(L[i])); i++) if (li.test(L[i])) items.push(L[i].replace(li, '')); else items[items.length - 1] += ` ${L[i].trim()}`; const body = items.map((x, j) => <li key={j}><Inline text={x} /></li>); out.push(ul ? <ul key={k}>{body}</ul> : <ol key={k} start={first}>{body}</ol>); continue }
    const p = [l]; for (i++; i < L.length && L[i].trim() && !/^(```|::|\||[-*]\s|\d+\.\s)/.test(L[i]); i++) p.push(L[i])
    out.push(<p key={k}><Inline text={p.join(' ')} /></p>)
  }
  return <div className="md">{out}</div>
})

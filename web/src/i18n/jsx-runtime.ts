/**
 * React's JSX runtime plus translation: texts and labels are looked up just before they reach the page, so components stay plain English.
 * Course texts already arrive in the learner's language: an element that holds one says translate="no" (the attribute itself is dropped).
 */
import { Fragment, type ElementType, type Key, type ReactNode } from 'react'
import * as R from 'react/jsx-runtime'
import { lang, tr } from './index.ts'

type Props = Record<string, unknown> & { children?: ReactNode }
const LABELS = ['aria-label', 'title', 'placeholder', 'alt', 'aria-roledescription', 'aria-valuetext'], RAW = new Set(['code', 'pre', 'kbd', 'samp', 'textarea', 'style'])
const isText = (x: unknown): x is string | number => typeof x === 'string' || typeof x === 'number'
function kids(c: unknown): unknown {
  if (typeof c === 'string') return tr(c) ?? c
  if (!Array.isArray(c)) return c
  const out: unknown[] = [...c]
  for (let i = 0; i < c.length;) {
    if (!isText(c[i])) { out[i] = Array.isArray(c[i]) ? kids(c[i]) : c[i]; i++; continue }
    let j = i; while (j < c.length && isText(c[j])) j++
    const whole = j - i > 1 ? tr(c.slice(i, j).join('')) : undefined
    // the number of children stays the same, so React never confuses the elements after the text
    for (let k = i; k < j; k++) out[k] = whole !== undefined ? (k === i ? whole : '') : typeof c[k] === 'string' ? (tr(c[k]) ?? c[k]) : c[k]
    i = j
  }
  return out
}
function local(type: ElementType, props: Props): Props {
  const { translate, ...p } = props as Props & { translate?: string }
  if (lang === 'en' || translate === 'no') return p
  if (type === 'option' && p.value === undefined && typeof p.children === 'string') p.value = p.children
  if ('children' in p && !RAW.has(type as string)) p.children = kids(p.children) as ReactNode
  for (const k of typeof type === 'string' ? LABELS : ['aria-label']) if (typeof p[k] === 'string') p[k] = tr(p[k] as string) ?? p[k]
  return p
}
export { Fragment }
export const jsx = (t: ElementType, p: Props, k?: Key) => R.jsx(t, local(t, p), k)
export const jsxs = (t: ElementType, p: Props, k?: Key) => R.jsxs(t, local(t, p), k)
export const jsxDEV = (t: ElementType, p: Props, k: Key | undefined, many: boolean) => (many ? jsxs : jsx)(t, p, k)

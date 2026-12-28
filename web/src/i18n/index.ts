import { translator, type Dict, type Lang } from '../../../shared/i18n.ts'

const stored = () => { try { return localStorage.getItem('lang') } catch { return null } }
export const lang: Lang = (() => { const s = stored(); return s === 'az' || s === 'en' ? s : /^az\b/i.test(navigator.language) ? 'az' : 'en' })()
export const locale = lang === 'az' ? 'az-AZ' : 'en-GB'
export let tr: (s: string) => string | undefined = () => undefined
/** Loads the dictionaries. Must be finished before the first render. */
export async function startLanguage() {
  document.documentElement.lang = lang
  if (lang === 'az') tr = translator((await import('./az/index.ts')).default as Dict)
}
export function setLang(l: Lang) { try { localStorage.setItem('lang', l) } catch { /* private mode: the choice lasts until the page is closed */ } location.reload() }

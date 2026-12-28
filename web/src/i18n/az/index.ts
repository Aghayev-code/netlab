import type { Dict } from '../../../../shared/i18n.ts'
/** Every dictionary in this folder; ui wins if a text occurs twice. */
const files = import.meta.glob<{ default: Dict }>('./*.json', { eager: true })
export default Object.assign({}, ...Object.entries(files).sort(([a], [b]) => (a.includes('ui') ? 1 : b.includes('ui') ? -1 : 0)).map(([, m]) => m.default)) as Dict

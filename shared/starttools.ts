/** Logic behind the figures of module 1: who decides what, which document still counts, where an exercise belongs, units of a measured download. */
export const BODIES = ['ietf', 'ieee', 'tia', 'iana', 'vendor', 'law'] as const
export type Body = (typeof BODIES)[number]
/** One body per question, in the order of the texts in the figure. */
export const DECIDES: Body[] = ['ietf', 'ieee', 'tia', 'iana', 'vendor', 'law', 'ieee', 'ietf']

export const VERDICTS = ['read', 'successor', 'advice', 'info', 'joke', 'draft'] as const
export type Verdict = (typeof VERDICTS)[number]
export interface Doc { id: string; lines: [name: string, value: string][]; verdict: Verdict; clue: number }
/** Heads of documents as the RFC Editor lists them. The draft is invented. `clue` = the line that decides. */
export const DOCS: Doc[] = [
  { id: 'RFC 793', lines: [['Title', 'Transmission Control Protocol'], ['Date', 'September 1981'], ['Obsoleted by', 'RFC 9293']], verdict: 'successor', clue: 2 },
  { id: 'RFC 9293', lines: [['Title', 'Transmission Control Protocol (TCP)'], ['Date', 'August 2022'], ['Category', 'Standards Track (STD 7)'], ['Obsoletes', 'RFC 793 and six others']], verdict: 'read', clue: 2 },
  { id: 'RFC 1918', lines: [['Title', 'Address Allocation for Private Internets'], ['Date', 'February 1996'], ['Category', 'Best Current Practice (BCP 5)']], verdict: 'advice', clue: 2 },
  { id: 'RFC 5737', lines: [['Title', 'IPv4 Address Blocks Reserved for Documentation'], ['Date', 'January 2010'], ['Category', 'Informational']], verdict: 'info', clue: 2 },
  { id: 'RFC 1149', lines: [['Title', 'Standard for the transmission of IP datagrams on avian carriers'], ['Date', '1 April 1990'], ['Category', 'Experimental']], verdict: 'joke', clue: 1 },
  { id: 'draft-example-fast-hello-02', lines: [['Title', 'Faster Greetings for Small Networks'], ['Date', '3 March'], ['Expires', '4 September'], ['Category', 'Internet-Draft']], verdict: 'draft', clue: 3 },
]

export const SPOTS = ['sim', 'file', 'own', 'ask', 'never'] as const
export type Spot = (typeof SPOTS)[number]
/** For each plan: every place where it may be done, the best one first. */
export const PLANS: Spot[][] = [['own', 'file'], ['sim'], ['file', 'sim'], ['own'], ['ask'], ['never'], ['ask'], ['own', 'file']]

/** A measured download: decimal megabytes, seconds, and the rate of the contract in Mbit/s. */
export function measured(mb: number, seconds: number, line: number) {
  const mbit = (mb * 8) / seconds, best = (1460 / 1538) * 100
  return { mbit, mbs: mb / seconds, mibs: (mb * 1e6) / seconds / 2 ** 20, mib: (mb * 1e6) / 2 ** 20, share: (mbit / line) * 100, best }
}

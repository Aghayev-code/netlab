/** What a client sees of a certificate: is the name right, is it in date, and does it come from an authority the client knows? */
import type { Net } from './engine.ts'
import type { Cert, OpResult } from './types.ts'

export type TlsFault = 'expired' | 'issuer' | 'name'
export const certFault = (c: Cert, host: string): TlsFault | null => {
  const h = host.toLowerCase(), n = c.name.toLowerCase()
  if (c.issuer === 'self') return 'issuer'
  if (c.expired) return 'expired'
  return n === h || (n.startsWith('*.') && h.split('.').slice(1).join('.') === n.slice(2)) ? null : 'name' // a star stands for exactly one label
}
export const FAULT: Record<TlsFault, string> = { expired: 'the certificate has expired', issuer: 'the certificate is signed by the server itself, not by a known authority', name: 'the certificate is made out to another name' }
export interface TlsResult { op: OpResult; ok: boolean; cert?: Cert; fault?: TlsFault; server?: string; reason: string }
export function https(net: Net, from: string, host: string, port = 443): TlsResult {
  const op = net.tcp(from, host, port); if (!op.ok) return { op, ok: false, reason: op.reason }
  const at = op.trace.find((s) => s.layer === 4 && s.kind === 'info' && s.text.includes('accepts the connection request')), d = at && net.device(at.dev), cert = port === 443 ? d?.services?.https : undefined
  if (!d || !cert) return { op, ok: false, reason: `Port ${port} of ${host} does not speak TLS.` }
  const fault = certFault(cert, host) ?? undefined
  return { op, ok: !fault, cert, fault, server: d.name, reason: fault ? `The connection to ${host} works, but ${FAULT[fault]}.` : 'The certificate is valid.' }
}

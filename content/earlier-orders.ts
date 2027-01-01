import type { StageRef } from '../shared/progress.ts'

/**
 * Orders in which a module was published before the platform began to record which lessons a learner has had open.
 * Used once per learner, by Learning.rememberEarlier(). Later changes of order need no entry here: the record covers them.
 * One line per stage: its id without the module, then its steps.
 */
const EARLIER: [module: string, order: string][] = [
  ['tcp-ip-model', `
  tcpip-architecture/four-layers theory check
  tcpip-architecture/design-principles theory check
  tcpip-architecture/challenge challenge
  link-arp/arp-process theory check practice
  link-arp/arp-security theory check
  link-arp/challenge challenge
  ipv4-header/header-fields theory check practice
  ipv4-header/special-addresses theory check
  ipv4-header/challenge challenge
  addressing-decision/mask-and theory check practice
  addressing-decision/host-routing theory check
  addressing-decision/challenge lab
  icmp/icmp-messages theory check
  icmp/traceroute theory check
  icmp/challenge challenge
  tcp-connection/three-way-handshake theory check practice
  tcp-connection/teardown theory check
  tcp-connection/challenge challenge
  tcp-reliability/seq-ack theory check practice
  tcp-reliability/windows theory check
  tcp-reliability/challenge challenge
  udp-ports/udp-details theory check
  udp-ports/ports-sockets theory check
  udp-ports/challenge challenge
  app-services/dns-at-work theory check lab
  app-services/dhcp-at-work theory check practice
  app-services/challenge lab
  end-to-end/page-load theory check practice
  end-to-end/verify-everything theory check
  end-to-end/challenge lab
  exam exam`],
  ['tcp-ip-model', `
  tcpip-architecture/four-layers theory check
  tcpip-architecture/design-principles theory check
  tcpip-architecture/challenge challenge
  link-arp/arp-process theory check practice
  link-arp/arp-security theory check
  link-arp/challenge challenge
  ipv4-header/header-fields theory check practice
  ipv4-header/special-addresses theory check
  ipv4-header/challenge challenge
  addressing-decision/mask-and theory check practice
  addressing-decision/host-routing theory check
  addressing-decision/challenge lab
  icmp/icmp-messages theory check
  icmp/traceroute theory check
  icmp/challenge challenge
  udp-ports/udp-details theory check
  udp-ports/ports-sockets theory check
  udp-ports/challenge challenge
  tcp-segment/header-in-detail theory check practice
  tcp-segment/options theory check practice
  tcp-segment/challenge challenge
  tcp-connection/three-way-handshake theory check practice
  tcp-connection/teardown theory check
  tcp-connection/broken-connections theory check practice
  tcp-connection/challenge challenge
  tcp-reliability/seq-ack theory check practice
  tcp-reliability/retransmission theory check practice
  tcp-reliability/windows theory check
  tcp-reliability/challenge challenge
  tcp-congestion/slow-start theory check practice
  tcp-congestion/modern-congestion theory check practice
  tcp-congestion/challenge challenge
  app-services/dns-at-work theory check lab
  app-services/dhcp-at-work theory check practice
  app-services/challenge lab
  modern-transport/head-of-line theory check practice
  modern-transport/quic-http3 theory check practice
  modern-transport/challenge challenge
  packet-reading/decode-bytes theory check practice
  packet-reading/follow-conversation theory check practice
  packet-reading/challenge challenge
  tcpip-troubleshooting/reading-failures theory check practice
  tcpip-troubleshooting/layer-method theory check practice
  tcpip-troubleshooting/challenge lab
  end-to-end/page-load theory check practice
  end-to-end/verify-everything theory check
  end-to-end/challenge lab
  exam exam`],
]

/** The whole course as it was: today’s list with the earlier order of that module in the place of the present one. */
export const earlierOrders = (stages: StageRef[]): StageRef[][] => EARLIER.map(([module, order]) => {
  const at = stages.findIndex((s) => s.module === module), old = order.trim().split('\n').map((l): StageRef => { const [path, ...kinds] = l.trim().split(' '), id = `${module}/${path}`; return { id, module, sub: path.split('/')[0], steps: kinds.map((k) => ({ id: `${id}#${k}`, kind: k as StageRef['steps'][0]['kind'] })) } })
  const rest = stages.filter((s) => s.module !== module)
  return at < 0 ? rest : [...rest.slice(0, at), ...old, ...rest.slice(at)]
})

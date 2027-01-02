import type { Lab } from '../shared/labs.ts'
import { net } from '../shared/sim/build.ts'
import { Net } from '../shared/sim/engine.ts'
import { cli, type Session } from '../shared/sim/ios.ts'
import type { Topology } from '../shared/sim/types.ts'

/** What somebody typed on a device before the lab begins. The configuration from before counts as saved unless the lines save it. */
function typed(t: Topology, dev: string, ...lines: string[]): Topology {
  let s: Session = { mode: 'config' }
  for (const l of lines) { const r = cli(new Net(structuredClone(t)), dev, l, s); if (r.out.some((x) => x.startsWith('%'))) throw new Error(`${dev}: ${l}: ${r.out.join(' ')}`); s = r.session; if (r.device) t.devices[t.devices.findIndex((d) => d.id === dev)] = r.device }
  return t
}
const off = { up: false }
const ALL_OFF = { 'g0/0': off, 'g0/1': off, 'g0/2': off, 'g0/3': off }

/** Labs on the command line, with HTTPS, host firewalls and documentation (see docs/CONTENT.md). Every one has a reference solution in tests/solutions.ts. */
export const CLI_LABS: Lab[] = [
  {
    id: 'cli-first-steps', title: 'Your first change by command', minutes: 14, cli: true,
    scenario: 'The new warehouse network hangs on port g0/1 of R1. The cable is in and the address is set, but STORE gets no answer. There is no form and no mouse on this router, only its command line.',
    objectives: ['Recognise the mode from the prompt', 'Switch on an interface by command', 'Describe a port and save the result'],
    start: net().add('pc', 'DESK', 90, 220, { ip: '10.91.1.10/24', gateway: '10.91.1.1' }).add('router', 'R1', 380, 220, { ips: { 'g0/0': '10.91.1.1/24', 'g0/1': '10.91.2.1/24' }, ports: { 'g0/1': off, 'g0/2': off, 'g0/3': off } }).add('server', 'STORE', 680, 220, { ip: '10.91.2.10/24', gateway: '10.91.2.1' })
      .wire('DESK R1:g0/0', 'R1:g0/1 STORE').done(),
    palette: [], locked: ['DESK', 'STORE'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Open the terminal of R1 and list its interfaces.', hint: 'show ip interface brief. This already works at the prompt R1>, where you can only look.', checks: [{ is: 'ran', dev: 'R1', cmd: '^show\\s+ip\\s+interface\\s+brief' }] },
      { id: 't2', text: 'What does the status of g0/1 tell you?', options: ['Somebody switched the port off by command', 'The cable is not plugged in', 'The address of the port is wrong', 'STORE is switched off'], checks: [{ is: 'choice', answer: 'Somebody switched the port off by command' }], explain: '“administratively down” always means a command. A missing cable or a switched-off neighbour shows as “down”.' },
      { id: 't3', text: 'DESK reaches STORE.', hint: 'enable, then configure terminal, then interface g0/1, then no shutdown. Watch how the prompt changes with every step.', checks: [{ is: 'ping', from: 'DESK', to: 'STORE' }] },
      { id: 't4', text: 'Port g0/1 carries a description that contains the word warehouse.', hint: 'You are still in the interface: description Warehouse', checks: [{ is: 'config', dev: 'R1', line: '^ description .*warehouse', say: 'No port of R1 has such a description yet.' }] },
      { id: 't5', text: 'Which command leads from R1(config-if)# straight back to R1#?', input: 'Command', checks: [{ is: 'answer', accept: ['end', 'ctrl+z', 'ctrl-z', '^z'] }], explain: '`end` leaves the configuration at once. `exit` only goes up one level.' },
      { id: 't6', text: 'The change survives a restart.', hint: 'At the prompt R1#: copy running-config startup-config', checks: [{ is: 'config', dev: 'R1', line: '^ description .*warehouse', say: 'The change is not finished yet.' }, { is: 'saved', dev: 'R1' }] },
    ],
    debrief: 'Look, change, prove, save: every change on a real device has these four steps. The prompt always tells you where you are. A command that is refused is often right and only typed in the wrong place.',
  },
  {
    id: 'saved-or-not', title: 'Before the power goes off', minutes: 18, cli: true,
    scenario: 'Tonight the power in the server room is switched off for one hour. Yesterday a colleague tried something on R1 and did not note it down. Since then nobody in the office reaches the server network. Last week everything worked, and last week’s configuration is saved.',
    objectives: ['Compare the running with the saved configuration', 'Return to the saved state on purpose', 'Predict what a restart leaves behind'],
    start: typed(net().add('pc', 'OFFICE', 80, 220, { ip: '10.92.1.10/24', gateway: '10.92.1.1' }).add('router', 'R1', 270, 220, { ips: { 'g0/0': '10.92.1.1/24', 'g0/1': '10.255.92.1/30' }, routes: [{ dest: '10.92.2.0/24', nextHop: '10.255.92.2' }] }).add('router', 'R2', 480, 220, { ips: { 'g0/0': '10.92.2.1/24', 'g0/1': '10.255.92.2/30', 'g0/2': '10.92.3.1/24' }, routes: [{ dest: '10.92.1.0/24', nextHop: '10.255.92.1' }] }).add('server', 'FILES', 700, 130, { ip: '10.92.2.10/24', gateway: '10.92.2.1' }).add('server', 'ARCHIVE', 700, 310, { ip: '10.92.3.10/24', gateway: '10.92.3.1' })
      .wire('OFFICE R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 FILES', 'R2:g0/2 ARCHIVE').done(), 'R1', 'interface g0/1', 'ip address 10.255.92.1 255.255.255.0', 'description test', 'ip ospf cost 50', 'exit', 'no ip route 10.92.2.0 255.255.255.0', 'ip route 10.92.20.0 255.255.255.0 10.255.92.2'),
    palette: [], locked: ['OFFICE', 'R2', 'FILES', 'ARCHIVE'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Display the running and the saved configuration of R1 and compare them.', hint: 'Both need the prompt R1#: show running-config and show startup-config.', checks: [{ is: 'ran', dev: 'R1', cmd: '^show\\s+running-config' }, { is: 'ran', dev: 'R1', cmd: '^show\\s+startup-config' }] },
      { id: 't2', text: 'What would happen if the power went off right now?', options: ['R1 would start with last week’s configuration, and FILES would be reachable', 'R1 would keep yesterday’s changes, as they are active', 'R1 would start without any configuration', 'R1 would merge both configurations'], checks: [{ is: 'choice', answer: 'R1 would start with last week’s configuration, and FILES would be reachable' }], explain: 'Only the startup-config is read at the start. What nobody saved is gone, in this case luckily.' },
      { id: 't3', text: 'OFFICE reaches FILES again, and nothing of yesterday’s attempt is left.', hint: 'You could take back four lines one by one. Or use reload and answer the question about saving correctly.', checks: [{ is: 'ping', from: 'OFFICE', to: 'FILES' }, { is: 'config', dev: 'R1', line: '10\\.92\\.20\\.0|description test|ospf cost', not: true, say: 'A line of yesterday’s attempt is still active.' }] },
      { id: 't4', text: 'The network of ARCHIVE, 10.92.3.0/24, is new and was never entered on R1. OFFICE reaches ARCHIVE too.', hint: 'configure terminal, then: ip route 10.92.3.0 255.255.255.0 and the address of R2 as the next hop.', checks: [{ is: 'ping', from: 'OFFICE', to: 'ARCHIVE' }] },
      { id: 't5', text: 'Everything still works after tonight.', checks: [{ is: 'saved', dev: 'R1' }, { is: 'ping', from: 'OFFICE', to: 'ARCHIVE' }, { is: 'ping', from: 'OFFICE', to: 'FILES' }] },
    ],
    debrief: 'Unsaved changes are a danger and a safety net at once. Whoever saves too early keeps the mistake, whoever forgets to save loses the repair with the next power cut. So: test first, then save, and note both down.',
  },
  {
    id: 'cli-from-plan', title: 'Two routers from a sheet of paper', minutes: 20, cli: true,
    scenario: 'Two routers come straight from the box. All ports are switched off. The plan says: LAN A 10.93.1.0/26, LAN B 10.93.1.64/26, line between the routers 10.93.1.128/30. R1 always receives the first usable address, on the line as well. R2 receives the first one in LAN B and the second one on the line. The computers are already set up according to this plan.',
    objectives: ['Translate prefixes into masks', 'Address and switch on interfaces by command', 'Save on both sides'],
    start: net().add('pc', 'PC-A', 80, 220, { ip: '10.93.1.20/26', gateway: '10.93.1.1' }).add('router', 'R1', 280, 220, { ports: ALL_OFF }).add('router', 'R2', 500, 220, { ports: ALL_OFF }).add('pc', 'PC-B', 710, 220, { ip: '10.93.1.90/26', gateway: '10.93.1.65' })
      .wire('PC-A R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 PC-B').done(),
    palette: [], locked: ['PC-A', 'PC-B'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Which mask do you type for a /26?', input: 'Mask', checks: [{ is: 'answer', accept: ['255.255.255.192'] }], explain: '26 ones are 255.255.255 and two more bits: 128 + 64 = 192.' },
      { id: 't2', text: 'R1 is set up according to the plan.', hint: 'In interface g0/0: ip address, then the address and the mask, then no shutdown. Then the same for g0/1, where the mask is a different one.', checks: [{ is: 'address', dev: 'R1', ip: '10.93.1.1/26' }, { is: 'address', dev: 'R1', ip: '10.93.1.129/30' }] },
      { id: 't3', text: 'R2 is set up according to the plan, and the line between the routers works.', checks: [{ is: 'address', dev: 'R2', ip: '10.93.1.65/26' }, { is: 'address', dev: 'R2', ip: '10.93.1.130/30' }, { is: 'pingIp', from: 'R1', ip: '10.93.1.130' }] },
      { id: 't4', text: 'PC-A and PC-B reach each other.', hint: 'Each router knows only its own networks. It needs one route to the LAN of the other side.', checks: [{ is: 'ping', from: 'PC-A', to: 'PC-B' }, { is: 'ping', from: 'PC-B', to: 'PC-A' }] },
      { id: 't5', text: 'Both routers would still work after a restart.', checks: [{ is: 'address', dev: 'R1', ip: '10.93.1.1/26' }, { is: 'address', dev: 'R2', ip: '10.93.1.65/26' }, { is: 'saved', dev: 'R1' }, { is: 'saved', dev: 'R2' }] },
    ],
    debrief: 'Three steps per interface: address, mask, no shutdown. The third is the one that is forgotten most often, as router ports are switched off when they are new.',
  },
  {
    id: 'cli-cut-to-size', title: 'One /24, four sizes', minutes: 26, cli: true,
    scenario: 'A school receives 192.168.50.0/24. You need networks for 100 tablets, 50 computers and 20 phones, and one for the line between the two routers. Assign them from the beginning of the block, the largest first, each as small as possible. Every router interface receives the first usable address of its network, on the line R1 the first and R2 the second. The three devices receive the last usable address.',
    objectives: ['Calculate four networks of different size', 'Derive first and last addresses', 'Enter the result on routers and hosts'],
    start: net().add('pc', 'TABLET', 80, 110, {}).add('pc', 'ROOM12', 80, 330, {}).add('router', 'R1', 290, 220, { ports: ALL_OFF }).add('router', 'R2', 510, 220, { ports: ALL_OFF }).add('pc', 'PHONE', 710, 220, {})
      .wire('TABLET R1:g0/0', 'ROOM12 R1:g0/1', 'R1:g0/2 R2:g0/2', 'R2:g0/0 PHONE').done(),
    palette: [], locked: [], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Which network do the 50 computers receive?', input: 'Network with prefix', hint: '100 tablets need a /25, because a /26 only has 62 usable addresses. What begins after it?', checks: [{ is: 'answer', accept: ['192.168.50.128/26'] }], explain: '50 hosts need 6 host bits, so a /26. The first free address after 192.168.50.0/25 is .128.' },
      { id: 't2', text: 'Which network do the 20 phones receive?', input: 'Network with prefix', checks: [{ is: 'answer', accept: ['192.168.50.192/27'] }], explain: '20 hosts need 5 host bits: 30 usable addresses. The line follows at .224 with a /30.' },
      { id: 't3', text: 'R1 has its three addresses.', hint: 'TABLET is on g0/0, ROOM12 on g0/1, the line on g0/2.', checks: [{ is: 'address', dev: 'R1', ip: '192.168.50.1/25' }, { is: 'address', dev: 'R1', ip: '192.168.50.129/26' }, { is: 'address', dev: 'R1', ip: '192.168.50.225/30' }] },
      { id: 't4', text: 'R2 has its two addresses.', checks: [{ is: 'address', dev: 'R2', ip: '192.168.50.193/27' }, { is: 'address', dev: 'R2', ip: '192.168.50.226/30' }] },
      { id: 't5', text: 'The three devices have the last usable address of their network and the right gateway.', hint: 'You set hosts in their settings, not in the terminal.', checks: [{ is: 'address', dev: 'TABLET', ip: '192.168.50.126/25' }, { is: 'address', dev: 'ROOM12', ip: '192.168.50.190/26' }, { is: 'address', dev: 'PHONE', ip: '192.168.50.222/27' }, { is: 'ping', from: 'TABLET', to: 'ROOM12' }] },
      { id: 't6', text: 'PHONE reaches TABLET and ROOM12. R2 has at most one static route.', hint: 'Everything that R2 does not know itself lies behind R1. One default route is enough: ip route 0.0.0.0 0.0.0.0 and the next hop.', checks: [{ is: 'ping', from: 'PHONE', to: 'TABLET' }, { is: 'ping', from: 'PHONE', to: 'ROOM12' }, { is: 'routeCount', dev: 'R2', max: 1 }] },
    ],
    debrief: 'Largest first, and every network begins where the one before it ends: so no gap and no overlap can occur. From .228 on the block is free for later.',
  },
  {
    id: 'cli-v6-plan', title: 'IPv6 by command', minutes: 22, cli: true,
    scenario: 'A clinic has received 2001:db8:77::/48. Ward A is to be subnet 10, ward B subnet 20 and the line between the routers subnet ff. Every router interface takes the interface part ::1, except R2 on the line, which takes ::2. The computers configure themselves as soon as a router advertises a prefix.',
    objectives: ['Form subnets from a /48', 'Enable IPv6 routing and address interfaces', 'Write IPv6 routes'],
    start: net().add('pc', 'WARD-A', 80, 220, { v6: { auto: true } }).add('router', 'R1', 280, 220, { ports: ALL_OFF }).add('router', 'R2', 500, 220, { ports: ALL_OFF }).add('pc', 'WARD-B', 710, 220, { v6: { auto: true } })
      .wire('WARD-A R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 WARD-B').done(),
    palette: [], locked: ['WARD-A', 'WARD-B'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Which address with prefix does R1 receive in ward A?', input: 'Address with prefix', checks: [{ is: 'answer', accept: ['2001:db8:77:10::1/64'] }], explain: 'The /48 is followed by 16 bits for the subnet, here 10. Every LAN is a /64.' },
      { id: 't2', text: 'WARD-A has an address from its subnet, given by R1.', hint: 'In the configuration mode: ipv6 unicast-routing. In interface g0/0: ipv6 address …/64 and no shutdown. Without the first command the router does not advertise anything.', checks: [{ is: 'addr6', dev: 'WARD-A', cidr: '2001:db8:77:10::/64' }, { is: 'config', dev: 'R1', line: '^ipv6 unicast-routing', say: 'R1 does not route IPv6 yet.' }, { is: 'router6', dev: 'WARD-A', via: 'R1' }] },
      { id: 't3', text: 'The same for WARD-B and R2.', checks: [{ is: 'addr6', dev: 'WARD-B', cidr: '2001:db8:77:20::/64' }, { is: 'config', dev: 'R2', line: '^ipv6 unicast-routing', say: 'R2 does not route IPv6 yet.' }, { is: 'router6', dev: 'WARD-B', via: 'R2' }] },
      { id: 't4', text: 'The line between the routers works.', checks: [{ is: 'addr6', dev: 'R1', cidr: '2001:db8:77:ff::/64' }, { is: 'ping6', from: 'R1', to: '2001:db8:77:ff::2' }] },
      { id: 't5', text: 'Both wards reach each other.', hint: 'ipv6 route, then the network of the other ward with /64, then the address of the other router on the line. On both sides.', checks: [{ is: 'ping6', from: 'WARD-A', to: 'WARD-B' }, { is: 'ping6', from: 'WARD-B', to: 'WARD-A' }] },
      { id: 't6', text: 'Both configurations are saved.', checks: [{ is: 'config', dev: 'R1', line: '^ipv6 route', say: 'R1 has no IPv6 route yet.' }, { is: 'saved', dev: 'R1' }, { is: 'saved', dev: 'R2' }] },
    ],
    debrief: 'The thinking is the same as with IPv4: interface, network, next hop. What is new is a single command, ipv6 unicast-routing, and without it everything looks right and nothing works.',
  },
  {
    id: 'v6-half-broken', title: 'Works with 4, not with 6', minutes: 16, quietFeedback: true, cli: true,
    scenario: 'Since the conversion to dual stack, users report that the clinic portal “sometimes takes a moment”. A colleague says: “I can ping the server, so the network is fine.” The ping went to 10.94.2.10.',
    objectives: ['Test both protocols separately', 'Find a missing way back', 'Repair one protocol without touching the other'],
    start: net().add('pc', 'PC1', 80, 220, { ip: '10.94.1.10/24', gateway: '10.94.1.1', v6: { auto: true } })
      .add('router', 'R1', 280, 220, { ips: { 'g0/0': '10.94.1.1/24', 'g0/1': '10.255.94.1/30' }, ports: { 'g0/0': { ip6: '2001:db8:94:1::1/64', ra: 'on' }, 'g0/1': { ip6: '2001:db8:94:ff::1/64', ra: 'on' } }, routes: [{ dest: '10.94.2.0/24', nextHop: '10.255.94.2' }], v6: { routing: true, routes: [{ dest: '2001:db8:94:2::/64', nextHop: '2001:db8:94:ff::2' }] } })
      .add('router', 'R2', 500, 220, { ips: { 'g0/0': '10.94.2.1/24', 'g0/1': '10.255.94.2/30' }, ports: { 'g0/0': { ip6: '2001:db8:94:2::1/64', ra: 'on' }, 'g0/1': { ip6: '2001:db8:94:ff::2/64', ra: 'on' } }, routes: [{ dest: '10.94.1.0/24', nextHop: '10.255.94.1' }], v6: { routing: true, routes: [{ dest: '2001:db8:94:10::/64', nextHop: '2001:db8:94:ff::1' }] } })
      .add('server', 'PORTAL', 710, 220, { ip: '10.94.2.10/24', gateway: '10.94.2.1', services: { http: true }, ports: { eth0: { ip6: '2001:db8:94:2::10/64' } }, v6: { gateway: '2001:db8:94:2::1' } })
      .wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 PORTAL').done(),
    palette: [], locked: ['PC1', 'PORTAL'], tools: ['Terminal', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Ping PORTAL from PC1 over IPv4 and over IPv6.', hint: 'The IPv6 address of PORTAL is 2001:db8:94:2::10.', checks: [{ is: 'ran', dev: 'PC1', cmd: '^ping\\s+(-4\\s+)?10\\.94\\.2\\.10' }, { is: 'ran', dev: 'PC1', cmd: '^ping\\s+(-6\\s+)?2001:db8:94:2::10' }] },
      { id: 't2', text: 'Follow the IPv6 packet in the packet view and read the IPv6 routing tables of both routers. Where is the fault?', options: ['R2 has no route back to the network of PC1', 'R1 has no route to the network of PORTAL', 'PC1 has no IPv6 address', 'PORTAL does not answer IPv6'], checks: [{ is: 'ran', dev: 'R2', cmd: '^show\\s+ipv6\\s+route' }, { is: 'choice', answer: 'R2 has no route back to the network of PC1' }], explain: 'The request arrives, the answer finds no way back. In the table of R2 there is subnet 10 instead of subnet 1.' },
      { id: 't3', text: 'PC1 reaches PORTAL over IPv6.', checks: [{ is: 'ping6', from: 'PC1', to: '2001:db8:94:2::10' }] },
      { id: 't4', text: 'The wrong route is gone.', checks: [{ is: 'config', dev: 'R2', line: '2001:db8:94:10::/64', not: true, say: 'R2 still has the route to a network that does not exist.' }] },
      { id: 't5', text: 'IPv4 works as before, and R2 keeps the repair after a restart.', checks: [{ is: 'ping', from: 'PC1', to: 'PORTAL' }, { is: 'ping6', from: 'PC1', to: '2001:db8:94:2::10' }, { is: 'saved', dev: 'R2' }] },
    ],
    debrief: 'A dual-stack network is two networks on the same cables. Programs try IPv6 first and fall back to IPv4 after a short wait, so a broken IPv6 does not show as an outage, only as “sometimes slow”. Always test both.',
  },
  {
    id: 'cli-port-health', title: 'Three ports, three complaints', minutes: 20, cli: true,
    scenario: 'Three people in one room complain about SW1. LEA has no connection at all. TOM has one, but copying files takes forever. IDA was moved from another office and only reaches the wrong colleagues. Last month somebody “optimised” the ports by hand.',
    objectives: ['Read port status and error counters', 'Tell a switched-off port from a mismatch', 'Put ports in order and describe them'],
    start: net().add('pc', 'LEA', 90, 90, { ip: '10.95.1.11/24' }).add('pc', 'TOM', 90, 220, { ip: '10.95.1.12/24' }).add('pc', 'IDA', 90, 350, { ip: '10.95.1.13/24' })
      .add('switch', 'SW1', 380, 220, { ports: { 'fa0/1': off, 'fa0/2': { phy: '100full' }, 'fa0/3': { vlan: 30 } } }).add('server', 'FILES', 660, 220, { ip: '10.95.1.50/24', services: { http: true } })
      .wire('LEA SW1:fa0/1', 'TOM SW1:fa0/2', 'IDA SW1:fa0/3', 'FILES SW1:fa0/8').done(),
    palette: [], locked: ['LEA', 'TOM', 'IDA', 'FILES'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Display the status of all ports and the details of fa0/2.', hint: 'show interfaces status, then show interfaces fa0/2', checks: [{ is: 'ran', dev: 'SW1', cmd: '^show\\s+int\\S*\\s+status' }, { is: 'ran', dev: 'SW1', cmd: '^show\\s+int\\S*\\s+fa\\S*0/2' }] },
      { id: 't2', text: 'Why is TOM slow?', options: ['The port is fixed to full duplex, and TOM’s computer therefore fell back to half duplex', 'The cable of TOM is damaged', 'The port runs at 10 Mbit/s', 'TOM is in the wrong VLAN'], checks: [{ is: 'choice', answer: 'The port is fixed to full duplex, and TOM’s computer therefore fell back to half duplex' }], explain: 'If one side is fixed, the other gets no answer to its negotiation. It recognises the speed but must assume half duplex. CRC errors and runts on the full-duplex side are the typical trace.' },
      { id: 't3', text: 'LEA reaches FILES.', checks: [{ is: 'ping', from: 'LEA', to: 'FILES' }] },
      { id: 't4', text: 'TOM’s link negotiates by itself and no longer counts errors.', hint: 'In interface fa0/2: speed auto and duplex auto', checks: [{ is: 'cleanLink', dev: 'TOM' }] },
      { id: 't5', text: 'IDA reaches FILES.', hint: 'Compare the VLAN of fa0/3 with the others: show vlan brief', checks: [{ is: 'ping', from: 'IDA', to: 'FILES' }] },
      { id: 't6', text: 'The ports fa0/1 to fa0/3 each carry the name of the person as their description, and everything is saved.', checks: [{ is: 'config', dev: 'SW1', line: '^ description .*lea', say: 'No port is described with LEA yet.' }, { is: 'config', dev: 'SW1', line: '^ description .*tom', say: 'No port is described with TOM yet.' }, { is: 'config', dev: 'SW1', line: '^ description .*ida', say: 'No port is described with IDA yet.' }, { is: 'saved', dev: 'SW1' }] },
    ],
    debrief: 'All three lamps could have been green or dark for a dozen reasons. The status list separates them in one look: disabled, wrong VLAN, and a link whose counters grow.',
  },
  {
    id: 'cli-vlan-office', title: 'Two VLANs, two switches, one router', minutes: 28, cli: true,
    scenario: 'A tax office moves in. VLAN 10 is called OFFICE with 10.96.10.0/24, VLAN 20 is called GUESTS with 10.96.20.0/24. ANN and CEM work in the office, BEA’s device belongs to the guests. R1 routes between both over one cable and is the first address of each network. The computers are set up, the three devices in the middle are empty.',
    objectives: ['Create VLANs and assign ports', 'Build a trunk that carries only what is needed', 'Configure sub-interfaces on a router'],
    start: net().add('pc', 'ANN', 80, 120, { ip: '10.96.10.11/24', gateway: '10.96.10.1' }).add('pc', 'BEA', 80, 330, { ip: '10.96.20.12/24', gateway: '10.96.20.1' }).add('switch', 'SW1', 270, 220).add('router', 'R1', 400, 80, { ports: ALL_OFF }).add('switch', 'SW2', 530, 220).add('pc', 'CEM', 710, 220, { ip: '10.96.10.13/24', gateway: '10.96.10.1' })
      .wire('ANN SW1:fa0/1', 'BEA SW1:fa0/2', 'SW1:fa0/7 R1:g0/0', 'SW1:fa0/8 SW2:fa0/8', 'SW2:fa0/1 CEM').done(),
    palette: [], locked: ['ANN', 'BEA', 'CEM'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'On SW1 the VLANs 10 and 20 exist with their names.', hint: 'vlan 10, then name OFFICE', checks: [{ is: 'config', dev: 'SW1', line: '^ name OFFICE$', say: 'SW1 has no VLAN with the name OFFICE.' }, { is: 'config', dev: 'SW1', line: '^ name GUESTS$', say: 'SW1 has no VLAN with the name GUESTS.' }] },
      { id: 't2', text: 'ANN, BEA and CEM are in their VLANs.', hint: 'interface fa0/1, switchport mode access, switchport access vlan 10', checks: [{ is: 'vlan', dev: 'ANN', vlan: 10 }, { is: 'vlan', dev: 'BEA', vlan: 20 }, { is: 'vlan', dev: 'CEM', vlan: 10 }] },
      { id: 't3', text: 'The connection between the switches is a trunk. It carries VLAN 10, which SW2 needs, and not VLAN 20.', hint: 'switchport mode trunk and switchport trunk allowed vlan 10, on both ends', checks: [{ is: 'trunk', a: 'SW1', b: 'SW2', vlans: [10], not: [20] }, { is: 'ping', from: 'ANN', to: 'CEM' }] },
      { id: 't4', text: 'The port towards R1 is a trunk for VLAN 10 and 20.', checks: [{ is: 'trunk', a: 'SW1', b: 'R1', vlans: [10, 20] }] },
      { id: 't5', text: 'R1 is the gateway of both networks.', hint: 'Switch on g0/0 itself first. Then interface g0/0.10 with encapsulation dot1q 10 and the address, and the same for 20.', checks: [{ is: 'pingIp', from: 'ANN', ip: '10.96.10.1' }, { is: 'pingIp', from: 'BEA', ip: '10.96.20.1' }] },
      { id: 't6', text: 'BEA and CEM reach each other through R1, and all three devices are saved.', checks: [{ is: 'path', from: 'BEA', to: 'CEM', via: ['R1'] }, { is: 'saved', dev: 'SW1' }, { is: 'saved', dev: 'SW2' }, { is: 'saved', dev: 'R1' }] },
    ],
    debrief: 'VLAN, port, trunk, gateway: each step could be tested before the next one began. That guests reach the office now is a consequence of routing. Who may talk to whom is decided by rules, and that is a task for the firewall.',
  },
  {
    id: 'cli-static-chain', title: 'Three routers, four lines', minutes: 20, cli: true,
    scenario: 'Three sites hang on a chain: PC1 behind R1, PC2 behind R2, PC3 behind R3. All interfaces are set up, but no router has a route. R1 and R3 are at the ends and are to manage with a single line each.',
    objectives: ['Decide where a default route is enough', 'Write static routes by command', 'Correct a wrong line cleanly'],
    start: typed(net().add('pc', 'PC1', 60, 330, { ip: '10.97.1.10/24', gateway: '10.97.1.1' }).add('router', 'R1', 160, 180, { ips: { 'g0/0': '10.97.1.1/24', 'g0/1': '10.255.97.1/30' } }).add('pc', 'PC2', 390, 330, { ip: '10.97.2.10/24', gateway: '10.97.2.1' }).add('router', 'R2', 390, 180, { ips: { 'g0/0': '10.97.2.1/24', 'g0/1': '10.255.97.2/30', 'g0/2': '10.255.97.5/30' } }).add('router', 'R3', 620, 180, { ips: { 'g0/0': '10.97.3.1/24', 'g0/1': '10.255.97.6/30' } }).add('pc', 'PC3', 720, 330, { ip: '10.97.3.10/24', gateway: '10.97.3.1' })
      .wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 PC2', 'R2:g0/2 R3:g0/1', 'R3:g0/0 PC3').done(), 'R2', 'ip route 10.97.3.0 255.255.255.0 10.255.97.1', 'end', 'write memory'),
    palette: [], locked: ['PC1', 'PC2', 'PC3'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'R1 knows nothing beyond its own two networks. Which next hop does its default route need?', input: 'Address', checks: [{ is: 'answer', accept: ['10.255.97.2'] }], explain: 'The next hop is the address of the neighbour on the common line, never an address of the router itself.' },
      { id: 't2', text: 'PC1 and PC2 reach each other. R1 has exactly one static route.', hint: 'On R1: ip route 0.0.0.0 0.0.0.0 and the next hop. R2 needs the way back to 10.97.1.0/24.', checks: [{ is: 'ping', from: 'PC1', to: 'PC2' }, { is: 'routeCount', dev: 'R1', max: 1 }] },
      { id: 't3', text: 'PC2 and PC3 reach each other. Somebody already entered a route on R2, and it is wrong.', hint: 'show ip route on R2. A second line does not replace the first: take the wrong one back with “no” in front of it.', checks: [{ is: 'ping', from: 'PC2', to: 'PC3' }, { is: 'config', dev: 'R2', line: '^ip route 10\\.97\\.3\\.0 \\S+ 10\\.255\\.97\\.1$', not: true, say: 'The wrong route of R2 is still there.' }] },
      { id: 't4', text: 'PC1 reaches PC3, along R1, R2 and R3.', checks: [{ is: 'path', from: 'PC1', to: 'PC3', via: ['R1', 'R2', 'R3'] }, { is: 'routeCount', dev: 'R3', max: 1 }] },
      { id: 't5', text: 'All three routers are saved.', checks: [{ is: 'path', from: 'PC1', to: 'PC3', via: ['R1', 'R2', 'R3'] }, { is: 'saved', dev: 'R1' }, { is: 'saved', dev: 'R2' }, { is: 'saved', dev: 'R3' }] },
    ],
    debrief: 'Four lines are enough for three sites: one default route at each end and two exact routes in the middle. The middle must not have a default route here: a packet for an unknown network would circle between two routers.',
  },
  {
    id: 'cli-ospf-area', title: 'OSPF, typed by hand', minutes: 26, cli: true,
    scenario: 'The chain R1, R2, R3 is to learn its routes by itself. R3 also has the line to the provider, whose router happens to speak OSPF as well. The provider must not become a neighbour. Nobody in the LANs may receive hellos.',
    objectives: ['Write network statements with wildcard masks', 'Keep a provider line out of OSPF', 'Pass on a default route'],
    start: net().add('pc', 'PC1', 60, 330, { ip: '10.98.1.10/24', gateway: '10.98.1.1' }).add('router', 'R1', 130, 180, { ips: { 'g0/0': '10.98.1.1/24', 'g0/1': '10.255.98.1/30' } }).add('router', 'R2', 310, 180, { ips: { 'g0/1': '10.255.98.2/30', 'g0/2': '10.255.98.5/30' } }).add('router', 'R3', 480, 180, { ips: { 'g0/0': '10.98.3.1/24', 'g0/1': '10.255.98.6/30', 'g0/2': '203.0.113.2/30' }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }] }).add('pc', 'PC3', 480, 330, { ip: '10.98.3.10/24', gateway: '10.98.3.1' })
      .add('router', 'ISP', 640, 180, { ips: { 'g0/0': '203.0.113.1/30', 'g0/1': '198.51.100.1/24' }, routes: [{ dest: '10.98.0.0/16', nextHop: '203.0.113.2' }], ospf: {} }).add('server', 'WEB', 730, 330, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/2 R3:g0/1', 'R3:g0/0 PC3', 'R3:g0/2 ISP:g0/0', 'ISP:g0/1 WEB').done(),
    palette: [], locked: ['PC1', 'PC3', 'ISP', 'WEB'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Which wildcard mask belongs to a /30?', input: 'Wildcard mask', checks: [{ is: 'answer', accept: ['0.0.0.3'] }], explain: '255.255.255.255 minus 255.255.255.252. Where the wildcard has a one, the bit does not matter.' },
      { id: 't2', text: 'R1, R2 and R3 are neighbours along the chain.', hint: 'router ospf 1, then for every own network: network, address, wildcard mask, area 0', checks: [{ is: 'adjacent', a: 'R1', b: 'R2' }, { is: 'adjacent', a: 'R2', b: 'R3' }] },
      { id: 't3', text: 'PC1 reaches PC3 without a new static route.', checks: [{ is: 'ping', from: 'PC1', to: 'PC3' }, { is: 'routeCount', dev: 'R1', max: 0 }, { is: 'routeCount', dev: 'R2', max: 0 }, { is: 'routeCount', dev: 'R3', max: 1 }] },
      { id: 't4', text: 'The LAN interfaces of R1 and R3 are passive.', hint: 'Within router ospf 1: passive-interface g0/0', checks: [{ is: 'config', dev: 'R1', line: '^ passive-interface GigabitEthernet0/0$', say: 'R1 still sends hellos into its LAN.' }, { is: 'config', dev: 'R3', line: '^ passive-interface GigabitEthernet0/0$', say: 'R3 still sends hellos into its LAN.' }, { is: 'ping', from: 'PC1', to: 'PC3' }] },
      { id: 't5', text: 'R3 has neighbours, but the provider is not one of them.', hint: 'The network of the provider line simply does not appear in any network statement.', checks: [{ is: 'adjacent', a: 'R2', b: 'R3' }, { is: 'adjacent', a: 'R3', b: 'ISP', not: true }] },
      { id: 't6', text: 'PC1 opens the website on WEB (198.51.100.7), and the three routers are saved.', hint: 'R3 knows the way out. It passes it on with default-information originate.', checks: [{ is: 'http', from: 'PC1', target: '198.51.100.7' }, { is: 'routeCount', dev: 'R1', max: 0 }, { is: 'saved', dev: 'R1' }, { is: 'saved', dev: 'R2' }, { is: 'saved', dev: 'R3' }] },
    ],
    debrief: 'A network statement does not announce a network. It selects interfaces. Those take part, and their networks are advertised. Whoever writes 0.0.0.0 255.255.255.255 selects all of them, including the one to the provider.',
  },
  {
    id: 'https-three-warnings', title: 'Three websites, three warnings', minutes: 18,
    scenario: 'Monday, 8:10. Three internal websites show a certificate warning. All three answer over HTTP, and everybody already clicks the warnings away. The help desk suggests switching off the check in the browser.',
    objectives: ['Read the details of a certificate with curl', 'Tell three causes of a warning apart', 'Repair the server instead of the client'],
    start: net().add('pc', 'PC1', 90, 220, { ip: '10.99.0.10/24', dns: '10.99.0.53' }).add('switch', 'SW1', 300, 220).add('server', 'NS1', 300, 380, { ip: '10.99.0.53/24', services: { dns: { 'shop.office.test': '10.99.0.21', 'intranet.office.test': '10.99.0.22', 'wiki.office.test': '10.99.0.23' } } })
      .add('server', 'SHOP', 600, 90, { ip: '10.99.0.21/24', services: { http: true, https: { name: 'shop.office.test', issuer: 'public', expired: true } } }).add('server', 'INTRANET', 680, 220, { ip: '10.99.0.22/24', services: { http: true, https: { name: 'portal.office.test', issuer: 'public' } } }).add('server', 'WIKI', 600, 350, { ip: '10.99.0.23/24', services: { http: true, https: { name: 'wiki.office.test', issuer: 'self' } } })
      .wire('PC1 SW1', 'NS1 SW1', 'SHOP SW1', 'INTRANET SW1', 'WIKI SW1').done(),
    palette: [], locked: ['PC1', 'NS1', 'SW1'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Open all three websites from PC1 over HTTPS.', hint: 'curl -v https://shop.office.test, and the same with intranet and wiki. With -v you see the certificate.', checks: [{ is: 'ran', dev: 'PC1', cmd: 'https://shop\\.office\\.test' }, { is: 'ran', dev: 'PC1', cmd: 'https://intranet\\.office\\.test' }, { is: 'ran', dev: 'PC1', cmd: 'https://wiki\\.office\\.test' }] },
      { id: 't2', text: 'What is wrong with the shop?', options: ['Its certificate has expired', 'Its certificate is made out to another name', 'Nobody the client knows vouches for its certificate', 'The server does not listen on port 443'], checks: [{ is: 'choice', answer: 'Its certificate has expired' }], explain: 'Name and issuer are right, only the date has passed. The cause is usually a renewal that nobody watched.' },
      { id: 't3', text: 'To which name is the certificate of the intranet made out?', input: 'Name', checks: [{ is: 'answer', accept: ['portal.office.test'] }], explain: 'The website was renamed, its certificate was not.' },
      { id: 't4', text: 'The shop opens without a warning.', hint: 'Select SHOP and look at the certificate in its settings.', checks: [{ is: 'https', from: 'PC1', host: 'shop.office.test' }] },
      { id: 't5', text: 'The intranet opens without a warning.', checks: [{ is: 'https', from: 'PC1', host: 'intranet.office.test' }] },
      { id: 't6', text: 'The wiki opens without a warning.', checks: [{ is: 'https', from: 'PC1', host: 'wiki.office.test' }] },
      { id: 't7', text: 'What would `curl -k` have changed?', options: ['The warning would be gone, and with it the proof of who answers', 'The connection would no longer be encrypted', 'The server would have renewed its certificate', 'Nothing, -k only shortens the output'], checks: [{ is: 'choice', answer: 'The warning would be gone, and with it the proof of who answers' }], explain: 'The connection is still encrypted, but possibly with a stranger in the middle. Without the check nobody notices.' },
    ],
    debrief: 'A certificate must be valid in time, be made out to the right name and come from somebody the client trusts. Every warning names one of the three. For internal names many companies run their own authority and distribute its certificate to all computers; here a public one stands in for it.',
  },
  {
    id: 'cli-harden-router', title: 'Close the door of the router', minutes: 24, cli: true,
    scenario: 'An inspection found that R1 accepts Telnet, and its passwords are in clear text in the configuration. The present password for enable is “letmein”. Put it in order: a personal account, SSH only, and no readable password any more. Invent the new passwords yourself, and do not use any that you have somewhere else.',
    objectives: ['Find readable passwords in a configuration', 'Set up SSH with a local account', 'Switch off Telnet and prove it'],
    start: net().add('pc', 'ADMIN', 110, 220, { ip: '10.85.1.10/24', gateway: '10.85.1.1' }).add('router', 'R1', 390, 220, { ips: { 'g0/0': '10.85.1.1/24', 'g0/1': '10.85.2.1/24' }, admin: { enable: { kind: 'password', value: 'letmein' }, vty: { login: 'line', password: 'printer7', input: 'all' } } }).add('pc', 'GUEST', 670, 220, { ip: '10.85.2.20/24', gateway: '10.85.2.1' })
      .wire('ADMIN R1:g0/0', 'R1:g0/1 GUEST').done(),
    palette: [], locked: ['ADMIN', 'GUEST'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Display the running configuration. Which password protects Telnet?', input: 'Password', hint: 'enable asks for the password from the scenario. Then look at the end of show running-config: line vty.', checks: [{ is: 'ran', dev: 'R1', cmd: '^show\\s+running-config' }, { is: 'answer', accept: ['printer7'] }], explain: 'Whoever sees this configuration once, for example in an old backup, can log in.' },
      { id: 't2', text: 'The password for enable is only stored as a checksum.', hint: 'enable secret and a new password, then no enable password', checks: [{ is: 'config', dev: 'R1', line: '^enable secret', say: 'There is no enable secret yet.' }, { is: 'config', dev: 'R1', line: '^enable password', not: true, say: 'The readable enable password is still there.' }] },
      { id: 't3', text: 'There is at least one personal account, without a readable password.', hint: 'username, a name, secret, a password', checks: [{ is: 'config', dev: 'R1', line: '^username \\S+ secret', say: 'There is no account with a secret yet.' }, { is: 'config', dev: 'R1', line: '^username \\S+ password', not: true, say: 'One account still has a readable password.' }] },
      { id: 't4', text: 'ADMIN reaches R1 over SSH, which means TCP port 22.', hint: 'SSH needs a key pair: ip domain-name, then crypto key generate rsa. On line vty 0 4: login local and transport input ssh.', checks: [{ is: 'http', from: 'ADMIN', target: '10.85.1.1', port: 22 }] },
      { id: 't5', text: 'Telnet, TCP port 23, no longer answers, neither for ADMIN nor for GUEST.', hint: 'Test both from ADMIN: ssh 10.85.1.1, and curl http://10.85.1.1:23 for the Telnet port.', checks: [{ is: 'http', from: 'ADMIN', target: '10.85.1.1', port: 23, ok: false }, { is: 'http', from: 'GUEST', target: '10.85.2.1', port: 23, ok: false }] },
      { id: 't6', text: 'The old Telnet password is gone as well, and the configuration is saved.', hint: 'On line vty 0 4: no password', checks: [{ is: 'config', dev: 'R1', line: '^ password ', not: true, say: 'The old password is still on the line.' }, { is: 'http', from: 'ADMIN', target: '10.85.1.1', port: 22 }, { is: 'saved', dev: 'R1' }] },
    ],
    debrief: 'Create the new access first, test it, and only then close the old one: otherwise you lock yourself out. GUEST can still reach the SSH port. An access list on the line would close that too. This simulator does not offer one there.',
  },
  {
    id: 'host-firewall', title: 'A firewall on the server itself', minutes: 18,
    scenario: 'The server APP stands behind R1, which filters nothing. APP runs a website with TLS, an old website without it and SSH. Everybody may use the TLS website. SSH is only for the administration network 10.86.10.0/24. Nothing else is to be reachable, whatever happens on the network in front of it.',
    objectives: ['Write rules for incoming connections with ufw', 'Switch on a firewall without locking yourself out', 'Prove both what is open and what is closed'],
    start: net().add('pc', 'ADMIN', 90, 110, { ip: '10.86.10.5/24', gateway: '10.86.10.1' }).add('pc', 'STAFF', 90, 330, { ip: '10.86.20.7/24', gateway: '10.86.20.1' }).add('router', 'R1', 360, 220, { ips: { 'g0/0': '10.86.10.1/24', 'g0/1': '10.86.20.1/24', 'g0/2': '10.86.30.1/24' } }).add('server', 'APP', 650, 220, { ip: '10.86.30.10/24', gateway: '10.86.30.1', services: { http: true, https: { name: 'app.office.test', issuer: 'public' }, ssh: true } })
      .wire('ADMIN R1:g0/0', 'STAFF R1:g0/1', 'R1:g0/2 APP').done(),
    palette: [], locked: ['ADMIN', 'STAFF', 'R1'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'Display on APP which ports listen, and the state of its firewall.', hint: 'ss -tuln and sudo ufw status', checks: [{ is: 'ran', dev: 'APP', cmd: '^ss\\b' }, { is: 'ran', dev: 'APP', cmd: '^sudo\\s+ufw\\s+status' }] },
      { id: 't2', text: 'You are connected to a distant server over SSH and type `sudo ufw enable` as the first command. What happens?', options: ['New SSH connections are dropped, and you can no longer get in', 'Nothing, because a firewall without rules permits everything', 'Only outgoing connections are dropped', 'ufw recognises SSH and creates the rule itself'], checks: [{ is: 'choice', answer: 'New SSH connections are dropped, and you can no longer get in' }], explain: 'Without a rule, everything incoming is dropped. So the rule for SSH comes first, then enable.' },
      { id: 't3', text: 'The firewall on APP is active, and STAFF and ADMIN open the TLS website (TCP 443).', hint: 'sudo ufw allow 443/tcp', checks: [{ is: 'http', from: 'STAFF', target: 'APP', port: 443 }, { is: 'http', from: 'ADMIN', target: 'APP', port: 443 }, { is: 'http', from: 'STAFF', target: 'APP', port: 80, ok: false }] },
      { id: 't4', text: 'SSH works for ADMIN and not for STAFF.', hint: 'sudo ufw allow from 10.86.10.0/24 to any port 22 proto tcp', checks: [{ is: 'http', from: 'ADMIN', target: 'APP', port: 22 }, { is: 'http', from: 'STAFF', target: 'APP', port: 22, ok: false }] },
      { id: 't5', text: 'The old website on port 80 is closed for everybody, although it still runs.', checks: [{ is: 'http', from: 'STAFF', target: 'APP', port: 80, ok: false }, { is: 'http', from: 'ADMIN', target: 'APP', port: 80, ok: false }] },
    ],
    debrief: 'A firewall on the server also protects it from its neighbours in the same network, where no other firewall ever sees the traffic. It does not replace the one at the border: two independent layers forgive one mistake.',
  },
  {
    id: 'draw-the-plan', title: 'A network without papers', minutes: 20, cli: true,
    scenario: 'You take over a small site. There is no documentation, and the diagram only shows which devices exist. You may look at everything and change nothing. Write down what the plan is missing.',
    objectives: ['Collect facts with show commands', 'Assign hosts to ports, VLANs and networks', 'Fill in a plan that others can use'],
    start: net().add('pc', 'FRONT', 60, 110, { ip: '10.87.14.33/28', gateway: '10.87.14.46' }).add('pc', 'LAB-PC', 60, 330, { ip: '10.87.14.70/26', gateway: '10.87.14.65' })
      .add('switch', 'SW1', 240, 220, { ports: { 'fa0/3': { vlan: 14 }, 'fa0/6': { vlan: 27 }, 'fa0/8': { mode: 'trunk', allowed: '14,27' } } })
      .add('router', 'R1', 410, 220, { subs: { 'g0/0.14': '10.87.14.46/28', 'g0/0.27': '10.87.14.65/26' }, ips: { 'g0/1': '172.20.5.9/30' }, routes: [{ dest: '10.87.200.0/22', nextHop: '172.20.5.10' }] })
      .add('router', 'R2', 580, 220, { ips: { 'g0/0': '10.87.203.254/22', 'g0/1': '172.20.5.10/30' }, routes: [{ dest: '10.87.14.0/24', nextHop: '172.20.5.9' }] }).add('server', 'DATA', 730, 220, { ip: '10.87.201.5/22', gateway: '10.87.203.254', services: { http: true, ssh: true } })
      .wire('FRONT SW1:fa0/3', 'LAB-PC SW1:fa0/6', 'SW1:fa0/8 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 DATA').done(),
    palette: [], locked: ['FRONT', 'LAB-PC', 'SW1', 'R1', 'R2', 'DATA'], tools: ['Terminal'],
    tasks: [
      { id: 't1', text: 'To which port of SW1 is FRONT connected?', input: 'Port', hint: 'Read the MAC address of FRONT with ipconfig /all. Ping its gateway, then look for the address with show mac address-table on SW1.', checks: [{ is: 'answer', accept: ['fa0/3', 'fastethernet0/3', 'fastethernet 0/3', 'fa 0/3', '0/3'] }] },
      { id: 't2', text: 'In which VLAN is LAB-PC?', input: 'VLAN number', checks: [{ is: 'answer', accept: ['27', 'vlan 27', 'vlan27'] }] },
      { id: 't3', text: 'Which network does FRONT belong to?', input: 'Network with prefix', hint: 'A /28 has blocks of 16 addresses.', checks: [{ is: 'answer', accept: ['10.87.14.32/28'] }], explain: 'The blocks begin at 0, 16, 32 and 48. The address .33 lies in the third one.' },
      { id: 't4', text: 'Which address does R2 have on the line to R1?', input: 'Address', checks: [{ is: 'answer', accept: ['172.20.5.10', '172.20.5.10/30'] }] },
      { id: 't5', text: 'Which network lies behind R2?', input: 'Network with prefix', checks: [{ is: 'answer', accept: ['10.87.200.0/22'] }], explain: 'A /22 covers four values in the third octet: 200 to 203. That explains why the gateway has the address 10.87.203.254.' },
      { id: 't6', text: 'On which TCP ports does DATA listen? Write the smaller number first, separated by a comma.', input: 'Ports', hint: 'ss -tuln on DATA', checks: [{ is: 'answer', accept: ['22,80', '22 80', '22 and 80', '22 və 80'] }] },
      { id: 't7', text: 'The way from FRONT to DATA is verified with a trace.', checks: [{ is: 'ran', dev: 'FRONT', cmd: '^tracert\\s+10\\.87\\.201\\.5' }] },
    ],
    debrief: 'Seven facts, a few minutes, and the next fault costs half the time. A plan does not need to be pretty. It needs the port, the VLAN, the network, the gateway and the neighbour, and a date.',
  },
  {
    id: 'monday-mixed', title: 'One website, four reasons', minutes: 30, quietFeedback: true, cli: true,
    scenario: 'After a weekend of “small changes” nobody reaches https://plan.office.test properly any more. ROSA (VLAN 10) sees the wrong page or an error, OMAR (VLAN 20) sees nothing at all. Four people each changed one thing, on four different devices. Nobody remembers what.',
    objectives: ['Separate several independent faults', 'Work across layers without being told which one', 'Prove the whole path at the end'],
    start: typed(net().add('pc', 'ROSA', 60, 110, { ip: '10.89.10.11/24', gateway: '10.89.10.1', dns: '10.89.50.53' }).add('pc', 'OMAR', 60, 330, { ip: '10.89.20.12/24', gateway: '10.89.20.1', dns: '10.89.50.53' })
      .add('switch', 'SW1', 200, 220, { ports: { 'fa0/1': { vlan: 10 }, 'fa0/2': { vlan: 20 }, 'fa0/8': { mode: 'trunk', allowed: '10' } } }).add('switch', 'SW2', 330, 220, { ports: { 'fa0/7': { mode: 'trunk', allowed: '10,20' }, 'fa0/8': { mode: 'trunk', allowed: '10,20' } } })
      .add('router', 'R1', 450, 220, { subs: { 'g0/0.10': '10.89.10.1/24', 'g0/0.20': '10.89.20.1/24' }, ips: { 'g0/1': '10.255.89.1/30' }, routes: [{ dest: '10.89.50.0/24', nextHop: '10.255.89.2' }] })
      .add('router', 'R2', 580, 220, { ips: { 'g0/0': '10.89.50.1/24', 'g0/1': '10.255.89.2/30' }, routes: [{ dest: '10.89.10.0/24', nextHop: '10.255.89.1' }, { dest: '10.89.20.0/24', nextHop: '10.255.89.1' }] }).add('switch', 'SW3', 660, 340)
      .add('server', 'NS1', 560, 420, { ip: '10.89.50.53/24', gateway: '10.89.50.1', services: { dns: { 'plan.office.test': '10.89.50.99' } } }).add('server', 'PLAN', 740, 220, { ip: '10.89.50.20/24', gateway: '10.89.50.1', services: { https: { name: 'plan.office.test', issuer: 'public', expired: true } } }).add('server', 'OLD', 740, 430, { ip: '10.89.50.99/24', gateway: '10.89.50.1', services: { http: true } })
      .wire('ROSA SW1:fa0/1', 'OMAR SW1:fa0/2', 'SW1:fa0/8 SW2:fa0/8', 'SW2:fa0/7 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 SW3', 'SW3 NS1', 'SW3 PLAN', 'SW3 OLD').done(), 'R2', 'no ip route 10.89.20.0 255.255.255.0'),
    palette: [], locked: ['ROSA', 'OMAR', 'SW2', 'SW3', 'OLD'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'OMAR reaches the gateway 10.89.20.1.', checks: [{ is: 'pingIp', from: 'OMAR', ip: '10.89.20.1' }] },
      { id: 't2', text: 'OMAR reaches the name server 10.89.50.53.', checks: [{ is: 'pingIp', from: 'OMAR', ip: '10.89.50.53' }] },
      { id: 't3', text: 'The name plan.office.test leads to the right server, 10.89.50.20.', checks: [{ is: 'resolve', from: 'ROSA', name: 'plan.office.test', answer: '10.89.50.20' }] },
      { id: 't4', text: 'ROSA and OMAR open https://plan.office.test without a warning.', checks: [{ is: 'https', from: 'ROSA', host: 'plan.office.test' }, { is: 'https', from: 'OMAR', host: 'plan.office.test' }] },
      { id: 't5', text: 'R1 has a description on g0/1 that contains R2, so that the next person finds their way faster.', checks: [{ is: 'config', dev: 'R1', line: '^ description .*R2', say: 'No port of R1 mentions R2 yet.' }] },
      { id: 't6', text: 'What was changed on SW1, R1 and R2 is still there after a restart.', checks: [{ is: 'https', from: 'OMAR', host: 'plan.office.test' }, { is: 'config', dev: 'R1', line: '^ description .*R2', say: 'The change on R1 is not finished yet.' }, { is: 'saved', dev: 'SW1' }, { is: 'saved', dev: 'R1' }, { is: 'saved', dev: 'R2' }] },
    ],
    debrief: 'Trunk, way back, name, certificate: four faults that hide behind each other, and a missing description that helped nobody to find them. Whoever repairs only the first one and then tests only the website believes that nothing has improved. So test every layer on its own.',
  },
]

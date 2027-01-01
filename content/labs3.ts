import type { Lab } from '../shared/labs.ts'
import { net } from '../shared/sim/build.ts'

/** Labs added with the revision of the modules (see docs/ACADEMY_2.0_CURRICULUM_PLAN.md). Every one has a reference solution in tests/solutions.ts. */
export const REVISED_LABS: Lab[] = [
  {
    id: 'ospf-first-pair', title: 'The first two neighbours', minutes: 12,
    scenario: 'Two offices are connected by a fibre. A colleague has configured OSPF on R1 and gone home. R2 only has its addresses. PC1 cannot reach PC2. You are to finish the job, without a single static route.',
    objectives: ['Read an empty neighbour table', 'Enable OSPF on the second side', 'Find a learned route in the routing table'],
    start: net().add('pc', 'PC1', 80, 220, { ip: '10.11.1.10/24', gateway: '10.11.1.1' }).add('router', 'R1', 280, 220, { ips: { 'g0/0': '10.11.1.1/24', 'g0/1': '10.255.11.1/30' }, ospf: {} }).add('router', 'R2', 520, 220, { ips: { 'g0/0': '10.11.2.1/24', 'g0/1': '10.255.11.2/30' } }).add('pc', 'PC2', 720, 220, { ip: '10.11.2.10/24', gateway: '10.11.2.1' })
      .wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R2:g0/0 PC2').done(),
    palette: [], locked: ['PC1', 'PC2'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Look at the neighbours on R1.', hint: 'show ip ospf neighbor', checks: [{ is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+ospf\\s+neighbor' }] },
      { id: 't2', text: 'Why is the table empty?', options: ['The fibre is interrupted between R1 and R2', 'R1 lacks a static route to the network of PC2', 'R2 does not send any hellos yet', 'R1 and R2 use addresses from different subnets'], checks: [{ is: 'choice', answer: 'R2 does not send any hellos yet' }], explain: 'R1 speaks, but nobody answers. A ping from R1 to 10.255.11.2 would work: the line is fine, only OSPF is missing at the other end.' },
      { id: 't3', text: 'R1 and R2 become neighbours.', checks: [{ is: 'adjacent', a: 'R1', b: 'R2' }] },
      { id: 't4', text: 'Display the routing table of R1. Which entry is new?', options: ['O 10.11.2.10/32 via 10.11.2.1', 'O 10.11.2.0/24 via 10.255.11.2', 'S 10.11.2.0/24 via 10.255.11.2', 'C 10.11.2.0/24, directly connected'], checks: [{ is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+route' }, { is: 'choice', answer: 'O 10.11.2.0/24 via 10.255.11.2' }], explain: 'O stands for OSPF. The network of PC2 is learned, not the PC itself, and the next hop is the address of the neighbour on the common link.' },
      { id: 't5', text: 'PC1 and PC2 reach each other, and no router has a static route.', checks: [{ is: 'ping', from: 'PC1', to: 'PC2' }, { is: 'ping', from: 'PC2', to: 'PC1' }, { is: 'routeCount', dev: 'R1', max: 0 }, { is: 'routeCount', dev: 'R2', max: 0 }] },
    ],
    debrief: 'First the neighbour, then the map, then the route: always check in this order. If the neighbour is missing, there is no point in searching the routing table.',
  },
  {
    id: 'ospf-silent-lan', title: 'An uninvited router', minutes: 18, quietFeedback: true,
    scenario: 'Since this morning nobody in the user LAN reaches the Internet, while the internal server works. A trainee has brought a small box for a test and plugged it into SW1. “It only has one cable, it can’t do any harm.” The box must stay connected until Friday, and its configuration is locked.',
    objectives: ['Recognise a foreign OSPF neighbour', 'Explain how it attracts traffic', 'Make a user LAN silent without removing it from OSPF'],
    start: net().add('pc', 'PC1', 60, 130, { ip: '10.12.1.10/24', gateway: '10.12.1.1' }).add('router', 'BOX', 60, 340, { ips: { 'g0/0': '10.12.1.66/24' }, ospf: { originate: true }, routes: [{ dest: '0.0.0.0/0', nextHop: 'null0' }] }).add('switch', 'SW1', 200, 220)
      .add('router', 'R1', 340, 220, { ips: { 'g0/0': '10.12.1.1/24', 'g0/1': '10.255.12.1/30' }, ports: { 'g0/1': { cost: 10 } }, ospf: {} }).add('router', 'R2', 500, 220, { ips: { 'g0/0': '10.255.12.2/30', 'g0/1': '10.12.2.1/24', 'g0/2': '203.0.113.2/30' }, ports: { 'g0/0': { cost: 10 } }, ospf: { originate: true }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }] })
      .add('server', 'SRV', 500, 380, { ip: '10.12.2.10/24', gateway: '10.12.2.1', services: { http: true } }).add('router', 'ISP', 650, 130, { ips: { 'g0/0': '203.0.113.1/30', 'g0/1': '198.51.100.1/24' }, routes: [{ dest: '10.12.0.0/16', nextHop: '203.0.113.2' }] }).add('server', 'WEB', 750, 260, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('PC1 SW1', 'BOX:g0/0 SW1', 'SW1 R1:g0/0', 'R1:g0/1 R2:g0/0', 'R2:g0/1 SRV', 'R2:g0/2 ISP:g0/0', 'ISP:g0/1 WEB').done(),
    palette: [], locked: ['PC1', 'BOX', 'SRV', 'ISP', 'WEB'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Display the neighbours and the routing table of R1.', checks: [{ is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+ospf\\s+neighbor' }, { is: 'ran', dev: 'R1', cmd: '^sh(ow)?\\s+ip\\s+route' }] },
      { id: 't2', text: 'What has happened?', options: ['BOX uses the same IP address as the gateway R1', 'BOX floods the switch with broadcasts until it is overloaded', 'R2 has lost its route to the provider', 'BOX advertises a default route with a lower cost than R2'], checks: [{ is: 'choice', answer: 'BOX advertises a default route with a lower cost than R2' }], explain: 'R1 believes every neighbour. The way through BOX costs less than the one through R2, so everything unknown goes there and is discarded.' },
      { id: 't3', text: 'R1 and BOX are no longer neighbours. R1 and R2 still are.', hint: 'Users do not need hellos. Which setting of the interface stops them?', checks: [{ is: 'adjacent', a: 'R1', b: 'BOX', not: true }, { is: 'adjacent', a: 'R1', b: 'R2' }] },
      { id: 't4', text: 'PC1 opens the page on WEB.', checks: [{ is: 'http', from: 'PC1', target: 'WEB' }] },
      { id: 't5', text: 'SRV still reaches PC1, and R2 has no additional static route.', hint: 'The user LAN must still be announced.', checks: [{ is: 'ping', from: 'SRV', to: 'PC1' }, { is: 'routeCount', dev: 'R2', max: 1 }, { is: 'linked', a: 'BOX', b: 'SW1' }] },
      { id: 't6', text: 'How do you prevent this on all 40 user LANs, including future ones?', options: ['Passive by default, with exceptions for links between routers', 'A lower cost on all links between the routers', 'An instruction that trainees must not bring routers', 'A static default route on every router'], checks: [{ is: 'choice', answer: 'Passive by default, with exceptions for links between routers' }], explain: 'A new interface is then silent from the start. Authentication on the links between routers comes on top of it.' },
    ],
    debrief: 'OSPF trusts everyone who greets correctly. One forgotten interface in a user LAN is enough to redirect the traffic of the whole company: here into nothing, in an attack through a foreign computer. Passive means: announce the network, but do not talk to anyone in it.',
  },
  {
    id: 'ospf-backup-line', title: 'The backup that pushed to the front', minutes: 18, quietFeedback: true,
    scenario: 'A new fibre with OSPF connects the two sites. The old DSL line remains as a backup: static routes lead through the router DSL, which does not speak OSPF. Since the changeover the users say: “Nothing has become faster.”',
    objectives: ['Recognise from a trace which path is really used', 'Use the administrative distance to create a spare path', 'Prove the switchover'],
    start: net().add('pc', 'PC1', 60, 220, { ip: '10.13.1.10/24', gateway: '10.13.1.1' }).add('router', 'R1', 220, 220, { ips: { 'g0/0': '10.13.1.1/24', 'g0/1': '10.255.13.1/30', 'g0/2': '10.255.13.5/30' }, ospf: {}, routes: [{ dest: '10.13.2.0/24', nextHop: '10.255.13.6' }] })
      .add('router', 'DSL', 400, 360, { ips: { 'g0/0': '10.255.13.6/30', 'g0/1': '10.255.13.9/30' }, routes: [{ dest: '10.13.1.0/24', nextHop: '10.255.13.5' }, { dest: '10.13.2.0/24', nextHop: '10.255.13.10' }] }).add('router', 'R2', 580, 220, { ips: { 'g0/0': '10.13.2.1/24', 'g0/1': '10.255.13.2/30', 'g0/2': '10.255.13.10/30' }, ospf: {}, routes: [{ dest: '10.13.1.0/24', nextHop: '10.255.13.9' }] })
      .add('server', 'SRV', 740, 220, { ip: '10.13.2.10/24', gateway: '10.13.2.1', services: { http: true } }).wire('PC1 R1:g0/0', 'R1:g0/1 R2:g0/1', 'R1:g0/2 DSL:g0/0', 'DSL:g0/1 R2:g0/2', 'R2:g0/0 SRV').done(),
    palette: [], locked: ['PC1', 'SRV', 'DSL'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Trace the path from PC1 to SRV.', hint: 'tracert 10.13.2.10', checks: [{ is: 'ran', dev: 'PC1', cmd: '^tracert\\s+(-d\\s+)?10\\.13\\.2\\.10' }] },
      { id: 't2', text: 'Why does the traffic not use the fibre?', options: ['The OSPF cost of the fibre is too high', 'R1 and R2 are not OSPF neighbours', 'A static route has distance 1, OSPF has 110', 'The static route has a longer prefix than the one from OSPF'], checks: [{ is: 'choice', answer: 'A static route has distance 1, OSPF has 110' }], explain: 'Both routes have the same prefix, so the distance decides. Cost is only compared within OSPF.' },
      { id: 't3', text: 'In both directions, the traffic uses the fibre.', checks: [{ is: 'path', from: 'PC1', to: 'SRV', via: ['R1', 'R2'] }, { is: 'path', from: 'SRV', to: 'PC1', via: ['R2', 'R1'] }] },
      { id: 't4', text: 'If the fibre fails, the DSL line takes over in both directions.', hint: 'Do not delete the static routes. Make them less attractive than OSPF.', checks: [{ is: 'survives', cut: ['R1', 'R2'], from: 'PC1', to: 'SRV' }, { is: 'survives', cut: ['R1', 'R2'], from: 'SRV', to: 'PC1' }] },
      { id: 't5', text: 'The fibre has failed, and now the line between DSL and R2 is cut as well. What does R1 do?', options: ['It removes the static route from its table after 40 seconds', 'It keeps sending to DSL, as the next hop is still reachable', 'It asks DSL for another path to the network of SRV', 'It sends the packets over the fibre until they arrive'], checks: [{ is: 'choice', answer: 'It keeps sending to DSL, as the next hop is still reachable' }], explain: 'A static route only notices the failure of its own interface. Monitoring, or BFD with the next router, closes this gap.' },
    ],
    debrief: 'A floating static route waits behind OSPF, because its distance is higher. It costs one number on each side. But test both directions: if only one side is changed, the way there uses the fibre and the way back the DSL line.',
  },
  {
    id: 'ospf-two-exits', title: 'Two exits to the Internet', minutes: 20, quietFeedback: true,
    scenario: 'A company connects its OSPF network to the provider through two border routers. E1 has the fast line, E2 the reserve. Inside, nobody is to know any route of the provider: a default route is sufficient. So far only E1 is in operation, and CORE prefers the wrong exit as soon as E2 is added.',
    objectives: ['Distribute a default route from two border routers', 'Steer the exit with the cost', 'Recognise which failure this design does not notice'],
    start: net().add('pc', 'PC1', 60, 220, { ip: '10.14.1.10/24', gateway: '10.14.1.1' }).add('router', 'CORE', 220, 220, { ips: { 'g0/0': '10.14.1.1/24', 'g0/1': '10.255.14.1/30', 'g0/2': '10.255.14.5/30' }, ports: { 'g0/1': { cost: 10 } }, ospf: {} })
      .add('router', 'E1', 400, 110, { ips: { 'g0/0': '10.255.14.2/30', 'g0/1': '203.0.113.2/30' }, ospf: { originate: true }, routes: [{ dest: '0.0.0.0/0', nextHop: '203.0.113.1' }] }).add('router', 'E2', 400, 330, { ips: { 'g0/0': '10.255.14.6/30', 'g0/1': '203.0.113.6/30' }, ospf: {} })
      .add('router', 'ISP', 580, 220, { ips: { 'g0/0': '203.0.113.1/30', 'g0/1': '203.0.113.5/30', 'g0/2': '198.51.100.1/24' }, routes: [{ dest: '10.14.0.0/16', nextHop: '203.0.113.2' }, { dest: '10.14.0.0/16', nextHop: '203.0.113.6', distance: 200 }] }).add('server', 'WEB', 740, 220, { ip: '198.51.100.7/24', gateway: '198.51.100.1', services: { http: true } })
      .wire('PC1 CORE:g0/0', 'CORE:g0/1 E1:g0/0', 'CORE:g0/2 E2:g0/0', 'E1:g0/1 ISP:g0/0', 'E2:g0/1 ISP:g0/1', 'ISP:g0/2 WEB').done(),
    palette: [], locked: ['PC1', 'ISP', 'WEB'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'E2 gets a default route to the provider (203.0.113.5) and advertises it.', checks: [{ is: 'pingIp', from: 'E2', ip: '198.51.100.7' }, { is: 'survives', down: 'E1', from: 'PC1', to: 'WEB' }] },
      { id: 't2', text: 'In normal operation, PC1 uses the exit E1.', hint: 'Compare the cost of the two interfaces of CORE.', checks: [{ is: 'path', from: 'PC1', to: 'WEB', via: ['CORE', 'E1', 'ISP'] }] },
      { id: 't3', text: 'If E1 or its provider line fails, E2 takes over.', checks: [{ is: 'survives', down: 'E1', from: 'PC1', to: 'WEB' }, { is: 'survives', cut: ['E1', 'ISP'], from: 'PC1', to: 'WEB' }] },
      { id: 't4', text: 'CORE has no static route.', checks: [{ is: 'routeCount', dev: 'CORE', max: 0 }] },
      { id: 't5', text: 'The provider has a fault deep in its own network. The line to E1 stays up. What happens?', options: ['E1 withdraws the default route, and E2 takes over', 'CORE notices the loss and divides the traffic between both', 'OSPF calculates a new path through the network of the provider', 'E1 keeps advertising the default route, and the traffic is lost'], checks: [{ is: 'choice', answer: 'E1 keeps advertising the default route, and the traffic is lost' }], explain: 'The static route of E1 only depends on its interface. With BGP towards the provider, E1 would learn that the destinations are gone.' },
    ],
    debrief: 'One default route inwards instead of thousands of imported routes: this is the calm form of connecting two worlds. An exit only advertises its default route while it can use its own. Everything beyond the next hop remains invisible without BGP or monitoring.',
  },
  {
    id: 'ospf-one-way-cost', title: 'There by fibre, back by radio', minutes: 16, quietFeedback: true,
    scenario: 'Between WEST and EAST there is a fibre (R1–R2) and a radio path over R3 as a reserve. Every ping works, but video calls stutter in one direction. “The fibre is working perfectly, we have measured it,” says the provider.',
    objectives: ['Trace from both sides', 'Attribute a path to the cost of the right interface', 'Correct it without losing the reserve'],
    start: net().add('pc', 'WEST', 60, 220, { ip: '10.15.1.10/24', gateway: '10.15.1.1' }).add('router', 'R1', 220, 220, { ips: { 'g0/0': '10.15.1.1/24', 'g0/1': '10.255.15.1/30', 'g0/2': '10.255.15.5/30' }, ports: { 'g0/2': { cost: 10 } }, ospf: {} }).add('router', 'R2', 580, 220, { ips: { 'g0/0': '10.15.2.1/24', 'g0/1': '10.255.15.2/30', 'g0/2': '10.255.15.10/30' }, ports: { 'g0/1': { cost: 100 }, 'g0/2': { cost: 10 } }, ospf: {} })
      .add('router', 'R3', 400, 360, { ips: { 'g0/0': '10.255.15.6/30', 'g0/1': '10.255.15.9/30' }, ports: { 'g0/0': { cost: 10 }, 'g0/1': { cost: 10 } }, ospf: {} }).add('pc', 'EAST', 740, 220, { ip: '10.15.2.10/24', gateway: '10.15.2.1' }).wire('WEST R1:g0/0', 'R1:g0/1 R2:g0/1', 'R1:g0/2 R3:g0/0', 'R3:g0/1 R2:g0/2', 'R2:g0/0 EAST').done(),
    palette: [], locked: ['WEST', 'EAST'], tools: ['Terminal', 'Device settings'],
    tasks: [
      { id: 't1', text: 'Trace the path from both sides.', hint: 'tracert on WEST and on EAST', checks: [{ is: 'ran', dev: 'WEST', cmd: '^tracert\\s+(-d\\s+)?10\\.15\\.2\\.10' }, { is: 'ran', dev: 'EAST', cmd: '^tracert\\s+(-d\\s+)?10\\.15\\.1\\.10' }] },
      { id: 't2', text: 'Which interface is responsible for the detour?', options: ['R1 g0/1, towards R2', 'R3 g0/0, towards R1', 'R2 g0/1, towards R1', 'R1 g0/2, towards R3'], checks: [{ is: 'choice', answer: 'R2 g0/1, towards R1' }], explain: 'The cost counts at the exit. From EAST the packets leave R2, so R2 decides: fibre 100, radio 10 + 10.' },
      { id: 't3', text: 'Both directions use the fibre.', checks: [{ is: 'path', from: 'WEST', to: 'EAST', via: ['R1', 'R2'] }, { is: 'path', from: 'EAST', to: 'WEST', via: ['R2', 'R1'] }] },
      { id: 't4', text: 'The reserve over R3 still works if the fibre fails.', checks: [{ is: 'survives', cut: ['R1', 'R2'], from: 'WEST', to: 'EAST' }] },
      { id: 't5', text: 'Why did no ping reveal the fault?', options: ['It uses the fibre in both directions, whatever the cost', 'It only shows that an answer arrives, not by which path', 'It is answered by R2 instead of by EAST', 'It is not forwarded by OSPF routers'], checks: [{ is: 'choice', answer: 'It only shows that an answer arrives, not by which path' }], explain: 'The round-trip time would have been a hint: with the radio path it is longer. Only traces from both sides show the path.' },
    ],
    debrief: 'Somebody had raised the cost for maintenance work on one side and forgotten to reset it. Asymmetric paths are not an error by themselves, but they make every measurement and every firewall more difficult. Write down changed costs, and check both directions.',
  },
]

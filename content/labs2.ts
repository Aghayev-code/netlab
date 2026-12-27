import type { Lab } from '../shared/labs.ts'
import { net } from '../shared/sim/build.ts'

/** Labs of modules 5 to 21. Every one has a reference solution in tests/solutions.ts. */
export const MORE_LABS: Lab[] = [
  {
    id: 'mtu-hunt', title: 'The switch left at 1500', minutes: 16, quietFeedback: true,
    scenario: 'A storage network was converted to jumbo frames last night. Both servers and all switches were to be set to an MTU of 9000. Since then backups start and freeze. A normal ping between HOST1 and STORAGE works.',
    objectives: ['Prove an MTU fault with ping and the DF bit', 'Narrow down the section', 'Correct only what is wrong'],
    start: net()
      .add('server', 'HOST1', 70, 220, { ip: '10.77.0.11/24', ports: { eth0: { mtu: 9000 } } })
      .add('switch', 'SW1', 220, 220, { ports: { 'fa0/1': { mtu: 9000 }, 'fa0/2': { mtu: 9000 }, 'fa0/3': { mtu: 9000 } } })
      .add('switch', 'SW2', 400, 220, { ports: { 'fa0/1': { mtu: 9000 } } })
      .add('switch', 'SW3', 580, 220, { ports: { 'fa0/1': { mtu: 9000 }, 'fa0/2': { mtu: 9000 }, 'fa0/3': { mtu: 9000 } } })
      .add('server', 'STORAGE', 730, 220, { ip: '10.77.0.50/24', ports: { eth0: { mtu: 9000 } } })
      .add('server', 'TEST1', 220, 370, { ip: '10.77.0.21/24', ports: { eth0: { mtu: 9000 } } }).add('server', 'TEST3', 580, 370, { ip: '10.77.0.23/24', ports: { eth0: { mtu: 9000 } } })
      .wire('HOST1 SW1:fa0/1', 'SW1:fa0/2 SW2:fa0/1', 'SW2:fa0/2 SW3:fa0/1', 'SW3:fa0/2 STORAGE', 'TEST1 SW1:fa0/3', 'TEST3 SW3:fa0/3').done(),
    palette: [], locked: ['HOST1', 'STORAGE', 'TEST1', 'TEST3'], tools: ['Terminal', 'Device settings', 'Packet view'],
    tasks: [
      { id: 't1', text: 'Send a 9000-byte packet with “don’t fragment” from HOST1 to STORAGE (10.77.0.50).', hint: 'On Linux: ping -M do -s 8972 10.77.0.50', checks: [{ is: 'ran', dev: 'HOST1', cmd: '^ping .*-s\\s*8972' }] },
      { id: 't2', text: 'Test HOST1 → TEST1 and TEST3 → STORAGE in the same way. What do the results prove?', options: ['The fault lies between SW1 and SW3', 'HOST1 has the wrong MTU', 'STORAGE has the wrong MTU', 'The IP addresses overlap'], checks: [{ is: 'choice', answer: 'The fault lies between SW1 and SW3' }], explain: 'Large packets pass within SW1 and within SW3. Only the way across the middle fails.' },
      { id: 't3', text: 'A 9000-byte packet passes from HOST1 to STORAGE and back.', hint: 'Compare the MTU column of all switch ports on the path.', checks: [{ is: 'pingSize', from: 'HOST1', to: 'STORAGE', size: 9000 }, { is: 'pingSize', from: 'STORAGE', to: 'HOST1', size: 9000 }] },
    ],
    debrief: 'A single port left at 1500 bytes stops every large frame, and a switch reports nothing. The proof came from pings of different sizes, the location from testing sections. Note that only the direction in which the large frame enters this port is affected, which is why you always test both ways.',
  },
]

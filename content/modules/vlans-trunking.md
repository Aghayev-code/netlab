%% vlan-concepts | Why VLANs | Logical separation on shared hardware.
== broadcast-domains-by-config | One switch, several networks | 12
@goals
- Show how VLANs replace separate switches
- Explain why communication between VLANs needs a router
- Name normal, extended and reserved VLAN IDs
@terms
- VLAN: Virtual LAN, a broadcast domain defined by configuration
- VLAN ID: number from 1 to 4094
- Default VLAN: VLAN 1, to which all ports belong when delivered
@theory
### Cutting a switch in half
A company has staff and guests on one floor. Without VLANs it needs two switches, two uplinks and two cable systems. With **VLANs** you tell one switch: “Ports 1–12 belong to VLAN 10, ports 13–24 to VLAN 20.” From then on it behaves like two independent switches in one housing. A broadcast from VLAN 10 never appears on a port of VLAN 20. The MAC table is kept separately for each VLAN.

::flow net=trunk from=STAFF1 to=STAFF2 | Follow a ping within VLAN 10 across two switches. The guests’ ports remain silent.
### Separation is complete
Between two VLANs there is no connection on layer 2, not even if both are on the same switch and even if you give the PCs addresses from the same subnet. Whoever wants to pass from one VLAN to the other needs a **router** (or a layer 3 switch). That is the point: a place arises where rules can be applied.

The normal case is therefore: **one VLAN = one subnet = one zone**.
### Numbers
| Range | Use |
|---|---|
| 1 | default VLAN, cannot be deleted; do not use for users |
| 2–1001 | normal range |
| 1002–1005 | reserved for historical technologies |
| 1006–4094 | extended range |
| 0 and 4095 | reserved |

The number is purely a label. Priority or security do not depend on it. Use a pattern that corresponds to the address plan: VLAN 20 ↔ 10.x.20.0/24.
@example The second switch in the cellar
A dentist’s practice has two switches: one for practice computers, one for the waiting-room Wi-Fi. When the Wi-Fi switch fails, a replacement seems necessary. In fact, eight ports are free on the first switch. Two VLANs, two minutes of configuration, and the practice needs one device less. Separation is just as strict as before.
@check
? Two PCs are on the same switch, in VLAN 10 and VLAN 20, with addresses from the same subnet. Can they ping each other?
+ No, there is no layer 2 connection between the VLANs
- Yes, the subnet decides
- Yes, since it is the same switch
- Only with a broadcast
= The ARP request never leaves VLAN 10.
? What is needed for communication between two VLANs?
+ A router or layer 3 switch
- A longer cable
- A hub
- The same VLAN name
= Two VLANs are two networks.
? What is VLAN 1?
+ The default VLAN to which all ports belong at first
- The fastest VLAN
- The VLAN for routers
- An encrypted VLAN
= For exactly this reason it should not be used for users.

== grouping | Designing VLANs | 11
@goals
- Derive VLANs from an organisation’s needs
- Group by function, not by floor
- Avoid too many and too few VLANs
@terms
- Management VLAN: reserved for access to switches, access points and other infrastructure
- Quarantine VLAN: for unknown or non-compliant devices
- Parking VLAN: unused VLAN to which free ports are assigned
@theory
### Start with the question of who may do what
As with subnetting, need for protection comes before location. A useful basic set for a medium-sized company:

| VLAN | Name | Typical rule |
|---|---|---|
| 10 | STAFF | Internet, defined servers |
| 20 | VOICE | only telephone system, priority |
| 30 | SERVERS | only defined services inbound |
| 40 | PRINTERS | reachable from STAFF and print server, no Internet |
| 50 | GUESTS | Internet only |
| 60 | IOT | only its own control server |
| 99 | MGMT | only from administrators’ devices |
| 999 | PARKING | nothing at all |
### Function, not floor?
“VLAN 3 = third floor” is understandable, but useless for rules: staff, phones and cameras would then all be mixed. On the other hand, a VLAN across all buildings makes the broadcast domain large. The usual compromise: group by **function**, but separately **per building or access switch**. Building A has VLAN 10 with 10.1.10.0/24, building B also has VLAN 10, but with 10.2.10.0/24. They have the same number and the same rules, yet are separate broadcast domains, since there is a router in between.
### How many?
Each VLAN costs a subnet, a DHCP pool, rules and attention. Signs of too many: two VLANs have the same rules. Signs of too few: a rule needs exceptions for individual devices, such as “staff, but not the cameras in it”.

Give every VLAN a **name** and use the same number for the same purpose everywhere. A switch does not compare names, but people do.
@example The coffee machine and the payroll
In a flat network, the smart coffee machine and the payroll server are neighbours. The machine’s manufacturer stopped providing updates two years ago. After an intrusion through it, attackers were able to reach the server without crossing any boundary. With an IOT VLAN they would have seen a coffee machine, a control server and nothing else.
@check
? Which grouping is most useful for access rules?
+ By function and need for protection
- By the colour of the cable
- By floor alone
- Alphabetically by user name
= Devices with the same rules belong together.
? Why use the same VLAN number for phones in every building, but different subnets?
+ Uniform rules, yet small broadcast domains
- Because switches do not permit otherwise
- To save IP addresses
- So that phones can broadcast to all buildings
= A router lies between the buildings.
? Two VLANs have identical rules and are both small. What follows?
+ They could be merged
- One of them must become VLAN 1
- They need separate switches
- Both must be deleted
= Separation without different rules brings only effort.

== challenge | Challenge: from floor plan to VLAN concept | 10
@text
A small clinic (two floors, one switch per floor, one router/firewall) has:

- 22 staff PCs on both floors
- 18 IP phones, mostly on the same socket as the PC
- 6 examination devices that talk only to the image server
- 2 servers (patient records, images) on the ground floor
- Wi-Fi for staff and for patients via 4 access points
- 5 surveillance cameras with one recorder
@quiz
?sort Assign to VLANs.
+ STAFF: Staff PCs; Staff Wi-Fi
+ MEDICAL: Examination devices
+ GUESTS: Patients’ Wi-Fi
+ SURVEILLANCE: Cameras; Recorder
= Same partners and same protection.
? Do the two floors need different VLANs for staff?
+ No, with 22 devices one VLAN across both switches is fine
- Yes, one VLAN per floor is mandatory
- Yes, since a VLAN cannot span two switches
- No VLAN at all for staff
= The group is small and has the same rules.
? Which rule applies between MEDICAL and SERVERS?
+ Only the connection to the image server is permitted
- Everything is permitted
- MEDICAL gets Internet access
- Servers and devices belong in the same VLAN :: Then there would be no checkpoint between them.
= Precisely what is needed, no more.
? How many VLANs must an access point carry that offers both Wi-Fi networks and is managed itself?
+ 3
- 1
- 2
- 0
= Staff, guests and management.

%% access-ports | Access Ports and Membership | One port, one network.
== assigning-ports | Assigning and verifying ports | 11
@goals
- Configure and verify membership
- Explain why the end device knows nothing about its VLAN
- Handle unused ports properly
@terms
- Access port: port for an end device, belongs to exactly one VLAN
- Untagged: a frame without a VLAN mark
- Shutdown: administrative switching off of a port
@theory
### The configuration
```
vlan 10
 name STAFF
interface fa0/1
 switchport mode access
 switchport access vlan 10
```

Three steps: create the VLAN, define the port as an access port, assign it. If the VLAN is missing in the switch’s database, the port is *inactive*: the light is on, but nothing goes through. Some switches create it automatically with the assignment, others do not.
### The PC knows nothing about it
Frames on an access port are **untagged**, i.e. ordinary Ethernet frames. Which VLAN they belong to is determined by the *port*. The PC does not notice anything. If you plug the PC into another socket, it is possibly in another VLAN, receives another IP address and has other rights.

That explains a classic help-desk case: “It works at my desk, but not in the meeting room.” The first question then is which VLAN the socket belongs to.
### Verifying
```
SW1# show vlan brief
VLAN  Name      Ports
1     default   fa0/9, fa0/10
10    STAFF     fa0/1, fa0/2, fa0/3
20    GUESTS    fa0/4
```

::terminal net=trunk dev=SW1 | Enter: show vlan brief and show interfaces trunk.

Trunk ports do *not* appear in this list. If a port is missing here, look at the trunks.
### Unused ports
Switch them off and assign them to a parking VLAN that goes nowhere. Then even an accidentally enabled port does no harm. Do not leave them in VLAN 1.
@example The desk that has moved
A department moves to the neighbouring offices. On Monday, twelve PCs have addresses from the guest network and reach no server. DHCP works perfectly, for guests. The new sockets had been used for a trade fair and belong to VLAN 50. `show vlan brief` shows it at a glance, and twelve ports are changed with one command (`interface range`).
@check
? How does a switch know to which VLAN a frame from a PC belongs?
+ By the port through which it enters
- By the IP address
- By the tag set by the PC
- By the MAC address of the router
= On access ports, frames arrive untagged.
? A PC works at the desk but not in the meeting room. What do you check first?
+ The VLAN of the meeting room socket
- The PC’s operating system
- The Internet connection
- The router’s firmware
= The socket determines the network.
? fa0/8 does not appear in show vlan brief. What is probable?
+ It is a trunk
- It is defective
- It has been deleted
- It is in VLAN 0
= The list only contains access ports.
@practice Read the membership | terminal net=trunk dev=SW1
Use `show vlan brief` and `show interfaces trunk`.
? Which port is in VLAN 20?
+ fa0/2
- fa0/1
- fa0/8
- fa0/3
= The guest is connected there.
? Which port is the trunk?
+ fa0/8
- fa0/1
- fa0/2
- fa0/7
= It connects SW1 and SW2.

== voice-and-dynamic | Voice VLANs and dynamic assignment | 12
@goals
- Connect a phone and a PC on one port
- Describe assignment by login or device type
- Explain which part of the traffic is tagged
@terms
- Voice VLAN: additional VLAN for the phone on an access port
- LLDP-MED / CDP: protocols by which the switch tells the phone its VLAN
- Dynamic assignment: the RADIUS server determines the VLAN of a port at login
@theory
### Two devices, one socket
On many desks the PC is connected *through* the phone. The phone contains a small switch with three ports: wall, PC, and the phone itself. Both are to be in different VLANs, although only one cable leads to the switch.

```
interface fa0/5
 switchport mode access
 switchport access vlan 10
 switchport voice vlan 20
```

The switch tells the phone by **LLDP-MED** or CDP: “voice is VLAN 20”. The phone then **tags** its own frames with 20. The PC’s frames pass through untagged and belong to VLAN 10. So this port carries two VLANs, but is still called an access port.

The benefit: phones get their own addresses, their own rules and priority. When a user’s PC produces a full load, voice does not suffer.
### Assignment by identity
Fixed assignments match poorly with free choice of desks. With **802.1X** the user logs in, and the RADIUS server replies with not only “yes” but also “VLAN 30”:

| Who logs in? | VLAN |
|---|---|
| Employee, company device | 10 |
| Finance staff | 30 |
| Printer (by MAC address) | 40 |
| Unknown | 50 or refusal |

Every socket is configured identically. The rights follow the person, not the desk.
### What to watch out for
If the RADIUS server fails, nobody can log in. Plan two servers and define what applies in an emergency (*critical VLAN*). And a user who changes VLAN needs a new IP address; the PC must therefore renew its lease, which it does automatically when the port goes down and up.
@example The phone without a VLAN
New phones from another manufacturer receive addresses from the staff network and do not find the telephone system. The switch announces the voice VLAN only via CDP, and the new phones understand only LLDP-MED. After `lldp run` on the switches, they enter VLAN 20 at the next start.
@check
? On a port with access VLAN 10 and voice VLAN 20: which frames are tagged?
+ Those of the phone, with 20
- Those of the PC, with 10
- All
- None
= The PC knows nothing about VLANs.
? How does the phone learn which VLAN it should use?
+ By LLDP-MED or CDP from the switch
- By ARP
- By the PC
- By Spanning Tree
= The announcement comes at start-up.
? What is the advantage of dynamic assignment?
+ Rights follow the user, and every socket has the same configuration
- It needs no server
- It replaces IP addresses
- It speeds up the cable
= The RADIUS server decides at each login.

== challenge | Challenge: move a department | 10
@text
The finance department (14 desks, PC behind phone at each) is to move from VLAN 10 (10.4.10.0/24) to the new VLAN 30 (10.4.30.0/24). The phones are in VLAN 20. Two printers with static addresses 10.4.10.200 and .201 belong to the department. Calls must not be interrupted.
@quiz
?order Put the steps in order.
+ Create VLAN 30 on all switches concerned and allow it on the trunks
+ Set up gateway, DHCP pool and firewall rules for 10.4.30.0/24
+ Test with one port and one PC
+ Change the access VLAN of the remaining ports
+ Move the printers and adjust their addresses
= First the road, then the traffic.
? Which command changes the PCs without touching the phones?
+ switchport access vlan 30
- switchport voice vlan 30
- shutdown
- no switchport voice vlan 20
= The voice VLAN stays at 20.
? After the change, PCs keep their old address 10.4.10.x for a while. Why?
+ The link did not go down, so they have not asked DHCP again
- VLAN 30 has no DHCP
- The phones block DHCP
- The switch has not saved the change
= The PC is connected to the phone and does not notice the change; renew the lease or disconnect the PC briefly.
? How do you avoid having to change printer addresses at the next move?
+ Reservations in DHCP and names instead of addresses
- Longer cables
- The same address in both VLANs
- Put the printers into VLAN 1
= Then the address is only changed on the server.

%% dot1q | 802.1Q Tagging | Four bytes that carry the difference.
== tag-structure | The structure of the tag | 12
@goals
- Read TPID, priority and VLAN ID from a frame
- Explain when a tag is inserted and removed
- Take the larger frame into account
@terms
- 802.1Q: standard for marking frames with a VLAN number
- TPID: 0x8100, announces the tag
- PCP: priority from 0 to 7
- Baby giant: frame slightly larger than 1518 bytes
@theory
### Several VLANs on one cable
Between two switches, frames from many VLANs run over the same cable. The receiving switch must know which one each frame belongs to. **802.1Q** therefore inserts four bytes into the frame, between the source MAC address and the EtherType:

::header name=dot1q | Click on the four fields.

```
Dst MAC | Src MAC | 8100 A00A | 0800 | IP packet … | FCS
                    ^^^^ ^^^^
                    TPID priority 5, VLAN 10
```

Reading the second half: `A00A` = 1010 0000 0000 1010. The first three bits 101 = priority 5, then DEI 0, then 12 bits `0x00A` = VLAN 10. The last three hexadecimal digits are always the VLAN ID: `0x064` = 100.
### In and out
The tag exists only *on the way*. SW1 inserts it when sending on the trunk; SW2 reads it, removes it and delivers an ordinary frame at the access port. As the frame changes, the switch recalculates the checksum.
### Twelve bits
2¹² = 4096 values, 4094 of them usable. For a company this is plenty, for a provider with 50,000 customers it is not. **Q-in-Q** nests two tags, and **VXLAN** uses 24 bits.
### Four bytes more
A full frame grows from 1518 to 1522 bytes. Every switch that supports VLANs accepts this. Old or very cheap devices in between may discard such “baby giants”: small frames pass, large ones do not. You know this pattern by now. The IP MTU stays at 1500; nothing needs to be changed on the PCs.
@example Reading priority in the hex dump
An administrator wants to know whether the phones really mark their voice. In the capture on the trunk: `81 00 A0 14`. 0xA = 1010 → priority 5; 0x014 = VLAN 20. For the PC’s frames: `81 00 00 0A` → priority 0, VLAN 10. The marking is right, so the fault must be in the queue configuration.
@check
? At which position is the 802.1Q tag inserted?
+ Between source MAC address and EtherType
- Before the destination MAC address
- After the IP header
- In the FCS
= The TPID stands where the EtherType is expected.
?input The tag is 81 00 60 1E. Which VLAN?
+ 30
= The last three hexadecimal digits 01E = 30.
?input And which priority does 81 00 60 1E have?
+ 3
= 6 = 0110 → the first three bits 011 = 3.
? Why can 802.1Q only distinguish 4094 VLANs?
+ The field has 12 bits, and two values are reserved
- Switches only have 4094 ports
- The standard limits it for security
- MAC addresses are too short
= 2¹² = 4096 minus 0 and 4095.

== native-vlan | The native VLAN | 11
@goals
- Predict what happens to untagged frames
- Explain the effect of different native VLANs at both ends
- Choose a safe setting
@terms
- Native VLAN: VLAN to which untagged frames on a trunk belong
- VLAN leak: frames pass into another VLAN because of a misconfiguration
@theory
### A frame without a mark on a trunk
Trunks normally carry tagged frames. If an **untagged** one arrives, the switch assigns it to the **native VLAN**, by default VLAN 1. Conversely, it sends frames of the native VLAN *without* a tag.

This was intended for old devices without VLAN support in between. Today it is mainly a source of errors.
### If both ends differ
SW1: native 1. SW2: native 99. A frame from VLAN 1 leaves SW1 untagged. SW2 receives an untagged frame and assigns it to **VLAN 99**. Two VLANs are connected unintentionally, and in the other direction too:

| Sent in | On the cable | Received in |
|---|---|---|
| VLAN 1 on SW1 | untagged | VLAN 99 on SW2 |
| VLAN 99 on SW2 | untagged | VLAN 1 on SW1 |
| VLAN 99 on SW1 | tag 99 | VLAN 99 on SW2 |
| VLAN 10 | tag 10 | VLAN 10: unaffected |

That is what makes it treacherous: *nearly everything works*. Only devices in the native VLANs are affected, mostly the management of the switches. Cisco switches exchange the value via CDP and report `Native VLAN mismatch`. Between different manufacturers there is no such message.
### The safe setting
- Use an unused number as the native VLAN, the *same* one at both ends, e.g. 999.
- Never use it for users or management.
- Better still: also tag the native VLAN (`vlan dot1q tag native`). Then there are no untagged frames on the trunk.

This also closes a gap that attackers use: *double tagging*, a topic in the submodule on VLAN security.
@example Switch no longer reachable
After replacement of a distribution switch, users work normally, but three access switches can no longer be managed. Their management address is in VLAN 1. The new switch has native VLAN 99 according to the new standard, the old ones have 1. The management frames land in VLAN 99. After adjusting the old switches, everything is reachable, and management moves to VLAN 98, which is always tagged.
@check
? What does a switch do with an untagged frame on a trunk?
+ It assigns it to the native VLAN
- It always discards it
- It assigns it to all VLANs
- It returns it
= By default this is VLAN 1.
? SW1 has native 1, SW2 native 99. Who notices it?
+ Devices in VLAN 1 and VLAN 99
- All devices in all VLANs
- Only devices in VLAN 10
- Nobody, ever
= Tagged VLANs are not affected.
? Which setting for the native VLAN is recommended?
+ An unused VLAN, the same at both ends
- VLAN 1 with all users
- Different ones at both ends
- The voice VLAN
= No useful traffic should run untagged.

== challenge | Challenge: ten frames on a trunk | 10
@text
A capture on the trunk between SW1 and SW2 (native VLAN 999 on both). Shown are the bytes after the source MAC address and the subnet of the source IP address. According to the plan, VLAN *n* corresponds to 10.7.*n*.0/24.

```
1  81 00 00 0A 08 00   10.7.10.21
2  81 00 A0 14 08 00   10.7.20.55
3  81 00 00 0A 08 06   10.7.10.30
4  81 00 00 1E 08 00   10.7.30.8
5  08 00               10.7.10.44
6  81 00 A0 14 08 00   10.7.20.61
7  81 00 00 28 08 00   10.7.40.9
8  81 00 00 1E 08 00   10.7.50.12
9  81 00 00 0A 86 DD   IPv6
10 81 00 E0 63 08 00   10.7.99.2
```
@quiz
?input Which VLAN does frame 7 belong to?
+ 40
= 0x28 = 40.
? Which frame contradicts the address plan?
+ 8
- 2
- 7
- 10
= VLAN 30 (0x1E), but the address belongs to VLAN 50: wrong port or wrong static address.
? What is special about frame 5?
+ It is untagged and therefore belongs to VLAN 999
- It belongs to VLAN 10
- It is an ARP frame
- It is damaged
= 08 00 follows directly; the switch assigns it to the native VLAN, although the address belongs to VLAN 10.
? Which frames are probably voice?
+ 2 and 6
- 1 and 3
- 4 and 8
- 9 and 10
= Priority 5 and VLAN 20.
?input Which priority does frame 10 have?
+ 7
= E = 1110 → 111 = 7, network control.
? What does frame 3 carry?
+ ARP
- IPv4
- IPv6
- A voice packet
= EtherType 08 06.

%% trunks | Trunk Links | Many VLANs, one cable.
== configuring-trunks | Configuring trunks deliberately | 12
@goals
- Set mode, native VLAN and allowed list deliberately
- Explain the risk of automatic trunks
- Verify both ends
@terms
- Trunk: a link that carries several VLANs, distinguished by tags
- Allowed list: the VLANs that may pass over the trunk
- DTP: Dynamic Trunking Protocol, Cisco’s automatic negotiation
@theory
### Four lines
```
interface g0/1
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30,99
 switchport nonegotiate
```

1. **Mode**: fixed, not left to negotiation.
2. **Native VLAN**: unused, the same at both ends.
3. **Allowed list**: only what is needed on the other side.
4. **nonegotiate**: no automatic negotiation.

::terminal net=trunk dev=SW2 | Enter: show interfaces trunk
### The most expensive missing word
```
switchport trunk allowed vlan 40        ← replaces the list: now ONLY 40
switchport trunk allowed vlan add 40    ← adds 40
```

Without `add`, all other VLANs are gone instantly. If you are managing the switch over precisely this trunk, you have locked yourself out as well. This single word has caused more network failures than many a hardware defect. Remember the emergency brake `reload in 10`.
### Automatic trunks
With **DTP**, some switch ports decide themselves whether to become a trunk: *dynamic auto* and *dynamic desirable*. If an attacker’s laptop sends suitable messages, the wall socket becomes a trunk and they see **all** VLANs. That is why access ports are explicitly set to `access` and trunks to `trunk`, with `nonegotiate` on both. Other manufacturers do not have this protocol at all, and nobody misses it.
### Both ends
A trunk works only as far as both sides agree: mode, native VLAN, allowed list. When checking, always place both outputs side by side. If one end is access and the other trunk, only one VLAN gets through by chance.
@example Friday, 16:55
A technician wants to permit a new VLAN 40 on the uplink of building C and leaves out `add`. The trunk now carries only VLAN 40. 200 employees lose their connection, and so does the technician. Building C is 3 km away. If they had previously entered `reload in 5`, the weekend would have started on time.
@check
? What does “switchport trunk allowed vlan 40” do on a trunk that carries 10, 20 and 30?
+ It then carries only VLAN 40
- It then carries 10, 20, 30 and 40
- An error message appears
- VLAN 40 becomes the native VLAN
= The word add is missing.
? Why should access ports not negotiate automatically?
+ A device could turn the port into a trunk and reach all VLANs
- Negotiation takes 50 seconds
- Then the PC would get no power
- Because it would switch off STP
= This is called switch spoofing.
? Which settings must agree at both ends of a trunk?
+ Mode, native VLAN and allowed VLANs
- The names of the switches
- The IP addresses
- The number of ports
= Every difference affects certain VLANs only, which makes the fault hard to see.

== pruning | Pruning: only where needed | 10
@goals
- Limit VLANs to where they are used
- Estimate the benefit
- Keep the list manageable
@terms
- Pruning: removing VLANs from trunks where nobody needs them
- Transit switch: a switch that only passes a VLAN on
@theory
### Broadcasts without a recipient
If a trunk permits all VLANs, then every broadcast from every VLAN runs over it, even if there is not a single port of this VLAN on the other side. The switch there receives it, finds no suitable port and discards it. With 40 VLANs and 20 access switches, this adds up, and above all:

- Every **loop** in any VLAN reaches every switch.
- Every switch takes part in **Spanning Tree** for every VLAN.
- An intruder on one trunk sees everything.

**Pruning** means: on each trunk, permit only the VLANs that have members *beyond* it.
### Thinking about it properly
Chain: CORE – SW-B – SW-C. SW-C has ports in VLAN 30, SW-B does not.

- Trunk SW-B – SW-C: VLAN 30 required.
- Trunk CORE – SW-B: VLAN 30 **also required**, as SW-B passes it on.

The question is not “does the neighbour have this VLAN?” but “is there anyone needing it *in this direction*?” Forgotten transit switches are the most frequent mistake in pruning.
### By hand or automatically
Automatic methods (VTP pruning, MVRP) adjust the list themselves. In practice, fixed lists from a template are more common: they are documented and predictable. The disadvantage is maintenance. Whoever adds a VLAN must touch all trunks on the way, and that is what automation is for.

A sensible compromise: identical list for all access switches of a building with the same function. You prune less strictly, but nobody has to think about each trunk.
@example One loop, two buildings less
In building D someone produces a loop in VLAN 70 (exhibition area). Because all trunks permit all VLANs, all 30 switches are busy with the storm, including those without a single port in VLAN 70. Building E, whose trunk was limited to 10, 20 and 99, does not notice anything.
@check
? CORE – SW-B – SW-C. Only SW-C has ports in VLAN 30. Where must VLAN 30 be permitted?
+ On both trunks
- Only on SW-B – SW-C
- Only on CORE – SW-B
- Nowhere, SW-C is the end
= SW-B is a transit switch.
? What is the main benefit of pruning besides bandwidth?
+ Faults in one VLAN stay away from switches that do not need it
- More MAC addresses per switch
- Longer cables are possible
- PCs start faster
= The blast radius becomes smaller.
? What does a switch do with a broadcast from a VLAN in which it has no port?
+ It discards it, but the bandwidth of the trunk has already been used
- It passes it on to all ports
- It converts it into unicast
- It reports an error
= Superfluous traffic to the very end.

== challenge | Challenge: three of five VLANs | 20
@lab trunk-five

%% inter-vlan-router | Router on a Stick | One interface, many gateways.
== subinterfaces | Sub-interfaces | 12
@goals
- Configure a gateway per VLAN on one link
- Match VLAN number and sub-interface
- Name the three parts that must fit together
@terms
- Router on a stick: a router with one trunk that routes between VLANs
- Sub-interface: logical interface on a physical one, with its own VLAN and address
- Encapsulation: here the statement which tag belongs to the sub-interface
@theory
### One cable for all networks
Every VLAN needs a gateway. With three VLANs you could plug in three cables from the router to the switch. It is more elegant with one **trunk** and three **sub-interfaces**:

```
interface g0/0
 no shutdown
interface g0/0.10
 encapsulation dot1q 10
 ip address 10.0.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1q 20
 ip address 10.0.20.1 255.255.255.0
```

The number after the dot is only a name. What counts is `encapsulation dot1q`. Nevertheless use the same number, everything else is asking for trouble.

::flow net=stick from=STAFF1 to=GUEST1 | A ping from VLAN 10 to VLAN 20: watch the tag on the link between switch and router.
### Three parts must match
1. **Switch port to the router**: trunk that permits these VLANs.
2. **Router**: sub-interface with the correct VLAN and the correct address. The physical interface must be switched on.
3. **Host**: port in the right VLAN, gateway = address of the sub-interface.

The router automatically has a *directly connected* route for each sub-interface. For traffic between these VLANs, you do not need any further route.
### Connected, therefore open
As soon as the sub-interfaces exist, the router forwards between **all** of them. If guests are not supposed to reach staff, there must be a rule on it. A VLAN separates only as long as nobody routes between them.
@example The guest in the accounts department
A small office sets up a router on a stick for STAFF and GUESTS: “Internet for both, separation by VLAN.” A visitor starts a network scan and finds the accounts server. The router did exactly what a router does. Missing was the rule: `deny ip 10.0.20.0 0.0.0.255 10.0.10.0 0.0.0.255`. The VLANs were right, the policy was missing.
@check
? What determines which VLAN a sub-interface serves?
+ The command encapsulation dot1q with the VLAN number
- The number after the dot alone
- The MAC address
- The IP address
= The name is freely selectable; the tag decides.
? The switch port to the router is an access port in VLAN 10. What works?
+ At most VLAN 10, and tagged sub-interfaces receive nothing
- All VLANs
- Only VLAN 20
- Everything except DHCP
= A trunk is required, because access ports send no tags.
? Three sub-interfaces have been set up. What additional routes do the VLANs need among each other?
+ None, the networks are directly connected
- Three static routes
- A default route per VLAN
- OSPF
= The router knows its own networks.

== walk-and-bottleneck | A packet between VLANs, and the bottleneck | 12
@goals
- Trace tag removal and insertion
- Calculate the load on the single link
- Decide when a layer 3 switch is better
@terms
- Hairpin: traffic goes into the router and back out through the same link
- Bottleneck: the element with the lowest capacity on the path
@theory
### Four stations
STAFF1 (VLAN 10) sends to GUEST1 (VLAN 20), both on the same switch:

| Section | Tag | Source MAC | Destination MAC | TTL |
|---|---|---|---|---|
| STAFF1 → SW1 | none | STAFF1 | router | 128 |
| SW1 → R1 | 10 | STAFF1 | router | 128 |
| R1 → SW1 | **20** | router | GUEST1 | 127 |
| SW1 → GUEST1 | none | router | GUEST1 | 127 |

The IP addresses remain the same throughout. The tag changes in the router: it receives the packet in VLAN 10, decides by the routing table, and sends it out in VLAN 20. It leaves through the *same* cable through which it came.
### Everything twice
Each packet between two VLANs uses the link **twice**: once in, once out. The link is full duplex, so with 1 Gbit/s a single one-way stream can still reach 1 Gbit/s. But all pairs of VLANs share this one link. If ten PCs copy to servers in another VLAN at the same time, each is left with at most 100 Mbit/s, although they are all on the same gigabit switch.

Added to this is the router’s performance. Small routers manage perhaps 300 Mbit/s once access rules are active. The data sheet states the value for large packets without any additional functions.
### When is it enough?
| Situation | Router on a stick? |
|---|---|
| Small office, mostly Internet traffic | yes, ideal |
| Guests and staff with separate rules | yes |
| File servers in another VLAN, many users | no: layer 3 switch |
| Data centre | no |

Measure: how much traffic really goes between VLANs? In small offices, 95 % goes to the Internet, and this has less bandwidth than the link anyway.
@example Everything slower since VLANs
An architect’s office introduces VLANs: workplaces in 10, file server in 30. Opening drawings takes three times as long. Previously PC and server were neighbours on the switch, now everything passes the small router at 280 Mbit/s. A layer 3 switch replaces the router internally. It forwards between the VLANs at full port speed, and the router only handles the Internet.
@check
? Where does the VLAN tag change from 10 to 20?
+ In the router
- In the switch when sending to the router
- In STAFF1
- In the cable
= It receives in one VLAN and sends in the other.
? Which addresses stay unchanged from STAFF1 to GUEST1?
+ The IP addresses
- The MAC addresses
- The TTL
- The tags
= Everything else is renewed per section.
?input Ten PCs copy simultaneously into another VLAN over a router on a stick with 1 Gbit/s. How many Mbit/s remain for each at most?
+ 100
= 1000 / 10.
@practice Watch the tag | flow net=stick from=STAFF1 to=GUEST1
Step through the ping.
? How many times does a ping request cross the link between SW1 and R1?
+ Twice
- Once
- Not at all
- Four times
= Once in VLAN 10, once in VLAN 20.
? Which TTL does GUEST1 see if STAFF1 starts with 128?
+ 127
- 128
- 126
- 64
= Exactly one router lies between them.

== challenge | Challenge: three VLANs routed, a fourth isolated | 24
@lab stick-build

%% svi-routing | Layer 3 Switches and SVIs | Routing at switching speed.
== svis-and-routed-ports | SVIs and routed ports | 12
@goals
- Explain when an SVI is up
- Choose between routed port and SVI
- Compare a layer 3 switch with a router
@terms
- SVI: Switch Virtual Interface, the switch’s IP interface in a VLAN
- Routed port: a switch port that behaves like a router interface
- Layer 3 switch: a switch that also routes in hardware
@theory
### The router moves into the switch
A **layer 3 switch** contains a router that is directly connected to all VLANs. Instead of sub-interfaces there are **SVIs**:

```
ip routing
interface vlan 10
 ip address 10.0.10.1 255.255.255.0
 no shutdown
interface vlan 20
 ip address 10.0.20.1 255.255.255.0
 no shutdown
```

Do not forget `ip routing`: without this line, the switch has addresses but does not forward between them. Forwarding is done by the same hardware that also switches: hundreds of gigabits per second, no detour over an external link.
### When is an SVI “up”?
Three conditions:

1. The VLAN **exists** on the switch.
2. The SVI is **not switched off**.
3. At least **one port** in this VLAN is active (access port or trunk that carries it) and forwarding.

If the last PC in VLAN 30 is switched off and no trunk carries the VLAN, `interface vlan 30` goes to *down*, and the route disappears. That is correct behaviour: a network without a connection should not be advertised. But it is astonishing when it happens for the first time.
### Routed port
To another router or switch you often need no VLAN at all. With `no switchport` a port becomes a normal layer 3 interface:

```
interface g0/24
 no switchport
 ip address 10.255.0.1 255.255.255.252
```

| Purpose | Choice |
|---|---|
| Gateway for many devices | SVI |
| Link to exactly one router | routed port |
| Two switches sharing one VLAN | SVI + trunk |

A routed port needs no Spanning Tree and reports a failure to the routing immediately.
@example The gateway that switches itself off
A training room with a VLAN of its own is not used during the holidays. Monitoring reports “gateway 10.0.70.1 unreachable”, and a colleague searches for an hour. All PCs are switched off, no trunk carries VLAN 70: the SVI is down as intended. When the first PC is switched on, it comes up again. The alarm is now linked to whether the room is booked.
@check
? An SVI has an address and is not switched off, but shows “down”. Most likely cause?
+ No active port carries this VLAN
- The IP address is private
- The SVI needs a cable
- Its VLAN number is even
= At least one active port in the VLAN is required.
? Which command do you need so that a layer 3 switch forwards between its SVIs?
+ ip routing
- no switchport
- spanning-tree portfast
- ip default-gateway :: This is for switches that do not route.
= Otherwise it behaves like a layer 2 switch with several addresses.
? You connect a layer 3 switch directly to a router. What do you choose?
+ A routed port
- An access port in VLAN 1
- A trunk with all VLANs
- A mirror port
= Two devices, one link, no VLAN required.

== migrating-gateways | Moving gateways | 11
@goals
- Plan the move from router to layer 3 switch
- Explain why hosts can keep their settings
- Predict what happens to ARP entries
@terms
- Cutover: the moment of switching over
- Gratuitous ARP: unsolicited announcement of a new MAC address for an IP address
@theory
### Hosts notice nothing
The hosts know their gateway only as `10.0.10.1`. If the layer 3 switch takes over exactly this address, nothing has to be changed on 500 PCs. Only the MAC address behind it changes. Here the ARP cache becomes important: hosts still send to the old MAC address until the entry is renewed.

When an SVI comes up, it sends a **gratuitous ARP**. Most systems update their entry immediately. A few devices ignore it and need a few minutes or a restart.
### The plan
**Beforehand, without interruption:**
1. Enter SVIs on the layer 3 switch, but leave them *switched off* (`shutdown`).
2. Set up the transit link to the router: routed port, addresses, default route towards the router.
3. On the router: prepare routes back to the VLANs via the new switch.
4. Copy DHCP relay settings and access rules to the SVIs.

**In the maintenance window, per VLAN:**
5. Switch off the sub-interface on the router.
6. Switch on the SVI.
7. Test: gateway, neighbouring VLAN, Internet, DHCP.

Never have both active simultaneously: that would be an address conflict on the most important address in the network.
### What people forget
- **DHCP relay** (`ip helper-address`) was configured on the old sub-interface.
- **Access rules** too. Without them everything is suddenly open.
- The **return route** on the router. Previously the VLANs were directly connected to it.
- **STP root** should now be the new gateway switch.

Going VLAN by VLAN, starting with the least important, turns a risk into a routine.
@example All fine until 8 a.m.
On Saturday the gateways are moved, all tests are green. On Monday at 8 a.m. nobody gets an IP address. On Saturday the PCs still had valid leases. The DHCP relay on the new SVIs is missing. The lesson for the checklist: always test DHCP with a *new* lease (`ipconfig /release` and `/renew`), not only with ping.
@check
? Why do the PCs not have to be reconfigured?
+ The new switch takes over the same gateway address
- They ask DNS for the gateway
- They use broadcast
- The switch changes them automatically
= Only the MAC address behind it changes.
? What must not happen during the cutover?
+ Both gateways active with the same address
- Both devices switched on
- A test ping
- The use of a maintenance window
= That would be an address conflict.
? Everything works after the move, but new PCs get no address. What is missing?
+ The DHCP relay on the new SVI
- The default route
- The trunk
- A new DNS server
= Previously this setting was on the router.

== challenge | Challenge: ten minutes for the cutover | 11
@text
A router on a stick is to be replaced by a layer 3 switch as the gateway for VLANs 10, 20 and 30. The router stays for the Internet. You have a 10-minute maintenance window. The transit network is 10.255.0.0/30 (router .1, switch .2).

```
Router now:   g0/0.10 10.0.10.1/24   helper 10.0.30.5   acl GUEST-IN on g0/0.20
              g0/0.20 10.0.20.1/24   helper 10.0.30.5
              g0/0.30 10.0.30.1/24
              0.0.0.0/0 → provider
```
@quiz
?sort Before the window or during it?
+ Before: Create SVIs in shutdown; Set up transit link; Copy access rules and helper addresses; Enter return routes with a higher distance
+ During: Switch off sub-interfaces; Switch on SVIs; Test DHCP with a new lease
= Everything that does not interrupt is done beforehand.
?input Which default route next hop does the layer 3 switch get?
+ 10.255.0.1
= The router in the transit network.
? Which route does the router need for VLAN 20 afterwards?
+ 10.0.20.0/24 via 10.255.0.2
- 10.0.20.0/24 via 10.0.20.1
- None, it is directly connected :: No longer, after the sub-interface is switched off.
- 0.0.0.0/0 via 10.255.0.2
= The way back leads through the new switch.
? The rule GUEST-IN was forgotten. How does this show itself?
+ Everything works, and guests additionally reach the internal networks
- Guests have no Internet
- VLAN 20 is down
- The router reports an error
= Missing rules do not cause complaints; test them deliberately.
? Minute 8: VLAN 10 and 30 work, 20 does not. What do you do?
+ Switch VLAN 20 back to the router, analyse calmly later
- Continue for another hour
- Undo everything
- Restart all devices
= The migration goes VLAN by VLAN, and so does the rollback.

%% vlan-protocols | VLAN Distribution Protocols | Convenience with a history of outages.
== vtp | VTP and its revision number | 11
@goals
- Explain how one switch can erase all VLANs
- Distinguish the VTP modes
- Prevent the classic accident
@terms
- VTP: VLAN Trunking Protocol, distributes the VLAN list among Cisco switches
- Revision number: increases with each change; the highest one wins
- Transparent mode: passes VTP messages on but does not apply them
@theory
### The good idea
A new VLAN must be created on 40 switches. **VTP** distributes the list: you create it on one *server*, and all *clients* in the same *domain* adopt it.

| Mode | Change VLANs | Adopt from others | Pass on |
|---|---|---|---|
| Server | yes | **yes** | yes |
| Client | no | yes | yes |
| Transparent | only locally | no | yes |
| Off | only locally | no | no |

Note the second column: servers *also* adopt from others. The only criterion is the **revision number**. The highest one is considered the newest.
### The accident
A switch comes from the laboratory. There it was in the same domain, and many VLANs were created and deleted. Its revision number is 87, its VLAN list consists of three laboratory VLANs. The production network is at revision 41.

It is plugged in “only for a quick test”. All switches see 87 > 41 and adopt the list. **Within seconds, all productive VLANs have vanished on 40 switches.** All ports whose VLAN no longer exists become inactive. The entire company is offline.

A switch in *client* mode can do this as well.
### Prevention
- VTP mode **transparent** or **off** everywhere. The most common recommendation.
- If VTP at all, then **version 3**: only a single, deliberately appointed *primary server* may make changes.
- Set a domain password.
- Before connecting a used switch: delete the configuration *and* the file `vlan.dat`, or change the domain name once (this sets the revision to 0).

VTP only distributes the *list* of VLANs. Which port belongs to which VLAN still has to be set on every switch.
@example Eleven seconds
At 10:14:02 a trainee connects a used switch. At 10:14:13 the first call comes in. At 10:20 the entire support team stands in front of screens that show only three VLANs. The restore from backup takes 50 minutes, because the list has to be entered by hand. Since then, all switches have been in transparent mode, and used devices are erased before they leave the storage room.
@check
? Which switch’s VLAN list wins in VTP (version 1 and 2)?
+ The one with the highest revision number
- The one with the lowest MAC address
- The oldest server
- The one with the most VLANs
= Even if its list is wrong.
? Which mode prevents a switch from adopting foreign lists?
+ Transparent
- Client
- Server :: Servers adopt higher revisions too.
- None
= It only passes the messages on.
? How do you make a used switch harmless before installation?
+ Delete configuration and vlan.dat, check that the revision is 0
- Restart it twice
- Set the mode to client :: A client with a higher revision is also dangerous.
- Give it a new IP address
= Then it can no longer overwrite anything.

== mvrp-automation | MVRP and automation | 10
@goals
- Compare registration with manual configuration
- Distribute VLANs from a source of truth
- Name the advantage of a check before rolling out
@terms
- MVRP: Multiple VLAN Registration Protocol, open standard 802.1ak
- Source of truth: one place that defines the target state
- Idempotent: running it several times leads to the same result
@theory
### The open alternative
**MVRP** works differently from VTP. No list is distributed; instead, ports *register* the VLANs they need: “I have members in VLAN 30.” The neighbour then permits VLAN 30 on this trunk and passes the wish on. If nobody needs it any more, it disappears again. This is automatic pruning.

It is useful with virtual machines that move between hosts. The drawback remains: a device can request VLANs, and so the network’s state depends on what connected devices say. Few campus networks use it.
### The current way: automation
The target state is in *one* file or database:

```
vlans:
  - {id: 10, name: STAFF}
  - {id: 20, name: VOICE}
  - {id: 30, name: SERVERS}
switches:
  acc-1: {uplink: g0/1, vlans: [10, 20]}
  acc-2: {uplink: g0/1, vlans: [10, 20, 30]}
```

A tool such as Ansible generates the configuration of each switch from it and applies it. The advantages over VTP:

- **Review before it happens**: the tool shows the differences, and a colleague approves them.
- **Traceable**: who changed what and why is in the version control.
- **Step by step**: first one switch, then five, then all.
- **Independent** of the manufacturer.
- **Correct state** can be checked daily: do the switches differ from the file?

An automated error is, however, also distributed quickly to all switches. Hence step by step, and hence tests: no trunk without its management VLAN, no list without at least one VLAN, no deletion of a VLAN with active ports.
@example A check that paid off
A colleague deletes VLAN 60 from the file, “nobody uses it any more”. The check before the rollout queries all switches and finds two active ports in VLAN 60: the fire alarm system. The rollout stops automatically. With VTP the VLAN would have been gone within seconds, and nobody would have noticed the silence of the alarm system.
@check
? What does MVRP transmit?
+ Registrations: which VLANs are needed in this direction
- The entire list with a revision number
- Passwords
- MAC addresses
= Demand decides, not a list.
? What is the greatest advantage of automation from a file over VTP?
+ Changes can be reviewed before they take effect and rolled out gradually
- It works without switches
- It needs no knowledge of VLANs
- It is faster than light
= Distribution is not the problem, uncontrolled distribution is.
? Which check should run before a VLAN is deleted?
+ Whether any port in it is still active
- Whether the number is even
- Whether the name is short enough
- Whether STP is switched off
= Forgotten devices do not complain.

== challenge | Challenge: reconstruct a VTP accident | 9
@text
```
09:41:10 CORE  %LINK-3-UPDOWN: g0/19 up
09:41:12 CORE  %SW_VLAN-6-VTP_DOMAIN: domain CAMPUS, update from 10.9.99.77, revision 212
09:41:12 CORE  VLAN 10,20,30,40,99 deleted   VLAN 501,502 added
09:41:13 ACC1  revision 58 → 212
09:41:13 ACC2  revision 58 → 212
09:41:14 ACC3  mode transparent, update forwarded
09:41:15 CORE  interface Vlan10 down, Vlan20 down, Vlan30 down
```
@quiz
? What triggered the failure?
+ A switch with revision 212 was connected to CORE g0/19
- A power cut at ACC1
- A loop
- Someone deleted the VLANs on CORE by hand
= Two seconds after the link came up, the update arrived.
? Why did CORE adopt the list?
+ 212 is higher than its own revision 58
- 10.9.99.77 is the administrator
- CORE was in client mode with an empty list
- The list was longer
= Same domain, higher number.
? Which switch still knows its VLANs?
+ ACC3
- ACC1
- ACC2
- CORE
= Transparent switches do not adopt anything.
? Why did the SVIs go down?
+ Their VLANs no longer exist
- They were switched off by hand
- The IP addresses were deleted
- The routing protocol stopped them
= The first condition for an active SVI is missing.
? Is unplugging the foreign switch sufficient?
+ No, the wrong list is now stored everywhere and must be corrected
- Yes, the old list returns automatically
- Yes, after 300 seconds
- Yes, after a restart of the PCs
= The damage remains after the cause has been removed.
? Which prevention is most effective?
+ VTP transparent or off on all switches
- A longer domain name
- More clients
- Restarting CORE weekly
= Then no list is adopted any more.

%% private-vlans | Isolation within a VLAN | Neighbours that cannot see each other.
== protected-ports | Protected ports | 10
@goals
- Isolate guests on one switch
- Explain the limit of the function
- Keep the gateway reachable
@terms
- Protected port (port isolation): may not exchange frames with other protected ports of the same switch
- Client isolation: the same principle in Wi-Fi
@theory
### Same network, strangers to each other
Forty hotel rooms, all with the same rights: Internet, nothing else. According to our own principle that is *one* zone, hence one VLAN. But room 12 must not be able to see room 13’s laptop. Forty VLANs with forty subnets would be a lot of effort for something simple.

**Protected ports** solve this:

```
interface range fa0/1-40
 switchport protected
```

| From | To | Allowed? |
|---|---|---|
| protected | protected | **no** |
| protected | normal | yes |
| normal | normal | yes |

The uplink to the router stays *normal*. Every room reaches the gateway, but no other room, not even by broadcast.
### The limit
The function works only **within one switch**. Room 12 on switch A and room 60 on switch B are connected through normal uplinks and can see each other. Two ways out:

- On the central switch, make the ports to the *access switches* protected as well. Then traffic from one access switch cannot go to the other, only to the router.
- **Private VLANs**, the topic of the next lesson.
### The way via the gateway
Isolation on layer 2 does not stop anyone from sending a packet to the *router*, which sends it back into the same subnet. With proxy ARP or a specially prepared host this works. That is why the router also needs a rule: no traffic from the guest subnet to the guest subnet.

In Wi-Fi the function is called *client isolation* and is standard for guest networks. Remember that it also separates devices that are meant to find each other: phone and TV, laptop and printer.
@example The TV in the next room
A hotel guest wants to show photos on the TV in their room and finds 30 devices named “Bedroom TV” in the selection list. By mistake, the pictures appear two rooms further on. After switching on port isolation, the list is empty, now including the guest’s own TV. The solution is a small personal network per room, assigned at check-in.
@check
? Which ports must not be protected?
+ The port to the gateway
- The ports of the guests
- All ports
- The ports of the printers :: Depends on who should reach them; the gateway is indispensable.
= Two protected ports cannot talk to each other.
? Room 12 (switch A) reaches room 60 (switch B) although all room ports are protected. Why?
+ The function only applies within one switch
- Protected ports are only for IPv6
- The DHCP server connects them
- The rooms are in different VLANs
= Between the switches the frames arrive at a normal port.
? Which additional rule belongs on the router?
+ No traffic from the guest network back into the guest network
- No Internet for guests
- Permit everything
- Only ARP
= Otherwise the gateway would be a detour around the isolation.

== private-vlan-roles | Private VLANs | 11
@goals
- Assign promiscuous, isolated and community ports
- Apply the concept to hotels and hosting
- Judge the effort against alternatives
@terms
- Primary VLAN: the common VLAN that the outside world sees
- Promiscuous port: reaches everyone, for gateway and shared servers
- Isolated VLAN: its ports only reach promiscuous ports
- Community VLAN: its ports reach each other and promiscuous ports
@theory
### Three roles
**Private VLANs** divide a VLAN (*primary*) into subordinate ones (*secondary*). All share one subnet and one gateway.

| From ↓ to → | Promiscuous | Isolated | Community A | Community B |
|---|---|---|---|---|
| Promiscuous | yes | yes | yes | yes |
| Isolated | yes | **no** | no | no |
| Community A | yes | no | **yes** | no |
| Community B | yes | no | no | **yes** |

There is one isolated VLAN per primary VLAN, but any number of communities. In contrast to protected ports, this works **across several switches**, as the trunks carry the secondary VLAN numbers.
### Example: hosting
A provider rents out servers in the subnet 198.51.100.0/24:

- Gateway: **promiscuous**
- Customers with a single server: **isolated**
- Customer X with web and database servers: **community X**, its machines see each other
- Backup server for all: **promiscuous**

The provider needs one subnet instead of 60. With public addresses this saves three addresses per customer, namely network, broadcast and gateway.
### Limits
- Not every switch supports private VLANs; all switches on the path must.
- They cannot be combined with everything (voice VLAN, some protection functions).
- Troubleshooting becomes harder: “same subnet, but no ping” is *intended* here. Document it clearly.
- A rule against the detour via the gateway is still required.

If you only want to isolate guests on one switch or in Wi-Fi, take protected ports or client isolation. Private VLANs are worth it for hosting, DMZs with many separate servers, and large installations.
@example The compromised neighbour
In a DMZ with nine servers in one ordinary VLAN, the web server of a small campaign is taken over. From there, the attacker reaches the management interfaces of the other eight. After the conversion, each server is in the isolated VLAN. The next intrusion remains confined to one machine: it sees the firewall, and nothing else.
@check
? Which port type is right for the gateway?
+ Promiscuous
- Isolated
- Community
- Protected on both sides
= Everyone must be able to reach it.
? Two servers of the same customer must talk to each other but not to other customers. Role?
+ A common community VLAN
- Isolated
- Promiscuous
- Two primary VLANs
= Communities are closed groups.
? What is the advantage of private VLANs over protected ports?
+ They work across several switches and know groups
- They need no configuration
- They encrypt traffic
- They work with every cheap switch
= The secondary numbers are carried on the trunks.

== challenge | Challenge: hotel rooms on two switches | 18
@lab hotel-isolation

%% vlan-security | VLAN Security | Boundaries that hold.
== vlan-hopping | VLAN hopping | 11
@goals
- Explain switch spoofing and double tagging
- Name the condition for each attack
- Derive the countermeasure from the condition
@terms
- VLAN hopping: reaching a VLAN to which one has no access
- Switch spoofing: posing as a switch and negotiating a trunk
- Double tagging: hiding a second tag behind the first one
@theory
### Attack 1: pretending to be a switch
The port is on *dynamic auto*. The attacker’s laptop sends DTP messages: “I would like to be a trunk.” The port agrees. The laptop now receives the broadcasts of all permitted VLANs and can join any of them by tagging its own frames.

**Condition**: the port negotiates. **Countermeasure**: `switchport mode access` and `nonegotiate`.
### Attack 2: two tags
The attacker is in VLAN 1, and this is also the **native VLAN** of the trunk. They send a frame with two tags: outside 1, inside 20.

1. SW1 receives it, removes the outer tag 1 (native VLAN is sent untagged) and forwards over the trunk.
2. The frame on the trunk now begins with the **inner** tag 20.
3. SW2 reads 20 and delivers it into VLAN 20.

The way back does not exist: replies from VLAN 20 do not reach the attacker. It is therefore a one-way street. But some attacks need only one packet, e.g. a command to a badly protected device.

**Condition**: attacker’s access VLAN = native VLAN of the trunk. **Countermeasure**: a native VLAN that no port uses, or tag it as well.
### What does not count as VLAN hopping
Most “breakouts” in practice are more ordinary: a router without rules between the VLANs, a server with two network cards in two VLANs, a PC that is connected by cable to STAFF and by Wi-Fi to GUESTS, or a forgotten trunk to an old access point. Check these first.
@example Two minutes in the lobby
During an authorised test, a tester connects a laptop to the socket behind the plant in the lobby. A free tool negotiates a trunk within seconds. The laptop sees broadcasts from 14 VLANs, including MGMT. The port was still in the delivery state. The test report recommends one line per port and takes the tester longer to write than the attack.
@check
? Which condition does switch spoofing require?
+ A port that negotiates trunks automatically
- A password for the switch
- A duplicate IP address
- A MAC address of the router
= Fixed access mode takes the basis away.
? Double tagging works only if …
+ the attacker’s VLAN is the native VLAN of the trunk
- STP is switched off
- both switches have the same manufacturer
- the attacker knows the router’s password
= The first switch removes the outer tag only then.
? Why is double tagging a one-way attack?
+ Replies from the target VLAN are not returned to the attacker’s VLAN
- The second switch deletes the frame
- The frame becomes too large
- TCP is not supported by VLANs
= Nobody inserts a second tag for the way back.

== hardening-and-rules | Hardening and rules between VLANs | 12
@goals
- Apply a checklist to ports and trunks
- Write access rules on the gateway
- Order rules correctly
@terms
- Hardening: removing everything that is not needed
- Inbound rule: checks packets when they enter the router from a VLAN
- Default deny: what is not explicitly permitted is prohibited
@theory
### Checklist
**Access ports**
- mode `access`, no negotiation
- edge port with BPDU guard
- port security or 802.1X, DHCP snooping
- unused ones: off and in the parking VLAN

**Trunks**
- mode `trunk`, no negotiation
- unused native VLAN, identical at both ends
- allowed list with only the necessary VLANs

**General**
- nothing productive in VLAN 1
- management in a VLAN of its own, access only from there
- VTP transparent or off
### Rules at the gateway
VLANs separate, the gateway connects, *rules* decide. For guests, inbound at interface VLAN 50:

```
10 permit udp 10.0.50.0 0.0.0.255 host 10.0.30.5 eq 53     DNS
20 permit udp any host 10.0.30.5 eq 67                     DHCP
30 deny   ip  any 10.0.0.0 0.255.255.255                   everything internal
40 permit ip  10.0.50.0 0.0.0.255 any                      Internet
```

Rules are read **from top to bottom; the first match counts**. If 40 were before 30, the prohibition would never be reached. At the end there is always an invisible *deny any*.

Place rules **inbound**, close to the source: then unwanted packets do not even burden the router’s forwarding.
### Do not forget the return path
Simple access lists have no memory. If you block traffic *from* SERVERS to STAFF, you also block the *replies* to the staff’s queries. Either permit established connections (`established`) or use a **stateful** firewall between important zones. It remembers who started the conversation.
@example The rule in the wrong place
For guests the rule list says: 10 permit ip any any, 20 deny ip any 10.0.0.0/8. “But the prohibition is in there!”, says the administrator. The router finds a match in line 10 for each packet and stops reading. A test ping from the guest network to a server would have shown it immediately. Rules are tested with something that should *not* work.
@check
? The first rule permits everything, the second forbids access to servers. Effect?
+ The prohibition never takes effect
- The prohibition takes precedence, since it is stricter
- Both cancel each other out
- The router reports an error
= The first match counts.
? What should happen with unused switch ports?
+ Switch them off and assign them to an unused VLAN
- Leave them in VLAN 1
- Configure them as trunks
- Assign them to the management VLAN
= Two safeguards, one of which survives accidental activation.
? You block SERVERS → STAFF without state tracking. Which side effect arises?
+ Replies from servers to staff queries are blocked too
- Staff have no Internet
- None
- The servers lose their IP address
= A simple list does not recognise replies.

== challenge | Challenge: close every gap | 11
@text
Configuration of an access switch and its gateway, slightly abbreviated:

```
1  interface fa0/1-20      switchport access vlan 10       (mode: dynamic auto)
2  interface fa0/21-24     (unused, delivery state, up)
3  interface g0/1          mode trunk, native vlan 10, allowed vlan all
4  interface vlan 1        ip address 10.0.1.11/24          (management)
5  vtp mode server, domain CAMPUS, no password
6  gateway, VLAN 50 inbound:
      10 permit ip any any
      20 deny ip any 10.0.0.0 0.255.255.255
```
@quiz
?match Assign the risk to the line.
+ Line 1 -> Switch spoofing: the port can become a trunk
+ Line 2 -> Anyone can plug in at a free socket
+ Line 3 -> Double tagging from the user VLAN
+ Line 5 -> A foreign switch can erase the VLANs
+ Line 6 -> Guests reach internal networks
= Each line has its own weakness.
? What do you change in line 3? Choose all that apply.
+ Native VLAN to an unused number
+ Limit the allowed list
- Switch the port to access
- Native VLAN to 1
= Trunk remains, but with clear limits.
? What is wrong with line 4?
+ Management is in VLAN 1, where every unconfigured port belongs
- /24 is not permitted
- Switches must not have an address
- 10.0.1.11 is a public address
= Line 2 makes this particularly dangerous.
? How must line 6 look?
+ First deny towards 10.0.0.0/8 (with exceptions for DNS and DHCP above it), then permit
- Delete both rules
- Only permit ip any any
- Reverse the wildcard mask
= Specific before general.
? With what do you verify the correction?
+ Ping and connection attempts from the guest network to internal addresses, which must fail
- A ping to the Internet alone
- The number of rules
- A restart
= Test what should not work.

%% vlan-troubleshooting | VLAN Troubleshooting | Link up, neighbour missing.
== trunk-mismatches | Mismatches and missing VLANs | 12
@goals
- Recognise native VLAN and allowed list faults
- Check every switch on the path
- Deduce the cause from which VLANs are affected
@terms
- Pattern analysis: conclusion from what works and what does not
- VLAN database: list of the VLANs that exist on a switch
@theory
### Which VLANs are affected?
This one question separates most causes:

| Observation | Suspicion |
|---|---|
| *All* VLANs on a link dead | link down, port off, one side is access |
| *One* VLAN dead across a link | missing from the allowed list or the database |
| *One device* dead | access port in the wrong VLAN, port off |
| Only VLAN 1 / native strange | native VLAN mismatch |
| VLAN dead beyond a *certain* switch | missing on this transit switch |
| Everything works within the VLAN, not beyond | gateway, SVI, sub-interface |
### Four places for one VLAN
So that VLAN 30 gets from A to C via B:

1. **Access port** at A: in VLAN 30
2. **Database**: VLAN 30 exists on A, **B** and C
3. **Every trunk, both ends**: 30 in the allowed list
4. **STP**: the port is forwarding for VLAN 30

B has no user in VLAN 30, which is why it is often forgotten. A switch does not forward frames of a VLAN that it does not know.
### Commands
```
show interfaces trunk       mode, native VLAN, allowed, active, forwarding
show vlan brief             database and access ports
show interfaces fa0/3 switchport
show mac address-table vlan 30
```

`show interfaces trunk` has several sections on real switches: *allowed*, *allowed and active* (exists in the database), *forwarding* (not blocked by STP). If a VLAN is in the first list and not in the second, it is missing from the database. Our simulator does not model the database: there every VLAN exists on every switch.
@example The invisible middle
VLAN 45 is new on the ground floor and on the fourth floor. The trunks permit everything, the access ports are right, nothing works. On the switch on the second floor, through which the path leads, `show vlan brief` does not show a VLAN 45. After `vlan 45`, both sides see each other. The configuration of the two end switches had been checked four times before.
@check
? All VLANs work across a trunk, only VLAN 30 does not. Most probable cause?
+ VLAN 30 is missing in the allowed list or on a switch on the path
- The cable is broken
- The native VLAN is wrong
- The PC has a virus
= A defective link would affect all of them.
? Where must a VLAN exist so that it passes a transit switch?
+ In the database of the transit switch as well
- Only on the two end switches
- Only on the router
- Nowhere, trunks forward everything
= Unknown VLANs are not forwarded.
? Only the management of the switches in VLAN 1 is disturbed. What do you check?
+ The native VLAN at both ends of the trunk
- The DHCP pool of the guests
- The TTL
- The cable category
= VLAN 1 usually runs untagged.

== layer-two-path-method | A method for layer 2 paths | 11
@goals
- Trace a MAC address per VLAN
- Halve the path instead of starting at one end
- Verify and document the repair
@terms
- Forward search: following the source MAC address towards the destination
- Halving: testing in the middle of the path first
@theory
### Following the trail
Two hosts in the same VLAN cannot reach each other. traceroute does not help: there is no router in between. Instead, follow the **MAC address**:

1. Let A send a permanent ping to B. Even without a reply, A sends **ARP broadcasts**, and these leave a trail in every switch they reach.
2. On each switch on the path: `show mac address-table address <A> vlan 30`.
3. The last switch that knows A’s address *in the right VLAN* has received the frame. The fault lies between it and the next one.
4. Now in the other direction, with B’s MAC address.

If A appears in the **wrong VLAN**, you have found a wrong access port or a native VLAN mismatch.
### Halving
With six switches in a row, start in the *middle*. If the switch there knows A, everything before it is in order. Three queries instead of six.
### Checklist per link
At the suspicious link, compare both ends:

| | SW-B g0/2 | SW-C g0/1 |
|---|---|---|
| Status | up | up |
| Mode | trunk | trunk |
| Native | 999 | 999 |
| Allowed | 10,20,**30** | 10,20 |
| STP | forwarding | forwarding |

Placed side by side, the difference stands out immediately. Looked at one after the other, it is overlooked.
### Afterwards
Test *all* VLANs of the trunk, not only the repaired one. Whoever has just changed an allowed list may have forgotten an `add`. Then save, and put the configuration in the documentation.
@example Found in the middle
Seven switches between a control room and a pump station. The technician begins in the middle, on switch 4: the control room’s MAC address is there in VLAN 80. Switch 6: not there. Switch 5: there. So the fault is between 5 and 6. At 6, port g0/1 does not permit VLAN 80. Three queries, one line. Beginning at the front, it would have been six.
@check
? Why does the ARP request help when searching, even if no reply comes?
+ All switches it reaches learn the sender’s MAC address
- It changes the VLAN
- It is routed
- It contains the fault location
= The trail ends where the frame was lost.
? A’s MAC address appears on SW2 in VLAN 1 instead of VLAN 30. What does this suggest?
+ The frame was sent or received untagged: access port or native VLAN wrong
- A has a virus
- The table is full
- VLAN 30 has too many hosts
= Untagged frames end in the native VLAN.
? What do you test after correcting an allowed list?
+ All VLANs of this trunk
- Only the repaired VLAN
- Nothing
- Only the Internet
= A forgotten add can have removed others.

== challenge | Challenge: five VLANs, four switches, six faults | 28
@lab vlan-six

%% exam | VLANs and Trunking: final assessment
? What is a VLAN?
+ A broadcast domain defined by configuration
- An encrypted connection
- A type of cable
- A routing protocol
= Ports are assigned to it regardless of the switch.
? Two hosts in different VLANs on the same switch want to communicate. What is needed?
+ A router or layer 3 switch
- A trunk between the two ports
- The same subnet
- Nothing
= Layer 2 ends at the VLAN boundary.
?input The bytes 81 00 00 C8 stand after the source MAC address. Which VLAN?
+ 200
= 0x0C8 = 200.
? How large is a full 802.1Q frame?
+ 1522 bytes
- 1518 bytes
- 1500 bytes
- 9000 bytes
= Four bytes more than an untagged one.
? What does a switch do with an untagged frame on a trunk?
+ Assign it to the native VLAN
- Discard it in every case
- Send it to all VLANs
- Tag it with 4095
= Default is VLAN 1.
? Which command adds VLAN 40 without removing others?
+ switchport trunk allowed vlan add 40
- switchport trunk allowed vlan 40
- switchport access vlan 40
- switchport trunk native vlan 40
= Without add, the list is replaced.
? Router on a stick: which part assigns the VLAN to the sub-interface?
+ encapsulation dot1q
- ip address
- no shutdown
- description
= The number in the name is only a convention.
? An SVI is down although it is not switched off. Why?
+ No active port carries the VLAN
- It has a private address
- The switch has too many VLANs
- ARP is missing
= Or the VLAN does not exist.
? Why is a used switch dangerous with VTP?
+ A higher revision number can overwrite all VLANs
- It has old MAC addresses
- It is slower
- It switches off STP
= That is why VTP is set to transparent or off.
? Protected ports isolate …
+ ports of the same switch from each other
- entire buildings
- VLANs from the Internet
- the gateway from everyone
= They do not act across switches.
? Private VLAN: which role does the gateway have?
+ Promiscuous
- Isolated
- Community
- Native
= All ports must be able to reach it.
? Which measure prevents double tagging?
+ A native VLAN that no access port uses
- A longer allowed list
- Faster trunks
- VTP server mode
= The attack requires both to be the same.
? Only VLAN 30 fails across a trunk. What do you check first?
+ The allowed lists at both ends
- The cable
- The power supply
- The Internet connection
= Other VLANs prove that the link works.
? Phone and PC on one port with access VLAN 10 and voice VLAN 20. Which frames carry a tag?
+ Those of the phone
- Those of the PC
- Both
- Neither
= The PC’s frames stay untagged.
? Rule list: 10 permit any any, 20 deny guests → servers. Result?
+ Guests reach the servers
- Guests are blocked
- All are blocked
- The order does not matter
= The first match decides.

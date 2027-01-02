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
- Yes, as they have the same subnet :: The subnet does not build a bridge between VLANs.
- Yes, since it is the same switch :: It works like two separate switches.
+ No, the VLANs are separate on layer 2
- Only if one of them sends a broadcast :: It stays in its own VLAN.
= The ARP request never leaves VLAN 10.
? What is needed for communication between two VLANs?
+ A router or a layer 3 switch
- A second cable between both of the PCs :: VLANs are not a question of cables.
- A hub that connects the two VLANs :: It would undo the separation.
- The same name for the two VLANs :: Names have no effect.
= Two VLANs are two networks.
? What is VLAN 1?
- The VLAN with the highest priority :: The number has nothing to do with priority.
- The VLAN reserved for routers :: Nothing of the kind is fixed.
- The VLAN that is encrypted :: VLANs do not encrypt.
+ The default VLAN of all ports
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
- By the colour of the cable :: It says nothing about rights.
+ By function and protection
- By the floor of the building :: Phones, PCs and cameras would be mixed.
- By the names of the users :: The name gives no right.
= Devices with the same rules belong together.
? Why use the same VLAN number for phones in every building, but different subnets?
- Switches only permit one number per device type :: They know no device types.
- So that phones reach all buildings by broadcast :: The router between them stops broadcasts.
- So that fewer IP addresses are needed altogether :: The number of addresses stays the same.
+ Uniform rules, small broadcast domains
= A router lies between the buildings.
? Two VLANs have identical rules and are both small. What follows?
- One of them has to become VLAN 1 :: Nobody should use VLAN 1.
- They need switches of their own :: VLANs exist to avoid that.
+ They could be merged
- Both of them must be deleted :: The devices still need a network.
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
+ No, for 22 devices one is enough
- Yes, every floor must have its own VLAN :: There is no such rule.
- Yes, a VLAN cannot span two switches :: A trunk carries it across.
- No, staff do not need any VLAN at all :: Then they would be mixed with others.
= The group is small and has the same rules.
? Which rule applies between MEDICAL and SERVERS?
- Everything in both directions is permitted :: Then the boundary would be useless.
- Both of them belong in the same VLAN :: Then there would be no checkpoint between them.
- MEDICAL additionally gets Internet access :: The devices talk only to the image server.
+ Only the image server is permitted
= Precisely what is needed, no more.
? How many VLANs must an access point carry that offers both Wi-Fi networks and is managed itself?
- 1 :: Then patients would be in the staff network.
- 2 :: Its own management is missing.
+ 3
- 4 :: This is the number of access points.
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
- By the IP address in the packet :: A switch does not need it here.
+ By the port it enters through
- By the tag that the PC has set :: PCs normally send untagged frames.
- By the MAC address of the router :: It is the same for many.
= On access ports, frames arrive untagged.
? A PC works at the desk but not in the meeting room. What do you check first?
+ The VLAN of the socket there
- The operating system of the PC :: It worked a minute ago.
- The speed of the Internet line :: Others in the house work normally.
- The firmware of the router :: It is the same for both rooms.
= The socket determines the network.
? fa0/8 does not appear in show vlan brief. What is probable?
- It is defective :: Even a defective port would be listed.
- It has been deleted :: Ports cannot be deleted.
- It is in VLAN 0 :: This number is reserved.
+ It is a trunk
= The list only contains access ports.
@practice Read the membership | terminal net=trunk dev=SW1
Use `show vlan brief` and `show interfaces trunk`.
? Which port is in VLAN 20?
- fa0/1 :: This one is in VLAN 10.
- fa0/8 :: This is the trunk.
+ fa0/2
- fa0/3 :: Nobody is connected there.
= The guest is connected there.
? Which port is the trunk?
+ fa0/8
- fa0/1 :: A PC is connected there.
- fa0/2 :: The guest is connected there.
- fa0/7 :: It is an access port without a cable.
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
- Those of the PC, with 10 :: The PC sends ordinary frames.
+ Those of the phone, with 20
- The frames of both devices :: Then the PC would have to know its VLAN.
- None, it is an access port :: The voice VLAN is the exception.
= The PC knows nothing about VLANs.
? How does the phone learn which VLAN it should use?
- By an ARP question to the gateway :: ARP asks for MAC addresses.
- By the PC connected behind it :: The PC knows nothing about VLANs.
- By a message of Spanning Tree :: It is about loops.
+ By LLDP-MED or CDP
= The announcement comes at start-up.
? What is the advantage of dynamic assignment?
+ The rights follow the user
- It works without any server :: The RADIUS server makes the decision.
- It replaces the IP addresses :: They are still needed.
- It makes the cable faster :: Speed is not affected.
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
- switchport voice vlan 30 :: This moves the phones.
- shutdown :: It switches off both.
+ switchport access vlan 30
- no switchport voice vlan 20 :: It takes the VLAN from the phones.
= The voice VLAN stays at 20.
? After the change, PCs keep their old address 10.4.10.x for a while. Why?
- VLAN 30 does not have a DHCP pool :: It was set up before.
+ The link never went down
- The phones hold back the DHCP replies :: They pass the PC’s frames on.
- The switch has not saved the change :: It is effective at once, even unsaved.
= The PC is connected to the phone and does not notice the change; renew the lease or disconnect the PC briefly.
? How do you avoid having to change printer addresses at the next move?
- By using longer cables to the old switch :: This does not solve it for the next time.
- By using the same address in both VLANs :: Each VLAN has its own subnet.
- By placing all the printers in VLAN 1 :: Every unset port belongs there.
+ By DHCP reservations and names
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
::tagjourney fault=none | Step through the journey across three switches first without a fault, then with each of the four faults.

### Twelve bits
2¹² = 4096 values, 4094 of them usable. For a company this is plenty, for a provider with 50,000 customers it is not. **Q-in-Q** nests two tags, and **VXLAN** uses 24 bits.
### Four bytes more
A full frame grows from 1518 to 1522 bytes. Every switch that supports VLANs accepts this. Old or very cheap devices in between may discard such “baby giants”: small frames pass, large ones do not. You know this pattern by now. The IP MTU stays at 1500; nothing needs to be changed on the PCs.
@example Reading priority in the hex dump
An administrator wants to know whether the phones really mark their voice. In the capture on the trunk: `81 00 A0 14`. 0xA = 1010 → priority 5; 0x014 = VLAN 20. For the PC’s frames: `81 00 00 0A` → priority 0, VLAN 10. The marking is right, so the fault must be in the queue configuration.
@check
? At which position is the 802.1Q tag inserted?
+ After the source MAC address
- Before the destination MAC address :: The frame still begins with it.
- After the IP header of the packet :: The tag belongs to layer 2.
- In the checksum at the end :: The checksum is recalculated.
= The TPID stands where the EtherType is expected.
?input The tag is 81 00 60 1E. Which VLAN?
+ 30
= The last three hexadecimal digits 01E = 30.
?input And which priority does 81 00 60 1E have?
+ 3
= 6 = 0110 → the first three bits 011 = 3.
? Why can 802.1Q only distinguish 4094 VLANs?
- Switches have at most 4094 ports :: Ports and VLANs are independent.
- The standard limits it for security :: It is a question of space.
+ 12 bits, two values reserved
- A MAC address is too short for more :: It has nothing to do with the tag.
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
- It always discards the frame :: Only if it has been set that way.
+ It assigns it to the native VLAN
- It sends the frame to all VLANs :: This would end every separation.
- It sends the frame back :: A switch never returns a frame.
= By default this is VLAN 1.
? SW1 has native 1, SW2 native 99. Who notices it?
- All the devices in all the VLANs :: Tagged VLANs run normally.
- Only the devices in VLAN 10 :: VLAN 10 is tagged at both ends.
- Nobody, because it has no effect :: Two VLANs are mixed.
+ Devices in VLAN 1 and VLAN 99
= Tagged VLANs are not affected.
? Which setting for the native VLAN is recommended?
+ An unused one, the same at both ends
- VLAN 1, in which all users are working :: It opens the door to double tagging.
- A different one at each of the two ends :: This mixes two VLANs.
- The voice VLAN, because it has priority :: Without a tag, the priority is lost, too.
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
- 2 :: 0x14 = 20 and the address 10.7.20.55.
- 7 :: 0x28 = 40 and the address 10.7.40.9.
+ 8
- 10 :: 0x63 = 99 and the address 10.7.99.2.
= VLAN 30 (0x1E), but the address belongs to VLAN 50: wrong port or wrong static address.
? What is special about frame 5?
- It belongs to VLAN 10 by its tag :: It does not have one.
- It is an ARP frame without a tag :: 08 06 would stand there.
- It has been damaged on the way :: Nothing suggests this.
+ Untagged, so it is in VLAN 999
= 08 00 follows directly; the switch assigns it to the native VLAN, although the address belongs to VLAN 10.
? Which frames are probably voice?
- 1 and 3 :: Priority 0 and VLAN 10.
+ 2 and 6
- 4 and 8 :: Priority 0 and VLAN 30.
- 9 and 10 :: IPv6, and priority 7 for network control.
= Priority 5 and VLAN 20.
?input Which priority does frame 10 have?
+ 7
= E = 1110 → 111 = 7, network control.
? What does frame 3 carry?
+ ARP
- IPv4 :: This would be 08 00.
- IPv6 :: This would be 86 DD.
- Voice :: It runs in IPv4 and has priority 5 here.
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
### Which side decides what?
A cable has two ends, and each end has its own setting. Which link results is decided by **both together**:

| One end | Other end | Result |
|---|---|---|
| access | access | Access link |
| trunk | trunk | Trunk |
| dynamic auto | dynamic auto | Access link: both wait for the other |
| dynamic auto | trunk or dynamic desirable | Trunk |
| trunk with `nonegotiate` | any dynamic mode | **Unequal**: one sends tags, the other expects none |
| trunk | access | **Unequal**, whatever else is set |

The third line surprises most people: two new switches, both on *auto*, are connected, and only VLAN 1 gets across. Nobody has made a mistake, and nobody has asked for a trunk. The dynamic modes are a speciality of Cisco. On other devices, you only have the first two lines and the last one.

::portmodes a=auto b=auto | Find all the pairs that end up unequal. Then find the only setting that does not depend on the neighbour.

### Both ends
A trunk works only as far as both sides agree: mode, native VLAN, allowed list. When checking, always place both outputs side by side. If one end is access and the other trunk, only one VLAN gets through by chance.
@example Friday, 16:55
A technician wants to permit a new VLAN 40 on the uplink of building C and leaves out `add`. The trunk now carries only VLAN 40. 200 employees lose their connection, and so does the technician. Building C is 3 km away. If they had previously entered `reload in 5`, the weekend would have started on time.
@check
? What does “switchport trunk allowed vlan 40” do on a trunk that carries 10, 20 and 30?
- It then carries 10, 20, 30 and 40 :: For this, `add` would be needed.
- An error message appears at once :: The command is valid.
+ It then carries only VLAN 40
- VLAN 40 becomes the native VLAN :: That is another command.
= The word add is missing.
? Why should access ports not negotiate automatically?
- Each negotiation takes 50 seconds :: This was the old Spanning Tree.
- The PC would no longer get any power :: PCs have a power supply of their own.
- It would switch off Spanning Tree :: The two are independent.
+ A device could turn them into a trunk
= This is called switch spoofing.
? Which settings must agree at both ends of a trunk?
+ Mode, native VLAN, allowed VLANs
- The names of the two switches :: Each should have its own.
- The IP addresses of the switches :: They must be different.
- The number of ports on each side :: It has no influence.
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
::trunkmatrix | One VLAN is missing in the middle. Correct the trunks by hand first, then compare with the solution. Then place VLAN 20 on SW-C.

### By hand or automatically
Automatic methods (VTP pruning, MVRP) adjust the list themselves. In practice, fixed lists from a template are more common: they are documented and predictable. The disadvantage is maintenance. Whoever adds a VLAN must touch all trunks on the way, and that is what automation is for.

A sensible compromise: identical list for all access switches of a building with the same function. You prune less strictly, but nobody has to think about each trunk.
@example One loop, two buildings less
In building D someone produces a loop in VLAN 70 (exhibition area). Because all trunks permit all VLANs, all 30 switches are busy with the storm, including those without a single port in VLAN 70. Building E, whose trunk was limited to 10, 20 and 99, does not notice anything.
@check
? CORE – SW-B – SW-C. Only SW-C has ports in VLAN 30. Where must VLAN 30 be permitted?
- Only on SW-B – SW-C :: Then it ends at SW-B.
+ On both trunks
- Only on CORE – SW-B :: The last part is missing.
- On none, SW-C is the end :: It still has to get there.
= SW-B is a transit switch.
? What is the main benefit of pruning besides bandwidth?
- Each switch can store more MAC addresses :: The table does not grow.
- Longer cables between switches are possible :: The length depends on the medium.
- The PCs in all of the VLANs start faster :: Starting does not depend on it.
+ Faults reach fewer switches
= The blast radius becomes smaller.
? What does a switch do with a broadcast from a VLAN in which it has no port?
+ Discards it, but too late
- Passes it on to all its ports :: Only to ports in this VLAN.
- Turns it into a unicast :: A switch does not change addresses.
- Reports an error to the sender :: There is no such message.
= The trunk has already carried it. The bandwidth is used, and nobody has benefited.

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
- The number after the dot in its name :: It is only a name.
- The MAC address of the interface :: It is the same for all sub-interfaces.
+ The command encapsulation dot1q
- The IP address of the interface :: It has to match, but does not decide.
= The name is freely selectable; the tag decides.
? The switch port to the router is an access port in VLAN 10. What works?
+ At most VLAN 10
- All VLANs of the switch :: Only a trunk carries several.
- Only VLAN 20 :: The port is not in it.
- Everything except DHCP :: DHCP is not the problem.
= An access port sends without a tag. Tagged sub-interfaces therefore receive nothing.
? Three sub-interfaces have been set up. What additional routes do the VLANs need among each other?
- Three static routes :: The router is connected to all three.
- A default route for each VLAN :: It leads outside.
- A routing protocol like OSPF :: It is for other routers.
+ None at all
= The networks are directly connected. The router enters these routes by itself.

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
- In the switch on the way to the router :: It sets the tag 10 there.
+ In the router
- In the network adapter of STAFF1 :: It sends without a tag.
- In the cable between the two :: A cable changes nothing.
= It receives in one VLAN and sends in the other.
? Which addresses stay unchanged from STAFF1 to GUEST1?
+ The IP addresses
- The MAC addresses :: The router writes new ones.
- Both of these kinds :: Only one of them survives the router.
- Neither of them :: One kind leads to the destination.
= Everything else is renewed per section.
?input Ten PCs copy simultaneously into another VLAN over a router on a stick with 1 Gbit/s. How many Mbit/s remain for each at most?
+ 100
= 1000 / 10.
@practice Watch the tag | flow net=stick from=STAFF1 to=GUEST1
Step through the ping.
? How many times does a ping request cross the link between SW1 and R1?
- Once :: It also has to come back to the switch.
- Not at all :: The VLANs are only connected in R1.
+ Twice
- Four times :: This is request and reply together.
= Once in VLAN 10, once in VLAN 20.
? Which TTL does GUEST1 see if STAFF1 starts with 128?
- 128 :: There is a router in between.
- 126 :: This would be two routers.
- 64 :: This is another starting value.
+ 127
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
- Its IP address is a private one :: This is usual.
+ No active port has this VLAN
- A cable is missing in the SVI :: An SVI is a logical interface.
- Its VLAN number is an even one :: The number plays no role.
= At least one active port in the VLAN is required.
? Which command do you need so that a layer 3 switch forwards between its SVIs?
+ ip routing
- no switchport :: It turns a port into a layer 3 interface.
- spanning-tree portfast :: It lets a port start faster.
- ip default-gateway :: This is for switches that do not route.
= Otherwise it behaves like a layer 2 switch with several addresses.
? You connect a layer 3 switch directly to a router. What do you choose?
- An access port in VLAN 1 :: Nothing productive belongs in VLAN 1.
- A trunk with all the VLANs :: The router does not need them.
- A mirror port for the router :: It only copies traffic.
+ A routed port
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
- They ask DNS for their gateway every time :: The address is set in the PC.
- They send everything by broadcast anyway :: They send to the MAC address of the gateway.
+ The gateway address stays the same
- The switch enters the new values in them :: It cannot do that.
= Only the MAC address behind it changes.
? What must not happen during the cutover?
+ Both gateways active at once
- Both devices switched on at once :: Only the interfaces matter.
- A test ping to the new gateway :: It is even necessary.
- A DHCP request from one PC :: It is a useful test.
= That would be an address conflict.
? Everything works after the move, but new PCs get no address. What is missing?
- The default route to the router :: Then the Internet would be missing.
- The trunk to the access switches :: Then nothing would work.
- A new entry in the DNS server :: Names are not involved in this.
+ The DHCP relay on the new SVI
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
- 10.0.20.0/24 via 10.0.20.1 :: This address lies in the network that is being looked for.
+ 10.0.20.0/24 via 10.255.0.2
- None, as it is directly connected :: No longer, after the sub-interface is switched off.
- 0.0.0.0/0 via 10.255.0.2 :: The Internet lies in the other direction.
= The way back leads through the new switch.
? The rule GUEST-IN was forgotten. How does this show itself?
- The guests no longer have any Internet :: Without the rule more is permitted, not less.
- VLAN 20 goes down after the cutover :: Rules do not switch off any VLAN.
- The router reports a missing rule :: Nobody compares old and new.
+ Guests reach internal networks
= Missing rules do not cause complaints; test them deliberately.
? Minute 8: VLAN 10 and 30 work, 20 does not. What do you do?
+ Move only VLAN 20 back
- Continue searching for another hour :: The window ends in two minutes.
- Undo everything, including 10 and 30 :: These two are working.
- Restart all the devices once :: It costs the remaining time.
= The migration goes VLAN by VLAN, and so does the rollback.

%% vlan-design | VLAN Design | Numbers, names and limits that last.
== numbers-and-names | A scheme for numbers and names | 11
@goals
- Choose VLAN numbers that explain themselves
- Give names that are still right in five years
- Leave gaps where growth is expected
@terms
- Numbering scheme: the rule by which a VLAN gets its number
- VLAN sheet: one table with number, name, subnet, gateway, owner and purpose
@theory
### A number that tells you something
The switch does not care whether a VLAN is called 10 or 3871. People do. A good number leads to the subnet, and the subnet to the number:

| VLAN | Subnet in building 1 | Subnet in building 2 |
|---|---|---|
| 10 STAFF | 10.1.10.0/24 | 10.2.10.0/24 |
| 20 PHONES | 10.1.20.0/24 | 10.2.20.0/24 |
| 30 SERVERS | 10.1.30.0/24 | – |

Somebody reports the address 10.2.20.55, and you know without looking it up: building 2, phones, VLAN 20. The scheme has a limit: an octet ends at 255. For higher VLAN numbers you need another rule, for example 10.site.(number − 1000).0. Write the rule down, otherwise everybody guesses it.
### Steps of ten
Number in steps of ten: 10, 20, 30. When a second staff network becomes necessary, 11 lies next to 10. If you had numbered 1, 2, 3, it would become 47, and the order would be gone.

Do not use these numbers: **1** (default on every switch) and **1002 to 1005** (reserved). Reserve one number for “unused native VLAN”, for example 999, and one for free ports, for example 998.
### Names that survive a move
| Poor name | Why? | Better |
|---|---|---|
| VLAN0030 | says nothing | SERVERS |
| MILLER | the person leaves | FINANCE |
| FLOOR3 | the department moves | STAFF |
| NEW | for how long? | PHONES |

Short, capital letters, no spaces, **the same spelling on every switch**. On the wire only the number counts. Two switches with VLAN 30 as SERVERS and as GUESTS connect both without hesitation: nobody compares names.
@example Two times number 30
Two companies merge and connect their switches by a trunk. In one of them, VLAN 30 is SERVERS, in the other GUESTS. On the same evening, visitors’ phones receive addresses from the server network. Nothing is defective. The trunk has done what a trunk does: it carried number 30 to number 30. Since then, the first step of every merger has been to place both VLAN sheets side by side.
@check
? A device reports 10.3.40.17. The scheme is 10.building.VLAN.0/24. Where do you look?
- Building 40, VLAN 3 :: The building comes first.
+ Building 3, VLAN 40
- Building 3, VLAN 17 :: 17 is the host.
- Building 10, VLAN 3 :: 10 is the same everywhere.
= Second octet building, third octet VLAN.
? VLAN 30 is called SERVERS on SW1 and GUESTS on SW2. What does the trunk do?
- It blocks VLAN 30 and reports an error :: Names are not transmitted in the tag.
- It translates the one name into the other :: It knows only numbers.
- It sends the frames to VLAN 1 :: Tagged frames keep their number.
+ It connects both of them
= The tag contains twelve bits for the number, and nothing for the name.
? Why are VLANs numbered in steps of ten?
+ To leave room for related networks
- Since switches only accept multiples of ten :: Any number from 1 to 4094 works.
- So that the priority of the VLAN rises :: The number has nothing to do with priority.
- To make the broadcast domain smaller :: The number has no influence on it.
= 11 and 12 can later stand next to 10.
@practice Repair a VLAN sheet | planmap plan=hierarchy nets=9
Compare the two ways of giving numbers. Then judge the sheet: `10 STAFF 10.1.10.0/24`, `20 PHONES 10.1.20.0/24`, `25 STAFF2 10.1.77.0/24`, `1 PRINTERS 10.1.1.0/24`.
? Which two lines break the scheme?
- 10 and 20 :: Number and subnet belong together there.
- 20 and 25 :: 20 is right.
+ 25 and 1
- 10 and 1 :: 10 is right.
= 25 does not match .77, and VLAN 1 should not have any users.
?input Which number would suit STAFF2 best, next to STAFF?
+ 11
= Next to 10, with 10.1.11.0/24.

== reach-and-matrix | How far a VLAN reaches, and who may talk to whom | 12
@goals
- Decide whether a VLAN stays in one building or spans several
- Write down permitted conversations as a matrix
- Derive trunks and rules from the same table
@terms
- Local VLAN: exists only on the switches of one building or floor
- End-to-end VLAN: spans the whole site
- Communication matrix: a table of who may start a conversation with whom
@theory
### Local or everywhere?
| | Local VLAN | End-to-end VLAN |
|---|---|---|
| A loop or storm affects | one building | the whole site |
| Between buildings | routing | trunk |
| A device moves | new address by DHCP | keeps its address |
| Spanning Tree | small, in each building | one large tree |

Today, **local** is the normal case: VLAN 10 exists in every building, but each time it is a *different* network with its own subnet. Phones and laptops do not mind a new address. End-to-end is right only if something really needs the same layer 2 network, for example an old machine control system that finds its partners by broadcast.
### The matrix before the configuration
Before you enter a single command, fill in one table with the people who use the network. Rows start a conversation, columns answer:

| From ↓ to → | STAFF | PHONES | SERVERS | GUESTS | Internet |
|---|---|---|---|---|---|
| STAFF | – | no | files, mail | no | yes |
| PHONES | no | – | telephone system | no | no |
| SERVERS | no | no | – | no | updates |
| GUESTS | no | no | no | – | yes |

An empty field is an open question and not a “yes”. Two VLANs with identical rows *and* columns can usually be merged.
### One table, three results
From the matrix and the VLAN sheet follow almost mechanically:

1. **Trunks**: every VLAN that has ports behind a trunk goes into its allowed list.
2. **Rules** at the gateway: each field with content becomes one permission, everything else is prohibited.
3. **Tests**: each field is a test, including the “no”. 25 fields, 25 tests, ready before the work begins.
@example The camera that reached everywhere
A school plans VLANs for teachers, pupils and administration. While filling in the matrix, the caretaker asks: “And the cameras?” Nobody had thought of them; they are connected to sockets of the administration. A row CAMERAS is added, with one single entry: the recorder. The question took two minutes. After the work was finished, it would have cost a weekend.
@check
? VLAN 10 exists in both buildings as a local VLAN. Is it one network?
+ No, two subnets with a router in between
- Yes, as the number is the same in both buildings :: The number only counts where a trunk carries it.
- Yes, provided that the two names are identical as well :: Names have no effect at all.
- No, since a number may only be used once per company :: That is not a rule.
= Without a trunk between them, they have nothing to do with each other.
? A field in the matrix is empty. What do you do?
- Permit it, so that nobody complains :: Nobody will ever notice this opening.
- Prohibit it and mention it to nobody :: Then the first day will be full of calls.
+ Ask those who use the network
- Create a further VLAN for this case :: It does not answer the question.
= Empty means: nobody has thought about it yet.
? What is the strongest argument against a VLAN across all buildings?
- Its tag is longer than that of a local VLAN :: Every tag has four bytes.
- DHCP does not work in such a VLAN :: It works as in any other.
- The devices in it cannot use the Internet :: They can, through their gateway.
+ One loop reaches all of them
= A large layer 2 network is a large common failure.

== challenge | Challenge: the VLAN sheet of a library | 11
@text
A library has two buildings, connected by fibre. In each: staff PCs, public PCs, phones. Only in building 1: three servers and the lending machines, which talk to one of the servers. The draft:

```
VLAN  NAME        BUILDING 1      BUILDING 2
1     STAFF       10.1.1.0/24     10.2.1.0/24
20    PUBLIC      10.1.20.0/24    10.2.20.0/24
21    PUBLIC-NEW  10.1.21.0/24    10.2.21.0/24
30    PHONES      10.1.30.0/24    10.2.30.0/24
40    SERVERS     10.1.40.0/24    -
50    ANNA        10.1.50.0/24    -      (lending machines)
```
Buildings are connected by routing. PUBLIC and PUBLIC-NEW have identical rules; the new PCs arrived last year.
@quiz
? Which line must be changed first?
- 20, because public PCs need a secret number :: Numbers are not a secret.
+ 1, as every unset port belongs to it
- 30, because phones may only use VLAN 20 :: Any number is fine for phones.
- 40, because servers need a number above 100 :: There is no such rule.
= Any free socket in the public room would be in the staff network.
? What do you do with PUBLIC-NEW?
- Keep it, because new PCs need newer networks :: The network does not notice the age.
- Rename it to VLAN0021 :: Then it says even less.
- Connect it to SERVERS :: Public PCs have no business there.
+ Merge it with PUBLIC
= Same rules, same zone. The name was wrong after one year anyway.
? Which name suits VLAN 50?
+ LENDING
- BUILDING1 :: Everything else is there as well.
- ANNA2 :: People come and go.
- TEMPORARY :: It will stay for ten years.
= A name describes the task.
? Must the link between the buildings be a trunk that carries all VLANs?
- Yes, otherwise the phones cannot call each other :: Calls are routed.
- Yes, since the numbers are the same in both :: The subnets are different.
+ No, the subnets differ and are routed
- No, fibre cannot carry any tags :: It can, just like copper.
= Local VLANs: a storm in one building stays there.
?input With how many others does the row of the lending machines contain a “yes”?
+ 1
= Only SERVERS, and there only the one server.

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
- The one with the lowest MAC address :: This decides in Spanning Tree.
- The one that has been running longest :: The age plays no role.
+ The one with the highest revision
- The one with the largest number of VLANs :: An almost empty list can win as well.
= Even if its list is wrong.
? Which mode prevents a switch from adopting foreign lists?
+ Transparent
- Client :: It adopts them in any case.
- Server :: Servers adopt higher revisions too.
- Primary :: This is a role in version 3, and not a mode for all.
= It only passes the messages on.
? How do you make a used switch harmless before installation?
- Restart it twice without any cable :: vlan.dat survives every restart.
- Set its VTP mode to client :: A client with a higher revision is also dangerous.
- Give it a new IP address :: VTP does not look at addresses.
+ Delete configuration and vlan.dat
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
- The entire list with a revision number :: This is VTP.
+ Which VLANs are needed here
- The passwords of the switches :: They are never distributed like this.
- The MAC addresses of all the hosts :: The switch learns these itself.
= Demand decides, not a list.
? What is the greatest advantage of automation from a file over VTP?
- It needs no switches that support VLANs :: They still do the work.
- Nobody has to understand VLANs any more :: Whoever writes the file must.
- It distributes a change even more quickly :: VTP is quick, too, and that was the problem.
+ Changes are reviewed beforehand
= Distribution is not the problem, uncontrolled distribution is.
? Which check should run before a VLAN is deleted?
+ Whether a port in it is still active
- Whether its number is an even one :: This has no meaning.
- Whether its name is short enough :: A name disturbs nobody.
- Whether Spanning Tree is switched off :: It should stay on.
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
- A power cut at the switch ACC1 :: ACC1 reports a new revision, so it is running.
- A loop between CORE and ACC2 :: Nothing in the log suggests it.
+ A new switch at CORE g0/19
- Somebody deleted the VLANs on CORE :: The update came from 10.9.99.77.
= Two seconds after the link came up, the update arrived.
? Why did CORE adopt the list?
+ 212 is higher than 58
- 10.9.99.77 is the administrator :: VTP does not know people.
- CORE had an empty list :: It had five VLANs.
- The new list was longer :: It has only two entries.
= Same domain, higher number.
? Which switch still knows its VLANs?
- ACC1 :: It went from 58 to 212.
- ACC2 :: It went from 58 to 212.
- CORE :: Its VLANs were deleted first.
+ ACC3
= Transparent switches do not adopt anything.
? Why did the SVIs go down?
- They were switched off by hand :: The log shows no such command.
+ Their VLANs no longer exist
- Their IP addresses were deleted :: VTP does not change addresses.
- The routing protocol stopped them :: It only reacts to their state.
= The first condition for an active SVI is missing.
? Is unplugging the foreign switch sufficient?
- Yes, the old list returns by itself :: No switch remembers it.
- Yes, but only after 300 seconds :: This is the lifetime of MAC addresses.
- Yes, after a restart of the PCs :: The fault is in the switches.
+ No, the wrong list stays stored
= The damage remains after the cause has been removed.
? Which prevention is most effective?
+ VTP transparent or off everywhere
- A longer domain name for all of them :: The accident happened in the same domain.
- More switches in the client mode :: These adopt everything.
- A weekly restart of the switch CORE :: It changes no revision.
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
- The ports of the guests :: These in particular.
- Any of the ports at all :: Then there would be no isolation.
+ The port to the gateway
- The ports of the printers :: Depends on who should reach them; the gateway is indispensable.
= Two protected ports cannot talk to each other.
? Room 12 (switch A) reaches room 60 (switch B) although all room ports are protected. Why?
- Protected ports are only for IPv6 :: They work on layer 2.
+ It only works within one switch
- The DHCP server connects the two :: It only hands out addresses.
- The rooms are in different VLANs :: They are in the same one.
= Between the switches the frames arrive at a normal port.
? Which additional rule belongs on the router?
- No Internet access for the guests :: This is what they came for.
- Permit everything from the guests :: Then the isolation has a detour.
- Permit nothing but ARP requests :: Then nothing would work.
+ Nothing from guests to guests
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
- Isolated :: Then only promiscuous ports would reach it.
- Community :: Only one group would reach it.
- Protected :: This belongs to another function.
= Everyone must be able to reach it.
? Two servers of the same customer must talk to each other but not to other customers. Role?
- Isolated, each one for itself :: Then they could not see each other.
- Promiscuous, both of them :: Then all customers would reach them.
+ A common community VLAN
- One primary VLAN for each :: Then they would be separate networks.
= Communities are closed groups.
? What is the advantage of private VLANs over protected ports?
- They work without any configuration :: They need even more of it.
- They encrypt the traffic of the ports :: VLANs never encrypt.
- They run on every cheap switch :: Many do not support them.
+ They span several switches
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
+ A port that negotiates trunks
- A password for the switch :: The attack does not log in.
- An IP address used twice :: Addresses play no role here.
- The MAC address of the router :: It is not needed.
= Fixed access mode takes the basis away.
? Double tagging works only if …
- Spanning Tree is switched off on both of them :: It has nothing to do with tags.
+ the attacker is in the native VLAN
- both switches come from the same manufacturer :: The tag is a standard.
- the attacker knows the router’s password :: The router is not involved.
= The first switch removes the outer tag only then.
? Why is double tagging a one-way attack?
- The second switch deletes the frame :: It delivers it into the target VLAN.
- The frame becomes too large for it :: Eight bytes do no harm to a small frame.
- VLANs do not support any TCP :: TCP does not notice them.
+ Replies stay in the target VLAN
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
- The prohibition wins, as it is stricter :: Strictness does not count, the order does.
- The two of them cancel each other out :: The first match ends the search.
+ The prohibition never takes effect
- The router reports an error in the list :: It reads line by line and is satisfied.
= The first match counts.
? What should happen with unused switch ports?
+ Off, and into an unused VLAN
- They may simply stay in VLAN 1 :: Anyone could plug in there.
- They are configured as trunks :: This would open all VLANs.
- They go into the management VLAN :: This is the most sensitive one.
= Two safeguards, one of which survives accidental activation.
? You block SERVERS → STAFF without state tracking. Which side effect arises?
- The staff no longer have any Internet :: This traffic does not come from SERVERS.
- There is no side effect at all :: Think of the way back.
- The servers lose their IP addresses :: Rules do not change addresses.
+ Replies to staff are blocked, too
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
- Switch the port to access mode :: Then only one VLAN would pass.
- Native VLAN to the number 1 :: Every unset port belongs there.
= Trunk remains, but with clear limits.
? What is wrong with line 4?
- A mask of /24 is not permitted here :: Any mask is permitted.
+ Management is in VLAN 1
- A switch must not have an address :: For management it needs one.
- 10.0.1.11 is a public address :: 10.x is private.
= Every unconfigured port belongs there as well, and line 2 makes this particularly dangerous.
? How must line 6 look?
- Delete both of the rules without a replacement :: Then the gateway decides nothing at all.
- Only “permit ip any any” should remain :: This is exactly the gap.
+ First deny 10.0.0.0/8, then permit
- Reverse the wildcard mask in the second rule :: It is correct; the order is wrong.
= Specific before general. The exceptions for DNS and DHCP come above it.
? With what do you verify the correction?
+ With connections that must fail
- With a ping to the Internet alone :: It worked before, too.
- By counting the lines of the rules :: The number proves nothing.
- With a restart of all the devices :: It tests only the saving.
= From the guest network, try internal addresses. Test what should not work.

%% vlan-build | VLAN Build | From the plan to a tested office.
== build-in-steps | Build in steps, check every step | 41
@goals
- Put the steps of a VLAN build into the right order
- Name the check that proves each step
- Work without cutting yourself off
@terms
- Checkpoint: a test that must pass before the next step begins
- Acceptance test: the tests at the end, with the people who use the network
@theory
### Five steps, each on top of the last
| # | Step | Check before you go on |
|---|---|---|
| 1 | Create the VLANs on **every** switch on the way | `show vlan brief`: number and name everywhere |
| 2 | Trunks: mode, native VLAN, allowed list, both ends | `show interfaces trunk` on both sides, side by side |
| 3 | Access ports | Ping **within** a VLAN, across the trunk |
| 4 | Gateways and DHCP | New lease, ping to the own gateway |
| 5 | Rules between the VLANs | One permitted and one **prohibited** connection |

If step 4 fails and step 3 was proved, the fault can only be in step 4. Whoever configures all five first and then tests has five places to search at once.
### The configuration of one switch
```
vlan 10
 name STAFF
vlan 20
 name PHONES
vlan 999
 name UNUSED-NATIVE
interface g0/1
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,99
interface range fa0/1-20
 switchport mode access
 switchport access vlan 10
 switchport voice vlan 20
 spanning-tree portfast
interface range fa0/21-24
 switchport mode access
 switchport access vlan 998
 shutdown
```

Read it as three groups: the list, the uplink, the sockets. The commands are Cisco syntax. Other manufacturers write them differently, often from the point of view of the VLAN: “VLAN 10: port 1 untagged, port 24 tagged”. The meaning is the same: **untagged** corresponds to access, **tagged** to a VLAN on a trunk.
### Do not saw off the branch
You usually work over the network that you are changing. Three habits save a trip:

1. **Far end first.** Change the distant switch first and the near one last. If the link breaks, you still sit at the near one.
2. **Management VLAN into the allowed list** before you make the trunk.
3. **Safety net**: `reload in 10` before, `reload cancel` after. Without your confirmation, the switch goes back to the stored state.

Save only when the check has passed. An unsaved mistake is repaired by a restart, a saved one is not.
@example The order makes the difference
Two technicians each set up one floor. The first enters everything in an hour, plugs in the PCs, and nothing works. They search for two hours: a missing VLAN on the middle switch, a gateway with the wrong number, a rule in the wrong order, all at the same time. The second needs 80 minutes with five checks. The missing VLAN is noticed after eight minutes, in step 1, and costs one line.
@check
? Two PCs in VLAN 10 on different switches reach each other, but not their gateway. Which steps are proved?
- None of them, because the gateway is missing :: The ping across the trunk proves a lot.
- Only step 1 :: Without trunk and access ports there would be no ping.
+ 1 to 3, the fault is in step 4
- All five of them :: Gateway and rules have not been tested.
= VLAN, trunk and access port work for VLAN 10. Next you check the gateway and the trunk to it.
? You are changing a trunk over the network. Which end do you change first?
+ The far one
- The near one :: Then you no longer reach the other.
- The one with more ports :: The number plays no role.
- Both at the same moment :: Nobody can type that exactly.
= As long as the near end is unchanged, you can still react there.
? Why does step 5 include a connection that must fail?
- To see how long a timeout lasts :: The duration is a side effect.
- Because a ping never succeeds between VLANs :: It does, if the router permits it.
- To fill the log with an entry for the auditor :: This is not its purpose.
+ Only this proves the prohibition
= Without rules, everything that is permitted works just as well.

@lab cli-vlan-office

== vlan-on-linux | VLANs on a server, and the handover | 12
@goals
- Connect a server to several VLANs over one cable
- Explain which side removes the tag in this case
- Hand over a build so that others can operate it
@terms
- VLAN interface: a logical interface of a host that sends and receives with one tag
- Parent interface: the physical adapter below it
@theory
### A host that knows tags
Until now, the PC knew nothing about VLANs. A server with virtual machines, a firewall or an access point often needs **several** VLANs on one cable. Then the switch port is a trunk, and the host itself puts on the tags and removes them.

On Linux, one line creates a logical interface for VLAN 10 on the adapter eth0:

```
ip link add link eth0 name eth0.10 type vlan id 10
ip addr add 10.1.10.5/24 dev eth0.10
ip link set eth0.10 up
ip -d link show eth0.10
```

The last command must show `vlan protocol 802.1Q id 10`. It is the same idea as the sub-interface of a router: the name `eth0.10` is free, what counts is `id 10`. These settings are gone after a restart; for permanent ones, each distribution has its own configuration file.
### If only one side knows
| Switch port | Host | Result |
|---|---|---|
| access VLAN 10 | `eth0` without tag | works |
| trunk with 10 | `eth0.10` | works |
| access VLAN 10 | `eth0.10` | silence: the switch expects no tag |
| trunk with 10 | `eth0` without tag | the frames end up in the **native** VLAN |

The last two lines are the classic of every new server installation: the link is up, the address is right, and no ping gets through. The question to the network team is short: “Is my port tagged or untagged, and with which number?”
### The handover
A build is finished when somebody else can operate it. One page is enough:

- the VLAN sheet with number, name, subnet, gateway
- a port list: switch, port, VLAN, socket number
- for each trunk: both ends, native VLAN, allowed list
- the matrix with the date of the last test
- saved configurations of all devices

Test the page as well: give it to a colleague and ask which VLAN socket 2.14 is in. If they need you for the answer, something is missing.
@example The silent server
A new server for virtual machines stays silent. The system administrator has checked address, mask and cable three times. The network team says: “Your port is a trunk with VLANs 10, 20 and 30, as ordered.” The server sends without a tag, so its frames land in native VLAN 999, where nobody lives. After an interface `eth0.10` was created, the first ping is answered. Both sides had worked correctly; only the sentence about the tags was missing in the order.
@check
? The switch port is a trunk with VLAN 10, native VLAN 999. The server sends without a tag. Where do its frames land?
- In VLAN 10, since it is allowed there :: Allowed is not the same as assigned.
+ In VLAN 999
- In VLAN 1, as always without a tag :: Here, 999 is set as native.
- Nowhere, the port switches itself off :: It stays up; that is what makes it confusing.
= Untagged frames belong to the native VLAN of the receiving port.
? What decides the VLAN in “ip link add link eth0 name lan5 type vlan id 30”?
- The name lan5 :: It could also be called coffee.
- The adapter eth0 :: It carries several VLANs.
- The order of the commands :: It plays no role.
+ The id 30
= The name is only a label.
? Which is the best test of a handover page?
+ A colleague finds a socket with it
- It has at least twenty pages :: Nobody reads them in an emergency.
- The author knows it by heart :: The author will be on holiday.
- It contains all the passwords :: These belong in a password manager.
= Documentation is for others.

== challenge | Challenge: one office, from plan to test | 30
@lab office-build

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
- The cable of the trunk is broken :: Then all of them would be dead.
- The native VLAN differs at the ends :: VLAN 30 is normally tagged.
- The PC in VLAN 30 has a virus :: The whole VLAN is affected.
+ It is not allowed or not created
= A defective link would affect all of them.
? Where must a VLAN exist so that it passes a transit switch?
- Only on the two switches at the ends :: The middle one discards what it does not know.
+ On the transit switch as well
- Only on the router behind them :: The frame never gets there.
- Nowhere, as trunks forward everything :: They forward known and allowed VLANs.
= Unknown VLANs are not forwarded.
? Only the management of the switches in VLAN 1 is disturbed. What do you check?
+ The native VLAN at both ends
- The DHCP pool for the guests :: Switches have fixed addresses.
- The TTL of the ping packets :: There is no router in between.
- The category of the cable :: The other VLANs use it without trouble.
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
- It changes the VLAN on its way :: Only a router or a fault does that.
- It is routed to all networks :: ARP stays in its VLAN.
+ Every switch learns the sender
- It contains the place of the fault :: It contains only addresses.
= The trail ends where the frame was lost.
? A’s MAC address appears on SW2 in VLAN 1 instead of VLAN 30. What does this suggest?
- A has a virus and changes its VLAN :: A PC does not choose its VLAN.
- The MAC table of SW2 is full :: Then the entry would be missing.
- There are too many hosts in VLAN 30 :: The number has no such effect.
+ The frame arrived untagged
= Untagged frames end in the native VLAN. Check the access port and the native VLAN at both ends.
? What do you test after correcting an allowed list?
+ All the VLANs of this trunk
- Only the VLAN just repaired :: A forgotten `add` removes the others.
- Nothing, if no error appears :: The switch does not report a wrong list.
- Only access to the Internet :: It uses only one of the VLANs.
= A forgotten add can have removed others.

== six-faults | Six faults and how they look | 13
@goals
- Recognise six typical VLAN faults by their output
- Choose the command that separates two suspicions
- Explain why the link is “up” in all six cases
@terms
- Symptom: what the user notices
- Evidence: the line of an output that proves the cause
@theory
### Six faults in one table
In all six cases the light is on and `show interfaces status` says *connected*. Layer 1 is fine.

| # | Fault | Who notices it? | Evidence |
|---|---|---|---|
| 1 | Access port in the wrong VLAN | one device | `show vlan brief`: port listed under another number |
| 2 | VLAN not created | everybody in this VLAN behind this switch | number missing from `show vlan brief` |
| 3 | VLAN not allowed on the trunk | the same people | number missing from *Vlans allowed on trunk* |
| 4 | Native VLAN different | devices in the two native VLANs | message `Native VLAN mismatch`, column *Native vlan* |
| 5 | One end trunk, other end access | nearly all VLANs | port missing from `show interfaces trunk` on one side |
| 6 | SVI down | everybody who wants to leave the VLAN | `show ip interface brief`: Vlan30 down |

Faults 2 and 3 look exactly alike from outside. Only the evidence separates them.
### Created, allowed, active
`show interfaces trunk` separates 2 from 3 on a single screen. The output on the middle switch:

```
Port     Vlans allowed on trunk
Gi0/1    10,20,30
Gi0/2    10,20

Port     Vlans allowed and active in management domain
Gi0/1    10,20
Gi0/2    10,20
```

Read line by line. On Gi0/1, VLAN 30 is allowed, but not *active*: it does not exist on this switch (fault 2). On Gi0/2 it is not even allowed (fault 3). Here both faults are present. Whoever repairs only one sees no improvement and then, often, undoes the right change. So: **after every repair, read the evidence again and not only the ping.**

::tagjourney fault=database | Compare “not created” with “not allowed”: the journey ends on the same switch. Then see how far the frame gets in the other two cases.
### Which command first?
Ask the question that halves the remaining faults:

1. **One device or a whole VLAN?** One: fault 1, `show vlan brief`.
2. **Does it work within the VLAN?** Then the trunks are fine, and it is the gateway: fault 6.
3. **One VLAN or nearly all?** Nearly all: fault 5, mode at both ends.
4. **One VLAN**: on every switch on the way `show interfaces trunk`, compare *allowed* and *active*: faults 2 and 3.
5. **Strange neighbours** in the ARP table or a message about the native VLAN: fault 4.

Four questions, without changing anything.
@example The right repair, undone
VLAN 30 does not reach the third floor. A technician adds 30 to the allowed list on the middle switch, pings, nothing. “So it was not that”, and the list is changed back. Then they create the VLAN, ping, again nothing, and delete it. Two right repairs, two undone. A colleague reads `show interfaces trunk` once: *allowed* without 30, *active* without 30. Two lines, entered one after the other, and the floor is online.
@check
? VLAN 30 stands in “allowed on trunk”, but not in “allowed and active”. What is missing?
- The word add in the last command :: The list already contains 30.
- The right native VLAN on both ends :: It does not appear in this comparison.
+ The VLAN itself on this switch
- An address for the switch in VLAN 30 :: A switch passes frames on without one.
= It is allowed to travel, but the switch does not know it: `vlan 30`.
? All PCs in VLAN 30 reach each other, even across three switches, but no other network. Where do you look?
+ At the gateway
- At the allowed lists of the trunks :: They let VLAN 30 through, otherwise there would be no ping.
- At the access ports of the PCs :: They are in the right VLAN.
- At the cables between the switches :: The pings run over them.
= SVI or sub-interface: down, missing or with another VLAN number.
? After one repair the ping still fails. What is the best next step?
- Undo the repair at once, it was wrong :: It may have been one of two necessary ones.
- Restart all the switches on the way :: This also destroys the evidence.
- Permit all VLANs on all the trunks :: It hides the cause and opens the network.
+ Read the evidence again
= Has the line that you wanted to change really changed? Then the repair was right, and there is a second fault.

== challenge | Challenge: five VLANs, four switches, six faults | 28
@lab vlan-six

%% exam | VLANs and Trunking: final assessment
? What is a VLAN?
- An encrypted connection :: VLANs separate, they do not encrypt.
- A special type of cable :: The cable stays the same.
+ A configured broadcast domain
- A protocol for finding routes :: This is done by OSPF, for example.
= Ports are assigned to it regardless of the switch.
? Two hosts in different VLANs on the same switch want to communicate. What is needed?
+ A router or layer 3 switch
- A trunk between the two ports :: It carries VLANs, it does not connect them.
- The same subnet on both hosts :: ARP would still not cross the boundary.
- Nothing, it works by itself :: Layer 2 ends at the VLAN.
= Layer 2 ends at the VLAN boundary.
?input The bytes 81 00 00 C8 stand after the source MAC address. Which VLAN?
+ 200
= 0x0C8 = 200.
? How large is a full 802.1Q frame?
- 1518 bytes :: This is a frame without a tag.
- 1500 bytes :: This is the IP packet in it.
- 9000 bytes :: This is a jumbo frame.
+ 1522 bytes
= Four bytes more than an untagged one.
? An untagged frame arrives on a trunk. What happens?
- It is discarded in every case :: Only if it has been set that way.
- It is sent to all the VLANs :: This would end the separation.
- It gets the tag 4095 :: This number is reserved.
+ It joins the native VLAN
= Default is VLAN 1.
? Which command adds VLAN 40 without removing others?
- switchport trunk allowed vlan 40 :: It replaces the list.
+ switchport trunk allowed vlan add 40
- switchport access vlan 40 :: It is for access ports.
- switchport trunk native vlan 40 :: It changes the untagged VLAN.
= Without add, the list is replaced.
? Router on a stick: which part assigns the VLAN to the sub-interface?
+ encapsulation dot1q
- ip address :: It gives the gateway address.
- no shutdown :: It switches the interface on.
- description :: It is a comment.
= The number in the name is only a convention.
? An SVI is down although it is not switched off. Why?
- It has a private IP address :: This is the normal case.
- The switch has too many VLANs :: This would show in other ways.
+ No active port carries the VLAN
- The ARP table of the switch is empty :: It fills up afterwards.
= Or the VLAN does not exist.
? Why is a used switch dangerous with VTP?
- Its old MAC addresses confuse the others :: They expire after minutes.
- It is slower than the new switches :: This would only be annoying.
- It switches off Spanning Tree everywhere :: VTP distributes only the VLAN list.
+ It can overwrite all the VLANs
= A higher revision number wins. That is why VTP is set to transparent or off.
? Protected ports isolate …
+ ports of one switch from each other
- entire buildings from one another :: They do not act across switches.
- a VLAN from the whole of the Internet :: A rule at the gateway does this.
- the gateway from everyone else :: Its port must stay normal.
= They do not act across switches.
? Private VLAN: which role does the gateway have?
- Isolated :: It may only talk to promiscuous ports.
- Community :: It is a closed group.
- Native :: This word belongs to trunks.
+ Promiscuous
= All ports must be able to reach it.
? Which measure prevents double tagging?
- A longer list of allowed VLANs :: It makes the attack easier.
+ A native VLAN nobody uses
- Faster trunks between the switches :: The speed does not matter.
- The VTP mode server on both :: It has nothing to do with tags.
= The attack requires both to be the same.
? Only VLAN 30 fails across a trunk. What do you check first?
- The cable of the trunk :: The other VLANs prove that it works.
- The power supply :: The switch is running.
+ The lists at both ends
- The Internet line :: It comes only after the gateway.
= Other VLANs prove that the link works.
? Phone and PC on one port with access VLAN 10 and voice VLAN 20. Which frames carry a tag?
+ Those of the phone
- Those of the PC :: They belong to the access VLAN.
- Those of both devices :: Only one of the two knows its VLAN.
- Those of neither device :: One of them sets a tag.
= The PC’s frames stay untagged.
? Rule list: 10 permit any any, 20 deny guests → servers. Result?
- The guests are blocked :: Line 20 is never read.
- All users are blocked :: Line 10 permits everything.
- The order does not matter :: It decides.
+ Guests reach the servers
= The first match decides.

? Two new Cisco switches, both ports on dynamic auto, are connected. What kind of link do you get?
- A trunk with all the VLANs :: For this, one side would have to ask.
+ An access link
- No link, both ports stay dark :: Layer 1 works as always.
- A trunk on one side only :: Both wait, so both stay the same.
= Both wait for the other to begin. Only VLAN 1 gets across.
? VLAN 40 is listed under “allowed on trunk”, but not under “allowed and active”. Which command helps?
- switchport trunk allowed vlan add 40 :: It is already allowed.
- switchport trunk native vlan 40 :: This would send it untagged.
- spanning-tree portfast trunk :: It changes only the start of the port.
+ vlan 40
= The VLAN has not been created on this switch.
? A server sends untagged, its switch port is a trunk with native VLAN 999. What do you change so that it reaches VLAN 10?
+ A VLAN interface 10 on the server
- The IP address of the server to 10.0.0.10 :: The address does not set a tag.
- The name of the VLAN from 999 to 10 :: Names have no effect.
- The cable to one of a higher category :: The link is up.
= Or you turn the port into an access port in VLAN 10. Both sides must agree.

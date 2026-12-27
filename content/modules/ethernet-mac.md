%% ethernet-evolution | From Shared Cable to Switched Fabric | How Ethernet changed almost everything except its frame.
== shared-to-switched | From shared cable to switched fabric | 12
@goals
- Explain which constraints of shared Ethernet still shape today’s frame
- Show why collisions and CSMA/CD disappeared from wired LANs
- Distinguish half duplex from full duplex by its consequences
@terms
- Slot time: the time in which a station on shared Ethernet must notice a collision, 512 bit times
- Half duplex: sending and receiving alternate on one medium
- Full duplex: sending and receiving happen at the same time on separate channels
- Collision domain: the area in which two simultaneous transmissions destroy each other
@theory
### One cable for everybody
The first Ethernet of the 1970s was a thick coaxial cable. Every station heard everything, and only one could send at a time. If two started together, the signals collided, both stopped and tried again after a random pause. This procedure is called **CSMA/CD**.

It only works if a sender notices the collision *while it is still sending*. On the longest permitted network a signal needs up to 512 bit times for the way there and back. A frame must therefore last at least that long: 512 bits are 64 bytes. That is the origin of the **minimum frame size of 64 bytes**, which still applies today, although nobody needs it for collisions any more.
### Two inventions that ended the queue
**Twisted pair** gave every device its own cable to a central point. At first a hub stood there, electrically still one shared cable. Then the **switch** replaced it: each port became a collision domain of its own, containing two stations.

With separate wire pairs for each direction, both stations can send simultaneously. That is **full duplex**. There is nothing left to collide with, so CSMA/CD is switched off. Two consequences:

- A 1 Gbit/s link carries 1 Gbit/s in *each* direction.
- Cable length is limited by signal quality, no longer by collision timing.
### What remained
The frame layout, the 48-bit addresses and the 64-byte minimum survived every change of medium from coax to 800 Gbit/s fibre. This is why a frame from an old machine controller at 10 Mbit/s can cross a modern data centre unchanged.
@example The machine from 1998
A milling machine has a 10 Mbit/s half-duplex port. Connected to a modern switch it works, but the port counters show collisions. The technician is alarmed at first. On this port they are normal: it runs half duplex and CSMA/CD is really in use. On any full-duplex port the same counter would be proof of a fault.
@check
? Why must an Ethernet frame have at least 64 bytes?
+ On shared cable a sender had to be still sending when news of a collision came back
- Because addresses need 64 bytes :: Both addresses together need only 12 bytes.
- Because switches cannot store smaller frames
- To leave space for a VLAN tag
= The minimum equals the slot time of 512 bits. It remained for compatibility.
? A port runs in full duplex. What does a rising collision counter mean?
+ Something is wrong, because collisions cannot occur there
- Normal operation at high load :: High load causes queues and drops, not collisions.
- The cable is too short
- Too many VLANs
= In full duplex both directions have their own channel. Collisions point to a duplex mismatch or defect.
?sort Assign each statement.
+ Shared Ethernet with hubs: All stations form one collision domain; Only half duplex is possible
+ Switched full duplex: Each link is on its own; CSMA/CD is inactive
= The switch separates the ports, separate wire pairs separate the directions.

== standard-names | Reading IEEE 802.3 names | 11
@goals
- Decode names such as 1000BASE-T, 10GBASE-SR and 25GBASE-CR
- Choose a standard for a given distance and medium
- Recognise pairs of ports that can never link up
@terms
- BASE: baseband, the signal uses the whole medium
- MMF: multi-mode fibre, for short distances
- SMF: single-mode fibre, for long distances
- DAC: direct attach copper, a cable with permanently fitted modules
@theory
### Three parts of a name
Every name follows the same pattern: **speed**, **BASE**, **medium and range**.

| Part | Example | Meaning |
|---|---|---|
| Number | 1000, 10G, 25G | Mbit/s, or with G Gbit/s |
| BASE | BASE | baseband transmission |
| Suffix | -T, -SR, -LR | medium |

Suffixes you meet most often:

| Suffix | Medium | Typical reach |
|---|---|---|
| T | twisted pair | 100 m |
| SX, SR | multi-mode fibre, 850 nm | up to 300–550 m, depending on fibre and speed |
| LX, LR | single-mode fibre, 1310 nm | 5–10 km |
| ER | single-mode fibre, 1550 nm | 40 km |
| CR | copper twinax (DAC) | 3–7 m |

A digit at the end counts **lanes**: 100GBASE-SR4 uses four lanes in each direction.
### What must match
Two ports link up only if **speed, wavelength and fibre type** agree. A 10GBASE-SR module (850 nm, multi-mode) and a 10GBASE-LR module (1310 nm, single-mode) both fit into the same slot and both have the same plug. They never understand each other.

Copper is more forgiving: with 1000BASE-T and 10GBASE-T the ports negotiate and choose the best common speed.
### Choosing a standard
Ask in this order: How far? Which medium is already there? Which speed is needed now and in five years? Inside a rack a DAC cable is cheapest; within a building multi-mode; between buildings single-mode. New installations often use single-mode throughout, since the fibre outlives several generations of modules.
@example Fibre laid, light off
Two buildings are connected by 400 m of single-mode fibre. A technician plugs in the SR modules left over from the server room. No link. Both modules are fine, but multi-mode optics couple only a fraction of their light into the thin core of a single-mode fibre, and SR would not be specified for it anyway. Two LR modules solve the problem.
@check
? Which medium does 10GBASE-LR use?
+ Single-mode fibre
- Multi-mode fibre :: That would be SR.
- Twisted pair
- Twinax copper
= LR stands for long range: 1310 nm over single-mode, about 10 km.
? Which combination will never establish a link?
+ 10GBASE-SR on one side, 10GBASE-LR on the other
- 1000BASE-T and 10GBASE-T :: Twisted-pair ports negotiate a common speed.
- Two 25GBASE-CR ports over a DAC cable
- Two 1000BASE-LX modules over single-mode fibre
= Different wavelengths and fibre types cannot be combined.
?match Match each task to the suitable standard.
+ 2 m between server and switch in one rack -> 25GBASE-CR
+ 80 m of Cat 6A to an office -> 10GBASE-T
+ 250 m of OM4 multi-mode in a building -> 10GBASE-SR
+ 7 km of single-mode to a branch -> 10GBASE-LR
= Distance first, then medium.

== challenge | Challenge: take over a rack | 9
@text
You take over a rack without documentation. The labels on the modules and cables are all you have:

- Port 1: 1000BASE-T, Cat 5e, 90 m to an office
- Port 2: 10GBASE-SR, OM3 fibre, 120 m, far end 10GBASE-LR
- Port 3: 25GBASE-CR cable, 3 m
- Port 4: 10BASE-T half duplex, old labelling machine
@quiz
? Which port can never have a link?
+ Port 2
- Port 1 :: 90 m on Cat 5e is within the specification.
- Port 3
- Port 4
= SR and LR use different wavelengths and fibre types.
? On which port are collisions normal?
+ Port 4
- Port 1
- Port 3
- On all four
= Only half duplex uses CSMA/CD.
?input How many bytes does the smallest valid frame on port 3 have, although collisions are impossible there?
+ 64
= The minimum size was kept through all generations.
? What does the “CR” of port 3 tell you?
+ Short copper cable with fitted connectors
- Fibre for long distances
- A cable with colour rings
- Encryption on the line
= CR is twinax copper, usually as a direct attach cable of a few metres.

%% frame-anatomy | Frame Anatomy in Depth | Ethernet II, 802.3 with LLC, and every byte on the wire.
== frame-formats | Ethernet II and 802.3 framing | 13
@goals
- Tell both frame formats apart by the type/length field
- Name every field of a frame with its size
- Classify undersized and oversized frames
@terms
- EtherType: number that names the content, for example 0x0800 for IPv4
- LLC: Logical Link Control, an additional header of the 802.3 length format
- FCS: Frame Check Sequence, a CRC-32 checksum of four bytes
- Runt: a frame shorter than 64 bytes
- Giant: a frame longer than permitted
@theory
### The fields
::header name=ethernet | Click through the fields. Preamble and start delimiter are not counted in the frame size.

Destination and source address have 6 bytes each, the type field 2, payload 46 to 1500, FCS 4. Together that is **64 to 1518 bytes**, with a VLAN tag up to 1522.
### Type or length?
Two formats share the same 2-byte field after the addresses:

| Value | Meaning | Format |
|---|---|---|
| 1536 (0x0600) or more | type of the content | Ethernet II |
| 1500 or less | length of the content | 802.3 with LLC |

Practically all IP traffic uses Ethernet II. You still find the length format in switch protocols such as Spanning Tree and CDP. Important types: `0x0800` IPv4, `0x0806` ARP, `0x86DD` IPv6, `0x8100` VLAN tag.
### Padding, runts and giants
If the payload is shorter than 46 bytes, the sender adds zeros as **padding**. An ARP message has only 28 bytes and therefore always carries 18 bytes of padding. The receiver recognises the true length from the inner protocol.

- **Runt**: below 64 bytes. Usually the remains of a collision or a defective adapter.
- **Giant**: above the maximum. Often harmless: the sender uses jumbo frames or an additional tag, and this port does not expect it.
- **FCS error**: right size, damaged content.

The receiver discards all three silently. Ethernet reports nothing to the sender and repeats nothing.
@example Eighteen strange zeros
A trainee examines an ARP reply in an analyser and finds 18 zero bytes at the end. Malware hiding data? No, padding. The suspicion was not foolish, though: some old drivers filled the padding with remains of their memory instead of zeros, and thus sent fragments of other data into the network.
@check
? The field after the source address contains 0x0800. What does this mean?
+ Ethernet II frame with IPv4 content
- 802.3 frame with 800 bytes of data :: Values from 0x0600 upwards are types, never lengths.
- VLAN tag
- ARP message
= 0x0800 is 2048 in decimal and thus above 1536: a type.
?input How many bytes of padding does an ARP message of 28 bytes need in an untagged frame?
+ 18
= 46 − 28 = 18.
? A switch port counts giants since a new storage system was connected. What do you check first?
+ Whether the storage uses jumbo frames and the port is not configured for them
- Whether the cable is broken :: A broken cable causes FCS errors, not oversized frames.
- The IP address of the storage
- The colour of the cable
= Oversized frames with a sound checksum are nearly always a matter of configuration.
@practice Look into real frames | capture id=lan
Click on packets and look at the Ethernet layer.
? Which type value does the first packet carry?
+ 0x0806
- 0x0800 :: That is IPv4, as in the third packet.
- 0x86DD
- 0x8100
= ARP has its own EtherType.
? To which address is packet 1 sent at layer 2?
+ FF:FF:FF:FF:FF:FF
- 192.168.1.20
- 00:00:00:00:00:00 :: That is the unknown target address inside the ARP message, not the frame’s destination.
- The MAC of the gateway
= An ARP request is a broadcast.

== wire-efficiency | Overhead and frame rate | 12
@goals
- Name the 20 bytes per frame that no capture shows
- Calculate the maximum frame rate of a link
- Explain why small packets are the hard test for a device
@terms
- Preamble: 7 bytes with an alternating pattern for synchronisation, plus 1 byte start delimiter
- Inter-frame gap: a pause of 12 byte times between two frames
- Line rate: the highest possible frame rate of a link
- pps: packets per second
@theory
### Invisible bytes
On the wire each frame costs more than its size:

- 8 bytes of preamble and start delimiter in front
- 12 bytes of pause after it

These **20 bytes** appear in no capture, because the network adapter removes them. For every calculation of rates you must add them.
### Efficiency
How much of a link is payload? With full frames: 1500 bytes of payload out of 1538 bytes on the wire, i.e. **97.5 %**. With the smallest frames: 46 out of 84, i.e. 55 %. After subtracting IP and TCP headers (40 bytes), 1460 bytes remain for the application: 94.9 %.

This is why a perfect gigabit link delivers about 949 Mbit/s to an application. Anyone measuring 940 has no problem to look for.
### Maximum frame rate
Divide the speed by the bits per frame including overhead:

```
1 Gbit/s, 64-byte frames:   1,000,000,000 / (84 × 8)   = 1,488,095 frames/s
1 Gbit/s, 1518-byte frames: 1,000,000,000 / (1538 × 8) =    81,274 frames/s
```

A router looks at every header once, no matter how long the packet is. Small packets thus mean eighteen times as many decisions for the same bandwidth. Data sheets that promise “10 Gbit/s” usually mean large packets. For voice, games and attacks with tiny packets the **pps** figure counts.
@example The firewall that was fast enough
A company buys a firewall “with 5 Gbit/s”. With backups it achieves that. When the call centre opens with 400 simultaneous calls, conversations begin to stutter at 70 Mbit/s of traffic. Voice packets are about 200 bytes long and there are 40,000 per second in total, more than the small processor can handle together with inspection. The data sheet had named the pps limit, in the footnote.
@check
?input How many bytes does a 64-byte frame occupy on the wire, with preamble and gap?
+ 84
= 64 + 8 + 12.
? A file transfer over a gigabit link reaches 940 Mbit/s. How do you judge this?
+ Excellent, that is practically the possible maximum
- 60 Mbit/s are lost through a defect :: They are headers, preambles and gaps.
- The cable must be replaced
- The switch works in half duplex
= About 5 % of a full-size stream is overhead.
? Why do small packets strain a router more than large ones at the same data rate?
+ Every packet needs a forwarding decision, and there are many more of them
- Small packets have longer addresses
- Small packets are encrypted
- Large packets are not checked at all
= Work arises per packet, not per byte.

== challenge | Challenge: six suspicious frames | 10
@text
An analyser shows six frames. Sizes are given including FCS, untagged unless stated:

| No. | Size | Type/length | FCS |
|---|---|---|---|
| 1 | 64 | 0x0806 | good |
| 2 | 52 | 0x0800 | bad |
| 3 | 1518 | 0x0800 | good |
| 4 | 9018 | 0x0800 | good |
| 5 | 1522 | 0x8100 | good |
| 6 | 119 | 0x0069 | good |
@quiz
? Which frame is a runt?
+ 2
- 1 :: 64 bytes is the smallest valid size.
- 6
- 3
= Below 64 bytes and with a wrong checksum: the remains of a collision or of a defective sender.
? Frame 4 has a good checksum. What is it?
+ A jumbo frame
- A damaged frame
- A frame with a double preamble
- An ARP broadcast
= 9000 bytes of payload plus 18 bytes of frame.
? Why is frame 5 allowed to have 1522 bytes?
+ It carries a VLAN tag of four bytes
- It is a giant and always wrong
- The FCS is longer there
- It contains IPv6
= 0x8100 announces the 802.1Q tag; the maximum rises by four bytes.
? What does 0x0069 in frame 6 mean?
+ A length of 105 bytes: an 802.3 frame with LLC
- An unknown EtherType :: Only values from 0x0600 are types.
- VLAN 69
- An IPv6 packet
= Values up to 1500 are lengths. Spanning Tree messages look like this.

%% mac-addresses | MAC Address Structure | The meaning of each bit in 48.
== oui-and-bits | Vendor part and special bits | 12
@goals
- Look up a vendor from the first half of an address
- Read the I/G and U/L bits from the first byte
- Distinguish unicast, multicast and locally administered addresses
@terms
- OUI: Organizationally Unique Identifier, the first 24 bits, assigned by the IEEE
- MA-L, MA-M, MA-S: blocks with 16 million, 1 million and 4096 addresses
- I/G bit: lowest bit of the first byte, 0 for individual, 1 for group
- U/L bit: second-lowest bit of the first byte, 0 for universal, 1 for local
@theory
### Two halves
`00:1A:2B:3C:4D:5E` consists of the **OUI** `00:1A:2B`, which the IEEE assigns to a manufacturer, and the rest, which the manufacturer numbers itself. Large manufacturers own hundreds of OUIs. Small ones buy smaller blocks: with MA-M 28 bits identify the owner, with MA-S 36. A lookup by the first six digits alone can therefore name the wrong company.

The vendor is a hint, no proof. Any operating system allows another address to be set.
### Two bits with special meaning
The first byte hides two switches at its right end:

| Bit | 0 | 1 |
|---|---|---|
| lowest (I/G) | one receiver | group (multicast, broadcast) |
| second (U/L) | assigned by the manufacturer | set locally |

A quick method: look at the **second hexadecimal digit**.

- odd (1, 3, 5 … F): group address
- 2, 6, A, E: locally administered individual address
- 0, 4, 8, C: manufacturer’s address

`33:33:00:00:00:01` is a group (3 is odd). `02:00:5E:00:01:01` is local. `FF:FF:FF:FF:FF:FF` is the group “everyone”.
### Rules to derive
A **source address is never a group address**: a frame has exactly one sender. If an analyser shows an odd second digit in the source field, something is broken or forged. And a switch never learns group addresses, precisely because they never appear as a source.
@example The unknown device
The monitoring reports a new device `B8:27:EB:…` on a port of the warehouse. A look at the OUI: Raspberry Pi. The administrator now knows to look for a palm-sized board and not for a PC, and finds it behind a shelf: a colleague had built a temperature sensor without telling anyone.
@check
? What does the second digit in 3E:12:9A:44:01:7C reveal?
+ E: locally administered unicast address
- E: a group address :: Group addresses have an odd second digit.
- An address from the manufacturer 3E
- A broadcast
= E is 1110: U/L bit 1, I/G bit 0.
? Which address can never be the source of a valid frame?
+ 01:00:5E:01:01:05
- 02:00:5E:00:01:01
- 00:1A:2B:3C:4D:5E
- DA:A1:19:00:00:01
= The first byte is odd: a group cannot send.
?sort Sort the addresses.
+ Manufacturer’s address: 00:1A:2B:3C:4D:5E; 58:EF:68:01:02:03
+ Locally administered: 02:42:AC:11:00:02; 7A:10:22:33:44:55
+ Group: 33:33:00:00:00:FB; 01:80:C2:00:00:00
= Decide by the second digit: 0 and 8, then 2 and A, then 3 and 1.
@practice Take the first byte apart | bits value=122
Set the switches to the first byte of an address and read the two lowest bits.
? 7A is 122 in decimal. Which statement is true about the two lowest bits?
+ 10: local, individual
- 01: universal, group
- 11: local, group
- 00: universal, individual
= 122 = 0111 1010. The second-lowest bit is 1, the lowest is 0.
?input Which decimal value has the first byte 0x33?
+ 51
= 32 + 16 + 2 + 1 = 51: both special bits are set.

== random-and-virtual | Randomised and virtual addresses | 11
@goals
- Explain why phones change their MAC address
- Recognise addresses of virtual machines and containers
- Predict the effects on inventories, filters and DHCP
@terms
- MAC randomisation: a device uses a random local address for each Wi-Fi network
- Virtual MAC: address of a virtual adapter, assigned by a hypervisor
- MAC filter: a list of admitted addresses, easily bypassed
@theory
### Why addresses change
A fixed address makes a person traceable: a shop could recognise the same phone every week. Since about 2020 phones and laptops therefore invent a **random address for each Wi-Fi network**. It carries the local bit, so its second digit is 2, 6, A or E. For the same network name the address normally stays the same; some systems also change it regularly.
### Consequences for operation
- **Inventories** count one phone several times.
- **DHCP reservations** and MAC filters fail for devices that change their address.
- **Captive portals** ask for consent again.
- The **vendor lookup** finds nothing.

Company devices can be told by management software to use the real address in the company network. Better still is identifying the *user or certificate* instead of the adapter.
### Addresses without hardware
Every virtual machine, container and many VPN adapters have an address of their own. Several addresses behind one switch port are therefore no sign of a hidden switch, but normal for a virtualisation host. If a virtual machine is **copied** instead of newly created, its address may be copied too: two machines with the same MAC address in one network. The switch then sees the address jump between two ports, and both machines lose connections at random.
### A MAC address is not a password
An address travels in clear text in every frame, even in an encrypted Wi-Fi. Anyone can read and copy it. A MAC filter keeps out nobody who wants to get in; use 802.1X for real access control.
@example Forty new phones a day
A school’s DHCP pool with 250 addresses is full every noon, although only 120 pupils bring phones. The list shows more than 200 addresses with a second digit of 2, 6, A or E. Some phones change their address daily, while each lease lasts eight days. The lease time is reduced to four hours, and the problem disappears.
@check
? A new device appears as D6:4B:11:90:AF:02. The vendor lookup finds nothing. The most probable explanation?
+ A phone or laptop with a random address
- A forged broadcast
- A device from a secret manufacturer
- A defective switch :: Switches never change source addresses.
= The second digit 6 marks a locally administered address.
? Why is a MAC filter weak protection for a Wi-Fi network?
+ Permitted addresses can be read from the air and copied
- Because MAC addresses are encrypted :: On the contrary: they are sent in clear text.
- Because only 16 entries are possible
- Because access points have no MAC address
= The address identifies nobody; it is only claimed.
? A switch reports that one address constantly moves between port 4 and port 9. What fits?
+ Two devices with the same MAC address, for example a cloned virtual machine
- A cable that is too long
- A full DHCP pool
- Different subnets on both ports
= The switch learns by source address; two senders with the same address contradict each other. A loop shows a similar picture.

== challenge | Challenge: clean up an inventory | 9
@text
An inventory export from one office floor contains, among others:

1. `00:1A:2B:10:20:30`, port 1
2. `00:1A:2B:10:20:30`, port 7
3. `DA:A1:19:77:01:22`, access point
4. `01:00:5E:7F:FF:FA`, column “destination”
5. `00:50:56:AB:01:02`, `00:50:56:AB:01:03` and `00:50:56:AB:01:04`, all on port 12
@quiz
? What stands behind entries 1 and 2?
+ A duplicated address, or a device that was replugged between two scans
- Two devices of the same manufacturer, nothing remarkable :: The whole address is identical, not only the OUI.
- A multicast group
- Two VLANs with the same number
= Every address should be unique. A second scan shows whether it moves or really exists twice.
? What is entry 3?
+ A device with a randomised address in the Wi-Fi
- A server with several adapters
- An access point of the manufacturer DA:A1:19
- A broadcast
= A as the second digit: local and individual.
? Entry 4 must be removed from the device list, because …
+ it is a group address and no device
- it is a duplicate
- it belongs to a printer
- the address is too long
= 01 is odd: a multicast group, here the one for device discovery.
? Three addresses from the same virtualisation vendor on port 12 mean most likely …
+ a host with several virtual machines
- a cabling fault
- an attack in progress
- a hub with three phones
= 00:50:56 is a well-known prefix of a hypervisor. Several addresses on one port are normal there.

%% ethernet-multicast | Multicast and Broadcast at Layer 2 | One frame, chosen receivers.
== group-addresses | From IP group to MAC group | 12
@goals
- Convert an IPv4 group address into a MAC address
- Explain why 32 groups share one MAC address
- Distinguish broadcast, multicast and unknown unicast at a switch
@terms
- Multicast group: an address for all who have subscribed, 224.0.0.0 to 239.255.255.255
- 01:00:5E: prefix of the MAC addresses for IPv4 multicast
- Flooding: a switch sends a frame out of all ports except the incoming one
@theory
### Three kinds of receivers
Unicast addresses one device, broadcast all in the VLAN, **multicast** everyone who has registered. A video stream to 50 screens leaves the source *once* with multicast; with unicast it would be sent 50 times.
### Converting the address
There is no ARP for groups: which of the many receivers should reply? The MAC address is therefore **calculated**. The prefix is `01:00:5E`, the next bit is 0, and then follow the **last 23 bits** of the IP address.

```
239.1.1.5  →  last 23 bits: 1.1.5  →  01:00:5E:01:01:05
224.129.1.5 → 129 − 128 = 1        →  01:00:5E:01:01:05
```

Rule of thumb: ignore the first octet. If the second is 128 or more, subtract 128. Convert the rest to hexadecimal.

An IPv4 group has 28 variable bits, only 23 fit in. The missing five bits mean that **2⁵ = 32 groups share one MAC address**. The adapter then delivers unwanted frames, and only the IP layer sorts them out. When planning groups, vary the last octets.

IPv6 uses `33:33` plus the last 32 bits of the group.
### What the switch does with it
An address with the group bit set never appears as a source, so a switch never learns it. Without further help it treats multicast **like broadcast** and floods it. The next lesson shows how this is prevented.
@example Two groups, one address
A museum runs video streams to 239.1.1.5 and 239.129.1.5. The tablets for the first stream become slow, although they show only one film. Both groups lead to 01:00:5E:01:01:05, so every tablet also receives the second stream and its processor must discard it. After changing the second group to 239.1.2.5 the problem is gone.
@check
?input Which MAC address belongs to the group 239.10.20.30? (Format 01:00:5E:…)
+ 01:00:5E:0A:14:1E
= 10 = 0A, 20 = 14, 30 = 1E.
? Which group has the same MAC address as 239.1.1.5?
+ 225.129.1.5
- 239.1.1.6
- 239.2.1.5
- 224.1.5.1
= The first octet does not count, and 129 − 128 = 1.
? Why is there no ARP for multicast?
+ The MAC address is calculated from the group address
- Multicast works without MAC addresses :: Every Ethernet frame has a destination address.
- ARP is too slow for video
- The router answers in place of the group
= A fixed calculation makes any question superfluous.

== igmp-snooping | IGMP, snooping and broadcast load | 13
@goals
- Follow how a switch learns which ports want a stream
- Explain why a querier is necessary
- Judge when a broadcast domain has become too large
@terms
- IGMP: Internet Group Management Protocol, hosts use it to join and leave groups
- IGMP snooping: the switch reads IGMP messages and notes interested ports
- Querier: the device that regularly asks for members, normally the router
- Storm control: limits broadcast and multicast per port
@theory
### Joining a group
::seq id=igmp | Compare both settings of IGMP snooping, especially the last step.

A host announces its interest with an IGMP **membership report**. The router learns that it must forward the stream into this LAN. IGMP is a conversation between host and router; the switch is not meant to listen.
### Snooping
With **IGMP snooping** it listens anyway. It notes the port of each member and forwards the stream only there. Entries expire after a few minutes unless they are refreshed. The refresh is triggered by the **querier**, which asks at regular intervals: “Who is still interested?”

If there is no multicast router in a VLAN, nobody asks. The entries expire, and the stream stops after a few minutes. This is a classic fault: “Video runs for four minutes, then the picture freezes.” Remedy: activate a querier on a switch.
### How much broadcast is normal?
ARP, DHCP, name announcements and discovery protocols all use broadcast or multicast. **Every** device in the VLAN must process them. Rules of thumb:

- up to about 250 hosts per VLAN: unproblematic
- 500 and more: measure, especially in Wi-Fi, where broadcasts are sent slowly and cost air time
- sudden thousands per second: a loop or a defective device

**Storm control** limits the damage by discarding broadcasts above a threshold on a port.
@example The stadium screens
Eighty screens receive one stream of 12 Mbit/s. Cash desks in the same VLAN are connected at 100 Mbit/s and work sluggishly. The port counter of an idle cash desk shows 12 Mbit/s of outgoing traffic: the switch floods the stream everywhere. After IGMP snooping has been switched on, the counter drops to almost zero.
@check
? What does a switch with IGMP snooping achieve?
+ It sends multicast only to ports with registered members
- It converts multicast into unicast :: The frames remain unchanged; only the choice of ports differs.
- It blocks all multicast
- It assigns IP addresses to groups
= It learns from the IGMP messages which ports are interested.
? A stream always stops after about four minutes. Snooping is active and there is no multicast router. Which is the most likely cause?
+ There is no querier, so the entries expire
- The TTL is too high
- The MAC table is full
- The screens use DHCP
= Without a question there is no fresh report, and without a report no entry.
? What is the most suspicious observation?
+ 20,000 broadcasts per second on all ports
- 15 ARP requests per second in a VLAN with 200 hosts
- A DHCP discover every few minutes
- One IGMP query every two minutes
= Such a flood points to a loop or a defective adapter.

== challenge | Challenge: the hotel’s television | 9
@text
A hotel distributes 40 TV channels by multicast: 239.20.1.1 to 239.20.1.40, 8 Mbit/s each. All rooms are in one VLAN. Room ports run at 1 Gbit/s, the old payment terminals at 100 Mbit/s.
@quiz
?input IGMP snooping is off, and all 40 channels are being watched somewhere. How many Mbit/s arrive at every port?
+ 320
= 40 × 8 Mbit/s: every channel is flooded everywhere.
? What happens at the payment terminals?
+ Their ports are overloaded and drop frames, including their own
- Nothing, because they do not watch television :: The switch floods without regard to interest.
- They show channel 1
- They receive 8 Mbit/s
= 320 Mbit/s do not fit through a 100 Mbit/s port.
? You switch on snooping. After five minutes all screens go dark. What did you forget?
+ A querier
- A new cable
- A DNS entry
- Larger frames
= The membership entries expire without regular queries.
?input Which MAC address does channel 239.20.1.17 use?
+ 01:00:5E:14:01:11
= 20 = 14, 1 = 01, 17 = 11 in hexadecimal.

%% autonegotiation | Speed, Duplex and Auto-Negotiation | How two ports agree, and how they fail to.
== negotiation | How ports agree | 12
@goals
- Describe the course of auto-negotiation
- Explain what happens if only one side negotiates
- Choose rates for existing cabling
@terms
- Fast link pulses: pulse trains with which a port announces its capabilities
- Parallel detection: recognising the speed of a partner that does not negotiate
- 2.5GBASE-T, 5GBASE-T: multi-gigabit rates for existing Cat 5e and Cat 6
- EEE: Energy-Efficient Ethernet, sleep phases when there is no traffic
@theory
### Offering and choosing
::seq id=autoneg | Watch first what happens with two automatic ports, then with one fixed port.

Both sides announce *all* their capabilities at the same time. Then both apply the same order of priority: highest speed first, full before half duplex. As the rule is the same on both sides, no confirmation is necessary.
### When one side stays silent
If a port is fixed to “100 Mbit/s full duplex”, it no longer negotiates. The other side recognises the *speed* from the signal (**parallel detection**), but not the duplex mode. For this case the standard prescribes **half duplex**. The outcome is a duplex mismatch.

Hence the rule: **both sides automatic, or both sides fixed**. Automatic on both is correct almost always today. For 1000BASE-T and faster copper, negotiation is even mandatory, because the clock is agreed that way.
### More speed on old cables
Many buildings have Cat 5e, which is specified for 1 Gbit/s. **2.5GBASE-T** and **5GBASE-T** were created so that fast Wi-Fi access points do not require new cables: 2.5 Gbit/s over 100 m of Cat 5e, 5 Gbit/s over Cat 6. Both ends must support these rates; otherwise 1 Gbit/s is negotiated.

A link that negotiates *less* than expected often has a cable fault: gigabit needs all four pairs. If one is broken, many ports fall back to 100 Mbit/s, which needs only two.
@example 100 instead of 1000
A user complains about slow backups. The port status shows “100 Mbit/s, full, auto”. No fault counter is rising. The computer and switch both support gigabit. The patch cable has a bent contact on pin 7: the fourth pair is missing, and the ports settle on 100. A new cable for two euros brings ten times the speed.
@check
? PC on automatic, switch port fixed to 100 Mbit/s full duplex. Which mode does the PC choose?
+ 100 Mbit/s, half duplex
- 100 Mbit/s, full duplex :: The duplex mode cannot be read from the signal.
- 1000 Mbit/s, full duplex
- No link is established
= Parallel detection yields only the speed; half duplex is prescribed.
? A gigabit link runs at only 100 Mbit/s although both sides are automatic. The most likely cause?
+ A pair in the cable is interrupted
- The IP address is wrong
- The switch has too many VLANs
- The MAC table is full
= 100 Mbit/s needs two pairs, gigabit four.
? An access point can do 2.5 Gbit/s, the building has Cat 5e. What do you need?
+ A switch port with 2.5GBASE-T
- New Cat 7 cabling
- A fibre module in the access point
- Nothing, 2.5 Gbit/s runs on any gigabit port :: Both ends must support the rate.
= Multi-gigabit was developed for exactly this case.

== duplex-mismatch | Duplex mismatch in detail | 12
@goals
- Predict the counters on both ends of a mismatch
- Prove a mismatch without pulling a cable
- Repair a mismatch permanently
@terms
- Late collision: a collision after the first 64 bytes, impossible in a healthy network
- FCS error: a frame whose checksum does not match
- show interfaces: command that displays the mode and counters of a port
@theory
### Two rules on one cable
The full-duplex side sends whenever it wants. The half-duplex side listens first, sends, and regards every incoming signal during sending as a *collision*. It breaks off its frame and tries again. So:

| Side | Behaviour | Counters |
|---|---|---|
| Half duplex | sees constant collisions, breaks off | **late collisions** |
| Full duplex | receives truncated frames | **FCS errors, runts** |

The link light is on. A ping works, because single small packets rarely meet. Only under load, when data flows in both directions, does throughput collapse to a few per cent. This is what makes the fault so treacherous: *every quick test succeeds.*
### Proof from the counters
```
SW1# show interfaces fa0/7
  Half-duplex, 100Mb/s
  0 input errors, 0 CRC
  1843 output errors, 2 collisions, 1841 late collision

SW2# show interfaces fa0/2
  Full-duplex, 100Mb/s
  2210 input errors, 1902 CRC, 308 runts
```

Compare both ends. Different duplex modes, late collisions on one side, CRC errors on the other: the case is clear. If you can see only one side, late collisions alone are already sufficient evidence of a mismatch or of a cable that is far too long.
### Repair
Set both sides to automatic, delete the counters, generate load and check that they remain at zero. Changing only the visible side to “fixed full” helps for the moment, but creates the same trap for the next device on that port.
@example Fast ping, slow server
A new file server responds in 0.3 ms, yet copying a folder runs at 400 kB/s. The team suspects the hard disks. Then someone compares the counters: the server adapter was set to “100 full” by an old installation template, the switch negotiates and lands on half duplex. After switching the server to automatic it reaches 112 MB/s.
@check
? On which side do late collisions appear in a duplex mismatch?
+ On the half-duplex side
- On the full-duplex side :: It does not know collisions at all; it sees damaged frames.
- On both sides equally
- On neither side
= Only half duplex watches for collisions.
? Why is a ping no sufficient test for this fault?
+ Single small packets hardly ever meet traffic in the other direction
- Ping uses its own cable pair
- Ping ignores the duplex mode setting
- Ping works only in half duplex
= The fault appears under load in both directions.
?order Put the repair in a sensible order.
+ Read mode and counters on both ends
+ Set both ends to automatic
+ Clear the counters
+ Generate load
+ Check that the counters stay at zero
= First evidence, then the change, then proof.

== challenge | Challenge: three links, three faults | 9
@text
Three links are said to be “slow”:

| Link | Side A | Side B | Counters |
|---|---|---|---|
| 1 | 100 half, auto | 100 full, fixed | A: late collisions, B: CRC |
| 2 | 100 full, auto | 100 full, auto | none |
| 3 | 1000 full, auto | 1000 full, auto | A: CRC rising, B: none |

All devices support 1 Gbit/s.
@quiz
? What is wrong with link 1?
+ Duplex mismatch through a fixed setting on side B
- A broken cable pair
- A wrong VLAN
- Too long a cable
= One side is fixed, the other has fallen back to half duplex.
? What do you do first about link 2?
+ Test or replace the cable
- Fix the speed to 1000 on one side :: Gigabit over copper requires negotiation; the fixed setting would not repair a missing pair.
- Change the subnet mask
- Switch both sides to half duplex
= Both negotiate correctly but only reach 100: a pair is probably missing.
? Link 3 has CRC errors at A only. Which direction is disturbed?
+ From B to A
- From A to B
- Both
- None, CRC errors are normal
= The receiver counts errors. A receives damaged frames, so the way from B to A is affected.
? Which setting do you recommend as a standard for all three?
+ Automatic on both sides
- Fixed on both sides at 100 full
- Fixed on the switch, automatic on the PC
- Half duplex everywhere
= Two automatic ports always reach the same result.

%% high-speed-ethernet | 10 to 800 Gigabit Ethernet | Lanes, modules and forward error correction.
== modules-lanes | Transceivers and lanes | 13
@goals
- Match form factors, speeds and lanes
- Explain how 100G and 400G are composed and split
- Use a breakout cable sensibly
@terms
- Transceiver: exchangeable module that sends and receives
- Lane: one of several parallel channels
- Breakout: splitting one fast port into several slower ones
- PAM4: modulation with four signal levels, two bits per symbol
@theory
### The slot decides the form, the module the medium
Fast switch ports are empty slots. A module determines whether copper, multi-mode or single-mode follows.

| Form | Lanes | Typical speeds |
|---|---|---|
| SFP, SFP+, SFP28 | 1 | 1, 10, 25 Gbit/s |
| QSFP+, QSFP28 | 4 | 40, 100 Gbit/s |
| QSFP-DD, OSFP | 8 | 400, 800 Gbit/s |

An SFP module often fits in an SFP+ slot and works at 1 Gbit/s; the reverse does not. Whether a foreign brand is accepted is decided by the switch firmware. Check the compatibility list *before* buying.
### Speed from many lanes
Higher speeds arise in two ways: **more lanes** or **more bits per lane**.

- 40 Gbit/s = 4 × 10
- 100 Gbit/s = 4 × 25
- 400 Gbit/s = 8 × 50 or 4 × 100

Up to 25 Gbit/s per lane, two signal levels are used (NRZ, one bit per symbol). From 50 Gbit/s on, four levels are used (**PAM4**, two bits per symbol). This doubles the data at the same symbol rate, but the levels lie closer together and noise causes errors more easily.
### Breakout
As a 100G port consists of four lanes, it can be **split**: a cable with one QSFP28 plug and four SFP28 plugs connects one switch port with four servers at 25 Gbit/s each. The switch port must be configured for it and then appears as four ports. This saves slots, but all four servers hang on one port and one cable.
@example Eight servers, two ports
A small data centre has two free 100G ports and eight new servers with 25G adapters. Instead of a new switch, two breakout cables are bought. The team distributes the servers so that the two halves of each redundant pair do not hang on the same cable. When a connector is later damaged, four servers fail, but no service does.
@check
?input How many lanes does a QSFP28 port with 100 Gbit/s use?
+ 4
= 4 × 25 Gbit/s.
? What does PAM4 do differently from NRZ?
+ It transmits two bits per symbol with four levels
- It uses four fibres :: Lanes and signal levels are different things.
- It encrypts the signal
- It works only over copper
= More bits per symbol, but less distance between the levels.
? A 100G port is split into four 25G links. What is the main disadvantage?
+ One defect at the port or cable affects four devices
- The servers must share 25 Gbit/s :: Each lane delivers a full 25 Gbit/s.
- VLANs are no longer possible
- The distance doubles
= Shared parts mean shared failures.

== fec | Forward error correction and optical budget | 12
@goals
- Interpret error rates before and after correction
- Calculate a simple optical budget
- Decide when a link needs attention despite zero errors
@terms
- FEC: Forward Error Correction, redundant data with which the receiver repairs errors
- Pre-FEC BER: bit error rate before correction
- Uncorrectable: blocks that could not be repaired and are lost
- Optical budget: difference between transmit power and receiver sensitivity
@theory
### Errors are planned in
At 50 Gbit/s per lane and more, bit errors are normal. The sender adds check data, and the receiver repairs a limited number of errors per block without asking back. This is **FEC**. Both ends must use the *same* FEC mode; otherwise the link remains down, although light arrives.

Two figures belong together:

- **Pre-FEC BER**: errors before the repair. Values up to about 2 × 10⁻⁴ are tolerable for the common RS(544,514) code.
- **Uncorrectable blocks** after the repair: should be 0. Each one means lost frames.

A link with zero lost frames may still be close to the edge. If the pre-FEC rate rises from week to week, clean the connectors *before* the correction is overwhelmed. Then errors do not begin gradually, but suddenly.
### Does enough light arrive?
Optical power is given in dBm, loss in dB. Losses are simply added:

```
Transmit power             −2 dBm
Fibre 8 km × 0.35 dB/km    −2.8 dB
4 connectors × 0.5 dB      −2.0 dB
Received                   −6.8 dBm
Receiver needs at least    −12 dBm   → reserve 5.2 dB
```

Plan for at least 3 dB of reserve for ageing and repairs. Too much light is harmful as well: a module for 40 km on a 2 m cable overloads or damages the receiver. In that case an attenuator is inserted.

Modules report their values themselves (**DOM**, Digital Optical Monitoring), so you can read the received power without measuring equipment.
@example Three weeks’ warning
The monitoring stores the received power of each uplink once an hour. On one link it falls from −5 to −9 dBm within three weeks. No errors, no complaints. The team checks: during cabling work, a fibre was bent tightly behind a cabinet door. The bend is removed in daytime, planned and without failure.
@check
? A 400G link shows many pre-FEC errors but no uncorrectable blocks. What does that mean?
+ The correction works; observe the trend
- The link is broken and must be switched off immediately
- FEC is deactivated :: Then there would be no pre-FEC values.
- The errors are counted incorrectly
= Errors before the correction are normal at these speeds. Only a rising trend is a warning.
?input Transmit power 0 dBm, fibre loss 4 dB, connectors 2 dB. Which power arrives, in dBm?
+ -6
+ −6
= 0 − 4 − 2 = −6 dBm.
? Light arrives, both modules are of the same type, but the link stays down. Which setting do you compare?
+ The FEC mode on both sides
- The DNS server
- The TTL
- The OUI of the MAC addresses
= Different FEC modes prevent the link from coming up.

== challenge | Challenge: order the right optics | 10
@text
Bill of materials for a data centre:

- A: 6 servers with SFP28 (25G), 2 m from the switch
- B: uplink 100G over existing OM4 fibre, 70 m
- C: uplink 100G to another building, 6 km of single-mode
- D: a switch with only QSFP28 slots serves the servers from A
@quiz
? What do you choose for A and D together?
+ Two breakout cables QSFP28 to 4 × SFP28 (copper)
- Six SR modules with fibre :: This would work electrically only with matching slots, and would be far more expensive for 2 m.
- Six patch cables Cat 6
- One 100GBASE-LR4 module
= Six servers need two cables with four ends each, leaving two ends as reserve.
? Which module suits B?
+ 100GBASE-SR4
- 100GBASE-LR4 :: This one needs single-mode fibre.
- 100GBASE-CR4
- 1000BASE-SX
= Short distance over multi-mode: SR.
? Which one suits C?
+ 100GBASE-LR4
- 100GBASE-SR4
- 100GBASE-CR4
- 25GBASE-SR
= LR4 is specified for 10 km of single-mode.
?input Link C: transmit power 1 dBm, 6 km × 0.4 dB/km, connectors 1.6 dB together. Received power in dBm?
+ -3
+ −3
= 1 − 2.4 − 1.6 = −3 dBm.

%% ethernet-errors | Counters and Error Analysis | What a port tells you about its health.
== corruption | CRC, alignment and symbol errors | 12
@goals
- Attribute counters to signal, cable or hardware
- Determine the direction in which a fault occurs
- Isolate a faulty component by swapping one part at a time
@terms
- CRC error: frame arrived with a wrong checksum
- Symbol error: the receiver recognised an invalid signal, even between frames
- Alignment error: the frame does not end on a full byte
- Input errors: sum of all receive errors of a port
@theory
### Who counts what
Errors are always counted by the **receiver**. If port A counts CRC errors, the fault lies between the transmitter of B and the receiver of A: in B’s module, the cable, the patch panels or A’s receiver. The other direction may be perfectly healthy.

| Counter | Typical cause |
|---|---|
| CRC / FCS | damaged cable, dirty fibre, interference, duplex mismatch |
| Symbol, alignment | defective module, adapter or very bad cable |
| Runts | collisions, duplex mismatch |
| Giants | jumbo frames or tags not expected |
| Late collisions | duplex mismatch |
### Cut-through passes errors on
Most campus switches receive a frame completely, check it and discard it when it is damaged. The error then stays on the affected link. **Cut-through** switches in data centres begin forwarding before the end has arrived. They cannot stop a damaged frame any more, so CRC errors appear on *several* switches. Look for the first link in the chain: where the frame came in damaged *and* nobody upstream reports an error.
### Finding the part
1. Note the counter and time, or clear the counter.
2. Clean or replug the connection, observe.
3. Replace **one** part: patch cable, then module, then port.
4. After each step, wait and compare.

Changing three things at once may repair the link, but you will not know what was defective, and the bad part goes back into the drawer.
@example The lift
Every working day between 8 and 9 and between 12 and 1, CRC errors rise on the uplink to the third floor. Never at night. The copper cable runs down the lift shaft, right beside the motor supply. The errors follow the lift. The cable is replaced by fibre, which is immune to electromagnetic interference.
@check
? Port A counts CRC errors, port B at the other end counts none. Where is the fault?
+ In the direction from B to A
- In the direction from A to B
- Only in switch B’s configuration
- Nowhere, because B is clean :: B counts only what it receives itself.
= The receiver counts, so the way to A is damaged.
? CRC errors of the same frames appear on three switches in a row. What explains this?
+ The switches use cut-through and forward damaged frames
- All three cables broke at the same time
- CRC errors spread through ARP
- The three have the same MAC address
= Cut-through begins sending before the checksum has arrived.
? Why change only one part at a time?
+ So that you know afterwards which part was at fault
- Because switches tolerate only one change per day
- To save electricity
- Because counters otherwise overflow
= Isolation lives from the comparison before and after a single change.

== congestion-baseline | Drops, buffers and baselines | 12
@goals
- Distinguish congestion from corruption
- Explain why drops occur at low average load
- Decide by trends whether a link needs action
@terms
- Output drop: a frame discarded because the queue of the outgoing port was full
- Microburst: a load peak lasting milliseconds
- Baseline: the recorded normal state
- Error rate: errors divided by the number of frames
@theory
### Dropped, not damaged
**Output drops** are something quite different from CRC errors. The frame was intact, but the queue of the outgoing port was full. The cable is healthy. Causes:

- several inputs want to go to one output at the same time
- a fast port feeds a slow one (10G → 1G)
- **microbursts**: for 5 ms far too much arrives, although the five-minute average says 12 %

A new cable does not help. Useful measures are a faster uplink, a second link, distributing the load in time, or prioritising (QoS).

| | Corruption | Congestion |
|---|---|---|
| Counter | CRC, input errors | output drops |
| Depends on | time, interference, movement | load |
| Remedy | cable, module, cleaning | bandwidth, QoS |
### A number needs a context
“1200 CRC errors” says nothing. In three years with 40 billion frames that is irrelevant; since this morning it is alarming. Always look at **rate and trend**:

- When was the counter last cleared?
- How many frames were there in the same period?
- Is it rising *now*? Read it twice, a minute apart.

As a guideline: on copper and on fibre without FEC, more than one error in a million frames deserves attention. A healthy link has practically none.
### The baseline
Record errors, drops and load of all uplinks for a few normal weeks. Only then can you say “that is unusual”. A baseline also proves that a problem existed *before* a change, which avoids many unfair suspicions.
@example 12 per cent and yet drops
Users of an application report short hangs. The graph shows 12 % load on the uplink, so the network is ruled out. A colleague reads the output drops: 300 per minute. Every ten seconds a cluster sends its results from 20 servers at the same instant. The average hides the peak. The uplink is raised from 1 to 10 Gbit/s, and the drops stop.
@check
? A port shows rising output drops and no CRC errors. What helps?
+ More bandwidth or prioritisation
- A new patch cable :: The frames are not damaged.
- Another MAC address
- A longer cable
= The queue overflows: too much traffic for this port.
?sort Which observation points where?
+ Corruption: CRC errors; Symbol errors
+ Congestion: Output drops; Losses only at peak load
= Damaged frames versus full queues.
? “The port has 5,000 errors.” What is your first question?
+ Over which period, and is the number still rising?
- Which colour is the cable?
- Which IP address does the port have?
- Who bought the switch?
= Without a period and a trend the figure has no meaning.

== challenge | Challenge: eight ports, one afternoon | 10
@text
Counters since they were cleared one hour ago; all ports carry about 10 million frames per hour:

| Port | CRC | Output drops | Late coll. | Mode |
|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 1000 full |
| 2 | 48,000 | 0 | 0 | 1000 full |
| 3 | 0 | 0 | 912 | 100 half |
| 4 | 2 | 0 | 0 | 1000 full |
| 5 | 0 | 61,000 | 0 | 1000 full |
@quiz
? Which port has a cable, connector or module problem?
+ 2
- 5
- 3
- 1
= 48,000 of 10 million: 0.5 % damaged frames.
? What do you do about port 3?
+ Check the duplex setting of the partner
- Increase the bandwidth
- Clean the fibre
- Nothing, half duplex always shows this :: Ordinary collisions are normal there, late ones are not.
= Late collisions reveal a mismatch.
? What does port 5 need?
+ More capacity or QoS
- A new cable
- A new checksum
- A different OUI
= Intact frames are dropped because the queue is full.
? How do you treat port 4?
+ Observe; two errors in ten million are no reason to act
- Replace the switch at once
- Shut down the port
- Set the port to half duplex
= The rate is far below one in a million. If it grows, act.

%% jumbo-mtu | MTU and Jumbo Frames | Larger payloads and their traps.
== mtu-basics | Layer 2 MTU, IP MTU and jumbo frames | 12
@goals
- Calculate sizes with tags and tunnels included
- Estimate the gain from jumbo frames
- Name the condition for using them
@terms
- MTU: Maximum Transmission Unit, the largest payload of a frame
- Jumbo frame: a frame with more than 1500 bytes of payload, usually 9000
- MSS: Maximum Segment Size, the largest TCP payload, normally MTU − 40
@theory
### Which size is meant?
“MTU 1500” means the size of the **IP packet**, without the Ethernet header. Some switches, however, name the whole frame: 1518, 1522 or 9216. Compare only like with like.

Every tunnel needs room for its own headers *inside* the 1500 bytes:

| Method | Additional bytes | Left for the inner packet |
|---|---|---|
| none | 0 | 1500 |
| PPPoE (many DSL lines) | 8 | 1492 |
| GRE | 24 | 1476 |
| VXLAN | 50 | 1450 |
| IPsec | approx. 50–80 | approx. 1420–1450 |

TCP announces its largest segment when opening a connection: with MTU 1500 the **MSS is 1460** (20 bytes IP, 20 bytes TCP).
### Jumbo frames
With 9000 bytes of payload the overhead shrinks: efficiency rises from about 95 % to 99 %. That is only a small gain. More important is the smaller **number of packets**: one sixth of the packets means one sixth of the interrupts and header checks. Storage networks and backups benefit, web traffic to the Internet does not, because the Internet works with 1500.
### The condition
**Every** device on the layer 2 path must support the larger size: both hosts and all switches between them. A switch that receives too large a frame discards it *without any message*. Jumbo frames therefore belong in a separate VLAN for storage, where you control every device. Host ports in normal networks remain at 1500.
@example Four per cent
A company switches its complete network to jumbo frames “for more speed”. Copying becomes 4 % faster. In return, the card terminals, two printers and the door system can no longer be reached by some servers. After a long weekend everything is back at 1500, except for the storage VLAN: there the processor load of the backup server fell by a third.
@check
?input What is the TCP MSS with an MTU of 1500?
+ 1460
= 1500 − 20 (IP) − 20 (TCP).
?input A VXLAN tunnel costs 50 bytes. Which MTU remains for the inner packet with an outer MTU of 1500?
+ 1450
= 1500 − 50.
? What is the most important condition for jumbo frames?
+ All devices on the layer 2 path support the size
- All devices come from the same manufacturer
- The hosts use IPv6
- The cables are shorter than 10 m
= A single switch with 1500 silently discards large frames.

== mtu-faults | Diagnosing MTU mismatches | 13
@goals
- Recognise the typical picture of an MTU fault
- Find the smallest link using pings with “don’t fragment”
- Explain the difference between the silence of a switch and the message of a router
@terms
- DF bit: Don’t Fragment, forbids routers to split the packet
- Path MTU Discovery: the sender finds the smallest MTU from ICMP messages
- Black hole: large packets disappear without a message
@theory
### Small works, large does not
The typical picture of an MTU fault:

- Ping works.
- The connection opens (the handshake consists of small packets).
- As soon as real data flows, everything **freezes**.

SSH logs in and hangs with the first long output. A website shows its title but never the content. When something “works a little”, think of the MTU.
### Measuring with ping
Set the size and forbid fragmentation. To the given payload, 28 bytes are added (20 IP + 8 ICMP):

```
C:\> ping -f -l 1472 10.0.0.20      → 1500-byte packet
C:\> ping -f -l 8972 10.0.0.20      → 9000-byte packet
$ ping -M do -s 1472 10.0.0.20      (Linux)
```

If 1472 passes and 8972 does not, there is a link with a smaller MTU on the path. Halve the interval until you have found the limit, then test section by section.
### Silence or message
- A **router** whose next link is too small reports: “fragmentation needed”, naming the MTU. The sender adapts. That is **Path MTU Discovery**.
- A **switch** knows no such message. The frame is simply gone, and only an error counter rises.

If a firewall blocks all ICMP, the router’s message gets lost too. Then even a routed path becomes a **black hole**. Always let ICMP “fragmentation needed” through. As a workaround, routers can reduce the MSS in passing (MSS clamping).
@example The tunnel to the branch
After a VPN has been set up, the branch can open the intranet, but not a single PDF. Ping is fine. `ping -f -l 1472` fails, 1392 passes. The tunnel has an MTU of 1420, and the firewall discards ICMP. The rule is adapted, and in addition the router limits the MSS to 1380. The PDFs open.
@check
? The login succeeds, the first large directory listing freezes. What do you suspect?
+ An MTU problem on the path
- A wrong password
- A missing DNS entry
- A defective keyboard
= Small packets pass, large ones do not.
?input Which value do you enter in Windows after -l to test a 1500-byte packet?
+ 1472
= 1500 − 20 (IP) − 8 (ICMP).
? Why does the sender learn nothing when a switch discards an oversized frame?
+ A switch sends no error messages to the sender
- The switch reports it by ARP
- The message is always encrypted
- It informs the DNS server instead
= ICMP messages come from devices that route at layer 3.
@practice Measure a path | terminal net=internet dev=PC1
Use `ping -f -l <size> 198.51.100.7`. In this network every link has an MTU of 1500.
? Which is the largest size that still passes?
+ 1472
- 1500 :: 28 bytes of headers are added.
- 1518
- 1460 :: That is the TCP MSS; ICMP has a smaller header.
= 1472 + 28 = 1500.
? You enter 1473 with -f. What does the PC report?
+ Packet needs to be fragmented but DF set
- Request timed out
- Destination net unreachable
- Reply from 198.51.100.7
= The PC’s own link is already too small, so the message comes at once.
? You enter 3000 without -f. What happens?
+ The ping succeeds, since the packet may be split
- It fails in every case
- The gateway refuses it
- The PC lowers the size to 32 bytes
= Without DF, fragmentation is permitted.

== challenge | Challenge: the switch left at 1500 | 16
@lab mtu-hunt

%% carrier-ethernet | Ethernet beyond the LAN | Ethernet as a provider service.
== service-types | E-Line, E-LAN and E-Tree | 11
@goals
- Select a service type for a company with several sites
- Name the consequences of a shared layer 2 between sites
- Read bandwidth profiles in a contract
@terms
- UNI: User Network Interface, the handover point between customer and provider
- EVC: Ethernet Virtual Connection, the logical connection between UNIs
- CIR: Committed Information Rate, the guaranteed bandwidth
- EIR: Excess Information Rate, additional bandwidth without guarantee
@theory
### Ethernet as a service
Providers connect sites with a service that looks like a cable to the customer: an Ethernet port at each site. Behind it is the provider’s network, invisible to the customer. Three forms are standardised:

| Service | Picture | Suitable for |
|---|---|---|
| **E-Line** | point to point, like one long cable | headquarters ↔ data centre |
| **E-LAN** | every site with every other, like one large switch | equal sites |
| **E-Tree** | leaves only talk to the root, not to each other | branches ↔ headquarters, franchise |
### One large LAN is seldom a good idea
With E-LAN all sites are in one broadcast domain, if they are connected without routers. Then a loop in Hamburg paralyses Munich, and every ARP request crosses all lines. Therefore a **router at each site** is good practice. The service then only carries the routers’ traffic, and each site stays its own fault domain.
### What the contract says
- **CIR**: this bandwidth is always available.
- **EIR**: may be used in addition as long as there is room; discarded first under congestion.
- **Handover**: copper or fibre, speed, permitted MTU, permitted VLAN tags.
- **Availability** and time to repair.

A port with 1 Gbit/s and a CIR of 100 Mbit/s looks fast on the device. The provider discards everything above the agreed rate. Set your own router to the contract rate (**shaping**), so that it can decide which packets have to wait.
@example Franchise without contact
A bakery chain connects 60 shops. The shops belong to independent operators and may reach only the head office’s ordering system. With E-LAN each shop could contact every other. E-Tree solves this in the provider’s network: head office is the root, the shops are leaves. An additional firewall at head office controls what is permitted.
@check
? Two data centres are to be linked as if by a long cable. Which service?
+ E-Line
- E-LAN
- E-Tree
- IGMP
= Point to point is the simplest form.
? 60 branches may only talk to head office, not with one another. Which service?
+ E-Tree
- E-LAN :: There every site reaches every other.
- E-Line with one single connection
- None, that is impossible
= Leaves reach only the root.
? Port 1 Gbit/s, CIR 100 Mbit/s, no EIR. What happens with 300 Mbit/s of traffic?
+ The provider discards what exceeds 100 Mbit/s
- Everything is transmitted, because the port is fast enough
- The port switches to half duplex
- The provider stores the rest until night
= The contract rate counts, not the port speed.

== qinq-oam | Q-in-Q and Ethernet OAM | 12
@goals
- Follow a customer tag through a provider network
- Calculate the frame size with two tags
- Use continuity checks to locate a fault
@terms
- Q-in-Q: a second VLAN tag around the customer’s frame, IEEE 802.1ad
- S-tag: outer tag of the provider, C-tag: inner tag of the customer
- CFM: Connectivity Fault Management, IEEE 802.1ag, “ping and traceroute” at layer 2
- MEP: end point of a monitored section, MIP: intermediate point
@theory
### A tag around the tag
Customer A uses VLAN 10, and so does customer B. To keep them apart, the provider puts a **second tag** on the outside, one number per customer:

```
| Dst | Src | S-tag 501 | C-tag 10 | Type | Data | FCS |
              provider     customer
```

At the entrance the S-tag is added, at the exit removed. The customer’s own tag remains untouched. The provider’s switches only look at the outer tag. Each tag costs four bytes, so a full frame grows from 1518 to **1526 bytes**. The provider’s network must allow this, and the handover must state which MTU is available to the customer.
### Who is to blame?
“The line is down” is quickly said. Ethernet by itself has no means of testing a path across several operators. **CFM** provides it:

- **Continuity Check**: end points send short messages at fixed intervals. If three are missing, an alarm is raised.
- **Loopback**: a “layer 2 ping” to one point.
- **Linktrace**: a “layer 2 traceroute”.

Sections are nested by levels: the customer monitors from end to end, the provider only its own section. If the customer’s check fails while the provider’s is fine, the fault lies between the two, for example in the building cabling.
### At the handover
Agree on level, interval and responsibility in advance. A demarcation device (**NID**) at the customer’s site allows the provider to test up to exactly this point.
@example The fault between the contracts
A clinic’s connection to its branch fails. The provider measures its section: no fault. The clinic measures its switches: no fault either. The check at the demarcation device shows that the provider’s signal reaches the cellar, but not the switch on the ground floor. An electrician had unplugged the patch cable in the corridor. Without a clear measuring point the discussion would have lasted for hours.
@check
? Which tag do the provider’s switches read in Q-in-Q?
+ The outer one, the S-tag
- The inner one, the C-tag
- Both add up to one number
- Neither, they route by IP address
= The inner tag belongs to the customer and remains untouched.
?input Maximum frame size with two tags, in bytes, with 1500 bytes of payload?
+ 1526
= 1518 + 2 × 4.
? The customer’s end-to-end check reports a failure, the provider’s section check is fine. Where do you search?
+ Between the customer’s end point and the provider’s demarcation
- In the middle of the provider’s network
- At the DNS server
- Nowhere, the alarm is false
= The section outside the provider’s monitoring is left.

== challenge | Challenge: four sites, one contract | 9
@text
A company with these sites asks for advice:

- Head office and data centre: constant replication, 2 Gbit/s
- Three sales offices: reach only the data centre, 50 Mbit/s each, must not reach each other
- The company uses VLANs 10 and 20 and wants to keep the numbers across the provider’s network
@quiz
? Which service for head office ↔ data centre?
+ E-Line with a CIR of at least 2 Gbit/s
- E-Tree with 50 Mbit/s
- E-LAN with an EIR of 2 Gbit/s :: EIR is not guaranteed.
- A Wi-Fi link
= Point to point, with guaranteed bandwidth.
? Which service for the sales offices?
+ E-Tree with the data centre as root
- E-LAN
- One E-Line between two offices
- None is suitable
= Leaves cannot reach each other.
? How do VLAN 10 and 20 survive the provider’s network unchanged?
+ The provider adds its own outer tag
- The provider also uses VLAN 10 and 20 for all customers
- The tags are replaced by MAC addresses
- They cannot survive
= Q-in-Q transports the customer’s tags untouched.
? What should stand at each site between LAN and provider?
+ A router, so that broadcasts and loops stay local
- A hub
- A second DHCP server
- Nothing, the LAN is connected directly :: Then all sites would share one fault domain.
= Separate broadcast domains limit faults to one site.

%% ethernet-design | Designing an Ethernet LAN | From requirements to ports and optics.
== port-plan | Counting ports, power and uplinks | 13
@goals
- Draw up a port and PoE plan with reserve
- Calculate the oversubscription of an uplink
- Size uplinks from expected traffic
@terms
- PoE: Power over Ethernet, supplies devices through the data cable
- PoE budget: total power a switch can deliver to all ports
- Oversubscription: ratio of access bandwidth to uplink bandwidth
- Uplink: connection of an access switch to the next higher layer
@theory
### First count
List per floor: workplaces, phones, access points, cameras, printers, building technology. Add **20–30 % reserve**. Then the power:

| Class | Name | At the switch port |
|---|---|---|
| 802.3af | PoE | 15.4 W |
| 802.3at | PoE+ | 30 W |
| 802.3bt | PoE++ | 60 or 90 W |

A switch with 48 PoE+ ports seldom supplies 48 × 30 W at the same time. What counts is its **PoE budget**, for example 740 W. Add up the actual demand: 30 phones × 7 W + 8 access points × 25 W = 410 W. That fits, with room for growth.
### Then divide
48 ports at 1 Gbit/s can request 48 Gbit/s in theory. An uplink with 10 Gbit/s results in an **oversubscription** of 48 : 10, i.e. about 5 : 1. That is intentional: offices rarely use everything at once. Common guidelines:

- access → distribution: up to 20 : 1
- distribution → core: up to 4 : 1
- storage and data centre: 1 : 1 to 3 : 1

Measured values beat guidelines. If the existing uplink reaches 60–70 % at peak times, plan the next step.
### Two uplinks
Each access switch gets **two uplinks**, if possible to two different devices and over two different risers. Together they provide bandwidth and survive a single failure. After a failure, the remaining link must be able to carry the load alone; otherwise the redundancy exists only on paper.
@example The forgotten watts
A company replaces its phones with models with a colour screen and at the same time installs 12 new access points. On Monday the last eight devices do not start. All ports are fine, but the switch has reached its limit of 370 W and refuses further power. Nobody had added up the watts. A second power supply solves it.
@check
?input 24 phones at 7 W and 6 access points at 25 W. How many watts of PoE budget are needed?
+ 318
= 168 + 150.
?input 48 ports at 1 Gbit/s, two active uplinks at 10 Gbit/s. What is the oversubscription, as x in “x : 1”?
+ 2.4
= 48 / 20 = 2.4.
? Two uplinks with 10 Gbit/s each are loaded with 8 Gbit/s each. What is the problem?
+ If one fails, 16 Gbit/s do not fit on the other
- Nothing, 80 % is ideal
- The uplinks must have half duplex
- Two uplinks are forbidden
= For real redundancy the total load must fit on the remaining link.

== acceptance | Acceptance and documentation | 11
@goals
- Define tests that prove the quality of an installation
- Plan a VLAN and naming scheme that strangers understand
- Name the documents that belong to a handover
@terms
- Acceptance test: agreed checks before the installation is taken over
- Certification: measurement of a cable against the limits of its category
- As-built: documentation of what was really built
@theory
### Decide before, test after
An acceptance criterion must be measurable and agreed **before** the work begins. “The network works well” is no criterion. Better:

- Every copper link is certified to Cat 6A, with a protocol per socket.
- Every fibre has a measured loss below the calculated value.
- Every port reaches its planned speed, with zero CRC errors after one hour under load.
- When an uplink is unplugged, connections continue after at most 5 seconds.
- Every access point receives its full PoE power.

The **failure test** is the most valuable and the one most often left out: pull the plug on the first uplink, on the power supply, on a whole distribution switch. If you do not test it, the first real failure will.
### Names that speak
`BER-02-SW-01`: Berlin, second floor, switch 1. Everyone understands it at once. The same applies to ports (`uplink BER-CORE-1 Te1/1/4`), cables (the same number on both ends) and VLANs (the same number for the same purpose at all sites).
### What belongs to the handover
1. A physical plan: racks, rooms, cable routes, socket numbers
2. A logical plan: VLANs, subnets, uplinks
3. A port list with connected device
4. Measurement protocols
5. Configurations as files, serial numbers, support contracts

Documentation describes what **is**, not what was planned. After two years without maintenance it does more harm than good, so updating it belongs to every change.
@example The test nobody wanted
On acceptance day the customer insists on switching off one of the two core switches. The contractor assures that it is unnecessary. When it is switched off, half the building goes dark: both uplinks of the west wing lead to the same switch. The error is corrected in twenty minutes, on a Friday afternoon with everybody present, not on a Monday morning.
@check
? Which criterion is suitable for an acceptance?
+ When one uplink is unplugged, a running ping is interrupted for at most 5 seconds
- The network should be fast
- The users are satisfied :: Desirable, but neither measurable nor testable on the day.
- The switches are modern
= Measurable, testable, agreed beforehand.
? Why test the failure of a core switch during the acceptance?
+ Redundancy that has never been tested often does not work
- To clear the MAC tables
- Because switches need a restart every month
- To save electricity
= Wrong cabling stays invisible as long as everything is running.
? What does “as-built” documentation describe?
+ The state that was really built
- The original offer
- The wishes of the users
- The history of Ethernet
= Plan and reality differ in every project.

== challenge | Challenge: three floors | 12
@text
A building with three floors is to be equipped. Per floor: 60 workplaces (1 Gbit/s), 60 phones (7 W, PC connected through the phone), 10 access points (25 W, 2.5 Gbit/s), 6 cameras (12 W). The distribution room is in the basement, 90 m of cable route to the third floor. You plan 25 % reserve on ports.
@quiz
?input How many occupied ports per floor? (A PC behind a phone shares its port.)
+ 76
= 60 + 10 + 6.
?input With 25 % reserve: how many ports per floor at least?
+ 95
= 76 × 1.25 = 95, so two switches with 48 ports each.
?input How many watts of PoE per floor?
+ 742
= 60 × 7 + 10 × 25 + 6 × 12 = 420 + 250 + 72.
? What do you choose for the uplinks to the basement?
+ Two fibre links with 10 Gbit/s per switch over separate routes
- One copper cable with 1 Gbit/s
- Wi-Fi between the floors
- One DAC cable of 90 m :: DAC ends at a few metres.
= Enough bandwidth, insensitive to interference and redundant.
? Which switch ports do the access points need?
+ 2.5GBASE-T with PoE+
- 100BASE-TX without PoE
- 10GBASE-SR
- 1000BASE-T with PoE of 15.4 W :: 25 W exceed this class, and the speed would be too low.
= Multi-gigabit for the speed, 802.3at (30 W) for the power.

%% exam | Ethernet & MAC Addressing: final assessment
? What decides whether the field after the addresses is a type or a length?
+ Its value: from 1536 it is a type
- Its position in the frame
- The FCS
- The colour of the cable
= Up to 1500 length, from 0x0600 type.
? Which address is a locally administered unicast address?
+ 0A:11:22:33:44:55
- 01:00:5E:00:00:FB
- 00:1A:2B:3C:4D:5E
- 33:33:00:00:00:01
= Second digit A: U/L bit 1, I/G bit 0.
?input What is the MAC address of the group 239.200.3.7? (01:00:5E:…)
+ 01:00:5E:48:03:07
= 200 − 128 = 72 = 0x48.
? A link has late collisions on one side and CRC errors on the other. Diagnosis?
+ Duplex mismatch
- MTU mismatch
- Broadcast storm
- Wrong VLAN
= The half-duplex side sees collisions, the full-duplex side truncated frames.
? Output drops are rising, CRC errors are zero. What is the cause?
+ Too much traffic for the outgoing port
- A dirty fibre connector
- A forged MAC address
- A missing querier
= Intact frames are dropped from a full queue.
?input Which size after ping -f -l tests a 9000-byte packet?
+ 8972
= 9000 − 28.
? Large transfers hang, ping and login work. What do you check first?
+ The MTU on the path
- The DNS zone
- The OUI
- The screen resolution
= Small packets pass, large ones disappear.
?match Match the standard and its use.
+ 10GBASE-T -> twisted pair up to 100 m
+ 10GBASE-SR -> multi-mode in the building
+ 10GBASE-LR -> single-mode over kilometres
+ 25GBASE-CR -> short copper in the rack
= The suffix names the medium.
? Why does a stream stop after some minutes when IGMP snooping is active without a router?
+ There is no querier to refresh the memberships
- The switch forgets its IP address
- The MAC address of the group changes
- The TTL of the frame expires :: Ethernet frames have no TTL.
= Memberships expire without queries.
? What does a rising pre-FEC error rate with zero uncorrectable blocks indicate?
+ The link still works but is losing its reserve
- The link has already failed
- FEC is switched off
- A duplex mismatch
= Act on the trend before the correction no longer suffices.
?input Transmit power −1 dBm, total loss 6 dB. Received power in dBm?
+ -7
+ −7
= −1 − 6 = −7.
? 48 ports at 1 Gbit/s, one uplink of 10 Gbit/s. Which oversubscription results?
+ 4.8 : 1
- 1 : 4.8
- 48 : 1
- 10 : 1
= 48 / 10.
? What does Q-in-Q achieve?
+ Customer VLANs cross the provider’s network unchanged
- Two switches share one MAC address
- Frames are encrypted twice
- Collisions are avoided
= The provider adds an outer tag.
? A PC negotiates only 100 Mbit/s although both sides can do 1 Gbit/s. First suspicion?
+ A broken wire pair in the cable
- A full MAC table
- A wrong gateway
- Too small a PoE budget
= Gigabit needs all four pairs.
? Which statement about MAC filters is right?
+ They offer hardly any protection, since addresses can be copied
- They replace WPA3
- They block random addresses for all time
- They work only on routers
= Addresses are visible in every frame.

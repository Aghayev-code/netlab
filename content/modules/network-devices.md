%% end-devices | End Devices and Network Adapters | Where the network begins: inside the host.
== network-adapter | The network interface card | 12
@goals
- Describe what a network adapter does when sending and receiving
- Explain how an adapter decides whether to accept a frame
- Interpret link lights and negotiated speed
@terms
- NIC: network interface card (network adapter), the hardware that connects a host to a medium
- Auto-negotiation: automatic agreement of both link partners on speed and duplex mode
- Promiscuous mode: an adapter setting in which all frames are passed on, not only its own
- Driver: software through which the operating system controls the adapter
@theory
### The border between software and signal
The network adapter sits exactly between two worlds. Above it are the operating system and its packets, below it are voltages, light or radio waves.

**When sending** it:
1. takes a packet from memory,
2. adds the Ethernet header with source and destination MAC,
3. calculates a checksum (FCS) and appends it,
4. converts the bits into signals.

**When receiving** it does the reverse, and also checks: does the checksum match, and is the frame for me?
### Accept or ignore?
An adapter normally passes a frame to the operating system in only three cases: the destination is its own MAC address, the broadcast address, or a multicast group it has joined. It discards everything else in hardware without disturbing the processor.

In **promiscuous mode** it passes on everything it hears. Analysis programs such as Wireshark use this. But on a switch there is little foreign traffic to hear in the first place, since the switch delivers unicast frames only to the right port.
### Speed and lights
When a cable is plugged in, both ends exchange their capabilities and choose the best common mode: **auto-negotiation**. A 1 Gbit/s adapter on a 100 Mbit/s port therefore runs at 100.

| Observation | Likely meaning |
|---|---|
| No light at all | No link: cable, port or partner is off |
| Steady light | Link is up, no traffic at the moment |
| Flickering | Traffic |
| Lower speed than expected | Old partner, or a damaged wire pair (gigabit needs all four) |

What the colours stand for differs between manufacturers. When in doubt, check the manual.
@example The slow workstation
A video editor’s workstation reaches only 11 MB/s when copying. The adapter shows “100 Mbit/s” although both sides support a gigabit. The patch cable was pinched under a desk leg and one pair is broken. Fast Ethernet needs only two pairs and keeps working; gigabit needs four. A new cable costs three euros and makes the copy ten times faster.
@check
? On a hub, a frame reaches the adapter of PC C, but is addressed to the MAC of PC B. What does C’s adapter do in normal mode?
- It forwards it to B, for whom it is meant :: An end device does not forward.
+ It discards the frame in hardware
- It answers with an error message to A :: Nobody is told about it.
- It passes it to the browser all the same :: The browser only gets what is meant for this PC.
= Only frames to the own MAC, broadcast and joined multicast groups are passed up.
? A gigabit PC on a gigabit switch negotiates only 100 Mbit/s. What do you check first?
- The IP address of the PC :: Speed is negotiated long before IP plays a role.
- The DNS server of the network :: It knows nothing of cables.
+ The cable and its four pairs
- The size of the hard disk :: It has no influence on the link.
= 1000BASE-T uses all four pairs, 100BASE-TX only two.
?order Order the adapter’s steps when sending.
+ Take the packet from memory
+ Add the Ethernet header
+ Calculate and append the checksum
+ Send the bits as signals
= The checksum covers the header as well, so it is calculated after the header has been added.

== host-types | Clients, servers and things | 10
@goals
- Compare the network needs of clients, servers and IoT devices
- Justify fixed addresses and redundant links for servers
- Name the risks of badly maintained IoT devices
@terms
- IoT: Internet of Things, networked everyday and industrial devices such as cameras and sensors
- NIC teaming (bonding): combining several adapters for more capacity or resilience
- Virtual machine: a software computer that shares the physical hardware with others, including the network adapter
@theory
### Same protocols, different needs
| | Client | Server | IoT device |
|---|---|---|---|
| Starts connections | Yes | Mostly answers | Often reports by itself |
| Address | DHCP | Fixed or reserved | DHCP, often reserved |
| Connection | One cable or Wi-Fi | Two or more links | Wi-Fi, PoE or low-power radio |
| If it fails | One person affected | Many affected | A function is missing, often unnoticed |
| Updates | Automatic | Planned | Often forgotten |
### Servers
Many users depend on a server. It therefore typically has:

- a **fixed address**, so that clients and DNS entries can rely on it,
- two or more adapters as a **team**, connected to different switches if possible,
- a separate management port with which it can be controlled even when the operating system has crashed.

One physical server now often runs dozens of **virtual machines**. Each has its own MAC and IP address. A software switch inside the host connects them with the physical adapter. So a switch port may well show twenty MAC addresses without anything being wrong.
### Things
Cameras, door locks, sensors and televisions are full network hosts, but their owners do not think of them as computers. Default passwords stay in place, updates stop after two years. In 2016 the Mirai botnet used hundreds of thousands of such devices for attacks.

The answer is not to ban them but to **separate** them: their own network segment, access only to what they need, and an inventory with a responsible person.
@example The aquarium
In a widely reported incident of 2017, attackers entered a casino through the networked thermometer of an aquarium, and from there reached internal data. The thermometer had no reason to talk to any internal system. A separate network with access only to the manufacturer’s service would have stopped them there.
@check
? Why do servers usually get fixed addresses?
- Servers cannot use DHCP for technical reasons :: They can; reservations are even common.
- Fixed addresses are faster than leased ones :: The address has no influence on the speed.
- Only fixed addresses can be encrypted :: Encryption does not depend on the kind of address.
+ So that everybody finds them again
= Whoever is supposed to be found must not move unexpectedly.
? A switch port shows 14 MAC addresses. A virtualisation host is connected. How do you judge this?
+ Normal: every virtual machine has a MAC of its own
- An attack: no port ever has more than one address :: Without the virtualisation host it would be suspicious.
- A defect: the switch mixes up the addresses of its ports :: It has learned them correctly.
- A defect: the adapter of the host is sending random addresses :: They belong to machines that really exist.
= Virtual machines appear on the network as separate hosts.
? Which measures suit twenty new IP cameras? Choose all that apply.
- Granting access from the whole Internet :: Then strangers look through them, too.
+ A separate network segment
+ Changing the default passwords
- Placing them beside the payroll server :: A hijacked camera would then have a short way.
= Separation limits the damage, and changed passwords prevent the simplest attacks.

== challenge | Challenge: diagnose at the network socket | 8
@text
You are called to four desks one after another. Before you change anything, form a hypothesis for each observation:

- **Desk 1:** no link light on PC or switch
- **Desk 2:** link light on, speed 100 Mbit/s, otherwise everything works
- **Desk 3:** link light on, `ipconfig` shows 169.254.x.x
- **Desk 4:** an analysis program shows only the PC’s own traffic plus broadcasts, although “promiscuous mode” is on
@quiz
?match Match each desk with the most plausible explanation.
+ Desk 1 -> Physical break: cable, socket or switched-off port
+ Desk 2 -> Damaged wire pair or old link partner
+ Desk 3 -> Link present, but no DHCP answer
+ Desk 4 -> No fault: the switch only delivers relevant frames
= Working from the light to the address separates the physical layer from configuration.
? What is the quickest way to test the hypothesis for desk 2?
- Reinstall the operating system of the PC :: This takes an hour and does not touch the cable.
- Assign a fixed IP address and restart it :: This does not influence link speed.
+ Swap the patch cable and read the speed
- Restart the DNS server and try it again :: Names are not the problem.
= Change one thing, then measure. The cable is the cheapest and most probable cause.
? A server has two adapters that are connected as a team, both to the same switch. Which failure is *not* covered?
- Failure of one of the adapters :: The second adapter takes over.
- A cable that has been cut :: The second cable takes over.
- Failure of a single switch port :: The second port takes over.
+ Failure of the switch
= Redundancy only helps against failures that do not affect both paths. Better: two switches.

%% hubs | Repeaters, Hubs and Collisions | Obsolete devices that explain why modern ones work as they do.
== repeaters-hubs | Regenerate and repeat | 11
@goals
- Explain what repeaters and hubs do with a signal
- Define collision domain and say which devices divide it
- Give reasons why hubs have disappeared
@terms
- Repeater: a device that regenerates a signal and sends it on, without understanding it
- Hub: a repeater with many ports
- Collision: two signals overlap on a shared medium and destroy each other
- Collision domain: the area in which simultaneous transmissions collide
@theory
### Repeaters: more distance
A signal weakens over distance. A **repeater** receives it before it becomes unreadable, restores the original shape and sends it on. It works purely with signals. It knows no addresses and no frames. Today the principle lives on in fibre links, media converters and, with restrictions, in Wi-Fi repeaters.
### Hubs: a repeater with many exits
A **hub** repeats each incoming signal out of *all* other ports. That has three consequences:

1. **Shared capacity.** All devices share 10 or 100 Mbit/s.
2. **Half duplex.** Only one device may send at a time.
3. **No confidentiality.** Every device receives everything.

::flow net=hub from=A to=C | Watch the deliveries: every message reaches everyone.
### Collision domains
If two devices send at the same moment, their signals overlap and both messages are lost: a **collision**. All devices whose signals can collide form a **collision domain**. A hub *extends* it, a switch *divides* it.

| Device with 8 ports, one PC each | Collision domains |
|---|---|
| Hub | 1 |
| Switch | 8 |

With a full-duplex switch link, sending and receiving use separate wire pairs. Collisions are then impossible, and the term survives mainly in textbooks, exams and Wi-Fi.
@example The museum piece in the conference room
Under a conference table someone finds a small box with eight ports. As soon as more than three people work there, everything becomes slow. The label says “10/100 Dual Speed Hub”. Eight people share 100 Mbit/s, one sender at a time. A gigabit switch for 20 euros gives each one a full gigabit in both directions.
@check
?input How many collision domains does a hub with 12 connected PCs have?
+ 1
= A hub joins all ports into a single collision domain.
?input A switch has 5 PCs and one hub connected. 4 PCs are attached to the hub. How many collision domains are there in total?
+ 6
= Each switch port is one: five for the PCs, plus one for the port with the hub and everything on it.
? What distinguishes a hub from a switch?
+ A hub repeats without reading
- A hub has more ports than a switch :: There are both in all sizes.
- A hub only works with optical fibre :: Most of them were made for copper.
- A hub encrypts the data of the users :: On the contrary, everybody can read along.
= The hub works at the level of signals (layer 1), the switch evaluates MAC addresses (layer 2).

== csma | Listen before you speak: CSMA | 11
@goals
- Explain CSMA/CD step by step
- Explain why Wi-Fi uses CSMA/CA instead
- Recognise late collisions as a sign of a fault
@terms
- CSMA/CD: carrier sense multiple access with collision detection, the access method of half-duplex Ethernet
- CSMA/CA: the same with collision *avoidance*, used in Wi-Fi
- Backoff: random waiting time after a collision
- Jam signal: a short signal that makes sure everyone notices the collision
@theory
### Rules for a conversation without a chairperson
Imagine a group on a phone conference. Nobody chairs it, and still it works, because everybody follows the same rules: listen, speak when it is quiet, stop if two begin together, wait a moment, try again. This is exactly **CSMA/CD**:

1. **Carrier sense**: is somebody sending? If so, wait.
2. **Send** when the medium is free, and listen at the same time.
3. **Collision detected?** Stop and send a jam signal.
4. **Backoff**: wait a random time. After each further collision, the range of possible waiting times doubles.
5. Start again. After 16 attempts, give up.

Randomness is the key. If both waited equally long, they would collide again and again.
### Why 64 bytes?
A sender must still be sending when the collision signal returns from the far end; otherwise it would believe that all went well. That results in the minimum size of an Ethernet frame: **64 bytes**. Shorter content is filled up (padding). The rule outlived its reason: full-duplex links know no collisions, yet the minimum still applies.

A collision after the first 64 bytes is a **late collision**. It must not occur in a correct network, and points to a duplex mismatch or excessive cable length.
### Wi-Fi cannot listen while speaking
A radio station’s own transmission drowns out everything else, so it cannot detect a collision. And two stations at opposite ends of the room may not hear each other at all (*hidden node*). Wi-Fi therefore *avoids* collisions:

- It waits a random time **before** sending as well.
- Every received unicast frame is confirmed by an acknowledgement. No acknowledgement means: send again.
- Optionally the airtime is reserved first (RTS/CTS).

This caution costs time. It is one reason why the real data rate in Wi-Fi is often only half of the advertised one.
@example Errors only when it matters
A camera link shows no problems when idle, but under load the counter for *late collisions* on the switch rises. The camera was fixed to 100 Mbit/s full duplex, the switch port had fallen back to half duplex. The camera sends whenever it wants, the switch considers this a collision. Setting both to automatic solves it.
@check
?order Order the steps of CSMA/CD.
+ Listen whether the medium is free
+ Send and keep listening
+ On a collision, stop and send a jam signal
+ Wait a random time
+ Try again
= The random wait prevents both senders from colliding immediately again.
? Why does Wi-Fi avoid collisions instead of detecting them?
- Radio signals pass through each other without colliding :: They do collide; that is why access must be coordinated.
+ While sending, a station is deaf to the others
- A separate cable is used to detect the collisions :: There is no such cable.
- Wi-Fi devices always send and receive in full duplex :: Wi-Fi is half duplex.
= The own signal is far stronger than any received one. Missing acknowledgements replace detection.
? The port statistics of a switch show many *late* collisions. What do you suspect?
- Too many DNS queries of the users :: They only take up a little bandwidth.
- Normal operation at high load :: Late collisions are never normal.
- A wrong default gateway on a PC :: This is a matter of layer 3.
+ A duplex mismatch
= Within a correctly built segment, collisions occur during the first 64 bytes or not at all.
@practice Compare hub and switch | flow net=hub from=A to=C
Send several pings through the hub. Then compare with the switch simulation you know from module 1.
? You send the ping from A to C twice. Does the hub deliver more selectively the second time?
- Yes, it has learned the address of C :: Learning is what a switch does.
- Yes, but only the frames of A :: It does not distinguish between senders.
+ No, it never learns anything
- No, it does not deliver anything now :: It repeats as before.
= A hub has no memory and no table.
? How often does a frame appear on PC B’s cable when A pings C once (request and reply, ARP already done)?
+ Twice
- Not at all :: It would be so with a switch that has learned the addresses.
- Only once :: The reply passes by, too.
- Four times :: There are only a request and a reply.
= B receives a copy of the request and a copy of the reply. Capacity is wasted, and B could read along.

== challenge | Challenge: replace the last hub | 8
@text
A print shop still runs 10 PCs on a 100 Mbit/s hub. The hub is connected to port 1 of a switch; ports 2 to 5 hold a server and three printers. The owner asks whether replacing the hub with a gigabit switch is “really worth it”.
@quiz
?input How many collision domains exist today?
+ 5
= One for port 1 with the hub and its ten PCs, plus four for ports 2 to 5.
? If all ten PCs copy at the same time, what does each get on average at best today?
- 100 Mbit/s :: That is the total for all of them together.
- 1 Gbit/s :: The hub only manages 100 Mbit/s.
+ Under 10 Mbit/s
- 50 Mbit/s :: That would apply to two PCs.
= 100 Mbit/s divided by ten, minus losses from collisions and waiting times.
? Which advantages does the switch bring? Choose all that apply.
- Every PC receives a new IP address :: Addresses come from DHCP or by hand.
+ Full duplex for each PC
- Broadcasts no longer exist at all :: A switch still floods broadcasts within the VLAN.
+ Third parties no longer get the traffic of two PCs
= Dedicated links remove collisions and shared capacity. Broadcasts remain; they are a matter for VLANs and routers.
? A colleague wants to keep the hub “for capturing packets”. When is that justifiable?
- Always, because a hub is more secure than a switch :: Everybody can read along on it.
- Never, because a hub blocks programs for analysis :: It passes on everything.
- Only if the hub is protected by a password :: Hubs do not have any settings.
+ Rarely: a switch can mirror a port
= Port mirroring copies traffic to an analysis port without slowing down everybody.

%% switches | Switches | The workhorse of every LAN: learning, forwarding, flooding.
== mac-learning | How a switch learns | 14
@goals
- Explain how a switch fills its MAC address table
- Predict whether a frame is forwarded, flooded or filtered
- Read a MAC address table
@terms
- MAC address table: the switch’s list of which MAC address was seen on which port
- Flooding: sending a frame out of all ports of the VLAN except the one it came from
- Unknown unicast: a frame to a single address that is not (yet) in the table
- Ageing time: how long an entry survives without new traffic, often 300 seconds
@theory
### Learn from the source, decide by the destination
A new switch knows nothing. Nobody configures which device is where; it learns by watching. For every frame it does two things:

1. **Learn**: note the *source* MAC address together with the port on which the frame arrived.
2. **Decide**: look up the *destination* MAC address in the table.

| Destination | Action |
|---|---|
| Known, on another port | **Forward** only to that port |
| Known, on the same port | **Filter**: do nothing |
| Unknown | **Flood** to all other ports |
| Broadcast | **Flood** to all other ports |

Note that a switch never learns from the destination address. It cannot know where a device is that has not yet spoken.
### Watch it happen
::flow net=lan from=A to=C table=SW1 | The table of SW1 is shown next to the network. Send A → C, then again. What is different?

The first time, the ARP request is flooded because it is a broadcast. The switch learns A. When C answers, it learns C. From now on, the conversation runs between two ports only, and B and D no longer notice it.
### Ageing and moving
Entries expire after a period without traffic, typically **300 seconds**. If a device is unplugged and connected to another port, the switch overwrites the entry with the first frame from there. That is why a laptop works immediately after moving, as long as it sends something.

If the *same* MAC address keeps jumping between two ports (**MAC flapping**), something is wrong: a loop between switches, or two devices with the same address.
@example Which port is the printer on?
An undocumented switch has 48 ports in use. You need the port of a printer with the IP 10.0.5.40. Ping it from your PC, read its MAC from `arp -a`, and then search for this MAC in the switch’s table: `show mac address-table`. The line shows port 31. Two commands instead of pulling 48 cables.
@check
? A frame from A (port 1) to C arrives. The table contains only B on port 2. What does the switch do?
- It learns C on port 1 and floods the frame to all ports :: It learns the source, not the destination.
+ It learns A on port 1 and floods the frame to the others
- It discards the frame, because C is not in its table yet :: Unknown destinations are flooded, not discarded.
- It sends the frame to port 2, as only this one is known :: B is behind port 2, not C.
= Learning uses the source, deciding uses the destination.
? From which field of a frame does a switch learn?
- The destination MAC address :: It uses this one for the decision.
- The source IP address :: An ordinary switch does not look at IP addresses.
+ The source MAC address
- The checksum at the end :: It only shows whether the frame is undamaged.
= The sender is demonstrably at the port where the frame arrived.
? A switch keeps reporting that the same MAC address moves between ports 3 and 17. What does this suggest?
+ A loop or a duplicate MAC address
- Normal ageing of the entries :: Ageing removes entries, it does not make them jump.
- A wrong entry in the DNS server :: The switch knows no names.
- A printer that has run out of paper :: It keeps its port nevertheless.
= A device is normally on one port. Constant changes mean its frames arrive by two routes.
@practice Fill the table yourself | flow net=lan from=A to=B table=SW1
Start with **Clear tables**, so that the table is empty. Then send as described.
? After exactly one ping from A to B: how many entries does the table of SW1 have?
- 1 :: B has answered, so it has been learned as well.
- 4 :: C and D have not sent anything.
- 0 :: Every frame that passes teaches it something.
+ 2
= A was learned from the ARP request, B from its reply. C and D received the broadcast but stayed silent.
? Send A → B a second time without a reset. How many PCs receive the frames of this ping besides B?
- 2 :: The switch knows both addresses, and the ARP cache is filled too.
+ None
- 3 :: That would be a hub.
- 1 :: There is no reason why one of them should get it.
= Both addresses are in the table, so the switch forwards specifically.
? Now send C → A. What is the first thing that is flooded?
- The ping of C, because A is not known :: A is already in the table.
- The reply of A, because C is not known :: C has just been learned.
+ The ARP request of C, a broadcast
- Nothing, as all of the addresses are known :: The switch knows them, but C does not.
= C has not yet resolved A’s MAC address. Its broadcast goes to all ports, even though the switch already knows A.

== switch-types | Managed, unmanaged, Layer 3 | 11
@goals
- Compare unmanaged and managed switches
- Explain what VLANs and uplinks are for
- Read the key figures of a data sheet
@terms
- Managed switch: a switch that can be configured and monitored
- VLAN: virtual LAN, a logically separate network on shared switches
- Uplink: a port, often faster, that leads to other switches or a router
- Layer 3 switch: a switch that can also route between subnets
- PoE: Power over Ethernet, power supply through the network cable
@theory
### Plug in or manage
An **unmanaged** switch works out of the box and offers no settings. It suits a desk with three devices. A **managed** switch can be configured and provides:

- **VLANs**, which separate groups on the same device
- Per-port information: speed, errors, connected addresses
- Protection against loops (spanning tree)
- Port mirroring for analysis
- Access protection, for example 802.1X

As soon as other people depend on a switch, the ability to *look inside* is worth the extra price.
### VLANs in one paragraph
Every port of a managed switch is assigned to a VLAN. Frames, including broadcasts, never leave their VLAN. One device thus behaves like several separate switches. To get from one VLAN to another, traffic must pass a router, and there rules can be enforced. Module 10 covers the subject in depth; in this submodule’s challenge you will already use it.
### Reading a data sheet
| Figure | Meaning |
|---|---|
| 24 × 1G + 4 × SFP+ | 24 gigabit ports plus 4 slots for 10G uplinks |
| Switching capacity 128 Gbit/s | Total throughput: (24 × 1 + 4 × 10) × 2 = 128, thus non-blocking |
| MAC table 16 K | How many addresses can be learned |
| PoE budget 370 W | Power for *all* ports together |

A **Layer 3 switch** can additionally route between VLANs in hardware, very fast. It does not fully replace a router at the edge, since it often lacks functions such as NAT or VPN.
@example The PoE budget trap
A company connects 30 access points at 25 W each to a 48-port PoE switch with a budget of 370 W. The first 14 start; the fifteenth stays dark. All ports support PoE, but 30 × 25 W = 750 W exceeds the total budget. The data sheet would have said so. The solution is a stronger power supply or a second switch.
@check
? What does a managed switch offer that an unmanaged one does not? Choose all that apply.
+ VLANs
- Learning of MAC addresses :: Every switch does this.
+ Error counters per port
- Full duplex at every port :: Unmanaged switches support this too.
= Learning, forwarding and full duplex are basic functions. Configuration and insight are the difference.
?input A PoE switch has a budget of 240 W. How many cameras with 15 W each can it supply at most?
+ 16
= 240 ÷ 15 = 16. A reserve is advisable in practice.
? Two PCs are in different VLANs on the same switch, no router exists. Can they communicate?
- Yes, because they are on the same device :: Physical proximity plays no role.
- Yes, but only by means of broadcast :: Broadcasts in particular stay in their VLAN.
- Yes, if they have the same IP address :: That would only be one fault more.
+ No, not without a router
= To move between VLANs, traffic needs a routing device.

== challenge | Challenge: separate staff and guests | 16
@lab staff-guest-vlan

%% routers | Routers | The devices that join networks, and the decision they make for each packet.
== router-role | What a router does | 13
@goals
- Describe the way of a packet through a router
- Compare router and switch
- Explain why each router interface belongs to a different network
@terms
- Router: a device that forwards packets between networks on the basis of IP addresses
- Routing table: the router’s list of known networks and how to reach them
- Next hop: the next router on the way to the destination
- Broadcast domain: the area a broadcast reaches; routers form its border
@theory
### Border between networks
A switch connects devices *within* a network. A **router** connects *networks*. Each of its interfaces belongs to a different network and has its own IP address there. For the hosts of that network, this address is the **default gateway**.

| | Switch | Router |
|---|---|---|
| Decides by | MAC address | IP address |
| Table filled by | Watching traffic | Connected networks, configuration, routing protocols |
| Unknown destination | Floods | Discards |
| Broadcast | Floods | Does not forward |
| Changes the frame | No | Replaces the frame, lowers the TTL |

The third row is an important difference in character. A switch that is unsure asks everybody. A router that is unsure says no.
### The way of a packet
1. The frame arrives. Is it addressed to the router’s MAC? If not, ignore it.
2. Remove the frame, read the destination IP address.
3. Decrease the TTL by one. If it reaches 0: discard and report to the sender.
4. Search the routing table for the best matching entry.
5. Find out the MAC address of the next hop (ARP), if necessary.
6. Build a new frame and send it out of the chosen interface.

::flow net=two-subnets from=PC1 to=SRV1 | Follow these six steps in the log while a ping crosses R1.
### Hub, switch and router from the inside
Three grey boxes, and from the outside hardly any difference. The difference is how far they **read** and what they **change**:

::framepath device=router | Go through the router step by step, then the switch and the hub. Changed values are coloured.

The hub reads nothing. The switch reads the Ethernet header and leaves it as it is. The router removes it, decides by the IP header and writes a **new** Ethernet header. That is why you never see the MAC address of a distant server in your own network.

### One network per interface
Beginners like to give two interfaces of a router addresses in the same network. A router refuses that: if 192.168.1.0/24 were on the left *and* on the right, it could not decide where to send a packet for 192.168.1.50. Different interfaces, different networks: this rule makes planning simple.
@example Quiet in the building
A university had its dormitory in one single network with 2000 devices. Every ARP request, every search for a printer reached all of them, and a loop caused by one student took down everyone. Routers now divide the building into networks of 200 devices each. Broadcasts and mistakes remain on one floor.
@check
? A router receives a packet for a network that is not in its table, and it has no default route. What does it do?
- It floods the packet to all of its interfaces :: That would be how a switch reacts.
+ It discards it and normally reports this
- It sends it back unchanged to its sender :: The sender only gets a message.
- It keeps it until a route appears :: Routers do not wait for routes.
= Without a matching route there is no forwarding. The sender sees “destination net unreachable”.
? Which of these does a router change when forwarding (without NAT)? Choose all that apply.
- Destination IP address :: It names the goal of the journey.
+ Source and destination MAC
+ TTL
- Port numbers :: They belong to the programs at both ends.
= The frame is rebuilt for the next link, the TTL decreases. Addresses and ports of the end points stay.
?input A router connects 4 networks with a switch in each. How many broadcast domains are there?
+ 4
= Each router interface borders one broadcast domain.

== routing-decision | Reading a routing table | 14
@goals
- Read connected routes, static routes and the default route
- Apply the longest-prefix rule
- Explain why the way back needs a route too
@terms
- Connected route: arises automatically when an interface has an address and an active link
- Static route: a route entered by hand
- Default route: 0.0.0.0/0, matches any destination not listed more precisely
- Longest prefix match: the most precise matching entry wins
@theory
### Three kinds of entries
```
C    192.168.10.0/24   is directly connected, g0/0
C    10.0.0.0/30       is directly connected, g0/1
S    192.168.20.0/24   [1/0] via 10.0.0.2, g0/1
S*   0.0.0.0/0         [1/0] via 10.0.0.2, g0/1
```

- **C**, connected: the router is itself a member of this network.
- **S**, static: an administrator specified who to pass the packet to.
- **S\***, the default route: “everything else that way”.

The larger the network, the less you want to enter by hand. Then routers exchange their knowledge with routing protocols (module 12).
### The most precise entry wins
Several entries may match a destination. The router takes the one with the **longest prefix**, meaning the most precise description. Example with three entries:

| Entry | Next hop | Matches 10.1.5.9? |
|---|---|---|
| 0.0.0.0/0 | A | Yes, matches everything |
| 10.1.0.0/16 | B | Yes |
| 10.1.5.0/24 | C | Yes, most precisely |

The packet goes to C. The order in the table does not matter. Compare it to directions: “Italy” is correct, “Rome” is better, “Via Appia 12” is best.
### Think there and back
Routing is decided anew for each packet and **for each direction**. If the way there works but a router on the way back lacks a route, ping reports “timed out”, although the request did arrive. That is why you always check both directions.

::terminal net=internet dev=R1 | Try `show ip route` on R1, then `ping 198.51.100.7`. R2 and R3 have tables of their own.
@example The forgotten return route
A technician connects a new warehouse: the route to 172.16.2.0/24 is set at headquarters. Pings time out. An hour of cable testing follows. In fact every ping reached the warehouse; the router there knew nothing of the headquarters’ network and discarded the replies. One line on the second router was missing.
@check
? Table: 0.0.0.0/0 → A, 172.16.0.0/16 → B, 172.16.8.0/24 → C. Where does a packet for 172.16.9.1 go?
- C :: 172.16.8.0/24 covers only 172.16.8.x.
- A :: The default route is only used if nothing more precise matches.
- Nowhere :: Two entries match.
+ B
= Matches are /0 and /16. The /16 is more precise.
? How does a connected route come into being?
+ From an interface with an address and a link
- By an entry of the administrator with a next hop :: That is a static route.
- By a broadcast of the other routers in the network :: Broadcasts do not create connected routes.
- By a question to the DNS server about the network :: The DNS translates names.
= The router belongs to the network and therefore knows it is directly reachable.
? A pings B. B receives the request, but A sees “timed out”. Which cause fits?
- A has no default gateway for other networks :: Then the request would not have left A.
- The network cable of B has been cut :: Then B would not have received the request.
+ A router behind B has no route back to A
- The first router of A has no route to B :: The request has arrived.
= The way there demonstrably works. The reply is lost.
@practice Read a real table | terminal net=internet dev=R1
Work on R1 with `show ip route` and `show ip interface brief`.
?input How many connected networks (C) does R1 have?
+ 2
= 192.168.1.0/24 on the inside and 203.0.113.0/30 towards R2.
?input Which next hop does R1 use for 198.51.100.0/24?
+ 203.0.113.2
= The static route points to R2’s address on the shared /30 link.
? What would R1 do with a packet for 8.8.8.8?
- Send it to 203.0.113.2, its only neighbour :: A router does not guess. Without an entry it does not forward.
- Send it out of all its interfaces :: Only switches flood.
- Answer it itself in the name of the target :: It does not have this address.
+ Discard it: no route matches
= This R1 has no entry 0.0.0.0/0. A default route would be the right addition in a real network.

== challenge | Challenge: connect two subnets | 18
@lab connect-subnets

%% access-points | Wireless Access Points | The bridge between radio and cable.
== ap-role | What an access point does | 12
@goals
- Explain the role of an access point as a bridge
- Define SSID, BSSID and association
- Tell an access point from a wireless router
@terms
- Access point (AP): a device that connects wireless clients to a wired network
- SSID: the visible name of a wireless network
- BSSID: the MAC address of a particular radio cell
- Association: the registration of a client with an access point
@theory
### Two media, one network
An **access point** receives Wi-Fi frames, translates them into Ethernet frames and passes them on to the cable, and vice versa. It works like a switch whose clients are attached by radio: it knows which MAC addresses are in its cell, and floods broadcasts in both directions.

It does *not* form a new network. A laptop on Wi-Fi gets its address from the same DHCP server as the PC on the cable. The access point itself needs an IP address only for its own administration.
### How a client joins
1. **Discover**: the AP sends its SSID about ten times per second (*beacon*), or the client asks for it.
2. **Authenticate and associate**: the client registers with the AP.
3. **Key exchange**: with WPA2 or WPA3, both prove that they know the passphrase, and derive fresh encryption keys, without sending the passphrase itself.
4. **IP configuration**: only now does DHCP begin.

If a connection fails, the stage at which it gets stuck tells you a lot: “wrong password” is stage 3, “connected, no Internet” is stage 4 or beyond.
### SSID and BSSID
Several access points in a building broadcast the *same* SSID. For the user it is one network. Each has its own **BSSID**, and the client decides for itself when to change to a stronger one (*roaming*).

The “Wi-Fi router” at home combines several devices in one case: router, switch, access point, usually firewall and DHCP server. In companies these are separate devices, so that each can be placed where it works best: the router in the rack, the access point on the ceiling.
@example Two DHCP servers
An employee brings his old Wi-Fi router from home for better reception and plugs it into the office network. Suddenly colleagues receive addresses such as 192.168.0.x and lose access to the server. The device brought its own DHCP server with it, and some PCs received its answer first. As a pure access point, without router and DHCP functions, it would have been harmless (though still not permitted).
@check
? A laptop is connected to the Wi-Fi, the passphrase was accepted, but it has no IP address. Which stage is affected?
- The discovery of the network name :: The laptop has obviously found it.
+ The address by DHCP
- The exchange of the keys :: The passphrase was accepted, so this worked.
- The radio signal itself :: Without a signal there would be no connection.
= The stages build on each other. What is reached proves that the ones before it worked.
? Three access points broadcast the SSID “Campus”. What distinguishes them for the client?
- Their passphrase :: It is the same within one network.
- Their default gateway :: They bridge into the same network.
+ Their BSSID
- Nothing at all :: Then no device could choose the nearest one.
= The BSSID is the MAC address of the respective cell.
? What role does an access point play for a DHCP request from a phone?
+ It passes the broadcast on to the cable
- It always answers the request by itself :: Only if it is a combined device with its own DHCP server.
- It blocks the broadcasts of all phones :: Then no phone would ever get an address.
- It converts the request into a DNS query :: These are two different services.
= As a bridge it forwards broadcasts in both directions.

== wireless-planning | Placing and controlling access points | 11
@goals
- Apply basic rules for channels, transmit power and placement
- Compare standalone and centrally managed access points
- Name the current Wi-Fi security standards
@terms
- Controller: a central instance that configures and monitors many access points
- Co-channel interference: neighbouring cells on the same channel share airtime
- WPA3: the current security standard for Wi-Fi
- Roaming: a client’s change from one access point to another
@theory
### More is not better
The intuitive solution for poor Wi-Fi is “more power”. It often makes things worse. The access point then reaches the phone, but the phone, with its small antenna, does not reach the access point. And neighbouring cells on the same channel have to wait for each other.

Better rules:

1. Many cells at moderate power rather than few at full power.
2. Neighbouring cells on **different channels**: at 2.4 GHz only 1, 6 and 11; at 5 GHz there is plenty of choice.
3. Cells overlap by about 15–20 %, so that clients can change without interruption.
4. Mount on the ceiling, in the room where people are, not above metal ducts or in the corridor.
5. Measure afterwards. Plans do not know what is inside the walls.
### Standalone, controller, cloud
One access point can be configured by hand. With forty this is hopeless: a changed passphrase would mean forty logins. A **controller**, as a device, as software or as a cloud service, distributes the configuration, coordinates channels and power, and shows where problems occur.
### Security in brief
| Standard | Assessment |
|---|---|
| Open, WEP, WPA | Do not use |
| WPA2 with AES | Acceptable, with a long passphrase |
| WPA3 | Current choice; protects better against guessing offline |
| WPA2/3 Enterprise | Each user has their own login (802.1X), for companies |

Hiding the SSID does not provide protection: devices that know the network reveal the name themselves. A separate **guest network** in its own VLAN, on the other hand, is effective.
@example The open-plan office
An office with 90 people has two access points at full power, both on channel 6. At 9 a.m. nothing works. After the redesign there are five access points on 5 GHz, on different channels, at reduced power. The total transmit power is *lower* than before, the capacity several times higher.
@check
? Two adjacent access points both use channel 6 at 2.4 GHz. What is the consequence?
- They double the data rate for their users :: This would need two different channels.
- They form a cable connection by themselves :: They do not cooperate at all.
- None, since their BSSIDs are different :: The air is shared nevertheless.
+ They share the airtime
= Same channel within hearing distance means: only one can send at a time.
? A phone shows full signal bars, but its uploads fail. The AP transmits at maximum power. What explains this?
- The name of the network is too long for it :: The name was already accepted.
+ The weaker signal of the phone does not get there
- The phone does not have a MAC address at all :: Without one, it could not join.
- Wi-Fi only supports downloads, not uploads :: It works in both directions.
= Communication needs both directions. The bars only show the direction from the AP to the phone.
? Which measure really improves security? Choose all that apply.
- Hiding the SSID of the network :: The name can easily be observed when known devices connect.
+ WPA3 or WPA2 with a long passphrase
- WEP with an especially long key :: WEP is broken regardless of the key.
+ A separate network for guests
= Strong encryption and separation have an effect; secrecy of the name does not.

== challenge | Challenge: bring the clinic online | 14
@lab wifi-office

%% firewalls | Firewalls and Security Appliances | Devices whose most important job is to say no.
== firewall-basics | Rules, state and zones | 14
@goals
- Explain how a rule list is evaluated
- Compare stateless with stateful filtering
- Describe zones and the purpose of a DMZ
@terms
- Firewall: a device or program that permits or blocks traffic according to rules
- Implicit deny: everything not expressly permitted is blocked
- Stateful inspection: the firewall remembers permitted connections and recognises their replies
- DMZ: a separate zone for servers that must be reachable from outside
- Least privilege: grant only what is necessary
@theory
### First match decides
A firewall compares each new connection with a list, from top to bottom. The **first** matching rule decides, and the rest is not read. If nothing matches, the invisible last line applies: *deny everything*.

| # | Action | Protocol | Source | Destination | Port |
|---|---|---|---|---|---|
| 1 | permit | tcp | any | 172.16.50.10 | 443 |
| 2 | deny | any | any | 192.168.1.0/24 | any |
| 3 | permit | any | 192.168.1.0/24 | any | any |

Order matters. If “permit any any” is at the top, all other rules are decoration.
### Remembering conversations
An older, **stateless** filter examines each packet on its own. So that replies get in, you would have to open the high ports permanently, for everybody.

A **stateful** firewall keeps a list of permitted connections. If an inside PC opens a connection to a web server, the matching reply is let through automatically. The same packet without a preceding request is dropped. You therefore only write rules for the direction in which connections are *started*.
### The connection table, packet by packet
Every line of this table contains five values: protocol, both addresses and both ports. That is enough to recognise each packet of the conversation in both directions.

::statetable mode=stateful step=0 | Let all seven packets arrive, then switch to “stateless” and compare packets 5 and 7.

1. A packet arrives. Is it in the **table**? Then it may pass, without any look at the rules.
2. If not, the **rules** decide. If one permits it, the connection is entered in the table.
3. FIN, RST or a period of silence **remove** the entry.

This explains three faults of everyday life. A connection that has been silent for an hour is suddenly dead, because its entry has expired. After a restart of the firewall all connections break off, because the table is empty. And if request and reply pass **two different** firewalls, the second one discards the reply: it has never seen the request.
### Zones
Interfaces are grouped into zones with different levels of trust:

- **Inside**: own users and internal servers.
- **Outside**: the Internet.
- **DMZ**: servers reachable from outside, such as web and mail.

Typical policy: outside → DMZ only certain ports; inside → outside permitted; **DMZ → inside denied**. The last point is the reason for having a DMZ: if the web server is compromised, the attacker is still in front of a closed door.
@example The convenient exception
For a service technician someone “temporarily” enters a rule: permit any → server, all ports, at position 1. The work takes an hour, the rule stays for two years. A review finds it because it has 40 million hits. Every exception needs an expiry date and a name.
@check
? The list says: 1. permit tcp any → server port 80, 2. deny any any → server. What happens to SSH (port 22) to the server?
- Permitted by rule 1 :: Rule 1 only applies to port 80.
- Permitted, as SSH is encrypted :: The rules do not ask about that.
+ Blocked by rule 2
- Undecided; the firewall asks :: A firewall always decides.
= Rule 1 does not match, rule 2 does.
? An inside PC opens a web page. Why is the reply let through although there is no rule for “outside → inside”?
+ It belongs to a noted connection
- Web pages are harmless in any case :: The firewall does not judge the content here.
- Port 443 is always open for replies :: A forged packet from port 443 without a matching connection would be dropped.
- Replies do not pass the firewall :: They come in the same way.
= That is stateful inspection.
? Why should a web server be placed in a DMZ rather than inside?
- It is much faster there than in the inside network :: Speed is not the reason.
- It does not need any security updates there any more :: It needs them all the more.
- The users inside could not reach it in any other way :: They could reach it even more easily.
+ If it is taken over, the inside network stays closed
= The DMZ limits the damage by separating it from the internal network.

== security-appliances | NGFW, IDS, IPS and proxies | 11
@goals
- Distinguish packet filter, next-generation firewall, IDS, IPS, WAF and proxy
- Explain the difference between detecting and preventing
- Place each device sensibly in the network
@terms
- IDS: intrusion detection system, reports suspicious traffic
- IPS: intrusion prevention system, sits in the path and blocks it
- NGFW: next-generation firewall, recognises applications and users, not just ports
- Proxy: a representative that makes connections on behalf of others
- WAF: web application firewall, checks requests to a web application
@theory
### From ports to content
A classic firewall sees “TCP to port 443”. Today that may be anything: banking, file sharing, malware. A **next-generation firewall** looks deeper: which application, which user, which file? For encrypted connections it either has to rely on outward features or break up the encryption with its own certificate, which raises technical and legal questions.
### Detecting versus preventing
| | IDS | IPS |
|---|---|---|
| Position | Beside the path, receives a copy | In the path |
| Reaction | Alert | Block |
| On a false alarm | Someone reads an unnecessary message | Legitimate traffic is interrupted |
| If the device fails | Traffic continues | Depends on design: traffic stops or passes unchecked |

Many organisations start in detection mode, watch the alerts for some weeks, and only then let the system block.
### Representatives
A **forward proxy** stands in front of the *users*: it fetches pages on their behalf, filters and logs. A **reverse proxy** stands in front of the *servers*: it accepts requests from the Internet, distributes them and hides the internal structure. A **WAF** is a specialised reverse proxy that recognises attacks on web applications, for example SQL injection.

No device replaces the others, and none replaces updates and careful configuration.
@example Two views of one attack
An attacker sends manipulated input to the login form of a web shop. The firewall sees a permitted connection to port 443. The IPS recognises nothing, because the content is encrypted. The WAF, which ends the encryption in front of the server, sees the suspicious input and blocks it. Three devices, three fields of view.
@check
?match Match device and task.
+ IDS -> Reports suspicious traffic without intervening
+ IPS -> Blocks suspicious traffic in the path
+ WAF -> Protects a web application from manipulated requests
+ Forward proxy -> Fetches web pages on behalf of users
= Position and task belong together: beside the path, in the path, in front of servers, in front of users.
? Why do many companies first run a new IPS in detection mode only?
- Blocking needs a second Internet line for the device :: It works in the existing path.
+ A false alarm would otherwise stop genuine work
- Blocking is forbidden by law in the first few weeks :: There is no such law.
- An IPS is not able to block anything by itself :: This is exactly what distinguishes it from an IDS.
= First you learn what is normal in your network, then you let the device act.
? A classic packet filter permits TCP 443. What can it *not* decide?
- Whether it really is port 443 :: It reads exactly this.
- Which source address the packet has :: It is in the header.
+ Which application is behind it
- Whether TCP or UDP is being used :: This is part of every rule.
= It only sees addresses, protocol and ports.

== challenge | Challenge: publish a server, protect the office | 20
@lab firewall-dmz

%% servers-services | Servers and Service Devices | The machines that answer, and those that share out the work.
== infrastructure-services | DHCP, DNS and friends | 12
@goals
- Name the basic services every LAN depends on
- Predict what users notice when each one fails
- Explain why services are separated from devices
@terms
- Service: a program that waits for requests on a port
- DHCP server: distributes IP configurations
- DNS server: translates names to addresses
- NTP server: provides the exact time
- Directory service: central management of users and computers
@theory
### Services, not boxes
“The DNS server” sounds like a device. In fact it is a *program*. It can run on a router, on a dedicated machine or on a virtual one, together with ten others. What counts are three questions: under which **address** is it reachable, on which **port** does it listen, and who depends on it?

| Service | Port | What users notice if it fails |
|---|---|---|
| DHCP | UDP 67/68 | New devices get no address; running ones continue until the lease expires |
| DNS | UDP/TCP 53 | “The Internet is down”, although addresses work |
| NTP | UDP 123 | Nothing at first, then logins fail and logs contradict each other |
| Directory (LDAP) | TCP 389/636 | Nobody can log in |
| File service (SMB) | TCP 445 | Drives are missing |
### Failures with a delay
Note the second row: DNS answers are cached and DHCP leases last for hours. A failure therefore does not hit everybody at once. “It works for me” does not disprove a failure; it only shows that a cache is still warm.

::terminal net=services dev=PC1 | PC1 gets everything from SRV. Try `ipconfig /all`, `nslookup intranet.netlab.test`, `curl http://intranet.netlab.test`.
### Which service is listening?
On a server, `ss` (Linux) or `netstat` (Windows, older Linux) lists open ports. This is the quickest answer to the question whether a service is running at all, *before* you suspect the network.
@example Monday, 8:05
Some employees can work, others cannot. Those who left their PC on over the weekend are fine; those who switched it on this morning have a 169.254 address. The pattern gives it away: the DHCP server failed on Saturday. Existing leases still work, new ones are not granted. The question “*who* is affected and *since when*?” led to the cause faster than any tool.
@check
? The DHCP server fails at 10 a.m. Leases last 24 hours, and all PCs are running. What do users notice in the next hour?
- All of the PCs lose their address at once :: The lease remains valid until it expires.
- Names can no longer be resolved by anybody :: That is the task of the DNS server.
- The files on the file server are deleted :: DHCP has nothing to do with files.
+ Nothing, apart from newly connected devices
= A lease is valid for its whole term, even without the server.
?match Match service and port.
+ DNS -> 53
+ DHCP server -> 67
+ NTP -> 123
+ File service SMB -> 445
= Well-known ports let clients find the service without any agreement.
? A user reports “no connection to the web server”. On the server, `ss` shows no entry for port 80. What do you conclude?
+ The web service is not running
- The firewall of the user blocks it :: Even without it, nobody would answer.
- The DNS returns a wrong address :: You are already looking at the server itself.
- The switch has not learned the server :: An unknown address would be flooded.
= If nothing listens, even a perfect network cannot deliver a page.
@practice Inspect a service server | terminal net=services dev=SRV
You are on the server SRV. Use `ss`, `ip addr` and `hostname`.
?input How many services are listening on SRV?
+ 4
= `ss` lists SSH, web, DNS and DHCP.
? Which of them use UDP?
- SSH and web :: Both need a reliable connection and use TCP.
+ DNS and DHCP
- All of them :: Two of the lines say tcp.
- None of them :: Look at the first column.
= The first column shows udp for ports 53 and 67.
?input Which IP address does SRV have?
+ 10.50.0.2
= `ip addr` shows 10.50.0.2/24.

== scaling | Load balancers, NAS and proxies | 11
@goals
- Explain how a load balancer distributes requests and detects failures
- Distinguish NAS from SAN
- Recognise which device increases capacity and which increases availability
@terms
- Load balancer: distributes incoming requests over several servers
- Health check: a regular test whether a server still answers
- NAS: network-attached storage, offers files over the LAN
- SAN: storage area network, offers raw storage blocks to servers
@theory
### Many servers, one address
If one server is no longer enough, you place several identical ones side by side. Users should still only need *one* address. It belongs to the **load balancer**, which passes each request on to one of the servers:

- **Round robin**: one after the other.
- **Least connections**: to the one with the fewest open connections.
- **By source**: the same user always to the same server, if it remembers something about them.

With **health checks** it asks each server every few seconds “Are you still there?”, and takes out those that do not answer. That turns “capacity” into “availability” too. Of course, the load balancer itself must not become the single point of failure, which is why it usually exists twice.
### Storage in the network
| | NAS | SAN |
|---|---|---|
| Offers | Files and folders | Blocks, like a local disk |
| Protocols | SMB, NFS | iSCSI, Fibre Channel |
| Users | People and servers | Servers only |
| Network | Ordinary LAN | Usually a separate, fast network |

Rule of thumb: if users see a “drive with folders”, it is a NAS; if a server believes it has a built-in disk, it is a SAN.
### Capacity or availability?
Both words are often used in the same breath. Capacity answers “how much at once?”, availability “how often is it reachable?”. Two servers that are both 90 % busy provide capacity but no availability: if one fails, the other cannot take over its work.
@example Ticket sale
At 10:00 the tickets for a concert go on sale. Four web servers share the load. At 10:04 one crashes. The load balancer notices after three failed health checks, 15 seconds later, and sends everything to the remaining three. Customers with a request at that very server have to reload the page. Everyone else notices nothing.
@check
? What does a load balancer use health checks for?
- To measure the health of the users at work :: The servers are meant.
- To install updates on all the servers :: It only asks whether they answer.
+ To leave out servers that do not answer
- To encrypt the connections of the users :: This is a different function.
= Failed servers are removed from distribution until they answer again.
? Three servers each run at 80 % load. One fails. What happens?
- Nothing, since there are still two servers left :: Do the sum: 240 % of work for two servers.
- The load of the others falls to about 53 % :: This would happen with more servers, not fewer.
- The load balancer creates a new server at once :: Only certain cloud environments do this automatically.
+ The other two are overloaded: 120 % each
= 3 × 80 = 240; divided by 2 = 120. Capacity without reserve is not availability.
? Users see a drive “Projects” with folders. The device has its own IP address and speaks SMB. What is it?
+ A NAS
- A SAN :: A SAN offers blocks, not folders, and is addressed by servers.
- A load balancer :: It distributes requests and stores nothing.
- A DHCP server :: It hands out addresses, not folders.
= File services over the LAN are the typical task of a NAS.

== challenge | Challenge: who is missing? | 9
@text
Match failure patterns with failed services. The network itself is fine in all cases. You may examine the reference network with the terminal.

- **Pattern A:** Names do not work, addresses do.
- **Pattern B:** Only devices switched on today are affected; they show 169.254.x.x.
- **Pattern C:** Every fourth attempt to open the shop fails, the others work.
- **Pattern D:** Logins fail on PCs whose clock is wrong by ten minutes.
@tool terminal net=services dev=PC1
@quiz
?match Match pattern and cause.
+ Pattern A -> DNS server
+ Pattern B -> DHCP server
+ Pattern C -> One of four web servers, with no working health check
+ Pattern D -> Time service (NTP)
= The pattern (who, when, how often) often gives away the service before you use a tool.
? Pattern C: what is wrong with the load balancer’s configuration?
- It uses the wrong IP address for the users of the shop :: Then all attempts would fail.
+ Its health check is missing or looks too superficially
- It distributes by round robin, which is always wrong :: Round robin is a usual method.
- It is much too fast for the four web servers behind it :: Speed does not explain every fourth failure.
= A check that only pings does not notice that the web service has crashed. It should request a page.
? In pattern A a user says: “But Google works!” How is this possible?
- Google does not need the DNS at all :: Every name needs to be resolved.
- Google runs on the local server as well :: It does not.
- The user is connected by another cable :: The cable makes no difference to names.
+ The address is still in the cache
= Caches keep some names working for a while. That does not contradict a DNS failure.
? You want to know on SRV whether the DNS service is running. Which command answers this directly?
- ping 127.0.0.1 :: This only tests the IP software of the host.
- arp -a :: It shows neighbours, not services.
+ ss
- tracert :: It shows the way through the network.
= The list of listening ports shows whether port 53 is open.

%% edge-devices | Modems, Gateways and Home Routers | How a site is connected to its provider.
== modem | Modems and access technologies | 11
@goals
- Explain what a modem does and how it differs from a router
- Compare DSL, cable, fibre, mobile and satellite access
- Explain the demarcation point
@terms
- Modem: converts data into signals suited to a particular access line, and back
- ONT: optical network terminal, the end device of a fibre connection
- Last mile: the section from the provider to the customer
- Demarcation point: where the provider’s responsibility ends and the customer’s begins
@theory
### Translator for the line
Your LAN speaks Ethernet. The telephone line, the TV cable and the glass fibre to the provider speak other signal languages. A **modem** (modulator–demodulator) translates between them. It does not decide on routes and usually has no knowledge of your devices. That is the job of the router behind it, even if both are in the same case.
### Access technologies
| Technology | Medium | Typical | Characteristic |
|---|---|---|---|
| DSL (VDSL2) | Telephone wire | up to 100–250 Mbit/s | Falls quickly with distance |
| Cable (DOCSIS) | TV coaxial cable | up to 1 Gbit/s and more down, less up | Neighbourhood shares capacity |
| Fibre (FTTH, GPON) | Glass | 1 Gbit/s and more | Low latency, the end device is called ONT |
| 4G/5G | Radio | 50–500 Mbit/s, highly variable | Quick to set up, good as a backup |
| Satellite (low orbit) | Radio | 50–250 Mbit/s | Available almost everywhere |

**Asymmetric** lines offer more downstream than upstream. This suits people who watch films, less so those who run servers or send backups.
### Whose fault is it?
At the **demarcation point** the provider hands over the line, for instance at the socket or the ONT. In front of it, the provider repairs; behind it, you do. In case of a fault, connect a laptop directly there if possible. If the error persists, the provider must act. If it disappears, look for it in your own network.
@example Slow every evening
A flat with cable Internet reaches 400 Mbit/s in the morning, 60 in the evening. The router was exchanged twice. But the whole street shares the capacity of the coaxial segment and watches films at 8 p.m. No router can change that. Only a measurement directly at the modem, at different times, convinced the provider to split the segment.
@check
? What is the difference between modem and router?
+ The modem converts signals, the router joins networks
- The modem is always wireless, the router always has cables :: Both exist in both forms.
- The modem assigns IP addresses, the router MAC addresses :: MAC addresses are in the adapters.
- There is no difference, they are two words for one device :: They are often combined in one case, but have different tasks.
= Signal conversion (layer 1/2) versus path selection (layer 3).
? A company wants to back up 2 TB per night to a remote data centre. Which property of the line matters most?
- The downstream rate :: It matters for downloads, not for sending.
- The number of telephone lines :: They have nothing to do with the backup.
- The colour of the wall socket :: It tells you nothing.
+ The upstream rate
= Backups are sent. With asymmetric lines the upstream is often the bottleneck.
? With the laptop connected directly to the ONT, the Internet is just as slow. Who is responsible now?
- The manufacturer of the laptop :: Other lines work with it.
+ The provider
- The operator of the access point :: It is not part of this test.
- The DNS server of the company :: It does not slow down a transfer.
= The test at the demarcation point separates the two areas of responsibility.

== home-router | Inside a home router | 12
@goals
- Name the functional units inside a home router
- Explain address translation in broad terms
- Secure a home router with a few measures
@terms
- NAT/PAT: address translation; many private addresses share one public address
- WAN port: the interface towards the provider
- Port forwarding: a rule that directs requests from outside to an inside device
- Firmware: the software of the device itself
@theory
### Six devices in one case
| Function | What it does |
|---|---|
| Modem (sometimes) | Connects to the access line |
| Router with NAT | Joins the home network with the provider |
| Switch | Usually four LAN ports |
| Access point | Wi-Fi |
| DHCP server and DNS forwarder | Supplies the devices with settings |
| Firewall | Rejects unsolicited connections |

When you know the units, you can troubleshoot separately. If a PC on the cable works but the phone on Wi-Fi does not, then modem, router, NAT and DNS are working, and only the access point is left.
### One address for everyone
At home, all devices have **private** addresses such as 192.168.1.x, which are not forwarded on the Internet. The provider assigns *one* public address. When sending, the router replaces the private source address with the public one and notes the port, so that it can assign the answers.

::seq id=nat | Choose “Two PCs use the same source port” and see how the router keeps the conversations apart.
### A minimum of security
1. Change the administrator password.
2. Install firmware updates, automatically if possible.
3. Use WPA3 or WPA2-AES and a long passphrase.
4. Switch off remote administration and UPnP, unless needed.
5. Set up a guest network for visitors and smart home devices.
6. Replace the device when the manufacturer no longer supplies updates.
@example Two routers in a row
A family buys a modern Wi-Fi router and connects it to the provider’s box, which is also a router. Now there is **double NAT**. Surfing works, but the game console reports “strict NAT”, and port forwarding does not work, since requests from outside get stuck at the first router. Solution: switch the provider’s box to bridge (modem) mode, or use the new device purely as an access point.
@check
? PC on the cable: Internet works. Phone on Wi-Fi: connected, but no Internet. Which unit of the home router do you examine first?
- The modem :: The PC uses it successfully.
- The NAT function :: It works for the PC.
+ The access point
- The line of the provider :: The PC is online.
= Everything the PC uses has been proven to work. What differs is the wireless part.
? Three devices at home open the same website at the same time. How does the router assign the replies?
+ By the port numbers it has noted
- By the MAC addresses in the replies :: MAC addresses do not come back across the Internet.
- By the names of the three users :: There are no names in the packets.
- Every device receives all the replies :: They would only be able to use a third of them.
= The translation table connects public port and private address plus port.
? Port forwarding on the new router does not work. It is connected behind the provider’s router. Why?
- Port forwarding only works for devices on Wi-Fi :: Cable or Wi-Fi makes no difference.
+ The first router knows nothing of the forwarding
- The new router does not have enough sockets for it :: Ports for forwarding are numbers, not sockets.
- The provider prohibits private addresses at home :: Every home network uses them.
= With double NAT, both devices would need a matching rule. It is better to remove one of the two.
@practice Examine address translation | seq id=nat pass=0.66
Step through all three variants of the tool.
? In the variant “Two PCs use the same source port”: which public port does the second PC’s connection receive?
- 50000 :: It is already taken by the first PC.
- 443 :: This is the port of the web server.
- 192 :: This is the beginning of an address.
+ 50001
= The router chooses a free port, so that the replies remain distinguishable.
? What happens to an unsolicited packet from outside?
- It is delivered to all the devices :: Then the whole home would get it.
- It is sent back with a reply :: Nobody has asked for it.
+ It is dropped
- It goes to the first PC in the list :: There is no such rule.
= Without an entry the router does not know who the packet is meant for.
?input What is the public address of the home router in the example?
+ 203.0.113.5
= All outgoing packets carry this source address.

== challenge | Challenge: find the fault at the edge | 8
@text
A small law firm reports “no Internet”. The set-up: fibre – ONT – router with firewall – switch – PCs and one access point. You measure:

1. PCs reach each other and the file server.
2. PCs reach the router’s inside address.
3. The router’s status page shows WAN address: *none*.
4. The ONT shows a red light labelled “LOS” (loss of signal).
@quiz
? Where is the fault most likely?
- In the switch of the firm :: Test 1 worked across it.
+ In the optical line
- In the DNS server :: Without a WAN address, not even addresses are reachable.
- In the network cards of the PCs :: They reach each other.
= Loss of the optical signal explains the missing WAN address and everything that follows.
? Who is responsible for repairing this?
- The electrician of the firm :: The line does not belong to the building’s wiring.
- The manufacturer of the switch :: The switch works.
- The user of the first PC :: This PC reports the fault, it does not cause it.
+ The provider
= The optical line up to the ONT is normally the provider’s responsibility.
? Which measure would have kept the firm online?
+ A second access of another kind, such as 5G
- A second switch in the cabinet of the firm :: The switch is not the problem.
- A second DSL line in the same duct as the fibre :: A digger would cut both at once.
- A larger file server with a second power supply :: It does not connect anybody to the Internet.
= Redundancy helps when both paths do not share the same cause of failure.
?order Order the tests from inside to outside.
+ PC to PC
+ PC to the router’s inside address
+ Router’s WAN address and status
+ Signal light on the ONT
= From inside to outside, each step adds one section.

%% infrastructure | Cabling, Power and Racks | The part of the network you can touch, and that causes a surprising share of faults.
== structured-cabling | Structured cabling | 11
@goals
- Describe the path from the wall socket to the switch
- Explain why patch panels are used
- Apply simple rules of labelling and documentation
@terms
- Structured cabling: a standardised, permanent cabling of a building, independent of the devices
- Patch panel: a row of sockets in the rack where the building cables end
- Patch cord: a short flexible cable from device to socket, or from panel to switch
- MDF / IDF: main and intermediate distribution frame, the rooms with network racks
@theory
### From the desk to the switch
1. **Patch cord** from the PC to the wall socket.
2. **Permanent link**: rigid cable in the wall, at most 90 m, to the distribution room.
3. **Patch panel** in the rack, where it ends.
4. **Patch cord** from the panel to the switch port.
5. **Backbone**, usually fibre, from the floor distributor (IDF) to the main distributor (MDF).

Why not directly from the wall into the switch? Rigid cables are not made for being moved, their wires break. The panel is the fixed end; everything that changes is a cheap, flexible patch cord.
### Labels are part of the installation
Each socket, each panel port and each cable needs a clear label: `2.14-A` = second floor, room 14, socket A. The same label is on the panel. The assignment of panel port to switch port is documented.

It sounds trivial, but it decides whether a fault takes five minutes or half a day.
### What goes wrong
- **Bending radius** too small, cable squeezed by ties: values worsen, often only at gigabit or 10G.
- **Untwisted too far** at the plug: interference between pairs (crosstalk).
- **Next to power lines** in the same duct.
- **Mixed pin assignment** T568A at one end, T568B at the other. This produces a crossover cable. Modern ports compensate for it (Auto MDI-X), old ones do not.

A simple cable tester checks the wiring. A **certifier** measures whether the category is actually achieved.
### Eight pins and a tester
The plug (RJ45, correctly 8P8C) has eight pins. Two colour orders are standardised; what matters is that **both ends are the same**. In Europe and for new installations T568B is the most common, but it is the building’s existing plan that counts.

| Pin | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| T568B | white-orange | orange | white-green | blue | white-blue | green | white-brown | brown |
| T568A | white-green | green | white-orange | blue | white-blue | orange | white-brown | brown |

Note the pair 3 and 6: it encloses the blue pair. Whoever simply sorts the wires by colour gets this pair wrong.

::cablepins cable=cross | Five cables. Read the lamps, decide for yourself, and only then show the verdict.

Proceed in the same order every time:

1. **Look**: is the jacket inside the plug, are the pairs twisted right up to it?
2. **Tester**: do the lamps light up in the order 1 to 8 at both ends?
3. **Link**: does the port negotiate the expected rate?
4. **Counters**: do CRC errors rise under load?
5. For a new installation: **certifier**, with a record for each socket.

@example Moving day
Thirty desks move from floor 2 to floor 3. In building A, everything is labelled: a technician moves thirty patch cords in an hour, following a list. In building B nothing is labelled: two people work until night with a tone generator, tracing one cable at a time. The labels would have cost half a day, years ago.
@check
?order Order the path from the PC to the switch.
+ Patch cord at the desk
+ Wall socket
+ Permanent link in the wall
+ Patch panel
+ Patch cord to the switch port
= The permanent link ends at the socket and the panel; flexible parts are at both ends.
? Why are building cables terminated at a patch panel?
- So that the panel amplifies the signal :: A panel is passive.
- So that the panel assigns IP addresses :: This is the task of a DHCP server.
+ Rigid cable must not be moved
- Switches do not have any sockets :: They have rows of them.
= The fixed installation remains untouched, which protects it and makes changes easy.
? A self-made cable works at 100 Mbit/s, but shows many errors at 1 Gbit/s. What is a typical cause?
- The cable has too many different colours :: There are always eight wires in four pairs.
- The MAC address of the PC is wrong :: It has no influence on errors in the cable.
- The PC has a second network card :: It does not disturb the first one.
+ The pairs are untwisted too far
= Crosstalk at badly made plugs shows up at higher rates first.

== power-and-environment | PoE, UPS and the rack | 10
@goals
- Compare the PoE standards and calculate a power budget
- Explain what a UPS protects against and for how long
- Name environmental conditions a network room needs
@terms
- PSE / PD: power sourcing equipment (switch) and powered device (phone, AP)
- UPS: uninterruptible power supply, bridges power failures with batteries
- Rack unit (U): 1.75 inches (44.45 mm), the height unit in a rack
@theory
### Power through the network cable
| Standard | Name | At the port | At the device |
|---|---|---|---|
| 802.3af | PoE | 15.4 W | 12.95 W |
| 802.3at | PoE+ | 30 W | 25.5 W |
| 802.3bt type 3 | PoE++ | 60 W | 51 W |
| 802.3bt type 4 | PoE++ | 90 W | 71.3 W |

The difference is lost as heat in the cable. The switch first checks whether the device wants power at all, so an ordinary laptop is not harmed.

The great advantage: phones, cameras and access points need no socket of their own, and if the switch is on a UPS, **all** of them survive a power failure.
### Bridging and shutting down
A **UPS** bridges short failures and smooths fluctuations. With larger loads it lasts minutes, not hours. Its purpose is to bridge until a generator starts, or to shut down servers in an orderly way.

Rough calculation: usable battery energy ÷ load. A UPS with 900 Wh usable and a load of 600 W lasts about 1.5 hours; at 1800 W only half an hour.
### The room
- **Temperature** around 18–27 °C, with monitoring. Overheated devices first become unreliable, then fail.
- **Air flow**: cold air at the front, warm air out at the back. Do not install devices against each other.
- **Access**: a locked door. Whoever can touch a device can take it over.
- **Water and dust**: not under a pipe, not in the cleaning cupboard.
- **Rack**: heavy devices such as the UPS at the bottom, earthing connected.
### When a device stays dark
Before you look for faults in the configuration, answer one question: does the device work at all? Go from the socket to the port:

| Observation | Look at |
|---|---|
| No lamp, no fan | Socket, power strip, power supply; try it at another socket |
| Lamps flash for minutes, then all over again | Starts again and again: read along on the console, suspect the power supply or the software image |
| Runs, but the fibre port stays dark | Transceiver: same type at both ends, permitted by the vendor, fibres TX and RX crossed |
| Some cameras dark, others not | PoE budget exhausted: `show power inline` |

The quickest test is always the exchange for something **known to work**: cable, socket, transceiver, one at a time.

@example The summer fault
Every hot afternoon a branch loses its network for ten minutes. Switches, cables and configurations are exchanged. Finally someone notices that the switch is in a cupboard with the coffee machine, at 48 °C. It switches itself off for protection and starts again. A fan grille ended a six-week search. The temperature had been in the switch’s log all along.
@check
?input 12 phones need 7 W each and 4 access points 25 W each at the switch port. How many watts must the PoE budget provide?
~ watts
+ 184
= 12 × 7 + 4 × 25 = 84 + 100 = 184 W.
? An access point needs 22 W. Which is the minimum standard for the port?
- 802.3af (PoE) :: It delivers only 12.95 W to the device.
+ 802.3at (PoE+)
- 802.3bt type 4 :: That works, but is more than the minimum.
- Any port will do :: Many ports do not supply any power.
= 802.3at provides 25.5 W at the device.
? What is the main purpose of a UPS for a server room?
- Supplying the building with power for a day :: The batteries are far too small.
- Making the servers in the room faster :: It has no influence on that.
+ Time to shut down in an orderly way
- Cooling the room when the power fails :: It even produces heat itself.
= Batteries last minutes to a few hours at best. For longer periods a generator is needed.

== challenge | Challenge: accept an installation | 9
@text
A contractor hands over the cabling of a new floor. Your task is acceptance. Extract from the record:

| Socket | Length of permanent link | Wiring | Remark |
|---|---|---|---|
| 3.01-A | 62 m | OK | – |
| 3.02-A | 96 m | OK | – |
| 3.03-A | 41 m | A at one end, B at the other | – |
| 3.04-A | 55 m | pair 4/5 open | – |

PoE switch: budget 185 W. To be connected: 10 cameras at 12 W and 3 access points at 25 W (at the port).
@quiz
? Which socket violates the length limit of the permanent link?
+ 3.02-A
- 3.01-A :: 62 m is fine.
- 3.03-A :: At 41 m, it has a different fault.
- None, since all are under 100 m :: The limit for the permanent link is 90 m; patch cords add up to 10 m.
= 90 m apply to the part in the wall.
? What will a user at 3.04-A probably notice?
- Nothing at all in everyday work :: Large files take ten times as long.
- A conflict with another address :: Cables do not assign addresses.
- Twice the speed of the others :: One pair less never makes it faster.
+ Only 100 Mbit/s
= Pair 4/5 is not needed for 100 Mbit/s, but gigabit needs all four pairs.
?input How many watts do all cameras and access points need together?
+ 195
= 10 × 12 + 3 × 25 = 120 + 75 = 195 W.
? How do you proceed with the PoE switch?
- Connect everything, since each port supports PoE :: Support per port does not mean enough total power.
+ Distribute the devices, or order more power
- Halve the voltage, so that it lasts for all of them :: The voltage is fixed by the standard.
- Operate the cameras at night and the others by day :: Cameras are needed all the time.
= The budget applies to all ports together, and a reserve should be planned too.

%% design | Choosing, Placing and Managing Devices | From individual boxes to a network that can grow and be operated.
== hierarchy | Access, distribution, core | 12
@goals
- Describe the three-tier model and the tasks of each tier
- Explain the collapsed core for smaller networks
- Choose a device type for a given task
@terms
- Access layer: where end devices connect
- Distribution layer: gathers access switches, routes between VLANs, applies policy
- Core: fast, highly available centre
- Collapsed core: distribution and core combined in one pair of devices
- Oversubscription: more total capacity at the ports than on the uplink
@theory
### Three tiers, three tasks
| Tier | Task | Important features |
|---|---|---|
| Access | Connect users, phones, APs | Many ports, PoE, VLAN assignment, port security |
| Distribution | Gather, route, filter | Layer 3, access rules, redundancy |
| Core | Transport between buildings and data centre | Speed, reliability, as few rules as possible |

The idea behind it is the same as in road planning: driveways, main roads, motorway. Nobody builds a driveway onto the motorway. Each tier can be extended without redesigning the others.
### Small networks
A company with 80 people does not need three tiers. A **collapsed core** combines core and distribution in one redundant pair of Layer 3 switches, to which the access switches are connected with two links each. A branch with ten people manages with one switch and one router.
### Oversubscription
An access switch with 48 × 1 Gbit/s and one 10 Gbit/s uplink has a ratio of 48:10, i.e. **4.8:1**. That is deliberate: users rarely need their full gigabit at the same time. At the access layer up to about 20:1 is often considered acceptable, in the data centre much less. If all of them copy at once, however, the uplink becomes the bottleneck.
### Which device for which task?
1. Connect devices of the same network → switch
2. Connect different networks → router or Layer 3 switch
3. Enforce rules between zones → firewall
4. Mobile devices → access point
5. Connect to the provider’s line → modem/ONT plus router
@example Grown, not planned
A company has grown from 10 to 150 people. For every new room a switch was attached to the nearest existing one. Now the longest chain consists of seven switches. If the third one fails, 90 people are offline. After the redesign, each floor switch has two fibre links to a central pair. The number of devices stayed the same; only the arrangement changed.
@check
?match Match task and tier.
+ Connecting desk phones with PoE -> Access
+ Routing between VLANs with access rules -> Distribution
+ Fast transport between buildings -> Core
= Rules near the user and in distribution, pure speed in the core.
? A switch has 24 × 1 Gbit/s ports and 2 × 1 Gbit/s uplinks used together. What is the oversubscription?
- 24:1 :: Both uplinks are used, so 2 Gbit/s are available.
- 2:1 :: This only compares the uplinks with each other.
+ 12:1
- 1:12 :: The ports have more, not the uplinks.
= 24 ÷ 2 = 12.
? When does a collapsed core make sense?
+ When a tier of its own would be too much
- Only when there are more than 10 000 users :: Such networks need a core of their own.
- When nobody wants any redundancy :: Collapsed cores are usually built redundantly.
- When the network has no switches :: Then there would be no core either.
= It saves a tier but keeps the clear structure and redundancy.

== management | Configure, monitor, document | 11
@goals
- Compare console access with SSH and web interfaces
- Explain why Telnet and HTTP are unsuitable for administration
- Outline a minimum routine for backups, updates and documentation
@terms
- Console port: a direct serial or USB access to a device, independent of the network
- SSH: encrypted remote access to a command line (TCP 22)
- Out-of-band management: administration by a separate path that does not depend on the production network
- Running / startup configuration: the active settings, and those that are loaded at the next start
@theory
### Ways into a device
| Access | Encrypted | Needs the network? | Use |
|---|---|---|---|
| Console | not applicable (cable) | No | First set-up, emergencies |
| SSH | Yes | Yes | Everyday work |
| HTTPS web interface | Yes | Yes | Small devices, overview |
| Telnet, HTTP | **No** | Yes | No longer use |
| API / controller | Yes | Yes | Many devices, automation |

With Telnet, the administrator password crosses the network in clear text. Anyone who can capture traffic has it.

Administration belongs in its **own network (VLAN)** that ordinary users cannot reach.
### The cut-off branch
Whoever changes a device over the network is sitting on a branch and sawing. A wrong rule or address, and the connection is gone, possibly 400 km away. Precautions:

1. Save the current configuration first.
2. Schedule an automatic restart in ten minutes (`reload in 10` on Cisco IOS), without saving the change. If you lock yourself out, the device returns to the old state.
3. Make the change and test it.
4. Only then save, and cancel the restart.

Many devices distinguish between the **running** configuration and the one loaded at **startup**. If you forget to save, everything works until the next power failure, perhaps months later.
### A minimum of operation
- Automatic **backup** of all configurations every night
- Central **log** (syslog) and synchronised clocks
- **Monitoring** of reachability, load and errors
- **Updates** on a schedule, urgent security fixes immediately
- **Documentation**: diagrams, address plan, who changed what and when
@example The forgotten “save”
A technician sets up a VLAN for a new department in March. Everything works. In September the power fails for a minute. Afterwards the department is offline, and nobody remembers what had been configured. The change existed only in the running configuration. A nightly backup with comparison would have shown the difference between running and stored state the next morning.
@check
? Why should Telnet no longer be used for administration?
- It is much slower than the console cable :: Speed does not matter for a few letters.
- It only works in networks with IPv6 :: It is older than IPv6.
- It requires a graphical interface :: It is pure text.
+ Even the password is readable
= SSH offers the same function with encryption.
? You change a firewall rule at a remote branch. Which precaution protects you from locking yourself out?
- Saving the change at once, before testing it :: Then the error would survive a restart.
+ A scheduled restart into the saved state
- Making the change only during the night :: At night, the branch is just as far away.
- Closing the SSH session as quickly as possible :: This would be the moment when you are locked out.
= If the connection is lost, the device restarts and loads the last saved, working state.
? After a power failure a switch has “forgotten” a VLAN that had worked for months. What is the most likely cause?
- VLANs expire after 300 seconds without use :: That is the ageing of MAC entries.
- The power failure has swapped the cables :: Cables do not move by themselves.
+ The change had never been saved
- The DHCP server has deleted the VLAN :: It has no access to the switch.
= Only the startup configuration survives a restart.

== challenge | Challenge: design a small office | 30
@lab small-office

%% device-access | Device Access | Getting into a device, finding your way, and bringing it back after a failure.
== console-and-cli | The first way in | 29
@goals
- Connect to a new device by console
- Recognise from the prompt which mode you are in
- Look before you change anything
@terms
- Prompt: the characters in front of the cursor, which show device and mode
- CLI: command-line interface, operation by typed commands
- Terminal program: shows on your PC what the device sends over the serial line
@theory
### When there is no address yet
A new switch has no address, so there is no way in over the network. You need the **console port**: a cable from your laptop directly into the device. It also works when everything else is broken, and it shows the messages during the start.

1. Connect the console cable: USB, or RJ45 with a serial adapter. An RJ45 console port looks like a network port, but is none.
2. Find the port on your PC: `COM3` in the Device Manager, `/dev/ttyUSB0` on Linux.
3. Open a terminal program such as PuTTY with **9600 baud, 8 data bits, no parity, 1 stop bit**. This is the usual value; the manual names exceptions.
4. Press Enter. Nothing? Then check in this order: port number, rate, cable, power.

Unreadable characters are good news: the cable is right, only the **rate** is wrong.

Afterwards you give the device an address and switch on SSH. From then on the console is the emergency exit.
### The prompt tells you where you are
Cisco IOS and many others know several modes. Every command belongs to one of them, and the prompt changes with the mode:

| Prompt | Mode | For what |
|---|---|---|
| `SW1>` | User | Looking at a few things |
| `SW1#` | Privileged | All `show` commands, testing, saving |
| `SW1(config)#` | Configuration | Changing the whole device |
| `SW1(config-if)#` | Interface | Changing one port |

::climodes | Name the port g0/5 “Printer” and make the change survive a restart. Try commands in the wrong mode, too.

Most beginners’ errors are not wrong commands but right commands in the wrong mode. Two keys help everywhere: **?** lists what is possible here, and **Tab** completes the word.

Other vendors name things differently (Juniper: `configure` and `commit`; Linux-based devices: a shell). The principle remains: looking and changing are separate.
### Five questions to a strange switch
Before you change anything on a device that somebody else has set up, ask it:

| Question | Command |
|---|---|
| Who are you, and how long have you been running? | `show version` |
| What is connected and how fast? | `show interfaces status` |
| Who is behind which port? | `show mac address-table` |
| Who are your neighbours? | `show cdp neighbors`, `show lldp neighbors` |
| What has happened lately? | `show logging` |

Save the answers in a file. This is your picture of “before”, and often the cause of the fault is already in it.
@example The switch from the cellar
In a storeroom lies a switch without a label. Nobody knows its address or its password. Ben connects the console and switches it on. The messages during the start reveal model and software version. Then a password is demanded. The manual of the model describes the recovery: hold down the button during the start. This only works for somebody standing in front of the device, and this is exactly why server rooms are locked.
@check
? The terminal program shows nothing but strange characters. What is probably wrong?
- The IP address of the switch :: The console needs none.
- The power supply of the device :: Then nothing at all would arrive.
+ The rate (baud)
- The password for the console :: It is only asked for in readable text.
= Something is arriving, so the cable works. Only the speed of reading is wrong.
? You type `show interfaces status` and read “Invalid input”. The prompt is `SW1(config)#`. What do you do?
+ Leave the configuration mode first
- Restart the switch, as it is faulty :: It answers correctly for this mode.
- Type the command in capital letters :: IOS does not distinguish between them.
- Look for the command in another manual :: It is the right command.
= With `end` you get to `SW1#`. Alternatively `do show interfaces status` works from there.
?match Which command answers which question?
+ Which device is behind port 7? -> `show mac address-table`
+ Has it restarted during the night? -> `show version`
+ Which port runs at only 100 Mbit/s? -> `show interfaces status`
= `show version` also gives the time since the last start.
@practice Name a port and save it | climodes
Carry out the task in the tool until it says that nothing would be lost.
?order Put the commands in the order that works from `SW1>`.
+ enable
+ configure terminal
+ interface g0/5
+ description Printer
+ end
+ copy running-config startup-config
= Down step by step, back in one go with `end`, then save.
? You have typed `hostname SW-OG2`, and the prompt changes at once. What does this show?
- The change has been saved for good :: Only the running configuration has changed.
- The switch has restarted very quickly :: It is still running.
- All the other switches now know the name :: The name is only valid here.
+ Changes take effect immediately
= There is no “Apply” button. That is why you think before pressing Enter.

@lab cli-first-steps

== backup-and-replace | Backing up and replacing a device | 33
@goals
- Create a backup that is useful in an emergency
- Replace a failed switch in a fixed order
- Find the difference between the backup and reality
@terms
- Factory setting: condition of a new device: every port in VLAN 1, no address, no password
- Spare device: a device of the same type, ready in the cupboard
- Diff: comparison of two texts that shows only the differences
@theory
### What belongs to a backup
A configuration is a text file of a few kilobytes. Copying it costs nothing, and its absence costs a day. Three things decide whether it will help you:

- **It is somewhere else.** A backup on the device burns together with the device.
- **It is current.** Every night automatically, and additionally after each change.
- **It is complete.** The software version and the model belong to it. On many Catalyst switches the list of VLANs is not in the configuration but in a separate file, `vlan.dat`.

Treat the files as confidential: they contain the structure of the network and often passwords that are only weakly disguised.
### Comparing instead of reading
Two configurations of 600 lines each look the same to the eye. A **diff** shows only the lines that differ:

```
 interface g0/5
- switchport access vlan 20
+ switchport access vlan 30
```

`-` was there before, `+` is there now. With this you answer the most important question in troubleshooting, “What has been changed?”, in seconds and without asking anybody.

Three comparisons are worthwhile: running with stored (has somebody forgotten to save?), today with yesterday (what was done?), and one switch with its twin (why does only this one behave differently?).
### Replacing in the right order
The switch on floor 2 is dead, 30 people are waiting. Now a fixed order helps:

1. **Photograph** the old one with all cables, before you pull out the first.
2. **Prepare** the spare at the desk, without connecting it to the network: check model and software, load the backup, compare.
3. **Read the change log**: what was changed after the last backup?
4. **Exchange** it, cable by cable according to photo and labels.
5. **Test** one device from each VLAN, and the uplink.
6. **Save, and back up** the new state.

Why not simply connect the spare and configure it on site? Because a switch that comes from somewhere else can carry old VLANs and a low Spanning Tree priority with it, and in the worst case disturbs the whole network. Erase it first.
@example Forty minutes instead of a day
After a thunderstorm two identical switches are dead, in two branches. Branch A has a spare and last night’s backup: prepare, exchange, test, forty minutes. In branch B nobody knows which port belonged to which VLAN. The technician phones his way from desk to desk until the evening, and the payment terminal is only remembered the next morning. The difference was a text file of 9 kB.
@check
? Where should the backup of a switch configuration *not* be kept as the only copy?
- On the server for backups in the head office :: This is a good place.
+ On the switch itself
- In a version control system with access rights :: This even shows the history.
- On an encrypted drive in another building :: Separate and protected.
= If the device fails, its copy is gone as well.
? The diff between yesterday and today shows `- switchport access vlan 20` and `+ switchport access vlan 30`. What happened?
- VLAN 20 has been deleted from the whole network :: Only one port is concerned.
- The port now belongs to both of the VLANs :: The minus line no longer exists.
- The switch has restarted and lost the setting :: Then the old value would be back.
+ One port moved to VLAN 30
= Minus is before, plus is after. Now ask who did it, and why.
?order Order the steps when replacing a failed switch.
+ Photograph the cabling
+ Erase the spare and load the backup
+ Add what the change log mentions
+ Move the cables
+ Test one device from each VLAN
= Preparing at the desk shortens the outage to the time for moving the cables.

@lab saved-or-not

== challenge | Challenge: replace the failed switch | 20
@lab replace-switch

%% exam | Network Devices: final assessment
?match Match device and basis of its forwarding decision.
+ Hub -> None, it repeats every signal
+ Switch -> Destination MAC address
+ Router -> Destination IP address
+ Firewall -> Rules on addresses, ports and connection state
= The further up the layers a device looks, the more it can decide.
? The MAC table of a switch contains A on port 1 and B on port 2. A frame from C (port 3) to B arrives. What happens?
+ It learns C and sends the frame to port 2 only
- It floods the frame, because C was unknown until now :: The destination decides, and B is known.
- It learns B on port 3 and sends the frame back :: It learns the source, not the destination.
- It discards the frame, as C has no permission yet :: An ordinary switch does not ask for permission.
= Learning by source, forwarding by destination.
?input A router connects 3 switches, each in its own network. 10 PCs are attached to each switch. How many broadcast domains are there?
+ 3
= Each router interface borders one broadcast domain. The number of PCs is irrelevant.
? A stateful firewall has a single rule: permit tcp inside → any port 443. Which traffic gets through? Choose all that apply.
- An outside host opens SSH to an inside PC :: No rule, no entry in the table.
+ An inside PC opens an https page
+ The reply packets of that https page
- An inside PC pings an outside host :: Ping is ICMP. No rule permits it.
= Only the permitted service, plus the replies belonging to it. Everything else meets the implicit deny.
? Table: 10.0.0.0/8 → A, 10.20.0.0/16 → B, 0.0.0.0/0 → C. Where does a packet for 10.21.4.4 go?
- B :: 10.20.0.0/16 covers only 10.20.x.x.
- C :: The default route only applies if nothing more precise matches.
+ A
- To A and C alternately :: Only one entry wins.
= /8 matches and is more precise than /0.
? A phone is associated with an access point and has the address 169.254.12.7. What is the most sensible next step?
- Enter the passphrase of the Wi-Fi once again :: It was accepted, otherwise there would be no association.
- Replace the antenna of the phone with a new one :: The radio link works.
- Create a record for the phone in the DNS :: Names come after addresses.
+ Follow the way to the DHCP server
= Association succeeded, DHCP did not. The path to the server, for example the VLAN of the AP’s port, is the next suspect.
?input A PoE switch supplies 15 devices with 13 W each. How many watts of the budget are used?
+ 195
= 15 × 13 = 195 W.
? What is the strongest argument for connecting an access switch to two different core switches?
+ One core switch may fail
- It doubles the number of MAC addresses :: The table does not become better by that.
- It makes VLANs unnecessary from then on :: These solve a different problem.
- It makes the cables to the desks shorter :: They remain as they are.
= Redundant paths via different devices remove the single point of failure.
? Which statement about load balancer and availability is correct?
- Two servers always double the availability :: At 90 % load each, one cannot replace the other.
+ The rest must be able to carry the load
- A load balancer makes backups unnecessary :: It does not keep any data.
- Health checks are needed only from ten servers on :: They are worthwhile from two.
= Without a reserve, one failure causes the next.
? An administrator changes a remote router by SSH and loses the connection. After a power cycle on site everything works as before. What does this tell you?
- The router has no startup configuration at all :: It did load a working one.
- SSH deletes the configuration when it is closed :: It only transports commands.
+ The faulty change was not saved
- The network cable on site was the cause of it :: A restart does not repair a cable.
= The restart loaded the saved configuration, in which the change was not included.
? A user’s PC negotiates 1 Gbit/s, but transfers are slow and the switch port counts late collisions. What is the cause?
- Too many VLANs on the switch :: They do not cause collisions.
- A missing default gateway :: Then distant targets would not be reachable at all.
- An expired lease of the DHCP server :: Then the address would be missing.
+ Different duplex settings
= Late collisions on a short cable are the signature of a duplex mismatch.
?order Order the units a packet passes from a wireless laptop at home to the provider.
+ Access point
+ Router with NAT
+ Modem or ONT
+ Access line of the provider
= The access point bridges to the LAN, the router translates and forwards, the modem converts the signals.

? A reply arrives at a stateful firewall, but the request took another way. What happens?
- It gets in, since replies always may :: Only replies to a noted request may.
+ It is discarded
- The firewall asks the sender again :: It never asks.
- It waits until the request comes :: The request will never pass here.
= There is no entry in the table for it. Request and reply have to pass the same firewall.
? All eight lamps of a cable tester light up in the right order, but at 1 Gbit/s the port counts thousands of errors. What is likely?
- One of the wires is interrupted :: Then one lamp would stay dark.
- The cable is a crossover cable :: Then the order would be different.
- The PC has a wrong IP address :: It does not cause any errors at the port.
+ A split pair, or too long
= The lamps only test whether the wires are connected, not how well they transmit.
? Which two things do you need, in order to restore a dead switch to its state of today?
+ The last backup
- The MAC addresses of all the PCs :: The new switch learns them by itself.
+ The changes made since then
- The running configuration of the old one :: It was lost with the power.
= Backup plus change log gives the present state.

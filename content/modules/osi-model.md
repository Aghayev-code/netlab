%% why-layers | Why Networks Are Built in Layers | Divide a hard problem into parts that can change independently.
== layered-thinking | Services, interfaces and protocols | 12
@goals
- Explain the benefits of layered design
- Distinguish service, interface and protocol
- Describe how a layer communicates with its peer
@terms
- Layer: a group of related functions that offers a service to the layer above
- Peer layer: the same layer on the other device
- Interface: the point at which one layer hands data to the next
- Reference model: a description of functions that serves as common vocabulary, not a product
@theory
### One problem, seven small ones
Sending a photo to another continent requires answers to many questions: which voltage represents a one? Who may send now? Which way leads to the destination? What if a part is lost? In which format is the image? Solving everything in one program would be hopeless: each new type of cable would require a new version of every application.

Instead the tasks are divided into **layers**. Each one solves a limited problem, uses the service of the layer below and offers a better one to the layer above.
### Three terms
- **Service**: *what* a layer offers. “I deliver a frame to a neighbour on this link.”
- **Interface**: *how* the layer above requests it.
- **Protocol**: *how* a layer talks to its counterpart on the other device.

Two layers never interfere in each other’s business. IP does not know whether it travels over fibre or Wi-Fi, and Ethernet does not know whether it carries a film or a mail.
### Vertical and horizontal
Data really moves **vertically**: down through the sender’s layers, across the medium, up through the receiver’s. Logically, however, each layer talks **horizontally** to its peer: the sender’s transport layer writes a header that only the receiver’s transport layer reads.

::osi | Explore the seven layers. Select one to see its task, unit, addresses, devices and protocols.
### What it gives us
1. **Exchangeability**: replace Wi-Fi 5 by Wi-Fi 6, and no browser needs to be changed.
2. **Division of labour**: vendors specialise and still fit together.
3. **Learning and troubleshooting**: a fault can be assigned to a layer, which limits the search.

The price is some overhead, since each layer adds its own header, and occasionally functions appear twice.
@example Two managers and their interpreters
A manager in Baku negotiates with one in Seoul. Each has an interpreter, and each interpreter an assistant who sends the message. The managers feel they are talking to each other. In fact the message goes: manager → interpreter → assistant → mail → assistant → interpreter → manager. If the assistants switch from fax to mail, the managers do not notice. That is precisely what layering achieves.
@check
? A company replaces copper cabling with fibre. Why do the web applications not need to be changed?
- Web applications recognise fibre automatically :: They do not even know that there is a cable.
+ Only the lowest layer changes
- Web applications do not have any layers :: They use layer 7.
- Fibre is able to transmit HTML directly :: It transmits light, nothing more.
= Layers hide their implementation from the ones above.
?match Match term and meaning.
+ Service -> What a layer offers to the one above
+ Interface -> How the neighbouring layer requests it on the same device
+ Protocol -> Rules between equal layers on different devices
= Service and interface are vertical, a protocol is horizontal.
? Who evaluates the transport header that the sender writes?
- Every switch on the way :: Switches look at the frame header.
- The receiver’s physical layer :: It only knows signals and bits.
- The sender’s network layer :: It treats the header as part of its payload.
+ The receiver’s transport layer
= Each header is a message to the peer layer.

== osi-overview | The seven layers at a glance | 13
@goals
- Name the seven layers in both directions
- Assign unit, address type and device to each layer
- Describe the role of the OSI model today
@terms
- OSI: Open Systems Interconnection, the reference model published by ISO in 1984 (ISO 7498)
- PDU: protocol data unit, the unit of data at a given layer
- Upper layers: 5 to 7, close to the application
- Lower layers: 1 to 4, concerned with transport of data
@theory
### From bottom to top
| # | Layer | Question it answers | Unit (PDU) | Addressing | Typical |
|---|---|---|---|---|---|
| 7 | Application | What does the user want? | Data | Names, URLs | HTTP, DNS, SMTP |
| 6 | Presentation | How is it represented? | Data | – | UTF-8, JPEG, encryption |
| 5 | Session | Who speaks, and since when? | Data | – | Session control, RPC |
| 4 | Transport | Which application, how reliably? | Segment / datagram | Ports | TCP, UDP |
| 3 | Network | Which way across networks? | Packet | IP addresses | IP, ICMP; router |
| 2 | Data link | Who on this link? | Frame | MAC addresses | Ethernet, Wi-Fi; switch |
| 1 | Physical | How does a bit become a signal? | Bit | – | Cable, plug, hub |

Memory aid from bottom to top: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way. Better than any memory aid is being able to state the *question* of each layer.
### A model, not a product
OSI was developed together with its own set of protocols. The protocols lost to TCP/IP; the model stayed, because it provides a precise vocabulary. When someone says “layer 2 problem” or “layer 7 firewall”, professionals all over the world know what is meant.

Real protocols do not always respect the boundaries. TLS, for example, sits above TCP and combines tasks of layers 5 and 6. ARP belongs between 2 and 3. This is not a mistake in the protocols: the map is not the territory.
### Two halves
Layers 1 to 4 take care of data getting from one application to another. Layers 5 to 7 are concerned with what the data *means*. Routers normally look at the packet only up to layer 3, switches up to layer 2. Only the end devices process all seven.
@example A sentence in the job interview
“A user can ping the server but not open the page. On which layer do you search?” The ping has shown that layers 1 to 3 work. So the candidate names layers 4 to 7: is the port open, is a firewall blocking, is the service running, is the certificate valid? The model does not deliver the answer, but it cuts the search in half.
@check
?order Order the OSI layers from 1 to 7.
+ Physical
+ Data link
+ Network
+ Transport
+ Session
+ Presentation
+ Application
= Please Do Not Throw Sausage Pizza Away.
?match Match unit and layer.
+ Segment -> Transport (4)
+ Packet -> Network (3)
+ Frame -> Data link (2)
+ Bit -> Physical (1)
= Each layer has its own name for its unit of data.
? What role does the OSI model play in today’s networks?
- It is the protocol suite the Internet runs on :: That is TCP/IP.
- It is software that is installed on every router :: A model cannot be installed.
+ It is a common vocabulary for learning and searching
- It has not been permitted since TCP/IP was introduced :: Nobody has forbidden it.
= The OSI protocols have disappeared, the terminology remains.
@practice Explore the layers | osi
Open the individual layers in the tool and collect the information.
?sort Assign the devices to the layer at which they make their decision.
+ Layer 1: Hub; Repeater
+ Layer 2: Switch; Wireless access point
+ Layer 3: Router
= It depends on which information the device evaluates when forwarding.
? On which layer does the address type “port number” work?
- Network :: IP addresses work there.
+ Transport
- Data link :: MAC addresses work there.
- Application :: Names and URLs are used there.
= Ports identify applications on a host.
? Which layer is responsible for converting characters into a common representation?
+ Presentation
- Session :: It keeps the dialogue together.
- Application :: It states what the user wants.
- Physical :: It converts bits into signals, not characters.
= Character sets, formats, compression and encryption belong to layer 6.

== challenge | Challenge: sort a messy fault report | 8
@text
A help desk received the following remarks. Assign each one to the layer to which it refers. Only the wording counts, not your guess about the final cause.
@quiz
?sort Assign each statement to its layer.
+ Layer 1: The plug is loose; The light level at the module is too low
+ Layer 2: The switch learned the MAC on the wrong port
+ Layer 3: There is no route to 10.4.0.0/16
+ Layer 4: Port 443 is refused
+ Layer 7: The server responds with “404 Not Found”
= Signal and plug: 1. MAC: 2. Route: 3. Port: 4. Error message of the application: 7.
? “404 Not Found” appears in the browser. What does this prove about layers 1 to 6?
- Nothing, because 404 is an error of the network :: It is an answer from the web server.
- Layer 3 is faulty, the page cannot be reached :: The server has been reached.
- The cable is damaged and part of it was lost :: Then no answer would arrive.
+ They work: an answer has arrived
= An error message of layer 7 is good news for all layers beneath.
? A colleague says: “ARP is neither really layer 2 nor layer 3.” How do you judge this?
- It is wrong; every protocol belongs to exactly one layer :: Several do not fit exactly.
+ A fair remark; protocols do not always fit the model
- It is wrong; ARP belongs to layer 7 like all services :: It is carried directly in frames.
- Then ARP has a fault and ought to be replaced soon :: It does its work perfectly.
= ARP connects IP addresses (3) with MAC addresses (2) and is carried directly in frames. The model is an aid, not a law.

%% physical | Layer 1: Physical | From bit to signal and back.
== signals | Signals, encoding and synchronisation | 12
@goals
- Explain the tasks of the physical layer
- Explain why bits are encoded before transmission
- Distinguish bit rate from symbol rate
@terms
- Encoding: the rule by which bits are converted into signal patterns
- Symbol (baud) rate: number of signal changes per second
- Clock recovery: deriving the sender’s timing from the signal
- Transceiver: a component that sends and receives
@theory
### What layer 1 specifies
The physical layer moves **bits**, without any idea of what they mean. It specifies four things:

1. **Mechanical**: shape of the plug, number of contacts.
2. **Electrical, optical or radio**: voltage, wavelength, frequency.
3. **Functional**: which wire does what?
4. **Procedural**: how does a link come up, when is a bit sampled?
### Why not just “on = 1, off = 0”?
The simplest encoding, NRZ, uses a high level for 1 and a low level for 0. It has a weakness. With a long run of zeros the signal does not change at all, and the receiver has to *guess* how many there were. If its clock differs slightly from the sender’s, it miscounts.

**Manchester encoding**, used in 10 Mbit/s Ethernet, puts a change into the middle of *every* bit, so the clock is part of the signal. The price: twice as many signal changes per bit.

::signal bits=10000001 | Enter a run of zeros. In which of the two signals can you still count the bits?

Faster standards solve this more economically, for example by sending 8 bits as 10 (8b/10b) or 64 as 66, so that sufficient changes occur.
### More than one bit per symbol
A signal can have more than two levels. With four levels, each symbol carries **two** bits. 1000BASE-T uses five voltage levels on four pairs at once and gets by with 125 million symbols per second on each pair.

`bit rate = symbol rate × bits per symbol`

More levels means that they are closer together, and noise confuses them sooner. That is why Wi-Fi reduces its rate automatically with distance: it switches to a coarser encoding that can still be read.
@example Reading out a number by phone
Read out “7000001” quickly over a bad line. The listener is unsure: four zeros or five? If you clap once for each digit, there is no doubt. The claps are the clock. Manchester encoding claps in the middle of every single bit.
@check
? What problem does a long run of identical bits cause with simple NRZ encoding?
- The voltage rises further and further :: The level stays the same.
- The bits are encrypted by accident :: Encoding is not encryption.
- The cable becomes warmer than permitted :: The power is tiny.
+ The receiver can lose the clock
= The receiver synchronises itself on changes. If they are absent, it can miscount.
?input A signal has 100 million symbols per second and 16 levels (4 bits per symbol). What is the bit rate in Mbit/s?
~ Mbit/s
+ 400
= 100 × 4 = 400 Mbit/s.
? Why does Wi-Fi reduce its data rate as distance increases?
+ A coarser encoding survives a weak signal
- To save electricity at the access point :: The reason is readability.
- Because the MAC address becomes longer :: It always has 48 bits.
- Because radio waves slow down on the way :: Their speed remains the same.
= Fewer bits per symbol mean larger distances between the states and thus fewer errors.

== physical-faults | Faults at layer 1 | 10
@goals
- Recognise typical symptoms of physical faults
- Read interface counters
- Choose suitable tools and a sensible order of tests
@terms
- CRC error: a received frame whose checksum does not match, often a sign of signal problems
- Link flapping: a link that repeatedly goes up and down
- Loopback test: connecting output with input to test a port on its own
- Optical budget: permissible loss of light between transmitter and receiver
@theory
### Two kinds of fault
**Dead**: no link. Unpleasant, but clear.
**Half dead**: link present, but errors, drops or low speed. This is worse, because everything “basically works” and the search begins at the wrong end.

| Symptom | Common causes |
|---|---|
| No light | Not plugged in, wrong port, port disabled, device off, fibre strands swapped |
| Flapping | Loose plug, cable at its length limit, dying module |
| CRC errors increasing | Damaged cable, interference, dirty fibre end |
| Too slow | Broken pair, negotiation, old device |
### Reading counters
Switches count for each port. One look tells more than ten guesses:

```
GigabitEthernet0/7 is up, line protocol is up
  Full-duplex, 1000Mb/s
  182734 packets input, 4121 input errors, 4121 CRC
```

About 2 % of the frames arrive damaged. One single value says little, because the counter may have been running for years. What counts is whether it **grows**. So: note it, wait a minute, compare.
### Order of the search
1. Look: light, plug, damage.
2. Swap: another patch cord, *one* change at a time.
3. Another port, another device.
4. Measure: cable tester or optical power meter.
5. For fibre: clean the ends. A grain of dust is larger than the core of a single-mode fibre.

Swapping known-good parts is legitimate as long as you change only one thing at a time and note what you did.
@example The lift
Every few minutes an office loses packets for some seconds. The CRC counter rises in jumps. A technician sits next to the switch with a notepad and writes down the times. A colleague stands in the corridor. After half an hour it is clear: always when the lift moves. The cable runs along the lift motor. It was replaced with fibre.
@check
? A port shows 5000 CRC errors. What do you need to know before you act?
- The user’s IP address :: It plays no role at layer 1.
- The device’s purchase price :: It does not explain any errors.
+ Whether the counter is rising
- Whether the DNS works :: The cable carries signals, not names.
= The errors may date from a cable that was replaced long ago.
? A fibre link does not come up. Transmitter and module are fine, the fibre type is right. What is a common simple cause?
- The MTU is too large :: Without light, there are no packets at all.
+ The two strands are swapped
- The fibre is not grounded :: Glass needs no earthing.
- The VLAN is missing :: Without light, VLANs play no part.
= Transmitter must be connected to receiver. Turning the plug at one end solves it.
? Why should you change only one thing at a time?
- Switches can only process one change a minute :: There is no such limit.
- So that the work takes longer and looks thorough :: It even becomes shorter.
- Cables otherwise become too warm :: Changes do not warm anything.
+ Otherwise you do not know what helped
= Each change is an experiment. Several at once make the result unreadable.

== challenge | Challenge: dead link in the meeting room | 12
@lab layer-one

%% data-link | Layer 2: Data Link | Turning a stream of bits into addressed, checked frames.
== framing | Frames, addresses and error detection | 14
@goals
- Name the fields of an Ethernet frame and their purpose
- Explain error detection with the FCS and its limits
- Distinguish the LLC and MAC sublayers
@terms
- Framing: marking beginning and end of a unit in the stream of bits
- FCS: frame check sequence, a 32-bit checksum at the end of the frame
- EtherType: a field that tells which protocol is inside, for example 0x0800 for IPv4
- MTU: maximum transmission unit, the largest payload of a frame, 1500 bytes with Ethernet
@theory
### Order in the stream of bits
Layer 1 delivers bits without punctuation. Layer 2 turns them into meaningful units: here a frame begins, this is who it is for, here it ends, and it arrived undamaged.

::header name=ethernet | Click on the fields of an Ethernet II frame.

1. **Preamble and SFD** (8 bytes): a pattern for synchronisation. Not counted as part of the frame.
2. **Destination** and **source MAC** (6 bytes each). The destination comes first, so that a switch can decide early.
3. **EtherType** (2 bytes): `0x0800` IPv4, `0x0806` ARP, `0x86DD` IPv6.
4. **Payload** (46–1500 bytes), padded if shorter.
5. **FCS** (4 bytes).

Without preamble a frame has 64 to 1518 bytes.
### Detecting, not correcting
The sender calculates a checksum (CRC-32) over the frame. The receiver repeats the calculation. If the results differ, it **discards the frame silently**. It neither repairs it nor asks for a new one. Ethernet leaves repetition to higher layers, usually TCP. Wi-Fi is different: since radio is so error-prone, each unicast frame is acknowledged and repeated already at layer 2.
### Two sublayers
IEEE divides layer 2:

- **LLC** (upper part): connects to layer 3 and indicates which protocol is being carried.
- **MAC** (lower part): addressing and access to the medium.

This division explains how Ethernet and Wi-Fi can offer the same service to IP, though they access the medium in completely different ways.
@example A file with a mysterious size
An administrator sees in a capture that small answers all have 60 bytes, although the content is only 1 byte. A frame needs at least 64 bytes, so the adapter fills up with zeros. The four bytes of the FCS are missing from the display, since the adapter has already checked and removed them. Both observations are normal.
@check
? A switch receives a frame whose FCS does not match. What happens?
+ It discards the frame
- It corrects the error and forwards it :: The checksum detects errors but cannot locate them.
- It asks the sender for repetition :: Ethernet has no such mechanism.
- It forwards it marked as damaged :: There is no such mark in a frame.
= Detecting is the task of layer 2, repeating is left to TCP or the application.
? How does the receiver know that a frame contains an ARP message rather than IPv4?
- By the source MAC address :: It tells who has sent it.
- By the length of the frame :: Other contents can have the same length.
+ By the EtherType 0x0806
- By the port number :: Ports belong to layer 4; ARP has none.
= EtherType is the pointer to the next protocol.
?input What is the MTU of standard Ethernet in bytes?
~ bytes
+ 1500
= 1500 bytes of payload; with header and FCS the frame has 1518.
@practice Dissect real frames | capture id=lan
Open the capture and select packets. The middle pane shows the layers of the selected packet.
? Which EtherType do packets 1 and 2 have?
- 0x0800 :: This is IPv4, for example in packet 3.
- 0x86DD :: This is IPv6.
- 0x8100 :: This marks a VLAN tag.
+ 0x0806
= ARP is carried directly in the frame.
? To which MAC address is packet 1 sent?
- 02:00:5E:00:00:14 :: The sender is only just asking for this address.
+ FF:FF:FF:FF:FF:FF
- 02:00:5E:00:00:01 :: This is the gateway; it is asked for later.
- 00:00:00:00:00:00 :: This stands in the ARP content as “unknown”, not in the frame header.
= An ARP request is a broadcast.
? Packet 9 goes to 198.51.100.7. Whose MAC address is the destination?
+ That of the gateway 192.168.1.1
- That of the web server 198.51.100.7 itself :: Its MAC address never gets into this network.
- That of the neighbour 192.168.1.20 :: It has nothing to do with this packet.
- The broadcast address of all devices :: The gateway is known by now.
= The remote host is in another network. In packets 7 and 8 the PC asked for the gateway’s MAC address.

== l2-technologies | Other layer 2 technologies | 11
@goals
- Compare Ethernet with Wi-Fi, PPP and other link technologies
- Explain why layer 2 may change on every link
- Name typical layer 2 faults
@terms
- PPP: Point-to-Point Protocol, for links with exactly two participants
- 802.1Q: the standard that inserts a VLAN tag into Ethernet frames
- Broadcast storm: broadcasts circulating endlessly in a loop
- Spanning Tree: a protocol that blocks redundant paths so that no loop arises
@theory
### One packet, many vehicles
On its way from your phone to a server a packet may travel in a Wi-Fi frame, then an Ethernet frame, a PPPoE frame on the DSL line, and again Ethernet in the data centre. The packet stays, the vehicle changes.

| Technology | Particularity |
|---|---|
| Ethernet | Two addresses, FCS, no acknowledgement |
| Wi-Fi 802.11 | Up to four addresses, acknowledgement of each unicast frame, encryption |
| PPP / PPPoE | No addresses needed, since there are only two ends; can check user name and password |
| 802.1Q | Ethernet with 4 additional bytes for the VLAN |

::seq id=vlan | A tag exists only on the link between the switches. The PCs know nothing of it.
### No TTL at layer 2
An IP packet has a counter that ends its life. An Ethernet frame has **none**. If two switches are connected by two cables without protection, a broadcast is flooded over one, comes back over the other, is flooded again, and so on, faster and faster. Within seconds a **broadcast storm** paralyses the network.

**Spanning Tree** prevents this: the switches agree on a tree without loops and block superfluous links. If an active link fails, a blocked one takes over.
### Typical faults at layer 2
- Port in the wrong VLAN: link present, but no neighbour reachable
- Loop: all lights flicker in time, nothing works any more
- Duplicate MAC address, for example after cloning virtual machines
- Duplex mismatch
- Wrong Wi-Fi passphrase: signal present, no association
@example The helpful colleague
After a meeting someone sees a loose network cable on the table and plugs it into the wall socket. Its other end was already in a second socket. Thirty seconds later the telephone system of the entire floor is down. All broadcasts circulate between two ports. Unplugging one cable end solves it. Since then, loop protection has been active on all access ports.
@check
? Why can a loop at layer 2 bring down a network, whereas a loop at layer 3 “only” loses packets?
- Frames are larger than packets :: A few bytes do not explain it.
- Switches discard frames and routers do not :: They flood broadcasts.
- Layer 2 only ever uses fast optical fibre :: It uses all kinds of media.
+ Frames have no counter that ends their life
= The TTL limits packets that travel in circles. Broadcast frames circulate until the loop is broken.
? Why does PPP need no MAC addresses?
- PPP uses port numbers in place of them :: Ports belong to layer 4.
- PPP does not transmit any frames at all :: It has a frame format of its own.
+ There are only two participants
- PPP works at layer 7 of the model :: It is a protocol of layer 2.
= Addresses are only needed on media with more than two possible receivers.
? A PC has a link light and a correct IP address, but not even neighbours answer ARP requests. The neighbours can reach each other. What do you suspect at layer 2?
+ Its port is in another VLAN
- The TTL of its packets is too small :: It plays no role between neighbours.
- The DNS server is missing :: ARP does not need any names.
- The web service of the PC has crashed :: ARP answers without it.
= Link present (1), address correct (3), but no ARP answer: this leaves layer 2.

== challenge | Challenge: read the evidence | 9
@text
You receive a capture from a PC and the note: “Is everything right at layer 2?” Use the packet analyser. The filter `arp` shows only ARP packets, `eth.addr == …` those of one adapter.
@tool capture id=lan
@quiz
?input How many ARP packets does the capture contain?
+ 4
= Two requests and two replies: once for 192.168.1.20, once for the gateway.
?input What is the MAC address of 192.168.1.20?
+ 02:00:5E:00:00:14
= It is in the ARP reply in packet 2.
? Which of the following would be a layer 2 fault if you saw it here?
- The ping goes to a host in another network via the gateway :: This is exactly how it should be.
- The ARP reply is sent as unicast, not as broadcast :: This is normal.
+ Two MAC addresses answer for one IP address
- The TTL in the replies differs from host to host :: Systems start with different values.
= That would be an address conflict or an attempt at ARP spoofing.
? The length of the ARP packets is shown as 42 bytes, though 64 is the minimum. How do you explain this?
- ARP is exempt from the minimum length of 64 bytes :: It applies to every frame.
- The frames were damaged and partly lost on the way :: Then they would have been discarded.
- The IP header is missing, so the rule does not apply :: The rule is about the frame, not its content.
+ They were recorded before padding and FCS
= 14 bytes of header and 28 bytes of ARP make 42. The adapter pads to 60 and appends 4 bytes of FCS when sending.

%% network-layer | Layer 3: Network | Finding a way through many networks.
== logical-addressing | Logical addressing and routing | 12
@goals
- State the two main tasks of layer 3
- Explain why hierarchical addresses are a precondition for global routing
- Explain how different layer 2 technologies are connected
@terms
- Logical address: an address assigned according to location in the network, independent of hardware
- Routing: determining paths (control plane)
- Forwarding: passing on individual packets (data plane)
- Hierarchy: division of an address into network and host part
@theory
### Two tasks
Layer 2 delivers on *one* link. Layer 3 makes many links into a journey:

1. **Addressing**: every host gets a globally meaningful address.
2. **Path selection**: at every junction it is decided where to go next.

It hides the variety underneath. Whether Ethernet, Wi-Fi or satellite: above layer 3, everything looks the same.
### Why hierarchy is indispensable
There are billions of hosts on the Internet, but a core router manages with around one million entries. This is only possible because addresses are *summarised*: one entry “203.0.113.0/24 → that way” covers 256 addresses, a /8 even 16 million.

The telephone network does the same: whoever dials +81 is connected to Japan first. Only there does the rest of the number matter.
### Routing and forwarding
The two words sound alike, but mean different things:

| | Routing | Forwarding |
|---|---|---|
| Question | Which ways are there? | Where does *this* packet go? |
| When | Now and then, on changes | Millions of times per second |
| Where | Control plane, software | Data plane, often hardware |

If the routing process crashes, a router can go on forwarding for a while with the old table. It just does not notice changes any more.
@example Two companies merge
Company A uses Ethernet at all sites, company B radio links between its mines. After the merger, a router with an interface of each type is enough. It takes the packet out of the Ethernet frame and puts it into the radio system’s frame. The hosts did not have to be changed. Only one problem remains, and it is a layer 3 problem: both had used 10.0.0.0/16, and addresses must be unique.
@check
? How does a core router manage with about one million entries for billions of hosts?
- It only knows the hosts that are active right now :: It does not know any single hosts.
+ Entries describe networks, not hosts
- It asks a DNS server for each packet :: DNS translates names; it does not take part in forwarding.
- It broadcasts each packet to all the networks :: This would bring the Internet to a standstill.
= Summarising by prefix is the benefit of hierarchical addresses.
?match Match term and description.
+ Routing -> Determining possible paths and building the table
+ Forwarding -> Sending a single packet out of the right interface
+ Addressing -> Giving every host a unique logical identity
= Routing plans, forwarding acts.
? Two merged companies both use 10.0.0.0/16. Why is this a problem of layer 3?
+ Routers cannot tell the two networks apart
- The MAC addresses of both are identical as well :: They are set by the manufacturers.
- The cables of the companies are not compatible :: This would be layer 1.
- The network 10.0.0.0/16 does not permit routers :: It may be routed inside a company.
= Logical addresses must be unique within the connected area. Remedies are renumbering or address translation.

== l3-functions | TTL, fragmentation and ICMP | 12
@goals
- Explain how the TTL protects against endless loops
- Explain fragmentation and why it is avoided
- Describe the role of ICMP as a messenger
@terms
- TTL / hop limit: a counter decreased by each router; at zero the packet is discarded
- Fragmentation: splitting a packet that is larger than the MTU of the next link
- Path MTU: the smallest MTU along a path
- ICMP: Internet Control Message Protocol, error and diagnostic messages for IP
@theory
### Death by counting
If router A sends packets for a network to B and B sends them back to A, a **routing loop** has arisen. Without a remedy the packet would circulate for ever. Therefore every IPv4 packet has a **TTL** field, starting for example at 64. Each router subtracts one. At zero, the packet is discarded and the sender receives “time exceeded”.

`traceroute` turns this into a tool: it sends packets with TTL 1, 2, 3 … and each router on the way reveals itself by its error message.

::flow net=internet from=PC1 to=WEB ttl=2 | The TTL is set to 2. At which router does the ping end, and who reports it?
### Too big for the next link
A packet has 1500 bytes, the next link allows only 1400. Two options:

1. IPv4 may **fragment**: divide it into parts that the *receiver* puts together again. If one part is lost, the entire packet is lost.
2. If the packet carries the mark “don’t fragment” (DF), the router discards it and reports “fragmentation needed” together with the permitted size.

Modern systems use the second way: they learn the **path MTU** and send suitable sizes from the outset. In IPv6, routers never fragment.
### ICMP, the messenger
ICMP reports problems and answers simple questions. It is *not* a transport for data.

| Message | Meaning |
|---|---|
| Echo request / reply | ping |
| Destination unreachable | No route, no host, no port, or prohibited |
| Time exceeded | TTL expired |
| Fragmentation needed | Too large for a link |

Whoever blocks *all* ICMP in the firewall also disables path MTU discovery. The result is one of the nastiest faults: small packets work, large ones vanish.
@example Login works, download hangs
After the introduction of a VPN users can log in, but as soon as a larger page loads, it freezes. The VPN’s additional header reduces the MTU to 1400. Routers report “fragmentation needed”, but a firewall blocks ICMP. The server never learns of the problem and repeats packets that are too large again and again. Permitting this one ICMP type solves it.
@check
? What would happen in a routing loop if IP had no TTL?
- The packets would arrive a little faster than before :: They would not arrive at all.
- The routers would exchange their MAC addresses :: The loop has nothing to do with them.
+ Packets would circulate for ever and fill the links
- Nothing, since loops are impossible :: They do occur, for example with faulty static routes.
= The TTL limits the damage. It does not remove the loop, but it ends each packet.
? Small pages load, large ones hang since a VPN has been introduced. What do you suspect?
- A wrong DNS server :: Then small pages would fail as well.
+ The MTU and blocked ICMP
- A swapped pair in the cable :: It does not depend on the size of a page.
- A full MAC table in the switch :: Frames would be flooded, and still arrive.
= Dependence on size is the typical mark of an MTU problem.
? Who reassembles the fragments of an IPv4 packet?
- The next router :: It forwards every fragment on its own.
- The switch before the receiver :: It does not read the IP header.
- The sender :: It has already done its part.
+ The receiving host
= Fragments may take different ways, so they come together only at the destination.
@practice Let a packet expire | flow net=internet from=PC1 to=WEB ttl=2
You can change the TTL in the tool. Send with different values.
? With TTL 2: which router discards the ping?
- R1 :: R1 lowers from 2 to 1 and forwards.
- R3 :: The ping does not get that far.
+ R2
- None; it arrives :: This would need a TTL of 4.
= R1 makes 2 into 1. At R2 it would become 0, so the packet ends there.
?input What is the smallest TTL with which the ping request reaches WEB?
+ 4
= Three routers each subtract one. With 4 the packet reaches WEB with TTL 1.
? Which message does PC1 receive with TTL 1, and from whom?
+ “Time exceeded” from R1, its gateway
- “Destination unreachable” from R3 :: The packet never gets to R3.
- No message at all from anybody :: The router reports what it has discarded.
- “Echo reply” from the server WEB :: This would need a TTL of 4.
= That is exactly how traceroute finds the first router.

== challenge | Challenge: local works, remote does not | 18
@lab layer-three

%% transport | Layer 4: Transport | From host to application, with or without a guarantee.
== transport-tasks | Multiplexing, reliability, flow control | 13
@goals
- Name the tasks of the transport layer
- Explain multiplexing with ports
- Distinguish flow control from congestion control
@terms
- Multiplexing: many applications share one network connection
- Segmentation: dividing a stream of data into transportable pieces
- Flow control: protects the receiver from being overrun
- Congestion control: protects the network from overload
- End-to-end: works only on the end devices, not on routers
@theory
### Host found, but which program?
Layer 3 delivers to the right computer. There, a browser, a mail program and a video call are waiting. Layer 4 distributes the data to the right program with **port numbers**. Its header is read only by the end devices; for ordinary routers it is part of the content.
### What a transport can offer
Not every application needs everything:

1. **Segmentation**: cutting a large file into pieces and putting them together again.
2. **Order**: sorting by sequence numbers.
3. **Reliability**: acknowledging receipt, repeating what is missing.
4. **Flow control**: “Slow down, my memory is full.”
5. **Congestion control**: “Packets are being lost, the network is overloaded; I will slow down.”
6. **Error detection** by a checksum.

TCP offers all of these. UDP offers only ports and the checksum. That is not worse, but *less*, and sometimes less is exactly what you want.
### Receiver or network?
Flow and congestion control are often confused. The difference is *who* is being protected:

| | Flow control | Congestion control |
|---|---|---|
| Protects | The receiver | The network in between |
| Signal | Window size in the header | Loss, increasing delay |
| Image | The glass is full | The pipe is full |

The sender obeys the stricter of the two limits.
@example A printer with a small memory
A powerful PC sends a 200 MB document to a small network printer. The printer has 16 MB of memory. Via TCP it reports how much space is free. If the memory fills up, it reports zero, and the PC pauses until the printer has printed something. Without flow control most of the pages would be lost.
@check
? A slow printer signals that its buffer is full, and the sender pauses. Which mechanism is this?
- Congestion control :: The network is not overloaded, the receiver is.
+ Flow control
- Routing :: It chooses the path, not the speed.
- Multiplexing :: It lets several programs share one network.
= The receiver limits the sender by its window.
? Why do ordinary routers not evaluate the transport header?
- The header is always encrypted on the way :: With TLS, only what follows it is encrypted.
- Routers do not have any ports :: They do not need them for forwarding.
- The header is removed at the first switch :: A switch does not remove anything.
+ For forwarding, the IP header is enough
= Exceptions such as firewalls and NAT look at layer 4 deliberately.
?sort Assign the tasks.
+ TCP and UDP: Port numbers; Checksum
+ TCP only: Repetition of lost data; Sequence numbers; Flow control
= UDP adds the bare minimum to IP.

== tcp-udp | TCP or UDP? | 11
@goals
- Compare TCP and UDP by properties
- Choose the right transport for an application and justify the choice
- Name modern developments such as QUIC
@terms
- Connection-oriented: both sides agree before data flows
- Connectionless: each datagram stands on its own
- Head-of-line blocking: later data waits because earlier data is missing
- QUIC: a transport protocol built on UDP, the basis of HTTP/3
@theory
### Registered letter or postcard
| | TCP | UDP |
|---|---|---|
| Connection | Yes, handshake | No |
| Reliability | Acknowledged, repeated | None |
| Order | Preserved | Not guaranteed |
| Header | 20 bytes and more | 8 bytes |
| Several receivers | No | Yes, broadcast and multicast |
| Unit | Stream of bytes | Individual datagrams |
### How to choose
Ask one question: **what is worse, a gap or a delay?**

- File, web page, mail: a gap destroys the content. → TCP
- Voice, live video, games: what arrives late is worthless. → UDP
- A short question with a short answer (DNS, NTP): a handshake would cost more than the content. If there is no answer, you ask again. → UDP
- To all in the network (DHCP): only possible with → UDP

Using UDP does not mean that errors do not matter. It means that the *application* decides how to deal with them.
### The best of both
TCP delivers strictly in order. If one packet is missing, everything after it waits, even if it belongs to a different image on the same page (**head-of-line blocking**). **QUIC** runs over UDP, provides reliability itself, keeps several streams independent and combines connection set-up with encryption. HTTP/3 uses it. A firewall that blocks UDP 443 forces browsers back to TCP, usually without users noticing.
@example Two streams from the same stadium
A broadcaster streams a match. For viewers at home it uses HTTP over TCP: the player buffers 20 seconds, lost packets are repeated, the image is perfect. For the referee’s video assistant it uses UDP: 100 ms delay, and now and then a small disturbance. Same picture, different requirements, different transport.
@check
?sort Which transport suits which application?
+ TCP: Downloading a contract as a PDF; Sending mail
+ UDP: Live voice call; DHCP request by a new device
= Completeness speaks for TCP, timeliness and broadcast for UDP.
? Why does DNS mainly use UDP for simple queries?
- UDP is encrypted :: UDP itself does not encrypt.
- DNS does not need any port numbers :: It uses port 53.
+ A handshake would cost an extra round trip
- TCP is not able to carry any names :: DNS also uses TCP, for example for long answers.
= If an answer fails to come, the client simply repeats the question.
? What does QUIC solve compared with TCP?
+ A lost packet no longer blocks other streams
- It makes IP addresses unnecessary on the way :: QUIC runs over UDP and IP.
- It increases the speed of light in the fibre :: No protocol can do that.
- It replaces Ethernet in the local network :: It is at home much further up.
= Every stream has its own order, so a gap only holds up the stream concerned.

== challenge | Challenge: choose the transport | 9
@text
Your company develops a telemedicine platform with four functions. The developers want to “use TCP for everything, then we are safe”. Advise them.

**F1** live ultrasound image during a remote examination · **F2** transfer of the finished examination report · **F3** heartbeat value every 0.5 s to a display · **F4** time synchronisation of the devices
@tool seq id=reliability
@quiz
?match Assign the most suitable transport.
+ F1 live image -> UDP, because late images are worthless
+ F2 report -> TCP, because every byte must be right
+ F4 time synchronisation -> UDP, because delay falsifies the result and the messages are tiny
= The decisive question is always: is a gap or a delay worse?
? F3: one heartbeat value is lost with UDP. What is the best reaction of the application?
- Restart the connection and begin from the first value again :: One gap is no reason for that.
- Request the lost value again and hold back all later ones :: That would be the behaviour of TCP: the display would lag behind.
- Ignore the matter completely, even if it lasts for minutes :: Loss over a longer period must be noticed.
+ Carry on, and raise the alarm if several are missing
= UDP hands over responsibility to the application. It should judge what the loss means.
? In the tool, segment 2 is lost. How does the sender notice this before a timer expires?
- By an ICMP message of the receiver :: Loss is not reported by ICMP.
+ By three duplicate acknowledgements
- By a DNS query of the receiver :: DNS has nothing to do with it.
- It does not notice anything at all :: It counts the acknowledgements.
= The receiver keeps repeating the number of the byte it is missing. After three duplicates the sender repeats it at once (fast retransmit).
? F2 is transferred by TCP to a device whose memory is full. The network is idle. What limits the rate?
+ The window of the receiver
- Congestion control of the sender :: There is no overload in the network.
- The TTL of the packets on the way :: It counts routers, not memory.
- The MTU of the local network :: It limits the packet, not the rate.
= The receiver announces how much it can still accept.

%% session | Layer 5: Session | Starting, holding and ending a dialogue.
== session-concept | What a session is | 10
@goals
- Distinguish a session from a transport connection
- Name the tasks of the session layer
- Give modern examples of session functions
@terms
- Session: a logically connected dialogue that may span several connections
- Dialogue control: agreement on who may send when
- Checkpoint: a point from which an interrupted transfer can resume
- Session ID: an identifier that assigns requests to a session
@theory
### Connection and session
You shop online: choose shoes, look at a jacket, then lose reception in a tunnel. The TCP connection breaks. Two minutes later you reload the page, and the shoes are still in the basket. The connection was new, the **session** was the same.

A session is a dialogue with a memory. It can use several connections one after another or at the same time, and it can outlive interruptions.
### Tasks according to OSI
1. **Establish, maintain, end** a dialogue, including the question who is taking part.
2. **Dialogue control**: both at the same time or alternately?
3. **Synchronisation**: setting checkpoints. If a 10 GB transfer breaks off after 9 GB, it continues from the last point.
### Where is this today?
Hardly any protocol of the Internet belongs *only* to layer 5. The tasks have moved into others:

| Function | Today in |
|---|---|
| Recognising a user again | Cookies and tokens of web applications |
| Setting up and ending calls | SIP |
| File shares with login | SMB sessions |
| Resuming a secure connection | TLS session resumption |
| Remote procedure calls | RPC |

When someone names a “layer 5 problem”, they usually mean: the connection works, but the *state of the dialogue* has been lost.
@example Logged out by the load balancer
In a web shop customers are randomly logged out. The load balancer distributes requests to three servers, but each server remembers the logins only in its own memory. If a customer reaches a different server, that one does not know them. TCP works perfectly, the session does not. Solution: a common session store for all servers.
@check
? The Wi-Fi drops out, the phone switches to mobile data, and the shopping basket is still there. What survived?
- The TCP connection :: With a new IP address the old TCP connection is over.
- The IP address :: The mobile network has assigned a new one.
- The MAC address of the access point :: It is no longer involved.
+ The session
= The application recognised the user by an identifier and continued the dialogue.
? A 50 GB transfer breaks off after 48 GB and continues from there. Which function of the session layer does this correspond to?
- Dialogue control :: It decides who may send when.
+ Checkpoints
- Encryption :: It changes the form, not the progress.
- Routing :: It is a task of layer 3.
= Checkpoints mark what has been safely received.
? Users are logged out whenever the load balancer chooses another server. What do you recommend?
- A larger MTU for all three servers :: The packets arrive without problems.
- Replacing the switch in front of them :: It forwards correctly.
+ A common store for the sessions
- Shorter network cables to the servers :: Layer 1 is not involved.
= The state of the dialogue must be available wherever the next request arrives.

== session-faults | Sessions in practice | 9
@goals
- Explain idle timeouts and keepalives
- Recognise typical session faults
- Assess the security significance of session identifiers
@terms
- Idle timeout: ending of a connection or session after a period without traffic
- Keepalive: a small message that shows that the other side is still there
- Session hijacking: taking over a session with a stolen identifier
@theory
### Silence is ambiguous
An open connection over which nothing is being sent looks exactly like one whose other end has been switched off. Devices along the way, such as firewalls and NAT routers, only have limited memory for connections. After some time without traffic they delete the entry: an **idle timeout**.

The end devices do not notice. The next packet meets a firewall that no longer knows the connection and discards it. Users say: “If I leave the program open during lunch, it hangs afterwards.”

The remedy is **keepalives**: small messages at intervals that are shorter than the timeout.
### Identifiers are keys
After login, a web application issues an identifier, usually in a cookie. Whoever presents it *is* the user in the eyes of the application, with no password needed. Hence:

1. Transmit only over encrypted connections.
2. Make it long and random.
3. Expire after inactivity and at logout.
4. Do not put it into a URL, where it is stored and passed on.
### Recognising session faults
| Observation | Suspicion |
|---|---|
| Hangs after a break, reconnecting helps | Idle timeout on the path |
| Random logouts | Session is not shared between servers, or expires too early |
| Two users see each other’s data | Session mix-up, for instance by a faulty cache: a security incident! |
@example The database at 8 a.m.
Every morning, the first query of a merchandise system fails, the second works. At night there is no traffic, and after 60 minutes the firewall between application and database forgets the connections. The application tries to reuse a dead one. A keepalive every 10 minutes solved a fault that had been attributed to the database for months.
@check
? An SSH session hangs whenever it has not been used for 30 minutes. What helps?
+ Keepalives at shorter intervals
- A longer password for the account :: The login itself works.
- A different DNS server in the PC :: The name was resolved long ago.
- Turning off the TTL of the packets :: It cannot be turned off, and it does not count time.
= Regular traffic keeps the entry in the firewall or NAT table alive.
? Why is a stolen session identifier dangerous even without the password?
- It contains the password in readable form :: Well-made ones do not.
- It changes the MAC address of the user :: It is only a string of characters.
- It is not; only the password counts :: Nobody is asked for the password again.
+ Whoever presents it is taken for the user
= That is why identifiers must be encrypted in transit and must expire.
? A firewall deletes a connection after an idle timeout. What do the two end devices notice at that moment?
- They receive a warning from it :: Usually the entry is deleted silently.
+ Nothing, until the next packet
- Their IP addresses change at once :: Addresses do not depend on the firewall table.
- The link light of both goes out :: The cable is still connected.
= Therefore the fault appears later, when the connection is used again.

== challenge | Challenge: the session detective | 8
@text
Three departments report problems. In all three cases, ping, port tests and name resolution are fine.

- **Purchasing:** the ordering program freezes after the lunch break. Restarting it helps.
- **Sales:** the CRM asks for a login again and again, at random, since a second application server was added.
- **HR:** an employee saw another person’s payslip for a moment.
@quiz
?match Match case and most likely cause.
+ Purchasing -> Idle timeout of a firewall on the path
+ Sales -> Session data are not shared between the two servers
+ HR -> Session mix-up, for example by a wrongly configured cache
= Time pattern, change history and the type of wrong content are the decisive hints.
? Which case has the highest priority, and why?
- Purchasing, because it occurs every day :: It is annoying, but nobody is harmed.
- Sales, because most people are affected :: Nobody has seen somebody else’s data there.
+ HR, because confidential data were seen
- All equal, so in the order of arrival :: A data leak cannot wait.
= A disclosure of personal data is a security incident with possible reporting obligations.
?order Bring the life of a secure web session into the right order.
+ TCP connection is opened
+ TLS protects the channel
+ The user logs in
+ The server issues a session identifier
+ The identifier expires at logout or after inactivity
= The identifier must only be issued when the channel is protected and the user is known.

%% presentation | Layer 6: Presentation | The same meaning on different machines.
== encoding | Character sets, formats and compression | 11
@goals
- Explain why data need a common representation
- Describe ASCII, Unicode and UTF-8
- Distinguish lossless from lossy compression
@terms
- Serialisation: converting a data structure into a sequence of bytes
- UTF-8: the prevailing encoding of Unicode, with 1 to 4 bytes per character
- MIME type: an indication of the content type, for example `image/png`
- Endianness: the order in which the bytes of a number are stored
@theory
### Bytes have no meaning
The byte `0xE9` is “é” in one system, part of a Chinese character in another, and simply 233 in a third. Layer 6 ensures that both sides mean the same: which character set, which format, which byte order?
### Characters
**ASCII** covers 128 characters: enough for English, but not for Ə, ß or 你. **Unicode** gives every character in the world a number. **UTF-8** determines how this number becomes bytes:

| Character | Unicode | UTF-8 bytes |
|---|---|---|
| A | U+0041 | 41 |
| é | U+00E9 | C3 A9 |
| ə | U+0259 | C9 99 |
| 你 | U+4F60 | E4 BD A0 |

ASCII characters remain the same in UTF-8, which made the change easy. If “é” appears as “Ã©”, then UTF-8 bytes were read as the old Latin-1: a genuine layer 6 fault. The bytes arrived perfectly.
### Structure and size
Programs exchange structures such as lists and records. **JSON** and **XML** represent them as text, Protocol Buffers and others as compact binary. HTTP states the format by means of a **MIME type**: `Content-Type: application/json; charset=utf-8`.

**Compression** saves bandwidth:

- **Lossless** (gzip, Brotli, PNG): the original can be restored exactly. For text, programs, tables.
- **Lossy** (JPEG, MP3, H.265): what people hardly notice is left out. For photos, sound, video.

Compressing what has already been compressed achieves nothing.
@example The invoice with strange characters
A customer from Baku receives an invoice made out to “Æliyev” instead of “Əliyev”. The network transferred each byte correctly, as the checksums show. The shop stores in UTF-8, the invoicing program reads it as a different character set. No cable, no router and no firewall can repair this. It is enough to agree on one encoding.
@check
? A page shows “cafÃ©” instead of “café”. What happened?
- Packets were lost on the way :: Then text would be missing rather than altered in a regular way.
+ UTF-8 was read as another character set
- The TTL of some packets expired :: Then nothing would have arrived.
- The server is heavily overloaded :: It would be slow, not illegible.
= The bytes are right, their interpretation is not.
?sort Which type of compression fits?
+ Lossless: Program file; Contract as text; Database backup
+ Lossy: Holiday video; Music for streaming
= Wherever every byte counts, compression must be lossless.
? Which HTTP header tells the browser how to interpret the content?
- Host :: This names the requested website.
- Content-Length :: This states the size.
- Date :: This is the time of the answer.
+ Content-Type
= It contains the MIME type and, for text, the character set.

== encryption-layer | Encryption as representation | 12
@goals
- Explain symmetric and asymmetric encryption in outline
- Describe what TLS protects and what it does not
- Explain where TLS belongs in the OSI model
@terms
- Encryption: conversion into a form that is readable only with the key
- Symmetric / asymmetric: the same key on both sides / a pair of public and private key
- Certificate: a statement signed by a trusted authority that a public key belongs to a name
- TLS: Transport Layer Security, protects most connections on the Internet today
@theory
### Encryption changes the form, not the content
From the point of view of the model, encryption is a special kind of representation: the same message in a form that only the intended person can read.

- **Symmetric** (AES, ChaCha20): one common key. Very fast, but how does the key get to the other side safely?
- **Asymmetric** (RSA, elliptic curves): a public and a private key. Slower, but it solves the problem of exchange.

TLS combines both: asymmetric methods for authentication and key agreement, symmetric for the actual data.
### What TLS provides
::seq id=http | Compare https and http. What can someone on the path see in each case?

1. **Confidentiality**: nobody can read along.
2. **Integrity**: changes are noticed.
3. **Authenticity**: the certificate proves that the server really belongs to the name.

What TLS does *not* hide: that you communicate, with which IP address, when and how much, and usually the name of the server as well (SNI). And it does not guarantee that the operator is honest. A fraudulent shop can also have a valid certificate for *its own* name.
### Where does it belong?
TLS lies above TCP and below HTTP. It negotiates sessions (layer 5) and converts representation (layer 6). In the TCP/IP model it is simply part of the application layer. Encryption also exists on other layers: WPA3 protects the radio link (2), IPsec protects packets (3). They complement one another: WPA3 ends at the access point, TLS reaches all the way to the server.
@example The café Wi-Fi
In a café with an open Wi-Fi you open your bank’s site via https. The person at the next table captures all packets. They see the IP address and the name of your bank, and that 48 KB came back, but neither user name nor balance. If the connection were http, they would read everything. If your browser reports a *certificate error*, however, you should stop: somebody might be pretending to be the bank.
@check
? What can an observer in the same open Wi-Fi *not* see with an https connection?
- The IP address of the server :: Routers need it; it is in clear text.
- The amount of data :: The length of the packets is visible.
+ The content of the page
- The time of access :: Every packet has a time in the recording.
= TLS protects the content, not the fact of communication.
? Why does TLS use both asymmetric and symmetric encryption?
+ One solves the key exchange, the other is fast
- One is for sending, the other one for receiving :: Both directions use symmetric keys.
- Two methods together give twice as many bits :: Security is not added up like this.
- Older computers understand only one of the two :: Both are needed in every connection.
= Each method is used where its strengths lie.
? A website has a valid certificate. What does that prove?
- The operator is trustworthy :: A certificate says nothing about their intentions.
- The site contains no malware :: Nobody checks the content for it.
- The server is in your country :: The place is not part of it.
+ The server belongs to the name
= It confirms the assignment of name and key.

== challenge | Challenge: representation or transport? | 8
@text
An import from a partner company fails. You receive three samples of the received data and have to decide where the problem lies.

- **S1:** `MÃ¼ller; 12,50; 2024-03-04`
- **S2:** `U2FsdGVkX1+8b…` (unreadable, but length and checksum match)
- **S3:** `Müller; 12,5` (the file ends in the middle of a line)
@quiz
?match Match sample and cause.
+ S1 -> Wrong character set when reading
+ S2 -> Data are encrypted or encoded, and the step for conversion is missing
+ S3 -> Incomplete transfer
= S1 and S2 are matters of representation (layer 6). S3 was not completely transferred.
? S1: the partner asks whether you could “repeat the transfer over a better line”. What do you answer?
- Yes, a better line repairs characters :: It would deliver the same bytes again.
+ No, the encoding must be stated
- Yes, but only if it goes by fibre :: The medium does not change the bytes.
- No, the file must be written by hand :: Converting it takes a second.
= A better transport delivers the same bytes, which would be misread in the same way.
? The file is to be compressed *and* encrypted. In which order?
+ Compress first, then encrypt
- Encrypt first, then compress :: Encrypted data look random and can hardly be compressed.
- The order does not matter at all :: The size of the result differs greatly.
- The two of them exclude each other :: They are often used together.
= Compression uses patterns; good encryption removes them.
? The partner writes dates as 04/03/2024. Why is this a risk?
- Slashes are not permitted in networks :: Every character may be transmitted.
- The date will be encrypted by mistake :: The notation does not trigger anything.
+ It may mean 4 March or 3 April
- It exceeds the MTU of the line :: Ten characters fit into every packet.
= Representation includes meaning. ISO 8601 is unambiguous.

%% application-layer | Layer 7: Application | Where the network meets the purpose.
== app-protocols | Protocols that users rely on | 12
@goals
- Explain what belongs to layer 7 and what does not
- Describe the request–response pattern using HTTP
- Assign important application protocols to their purpose and port
@terms
- Application protocol: the rules by which programs exchange requests and answers
- Status code: a number with which a server reports the result, for example 200 or 404
- Method: the kind of HTTP request, such as GET or POST
- API: an interface through which programs, not people, use a service
@theory
### Not the program, but its language
Layer 7 is often confused with “the application”. The browser itself is *not* part of the layer, but the protocol it speaks is: **HTTP**. Different browsers therefore understand every web server.
### HTTP as a model
```
GET /menu HTTP/1.1
Host: canteen.example

HTTP/1.1 200 OK
Content-Type: text/html
```

A request consists of method, path and headers; the answer of status code, headers and content. The first digit of the status code gives the direction:

| Code | Meaning | Example |
|---|---|---|
| 2xx | Success | 200 OK |
| 3xx | Look elsewhere | 301 Moved Permanently |
| 4xx | Error in the request | 404 Not Found, 403 Forbidden |
| 5xx | Error in the server | 500, 503 Service Unavailable |

4xx or 5xx is a valuable distinction: does *your* side need to change something, or *theirs*?
### Overview
| Purpose | Protocol | Port |
|---|---|---|
| Web | HTTP / HTTPS | 80 / 443 |
| Names | DNS | 53 |
| Sending mail | SMTP | 25 between servers, 587 from clients |
| Reading mail | IMAP | 143, 993 encrypted |
| Remote control | SSH, RDP | 22, 3389 |
| File shares | SMB | 445 |
| Monitoring | SNMP | 161 |
| Time | NTP | 123 |
@example Which side is to blame?
A supplier’s ordering interface returns 503 for all requests. The own administrator has been checking the firewall for an hour. But 503 means: “The service is temporarily unavailable”, and this answer came from the *supplier’s* server. The request arrived, was understood and could not be processed. A phone call would have been the right tool.
@check
? What belongs to layer 7?
- The browser window :: The program uses the layer but is not part of it.
- The network cable :: This is layer 1.
- The IP address :: This is layer 3.
+ HTTP
= Layer 7 comprises the protocols that applications use.
? A server responds with 403. What do you conclude?
- The server is switched off :: Then no answer would come.
+ It refuses the access
- The network cable is damaged :: The request and the answer have got through.
- The server has an internal error :: This would be 5xx.
= 4xx: the request cannot be fulfilled as it is, here for lack of permission.
?match Match protocol and purpose.
+ SMTP -> Sending mail
+ IMAP -> Reading mail on the server
+ SSH -> Encrypted remote command line
+ SNMP -> Querying the state of network devices
= Each protocol is specialised in one task.
@practice Read an HTTP dialogue | capture id=web
Use the filter `http` and examine the packets.
?input Which path does the browser request?
+ /index.html
= In the first HTTP packet: GET /index.html HTTP/1.1.
?input Which status code does the server return?
+ 200
= HTTP/1.1 200 OK.
? In which header field is the name of the requested website?
+ Host
- User-Agent :: This describes the browser.
- Content-Type :: This describes the format of a content.
- Accept :: This tells what the browser can read.
= One server can host many sites under one IP address. The Host field distinguishes them.
? Could a third party read this page along the way?
- No, HTTP is always encrypted :: Only HTTPS is.
- Only the operator of the server :: Everybody on the path sees the same bytes.
- Only with the password of the page :: There is no password here.
+ Yes, it is HTTP without TLS
= You are just reading it yourself in the capture.

== layer7-devices | When the network looks at the content | 10
@goals
- Explain what “layer 7 load balancing” or “layer 7 firewall” means
- Compare decisions at layer 4 and layer 7
- Name limits set by encryption
@terms
- Reverse proxy: accepts requests on behalf of servers
- TLS termination: the point at which encryption ends
- Deep packet inspection: examination of the content, not only the headers
@theory
### Who looks at what
“Layer 7” in a product name means: this device understands the application protocol.

| Decision | Layer 4 | Layer 7 |
|---|---|---|
| Load balancer | “Port 443, next server” | “/images to server group B, /api to group C” |
| Firewall | “TCP 443 permitted” | “Webmail yes, file upload no” |
| Health check | “Port open?” | “Does the login page load without errors?” |

Layer 4 is fast and universal, layer 7 is precise and more demanding.
### Encryption limits the view
If the content is encrypted, no device along the way can see it. So a layer 7 device has to be the **end** of the TLS connection. A reverse proxy in front of the company’s own servers can do this without problems, because it has the certificate for them.

It is different for employees’ outgoing traffic. The firewall would have to present itself as each website, using a certificate that the company installs on its own devices. This is technically possible, but it affects privacy, breaks some applications and creates a very attractive target.
### Different tests, different truths
A ping (3) succeeds, the port (4) is open, and yet the shop is “down” because its database is missing. Monitoring should therefore measure what users experience: *does the login page load in under two seconds?*
@example The health check that lied
A load balancer checks its servers by TCP connection to port 443. One of the servers has a full hard disk: it accepts connections, but answers every request with error 500. One in four customers sees an error page, while monitoring shows green. After changing to a check that requests `/health` and expects a 200, the faulty server is removed within seconds.
@check
? A load balancer sends `/video` to other servers than `/shop`. At which layer does it decide?
- Layer 4, by the port :: Both paths use the same port.
- Layer 3, by the address :: Both have the same address.
+ Layer 7, by the path
- Layer 2, by the MAC address :: It says nothing about the page.
= The path is part of the HTTP request.
? What must a device do to check encrypted web content?
- Increase the TTL of the packets :: It does not open any content.
+ End the TLS connection itself
- Learn the MAC address of the server :: This belongs to layer 2.
- Nothing; encryption does not affect it :: It only sees random bytes.
= Only the end points of the encryption see the content.
? A health check only tests whether port 443 is open. What can it miss?
- A server that is switched off :: Then the port would not be open either.
- A cut network cable of the server :: The port would stay silent.
- A crashed web service without a listening port :: The connection would be refused.
+ An application that only delivers errors
= An open port only proves that layer 4 works.

== challenge | Challenge: which layer answers? | 9
@text
The web shop `shop.example.test` “does not work”. You perform five tests:

1. `nslookup shop.example.test` → 198.51.100.7
2. `ping 198.51.100.7` → replies
3. TCP connection to port 443 → succeeds
4. TLS → certificate valid
5. `GET /` → **HTTP 503 Service Unavailable**
@quiz
? Which layers are proven to work by tests 1 to 4?
+ Layers 1 to 6
- Only layers 1 to 3 :: Port and TLS were tested as well.
- All of the seven :: The application itself reports a failure.
- None, since the shop does not work :: Four tests were successful.
= The remaining fault is in the application or behind it.
? What does the 503 suggest?
- The user mistyped the address :: This would tend to be 404.
- The user is not permitted to view the page :: That would be 401 or 403.
+ The service behind the front end is missing
- The firewall blocks port 443 :: Then test 3 would have failed.
= 5xx: the server side cannot fulfil a valid request.
?match Which test belongs to which layer?
+ ping -> Layer 3
+ TCP connection to port 443 -> Layer 4
+ Certificate check -> Layer 6
+ GET / -> Layer 7
= Each tool tests up to a certain height, and implicitly everything below it.
? The operator says: “Our monitoring is green, we ping every minute.” What do you recommend?
- Pinging every second in place of every minute :: It remains a test of layer 3.
+ A check that requests a page
- A check of the MAC address of the server :: This is even further down.
- Switching off the monitoring altogether :: Then nobody would notice anything.
= Monitoring should test the layer that users need.

%% encapsulation | Encapsulation in Detail | Follow one message through all seven layers and back.
== down-the-stack | Down the stack | 12
@goals
- Describe encapsulation with sizes and units
- Calculate the overhead of a small and a large message
- Explain how each header points to the next protocol
@terms
- Encapsulation: adding a header (and trailer) at each layer
- De-encapsulation: the reverse process at the receiver
- Overhead: share of transmitted bytes that is not content
- MSS: maximum segment size, the largest TCP payload per segment, usually 1460 bytes on Ethernet
@theory
### Step by step
::encapsulation model=osi | Move the message down through the layers, over the cable and up again.

A request of 100 bytes becomes:

1. Layers 7–5: 100 bytes of HTTP.
2. Layer 4: + 20 bytes TCP = **120** (segment).
3. Layer 3: + 20 bytes IPv4 = **140** (packet).
4. Layer 2: + 14 bytes header + 4 bytes FCS = **158** (frame).
5. Layer 1: + 8 bytes preamble + 12 bytes minimum gap = 178 byte-times on the wire.

Efficiency: 100 ÷ 178 = 56 %. With a full segment it is 1460 ÷ 1538 = 95 %. Small messages are expensive, which is why protocols try to combine them.
### The chain of pointers
How does the receiver know what is inside? Each header names the next:

| Header | Field | Value |
|---|---|---|
| Ethernet | EtherType | 0x0800 → IPv4 |
| IPv4 | Protocol | 6 → TCP, 17 → UDP, 1 → ICMP |
| TCP | Destination port | 443 → the web server program |

Break the chain at one point, and the rest is only bytes. That is also how analysis programs find their way.
### Where does 1460 come from?
MTU 1500 − 20 (IPv4) − 20 (TCP) = **1460** bytes MSS. Both sides announce their value in the handshake. With IPv6 the header has 40 bytes, so 1440 remain. Each tunnel takes some more: VPNs are typically at 1350 to 1400.
@example Why a chat costs more than you think
An employee on a ship pays per megabyte. He writes 1000 messages of 20 characters: 20 KB, he thinks. On the line each message costs about 40 bytes of TCP/IP header plus encryption, and an acknowledgement in return. In fact it is well over 150 KB. The content is the smallest part.
@check
?input A TCP payload of 500 bytes is sent with IPv4 and Ethernet (no options). How large is the frame including FCS?
~ bytes
+ 558
= 500 + 20 + 20 + 14 + 4 = 558.
? Which field tells the receiver to hand the content of an IPv4 packet to UDP?
- The EtherType 0x0800 :: It points from Ethernet to IPv4.
- The destination port :: It points from UDP to the application.
- The TTL of the packet :: It counts the routers.
+ The protocol field, value 17
= Each header points to the next: EtherType → protocol → port.
?input What is the MSS on a link with an MTU of 1400 bytes (IPv4 and TCP without options)?
~ bytes
+ 1360
= 1400 − 20 − 20 = 1360.

== up-the-stack | Up the stack, and in between | 11
@goals
- Describe what each device along the way unpacks
- Follow de-encapsulation at the receiver
- Predict at which layer a packet is discarded for a given error
@terms
- Intermediate system: a device that only processes the lower layers, for example switch or router
- End system: a device that processes all layers
- Silent discard: dropping without a message to the sender
@theory
### Not everyone unpacks everything
| Device | Unpacks up to | Does |
|---|---|---|
| Hub | 1 | Repeats bits |
| Switch | 2 | Reads the frame header, does not change it |
| Router | 3 | Removes the frame, evaluates IP, builds a new frame |
| Classic firewall, NAT | 4 | Also reads ports |
| Proxy | 7 | Ends the connection and opens a new one |
| Receiver | 7 | Complete |

Every router therefore goes up to layer 3 and down again. With three routers in between, the frame is built four times, the segment only once.
### Checks on the way up
The receiver checks at each level and discards on failure:

1. FCS wrong? Discard silently (2).
2. Destination MAC not mine? Ignore (2).
3. Destination IP not mine? Discard, if I am not a router (3).
4. Nobody listening on this port? TCP: reset; UDP: ICMP “port unreachable” (4).
5. Request not understood? The application responds with an error (7).

You can read this list backwards as a diagnostic aid. The **type of the answer** tells you how far a packet got. Silence means layer 1 to 3 or a firewall, a reset means layer 4, a 404 means layer 7.
### Same message, different faces
What HTTP calls a “request” is for TCP a sequence of bytes, for IP a payload, for Ethernet a filling between header and FCS. One HTTP message can be spread over many segments, and one segment can contain several messages. Boundaries on one layer mean nothing to another.
@example Three doors, three answers
You test three servers. The first does not respond at all: the way or a firewall. The second answers immediately with “connection refused”: the machine is running, the service is not. The third says “500 Internal Server Error”: machine and service are running, the application is faulty. Three phone calls to three different teams, and no one is sent in the wrong direction.
@check
? Between two hosts there are 2 routers. How often is a new Ethernet frame built (including by the sender)?
- Once :: Every router builds a new frame.
+ 3 times
- 2 times :: The sender builds one too.
- 7 times :: Layers are not counted here.
= Sender, first router, second router.
?match How far did the request get?
+ “Connection refused” -> Layer 4 of the destination host
+ “404 Not Found” -> Layer 7 of the destination host
+ “Destination net unreachable” from a router -> Layer 3 of a router on the way
= The type of answer reveals the layer that generated it.
? Which device unpacks a packet only up to the frame header and leaves it unchanged?
+ Switch
- Router :: It removes the frame and builds a new one.
- Proxy :: It works up to layer 7.
- Receiver :: It unpacks everything.
= A switch reads the MAC addresses and passes the frame on unchanged (apart from VLAN tags).
@practice Follow the journey | flow net=internet from=PC1 to=WEB op=http
The tool opens the page on WEB. Step through it and examine the frame details.
? What happens first after clicking on Send?
- PC1 sends a SYN to WEB :: To send it, PC1 needs the MAC address of the gateway first.
- WEB sends the page to PC1 :: Nobody has asked for it yet.
+ PC1 asks for the gateway by ARP
- R1 sends a DNS query to WEB :: Routers do not look up names for users.
= Without the destination MAC address, no frame can be built.
?input How many different routers does the request pass?
+ 3
= R1, R2, R3.
? Compare the frame details before and after R2. What has changed?
- Both IP addresses of the packet :: They remain from end to end.
- The TCP ports of the connection :: A router does not touch them.
- Only the destination IP address :: It is needed until the end.
+ Both MAC addresses and the TTL
= Frame new, TTL minus one, the rest untouched.

== challenge | Challenge: calculate and argue | 9
@text
A sensor sends a measurement of **12 bytes** once per second by UDP over IPv4 and Ethernet. UDP header: 8 bytes. A colleague says: “12 bytes per second, that is nothing.” There will be 50 000 sensors at one receiver.
@tool encapsulation model=tcpip
@quiz
?input How many bytes does the frame have before padding (Ethernet header and FCS included)?
~ bytes
+ 58
= 12 + 8 + 20 + 14 + 4 = 58.
? What does Ethernet do with it?
- It sends the frame as it is :: It is shorter than the minimum.
+ It pads it to 64 bytes
- It discards it as too short :: The sender pads it so that this does not happen.
- It combines it with the next measurement :: Ethernet knows nothing of measurements.
= 40 bytes of payload are padded to 46.
?input Including preamble and gap (20 bytes), each measurement occupies 84 bytes on the wire. How many Mbit/s are that for 50 000 sensors at one measurement per second?
~ Mbit/s
+ 33.6
+ 33,6
= 84 × 8 × 50 000 = 33 600 000 bit/s = 33.6 Mbit/s, of which only 4.8 are content.
? How can the overhead be reduced most effectively?
+ Several measurements in one packet
- Shorter cables between sensors and receiver :: The length does not change any header.
- Switching from UDP to TCP :: Its header is larger, and there are acknowledgements too.
- Reducing the TTL in each packet :: The field has the same size with every value.
= Headers are due per packet. Ten values in one packet save nine sets of headers, at the price of delay.

%% osi-troubleshooting | Troubleshooting with the Model | From memorised layers to a working method.
== methods | Bottom-up, top-down, divide and conquer | 12
@goals
- Compare three search strategies and choose one on the basis of symptoms
- Assign a test to each layer
- Describe a structured troubleshooting process
@terms
- Bottom-up: search from layer 1 upwards
- Top-down: search from layer 7 downwards
- Divide and conquer: start in the middle and decide the direction by the result
- Baseline: known normal state for comparison
@theory
### Three strategies
| Strategy | Start | Suitable if |
|---|---|---|
| Bottom-up | Cable, link | New installation, nothing works, after building work |
| Top-down | Application | One application affected, everything else works |
| Divide and conquer | Layer 3, with ping | Unclear. Ping works → go up. Ping fails → go down |

“Divide and conquer” is the best default: a single ping rules out half of the layers. A further method is to **follow the path**: test hop by hop from source to destination.
### One test for each layer
| Layer | Question | Tool |
|---|---|---|
| 1 | Is there a link? | Light, `show interfaces status`, `ip link` |
| 2 | Do neighbours answer? | `arp -a`, MAC table, VLAN |
| 3 | Is the remote network reachable? | `ping`, `traceroute`, `ip route` |
| 4 | Is the port open? | `curl`, `ss` on the server |
| 5–7 | Does the service answer correctly? | `nslookup`, `curl`, logs |
### The process around it
1. **Define** the problem: who, what, since when, what has changed?
2. **Gather** facts, without changing anything.
3. Form a **hypothesis**, starting with the most probable.
4. **Test** it, changing one thing.
5. If it was wrong: undo the change, next hypothesis.
6. **Verify** with the user that it is solved.
7. **Document** cause and solution.

Steps 1 and 7 are the ones most often skipped, and they save the most time. “What has changed since yesterday?” solves more faults than any device.
@example “Nothing works!”
An entire department reports: “Nothing works!” A beginner starts to check cables. An experienced colleague asks three questions. Who? *Only accounting.* What exactly? *Only the invoicing program, the web works.* Since when? *Since this morning; the server got an update last night.* Web works, so layers 1 to 3 are fine for these users. Top-down is the right strategy, and after four minutes the stopped service has been found.
@check
? After renovation, ten new sockets do not work at all. Which strategy do you choose?
- Top-down, starting with the application :: Nothing works, so the lowest layer comes first.
- Reinstalling the PCs at the new desks :: The PCs are not new, the sockets are.
+ Bottom-up, starting with the cable
- Waiting until the users report it again :: The report is already there.
= New cabling and total failure point to layer 1.
? Ping to the server works, the web page does not load. How do you proceed?
- Downwards: cable, link, VLAN :: A working ping shows that layers 1 to 3 are fine.
- I replace the switch of the user :: It carries the ping.
- I change the IP address of the PC :: The address works.
+ Upwards: port, service, program
= The result of the middle test determines the direction.
?order Order the troubleshooting process.
+ Define the problem
+ Gather facts
+ Form a hypothesis
+ Test it with a single change
+ Verify the solution with the user
+ Document cause and solution
= Measure and think first, change afterwards.

== one-fault | One fault, three ways | 14
@goals
- Follow the same fault bottom-up, top-down and from the middle
- Say after each test what it has proven and what not
- Find the test that separates two possible causes
@terms
- Evidence: a result that rules out at least one possible cause
- Separating test: a test that gives a different result for two causes
- Proof: a failed test directly above a passed one
@theory
### The same fault, searched three times
A user reports: “The time sheet does not open.” The cause, which nobody knows yet: the web service on the server has stopped. Three colleagues start to search.

- **Aysel, bottom-up:** link light on, gateway in the ARP table, ping to the server works, port 443 refused. Four tests.
- **Ben, top-down:** page does not load, no certificate to see, port 443 refused, ping works. Also four tests.
- **Chen, from the middle:** ping works, so upwards; no certificate, so down again; port 443 refused. Three tests.

::threeways fault=port | Let the three search step by step. Then choose “cable broken” and “error in the program”: who wins now?

All three stop at the **same place**: a test that fails, directly above one that works. That is the proof. The strategy only decides how soon you get there. If you have a good suspicion, start there; if you have none, start in the middle.
### What a result proves
Write down two things after each test: what is now **certain**, and what is **still possible**. Most wrong turns begin with a test that was given too much weight.

| Result | Certain | Still possible |
|---|---|---|
| Ping is answered | Layers 1 to 3, in both directions | Anything from layer 4 upwards |
| Ping is not answered | Almost nothing | Way broken, host off, or ping simply blocked |
| Port refuses at once | The host is there and reachable | Service stopped, wrong port, or a firewall that refuses |
| Port stays silent | Nothing about the service | Firewall discards, way broken, host off |
| Page shows error 500 | Everything up to the program works | Program, its database, its storage |

Note the second line: a **successful** ping proves much, a **failed** one little. If a ping stays without an answer, test the port all the same.
### Same symptom, different layers
“The page does not open” is what users say when the cable has been pulled out, the name cannot be resolved or the certificate has expired. Searching by symptom alone leads nowhere. Look for the test in which the **suspects differ**:

| Suspects | Separating test |
|---|---|
| Name service or web service? | Call the server by its address |
| Service stopped or port blocked? | Port test: refused at once, or silence? |
| Wrong VLAN or wrong gateway? | Does any neighbour answer ARP? |
| This PC or the server? | The same page from a second PC |

::evidence case=1 | Eight cases, always the same sentence of the user. Choose tests until only one cause is left, and only then decide.

A test that would turn out the same for all remaining suspects costs time and brings nothing, however quick it is.
@example The ping that proved nothing
A branch cannot reach the booking system. Ping to the server: no answer. So “the line is broken”, and the provider is called. He measures for two hours: the line is fine. Then somebody tests port 443: it answers with an expired certificate. The server had never answered pings; its firewall blocks them. One test of ten seconds would have saved two hours, and the question before it: what does this result really prove?
@check
? A ping to a server stays without an answer. Which conclusion is justified?
- The server is switched off :: It may be running and ignoring pings.
- The line to the server is broken :: This is only one of several possibilities.
+ None yet: test the port, too
- The web service on it has stopped :: The ping does not touch the service.
= A failed ping has many causes. Only together with a second test does it mean something.
? Either the web service has stopped or a firewall discards port 443 silently. Which test separates the two?
+ A port test
- A ping to the server :: It is answered in both cases.
- A look at the link light of the PC :: It is on in both cases.
- Resolving the name of the server :: It works in both cases.
= Refused at once: nobody is listening. Silence: somebody discards the packet.
?match What does the result prove?
+ Ping is answered -> Layers 1 to 3 work
+ Certificate warning -> The port is open
+ Error 500 -> The web server is running
= Even an error message is a success for everything beneath it.
@practice Prove it, do not guess | evidence case=2
Solve cases 2 to 4 in the tool, each with as few tests as possible.
? What was the cause in case 2?
- A cable that was pulled out :: The link light is on.
+ The wrong VLAN
- A wrong gateway address :: Then the gateway would be in the ARP table.
- A stopped web service :: The ping would be answered.
= Link on, but not even the gateway answers ARP: this is layer 2.
? In case 3 the port test by address works, but the page does not load. What is the separating test?
- The link light :: It is on in all the remaining cases.
- The ARP table :: The gateway is present in all of them.
- The ping by address :: It works in all of them.
+ Resolving the name
= The address works, the name does not: the name service is missing.

== symptom-reading | Reading symptoms | 11
@goals
- Infer the most probable layer from symptoms
- Use comparison to narrow down a fault
- Avoid common errors in reasoning
@terms
- Scope: who and what is affected
- Correlation: two events at the same time, which need not be cause and effect
- Escalation: passing on to another team with all facts gathered
@theory
### The scope tells you the place
| Affected | Look at |
|---|---|
| One PC, everything | Its cable, port, configuration |
| One PC, one application | This application on this PC |
| All on one switch | This switch, its uplink |
| All in one VLAN | Gateway, DHCP range of this VLAN |
| All, one application | The server, its service |
| All, everything outside | Internet line, router, DNS |

Before you look at a single cable, ask for the scope. The common element of all those affected is your first suspect.
### Compare
A working neighbour is the best measuring device. Same switch, same VLAN, same application? Then what differs? In the previous lab you compared `ipconfig` outputs. The same method works for port configurations, routing tables and versions.
### Traps
1. **“It has always been like that.”** Faulty configurations can sleep for years until something else changes.
2. **Correlation.** The fault began when the new printer arrived. Perhaps that is a coincidence. Unplug it and test.
3. **First idea as truth.** Whoever is sure that it is DNS will only look at DNS. Look for evidence *against* your assumption.
4. **Two faults at once.** You fix one and nothing changes, so you undo it. That was wrong. Verify each step separately, layer by layer.
### Hand over properly
If another team has to continue, provide: scope, start, tests with results, what you ruled out. “Ping to 10.8.0.1 works, port 443 to 10.9.0.5 is refused since 7:40, affects all users, the server was updated at 2:00” is a report that somebody can work with.
@example Two faults on one Monday
After a power failure, a workshop has no connection. The switch had started without its VLAN configuration: repaired. Still no connection. The technician doubts his repair and undoes it. An hour later it turns out that the DHCP server had not started either. Both repairs together were necessary. Had he tested layer 2 on its own (does a neighbour answer?), he would have known that the first repair was right.
@check
?match Match scope and first suspect.
+ Everyone connected to switch SW7 -> SW7 or its uplink
+ A single PC, all applications -> This PC’s cable, port or configuration
+ All users, one application -> The server of this application
= The common element of those affected leads to the place of the fault.
? You repair a VLAN fault, but the user still has no access. What is the most sensible next step?
- Undo the repair immediately :: Perhaps it was right and there is a second fault.
+ Test layer 2, then go one layer up
- Change five settings at once and hope :: Then you would know even less.
- Declare the fault insoluble and close it :: One test is enough to continue.
= Several faults can overlap. Verifying each layer shows whether the repair had an effect.
? Which report helps the next team most?
+ “Since 9:10, all users: port 443 on 10.9.0.5 refused, ping works”
- “The Internet is broken on the whole floor, please come at once, it is urgent!” :: There is no address and no test in it.
- “The server is faulty again, exactly like last month, you know which one” :: Which one, and what does it do?
- “I have tried everything that I could think of, and nothing of it has helped” :: What exactly, and with what result?
= Scope, time, tests with results and changes allow work to continue directly.

== challenge | Challenge: one building, four faults | 25
@lab bottom-up

%% exam | OSI Model: final assessment
?match Match layer and task.
+ Layer 1 -> Turns bits into signals
+ Layer 2 -> Delivers frames on one link
+ Layer 3 -> Selects paths between networks
+ Layer 4 -> Delivers data to the right application
= Each layer answers its own question.
? What is the main benefit of layering for the development of networks?
- Data get shorter with each layer :: They grow, because headers are added.
- Errors can no longer occur at all :: They occur at every layer.
+ A layer can be replaced on its own
- Only one manufacturer is needed :: On the contrary, many can work together.
= Clear interfaces permit independent development.
? A frame with a wrong FCS arrives at the receiver. Which statement is correct?
- Ethernet corrects it with the help of the FCS :: The FCS only shows that there is an error.
- Ethernet requests it again from the sender :: There is no such request.
- It is delivered together with a warning :: Damaged frames are not passed on.
+ It is discarded without a message
= Layer 2 of Ethernet detects errors but does not repair them.
?input An HTTP request of 300 bytes is carried in TCP, IPv4 and Ethernet (no options). How large is the frame including FCS?
~ bytes
+ 358
= 300 + 20 + 20 + 14 + 4 = 358.
? Which statements about encryption are correct? Choose all that apply.
+ WPA3 protects the link up to the access point
- TLS hides the IP address of the server from observers :: Routers need it in clear text.
+ TLS protects the content up to the server
- A valid certificate proves that a shop is honest :: It only confirms the name.
= Range and object of protection differ from layer to layer.
? A packet with TTL 1 arrives at a router that would have to forward it. What happens?
- The router forwards it with TTL 0 :: With 0 it may not travel any further.
+ It ends here, and the sender is told
- The router resets the TTL to 64 :: Then loops would be endless again.
- The router sends it back as a broadcast :: Routers do not do this.
= The TTL reaches zero, the packet’s life is over.
?sort At which layer is the fault?
+ Layer 1: Fibre strands are swapped
+ Layer 2: Port is in VLAN 30 instead of 10
+ Layer 3: Default gateway is missing
+ Layer 4: The firewall blocks TCP 443
+ Layer 6: “Ã¼” appears instead of “ü”
= Signal, link, path, port, representation.
? The user reports: “After the lunch break my program hangs, restarting helps.” Which cause fits best?
+ An idle timeout on a firewall
- A broken pair in the cable :: It would have an effect all day.
- A wrong subnet mask in the PC :: It does not depend on the time of day.
- An expired certificate of the server :: Restarting would not help.
= The time pattern points to the state of the connection.
? Which test narrows down a completely unclear fault best at the start?
- Replacing the cable of the PC :: This tests only layer 1.
- Reading the source code of the program :: This is the last thing, not the first.
+ A ping to the destination
- Restarting all of the switches :: This is a change, not a test.
= A test in the middle of the model rules out one half at a stroke.
? Live voice transmission uses UDP. Why is this no disadvantage?
- UDP does not lose any packets :: It loses just as many.
- Voice is not affected by loss :: It is, but short gaps can be concealed.
- UDP encrypts the voice automatically :: It does not encrypt anything.
+ Repeated packets would come too late
= Timeliness outweighs completeness.
?order Order the de-encapsulation at the receiver.
+ Signals are converted into bits
+ The frame is checked and removed
+ The IP header is evaluated and removed
+ The TCP segment is assigned to a port
+ The application processes the data
= From the bottom up, each layer removes the header of its peer.
? “Connection refused” appears immediately. What do you know?
- The host is switched off :: Then there would be no quick answer.
+ The host is there, the service is not
- The DNS name was typed in wrongly :: Then no connection would have been tried.
- The cable of the PC is disconnected :: Then nobody could refuse anything.
= The reset comes from layer 4 of the destination host.

? A ping to the server fails, but port 443 on the same server answers. What do you note?
- The line is broken, call the provider :: The port answers across this very line.
- The port test must be wrong :: An answer is stronger evidence than silence.
- Layer 3 is faulty, layer 4 works :: Layer 4 cannot work without layer 3.
+ The way works, pings are blocked
= A successful test at a higher layer outweighs a failed one further down.
? Is the name service to blame, or the web server? Which test separates the two?
+ Calling the server by its address
- Looking at the link light of the PC :: It is on in both cases.
- Loading the page a second time by name :: The same failure would appear.
- Pinging the default gateway :: It answers in both cases.
= The address leaves out the name service. If the page comes now, the name was the problem.
?input A UDP message of 200 bytes is sent over IPv4 and Ethernet. Which length does Wireshark show, without the FCS?
+ 242
= 200 + 8 + 20 + 14 = 242.

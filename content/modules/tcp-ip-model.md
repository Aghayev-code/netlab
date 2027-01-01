%% tcpip-architecture | The TCP/IP Architecture | Four layers, one narrow waist, and a design that outlived its rivals.
== four-layers | Four layers instead of seven | 11
@goals
- Name the four layers of the TCP/IP model and map them to OSI
- Explain why different books show four or five layers
- Use both models appropriately
@terms
- Link layer: everything needed to deliver on one link (OSI 1 and 2)
- Internet layer: IP and its helpers (OSI 3)
- Host-to-host (transport) layer: TCP and UDP (OSI 4)
- Application layer: everything above (OSI 5 to 7)
@theory
### From practice, not from a committee
The OSI model was designed first and was to be filled with protocols afterwards. TCP/IP went the other way: first came working protocols, then a description of what had been built. RFC 1122 (1989) names four layers.

| TCP/IP | OSI | Task | Protocols |
|---|---|---|---|
| Application | 5, 6, 7 | Purpose, format, dialogue | HTTP, DNS, DHCP, SSH, TLS |
| Transport | 4 | Host to host, ports | TCP, UDP |
| Internet | 3 | Network to network | IP, ICMP |
| Link | 1, 2 | On one link | Ethernet, Wi-Fi, ARP |

::osi mode=compare | Click on a layer on either side to see its counterpart.
### Four or five?
Many textbooks separate the physical layer from the link layer and arrive at **five**. Both are common. The RFCs describe how IP uses a link, but not its physics: cables, radio and signals are the subject of other standards, for example those of the IEEE. In exams, look at which model is being asked about.

Another difference: TCP/IP does not have separate layers for session and presentation. Whoever needs these functions builds them into the application or uses a library such as TLS.
### Which model when?
- When **talking** about faults and devices, people use OSI numbers: “layer 2 switch”, “layer 7 attack”.
- When **working** with real protocols, headers and captures, you are in the TCP/IP model.

Nobody says “layer 4 of the TCP/IP model” for the application; they say “layer 7”. Living with both is normal.
@example Reading a job advertisement
“Experience with L2/L3 switching, TCP/IP troubleshooting and L7 load balancing.” In one line both models are mixed. L2, L3 and L7 are OSI numbers; TCP/IP is the protocol family. What is wanted: someone who understands MAC and IP forwarding, can analyse real traffic, and has worked with devices that evaluate HTTP.
@check
?match Map the TCP/IP layers to OSI.
+ Application -> OSI layers 5 to 7
+ Transport -> OSI layer 4
+ Internet -> OSI layer 3
+ Link -> OSI layers 1 and 2
= The top and bottom layers combine several OSI layers.
? In which TCP/IP layer is TLS placed?
+ Application layer
- Internet layer :: There is IP. TLS works above TCP.
- Link layer
- It has its own layer :: OSI has presentation and session for this, TCP/IP does not.
= Everything above TCP and UDP belongs to the application layer.
? Which statement about the origin is right?
+ TCP/IP’s protocols came first, the model later
- TCP/IP was derived from the OSI model, layer by layer :: The development of TCP/IP began earlier.
- OSI replaced TCP/IP on the Internet in the 1990s :: It is the other way round: TCP/IP prevailed.
- Both models were published together as one standard
= That explains why TCP/IP is so pragmatic.

== design-principles | The narrow waist and the end-to-end principle | 11
@goals
- Explain why IP is called the narrow waist
- Describe the end-to-end principle and its consequences
- Name places where today’s Internet deviates from it
@terms
- Narrow waist: IP as the single common protocol between diverse links and diverse applications
- End-to-end principle: functions such as reliability belong in the end systems, not in the network
- Stateless: a device does not remember previous packets
- Middlebox: a device on the path that does more than forward, such as NAT or a firewall
@theory
### Everything over IP, IP over everything
Draw all protocols: at the top hundreds of applications, at the bottom dozens of link technologies, and in the middle a single one: **IP**. It looks like an hourglass.

This narrow waist is the secret of success. A new link technology only has to be able to carry IP, and at once all applications run on it. A new application only has to be able to use IP, and it runs at once over every link. Without the waist, every application would have to be adapted to every link.
### Intelligence at the ends
The telephone network had simple devices and a clever network. The Internet reversed this: the network does little, but fast. It forwards packets and remembers nothing about individual connections. Reliability, order and encryption are dealt with by the **end systems**.

Consequences:
1. Routers stay simple and fast.
2. If a router fails, no connection state is lost. Packets take another route.
3. Anyone can invent a new application without asking a network operator. That is how the Web came into being.
### The reality today
Between the ends there are now devices that do remember state and look into packets: NAT, firewalls, proxies, load balancers. They are useful, but they have side effects. New transport protocols are often blocked because a middlebox does not know them. That is why QUIC was built *on UDP* rather than as a protocol of its own next to TCP.
@example Two inventions, two obstacles
In 1991 the World Wide Web spread without a single router having to be changed: it was only new software on end devices. The protocol SCTP (2000), on the other hand, was technically excellent and rarely got through, since home routers only knew TCP and UDP. The end-to-end principle had made the first possible; its erosion hindered the second.
@check
? Why does a new Wi-Fi generation not need new browsers?
+ It carries IP like every link, and the browser only builds on IP
- Browsers contain drivers for all Wi-Fi standards :: Drivers belong to the operating system.
- Wi-Fi works at the application layer, like the browser :: It belongs to the link layer, at the very bottom.
- Every router translates web pages for the new standard :: A router looks at the IP header, not at web pages.
= IP separates applications from link technologies.
? A router in the middle of the Internet fails, traffic is redirected. Why do TCP connections usually survive?
+ The end systems hold the state of the connection
- The router passed its connection list on to its neighbours :: An ordinary router has no such list.
- TCP uses MAC addresses, so routers do not affect it
- TCP opens a new connection in the same second :: The existing one simply continues.
= State at the ends makes the network robust.
? Which device violates the pure end-to-end principle?
+ A NAT router with a translation table
- A switch that learns MAC addresses from frames :: It works on the link only and keeps nothing about connections.
- A router that decrements the TTL of each packet :: This is ordinary forwarding. It remembers no connection.
- A repeater that renews the signal on a long line
= It stores state for each connection and changes addresses. If it fails, the state is lost.

== challenge | Challenge: explain the design | 8
@text
You are asked to give a short talk to new employees. The slides contain five claims. Check them before you present them.
@tool osi mode=compare
@quiz
?sort Correct or incorrect?
+ Correct: IP can run over any link technology that carries packets; TCP is implemented in the end systems
+ Incorrect: Routers guarantee the delivery of packets; TLS is part of the Internet layer; OSI protocols carry today’s web traffic
= Best effort in the network, reliability at the ends, TLS in the application layer, TCP/IP on the wire.
? A listener asks: “So why do we still learn OSI?” What is the best answer?
+ Its layer numbers are the common language for devices and faults
- Because the Internet will soon change to the OSI protocols :: This was expected around 1990 and never happened.
- Because every packet carries the number of its OSI layer :: No header contains such a field.
- Because TCP/IP has no layers of its own
= Vocabulary survives products.
? A developer wants to invent a new protocol directly on top of IP, next to TCP and UDP. What is the biggest practical obstacle?
+ NAT and firewalls on the way often know only TCP and UDP
- IP has no room in its header for further protocols :: The protocol field offers 256 values.
- Ethernet discards frames whose content it does not recognise
- All port numbers are already assigned to other protocols :: Ports belong to TCP and UDP, not to IP.
= Technically possible, practically blocked. Therefore new developments use UDP.

%% link-arp | The Link Layer and ARP | The last metre, and how IP finds the right adapter.
== arp-process | ARP step by step | 13
@goals
- Explain the ARP process with all addresses involved
- Read and interpret an ARP cache
- Explain when a host asks for the target’s MAC address and when for the gateway’s
@terms
- ARP: Address Resolution Protocol, finds the MAC address for an IPv4 address on the same link
- ARP cache: temporary table of known mappings
- Next hop: the device to which the frame is sent, either the target itself or a router
- Gratuitous ARP: an unsolicited message about one’s own mapping
@theory
### The missing address
The internet layer decides: “Next hop is 192.168.1.20.” The link layer needs a MAC address for that. **ARP** closes the gap.

::seq id=arp | Go through all combinations: cache empty or filled, target on or off.

1. Look into the cache. Hit? Done.
2. Otherwise broadcast: “Who has 192.168.1.20? Tell 192.168.1.10.”
3. All hosts on the link receive it; only the owner answers, by unicast.
4. Store the answer and send the waiting packet.
### Whose MAC address is requested?
The most important rule of this lesson:

- Target **in the same subnet** → ARP for the target.
- Target **in another subnet** → ARP for the **gateway**.

ARP requests are broadcasts and end at the router. A host can never find out the MAC address of a remote server, and does not need to.
### The cache
```
C:\> arp -a
  Internet Address      Physical Address      Type
  192.168.1.1           02-00-5e-00-07-01     dynamic
  192.168.1.20          02-00-5e-00-02-01     dynamic
```

Entries expire after seconds to minutes on hosts; Cisco routers keep them for four hours by default. If a device gets a new adapter, others may still use the old mapping for a while. To avoid this, devices announce themselves by **gratuitous ARP** at start-up. The same message helps to detect address conflicts and is used when a standby router takes over.
### When nobody answers
If the neighbour is off or the address is not in use, the question simply remains unanswered. The system repeats it a few times, usually about one second apart, and then gives up. During this time the packet waits in the computer; it has never been on the line.

- Linux shows the state with `ip neigh`: `INCOMPLETE` while it is asking, `FAILED` after giving up, `REACHABLE` or `STALE` for known neighbours.
- Windows shows it with `Get-NetNeighbor`: `Incomplete` or `Unreachable`.
- `ping` then reports “Destination host unreachable”, and the sender of this message is **your own computer**.

This is valuable: a failed entry for the *gateway* means that the fault is on your own link, not on the Internet. Typical causes are a wrong VLAN, a wrong mask, a cable, or a gateway address with a typing error.
@example The exchanged server
A server’s network card is replaced. IP address the same, everything tested, but *one* router in the network cannot reach it; all others can. In the ARP cache of this router the old MAC address is still listed, for up to four hours. `clear arp-cache` on the router, or a gratuitous ARP from the server, solves it at once.
@check
? PC 10.1.1.5/24 (gateway 10.1.1.1) sends to 10.1.2.9. For which address does it send an ARP request?
+ 10.1.1.1
- 10.1.2.9 :: This host is in another subnet; the request would never get there.
- 10.1.1.255 :: ARP asks for one particular host, not for the broadcast address.
- 255.255.255.255
= Other subnet, so the frame goes to the gateway.
? How are ARP request and reply sent?
+ Request as broadcast, reply as unicast
- Both as broadcast :: The one replying already knows who asked.
- Request as unicast, reply as broadcast :: The asker does not know the MAC address yet, that is the whole point.
- Both by TCP
= The asker does not know the target’s MAC, but the target knows the asker’s.
?order Order the events when PC A pings a neighbour for the first time.
+ A looks into its ARP cache
+ A sends an ARP request by broadcast
+ B sends an ARP reply to A
+ A stores the mapping
+ A sends the ping
= Without a MAC address there is no frame, so ARP comes first.
@practice Watch the cache | terminal net=internet dev=PC1
Use `arp -a`, `ping` and `arp -d`.
? Delete the cache (`arp -d`), ping 198.51.100.7, and look at the cache. Which entry is there?
+ 192.168.1.1
- 198.51.100.7 :: A remote address never appears in the ARP cache.
- 203.0.113.1 :: This is the far side of the router, in another subnet.
- None
= Only the gateway on the own link was resolved.
? You ping the unused address 192.168.1.99. What does the cache show afterwards?
+ No entry for 192.168.1.99
- An entry with FF:FF:FF:FF:FF:FF :: This is the destination of the request, never the result.
- An entry with the MAC of the gateway :: The gateway is only asked for remote addresses.
- An entry with the MAC of the switch
= Nobody replied, so there is nothing to store. (Real systems may briefly show an “incomplete” entry.)

== arp-security | Trust without proof: ARP risks | 10
@goals
- Explain why ARP can be abused
- Describe the course and effect of ARP spoofing
- Name protective measures at the switch and host
@terms
- ARP spoofing: sending false ARP replies in order to redirect traffic
- Man in the middle: an attacker through whom communication between two others passes unnoticed
- Dynamic ARP Inspection: a switch function that checks ARP messages against known DHCP assignments
@theory
### A protocol from friendlier times
ARP was specified in 1982. It has no authentication: nobody can check whether a reply is true. Many systems even accept a reply that nobody asked for, others use it only to renew an entry they already have. In a network with a handful of known computers that was no problem.
### What an attacker can do
1. The attacker tells the PC: “192.168.1.1 is at *my* MAC.”
2. They tell the router: “192.168.1.10 is at *my* MAC.”
3. Both send to the attacker, who passes everything on. Nobody notices an interruption.

The attacker now sits in the middle: they can read unencrypted traffic, block or change it. This requires access to the **same link**, since ARP does not cross routers.
### Detecting and protecting
How to recognise it: in the ARP cache two IP addresses, one of them the gateway, share the same MAC address.

Protection:
- **Encryption** (TLS, SSH, VPN): the attacker sees only gibberish, and certificates reveal the deception.
- **DHCP snooping** and **Dynamic ARP Inspection** on managed switches: messages that contradict known assignments are discarded.
- **Segmentation**: small VLANs reduce the reach.
- **802.1X**: only known devices are admitted to the network.

Test such attacks only in networks that belong to you or for which you have written permission.
@example The strange hotspot in the café
A guest notices certificate warnings on every website. A look at `arp -a`: the gateway 192.168.0.1 and the device 192.168.0.44 have the same MAC address. Somebody is redirecting the traffic. The guest changes to mobile data and informs the staff. The certificate warning was not an annoying message, but the only visible sign of an attack.
@check
? Why does ARP spoofing work at all?
+ Nobody checks where an ARP reply comes from
- MAC addresses are encrypted, so nobody can compare them :: They are readable in every frame.
- Routers forward ARP requests into other networks :: On the contrary: ARP stays on the link.
- TLS is switched off in most local networks
= There is neither a login nor a signature.
? In your ARP cache the gateway and another host have the same MAC address. How do you assess this?
+ Suspicious: someone may be redirecting the traffic; investigate
- Normal: all devices on a link share one MAC address :: Every network card has its own.
- A full cache: old entries are being overwritten
- The gateway has changed its IP address :: Then its IP address would differ, not its MAC address.
= There are harmless reasons (one device with several addresses), but it must be clarified.
? Which measures reduce the danger? Choose all that apply.
+ Dynamic ARP Inspection on the switches
+ TLS for all applications
- A longer DNS name
- A higher TTL
= The first prevents false messages, the second makes intercepted traffic worthless.

== challenge | Challenge: ARP under the magnifying glass | 9
@text
Host H has 10.20.30.40/24 and gateway 10.20.30.1. Its ARP cache is empty. H performs, one after another:

1. ping 10.20.30.50 (exists)
2. ping 10.20.31.50 (exists, other subnet)
3. ping 10.20.30.60 (does not exist)
4. ping 10.99.0.1 (exists, other subnet)
@quiz
?input How many different ARP requests (different target addresses) does H send in total?
+ 3
= For 10.20.30.50, for the gateway 10.20.30.1 and for 10.20.30.60. In step 4 the gateway is already known.
?input How many entries does the cache have afterwards?
+ 2
= 10.20.30.50 and 10.20.30.1. There was no reply for .60.
? Suddenly the cache shows the MAC address of 10.20.30.50 for the gateway. H can still surf. What is the most serious explanation?
+ Host .50 redirects the traffic and passes it on
- The gateway is switched off :: Then surfing would not work.
- H’s cache is full, so it has mixed up two of its entries
- DNS has returned the wrong address for the gateway :: DNS knows nothing about MAC addresses.
= This is precisely the picture of a man-in-the-middle attack.
? Which of H’s activities would still be protected?
+ Online banking via https with a valid certificate
- A login to a router via Telnet with a long password :: Telnet sends even the best password in clear text.
- Opening an http page without a login :: The attacker can read and change the page.
- An FTP transfer within the local network
= End-to-end encryption protects even if the local link is compromised.

%% ipv4-header | The Internet Layer: IPv4 | Twenty bytes that hold the Internet together.
== header-fields | The IPv4 header | 13
@goals
- Name the most important fields of the IPv4 header and their purpose
- Read a header from a capture
- Explain which fields a router changes
@terms
- IHL: Internet Header Length, the length of the header in units of 4 bytes
- DSCP: marking of the traffic class for prioritisation
- Protocol: a number that indicates the content: 1 ICMP, 6 TCP, 17 UDP
- Header checksum: checksum over the header only
@theory
### Twenty bytes, field by field
::header name=ipv4 | Click on the fields. Each line is 32 bits wide.

| Field | Bits | Purpose |
|---|---|---|
| Version | 4 | 4 for IPv4 |
| IHL | 4 | Header length, normally 5 (× 4 = 20 bytes) |
| DSCP / ECN | 8 | Priority and signalling of congestion |
| Total length | 16 | Header plus content, at most 65 535 bytes |
| Identification, flags, offset | 32 | For fragmentation |
| TTL | 8 | Remaining hops |
| Protocol | 8 | What is inside? |
| Header checksum | 16 | Protects the header, not the content |
| Source, destination | 32 each | The addresses |
### What a router changes
At each hop the **TTL** is reduced, and therefore the **checksum** must be recalculated. Everything else remains, except with NAT (addresses), fragmentation (length, flags, offset) or prioritisation (DSCP).

IPv6 has dispensed with the header checksum: links and transport check anyway, and routers save work.
### What is missing
Look at the list again and notice what is *not* there: no sequence number for order, no acknowledgement, no port, no encryption, no proof that the source address is genuine. IP is deliberately minimal. In particular, a sender can write **any** source address (IP spoofing). It will not receive the answers, but for some attacks that is enough.
@example The packet from nowhere
A web server is flooded with packets from 192.168.1.44, a private address that cannot come from the Internet at all. The source addresses are forged. The provider discards packets at the border whose source cannot be right (ingress filtering, BCP 38). If every provider did that, many attacks would be impossible.
@check
? Which field prevents a packet from circulating for ever?
+ TTL
- Identification :: It assigns fragments to each other.
- IHL
- Protocol :: It says what is inside: TCP, UDP, ICMP.
= Each router subtracts one, at zero the packet is discarded.
? Why must a router recalculate the header checksum?
+ Because it changes the TTL
- Because it changes the destination address :: It stays the same all the way, except with NAT.
- Because it repacks the content :: The content is not touched, and the checksum does not cover it.
- To encrypt the packet
= The checksum covers all fields of the header, including the TTL.
? Which statement about the source address is correct?
+ IP does not check it, so a sender can forge it
- The provider signs it before forwarding
- It is always the MAC address of the sender :: The MAC address is in the Ethernet header, one layer below.
- Routers replace it at each hop :: Only NAT does this.
= IP contains no proof of origin. Protection has to come from filters or higher layers.
@practice Read real headers | capture id=web
Select packets and open “Internet Protocol Version 4”.
?input What is the TTL of packets that the PC sends to the web server?
+ 128
= A typical start value of Windows systems.
?input What is the TTL of packets that arrive from the web server?
+ 57
= A value just below 64.
? The server probably starts with 64. How many routers are on the way back?
+ 7
- 57 :: This is the remaining TTL, not the number of routers.
- 64 :: This is the start value.
- 71
= 64 − 57 = 7.
? Which protocol number does packet 3 (DNS) carry in the IP header?
+ 17
- 6 :: This is TCP.
- 53 :: This is the port in the UDP header.
- 1
= DNS travels here in UDP, whose number is 17.

== special-addresses | Private, public and special addresses | 11
@goals
- Name the private address ranges and their purpose
- Recognise loopback, link-local, broadcast and multicast addresses
- Judge whether an address can appear on the Internet
@terms
- RFC 1918: the document that reserves three ranges for private networks
- Loopback: 127.0.0.0/8, addresses of the own host
- Link-local: 169.254.0.0/16, self-assigned addresses without router
- Documentation address: ranges for examples, such as 192.0.2.0/24
@theory
### Not enough for everyone
32 bits result in about 4.3 billion addresses, fewer than there are people. The free supply of IPv4 addresses has been exhausted at the regional registries since the 2010s. Two answers: **private addresses** with NAT as an extension, and IPv6 as the actual solution (module 8).
### Ranges you should know
| Range | Purpose |
|---|---|
| 10.0.0.0/8 | Private: large networks |
| 172.16.0.0/12 | Private: 172.16.x.x to 172.31.x.x |
| 192.168.0.0/16 | Private: homes, small offices |
| 127.0.0.0/8 | Loopback, the host itself |
| 169.254.0.0/16 | Link-local, when DHCP does not answer |
| 100.64.0.0/10 | Between providers and customers (CGNAT) |
| 224.0.0.0/4 | Multicast |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | Examples in documentation (used on this platform as “Internet”) |
| 255.255.255.255 | Broadcast on the own link |

Private addresses may be used by anyone without asking. They are not unique, so Internet routers do not forward them.

A classic trap: **172.32.0.1 is not private**. The range ends at 172.31.255.255.

::subnet cidr=172.16.0.0/12 | Enter addresses and watch the “Type” line change.
### Reading addresses as clues
- 169.254.x.x → DHCP failed.
- 127.0.0.1 in a log → the request came from the same machine.
- 100.64.x.x on the router’s WAN side → the provider uses NAT itself; port forwarding from outside will not work.
@example The wrong private address
An administrator uses 172.50.0.0/16 for a new site, assuming that “172 is private”. Months later, employees cannot reach a certain cloud service, although the rest of the world can: its public address happens to be in 172.50.0.0/16. The packets never leave the company. The whole site had to be renumbered.
@check
?sort Private or public?
+ Private: 10.200.3.4; 172.31.255.1; 192.168.77.7
+ Public: 172.32.0.1; 11.0.0.1; 192.169.1.1
= The ranges end exactly at 10.x, 172.31.x and 192.168.x.
? A home router shows 100.72.13.5 as its WAN address. What follows?
+ The provider itself uses NAT in front of it
- The router received no address from the provider :: That would be 169.254.x.x.
- The router is reachable from everywhere as a web server :: The address is not routed on the Internet.
- The address is meant for multicast groups
= 100.64.0.0/10 is reserved for carrier-grade NAT.
? A server’s log shows accesses from 127.0.0.1. Where do they come from?
+ From the server itself
- From the default gateway :: The gateway has an address of its own in the subnet.
- From an unknown host on the Internet :: Packets with this address never travel over a line.
- From a multicast group
= Loopback never leaves the machine.

== challenge | Challenge: header forensics | 9
@text
You find this packet in a log of the Internet router, incoming on the **outside** interface:

```
Version 4 | IHL 5 | Total length 60 | TTL 247 | Protocol 1
Source 192.168.0.12 | Destination 203.0.113.80
```
@tool header name=ipv4
@quiz
? What is suspicious about this packet?
+ A private source address arrives from the Internet
- The TTL is higher than any system ever sets it :: 255 is a common start value, 247 is plausible.
- The version does not match the length of the header
- Protocol 1 does not exist :: 1 is ICMP.
= The source is misconfigured or forged. The packet should be discarded at the border.
?input How many bytes of content (without IP header) does the packet have?
~ bytes
+ 40
= 60 − 5 × 4 = 40 bytes.
? What does the packet contain?
+ An ICMP message
- A TCP segment :: This would be protocol 6.
- A DNS query by UDP
- An ARP request :: ARP is not carried in IP.
= Protocol number 1 stands for ICMP.
? Assume a start TTL of 255. How many routers has the packet passed?
+ 8
- 247 :: This is what is left of the TTL.
- 7 :: 255 − 247 = 8.
- 55
= 255 − 247 = 8.
? What is the right general measure?
+ Drop private and own sources at the outside interface
- Block all packets whose TTL is above 200, as they are forged :: A high TTL only means few hops.
- Switch off ICMP completely at the outside interface :: This also removes useful messages and does not stop forged TCP or UDP.
- Give the server a new MAC address at regular intervals
= Such filters are part of the basic configuration of every border router.

%% addressing-decision | Local or Remote: The Host’s Decision | Mask, AND operation and gateway, precisely explained.
== mask-and | The mask and the AND operation | 13
@goals
- Calculate the network address by a bitwise AND
- Determine network, broadcast and host range for given examples
- Predict the effects of a wrong mask
@terms
- Bitwise AND: result 1 only if both bits are 1
- Network address: all host bits 0
- Broadcast address: all host bits 1
- Prefix: number of leading ones in the mask
@theory
### The calculation in every host
Before sending, each host carries out a tiny calculation: *own address AND mask* and *target address AND mask*. If the results are equal, the target is local.

```
192.168.20.70   11000000.10101000.00010100.01000110
255.255.255.192 11111111.11111111.11111111.11000000   (/26)
AND             11000000.10101000.00010100.01000000 = 192.168.20.64
```

Where the mask has a 1, the bit is kept; where it has a 0, the result is 0. The network of this host is **192.168.20.64/26**.

::subnet cidr=192.168.20.70/26 | The coloured bar shows network and host bits. Change the prefix and follow the network address.
### The four values
1. **Network**: 192.168.20.64 (host bits 0)
2. **Broadcast**: 192.168.20.127 (host bits 1)
3. **Hosts**: .65 to .126
4. **Number**: 2⁶ − 2 = 62

Quick method: the last mask byte is 192. 256 − 192 = **64** is the block size. The networks start at 0, 64, 128, 192. 70 lies in the block from 64.
### When the mask is wrong
The mask is a *local belief*. Nobody checks it. If it differs between hosts, strange half-faults arise:

- **Prefix too long** (/28 instead of /24): the host considers neighbours to be remote and sends to the gateway, which may even lie “outside”.
- **Prefix too short** (/16 instead of /24): the host considers remote networks to be local and sends ARP requests that nobody answers.
@example One digit, half the network
A printer is given the mask 255.255.255.128 instead of 255.255.255.0. Address: .30, gateway: .1. All PCs with addresses up to .127 can print, those above cannot. The staff suspect the PCs. But the printer believes that .200 is in another network and sends its answers to the router. There a firewall sees answers to requests that never passed through it, and discards this one-sided traffic.
@check
?input Host 10.0.5.130/25: what is its network address?
+ 10.0.5.128
= /25 has block size 128. 130 lies in the block from 128.
? Host A: 192.168.1.100/26. Is 192.168.1.130 local for A?
+ No: A’s network ends at .127
- Yes, since the first three bytes are the same :: This holds only for /24.
- Yes, as both are private :: Private says nothing about belonging to the same subnet.
- That cannot be calculated without a gateway
= /26: A is in 64–127, the target in 128–191.
? A host mistakenly has /16 instead of /24. It is to reach a server in the neighbouring /24 network behind the router. What does it do?
+ It sends an ARP request that nobody answers
- It sends the packet to the gateway, as always :: It would do this with the correct mask.
- It discards the packet at once with “no route to host”
- It corrects its mask after the first failed attempt :: The mask is set by hand or by DHCP. Nothing checks it.
= With /16 the neighbouring network appears local. (Some routers help with proxy ARP, which conceals the fault.)
@practice Calculate with the visualiser | subnet cidr=172.16.45.200/20 pass=0.75
Enter the addresses in the tool, or calculate on paper first and check yourself afterwards.
?input 172.16.45.200/20: what is the network address?
+ 172.16.32.0
= The third byte decides: 256 − 240 = 16. 45 lies in the block from 32.
?input 172.16.45.200/20: what is the broadcast address?
+ 172.16.47.255
= The next block starts at 172.16.48.0, minus one.
?input How many usable host addresses does a /27 have?
+ 30
= 2⁵ − 2 = 30.
?input A point-to-point link needs exactly 2 host addresses. Which prefix is the classic choice (with network and broadcast address)?
~ for example /24
+ /30
= 2² − 2 = 2. Modern routers can also use a /31.

== host-routing | The host’s routing table | 15
@goals
- Read the routing table of a host
- Explain the gateway as the default route
- Choose the right line when a cable, Wi-Fi and a VPN are active at the same time
@terms
- Default route: the entry for all destinations not listed more precisely
- On-link: directly reachable without a router
- Metric: a value by which equal routes are ranked; the lowest wins
- Split tunnel: a VPN that carries only the traffic for the company networks
@theory
### Even a PC has a routing table
The “default gateway” is nothing but one line in a table:

```
$ ip route
default via 192.168.1.1 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link
```

- Line 2: my own network, directly reachable (*on-link*). It arises from address and mask.
- Line 1: everything else to 192.168.1.1. It is the gateway setting.

The host uses the same rule as a router: the **longest matching prefix** wins. For 192.168.1.50, /24 beats the default route /0.
### A gateway must be a neighbour
The gateway’s address must be in the own subnet, since the host has to find its MAC address by ARP. An entry such as address 10.8.0.5/24 with gateway 10.8.1.1 cannot work.

::terminal net=internet dev=NS | The name server NS runs Linux. Try `ip route`, `traceroute 192.168.1.10`.
### Several networks at once
A laptop with cable and Wi-Fi has two default routes. The lower **metric** decides, usually the cable. If a VPN is started, further routes are added:

- *Full tunnel*: the default route goes into the VPN, all traffic passes the company.
- *Split tunnel*: only company networks go into the VPN, the rest directly to the Internet.

“Since I started the VPN, my home printer has disappeared” is often a routing effect: the VPN has claimed the address range of the home network.
### Choosing a line, step by step
For every packet the host asks two questions, always in this order:

1. Which lines contain the destination? Among them the **longest prefix** wins.
2. Are several lines left with the same prefix? Only now does the lowest **metric** decide.

```
default via 192.168.50.1 dev eth0 metric 100
default via 192.168.50.1 dev wlan0 metric 600
10.0.0.0/8 dev tun0 metric 50
192.168.50.0/24 dev eth0 metric 100
```

| Destination | Matching lines | Chosen | Reason |
|---|---|---|---|
| 192.168.50.9 | /24 and both defaults | /24, eth0 | Longest prefix |
| 10.20.0.5 | /8 and both defaults | /8, tun0 | Longest prefix |
| 9.9.9.9 | Both defaults | eth0 | Same prefix, lower metric |

The order of the lines on the screen means nothing. And a good metric never beats a longer prefix.
@example The home network that looks like the company
One colleague cannot reach the server 10.20.0.5 through the VPN, everyone else can. The VPN announces the company network 10.0.0.0/8, and the home router of this colleague uses exactly the same range. Now the table contains 10.0.0.0/8 twice. The prefixes are equal, and the home network has the lower metric. So the laptop sends ARP requests for the server into the living room. Two cures: give the home network 192.168.50.0/24, or let the VPN announce more precise routes such as 10.20.0.0/16, which then win by their length.
@check
? A host’s table contains `default via 10.1.1.1` and `10.1.1.0/24 dev eth0`. How does it reach 10.1.1.77?
+ Directly, by the /24 line
- Via 10.1.1.1, since this line comes first :: The order is irrelevant.
- Via 10.1.1.1, since every packet passes the gateway :: Only packets for other networks do.
- Via both, half of the packets each
= Longest prefix match applies to hosts too.
? A host has 172.16.5.20/24 and gateway 172.16.6.1. What happens to packets for the Internet?
+ They are not sent: the gateway is not on the own link
- The switch passes them on to 172.16.6.1 :: The host finds no MAC address for it, so no frame is ever built.
- They take a longer way through the neighbouring network :: The host knows no route to the gateway itself.
- The host sends them to the DNS server instead
= The next hop must be on-link.
? A VPN is set up as a split tunnel. Which way does an ordinary news website take?
+ Past the VPN, directly to the Internet
- Through the company, as all traffic does :: That would be a full tunnel.
- Half through the VPN and half directly :: The table chooses one line for each destination.
- None, since the VPN blocks other websites
= Only the company networks point into the tunnel.
? Two default routes exist: metric 100 on the cable, metric 600 on Wi-Fi. What is the Wi-Fi route good for?
+ It takes over when the cable route disappears
- It carries 6 of 7 packets, since its metric is higher :: The metric is a cost, and the lowest one takes all.
- It doubles the speed of every download
- It is a fault and must be deleted at once :: Both may exist side by side. The metric puts them in order.
= If you pull out the cable, its routes vanish and the next best line counts.
@practice Which line wins? | terminal net=internet dev=NS
First read the table of the server NS with `ip route`. For the other questions use this table of a laptop:

```
default via 192.168.1.1 dev eth0 metric 100
default via 192.168.1.1 dev wlan0 metric 600
10.0.0.0/8 dev tun0 metric 50
10.20.0.0/16 via 192.168.1.254 dev eth0 metric 300
192.168.1.0/24 dev eth0 metric 100
192.168.1.0/24 dev wlan0 metric 600
```

?input To which address does NS send a packet for 192.168.1.10?
+ 198.51.100.1
= Only the default route contains this destination, so the packet goes to the gateway.
?input Laptop: through which interface does a packet for 10.99.1.1 leave?
~ eth0, wlan0, tun0
+ tun0
= It is contained in 10.0.0.0/8 and in the defaults. /8 is longer than /0.
? Laptop: which way does a packet for 10.20.7.7 take?
+ Via 192.168.1.254, as /16 is the longest prefix
- Through tun0, as its metric 50 is the lowest of all :: The metric only decides between equal prefixes.
- Via 192.168.1.1, as this is the default gateway :: The default route has the shortest prefix of all: /0.
- Through wlan0, as its metric is the highest
= Three lines match: /0, /8 and /16. Only the length counts here.
?input Laptop: the cable is pulled out. Through which interface does a packet for 9.9.9.9 leave now?
~ eth0, wlan0, tun0
+ wlan0
= All lines with eth0 disappear. The default route with metric 600 remains.

== challenge | Challenge: three networks, two routers | 20
@lab static-routes

%% icmp | ICMP: The Network Reports Back | Diagnostic messages, and how to interpret them.
== icmp-messages | Message types and their meaning | 11
@goals
- Assign common ICMP messages to their causes
- Evaluate who sent a message and what that says about the place of the fault
- Explain sensible handling of ICMP in firewalls
@terms
- Type and code: two numbers that specify an ICMP message
- Echo: request (type 8) and reply (type 0)
- Destination unreachable: type 3, with codes for net, host, port, prohibited and fragmentation needed
- Time exceeded: type 11
@theory
### Two families
ICMP messages are either **questions** (ping) or **error messages** about a packet that could not be delivered. An error message contains the beginning of the packet concerned, so that the sender can assign it.

| Type | Code | Meaning | Sent by |
|---|---|---|---|
| 0 / 8 | 0 | Echo reply / request | Hosts |
| 3 | 0 | Net unreachable | Router without route |
| 3 | 1 | Host unreachable | Last router, no ARP answer |
| 3 | 3 | Port unreachable | The target host, UDP port closed |
| 3 | 4 | Fragmentation needed | Router before a smaller link |
| 3 | 13 | Administratively prohibited | Filter |
| 11 | 0 | TTL exceeded | Any router |

There is never an ICMP error message about an ICMP error message; otherwise two devices could bombard each other endlessly.
### The sender is half the message
“Host unreachable” from the **last** router: the way works to that point, the target does not respond. “Net unreachable” from the **first** router: the fault is right in front of you. So always read who is reporting.
### Blocking ICMP?
Some administrators block all ICMP “for security”. With that they give up fault messages and break path MTU discovery. A better policy:

1. Permit type 3 (at least code 4) and type 11.
2. Permit echo, but limit the rate.
3. Block outdated types such as redirect (5) from outside.
@example Two pings, two messages
Ping 1: “Reply from 10.0.0.1: Destination net unreachable.” The own router says it knows no route. Ping 2: “Reply from 172.30.4.1: Destination host unreachable.” The router at the other site says that the way was right, but the host does not answer ARP. For ping 1 you check your routing table; for ping 2 you phone the other site and ask whether the server is switched on.
@check
?match Match message and cause.
+ Net unreachable -> A router has no route
+ Host unreachable -> The last router receives no ARP answer
+ Port unreachable -> The host is running, but nobody listens on the UDP port
+ TTL exceeded -> The packet has passed too many routers
= Type and code together name the cause.
? Which ICMP message must not be blocked, so that large packets work through tunnels?
+ Destination unreachable: fragmentation needed (code 4)
- Echo request, the message of an ordinary ping :: This is helpful, but not necessary for it.
- Redirect, the hint to a better router :: It concerns the choice of the router, not the size of packets.
- Echo reply, the answer to a ping
= It is the basis of path MTU discovery in IPv4.
? A ping fails with “Destination host unreachable” from 10.7.0.1. This is the router in the target’s network. What is most likely?
+ The target host is off or has another address
- Your own cable is loose or the switch port is down :: Your packet got as far as the target’s router.
- Your gateway has no route to the target’s network :: Then the message would come from your own gateway.
- The DNS server is not responding
= The way to the last router works. The fault lies behind it.

== traceroute | How traceroute works | 12
@goals
- Explain the principle of traceroute using the TTL
- Interpret typical outputs including asterisks
- Name limits of the tool
@terms
- Hop: a section between two routers
- Probe: a test packet with a deliberately small TTL
- Asymmetric path: the way back differs from the way there
@theory
### A trick with the TTL
1. Send a packet with TTL 1. The first router discards it and reports “time exceeded”: its address is known.
2. TTL 2: the second router reports.
3. Continue until the target itself answers.

Windows (`tracert`) uses ICMP echo, Linux (`traceroute`) UDP to high ports by default. With UDP the target reveals itself by “port unreachable”. Since firewalls treat the two differently, results may differ.

::flow net=internet from=PC1 to=WEB ttl=1 | Imitate traceroute: send with TTL 1, 2, 3, 4 and note who answers.
### Interpreting the output
```
  1   192.168.1.1
  2   203.0.113.2
  3   *        Request timed out.
  4   198.51.100.7
```

Line 3 is **not** a fault: this router simply sends no message, or it is blocked. Packets do pass through it, as line 4 shows. It is only serious if *all* lines from a certain point on show asterisks.

If delay jumps from one line on and *stays* high, then this section is slow (perhaps an ocean). If only a single line is high, the router merely answers slowly, since such messages have low priority for it.
### Limits
- You see the way **there**, not the way back.
- Load balancing can send each probe on a different route.
- MPLS networks may hide hops.
- The address shown is usually that of the interface on which the packet came *in*. A router may also answer with another one of its addresses.
@example “The provider is to blame at hop 5!”
A customer sends a traceroute: hop 5 shows 180 ms, hops 6 to 9 show 22 ms. He demands that router 5 be repaired. But if packets really waited there, *all* following lines would also have at least 180 ms. The router forwards quickly and only answers slowly. The real complaint, slow evenings, has another cause.
@check
? In a traceroute, hop 4 shows asterisks, hops 5 to 8 answer normally. What does that mean?
+ Hop 4 does not answer probes, but it does forward packets
- Hop 4 discards packets and causes the fault :: Then hops 5 to 8 could not answer.
- The target is switched off, so hop 4 stays silent :: Every router answers for itself, whatever the target does.
- The route ends at hop 4 and starts again at hop 5
= Asterisks in the middle are harmless as long as something follows.
? Why does traceroute show the address of a router at all?
+ It reports the expired TTL under its own address
- Every router writes its address into each packet it forwards :: An ordinary IP packet contains no list of its route.
- traceroute asks the DNS server for the route to the target :: DNS is only asked for the names of the addresses found.
- The target sends a list of all routers on the way
= The error message is used as a source of information.
?order Order the events in a traceroute to a target behind one router.
+ Probe with TTL 1 is sent
+ The router reports “time exceeded”
+ Probe with TTL 2 is sent
+ The target answers
= Each increase of the TTL reaches one hop further.

== challenge | Challenge: where is it broken? | 9
@text
Reference: a working route from PC to WEB goes through R1 (192.168.1.1), R2 (203.0.113.2) and R3 (203.0.113.6). You receive four results from four different days. The terminal shows the healthy state for comparison.

- **Day 1:** `Reply from 192.168.1.1: Destination net unreachable`
- **Day 2:** `Reply from 203.0.113.6: Destination host unreachable`
- **Day 3:** traceroute alternates: R1, R2, R1, R2, R1 … up to 15 hops
- **Day 4:** all pings time out; WEB’s administrator says that the requests arrive
@tool terminal net=internet dev=PC1
@quiz
?match Match day and cause.
+ Day 1 -> R1 has lost its route to the target network
+ Day 2 -> WEB is switched off
+ Day 3 -> Routing loop between R1 and R2
+ Day 4 -> The way back is missing or filtered
= Sender and pattern of the message lead to the place of the fault.
? Day 3: what ends the packets’ journey?
+ The TTL expires
- R1 recognises the packet :: Routers do not remember packets.
- The MTU is exceeded :: A large packet would not circle, it would be rejected at once.
- WEB sends a reset
= Without the TTL they would circulate endlessly.
? Day 4: on which device do you look first?
+ On R3: does it know a route to 192.168.1.0/24?
- On PC1: is its cable plugged in and its port active? :: The requests have reached WEB.
- On PC1: does it use the right DNS server?
- On WEB: is the web service running on port 80? :: Ping does not depend on it.
= The way there is proven. Check the route in the opposite direction, starting at the target.
?input How many hops does a healthy tracert list from PC1 to 198.51.100.7, including the target?
+ 4
= Three routers and the target.

%% udp-ports | UDP, Ports and Sockets | Small header, great significance.
== udp-details | UDP in detail | 10
@goals
- Name the four fields of the UDP header
- Explain which tasks the application has to take over with UDP
- Assess the security aspects of UDP services
@terms
- Datagram: a self-contained message with preserved boundaries
- Port unreachable: ICMP reply for a closed UDP port
- Amplification attack: small query with a forged source, large answer to the victim
@theory
### Eight bytes
::header name=udp | Four fields. Compare them with TCP by changing the header in the selection.

Source port, destination port, length, checksum. Nothing else. No state, no numbers, no window.

One detail is often overlooked: UDP preserves **message boundaries**. Whoever sends 200 bytes and then 300 is received as 200 and 300. TCP, on the other hand, delivers a stream of 500 bytes, and the application must find the boundaries itself.
### What the application must do
| Task | Example |
|---|---|
| Notice loss | DNS repeats the query after a few seconds |
| Order | RTP (voice) adds its own numbers and time stamps |
| Limit the rate | Video reduces its quality on loss |
| Encryption | DTLS, or QUIC with built-in TLS 1.3 |

::seq id=udp | Watch what happens if one datagram is lost.
### Open or closed?
A closed UDP port answers with ICMP “port unreachable”. An *open* port often says nothing at all if it does not understand the message. For scanners, silence is therefore ambiguous: “open or filtered”.
### Abuse
Since there is no handshake, a source address can be forged easily. An attacker sends a small query to an open DNS or NTP server, with the *victim’s* address as the source. The victim receives the large answer. With thousands of servers this creates enormous attacks. Hence: do not operate openly reachable resolvers, and filter forged sources.
@example Broken voice, intact chat
During a conference call the voice breaks up for half a second, while the shared chat is complete, only a little late. Same line, same loss. Voice travels by UDP: what is missing is missing. Chat travels by TCP: what is missing is repeated. Both behave exactly right for their purpose.
@check
? Which field does the UDP header *not* have?
+ Sequence number
- Destination port :: Without it, nobody would know which program is meant.
- Length :: UDP does state its length.
- Checksum
= UDP has only four fields: two ports, length, checksum.
? A program sends three UDP messages of 100 bytes. What does the receiver get if nothing is lost?
+ Three separate messages of 100 bytes each
- One message of 300 bytes :: This may happen with TCP, which delivers a stream.
- 300 individual bytes in any order
- One acknowledgement for all messages :: UDP does not confirm anything.
= UDP preserves the boundaries of the messages.
? Why are UDP services suited to amplification attacks?
+ The source can be forged, as there is no handshake
- UDP sends every datagram to all hosts of a network at once :: Only a broadcast does this.
- UDP packets carry no destination address :: The destination address is in the IP header, as always.
- Firewalls are technically unable to block UDP
= With TCP, the handshake would fail because the victim never requested the connection.

== ports-sockets | Port ranges, sockets and listening services | 12
@goals
- Name the three port ranges
- Explain how a server distinguishes thousands of connections on one port
- Determine which services are listening on a host
@terms
- Well-known ports: 0 to 1023, for standard services
- Registered ports: 1024 to 49151
- Dynamic (ephemeral) ports: 49152 to 65535 according to IANA, used by clients
- Socket: an IP address together with a port, one end of a connection as a program uses it
- 5-tuple: protocol, source IP, source port, destination IP, destination port
@theory
### 65 536 doors
| Range | Name | Use |
|---|---|---|
| 0–1023 | Well-known | Services; on Unix-like systems usually only with special rights |
| 1024–49151 | Registered | e.g. 3306 MySQL, 5432 PostgreSQL, 3389 RDP |
| 49152–65535 | Dynamic | Temporary ports of clients |

Operating systems deviate from this: Linux uses 32768–60999 for clients by default. TCP and UDP have separate ranges: TCP 53 and UDP 53 are two different doors.
### Thousands of guests at one door
A web server has only port 443, but 10 000 connections. How does it keep them apart? Each end of a connection is a **socket**: an IP address and a port. Both ends together with the protocol give the **5-tuple**. As long as one of the five values differs, it is another connection. Two tabs of the same PC differ in the source port, two PCs in the source address.

On the client side there is a limit: from *one* address to *the same* target and port, only as many connections are possible as there are free source ports. Large NAT gateways do reach it.
### Who is listening?
```
$ ss -tuln
Proto   Local address           State
tcp     0.0.0.0:22              LISTEN
tcp     127.0.0.1:5432          LISTEN
```

The address is as important as the port. `0.0.0.0` = reachable on all interfaces. `127.0.0.1` = **only from the host itself**. “The database is running, but nobody can reach it from outside” is very often this line, and frequently it is intended that way.

::terminal net=services dev=SRV | Look at the open ports with `ss`. (The simulator shows only services that listen on all addresses.)
@example The forgotten test server
A security check finds port 8080 open on a public server. A developer had started a test version “for an hour”, a year ago, with a default password. Every open port is a door that somebody must look after. Listing the listening services regularly and comparing them with a target list is one of the simplest and most effective security measures.
@check
? 5000 clients are connected to port 443 of a server. How does it assign the packets?
+ By addresses, ports and protocol together
- It opens a new server port for each client :: The server side stays at 443.
- By the MAC address of each client’s network card :: It is not visible behind a router.
- By the order in which the packets arrive
= The 5-tuple is unique for each connection.
? `ss` shows a database at 127.0.0.1:5432. A colleague cannot reach it over the network. Why?
+ It accepts connections only from the server itself
- Port 5432 is a dynamic port and changes at every start :: It is a registered port.
- Port 5432 is reserved for UDP and not for TCP
- The database allows only one connection at a time :: Then the first colleague would get through.
= Listening on loopback means: only local.
?sort Assign the port numbers.
+ Well-known: 25; 443
+ Registered: 3389; 5432
+ Dynamic: 51514; 60001
= The limits are 1023 and 49151.

== challenge | Challenge: audit a server | 9
@text
You audit the server SRV. According to the target list only **web** and **DNS** should be reachable for users. Examine it with `ss` on the server (use the tool) and by `curl http://10.50.0.2:PORT` in your mind from the client’s point of view.
@tool terminal net=services dev=SRV
@quiz
? Which services are running in addition to the target list? Choose all that apply.
+ SSH on TCP 22
+ DHCP on UDP 67
- Telnet on TCP 23
- HTTPS on TCP 443
= `ss` lists 22, 80, 53 and 67.
? How do you deal with SSH?
+ Keep it for administrators, but only from the management network
- Leave it open for everyone, since SSH is encrypted :: Attackers can still try passwords all day.
- Remove it and administer by Telnet :: That would be a step backwards.
- Move it from TCP to UDP so that scanners miss it
= Necessary services are not switched off but limited to those who need them.
? A colleague only pings the server and says “all ports are fine”. What do you object?
+ Ping uses ICMP, which knows no ports
- Ping tests port 80 only, not the other ones :: ICMP messages contain no port number at all.
- Ping tests the UDP ports, but not those of TCP
- Nothing: if ping answers, the services are running too :: The host answers even when no service is running.
= Ports are a concept of the transport layer.
? The web server is to be reachable from outside, the database on the same host is not. What is the simplest first measure at the database?
+ Let it listen on 127.0.0.1 only
- Assign it a random port that nobody knows :: A port scan finds it quickly.
- Switch it from TCP to UDP
- Give it a name that is not in the DNS :: Attackers use the address, not the name.
= What does not listen to the outside cannot be attacked from outside. A firewall rule is a sensible second line.

%% tcp-segment | TCP: Handshake and Header | How a connection begins, the header that carries everything TCP knows, and the options agreed in the first two packets.
== tcp-connection/three-way-handshake | The three-way handshake | 13
@goals
- Describe SYN, SYN-ACK and ACK with sequence numbers
- Explain why three steps are necessary
- Distinguish open, closed and filtered ports by the reaction
@terms
- SYN: flag for synchronising the sequence numbers
- ISN: initial sequence number, chosen unpredictably
- RTT: round trip time, from sending a packet to receiving the answer
- RST: flag for immediately rejecting or breaking off a connection
- Port states: open (SYN-ACK), closed (RST), filtered (no answer)
@theory
### Three steps
::seq id=handshake | Step through the sequence. Then switch the port to “Closed” and to “Blocked by a firewall”.

1. **SYN**: “I would like to connect. My numbering starts at 1000.”
2. **SYN, ACK**: “Agreed, I next expect 1001. My numbering starts at 5000.”
3. **ACK**: “I next expect 5001.”

TCP packets are called **segments**. Single bits in their header, the *flags*, say what each one is for: SYN, ACK, RST. You will see the complete header in the next lesson.

Why not two? Both sides must know that their *own* start number has arrived. After step 2 the client knows it. The server only learns it with step 3.

Steps 1 and 2 together take one **round trip**: the way there and the way back. This time, the **RTT**, will accompany you through the whole module, because it decides how long TCP waits and how fast it can send. In a capture you read it from the gap between SYN and SYN, ACK.

The start numbers are random. If they were predictable, an attacker could inject packets into foreign connections.
### Three answers to a SYN
| Reaction | State | What the user sees |
|---|---|---|
| SYN, ACK | Open | Connection |
| RST, ACK | Closed: host is there, service is not | “Connection refused”, at once |
| Nothing | Filtered or host unreachable | “Timed out”, after a long wait |

The **speed** of the failure is itself a clue: at once = somebody answered; after 20 seconds = nobody did.
### Waiting for the third step
After step 2 the connection is not yet complete, but the server already keeps memory for it. This state is called SYN-RECEIVED, and `ss` shows it as SYN-RECV. An attacker can send masses of SYN packets with forged sources and never answer: a **SYN flood**. Servers defend themselves with *SYN cookies*: they store nothing, but hide the necessary information in their own sequence number.
@example A fault solved by listening
On the phone: “The program says no connection.” – “Does the message come at once or after a while?” – “At once.” – “Then the server is running, but the service isn’t. I’ll restart it.” One question replaced twenty minutes. Had the answer been “after half a minute”, the next look would have gone to firewall and routing.
@check
? What does the server send if a port is closed?
+ RST
- SYN, ACK :: This is the answer of an open port.
- FIN
- Nothing at all :: Silence suggests a filter or an unreachable host.
= The reset tells the client immediately that nobody is listening.
?input The client sends SYN with Seq = 7000. Which acknowledgement number does the SYN-ACK contain?
+ 7001
= The SYN consumes one sequence number: 7000 + 1.
? Why are initial sequence numbers random?
+ So that outsiders cannot guess them
- To save bandwidth in the handshake
- So that no two connections take the same route :: The route depends on the addresses, not on the numbers.
- Because the server assigns them to the client :: Each side chooses its own.
= Predictable numbers would have made hijacking connections easier.
@practice Find the handshake in the capture | capture id=web
Useful filters: `tcp.flags.syn == 1`, `tcp.port == 80`, `http`.
?input How many packets have the SYN flag set?
+ 2
= The SYN of the client and the SYN-ACK of the server.
?input Which source port does the PC use for the connection?
+ 51000
= A temporary port, visible in the TCP header.
? How long did the handshake take from SYN to SYN-ACK, and what does it measure?
+ About 24 ms, one round trip to the server
- About 24 ms, the loading time of the page :: The request has not even been sent yet.
- 0.1 ms, the delay of the switch
- 18 ms, the DNS query :: This is the gap between packets 3 and 4.
= The gap between SYN and SYN-ACK is a good approximation of the RTT.

== header-in-detail | The TCP header, field by field | 15
@goals
- Name every field of the TCP header and the problem it solves
- Read flags and explain which combinations are normal
- Calculate the header length and the amount of data in a segment
@terms
- Segment: a TCP header with the data behind it
- Data offset: length of the TCP header in units of 4 bytes
- Flag: a single bit that gives the segment a special meaning
- Push (PSH): a hint to hand the data to the application without waiting for more
@theory
### Why this header is so much bigger than UDP’s
IP loses, duplicates and reorders packets. The application wants a clean stream of bytes. Every field of the TCP header exists because one of these problems has to be solved. If you read the header with the question “which problem does this solve?”, you need not learn it by heart.

::header name=tcp | Click through the fields and ask yourself each time what would break without this one.

| Field | Size | Which question does it answer? |
|---|---|---|
| Source port, destination port | 2 × 16 bits | Which program does this belong to? |
| Sequence number | 32 bits | Where in the stream does this piece belong? |
| Acknowledgement number | 32 bits | Which byte do I expect next from you? |
| Data offset | 4 bits | Where does the header end and the data begin? |
| Reserved | 4 bits | Kept free for later, normally 0 |
| Flags | 8 bits | Is this a beginning, an end, an emergency? |
| Window | 16 bits | How much more can I take? |
| Checksum | 16 bits | Was anything damaged on the way? It also covers the IP addresses, the *pseudo-header* |
| Urgent pointer | 16 bits | Historic, practically unused |
| Options | 0 to 40 bytes | What else do we both support? |
### One header, both directions at once
A beginner’s mistake is to think of “data packets” and “acknowledgement packets”. There is only **one** kind of segment. Each one can carry data *and* confirm data from the other side.

- The **sequence number** always speaks about the sender’s *own* stream.
- The **acknowledgement number** always speaks about the *other* stream.

So two counters run side by side and have nothing to do with each other. A segment without data, which only confirms something, is called a *pure ACK*. After the first SYN practically every segment has the ACK flag set. Only some RSTs come without it.
### The flags you will meet
| Flag | Meaning | Where you see it |
|---|---|---|
| SYN | Start of numbering | Only in the first segment of each side |
| ACK | The acknowledgement number is valid | Everywhere except in the first SYN and in some RSTs |
| PSH | Hand over now | At the end of a request or answer |
| FIN | I have nothing more to send | Orderly end |
| RST | End immediately | Refusal or emergency stop |
| URG | The urgent pointer is valid | Historic, practically unused |
| ECE, CWR | Signals about congestion | Networks with ECN |

Normal combinations are SYN; SYN + ACK; ACK; PSH + ACK; FIN + ACK; RST or RST + ACK. SYN together with FIN makes no sense in a real conversation: beginning and ending at once. Such packets come from scanners and test tools.
### Calculating where the data begins
The data offset counts in units of 4 bytes, just like the header length in IPv4. Value 5 means 20 bytes, value 8 means 32 bytes, and the maximum 15 means 60 bytes.

The amount of data stands *nowhere* in the TCP header. The receiver calculates it:

**data = total length of the IP packet − IP header − TCP header**

Example: total length 1500, IP header 20, data offset 8. Data = 1500 − 20 − 32 = **1448 bytes**. You will see exactly this number in many captures, and in the next lesson you will learn what the additional 12 bytes are for.
@example The firewall report at night
A firewall reports: “200 packets with SYN and FIN set, from one address, to 200 different ports.” The person on duty does not need a manual. No operating system builds such segments for a normal connection. Somebody is testing how the filter reacts to nonsense, in the hope that it lets through what it does not understand. The firewall discarded them. The address goes onto the watch list, and the report says *scan*, not *fault*.
@check
? A segment has acknowledgement number 9001 and 500 bytes of data. Which statement is right?
+ It confirms the other side’s bytes up to 9000 and brings 500 new ones
- It confirms its own 500 bytes, up to number 9000 :: The acknowledgement number always refers to the stream of the other side.
- It is invalid, since data and confirmation exclude each other :: Almost every segment of a dialogue contains both.
- It asks for byte 500 again and then for byte 9001
= One segment serves both directions: data of its own, confirmation for the other stream.
?input IP total length 1500 bytes, IP header 20 bytes, TCP data offset 8. How many bytes of data does the segment contain?
~ bytes
+ 1448
= The TCP header has 8 × 4 = 32 bytes. 1500 − 20 − 32 = 1448.
?sort Which flag combinations occur in an ordinary connection?
+ Normal: SYN and ACK; PSH and ACK; FIN and ACK
+ Suspicious: SYN and FIN; all flags at once; no flag at all
= Every segment after the first SYN carries ACK. Combinations that contradict themselves are built by hand, typically by scanners.
? Why is the length of the data not stored in the TCP header?
+ It follows from the IP length minus both headers
- TCP does not know how many bytes it sends :: It numbers every one of them.
- The window field of the same segment already contains it :: The window says how much room is left at the receiver.
- The receiver counts until the connection ends
= Storing it a second time would only create a possible contradiction.
@practice Read TCP headers in real packets | capture id=web
Select the packets of the connection and open *Transmission Control Protocol*.
?input Look at the packet with the HTTP request (GET). Which destination port does it have?
+ 80
= The request goes to the web server’s port.
? Which flags does the packet with the GET request carry?
+ PSH and ACK
- SYN and ACK :: They belong to the second packet of the handshake.
- FIN only
- None, because it carries data :: After the handshake ACK is set in every segment with data.
= ACK is always set after the handshake. PSH says: the request is complete, hand it over.
? Which side sends the first segment with data in this connection?
+ The client, since with HTTP it asks first
- The server, since it is the side that has the page :: It does not know yet which page is wanted.
- Both sides at the same moment :: HTTP is a game of question and answer.
- The side with the larger receive window
= TCP would permit either. The application protocol decides who speaks first; with SMTP it is the server.

== options | Options: what both sides agree on | 15
@goals
- Explain MSS, window scale, selective acknowledgement and timestamps
- Explain why most options can only be agreed in the handshake
- Recognise the symptoms of a device that removes or changes options
@terms
- MSS: maximum segment size, the largest amount of data per segment that the sender of this option can receive
- Window scale: a factor by which the window field is multiplied
- SACK permitted: announcement that selective acknowledgements are understood
- MSS clamping: a router lowers the MSS in passing SYNs so that packets fit through a tunnel
@theory
### A header from 1981, a network of today
In 1981 a window of 64 KB seemed enormous. Changing the header would have meant changing all computers in the world at once. The designers had left a back door: up to 40 bytes of **options** after the fixed 20 bytes. Whoever does not know an option ignores it. In this way TCP was modernised for forty years without a new version number.
### The four that matter
| Option | Size | Purpose |
|---|---|---|
| MSS | 4 bytes | “Send me at most this many bytes of data per segment.” |
| Window scale | 3 bytes | “Multiply my window field by 2 to the power of this value.” |
| SACK permitted | 2 bytes | “I can name gaps precisely.” |
| Timestamps | 10 bytes | Exact RTT measurement; protection against very old segments |

Small padding bytes (NOP) fill up to multiples of 4. With timestamps every segment loses 10 + 2 = 12 bytes for data. That is why you often see 1448 instead of 1460 bytes.

::bytes id=syn | A real SYN. Click on the bytes from 0x36 on: these are the options. Ethernet, IP and the fixed TCP header come before them.
### Only in the SYN
MSS, window scale and “SACK permitted” appear **only in segments with the SYN flag**. Window scale and SACK are used only if *both* sides offered them. Two practical consequences:

1. If your capture starts after the handshake, you do not know the factor. Wireshark then shows a window that may be far too small and marks the factor as unknown. Always record from the beginning.
2. If a device on the way removes an option from the SYN, the connection works, but worse, for its entire life. Nobody reports an error.

The MSS is not negotiated to a common value. Each side announces what *it* can receive, and the two values may differ.
### The window scale by example
In the SYN the client sends a scale of 7. That means factor 2⁷ = 128. Later its segments show the window field 502. The real window is 502 × 128 = **64 256 bytes**. The window in the SYN itself is never multiplied.

The largest permitted scale is 14. 65 535 × 2¹⁴ is about 1 GB (RFC 7323).
### When the MSS is too big
The MSS is normally calculated from the own network card: 1500 − 20 − 20 = 1460. But a tunnel or a PPPoE line in the middle has less room. If “fragmentation needed” is blocked there as well, the famous half-fault arises: the handshake and small requests work, and the first large answer never arrives.

Routers at such places therefore often use **MSS clamping**: they write a smaller value, for example 1452 for PPPoE, into every passing SYN. This is a practical trick, not part of the TCP standard, and it helps only TCP.
@example Fast at home, slow in the office
A software house downloads large files from a server overseas. At home: 300 Mbit/s. In the office with a faster line: 3 Mbit/s. A capture on both sides solves it. The client’s SYN leaves the office *with* window scale and arrives at the server *without*. An old inspection device in between had “normalised unknown options”. Without the factor, the window ends at 64 KB, and with 170 ms round trip no more than about 3 Mbit/s is possible. One setting was changed. No line was upgraded.
@check
? The client’s SYN announces window scale 8. Later a segment from the client shows the window field 1000. How large is the window?
+ 256 000 bytes
- 1000 bytes :: This would be right only without window scale.
- 8000 bytes :: The value is an exponent: 2⁸ = 256.
- 1008 bytes
= 1000 × 2⁸ = 1000 × 256 = 256 000 bytes.
? You start a capture in the middle of a running download. Which information cannot be recovered?
+ The window scale factor
- The port numbers of both sides :: They are in every segment.
- The sequence numbers of the server :: They are in every segment. Only the relative start is unknown.
- The IP address of the sender
= Ports, addresses and numbers are in every segment; the options from the SYN are not.
? A device removes the option “SACK permitted” from every SYN. What do users notice?
+ Connections work, but suffer more when packets are lost
- No connection can be opened any more :: The option is voluntary.
- All connections are reset right after the handshake
- No window can be larger than 64 KB any more :: This would concern the window scale.
= TCP falls back to what both sides can do. That makes such faults hard to find.
? Client and server announce MSS 1460 and MSS 1380. What applies?
+ Each side respects what the other one announced
- Both must use 1460, because the client came first :: Nobody has priority. Each value concerns one direction.
- The connection fails, because the values differ :: Different values are quite normal.
- Both use the average of the two values
= The MSS is an announcement for one direction, not a joint decision.
@practice Decode the options yourself | bytes id=syn names=off
This is the same SYN, but without names. The TCP header begins at byte 0x22 (34). Use the explanation of the lesson, and switch on the meanings only to check yourself.
?input The option at byte 0x36 is `02 04 05 b4`: kind 2, length 4, value 0x05b4. What is the value in decimal?
~ bytes
+ 1460
= 0x05b4 = 5 × 256 + 180 = 1460, the usual MSS for Ethernet.
?input The last option is `03 03 07`: kind 3, length 3, value 7. By which factor is the window multiplied?
+ 128
= 2⁷ = 128.
?input Byte 0x2e is `a0`. The left digit is the data offset. How long is this TCP header in bytes?
~ bytes
+ 40
= 0xa = 10, and 10 × 4 = 40: 20 fixed bytes and 20 bytes of options.

== challenge | Challenge: read the small print | 11
@text
A customer sends you the first two packets of a connection between a laptop and a server in another country:

```
Laptop → Server   SYN        MSS 1460, SACK permitted, window scale 8
Server → Laptop   SYN, ACK   MSS 1360, SACK permitted
```

Round trip: 120 ms. The line has 200 Mbit/s and is otherwise empty. The laptop is to *upload* a large file to the server.
@tool bytes id=syn
@quiz
? How many bytes of data may the laptop send per segment at most?
+ 1360
- 1460 :: This is what the laptop can receive, not what the server can.
- 1500 :: This is the MTU, including the headers.
- 2820
= The server announced 1360 for its direction of reception. Probably there is a tunnel in front of it.
? What is striking about the server’s answer?
+ Window scale is missing, so neither side may use it
- The port is missing, so the laptop cannot answer
- SYN and ACK must not appear together :: This is exactly what the second packet of every handshake looks like.
- Its MSS is larger than that of the laptop :: Compare again: 1360 is smaller than 1460.
= Window scale applies only if both SYNs contain it.
?input The server’s window is therefore at most 65 535 bytes. What upload rate is possible at best, in Mbit/s, rounded to one decimal place?
~ Mbit/s, e.g. 1.5
+ 4.4
+ 4,4
= 65 535 × 8 ÷ 0.12 s = 4.37 Mbit/s, out of 200.
? What do you do next?
+ Capture at the server: which options does it send?
- Order a faster line, since 200 Mbit/s are clearly not enough :: The line is used by about 2 percent.
- Replace the network card of the laptop
- Reduce the MSS of the laptop to 500 :: Smaller pieces do not make the window larger.
= If it left with the option, a device on the way removes it. If it left without, the setting is on the server.
?order A colleague asks how to read such a SYN. Put the steps in a sensible order.
+ Is SYN set, and is ACK set? Which side is speaking?
+ Read the MSS and compare it with 1460
+ Check whether both sides offer window scale and SACK
+ Calculate the largest window and compare window ÷ RTT with the measured rate
= First the role, then the size of the segments, then the abilities, then the consequence.

%% tcp-connection | TCP: Closing and Breaking Off | Orderly farewells, hard resets, and connections that die in silence.
== teardown | Ending connections and states | 15
@goals
- Describe the orderly termination of a connection with FIN
- Follow both sides through the closing states
- Explain the difference between FIN and RST
- Interpret TCP states in the output of ss or netstat
@terms
- FIN: “I have nothing more to send”
- Half-closed: one direction is ended, the other still open
- TIME-WAIT: waiting time of the side that closed first
- CLOSE-WAIT: the other side has closed, the own application has not yet
@theory
### Two directions, two farewells
A TCP connection consists of two independent streams. Each side ends its own with **FIN** and receives an **ACK** for it. That makes four steps, often combined to three (`FIN, ACK` together).

::seq id=handshake | Choose “Opening and closing” and pay attention to the states.

Like SYN, a FIN **uses up one sequence number**, although it carries no data. Otherwise nobody could confirm it: without a number of its own, “I have received your FIN” and “I have received your last byte” would look the same.

**RST**, by contrast, is hanging up without a goodbye: the connection is over immediately, data on the way are lost. It is sent by programs that crash, by hosts that do not know the connection, and by some firewalls.
### Who is in which state?
The names become simple as soon as you ask: who closed **first**?

| Step | The side that closes first | The other side |
|---|---|---|
| The first FIN is sent | FIN-WAIT-1 | ESTABLISHED |
| It arrives and is confirmed | FIN-WAIT-2 | CLOSE-WAIT |
| The other program closes as well | FIN-WAIT-2 | LAST-ACK |
| Its FIN arrives and is confirmed | TIME-WAIT | CLOSED |

Between the second and the third line the connection is **half-closed**. This can last as long as the second program likes: the network has done its work, the next move belongs to an application. If both sides send their FIN at the same moment, both pass briefly through a state called CLOSING. You will hardly ever see it.
### Why TIME-WAIT?
Whoever closes first waits one to four minutes afterwards, depending on the system. Two reasons: the last ACK may have been lost and must be repeated. And delayed packets of the old connection must not end up in a new one with the same ports.
### States as a diagnostic tool
| State | Meaning | Many of them suggest |
|---|---|---|
| LISTEN | Service waits | – |
| SYN-SENT | Own request unanswered | Target unreachable or filtered |
| SYN-RECV | Not yet complete, the third step is missing | Possible SYN flood |
| ESTABLISHED | Active | Normal |
| FIN-WAIT-2 | We have closed, the partner has not | Partner’s program does not close |
| TIME-WAIT | Closed by us, waiting | Normal with many short connections |
| CLOSE-WAIT | Partner has closed, we have not | **Fault in the own program** |

The last line is worth remembering: thousands of CLOSE-WAIT entries never come from the network. A program forgets to close its connections.
@example The server that runs full every Friday
A booking server stops accepting connections every Friday afternoon. A restart helps. “The network!” – but `ss` shows 28 000 connections in state CLOSE-WAIT. The application never closes connections to its database when an error occurs. The number grows all week. The developers corrected three lines.
@check
? What does it mean if a side sends FIN?
+ It will send no more data, but can still receive
- The connection ends immediately in both directions :: This would be RST.
- It has received a damaged segment and wants it again
- Its receive buffer is full, and it asks for a break :: It reports this with window 0.
= Each direction is closed separately.
? A server has 15 000 connections in CLOSE-WAIT. Where do you look for the cause?
+ In the application on this server
- In the network, which loses the FINs of the clients :: They have arrived, otherwise the state would be ESTABLISHED.
- In the clients, which do not say goodbye properly :: They have done so, the server has not answered.
- In the firewall, which closes the connections too early
= The partner has said goodbye; the own application should have responded.
? `ss` shows many own connections in SYN-SENT to 10.9.9.9. What do you conclude?
+ 10.9.9.9 gives no answer at all
- 10.9.9.9 refuses the connections :: A refusal by RST would end the state at once.
- The connections are open and transfer data
- The name of 10.9.9.9 could not be resolved :: Then no SYN would have been sent.
= The SYN has left, neither SYN-ACK nor RST came.
? Why does the side that closed first stay in TIME-WAIT?
+ Its last ACK could be lost and have to be repeated
- The program needs the time to store the data on disk :: The program has long finished. The operating system is waiting.
- The other side is still sending its remaining data :: This is the case in FIN-WAIT-2.
- The port is defective and has to be freed by a restart
= It must still be there if the other side repeats its FIN. Old packets also have time to disappear.
@practice Read the states of a server | seq id=handshake
For the first two questions choose “Opening and closing” above. For the others use this output of `ss -tan` on the web server 10.0.0.5 (shortened, the number shows how often a line occurs):

```
   1  LISTEN      0.0.0.0:443
 212  ESTAB       10.0.0.5:443     → clients
 640  TIME-WAIT   10.0.0.5:443     → clients
  38  SYN-SENT    10.0.0.5:*       → 10.0.9.20:5432
4100  CLOSE-WAIT  10.0.0.5:*       → 10.0.9.30:6379
```

?input The client’s FIN has Seq 1001. Which acknowledgement number does the server answer with?
+ 1002
= A FIN uses up one number, just like a SYN.
?input In which state is the server after it has sent its own FIN?
+ LAST-ACK
+ LAST ACK
= It is waiting only for the very last acknowledgement.
? Which line shows a fault in a program on this server?
+ The one with CLOSE-WAIT to 10.0.9.30
- The one with TIME-WAIT, as 640 is a large number :: Normal for a web server with many short connections.
- The one with SYN-SENT to 10.0.9.20 :: This program is trying correctly, but gets no answer.
- The one with LISTEN, as it occurs only once :: One listening socket is enough for all clients.
= 10.0.9.30 has closed 4100 connections, and the program here has never answered with its own close.
? What do you check because of the line with SYN-SENT?
+ Whether 10.0.9.20 is running and no firewall is in between
- Whether the database password in the program is still valid :: The password is only sent over an open connection.
- Whether the clients of the web server can be reached by ping :: The line concerns a connection from this server to the database.
- Whether port 443 is used by a second program at the same time
= Silence after a SYN: the host is off, unreachable or behind a filter.

== broken-connections | Resets, timeouts and half-open connections | 15
@goals
- Distinguish the ways in which an established connection can die
- Explain why a silent connection proves nothing
- Choose a sensible keepalive interval
@terms
- Connection reset: a RST ends an existing connection at once
- Half-open connection: one side believes the connection exists, the other no longer knows it
- Keepalive: a probe on a quiet connection to check whether the other side is still there
- Idle timeout: a time after which a firewall or NAT device forgets a quiet connection
@theory
### A connection is only an agreement
Between client and server there is no cable, no reserved line and no light that is on. A TCP connection consists of **two notes**: one in the memory of each end. As long as nobody sends anything, not a single packet travels. So if one note gets lost, the other side does not notice.

::seq id=tcpend | Run through all four cases. Watch in particular who learns of the end, and when.
### Four ways to end badly
| What happened | What the other side receives | What the user sees |
|---|---|---|
| The program crashes, the system is running | FIN or RST, at once | “Connection closed” or “reset by peer” |
| The server restarts or loses power | Nothing. RST only when it is asked again | Hangs at first, then “reset by peer” |
| A device on the way forgets the connection | Nothing, even when asked again | Hangs for a long time, then a timeout |
| The route fails | Nothing, or ICMP unreachable | Hangs; continues if the route returns in time |

The last line is a strength of TCP. If the line returns after 20 seconds, the repetition arrives and everything continues as if nothing had happened.
### Who sends a reset, and why?
An RST is not a fault in itself. It is a clear answer. The most important reasons:

1. Nobody listens on the port (“refused”).
2. The system does not know this connection, for example after a restart.
3. The program closed the connection although unread data was still waiting.
4. A firewall or load balancer ends the connection on purpose. It often writes the *other side’s* address as the source.

Reason 4 is mean: the capture at the client says “the server sent RST”, the server swears it did not. Compare the **TTL** of the RST with that of the packets before. If it differs clearly, another device built it. And record on both sides: if only one capture contains the RST, it was born in between.
### Keepalives
A **keepalive** is a tiny segment without new data that the other side has to confirm. TCP has such a function, but it is *off* by default, and the usual waiting time before the first probe is **two hours** (this is the default in Linux and Windows, and the standard demands at least this much as a default).

Stateful firewalls and NAT devices usually forget quiet connections earlier, often after something between a few minutes and one hour. That leads to a simple rule:

**keepalive interval < shortest idle timeout on the way**

Many programs bring their own keepalive because of this, for example `ServerAliveInterval 60` in the OpenSSH client. It also detects a dead partner within minutes instead of hours.
### How long does TCP hope?
If data is not confirmed, TCP repeats it with growing pauses. Linux does this with the default settings for roughly 15 minutes or more before it reports “Connection timed out”. Programs that should react faster must set a limit of their own. “The program hangs for a quarter of an hour” is therefore no mystery but the sum of these pauses.
@example Every morning at eight
A warehouse program loses its database connection “every night”. At eight the first click hangs for 15 minutes, then it works all day. Three teams have checked their systems: all green. The pattern is the clue: nobody works at night, the connections are quiet, and the firewall deletes idle entries after 60 minutes. Neither end learns of it. In the morning the first query is discarded silently. The solution was one line: keepalive every 10 minutes on the database connections. The firewall was not at fault; it did what it was supposed to do.
@check
? Client and server have an open connection. The server loses power. Nobody sends anything. What does the client show?
+ ESTABLISHED, since it cannot know
- CLOSED, since the signal is missing :: There is no signal on a quiet connection.
- SYN-SENT, as it tries to connect again
- TIME-WAIT, as the other side has gone :: This state follows only after an orderly end with FIN.
= Silence looks the same whether the partner is alive or not.
?match Match observation and most likely cause.
+ RST immediately after the SYN -> No service on this port
+ RST to the first data after a long pause -> The server was restarted in the meantime
+ Repeated data without any answer after a long pause -> A firewall has forgotten the connection
+ FIN after the answer -> Ordinary end
= The same connection, four different stories. The moment and the kind of answer tell them apart.
? A firewall deletes idle connections after 30 minutes. Which keepalive interval fits?
+ 10 minutes
- 2 hours :: The entry would be gone long before.
- 30 minutes :: Too tight: a single lost probe would be enough.
- Once a day
= Clearly below the limit, so that even one or two lost probes do no harm.
? The client’s capture shows an RST “from the server”. The server’s capture does not contain it, and the RST has TTL 254 instead of the usual 57. What do you conclude?
+ A device close to the client created it in the server’s name
- The server sent it, but its capture missed the packet :: Then the TTL would be 57 as usual.
- The RST was fragmented on the way to the client
- TTL 254 proves that the server is very far away :: A high TTL means few hops.
= 254 has passed only about one router. The next question goes to whoever runs the firewall.
@practice Who learns of the end? | seq id=tcpend
Step through the four cases and compare the last step of each.
? In which case does the client learn of the end at once, without doing anything itself?
+ The program crashes
- The server loses power :: Nobody is left who could send anything.
- The firewall forgets the connection :: It deletes its entry without a word.
- None, it always has to send something first
= The operating system cleans up after the program and informs the partner.
? Case “The server restarts”: what does the server answer to the client’s data?
+ RST, as it does not know the connection
- ACK, as it remembers everything after the restart :: The state was only in memory and is lost.
- SYN, to start again :: A server never opens the connection on its own.
- Nothing, until the client connects again
= Its note was lost with the restart.
? Case “The firewall forgets the connection”: why is this case the most unpleasant one for users?
+ Nobody sends an error, so the program waits until TCP gives up
- The server deletes the data it received before :: The server does not notice anything either.
- The firewall sends thousands of RSTs to the client :: Some do, but this one discards silently.
- The client loses its IP address
= Discarding without a message means waiting for the longest timeout.

== challenge | Challenge: three failed connections | 10
@text
A user reports: *“The file share, the intranet and the web application do not work.”* You have recorded the traffic. Each attempt fails differently. Read out what happened.

Useful filters: `dns`, `tcp.flags.reset == 1`, `tcp.port == 8080`.
@tool capture id=trouble
@quiz
?match Match attempt and finding.
+ File share (port 445) -> Host is reachable, service is not running
+ Intranet -> Name does not exist, probably a typing error
+ Web application (port 8080) -> No answer: filtered or unreachable
= RST, NXDOMAIN and silence are three completely different messages.
?input Which name was queried incorrectly?
+ intranet.example.tset
= “tset” instead of “test”. The DNS server correctly answers that there is no such name.
?input How often is the SYN to port 8080 sent in total?
+ 3
= One original and two retransmissions.
? The gaps between the attempts are 1 s and 2 s. Why do they increase?
+ So that an overloaded network can recover
- Because the clock of the PC runs too slowly
- Because the server has asked for longer pauses :: It has not sent anything at all.
- Because each new SYN is larger than the last one :: All SYNs of the series have the same size.
= Exponential backoff is a basic principle of fair networks.
? Whom do you contact about the file share?
+ The file server team: port 445 is not listening
- The provider: the connection breaks outside the company :: The RST came from the target itself.
- The DNS team: the name leads to the wrong place :: The name was resolved correctly to 192.168.1.20.
- The PC team: the request never left the computer
= The finding “RST from the target host” belongs in the report.

%% tcp-reliability | TCP: Reliability and Flow Control | Numbers, acknowledgements, timers and the receiver’s window.
== seq-ack | Sequence numbers and acknowledgements | 15
@goals
- Calculate sequence and acknowledgement numbers in both directions
- Explain why SYN and FIN count although they carry no data
- Read relative and absolute numbers in a capture
@terms
- Sequence number: number of the first byte in the segment
- Cumulative ACK: “I have everything up to here”, states the next expected byte
- Relative sequence number: the distance from the start number, as Wireshark displays it
- Delayed ACK: an acknowledgement that waits briefly for company
@theory
### Counting bytes, not packets
TCP numbers every single **byte**. The sequence number in the header is that of the first byte in the segment. The receiver replies with the number of the byte it expects *next*.

A segment with Seq = 1001 and 500 bytes covers 1001 to 1500. The acknowledgement is 1501.

::seq id=reliability | Stay with “None” and calculate each acknowledgement before you step on.
### Two streams in one conversation
Each side numbers its *own* bytes. So every conversation has two counters, and every segment shows both: **Seq** speaks about what I send, **Ack** about what I have received from you.

| From | Seq | Data | Ack | In words |
|---|---|---|---|---|
| PC | 1 | 78 | 1 | Here are my bytes 1 to 78 |
| Server | 1 | 0 | 79 | I have yours up to 78 |
| Server | 1 | 512 | 79 | Here are my bytes 1 to 512 |
| PC | 79 | 0 | 513 | I have yours up to 512 |

The rule for reading: the *Ack* of one side always matches the next *Seq* of the **other** side. If it does not, something is missing or still on the way.
### Two signals that count as a byte
SYN and FIN carry no data, yet each of them uses up **one** number. The reason: they have to arrive reliably, and TCP can only confirm what has a number. That is why the answer to a SYN with Seq 7000 is 7001, and why the first byte of data has the number ISN + 1.

A pure ACK, on the other hand, uses up no number. Nobody confirms it, and if it is lost, the next one says the same and more.
### Why does Wireshark always start at 0?
Real start numbers are random and large, for example 3 402 118 771. Nobody wants to do mental arithmetic with that. So Wireshark shows the distance from the start: the SYN has 0, the first byte of data 1. Below it, the field *Sequence Number (raw)* shows the real value.

Remember two consequences. If the capture starts in the middle of a connection, Wireshark does not know the start and counts from the first packet it sees. And if you compare captures from two places, or a capture with the log of a firewall, compare the *raw* numbers.
### When does the receiver answer?
Not after every segment. An acknowledgement alone is a packet without content, so the receiver waits a little. Perhaps the application has an answer to send, and the ACK can travel with it. This is a **delayed ACK**. The standard sets two limits (RFC 9293): wait less than half a second, and confirm at least every second full segment.

If a segment arrives behind a gap, there is no waiting: the receiver repeats its last acknowledgement at once. What the sender makes of it is the subject of the next lesson.
@example Two colleagues, two different numbers
Two colleagues are looking for the same lost segment, one at the client, one in the firewall log. The first one says “Seq 8689”, the second one “Seq 3 402 127 460”. For half an hour each believes that the other is looking at the wrong connection. Then they switch on the raw number in Wireshark: 3 402 127 460. The start number was 3 402 118 771, and the difference is exactly 8689. Since then the raw number has been part of every ticket.
@check
?input A segment has Seq = 3001 and contains 1200 bytes. Which ACK number does the receiver send when it has received everything?
+ 4201
= 3001 + 1200 = 4201, the next expected byte.
? The receiver has bytes 1–1000 and 2001–3000. Which cumulative ACK does it send?
+ 1001
- 3001 :: This would claim that 1001–2000 had arrived as well.
- 2001 :: This would also claim that the gap is closed.
- 1000 :: The ACK names the next expected byte.
= It can only confirm what it has without a gap.
?input A server has sent its last byte with number 5000. Then its FIN follows. Which acknowledgement confirms the FIN?
+ 5002
= The FIN has the number 5001, so the next expected one is 5002.
? A capture shows Seq = 1 for the first data of every connection. Why?
+ Wireshark counts from the start of each connection
- TCP starts every connection with the number 1 :: The start number is random, so that nobody can guess it.
- The sequence number counts packets, and this is the first :: It counts bytes.
- The server has reset the numbers of the client
= These are relative numbers. The real value is in the field “raw”.
? A single segment arrives, and the application has nothing to answer. What does the receiver do?
+ It confirms it after a short wait, under half a second
- It waits until a second segment arrives, however long :: There is an upper limit: less than half a second.
- It sends nothing, as only answers of the application count :: Then the sender would repeat the segment.
- It asks the sender whether more data will follow
= A delayed ACK saves packets, but must not keep the sender waiting for long.
@practice Two counters in a real conversation | capture id=web filter="tcp"
These are packets 5 to 14: one page view from SYN to the last ACK. Look at *Seq*, *Ack* and *Len* in each line.
?input Packet 8 carries the request and has Seq 1. Packet 9 confirms it with Ack 79. How many bytes long is the request?
+ 78
= Bytes 1 to 78 have arrived, number 79 is expected next.
?input Packet 11 confirms the answer. How many bytes of data did the server send?
+ 512
= Ack 513 means: everything up to 512 is here.
? Packets 11 and 12 come from the PC and both have Seq 79. Why?
+ Packet 11 carries no data, so it uses up no number
- Packet 12 repeats packet 11, as no answer came :: Packet 12 is the FIN. A pure ACK is never repeated.
- Both confirm the same 79 bytes of the server :: Seq speaks about the sender’s own bytes, not about confirmation.
- The PC has started a second connection
= Number 79 is still free after packet 11. The FIN in packet 12 then takes it.
?input The server’s FIN has Seq 513. Which Ack does the PC answer with in packet 14?
+ 514
= The FIN counts like one byte.

== retransmission | When to repeat: timers, duplicates, SACK | 15
@goals
- Calculate the retransmission timer from measured round trips
- Explain why a lost segment at the end costs more than one in the middle
- Recognise both kinds of repetition in a capture
@terms
- RTO: retransmission timeout, the waiting time before a repetition
- Fast retransmit: repetition after three duplicate ACKs, without waiting for the timer
- SACK: selective acknowledgement, additionally names blocks received after a gap
- SRTT: smoothed round trip time, a moving average
- RTTVAR: measure of how much the round trips vary
- Exponential backoff: doubling the waiting time after every unsuccessful repetition
- Tail loss: loss of the last segments, after which no duplicate ACKs can arise
@theory
### The most difficult question: how long do I wait?
An acknowledgement is overdue. Is the segment lost, or only late? If TCP waits too briefly, it repeats things that were already on their way and burdens a network that may be overloaded. If it waits too long, the connection stands still. No fixed value can be right: a round trip takes 0.3 ms in the LAN and 600 ms over a satellite.

So TCP **measures**. Every confirmed segment shows how long the round trip took. There is one exception: if a segment was repeated, nobody can tell whether the acknowledgement belongs to the first or the second copy. Such measurements do not count (Karn’s algorithm), unless timestamps make the answer clear.
### Calculating the timer
The rule comes from RFC 6298. TCP keeps two values: the average (SRTT) and the variation (RTTVAR).

1. First measurement *R*: SRTT = R, RTTVAR = R ÷ 2.
2. Every further one: RTTVAR = ¾ × RTTVAR + ¼ × |SRTT − R|, then SRTT = ⅞ × SRTT + ⅛ × R.
3. Timer: **RTO = SRTT + 4 × RTTVAR**.

Example: first measurement 100 ms, second 140 ms.

| | SRTT | RTTVAR | RTO |
|---|---|---|---|
| After 100 ms | 100 | 50 | 300 ms |
| After 140 ms | 105 | 47.5 | 295 ms |

The idea behind it: on a *steady* line the timer moves close to the average. On a *restless* line it keeps its distance. The RFC asks for a lower limit of 1 second; Linux uses 200 ms. Before the first measurement both start with 1 second. You can see that in every unanswered SYN: the first repetition comes after about one second.
### Waiting longer every time
If the repetition is not confirmed either, TCP doubles the timer: 1, 2, 4, 8 seconds … This **exponential backoff** is a matter of fairness. If a line is overloaded, thousands of connections repeating at full speed would finish it off.
### The fast way
The timer is the emergency brake. In normal operation TCP notices loss much earlier. If segment 2 is missing but 3, 4 and 5 arrive, the receiver answers each of them with the same acknowledgement. After three duplicates the sender repeats segment 2 immediately: **fast retransmit**. That takes about one round trip instead of a whole timer.

Why three and not one? Packets may overtake each other on the way. Then the receiver also reports a gap, but it closes by itself a moment later. Three duplicates are a compromise: patient enough for a little disorder, fast enough for a real loss.

With **SACK** the receiver adds what has already arrived behind the gap. In a capture this looks as follows:

```
server → PC   Seq 1449 missing …
PC → server   ACK 1449   SACK 2897–4345
PC → server   ACK 1449   SACK 2897–5793
PC → server   ACK 1449   SACK 2897–7241
PC → server   ACK 1449   SACK 2897–8689
server → PC   Seq 1449, repeated
PC → server   ACK 8689
```

ACK 1449 says what is missing. SACK says what need *not* be sent again. With the last line, the gap is closed and everything is confirmed at a stroke.
### The unlucky last segment
What if the *last* segment of an answer is lost? Nothing follows it, so there are no duplicates, and only the slow timer remains. Small web answers of a few segments are affected especially often. Modern systems therefore use an additional method (RACK-TLP, RFC 8985): after about two round trips of silence they send a probe to provoke an answer. That turns an expensive timeout into a quick repair.
@example Two lines with one percent loss
A company compares two radio links. Both lose one percent. On link A a 200 MB file takes one minute, on link B four. The captures explain it. On A there are single losses in the middle of the stream: duplicate ACKs, fast retransmit, continue. On B the losses come in bundles of ten or twenty, whole windows vanish, no duplicates arise, and TCP waits for the timer again and again. The same percentage, a completely different effect. So do not ask only *how much* is lost, but also *in what pattern*.
@check
?input First measurement: the round trip takes 80 ms. Which RTO does the formula give (without a lower limit), in milliseconds?
~ ms
+ 240
= SRTT = 80, RTTVAR = 40, RTO = 80 + 4 × 40 = 240 ms.
? Two lines have the same average round trip, but on one of them it varies strongly. What does TCP do there?
+ It waits longer before it repeats
- It waits the same time, since only the average counts :: The variation enters four times.
- It repeats sooner, to be on the safe side :: This would produce many unnecessary repetitions.
- It switches to UDP
= On a restless line a late segment is normal, so patience makes sense.
? Ten segments are on the way. Only the tenth is lost. Why is this worse than losing the fifth?
+ Nothing arrives after it, so no duplicates arise
- The tenth segment is always the largest one
- The receiver resets the connection if the end is missing :: It does not know that a tenth segment exists.
- It is not worse :: After the fifth, five further segments arrive and report the gap at once.
= Without duplicates only a timer or a probe can help.
? What does this acknowledgement say: ACK 5001, SACK 6001–9001?
+ Bytes 5001–6000 are missing, 6001–9000 have arrived
- Bytes up to 9000 have arrived without gaps :: Then the ACK would be 9001.
- Bytes 6001–9000 are missing :: SACK names what is there, not what is missing.
- The receiver wants to start again at byte 1
= ACK names the beginning of the gap, SACK the blocks behind it. So exactly 1000 bytes must be repeated.
@practice Follow a repair step by step | seq id=reliability
Choose “Segment 2” and count which acknowledgements repeat.
?input How many *duplicate* acknowledgements (repetitions of ACK 1001) arrive before the sender repeats segment 2?
+ 3
= The first ACK 1001 was an ordinary confirmation. Three further ones with the same number trigger the repetition.
? What would happen if only segments 1 and 2 had been sent, and 2 were lost?
+ The sender waits for its timer or sends a probe
- The receiver asks for segment 2 by itself after a pause :: It does not know that there was one.
- The repetition happens just as fast as before :: There are no later segments that could cause duplicates.
- The receiver closes the connection
= The receiver does not know that anything is missing. Only later segments reveal a gap.

== windows | The receive window and the full line | 17
@goals
- Explain the receive window and its influence on throughput
- Calculate how much a sender may still send at a given moment
- Calculate the bandwidth-delay product
- Recognise a receiver that cannot keep up
@terms
- Receive window (rwnd): how many bytes the receiver can currently accept
- Bandwidth-delay product: amount of data that is on the way when the line is full
- Zero window: the receiver’s message that its buffer is full
- Window probe: a small segment with which the sender asks whether there is space again
@theory
### Do not wait for each packet
If a sender waited for an acknowledgement after each segment, it could send only one segment per round trip: 1460 bytes every 100 ms, about 117 kbit/s, no matter how fast the line is. So it may send several at once, as many as the **window** allows.

The best rate for a window size is:

**throughput ≤ window ÷ RTT**

Example: 64 KB window (65 535 bytes), RTT 100 ms → 524 280 bits ÷ 0.1 s ≈ **5.2 Mbit/s**, even on a 1 Gbit/s line.
### The window slides
For the sender, the stream of bytes has four parts:

1. sent and confirmed: done
2. sent, but not yet confirmed: on the way
3. not yet sent, but inside the window: may leave now
4. outside the window: must wait

Parts 2 and 3 together are the window. Every acknowledgement moves its left edge to the right, and the window field says how far the right edge is from there: **right edge = Ack + window**. Example: Ack 5001, window 4000. The sender may send up to byte 9000. If 5001 to 7000 are already on the way, 2000 more bytes may follow.

::sliding line=100 rtt=100 buffer=64 | Move the point in time and watch the four parts. Then make the program read more slowly.
### How much fits into the line?
To fill a line completely, as much must be on the way as fits into it: **bandwidth × RTT**. For 1 Gbit/s and 100 ms that is 100 Mbit = 12.5 MB. The original window field has only 16 bits (64 KB). The option *window scaling* multiplies it, up to 1 GB. If an old middlebox removes this option, connections over long distances become inexplicably slow.
### When the receiver is full
The window is not a fixed value. It shows how much room the receive buffer has *at this moment*. If a program reads more slowly than data arrives, the buffer fills, and the window in each acknowledgement becomes smaller: 64 KB, 32 KB, 8 KB, **0**.

With window 0 the sender stops. It keeps the connection and sends a small **window probe** from time to time. As soon as the program has made enough room, the receiver sends a *window update*, and the transfer continues. It does not report every single free byte, otherwise the sender would send tiny pieces. This is called **flow control**.

For you this is one of the clearest clues there are. Window 0 never comes from the network. It says: “My own program, disk or processor is too slow.”
### And who speaks for the network?
The receiver protects only itself. The network in between has no window of its own. Apart from a newer marking method (ECN), it can only discard packets, and TCP understands this as a sign: after a loss, the sender becomes slower and then feels its way up again. In a graph of the rate this looks like the teeth of a saw. How this works in detail is the subject of the next submodule.
@example Backup to another continent
A company backs up from Zurich to Singapore: 1 Gbit/s line, RTT 170 ms. The backup reaches 3 Mbit/s. The line is almost empty and free of loss. The old backup program uses a fixed window of 64 KB: 524 280 bits ÷ 0.17 s = 3.1 Mbit/s. Exactly what is observed. A new version with a scaled window, or several parallel connections, reaches hundreds of Mbit/s. The bandwidth was never the problem.
@check
?input Window 125 000 bytes, RTT 50 ms. What is the maximum throughput in Mbit/s?
~ Mbit/s
+ 20
= 125 000 × 8 = 1 000 000 bits; ÷ 0.05 s = 20 Mbit/s.
?input The last acknowledgement says Ack 8001, window 6000. The sender has already sent everything up to byte 11 000. How many more bytes may it send now?
+ 3000
= The window reaches from 8001 to 14 000. Up to 11 000 is on the way, 3000 remain.
? The receiver reports window 0. What does the sender do?
+ It pauses and asks now and then whether there is room
- It ends the connection and opens it again after a short time
- It sends more slowly, one segment per round trip :: Window 0 means: nothing at all, apart from probes.
- It repeats the last segment, as it must have been lost :: Nothing was lost. The receiver simply has no room.
= Flow control protects the receiver. Small probes keep asking whether space is available.
? Which amount must be on the way so that a line with 200 Mbit/s and 40 ms is full?
+ 1 MB
- 8 MB :: This is the value in megabits. Divide by 8.
- 5 MB :: 200 ÷ 40 is not the right calculation: multiply the rate by the time.
- 64 KB
= 200 Mbit/s × 0.04 s = 8 Mbit = 1 MB.
? Why does TCP reduce its rate after a loss?
+ It takes loss as a sign of an overloaded network
- The receiver demands it in its next acknowledgement :: The receiver uses its window for this.
- The router asks it to do so with an ICMP message :: There was once such a message, Source Quench. It is obsolete.
- Repeated segments are larger than the original ones
= This restraint has prevented the collapse of the Internet since 1988.
@practice Find the brake | sliding line=100 rtt=100 buffer=64
Each question starts from the same values: line 100 Mbit/s, round trip 100 ms, buffer 64 KB, the program reads 1000 Mbit/s and does not pause. The line below the picture tells you the rate reached.
?input Which rate does the transfer reach with the start values, in Mbit/s?
~ Mbit/s
+ 5.2
+ 5.24
= 64 KB per round trip of 0.1 s. The line is 95 percent empty.
? Somebody buys a line with 1000 instead of 100 Mbit/s. What happens to the rate?
+ Nothing
- It rises to about 52 Mbit/s :: The window lets through only 64 KB per round trip, on any line.
- It doubles
- It falls slightly
= The line was not the brake, so a faster one does not help.
?input Start values, but the server is closer: 20 ms. Which rate do you get now, in Mbit/s?
~ Mbit/s
+ 26.2
+ 26.21
+ 26
= A fifth of the round trip, five times the rate.
? Start values again. Which is the smallest buffer in the list that fills the line?
+ 4 MB
- 1 MB :: Almost: it gives 84 Mbit/s. The line holds 1.25 MB.
- 256 KB :: This gives 21 Mbit/s.
- 16 KB
= 100 Mbit/s × 0.1 s = 1.25 MB. The next larger choice is 4 MB.
? Start values, but the program reads only 2 Mbit/s. What do you see?
+ The window shrinks, and the rate falls to 2 Mbit/s
- The window grows, so that the program can catch up
- Data is lost, and the sender repeats it all the time :: Flow control prevents exactly this.
- The rate stays at 5.2 Mbit/s, and the buffer overflows :: The sender never sends more than the window allows, so nothing overflows.
= In the end a transfer is never faster than the program that takes the data.

== challenge | Challenge: the slow transfer | 10
@text
A company transfers data from its headquarters to a branch overseas: line **500 Mbit/s**, RTT **80 ms**, no other traffic. Measured: **6.5 Mbit/s**. In the capture you see: window constantly 65 535 bytes, no retransmissions.
@tool transfer size=1000 rate=500 rtt=80
@quiz
? What limits the transfer?
+ The window together with the RTT
- The bandwidth of the line :: Only about 1 % of it is being used.
- Packet loss on the long way abroad :: There are no retransmissions.
- The program on the receiving computer :: Then the window would shrink.
= 65 535 × 8 ÷ 0.08 s ≈ 6.55 Mbit/s: exactly the measured value.
?input How many megabytes must be on the way to fill the line (bandwidth × RTT)?
~ MB
+ 5
= 500 Mbit/s × 0.08 s = 40 Mbit = 5 MB.
? The management wants to upgrade to 1 Gbit/s. What do you say?
+ It changes nothing for this transfer while the window stays so small
- The rate doubles, as twice as much fits into the line :: The window is the limit, not the line.
- The RTT halves on a line that is twice as fast :: The RTT depends on the distance.
- The rate falls, since the window fills faster
= Window ÷ RTT does not contain the bandwidth at all.
? Which measures help? Choose all that apply.
+ Enable window scaling at both ends
+ Use several parallel connections
- Shorter names for the files
- Lower the TTL
= A larger window or several windows side by side: both increase the amount on the way.
? After the change the rate is 400 Mbit/s, but drops to half every few seconds and rises again. How do you assess this?
+ Congestion control at work after occasional loss
- A defect in the cable, which has to be replaced at once :: A bad cable would not recover so regularly.
- A routing loop that forms and disappears again :: Then nothing would get through at times, and TTL messages would appear.
- The receiver has too little memory :: Then the window would shrink.
= The sawtooth shows that TCP is exploring the limit of the line.

%% tcp-congestion | Congestion Control | How strangers share a line fairly without ever talking to each other.
== slow-start | Slow start and careful probing | 16
@goals
- Explain the difference between flow control and congestion control
- Follow the congestion window through slow start, avoidance and loss
- Estimate how many round trips a short transfer needs
@terms
- Congestion: more arrives at a place than can leave it, queues grow and overflow
- Congestion window (cwnd): the amount of unconfirmed data the sender trusts the network with
- Slow start: doubling of the congestion window per round trip
- Congestion avoidance: growth by about one segment per round trip
- Slow start threshold (ssthresh): the limit at which TCP changes from doubling to careful growth
@theory
### Two limits, two different dangers
In the previous submodule the **receiver** set the limit: its window protects *its* memory. But between sender and receiver there is a network, and it has no voice. A router with a full queue simply discards packets.

| | Flow control | Congestion control |
|---|---|---|
| Protects | The receiver | The network |
| Value | Receive window (rwnd) | Congestion window (cwnd) |
| Who sets it? | The receiver, in every segment | The sender, by estimation |
| Visible in a capture? | Yes, as a field | **No**, only its effect |

The sender uses the **smaller** of the two. cwnd is never transmitted. Only the sender’s own system knows it; on Linux, `ss -ti` shows it.
### October 1986
In 1986 the young Internet broke down repeatedly. Between two sites only a few hundred metres apart the rate fell from 32 000 to 40 bits per second. The computers had repeated lost packets at full speed, the repetitions caused further losses, and the lines were full of copies. This is called **congestion collapse**. Van Jacobson’s answer, published in 1988, still runs in every computer: whoever causes loss has to slow down.
### Feeling the way
At the beginning the sender knows nothing. The line may have 1 Mbit/s or 10 Gbit/s. So it tries:

1. **Slow start.** Begin with about 10 segments (RFC 6928). Each confirmed segment permits one more. That *doubles* the window per round trip: 10, 20, 40, 80 … The name is misleading; only the beginning is slow.
2. **Congestion avoidance.** From the threshold on, only about one segment more per round trip.
3. **Loss.** After duplicate ACKs, TCP halves the window and continues carefully from there. After a timeout it starts again with one segment, for now nothing seems to get through at all.

::cwnd line=20 rtt=50 buffer=50 | The line holds 86 segments. Find slow start, the first loss and the sawtooth. Then set “In the middle” to a lost segment and to a timeout and compare how deep the window falls.
### What this means for short transfers
Most web answers are finished before slow start ends. A file of 100 KB has about 70 segments: 10 + 20 + 40 = 70, so three round trips. At 20 ms that takes 60 ms, at 200 ms it takes 600 ms, **whether the line has 50 or 1000 Mbit/s**.

That explains an observation that surprises many people: beyond a certain point, a faster line no longer makes web pages faster. Shorter distances do, for example a server nearby (CDN), and so does using a connection again, because its window is already open.
@example The upgrade that nobody noticed
A hotel chain upgrades its branches from 50 to 500 Mbit/s because “the booking system is slow”. Nothing changes. Each page consists of many small answers from a server with a round trip of 180 ms, mostly over new connections. Each of them goes through DNS, handshake, TLS and the first doublings. The line is used at 2 percent. The solution was a server in the region and connections that are kept open. The page load fell from six seconds to one, on the *old* line as well.
@check
? What does the receive window protect, and what does the congestion window protect?
+ The receiver, and the network in between
- The sender’s memory, and the receiver’s program :: The sender needs no protection from itself.
- The network in between, and the receiver :: Exactly the other way round.
- The router’s queue, and the sender’s memory
= Two dangers, two limits. The smaller one applies.
?input A connection starts with 10 segments and doubles without loss. How many segments have been sent altogether after 4 round trips?
+ 150
= 10 + 20 + 40 + 80 = 150 segments, about 219 KB.
? Why does TCP fall to one segment after a timeout, but only to about half after three duplicate ACKs?
+ Duplicates prove that packets still arrive; a timeout proves nothing
- A timeout proves that the receiver is switched off :: It only shows that no answer came.
- After duplicate ACKs nothing was lost :: Something was lost in both cases.
- Duplicates come from routers that still have room
= The less is known about the network, the more careful the new start.
? Which change speeds up many small web answers from far away the most?
+ A server closer to the users
- A line with ten times the bandwidth :: Slow start never fills it.
- A larger receive window :: Small answers never fill the window.
- More RAM in the router
= Few segments, many round trips: here only the length of the round trip counts.
@practice Experiment with the window | cwnd line=20 rtt=50 buffer=50
Change one value at a time and read the table below the curve.
?input Line 20 Mbit/s, round trip 50 ms: how many segments are on the way when the line is full (rounded)?
+ 86
= 20 Mbit/s × 0.05 s = 1 Mbit = 125 000 bytes; divided by 1460 = 85.6.
? Set the round trip to 100 ms and leave everything else. What happens to the number of segments that fit into the line?
+ It doubles
- It halves :: The longer the way, the more fits on it.
- It stays the same :: It is bandwidth times round trip, and one of them has doubled.
- It becomes zero
= Bandwidth × RTT: twice the way, twice the amount.
? Compare “One segment is lost by chance” with “timeout” in the middle of the curve. What is different?
+ After the timeout it starts almost at zero
- After the timeout the window stays exactly as it was before :: Look at the curve right after the middle.
- The single loss ends the connection :: It only halves the window.
- Both curves are the same from the middle on
= After a timeout comes slow start; after duplicate ACKs, TCP continues from half.

== modern-congestion | CUBIC, BBR and full queues | 15
@goals
- Explain why Reno is too slow for long fast lines and what CUBIC changes
- Describe the idea behind BBR
- Recognise bufferbloat and name remedies
@terms
- CUBIC: congestion control whose growth depends on the time since the last loss; default in today’s common operating systems
- BBR: a method that models bandwidth and round trip instead of waiting for loss
- Bufferbloat: high latency because of queues that are too long
- AQM: active queue management, the router acts before its queue is full
- ECN: explicit congestion notification, a mark instead of a loss
@theory
### The problem with “one more per round trip”
Take a line with 1 Gbit/s and 100 ms round trip. About 8560 segments fit on it. After a loss, Reno halves to 4280 and then adds *one* per round trip. To get back, it needs 4280 round trips of 0.1 s: about **seven minutes**. A single lost packet, and half the line is unused for minutes.
### CUBIC: remember where it hurt
CUBIC (RFC 9438) changes two things. It reduces only to 70 percent instead of 50. And it remembers the window at which the loss occurred. Growth then follows a curve of the third degree in *time*:

1. Rise quickly, as the old limit is still far away.
2. Become careful near the old limit.
3. If nothing happens there, become faster again, as the line may have become free.

In our example it needs less than 20 seconds to return to the old value. Since growth depends on time and not on round trips, connections with a long round trip are at less of a disadvantage.

::cwnd line=1000 rtt=100 buffer=50 event=loss | Switch between Reno and CUBIC and compare “Average use of the line”.
### BBR: measure instead of colliding
Reno and CUBIC need loss as a signal. That has two disadvantages: they fill queues until they overflow, and they mistake a radio disturbance for congestion. **BBR**, developed at Google, goes another way. It estimates two values continuously, the highest delivery rate and the shortest round trip, and sends at just the rate at which the line is full but the queue stays short.

On lines with random loss this can be much faster. How fairly it shares with CUBIC connections depends on the version and the queue, and is still being worked on. BBR is being described at the IETF as a draft; it is not a finished standard.

Which one is used is decided by the **sender** alone. So for a download the server decides. Linux: `sysctl net.ipv4.tcp_congestion_control`.
### The queue that is too long
Memory became cheap, so manufacturers built large buffers. That sounds good, but it has a side effect: methods that react to loss fill *every* buffer before they slow down. If a 10 Mbit/s uplink has a queue of 1 MB, a packet waits up to 0.8 seconds in it. One upload, and the video call of everyone in the house breaks down. This is **bufferbloat**.

Remedies:
- **AQM**, such as CoDel or FQ-CoDel: the router watches how long packets wait and discards or marks early.
- **ECN**: instead of discarding, the router sets a mark in the IP header. The receiver reports it back by the ECE flag, and the sender slows down. Nothing has to be repeated.
- **Limit your own upload** to slightly below the line rate, so that the queue forms in your router, where you can control it.

A simple test: run ping, start a large upload, and watch. If the time rises from 15 to 500 ms, the queue is the problem and not the distance.
@example The cloud backup at three in the afternoon
Every afternoon video meetings in an architecture office freeze. The line is fine, says the provider: no loss, no fault. A trainee runs `ping` all day and finds 14 ms, but between three and four o’clock 900 ms. At three the cloud backup starts. It is fair in the sense of TCP: it takes only what is free, including the entire queue of the router. Limiting the backup to 80 percent of the upload solved it at once. Later the router received FQ-CoDel, and the limit could be removed.
@check
? A single packet is lost on a line with 1 Gbit/s and 100 ms. Why does CUBIC recover so much faster than Reno?
+ Its growth depends on time and aims at the last known window
- It does not react to loss at all :: It does: it goes down to 70 percent.
- It asks the router for the free bandwidth each time :: Routers give no such information. TCP has to find out by itself.
- It uses larger packets than Reno does
= Reno adds one segment per round trip, which means thousands of round trips here.
? You want a faster method for *downloads* from your server. Where do you change it?
+ On the server, because the sender decides
- On every client, because the receiver decides :: The receiver only sets its window.
- On the router, because the queue is there
- On both ends, as they must use the same one :: No agreement is needed.
= Congestion control needs no agreement with the other side.
? During an upload, ping rises from 12 ms to 700 ms, without loss. What is going on?
+ Packets wait in a long queue before the slow line
- The provider has moved the server to another continent :: Then ping would be high all the time, not only during uploads.
- The cable is damaged :: Then you would see loss and errors.
- The DNS cache is empty, so each ping asks again
= High latency only under load is the signature of bufferbloat.
? What is the advantage of ECN over discarding?
+ The sender slows down without having lost data
- The queue of the router becomes unlimited
- The router needs no queue any more :: The queue remains. Only the message is different.
- The sender learns the exact free bandwidth of the line :: It learns only that there is congestion.
= Same message, smaller price. It requires support at both ends and on the router.
@practice Reno against CUBIC | cwnd line=1000 rtt=100 buffer=50 event=loss pass=0.75
Switch the method and read the table below the curve. Then experiment with the queue.
? With which method is the average use of the line higher here?
+ CUBIC
- Reno :: After a loss it needs far longer to fill the line again.
- Both are exactly the same :: Compare the last line of the table for both methods.
- The tool does not show it
= Reno halves and then climbs by one segment per round trip. CUBIC is soon back near the old limit.
?input How many segments are on the way when this line is full, according to the table?
+ 8562
+ 8,562
= 1000 Mbit/s × 0.1 s = 12.5 MB, divided by 1460 bytes.
? Choose the line 20 Mbit/s, round trip 50 ms, Reno, nothing special, and compare a very short queue with “as much as fits into the line”. What does the longer queue bring?
+ The line is better used, because enough stays on the way after halving
- Nothing changes, since only the receive window counts
- The line is used less :: Look at the average use again.
- There are no losses any more, so nothing is repeated :: There are fewer, but TCP still goes up until something is lost.
= Some queue is useful. Far too much of it does not bring more use, only more waiting time.

== challenge | Challenge: who is braking? | 12
@text
Four servers send a large file. Line 100 Mbit/s, round trip 40 ms. For each transfer you receive a short description of the capture. Find out what limits it.

- **A:** window field constantly equal to 0 or nearly 0, sent by the receiver
- **B:** rate rises, drops abruptly after duplicate ACKs, rises again; on average 85 Mbit/s
- **C:** constant 13 Mbit/s, no loss, window 65 535 bytes without scaling
- **D:** very fast and without loss, but all other users complain about 600 ms latency
@tool cwnd line=100 rtt=40 buffer=50
@quiz
?match Match transfer and cause.
+ A -> The receiver does not read its data fast enough
+ B -> Ordinary congestion control at the limit of the line
+ C -> The receive window is too small for this distance
+ D -> An overlong queue in front of the line is being filled
= Receiver, network, window, queue: four places, four pictures.
?input Transfer C: what is window ÷ RTT in Mbit/s, rounded to one decimal place?
~ Mbit/s, e.g. 1.5
+ 13.1
+ 13,1
= 65 535 × 8 ÷ 0.04 s = 13.1 Mbit/s: exactly what is observed.
? Transfer A: whom do you ask for help?
+ The team of the receiving server
- The provider :: The line is waiting, not the other way around.
- The administrator of the sending server :: The sender is ready, but is not allowed to send.
- Nobody, since the network is overloaded
= Window 0 is a statement by the receiver about itself.
? Transfer D: which measure attacks the cause?
+ FQ-CoDel, or a limit for the upload
- A larger buffer in the router :: It would make the waiting time even longer.
- A larger receive window on all computers :: The receiver is not the problem here, the queue is.
- Turning off acknowledgements on this line
= The problem is the waiting time in the queue, not the rate.
? A manager reads about B: “85 instead of 100 Mbit/s and losses! The line is defective.” What is your answer?
+ A few losses are how TCP finds the limit; 85 percent is normal
- True, a line that loses packets has to be replaced :: TCP provokes these losses itself by going faster and faster.
- The server is too slow and has to be restarted :: Then the window would shrink, and there would be no loss.
- The line must be switched to half duplex
= Without this probing, no sender could know how fast it may be.

%% modern-transport | QUIC: a Modern Transport | Why a large part of the web no longer runs over TCP, and what that changes for network people.
== head-of-line | One connection, many files | 14
@goals
- Explain multiplexing and head-of-line blocking
- Explain why the problem cannot be solved inside TCP
- Judge when one lost packet delays a whole page
@terms
- Multiplexing: several independent transfers share one connection
- Head-of-line blocking: the first element in a queue holds up all behind it, although they could go on
- Stream: an ordered sequence of bytes inside a connection
- Ossification: a protocol can no longer be changed because devices on the way depend on its present form
@theory
### How browsers got around TCP
A web page consists of dozens of files. With HTTP/1.1 one connection delivers one answer after another. If the first one is slow, all others wait. So browsers opened six connections per server at the same time. Six handshakes, six slow starts, six congestion windows that know nothing of each other: it worked, but it was a detour.

**HTTP/2** (2015) solved this elegantly: one connection, many *streams*. Small pieces of all files travel mixed, each with a number. No file waits for another one any more, at least not in HTTP.
### The blockage moves down
Below HTTP/2 there is TCP, and TCP knows nothing of files. It promises **one** stream of bytes, complete and in order. If a packet is missing, TCP hands over *nothing* that comes after it, even if the following bytes belong to quite different files and arrived long ago.

::seq id=hol | Compare the two variants. The same packet is lost in both. Count how many files are late.

This is **head-of-line blocking** at the transport layer. On a good cable nobody notices it. On a mobile line with loss, a page over HTTP/2 can even be slower than over six old connections: there, one loss holds up only a sixth of the files.
### Why not simply improve TCP?
Two obstacles:

1. **TCP lives in the operating system.** A change reaches all devices only after many years.
2. **Devices on the way have got used to TCP.** Firewalls, NAT devices and accelerators read the TCP header, and some discard what they do not know. This *ossification* was measured in practice: new TCP options were removed or blocked on a noticeable part of all paths.

So whoever wants to build something new needs a shell that every device lets through, and has to hide the content so that nobody can get used to it. The shell was already there: **UDP**.
@example The shop on the train
A shop measures its loading times. In the office HTTP/2 wins clearly. In the train, with two to three percent loss, the product pictures appear all at once after a long pause: first nothing, then everything. Exactly that is the picture of a blocked stream. The pictures had been on the phone for a long time, in TCP’s buffer, waiting for one missing packet of the style sheet. After the change to HTTP/3 the pictures appear one after another. The loss is still the same.
@check
? Over one HTTP/2 connection, files A, B and C arrive. A packet with data of A is lost. What happens to B and C?
+ They wait as well, since TCP hands over its bytes only in order
- They are passed on at once, as HTTP/2 knows streams :: HTTP/2 does, but TCP below it does not.
- They are sent again together with A :: TCP repeats only what was really lost.
- They are discarded by the browser
= The order applies to the whole connection, not per file.
? Why did browsers open several connections per server at the time of HTTP/1.1?
+ So that one slow answer does not hold up all
- Because a connection may contain only one packet :: A connection can carry any number of packets.
- So that the server cannot recognise the browser
- Because TCP permits only 64 KB per connection :: 64 KB is a window without scaling, not a limit for the connection.
= A workaround with a price: every connection begins with handshake and slow start.
? What is meant by ossification?
+ Devices on the way block any change of a protocol
- Old connections slow down the longer they stay open :: The age of a connection does not matter.
- Operating systems drop support for old protocols :: The problem is rather that old forms never disappear.
- Servers accept no new versions of a browser
= That is why new transport protocols hide as much as possible behind encryption.
@practice Count the delay | seq id=hol
Step through both variants to the end.
?input TCP variant: how many files does the page receive only after the repetition?
+ 3
= Style sheet, picture and script all wait for the one missing packet.
?input QUIC variant: how many files are late there?
+ 1
= Only the style sheet, whose packet was lost.
? Without any loss: what advantage does QUIC have over TCP in this respect?
+ None: without loss, nothing is blocked
- It always transfers three times as fast as TCP :: Without loss both are limited by the same line.
- It needs no acknowledgements :: QUIC confirms its packets just as TCP does.
- It sends each file twice, to be safe
= Independent streams pay off only when something goes missing. The saved round trip at the start is a different advantage.

== quic-http3 | QUIC and HTTP/3 | 16
@goals
- Describe what QUIC takes over from TCP and TLS
- Compare the number of round trips until the first byte
- Recognise QUIC in the network and judge the consequences for firewalls and troubleshooting
@terms
- QUIC: an encrypted transport protocol with streams, carried in UDP (RFC 9000); the name is not an abbreviation
- HTTP/3: HTTP over QUIC (RFC 9114)
- Connection ID: a number by which the ends recognise a connection even if addresses change
- 0-RTT: application data in the very first datagram on a repeated visit
@theory
### TCP, TLS and streams in one
QUIC does the same job as TCP together with TLS: handshake, acknowledgements, repetition, flow control, congestion control, encryption. But it does it *above* UDP, mostly in the program itself instead of the operating system.

| Task | HTTP/2 | HTTP/3 |
|---|---|---|
| Streams | HTTP/2 | QUIC |
| Encryption | TLS 1.2 or 1.3 | TLS 1.3, built into QUIC |
| Reliability, congestion | TCP | QUIC |
| Ports | TCP | UDP |
| Service | TCP 443 | UDP 443 |

“UDP is unreliable” is still true for UDP. QUIC adds reliability itself. The statement “HTTP/3 loses data because it uses UDP” is therefore wrong.
### One round trip less
::seq id=quic | Count the round trips until the first byte of the page in all three variants.

TCP must first open its connection before TLS can begin: two round trips before the request. QUIC does both in one. With a round trip of 100 ms that saves 100 ms with *every* new connection, no matter how fast the line is.

On a repeated visit the request can already travel in the first datagram (**0-RTT**). Such data could be recorded and sent again by an attacker. So it may contain only requests that change nothing when they are repeated: loading a page, yes; a bank transfer, no.
### A connection that moves house
A TCP connection is its 5-tuple. If a phone changes from Wi-Fi to the mobile network, its address changes, and all TCP connections are dead. QUIC recognises a connection by its **connection ID**. The phone continues from its new address, and the server checks by a small question whether the client really can be reached there. The download continues.
### How does the browser know that HTTP/3 is available?
It cannot see it from the address. There are two ways:

1. The server mentions it in an answer over TCP, by the header `Alt-Svc: h3=":443"`. Next time the browser tries QUIC.
2. DNS says so in advance, in a record of type HTTPS (RFC 9460).

If UDP 443 is blocked, the browser falls back to TCP. This usually works without anyone noticing.
### What changes for you
- **Firewall:** If you block UDP 443, nothing breaks, but you lose the advantages. Whoever permits it should know that filters that look only into TCP see nothing of it.
- **Capture:** In Wireshark the filter is `quic`. Almost everything is encrypted, including acknowledgements and most of the header. You see addresses, ports, sizes, times and the handshake, but no window and no retransmissions.
- **Troubleshooting:** “Website A works, B hangs” may be due to different transports. A simple test: `curl --http3 https://…` against `curl --http2 https://…`, if your curl supports it. Or switch off QUIC in the browser for a moment.
- **NAT:** UDP entries are often deleted after a few minutes or less. QUIC copes, as the connection ID survives a new port.
@example “Only the video site is slow”
In a hotel everything works except one large video platform: it loads, stutters and loads. The technician compares. With QUIC switched off in the browser, the video runs perfectly. The cause is in the hotel’s router: a rule “limit UDP to 2 Mbit/s per guest”, written years ago against file sharing. At that time hardly anything important travelled by UDP. Today a large part of the web does. The rule was adapted, and the technician noted: *always test TCP and UDP separately*.
@check
? HTTP/3 uses UDP. What about lost data?
+ QUIC notices and repeats it
- It remains lost, as with every UDP service :: UDP does nothing about it, but QUIC does.
- The router repeats it :: Routers keep no copies of packets.
- The user has to load the page again
= Reliability has moved from the operating system into QUIC.
?input Round trip 80 ms, server time neglected. How many milliseconds pass from the first packet until the first byte of the page with TCP and TLS 1.3?
~ ms
+ 240
= TCP, TLS, request: three round trips of 80 ms.
?input The same with QUIC on a first visit?
~ ms
+ 160
= Handshake with encryption, then the request: two round trips.
? A phone leaves the Wi-Fi during a download and continues in the mobile network. Why does QUIC keep the connection?
+ It is recognised by its connection ID and not by addresses and ports
- The phone keeps its Wi-Fi address :: In the other network it receives another one.
- UDP has no addresses that could change :: The addresses are in the IP header and do change.
- The mobile network forwards all of it to the Wi-Fi
= A TCP connection would be lost, since the 5-tuple changes.
? A company blocks UDP 443 at the firewall. What do users notice?
+ Usually nothing; the browser uses TCP instead
- Hardly any website works any more :: Practically every website also offers TCP 443.
- DNS fails :: DNS uses port 53.
- All pages are transmitted without encryption from now on
= HTTP/2 over TLS and TCP remains available.
@practice Count round trips | seq id=quic pass=0.75
Step through the three variants and watch “Round trips so far”.
?input TCP with TLS 1.3: how many round trips until the page arrives?
+ 3
= One for TCP, one for TLS, one for request and answer.
?input QUIC, first visit?
+ 2
= Transport and encryption share one round trip.
?input QUIC, repeated visit with 0-RTT?
+ 1
= The request already travels in the first datagram.
? Which request should never be sent as 0-RTT data?
+ “Transfer 100 euros”
- “Show me the start page” :: A copy of it would do no harm.
- “Load the logo” :: A copy only loads the same picture again.
- “Load the style sheet”
= A recorded first datagram could be sent a second time. So only requests without consequences belong in it.

== challenge | Challenge: TCP or QUIC? | 10
@text
You advise the operator of a ticket shop. Customers come from phones on trains, from offices with strict firewalls and from home. The operator wants to switch on HTTP/3 and has collected statements about it. Check them.
@tool seq id=quic
@quiz
?sort Correct or incorrect?
+ Correct: HTTP/3 needs UDP 443 to be permitted; QUIC always encrypts; With QUIC a loss delays only the streams affected
+ Incorrect: HTTP/3 is unreliable because of UDP; Without HTTP/3 browsers cannot open the page; QUIC makes the line itself faster
= QUIC saves waiting time. It does not create bandwidth.
? Which customers benefit most?
+ Those on trains: long round trips, loss, new networks
- Those in the office with a strict firewall :: There UDP 443 is probably blocked.
- Those who open pages that are already in their own cache :: Then hardly anything travels over the network.
- All of them exactly the same
= Saved round trips, independent streams and the connection ID all help there.
? What has to remain available for the offices with a strict firewall?
+ HTTP/2 or HTTP/1.1 over TCP 443
- HTTP over port 80 without encryption :: No site should go back to unencrypted pages.
- QUIC over UDP port 80 :: A strict firewall hardly permits any UDP.
- FTP over TCP port 21
= HTTP/3 is an addition and not a replacement.
? After the change, the monitoring that counts TCP retransmissions reports “all perfect”. What do you think of this?
+ It no longer sees the traffic over QUIC; ask the server or the browser
- Excellent, loss has been eliminated :: The line has not changed.
- The monitoring is broken and has to be replaced :: It counts correctly, but only TCP.
- TCP now repeats faster than it can count
= An instrument measures only what it can see. Encrypted transport moves the measuring to the ends.
? The purchase button sends an order. May this request be sent as 0-RTT?
+ No: a copy could trigger a second order
- Yes, since everything is encrypted :: Encryption does not prevent a copy from being sent again.
- Yes, if the server confirms the order afterwards :: The copy would be confirmed as well.
- No: 0-RTT works only over IPv6
= The server should accept only harmless requests in 0-RTT and answer others after the full handshake.

%% app-services | Application Services: DNS and DHCP at Work | Two services on which everything else depends.
== dns-at-work | How a name becomes an address | 13
@goals
- Describe the resolution of a name through the hierarchy
- Explain caching and TTL using examples
- Interpret NXDOMAIN, timeout and wrong answers
@terms
- Resolver (recursive): the server that does the whole search for the client
- Authoritative server: the server that holds the original data of a zone
- Record types: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail)
- DNS TTL: number of seconds an answer may be cached, not to be confused with the IP TTL
@theory
### One question, many helpers
::seq id=dns | First with an empty cache, then with a filled one. Compare the number of messages.

The client asks its **resolver** only once. The resolver asks from top to bottom: root → `.com` → `example.com`. Each level only knows who is responsible for the next one. No server knows everything, and that is exactly why the system covers the whole world.

In reality most levels are already in the cache. The roots are asked surprisingly rarely.
### Remembering for a limited time
Every answer has a **TTL** in seconds. During this time resolvers and clients may reuse it. Long TTL: fast, little load, but changes spread slowly. Short TTL: the reverse.

Planned move? One day *before*, reduce the TTL from 86400 to 300. After the change, wait at most five minutes instead of a day.
### Three failures that look alike
| nslookup says | Meaning | Look at |
|---|---|---|
| Timed out | Resolver unreachable | IP connectivity, DNS server address |
| Non-existent domain | Resolver works, name does not exist | Spelling, missing record |
| Wrong address | Outdated or faulty record | Zone, cache |

Clearing the local cache: `ipconfig /flushdns` on Windows. And do not forget: some browsers use their own encrypted DNS (DoH) and bypass the system’s settings.
@example Before and after the move
A company moves its site at 20:00. At 20:05 the administrator tests: new site, perfect. At 20:30 customers complain about the old one. Nobody made a mistake: the TTL was 86400 seconds, and the customers’ resolvers stored the old answer at noon. The old server should stay in operation for another day.
@check
? A resolver has no cache. Whom does it ask first for www.example.org?
+ A root server
- The authoritative server of example.org :: It does not know this one yet.
- The .org server :: It learns this one’s address from the root.
- The client
= The search begins at the top of the hierarchy.
? `nslookup intra.firm.test` returns “Non-existent domain”. What is certain?
+ The DNS server is reachable and has answered
- The network cable of the PC is unplugged
- The DNS server is not reachable :: Then it would be a timeout.
- The web server exists, but is switched off at the moment :: DNS says nothing about whether a server is running.
= A negative answer is an answer too.
? You want to change an address in two days with as little delay as possible. What do you do today?
+ Reduce the TTL of the record
- Increase the TTL :: Then old answers would stay in the caches even longer.
- Delete the record
- Restart the resolver of all customers :: You have no access to them.
= Old answers with a long TTL must expire before the change.
@lab dns-failure

== dhcp-at-work | How a host gets its configuration | 12
@goals
- Describe the four DORA messages with addresses and ports
- Explain lease time, renewal and reservation
- Narrow down DHCP faults systematically
@terms
- DORA: Discover, Offer, Request, Acknowledge
- Lease: temporary assignment of an address
- Scope (pool): the range from which addresses are assigned
- Reservation: fixed assignment of an address to a MAC address
- Relay agent: forwards DHCP requests from other subnets to the server
@theory
### Asking without having an address
::seq id=dhcp | Step through the normal case, then “Down” and “Out of addresses”.

A new host knows neither its own address nor the server’s. Therefore: source 0.0.0.0, destination 255.255.255.255, UDP from port 68 to 67. The Request is a broadcast as well, so that *other* servers learn that their offer has not been chosen.
### More than an address
Along with the address, options are delivered: subnet mask (1), router (3), DNS servers (6), domain name (15), lease time (51) and many more. If the address is right but the router option is wrong, clients have local access only. The fault then affects *all* DHCP clients, but nobody with a fixed address: a helpful pattern.
### The lease
At **50 %** of the lease time the client asks its server directly for an extension, at **87.5 %** it asks all servers by broadcast. If nobody answers, it must give up the address at the end.

- Office with fixed desks: days.
- Café Wi-Fi: one hour, otherwise the pool is exhausted by guests who left long ago.
### Across subnets
Broadcasts end at the router. So that one server can serve many subnets, the router of each subnet has a **relay agent** configured (`ip helper-address` on Cisco). It passes the request on as unicast and notes from which subnet it came.
### Searching for faults
1. Does the client have 169.254.x.x? Then there was no answer.
2. Do others in the same VLAN get addresses? No → server, relay, VLAN. Yes → this client’s port.
3. Is the pool exhausted?
4. Is the answer coming from the right server? Compare “DHCP Server” in `ipconfig /all`.
@example The training room at 9:15
In a training room with 30 seats, the last six participants get no address. The pool contains 50 addresses with a lease of eight days. Last week there were other participants with their own laptops, whose leases are still running. Shorter lease times (four hours) solve it permanently, without a single additional address.
@check
?order Order the DHCP messages.
+ Discover
+ Offer
+ Request
+ Acknowledge
= Remember: DORA.
? All DHCP clients of a VLAN reach local devices but nothing beyond. Hosts with fixed addresses reach everything. What do you check?
+ The router option in the DHCP pool
- The router’s Internet connection :: Hosts with fixed addresses do get out.
- The cables and switch ports of all clients :: Local devices can be reached, so the cables work.
- The DNS zone of the company
= The difference between the two groups is the source of their configuration.
? A DHCP server is in subnet A, clients in subnet B do not get an address. What is missing?
+ A relay agent on the router of subnet B
- A second network card in every client
- A longer lease in the pool of subnet A :: The clients do not even get through with their first question.
- A DNS record for the DHCP server :: The client has no address yet and cannot ask DNS.
= Without a relay, the broadcast ends at the router.
@practice Analyse a lease | capture id=lease
Open the four packets and look at the DHCP layer.
?input Which source IP address does the Discover have?
+ 0.0.0.0
= The client has no address yet.
?input Which address is offered to the client?
+ 192.168.1.10
= “Your IP” in the Offer.
? To which UDP port does the client send?
+ 67
- 68 :: The client listens on this one.
- 53 :: This is DNS.
- 80
= Client 68 → server 67.
? Why is the Request also sent as a broadcast?
+ So that other servers withdraw their offers
- Because the chosen server has no address yet :: The server has one. It is the client that has none.
- Because UDP does not permit unicast messages at all :: It does. DNS uses it with every query.
- So that all clients of the subnet get the same settings
= Rejected servers can release their reserved address.

== challenge | Challenge: everyone has 169.254 | 18
@lab dhcp-failure

%% packet-reading | Reading Packets | From raw bytes to a story: the skill behind every serious diagnosis.
== decode-bytes | A packet by hand | 16
@goals
- Find the headers in a sequence of raw bytes
- Read addresses, protocol, ports and flags without a program
- Explain which value tells you where the next header begins
@terms
- Hex dump: display of bytes as pairs of hexadecimal digits with their position
- Offset: distance from the beginning, counted from 0
- Network byte order: the most significant byte comes first (big endian)
- Encapsulation: every header says what comes behind it
@theory
### Why do by hand what Wireshark can do?
Whoever has taken a packet apart *once* by hand understands for ever what programs like Wireshark do, and recognises when they are wrong. You also learn that there is no magic in a network: a packet is nothing but a row of numbers with a fixed meaning by position. Firewalls, routers and attack detection work exactly like this.
### Reading a hex dump
```
0000  02 00 5e 00 00 01 02 00  5e 00 00 0a 08 00 45 00
0010  00 3c 10 00 40 00 40 06  3e bd c0 a8 01 0a c6 33
0020  64 19 c9 3a 01 bb 2f 3a  1c 00 00 00 00 00 a0 02
```

On the left is the **offset** in hexadecimal: the second line begins at byte 16 (0x10). Each pair of digits is one byte. Numbers of several bytes are written with the larger part first: `01 bb` = 1 × 256 + 187 = **443**.

Two conversions are enough for the beginning: `c0 a8` is 192.168, and `0a` is 10.
### The chain: every header points to the next
You only need to know where the first header begins. Everything else follows:

1. **Ethernet** is always 14 bytes long. Its last two bytes (offset 12) say what follows: `08 00` = IPv4, `08 06` = ARP, `86 dd` = IPv6.
2. **IPv4** begins at offset 14. The first byte `45`: version 4, length 5 × 4 = 20 bytes. The tenth byte of the IP header (offset 23) is the protocol: `06` = TCP, `11` = UDP, `01` = ICMP.
3. The **next header** begins at 14 + 20 = 34 (0x22). In TCP and UDP, the first four bytes are the two ports.
4. In **TCP** the 14th byte holds the flags: here `02` = SYN.

::bytes id=syn | The packet from above. Click on any byte and read its meaning. Follow the four steps of the chain.

With this you can already read the packet above: from 192.168.1.10 to 198.51.100.25, TCP, from port 51514 to port 443, SYN. *A client opens a secure web connection.*
### The flags as a number
The flag byte is a sum: FIN = 1, SYN = 2, RST = 4, PSH = 8, ACK = 16. Therefore:

| Byte | Calculation | Meaning |
|---|---|---|
| `02` | 2 | SYN |
| `12` | 16 + 2 | SYN, ACK |
| `10` | 16 | ACK |
| `18` | 16 + 8 | PSH, ACK |
| `11` | 16 + 1 | FIN, ACK |
| `14` | 16 + 4 | RST, ACK |

Remember that the byte is hexadecimal: `12` is 18 in decimal, which is 16 + 2.
### When the chain breaks
If the IP header contains options, its first byte is not `45` but for example `46` (24 bytes), and everything behind it moves by 4. With a VLAN tag (`81 00` at offset 12) everything moves by 4 as well. Whoever counts by fixed positions reads nonsense there. Whoever follows the chain does not.
@example The filter that saw nothing
A security team writes a small filter: “alarm if bytes 36 and 37 are `00 17`”, that is, port 23, Telnet. In the test it works, in operation it never reports anything. The reason: in the server room the traffic is recorded on a trunk. Each frame has a VLAN tag of 4 bytes, so the destination port is at 40 and 41. For months the filter compared half an IP address with 23. Since then the rule in the team has been: never count from the start, always follow the headers.
@check
?input At offset 12 there are the bytes `08 06`. Which protocol follows after Ethernet?
~ name of the protocol
+ ARP
= 0x0806 is the EtherType of ARP; 0x0800 would be IPv4.
?input The bytes of a destination port are `00 35`. Which port is this in decimal?
+ 53
= 0x35 = 3 × 16 + 5 = 53: DNS.
? An IP header starts with `46`. Where does the TCP header begin in an ordinary Ethernet frame (offset in decimal)?
+ At 38
- At 34 :: This is right only for an IP header of 20 bytes.
- At 46
- At 24 :: This is the length of the IP header. The 14 bytes of Ethernet are missing.
= 14 bytes of Ethernet + 6 × 4 bytes of IP = 38.
? The flag byte is `14`. What does the segment say?
+ RST, ACK: refused or broken off
- SYN, ACK: the second step of the handshake :: This would be `12`.
- PSH, ACK: data for the program :: This would be `18`.
- FIN, ACK: an orderly end :: This would be `11`.
= 0x14 = 16 + 4.
@practice Two unknown packets | bytes id=reset names=off pass=0.75
First choose **Packet D**, later **Packet B**. The meanings are switched off; switch them on only to check yourself.
?input Packet D: the flag byte is at offset 47 (0x2f). Which value does it have (two digits)?
+ 14
+ 0x14
= `14` = 16 + 4: RST and ACK.
?input Packet D: which port refuses the connection? It is the source port at offset 34.
+ 8443
= `20 fb` = 32 × 256 + 251 = 8443.
? Packet B: byte 23 is `11`. What is carried in the IP packet?
+ UDP
- TCP :: This would be `06`.
- ICMP :: This would be `01`.
- ARP
= 0x11 = 17, the protocol number of UDP.
?input Packet B: what is the TTL (byte 22) in decimal?
+ 128
= `80` = 128: the sender is probably a Windows system in the same network.

== follow-conversation | From packets to a story | 15
@goals
- Put a capture in order by conversations
- Answer five questions about every TCP connection
- Formulate a finding that separates observation from assumption
@terms
- Conversation: all packets between the same two addresses and ports
- Delta time: the time since the previous packet
- Response time: the time between the end of the request and the start of the answer
- Vantage point: the place where the capture was made
@theory
### Ten thousand packets are not a story
A capture of a minute quickly contains ten thousand packets. Beginners scroll. Professionals reduce: first to one **conversation**, then to its turning points. In Wireshark: *Statistics › Conversations*, or right-click › *Conversation Filter*, or `tcp.stream == 3`.
### Five questions for every TCP connection
1. **Did it open?** SYN, SYN-ACK, ACK. If not: RST or silence?
2. **How long is the way?** The time between SYN and SYN-ACK is one round trip, if you record at the client.
3. **Who keeps whom waiting?** Look at the time between the request and the first data of the answer. If it is clearly longer than one round trip, the *server* was thinking.
4. **Does the transfer run cleanly?** Repetitions, duplicate ACKs, window 0?
5. **How did it end?** FIN on both sides, RST, or not at all?

With these five answers you can sort almost every complaint into “network”, “server” or “client”.

::capture id=web | A complete page view. Answer the five questions. The round trip is about 24 ms.
### Network time and server time
The most useful trick in daily work is a subtraction. Example, recorded at the client:

| Event | Time |
|---|---|
| SYN | 0 ms |
| SYN-ACK | 30 ms |
| Request sent | 31 ms |
| ACK for the request | 61 ms |
| First data of the answer | 1261 ms |

Round trip: 30 ms. The request was confirmed after 30 ms, so the network is healthy in both directions. The answer came 1200 ms later. These 1.2 seconds belong to the server. “The network is slow” has been refuted with five lines.
### Where was it recorded?
A capture shows what passed *there*, and nothing else. If a repetition is visible at the client but the original is not, the original was lost **before** the client. If you see both, the copy was lost **behind** you, or the acknowledgement was. So always note the vantage point, and capture on both sides if in doubt. Clocks of two computers are never quite equal; compare sequence numbers and not times.
### Observation is not explanation
Write findings in two parts:

- **Observed:** “Four SYN from 10.1.1.5 to 10.9.9.9:443 within 7 seconds, no answer. Recorded at the client.”
- **Suspected:** “Filter or unreachable host. Next test: capture at the server.”

Whoever writes “the firewall is blocking” as an observation is often wrong, and loses the trust of the colleague who runs the firewall.
@example 47 minutes of meeting, 3 minutes of capture
The web team and the network team have been arguing about a slow order page for days. A trainee records a single page view at the client and filters for one conversation. Handshake 18 ms, request confirmed after 19 ms, then 4.2 seconds of nothing, then the answer at full speed without a single repetition. They show four lines. The network team is relieved, and the web team looks into its database and finds a missing index. What had been missing was not knowledge but a look at the right time difference.
@check
? SYN at 0 ms, SYN-ACK at 40 ms, request at 41 ms, its ACK at 81 ms, first data at 90 ms. Who makes the user wait?
+ The distance: the server needed only about 9 ms
- The server, since its data are the last to arrive at all :: 9 ms after the confirmation is quick.
- The client’s DNS server :: DNS is finished before the first SYN.
- A switch in the client’s network
= One round trip is 40 ms. Nearly all the time consists of round trips.
? At the client you see a segment twice, both copies complete. What follows?
+ The data arrived the first time; the acknowledgement was lost or late
- The first copy was lost before the client :: Then you would see only one.
- The server treats the client as two computers
- The cable is damaged and doubles the signal :: Damaged frames are discarded, never doubled.
= What you can see has passed your vantage point.
?order Put the working steps with an unknown capture in order.
+ Find out where and when it was recorded
+ Reduce it to the conversation concerned
+ Look at the opening and measure the round trip
+ Compare the response time with the round trip
+ Note observation, suspicion and the next test
= From the place to the conversation to the time to the finding.
? Which sentence is an observation?
+ “The server sends window 0 three times within 0.7 seconds.”
- “The server is overloaded, since it sends window 0 so often.” :: This is a conclusion, perhaps a right one.
- “The firewall is probably blocking this connection.” :: “Probably” gives it away: this is a guess.
- “The network is too slow.”
= An observation can be checked by everyone who opens the same file.
@practice Ask a capture five questions | capture id=slow
Somebody complains about slow pages. Use the filter `tcp` and look at the times and at the *Information* column.
?input How many seconds pass between the confirmation of the request (packet 5) and the first data (packet 6), rounded to one decimal place?
~ seconds
+ 2.9
+ 2,9
= 2.9304 − 0.0604 = 2.87 seconds. The network had delivered the request long before.
?input Which packet is the repetition of a lost segment? Give its number.
+ 14
= Three duplicate acknowledgements (packets 9, 11 and 13) triggered a fast retransmit.
? Does this loss explain the three seconds?
+ No: it cost only about 30 ms, one round trip
- Yes, a repetition always takes three seconds :: The fast way takes about one round trip.
- Yes, since packet 14 is the last one
- That cannot be seen in a capture :: It can: compare the times of the packets around it.
= Two findings, of very different weight. Whoever mentions only the loss sends the network team on a search.
? What belongs in the report?
+ “Confirmed after 30 ms, answered 2.9 s later: server.”
- “The network loses packets and has to be repaired first.” :: One loss cost 30 ms. The long wait came from the server.
- “TCP is broken on this server.” :: TCP repaired the loss exactly as intended.
- “The client is too old for this page.”
= With numbers, and with the place where the time was lost.

== challenge | Challenge: packet C | 12
@text
In a log you find a single packet, without any explanation. Choose **Packet C** in the tool; first work without the meanings. All you know: it arrived at the PC 192.168.1.10.
@tool bytes id=error names=off
@quiz
?input Which protocol number is at offset 23, in decimal?
+ 1
= `01` is ICMP.
?input Offsets 34 and 35 contain type and code of the message. What do they say? Write both digits, separated by a slash.
~ type/code
+ 3/3
= Type 3, code 3: destination port unreachable.
? Who sent this message, and what does that prove?
+ The host 198.51.100.99 itself: it is reachable, only the port is closed
- A router on the way: the host behind it is switched off :: Code 3 comes from the target host, and the source address confirms this.
- The own gateway: a route is missing :: This would be code 0 or 1, and another source address.
- The DNS server: the name is unknown
= `c6 33 64 63` = 198.51.100.99. The way there and back works.
? From offset 42 on there is `45` again. What begins there?
+ The IP header of the original packet
- A second, independent packet of the same host :: A frame carries one IP packet.
- The checksum of the Ethernet frame :: It stands at the end of the frame.
- Padding up to the minimum length
= So the sender can assign the error to its own packet.
?input To which UDP port was the original packet addressed? It is at offsets 64 and 65 (0x40 and 0x41).
+ 33434
= `82 9a` = 130 × 256 + 154 = 33434.
? What was the PC probably doing?
+ Running a traceroute that has just reached its target
- Opening a web page on a server that has been switched off :: This would use TCP, and the answer would be a RST.
- Requesting an address by DHCP :: DHCP goes to port 67 by broadcast.
- Sending an e-mail
= Linux traceroute starts at UDP port 33434. “Port unreachable” from the target is the end of the measurement and not a fault.

%% tcpip-troubleshooting | Troubleshooting with TCP/IP | The kind of failure names the layer, and the layer names the next step.
== reading-failures | Refused, reset, silent, unreachable | 15
@goals
- Assign error messages of programs to events in the network
- Conclude from a message which layers are working
- Recognise messages that mislead
@terms
- Connection refused: the program’s translation of a RST to its SYN
- Connection timed out: the program’s translation of silence
- No route to host: the own system or a router could not deliver the packet
- Positive evidence: a fact that proves that something works
@theory
### Programs translate
A program does not see packets. It asks the operating system for a connection and receives a short answer: an error name. Every program phrases it a little differently, but behind it there are only a handful of events.

| Message (curl, Linux, Windows) | What happened on the wire | Proven to work |
|---|---|---|
| “Could not resolve host” | DNS answered no, or did not answer | Nothing about the target |
| “Network is unreachable” | The own computer has no route; **no packet left** | Nothing |
| “No route to host” | No ARP answer, or ICMP host unreachable | At least the own stack |
| “Connection refused” | RST to the SYN | Route there *and back*, host is running |
| “Connection timed out” | No answer at all | Nothing for certain |
| “Connection reset by peer” | RST in an existing connection | The connection *had* worked |
| Certificate error | TLS alert or failed check | IP, TCP, port, service |
| “404” or “500” | Answer by the web server | Everything up to HTTP |

Read the table from bottom to top: the further down a message stands, the more is already working. **An HTTP error is good news for the network team.**
### Every message excludes something
Beginners ask “what is broken?”. Experienced people first ask: “what must be working for me to see *this* message?” With “connection refused” you can strike off cable, switch, ARP, routing in both directions and the server’s operating system. What remains is the service, its port, or a firewall that refuses actively.
### Fast or slow?
Time is the second piece of evidence:

- **Less than a second:** somebody answered, either no or unreachable.
- **About 1, 3, 7 seconds, then an end:** repeated SYNs. Nobody answers.
- **Exactly 30 or 60 seconds, always the same:** a limit in a program, proxy or load balancer, not in the network.
- **First quick, then stuck with larger amounts:** think of the MTU.
### Three messages that mislead
1. **“Refused” by a firewall.** Some firewalls do not discard but refuse, by a RST or ICMP. Then the host may be off in spite of a quick answer. Compare the TTL.
2. **“Timed out” for a missing way back.** The server receives the SYN and answers, but its answer goes astray. At the client it looks exactly like a filter. Only a capture at the server shows the difference.
3. **“Host not found” with a healthy DNS.** A search suffix was added to the name, or a proxy was asked instead.

::terminal net=services dev=PC1 | Produce three different failures: `curl http://10.50.0.2:8080`, `curl http://10.50.0.77`, `curl http://wrong.netlab.test`. Read the message and name the event behind it. (The simulator reports an unanswered ARP request as a timeout.)
@example Three colleagues, one server
“The server is down!” report three people within ten minutes. The help desk asks each for the exact words on the screen. Colleague 1: “could not be resolved”. Colleague 2: “refused”. Colleague 3: “took too long to respond”. It would be easy to open one ticket. The help desk opens three. Colleague 1 had a typing error in the name. Colleague 2 had tried the old port. Colleague 3 was on the guest Wi-Fi, where the firewall discards. The server had been running without interruption for 200 days.
@check
?match Match the message and the event.
+ Connection refused -> RST in answer to the SYN
+ Connection timed out -> No answer at all
+ Connection reset by peer -> RST during the running connection
+ Could not resolve host -> No address for the name
= Four messages, four events, four different next steps.
? The browser shows “503 Service Unavailable”. What is proven?
+ Name, route, TCP and the web server work; the fault lies behind
- The network cable to the server is broken
- The server is switched off :: Then nobody could send this page.
- The DNS server does not know this name :: Then the browser would have no address to ask.
= 503 is a complete answer by HTTP, often from a load balancer without a healthy back end.
? Every query breaks off after exactly 60.0 seconds. Where do you look first?
+ In the time limits of program and proxy
- In the cabling :: Faults in cables do not watch the clock.
- In the MTU of a tunnel on the way :: This would depend on the size of the answer, not on the clock.
- In the MAC table of the switch in front of it
= Round, constant times are made by people.
? `curl` reports “Network is unreachable” in 2 ms. What was sent onto the wire?
+ Nothing: the system has no suitable route
- Three SYNs with growing pauses between them :: This would take seconds, not 2 ms.
- A SYN, which was answered by a RST at once :: Then the message would be “Connection refused”.
- A DNS query to the gateway
= So look at the own address and the own default route.
@practice Cause failures on purpose | terminal net=services dev=PC1 pass=0.75
PC1 obtains its address automatically. SRV (10.50.0.2) offers web, DNS, SSH and DHCP. Try the commands from the lesson.
? What does `curl http://10.50.0.2:8080` report?
+ Connection refused
- Connection timed out :: SRV is running and answers at once.
- Could not resolve host
- 404 Not Found :: This would require a web server on this port.
= SRV is running and reachable, but nobody listens on 8080.
? What does `curl http://wrong.netlab.test` report?
+ Could not resolve host
- Connection refused :: There is no address yet to which a SYN could go.
- Connection timed out :: DNS answers at once that the name does not exist.
- 200 OK
= The DNS server answers that the name does not exist. No web server was ever asked.
? Which of the two results proves that the way to SRV works in both directions?
+ The refused one: the RST came from SRV
- The failed name: it proves that the host is missing :: The packet to SRV was never sent.
- The one that took longer to appear
- None, as only ping can prove a route :: Any answer from the target proves it.
= Of course the DNS answer also came from SRV here. But in other networks the DNS server is often a different machine.

== layer-method | From symptom to layer | 15
@goals
- Apply a fixed order of tests that halves the search area each time
- Choose the next test according to what it can exclude
- Recognise when it is time for a capture
@terms
- Divide and conquer: start in the middle and exclude half with every test
- Comparison: the same test from another place, or with another target
- Blast radius: who is affected, and who is not
- Smallest change: change one thing, test, undo if it was not the cause
@theory
### First ask, then type
Three questions cost one minute and often save an hour:

1. **Who** is affected, and who is not? One person, one floor, everybody?
2. **What** exactly does not work, and what does?
3. **Since when**, and what was changed shortly before?

A fault that affects *one* person is almost never in the core of the network. A fault that affects *everyone* is almost never in one PC.
### Start in the middle
You need not begin at the cable. Begin with one test in the middle of the stack:

`ping <target address>`

- **Answer:** layers 1 to 3 are fine, in both directions. Continue upwards: port, TLS, application.
- **No answer:** continue downwards: gateway, ARP, address, link. But beware: many hosts do not answer ping on purpose. If in doubt, test a port that should be open.

With every test you exclude about half. Five well-chosen tests are enough for most faults.
### Which command for which question?
| Question | Windows | Linux |
|---|---|---|
| Is the address plausible? | `ipconfig /all` | `ip addr` |
| Which route is used? | `Find-NetRoute -RemoteIPAddress 10.9.9.9` | `ip route get 10.9.9.9` |
| Does the neighbour answer? | `arp -a` | `ip neigh` |
| Does the name become an address? | `Resolve-DnsName name` | `dig name` |
| Is the port open? | `Test-NetConnection host -Port 443` | `nc -vz host 443` |
| What do the connections look like? | `Get-NetTCPConnection` | `ss -tan` |
| What is really travelling? | Wireshark | `tcpdump -ni eth0 host 10.9.9.9` |

`Find-NetRoute` and `ip route get` deserve more fame: they say which way the system *would* take, without sending a single packet.
### A test is worth what it excludes
“Restart the router” excludes nothing, for if it works afterwards, you still do not know why. Before every test, ask yourself: *What will I do if the answer is yes? What if it is no?* If you would do the same in both cases, skip the test.

The strongest test is often a **comparison**: the same command from a neighbouring PC. If it works there, the route, the firewall and the server are excluded at once, and the difference between the two PCs is your search area.
### When is a capture worth it?
- Messages contradict each other.
- Everything “should” work, and it does not.
- Two teams blame each other.

Then capture at **both** ends at the same time and look for the packet that leaves here and does not arrive there. The fault is in between. It is the most expensive test, but it ends discussions.
@example The report with the three columns
A team introduced a simple rule for all tickets: three columns, *tested, result, excluded*. Example: “ping 10.9.9.9 from PC7: answer, so routing and server are running. Port 443 from PC7: timeout. Port 443 from PC8: open. Excluded: server, service, route. Remaining: PC7 itself or a rule for PC7.” The colleague on the next shift continued at exactly this point and found a local firewall rule after two minutes. Before that, every shift had started again with “have you restarted it?”.
@check
? `ping 10.9.9.9` answers, `Test-NetConnection 10.9.9.9 -Port 443` fails. Where do you continue?
+ Above layer 3: service, port, firewall
- At the cable and the switch port :: The ping has already shown that they work.
- At the default gateway :: The ping went through it and back.
- At the ARP cache of the PC, which may be outdated
= The ping has excluded the lower half.
? The web page does not open on PC7, but on the neighbouring PC8 it does. Both are in the same VLAN. What is excluded?
+ The server, the route and the web service in general
- The configuration of PC7 :: This is exactly what remains.
- A firewall rule that concerns only PC7 :: This is one of the differences that remain.
- The proxy setting in PC7’s browser
= The comparison reduces the search area to the difference between the two PCs.
? Which test brings the least insight?
+ Restarting several devices at once
- The same command from another PC :: It shows whether one PC or all are affected.
- Asking for the exact wording of the message
- Testing the port directly :: It separates network faults from faults in the service.
= If it works afterwards, you do not know why, and it may come back tomorrow.
?order “The intranet is not opening.” Put the steps in a sensible order.
+ Ask who is affected and what the message says
+ Resolve the name and note the address
+ Test the address with ping and the port
+ Repeat the test from a neighbouring PC
+ Capture at both ends if the results contradict each other
= From cheap to expensive, and each step narrows the area.
@practice Exclude instead of guessing | terminal net=internet dev=PC1 pass=0.75
This network is healthy. Run the tests and decide what each result excludes.
? `ping 198.51.100.7` answers. What is thereby excluded as the cause of a page that does not open?
+ A missing route in either direction
- A web service that is switched off :: Ping does not ask about services.
- A wrong DNS record for the name of the page :: The ping used the address, so DNS was not asked.
- An expired certificate
= ICMP echo tests layers 1 to 3, there and back.
? You want to test the web service without DNS. Which command does this?
+ `curl http://198.51.100.7`
- `nslookup www.example.test` :: This asks only DNS.
- `curl http://www.example.test` :: This needs DNS for the name.
- `ping www.example.test`
= With the address instead of the name, DNS is left out. If this works and the name does not, the fault is in the name.
?input Which address does `nslookup www.example.test` return?
+ 198.51.100.7
= Same address as in the direct test, so name and service belong together here.

== challenge | Challenge: four tickets, one morning | 28
@lab four-tickets

%% end-to-end | End to End: The Whole Journey | Put everything together and prove it.
== page-load | What happens when you open a web page? | 13
@goals
- Explain the complete process of a page request across all layers
- Assign every step to a protocol and a layer
- Estimate the time until the first byte
@terms
- Time to first byte: time from the request until the first byte of the answer
- Connection reuse: several requests over one existing connection
- Waterfall: a chart of the loading times of all elements of a page
@theory
### The classic interview question
“What happens when I type an address and press Enter?” After this module you can answer it completely:

1. **DHCP** (long ago): the PC has an address, mask, gateway and DNS server.
2. **DNS**: the name becomes an address. For that the PC itself sends UDP, needs a route and **ARP** for the gateway.
3. **Decision**: the server is remote, so the frame goes to the gateway.
4. **TCP**: handshake with port 443.
5. **TLS**: check the certificate, agree on keys.
6. **HTTP**: GET, answer 200 with HTML.
7. **IP** on the way: each router looks up its table, TTL − 1, new frame.
8. The browser reads the HTML and requests images, scripts and styles, usually over the same connection.
9. **FIN** or keep open for the next requests.

::seq id=http | Steps 2 to 6 as a sequence.
### Estimating the time
With RTT 40 ms and a new connection:

| Step | Round trips | Time |
|---|---|---|
| DNS (resolver nearby) | 1 | about 10 ms |
| TCP | 1 | 40 ms |
| TLS 1.3 | 1 | 40 ms |
| HTTP request | 1 | 40 ms + server time |

About 130 ms plus the computing time of the server, before the first byte appears. QUIC combines TCP and TLS and saves one round trip. A second request over the existing connection only needs the last line. That is why connection reuse is so important.
### What can go wrong where
Every step has its own typical error message: “Server not found” (DNS), “connection refused” (TCP), “not secure” (TLS), “502 Bad Gateway” (HTTP). If you know the sequence, you can infer from the message which steps *worked*.
@example Why the second page is faster
A user opens a shop: 900 ms. The next page in the same shop: 200 ms. DNS answer in the cache, TCP and TLS connection already open, logo and styles in the browser cache. To measure “the” speed of a site, you have to say which case you mean. Developers look at the *waterfall* in the browser’s tools: it shows for each element how long DNS, connection, waiting and transfer took.
@check
?order Order the steps for a first visit via https.
+ Resolve the name by DNS
+ TCP handshake
+ TLS handshake
+ HTTP request
+ HTTP response
= Each step needs the result of the previous one.
? The browser reports a certificate error. Which steps have worked?
+ DNS, routing and TCP
- DNS only, as no connection was opened :: The certificate itself came over a TCP connection.
- None of them, as the page stays empty
- HTTP too :: The request is only sent after a successful TLS handshake.
= TLS starts after the TCP connection has been established.
?input RTT 50 ms. How many milliseconds do the TCP and TLS 1.3 handshakes need together before the request can be sent?
~ ms
+ 100
= One round trip each: 2 × 50 ms.
@practice Reconstruct the journey | capture id=web pass=0.75
Use the complete recording of one page view.
?order Order the protocols as they first appear in the capture.
+ ARP
+ DNS
+ TCP (without content)
+ HTTP
= First find the gateway, then the address of the name, then connect, then request.
? Why does the PC send an ARP request for 192.168.1.1 at the beginning?
+ It is also the DNS server it wants to ask
- It is the web server that it wants to reach in the end :: The web server is in another network.
- To obtain an IP address :: That would be DHCP.
- ARP is part of every HTTP request
= In this network the router is DNS server as well. Even a local DNS query needs a frame.
? What takes the longest single stretch of time before the first HTTP request is sent?
+ Waiting for the SYN-ACK of the server
- Waiting for the ARP reply of the gateway :: This stays on the own link and takes under 1 ms.
- Sending the final ACK of the handshake :: Sending takes no time worth mentioning. Waiting does.
- Sending the DNS query
= About 24 ms, compared with 18 ms for the DNS answer and well under 1 ms for ARP.

== verify-everything | Test like a professional | 11
@goals
- Test all layers of the stack with a fixed set of commands
- Evaluate results in the context of the sequence
- Write a comprehensible test report
@terms
- Acceptance test: agreed tests that prove that a system fulfils the requirements
- Negative test: proof that something forbidden does *not* work
- Regression: something that worked before is broken by a change
@theory
### A set of seven commands
| # | Question | Windows | Linux |
|---|---|---|---|
| 1 | Is my configuration right? | `ipconfig /all` | `ip addr`, `ip route` |
| 2 | Is the gateway reachable? | `ping <gateway>` | `ping <gateway>` |
| 3 | Do I know my neighbours? | `arp -a` | `ip neigh` |
| 4 | Which way? | `tracert` | `traceroute` |
| 5 | Name → address? | `nslookup` | `nslookup`, `dig` |
| 6 | Does the service answer? | `curl` | `curl` |
| 7 | Is the service listening (on the server)? | `netstat` | `ss` |

::terminal net=internet dev=PC1 | Run through 1 to 6 for www.example.test. How long does it take you?

After some practice it takes two minutes, and at the end you know at which layer the fault lies.
### Also test what must not work
After each change, test three things:

1. The **new** works.
2. The **old** still works (no regression).
3. What is **forbidden** is still blocked.

The third one is most often forgotten. A firewall that permits everything passes every positive test.
### Writing it down
A good report contains: date, tester, place of the test, command, expected and actual result. “Everything OK” is not a result. “`curl http://10.70.0.10` from KIOSK1: 200 OK (expected: 200)” is one.
@example Accepting a new branch
A technician hands over a branch: “It works, I could surf.” The customer insists on the agreed tests. Test 6, printing from the guest network, *succeeds*, although it should be prohibited. The guest Wi-Fi was in the wrong VLAN. Without a negative test, guests would have had access to the internal network for months.
@check
? After changing a firewall you test only whether the new service is reachable. What is missing?
+ Whether existing services still work and forbidden access stays blocked
- Whether the new service is as fast as the old ones
- Whether the firewall is still switched on :: The new service could not have been allowed otherwise.
- Nothing, since the change had only one goal :: Every rule can also affect others below it.
= New, old, forbidden: all three belong to the test.
?match Match question and command (Windows).
+ Which address does this name have? -> nslookup
+ Which routers are on the way? -> tracert
+ Which MAC address does my gateway have? -> arp -a
+ Who gave me my address? -> ipconfig /all
= Each command answers exactly one question.
? Which entry belongs in a test report?
+ “tracert 10.70.0.10 from KIOSK1: 3 hops, as expected”
- “The network feels faster than before, no complaints so far” :: A feeling cannot be checked or repeated.
- “All good”
- “Everything tested, no problems found” :: What was tested, from where, with which result?
= Reproducible: command, place, result, expectation.

== challenge | Challenge: from bare metal to web page | 35
@lab stack-capstone

%% exam | TCP/IP Model: final assessment
? Which TCP/IP layer corresponds to OSI layers 5, 6 and 7?
+ Application layer
- Transport layer :: It corresponds to OSI layer 4.
- Internet layer :: It corresponds to OSI layer 3.
- Link layer
= TCP/IP combines session, presentation and application.
? PC 192.168.4.10/24, gateway 192.168.4.1, empty ARP cache. It pings 192.168.7.20. What is the first frame it sends?
+ An ARP request for 192.168.4.1 by broadcast
- An ARP request for 192.168.7.20 by broadcast :: The target is in another subnet.
- The ping to the MAC address of 192.168.7.20 :: The PC never learns the MAC address of a remote host.
- A SYN to the gateway
= Remote target, so the gateway’s MAC address is needed first.
?input Host 192.168.50.77/27: what is its network address?
+ 192.168.50.64
= Block size 32: 64 to 95.
?input Host 192.168.50.77/27: what is its broadcast address?
+ 192.168.50.95
= The next network begins at .96.
? A segment has Seq 5001 and 1000 bytes; it is lost. The two following segments arrive. Which acknowledgement does the receiver send after each of them?
+ ACK 5001
- ACK 6001 :: This would confirm the lost segment.
- ACK 8001 :: This would claim that nothing is missing.
- No acknowledgement
= Cumulative: it expects 5001 next. These duplicates trigger fast retransmit.
?match Match the reaction to a SYN with the state of the port.
+ SYN, ACK -> Open
+ RST, ACK -> Closed
+ No answer -> Filtered or unreachable
= The type of answer shows how far the request got.
? An error message “TTL exceeded” comes from alternating routers A and B. What is the cause?
+ A routing loop between A and B
- A closed port on the target host :: This gives “port unreachable” or a RST from the target.
- An expired DHCP lease on one of the PCs
- A wrong DNS record :: The packets would then go to another target, but not in circles.
= Both point to each other until the TTL has been used up.
?input Window 65 535 bytes, RTT 200 ms: what is the maximum throughput in Mbit/s, rounded to one decimal place?
~ Mbit/s, e.g. 1.5
+ 2.6
+ 2,6
= 524 280 bits ÷ 0.2 s = 2.62 Mbit/s.
? `nslookup` returns “timed out”, while pings to remote IP addresses work. What do you check?
+ The configured DNS server: its address, reachability and service
- The spelling of the name :: A wrong name would give a clear answer (NXDOMAIN).
- The default gateway :: Remote addresses are reachable.
- The cable between the PC and its switch :: Then no ping would work.
= No answer means that the DNS server itself is not reachable or not running.
? Which statements about UDP are correct? Choose all that apply.
+ It preserves message boundaries
+ It is suitable for broadcast and multicast
- It repeats lost datagrams
- It adapts its rate to the receiver’s window
= Repetition and flow control are missing in UDP; the application takes care if necessary.
? A server has thousands of connections in state CLOSE-WAIT. Who must act?
+ The developers of this server’s application
- The network provider :: The FINs have arrived. The network has done its work.
- The users, who should close their browsers properly :: The clients have closed their side.
- The DHCP administrator
= The partner has closed, but the own program does not.
?order Order the events when a PC that has just been switched on opens a web page.
+ DHCP provides the configuration
+ ARP finds the MAC address of the gateway
+ DNS resolves the name
+ TCP opens the connection
+ HTTP requests the page
= Configuration, next hop, name, connection, content. (Here the DNS server is reached through the gateway.)
? A SYN contains window scale 7. Later the same side sends the window field 1000. How many bytes may the other side send without confirmation?
+ 128 000
- 1000 :: The factor from the handshake is missing.
- 7000 :: The value is an exponent and not a factor.
- 65 535
= 1000 × 2⁷ = 128 000 bytes.
?input First measured round trip 60 ms: which retransmission timer does the formula SRTT + 4 × RTTVAR give, in milliseconds (without a lower limit)?
~ ms
+ 180
= SRTT = 60, RTTVAR = 30, so 60 + 120 = 180 ms.
? What distinguishes congestion control from flow control?
+ It protects the network, and its window is never transmitted
- It protects the receiver, and its window is in every segment :: This describes flow control.
- It applies only to UDP
- It is calculated by the routers :: The sender estimates it by itself.
= The congestion window exists only in the memory of the sender.
? A page loads over HTTP/3. One packet with data of a picture is lost. What happens?
+ Only the picture is late, all other files go on
- Everything waits until the packet has been repeated :: This would be the case with HTTP/2 over TCP.
- The picture stays incomplete :: QUIC repeats the lost data.
- The connection changes to TCP
= Every file has its own stream with its own order.
?input In an Ethernet frame without a VLAN tag, the IP header starts with `45`. At which offset (decimal) does the TCP header begin?
+ 34
= 14 bytes of Ethernet and 5 × 4 = 20 bytes of IP.
?match Match the error message and the next place to look.
+ Connection refused -> Service and port on the target host
+ Connection timed out -> Filters and routes, in both directions
+ Could not resolve host -> Name and DNS server
+ 500 Internal Server Error -> The application on the server
= The message says how far the request got.
? A database connection hangs every morning at the first query. Nobody works at night. What is the most likely cause?
+ A firewall has deleted the idle connection
- The database closes its port every night :: Then the first query would be refused at once.
- The DNS name expires every night :: An existing connection does not ask DNS.
- The congestion window has grown too large overnight
= Keepalives at intervals shorter than the idle limit solve this.

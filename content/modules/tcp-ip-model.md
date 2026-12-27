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
Many textbooks separate the physical layer from the link layer and arrive at **five**. Both are common. The RFCs consider the lowest layer outside their scope: “IP runs over anything that can carry packets.” In exams, look at which model is being asked about.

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
- Internet layer
- Link layer
- It has its own layer :: OSI has presentation and session for this, TCP/IP does not.
= Everything above TCP and UDP belongs to the application layer.
? Which statement about the origin is right?
+ TCP/IP’s protocols existed first, and the model describes them
- TCP/IP was derived from the OSI model :: The development of TCP/IP began earlier.
- OSI replaced TCP/IP on the Internet
- Both models are identical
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
+ It carries IP like all other links, and the browser only depends on what lies above IP
- Browsers contain drivers for all Wi-Fi standards
- Wi-Fi works at the application layer
- Every router translates the browser
= IP separates applications from link technologies.
? A router in the middle of the Internet fails, traffic is redirected. Why do TCP connections usually survive?
+ The state of the connection is held by the end systems, not by the router
- The router passed its connection list on to others :: An ordinary router has no such list.
- TCP is not affected by routers since it uses MAC addresses
- They do not survive
= State at the ends makes the network robust.
? Which device violates the pure end-to-end principle?
+ A NAT router that keeps a translation table
- A switch that forwards frames
- A router that decrements the TTL
- A cable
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
+ Its layer numbers are the common language for devices, faults and products
- Because the Internet will soon change to OSI
- It is only of historical interest
- Because TCP/IP has no layers
= Vocabulary survives products.
? A developer wants to invent a new protocol directly on top of IP, next to TCP and UDP. What is the biggest practical obstacle?
+ NAT devices and firewalls along the way that only know TCP and UDP
- IP does not permit any other protocols :: The protocol field offers 256 values.
- Ethernet cannot carry unknown protocols
- There are no free port numbers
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
@example The exchanged server
A server’s network card is replaced. IP address the same, everything tested, but *one* router in the network cannot reach it; all others can. In the ARP cache of this router the old MAC address is still listed, for up to four hours. `clear arp-cache` on the router, or a gratuitous ARP from the server, solves it at once.
@check
? PC 10.1.1.5/24 (gateway 10.1.1.1) sends to 10.1.2.9. For which address does it send an ARP request?
+ 10.1.1.1
- 10.1.2.9 :: This host is in another subnet; the request would never get there.
- 10.1.1.255
- 255.255.255.255
= Other subnet, so the frame goes to the gateway.
? How are ARP request and reply sent?
+ Request as broadcast, reply as unicast
- Both as broadcast :: The one replying already knows who asked.
- Request as unicast, reply as broadcast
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
- 203.0.113.1
- None
= Only the gateway on the own link was resolved.
? You ping the unused address 192.168.1.99. What does the cache show afterwards?
+ No entry for 192.168.1.99
- An entry with FF:FF:FF:FF:FF:FF
- An entry with the MAC of the gateway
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
ARP was specified in 1982. It has no authentication: every reply is believed, even if nobody asked. In a network with a handful of known computers that was no problem.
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
+ ARP replies are accepted without any check of origin
- MAC addresses are encrypted
- Because routers forward ARP :: On the contrary: ARP stays on the link.
- Because TLS is switched off
= There is neither a login nor a signature.
? In your ARP cache the gateway and another host have the same MAC address. How do you assess this?
+ Suspicious: possibly someone is redirecting traffic; investigate
- Normal, since all devices share one MAC address
- A sign of a full hard disk
- The gateway has changed its name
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
+ Host .50 has redirected the traffic to itself and passes it on
- The gateway is switched off :: Then surfing would not work.
- H has a full cache
- DNS confuses the addresses
= This is precisely the picture of a man-in-the-middle attack.
? Which of H’s activities would still be protected?
+ Online banking via https with a valid certificate
- Login to a router via Telnet
- Opening an http page
- An unencrypted FTP transfer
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
- Protocol
= Each router subtracts one, at zero the packet is discarded.
? Why must a router recalculate the header checksum?
+ Because it changes the TTL
- Because it changes the destination address
- Because it repacks the content
- To encrypt the packet
= The checksum covers all fields of the header, including the TTL.
? Which statement about the source address is correct?
+ It is not verified by IP and can be forged
- It is signed by the provider
- It is always the MAC address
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
- 57
- 64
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
+ The provider performs address translation; direct access from outside is not possible
- The router received no address :: That would be 169.254.x.x.
- The router is a web server
- The address is a multicast address
= 100.64.0.0/10 is reserved for carrier-grade NAT.
? A server’s log shows accesses from 127.0.0.1. Where do they come from?
+ From the server itself
- From the default gateway
- From an unknown host on the Internet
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
+ A private source address must not come from the Internet
- The TTL is above 128 :: 255 is a common start value, 247 is plausible.
- The version is wrong
- Protocol 1 does not exist :: 1 is ICMP.
= The source is misconfigured or forged. The packet should be discarded at the border.
?input How many bytes of content (without IP header) does the packet have?
~ bytes
+ 40
= 60 − 5 × 4 = 40 bytes.
? What does the packet contain?
+ An ICMP message
- A TCP segment
- A DNS query by UDP
- An ARP request :: ARP is not carried in IP.
= Protocol number 1 stands for ICMP.
? Assume a start TTL of 255. How many routers has the packet passed?
+ 8
- 247
- 7
- 55
= 255 − 247 = 8.
? What is the right general measure?
+ Filter private and own source addresses at the outside interface
- Block all packets with TTL above 200
- Block IPv4
- Assign the server a new MAC address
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
A printer is given the mask 255.255.255.128 instead of 255.255.255.0. Address: .30, gateway: .1. All PCs with addresses up to .127 can print, those above cannot. The staff suspect the PCs. But the printer believes that .200 is in another network and sends its answers to the router. As the router happens not to redirect them, they are lost.
@check
?input Host 10.0.5.130/25: what is its network address?
+ 10.0.5.128
= /25 has block size 128. 130 lies in the block from 128.
? Host A: 192.168.1.100/26. Is 192.168.1.130 local for A?
+ No: A’s network ends at .127
- Yes, since the first three bytes are the same :: This holds only for /24.
- Yes, as both are private
- That cannot be calculated without a gateway
= /26: A is in 64–127, the target in 128–191.
? A host mistakenly has /16 instead of /24. It is to reach a server in the neighbouring /24 network behind the router. What does it do?
+ It sends an ARP request for the server directly, which nobody answers
- It sends the packet to the gateway :: It would do this with the correct mask.
- It discards the packet immediately with “no route”
- It corrects its mask automatically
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

== host-routing | The host’s routing table | 11
@goals
- Read the routing table of a host
- Explain the gateway as the default route
- Interpret the results of ip route and traceroute
@terms
- Default route: the entry for all destinations not listed more precisely
- On-link: directly reachable without a router
- Metric: a value by which equal routes are ranked; the lowest wins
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
@example The colleague with the home network 10.0.0.0/8
A colleague cannot reach the server 10.20.0.5 through the VPN, everyone else can. His home router uses 10.0.0.0/8. For his laptop the server is thus “in the living room”: the entry is on-link, and the laptop sends ARP requests into the home network. Changing the home network to 192.168.50.0/24 solves it.
@check
? A host’s table contains `default via 10.1.1.1` and `10.1.1.0/24 dev eth0`. How does it reach 10.1.1.77?
+ Directly, as the /24 is more precise than the default route
- Via 10.1.1.1, since it comes first :: The order is irrelevant.
- Via both simultaneously
- Not at all
= Longest prefix match applies to hosts too.
? A host has 172.16.5.20/24 and gateway 172.16.6.1. What happens to packets for the Internet?
+ They cannot be sent, as the gateway is not reachable on the own link
- They are sent to 172.16.6.1 by the switch :: The host does not find a MAC address for it.
- They reach the destination more slowly
- The host uses the DNS server instead
= The next hop must be on-link.
? A VPN is set up as a split tunnel. Which way does an ordinary news website take?
+ Directly to the Internet, past the VPN
- Through the company :: That would be a full tunnel.
- It is blocked
- Through the printer
= Only the company networks point into the tunnel.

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
+ Destination unreachable, code 4 (fragmentation needed)
- Echo request :: This is helpful, but not necessary for it.
- Redirect
- Echo reply
= It is the basis of path MTU discovery in IPv4.
? A ping fails with “Destination host unreachable” from 10.7.0.1. This is the router in the target’s network. What is most likely?
+ The target host is off or has a different address
- Your own cable is loose :: Your packet got as far as the target’s router.
- Your gateway is wrong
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
- The address shown is that of the interface the packet came *in* on.
@example “The provider is to blame at hop 5!”
A customer sends a traceroute: hop 5 shows 180 ms, hops 6 to 9 show 22 ms. He demands that router 5 be repaired. But if packets really waited there, *all* following lines would also have at least 180 ms. The router forwards quickly and only answers slowly. The real complaint, slow evenings, has another cause.
@check
? In a traceroute, hop 4 shows asterisks, hops 5 to 8 answer normally. What does that mean?
+ Hop 4 does not answer probes, but forwards packets
- Hop 4 is the cause of the fault :: Then hops 5 to 8 could not answer.
- The target is switched off
- The route ends at hop 4
= Asterisks in the middle are harmless as long as something follows.
? Why does traceroute show the address of a router at all?
+ The router discards a packet with expired TTL and reports this with its own address
- Every router introduces itself to each packet
- traceroute asks the DNS server for the route
- The target sends a list of all routers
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
- The MTU is exceeded
- WEB sends a reset
= Without the TTL they would circulate endlessly.
? Day 4: on which device do you look first?
+ On R3 and the following routers of the way back: is there a route to 192.168.1.0/24?
- On PC1’s cable
- On PC1’s DNS setting
- On WEB’s screen
= The way there is proven. Check the route in the opposite direction, starting at the target.
?input How many hops does a healthy tracert list from PC1 to 198.51.100.7, including the target?
+ 4
= Three routers and the target.

%% tcp-connection | TCP: Opening and Closing | Three packets to start, four to finish.
== three-way-handshake | The three-way handshake | 13
@goals
- Describe SYN, SYN-ACK and ACK with sequence numbers
- Explain why three steps are necessary
- Distinguish open, closed and filtered ports by the reaction
@terms
- SYN: flag for synchronising the sequence numbers
- ISN: initial sequence number, chosen unpredictably
- RST: flag for immediately rejecting or breaking off a connection
- Port states: open (SYN-ACK), closed (RST), filtered (no answer)
@theory
### Three steps
::seq id=handshake | Step through the sequence. Then switch the port to “Closed” and to “Blocked by a firewall”.

1. **SYN**: “I would like to connect. My numbering starts at 1000.”
2. **SYN, ACK**: “Agreed, I next expect 1001. My numbering starts at 5000.”
3. **ACK**: “I next expect 5001.”

Why not two? Both sides must know that their *own* start number has arrived. After step 2 the client knows it. The server only learns it with step 3.

The start numbers are random. If they were predictable, an attacker could inject packets into foreign connections.
### Three answers to a SYN
| Reaction | State | What the user sees |
|---|---|---|
| SYN, ACK | Open | Connection |
| RST, ACK | Closed: host is there, service is not | “Connection refused”, at once |
| Nothing | Filtered or host unreachable | “Timed out”, after a long wait |

The **speed** of the failure is itself a clue: at once = somebody answered; after 20 seconds = nobody did.
### Half open
After step 2 the server keeps memory for the connection. An attacker can send masses of SYN packets with forged sources and never answer: a **SYN flood**. Servers defend themselves with *SYN cookies*: they store nothing, but hide the necessary information in their own sequence number.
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
+ So that outsiders cannot guess them and inject packets
- To save bandwidth
- So that each connection has a different speed
- Because the server assigns them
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
- About 24 ms, the loading time of the page
- 0.1 ms, the delay of the switch
- 18 ms, the DNS query
= The gap between SYN and SYN-ACK is a good approximation of the RTT.

== teardown | Ending connections and states | 11
@goals
- Describe the orderly termination of a connection with FIN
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

**RST**, by contrast, is hanging up without a goodbye: the connection is over immediately, data on the way are lost. It is sent by programs that crash, by hosts that do not know the connection, and by some firewalls.
### Why TIME-WAIT?
Whoever closes first waits one to four minutes afterwards, depending on the system. Two reasons: the last ACK may have been lost and must be repeated. And delayed packets of the old connection must not end up in a new one with the same ports.
### States as a diagnostic tool
| State | Meaning | Many of them suggest |
|---|---|---|
| LISTEN | Service waits | – |
| SYN-SENT | Own request unanswered | Target unreachable or filtered |
| SYN-RECV | Half open | Possible SYN flood |
| ESTABLISHED | Active | Normal |
| TIME-WAIT | Closed by us, waiting | Normal with many short connections |
| CLOSE-WAIT | Partner has closed, we have not | **Fault in the own program** |

The last line is worth remembering: thousands of CLOSE-WAIT entries never come from the network. A program forgets to close its connections.
@example The server that runs full every Friday
A booking server stops accepting connections every Friday afternoon. A restart helps. “The network!” – but `ss` shows 28 000 connections in state CLOSE-WAIT. The application never closes connections to its database when an error occurs. The number grows all week. The developers corrected three lines.
@check
? What does it mean if a side sends FIN?
+ It will not send any more data, but can still receive
- The connection ends immediately in both directions :: This would be RST.
- It requests a repetition
- Its memory is full
= Each direction is closed separately.
? A server has 15 000 connections in CLOSE-WAIT. Where do you look for the cause?
+ In the application on this server, which does not close its connections
- In the switch
- In the client’s firewall
- In the cabling
= The partner has said goodbye; the own application should have responded.
? `ss` shows many own connections in SYN-SENT to 10.9.9.9. What do you conclude?
+ 10.9.9.9 does not answer: unreachable or filtered
- 10.9.9.9 is refusing :: A refusal by RST would end the state at once.
- The connections are working normally
- The own DNS server is broken
= The SYN has left, neither SYN-ACK nor RST came.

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
+ TCP doubles the waiting time after each failure, so as not to burden an overloaded network
- The clock of the PC is wrong
- The server requests longer pauses
- The cable is getting longer
= Exponential backoff is a basic principle of fair networks.
? Whom do you contact about the file share?
+ The team that runs the file server: the service on port 445 is not listening
- The provider
- The DNS team :: The name was resolved correctly to 192.168.1.20.
- The electrician
= The finding “RST from the target host” belongs in the report.

%% tcp-reliability | TCP: Reliable and Fair | Numbers, acknowledgements, windows.
== seq-ack | Sequence numbers and acknowledgements | 13
@goals
- Calculate sequence and acknowledgement numbers
- Explain retransmission by timeout and by duplicate ACKs
- Explain what selective acknowledgement improves
@terms
- Sequence number: number of the first byte in the segment
- Cumulative ACK: “I have everything up to here”, states the next expected byte
- RTO: retransmission timeout, waiting time before a repetition
- Fast retransmit: repetition after three duplicate ACKs, without waiting for the timer
- SACK: selective acknowledgement, additionally names blocks received after a gap
@theory
### Counting bytes, not packets
TCP numbers every single **byte**. The sequence number in the header is that of the first byte in the segment. The receiver replies with the number of the byte it expects *next*.

A segment with Seq = 1001 and 500 bytes covers 1001 to 1500. The acknowledgement is 1501.

::seq id=reliability | Compare “None”, “Segment 2” and “An acknowledgement”.
### Two ways to notice a loss
1. **Timer** (RTO): no acknowledgement within a time derived from the measured RTT. Reliable, but slow.
2. **Three duplicate ACKs**: the receiver repeats “I am still waiting for 1001”. This shows that later segments *are* arriving, so the network works, and only one piece is missing. It is repeated immediately.

If an *acknowledgement* is lost, usually nothing happens at all: the next one confirms everything before it.
### Naming the gaps
With only cumulative ACKs the sender does not know whether segments 3, 4 and 5 have arrived. **SACK** adds: “1001 is missing, but I have 2001 to 5000.” So only the gap has to be filled. SACK is negotiated in the handshake and is standard today.
@example Loss on the building’s radio link
Two buildings are connected by a radio link with 1 % loss. Ping looks good: 99 of 100 answer. But file copies reach only a fraction of the possible rate. Each loss triggers a retransmission and, as you will see in the next lesson, also makes the sender more cautious. In a capture, the filter for retransmissions shows it at once. One percent sounds harmless, but for TCP it is a lot.
@check
?input A segment has Seq = 3001 and contains 1200 bytes. Which ACK number does the receiver send when it has received everything?
+ 4201
= 3001 + 1200 = 4201, the next expected byte.
? The receiver has bytes 1–1000 and 2001–3000. Which cumulative ACK does it send?
+ 1001
- 3001 :: This would claim that 1001–2000 had arrived as well.
- 2001
- 1000 :: The ACK names the next expected byte.
= It can only confirm what it has without a gap.
? What do three duplicate ACKs tell the sender compared with a timeout?
+ Later segments are arriving, so only individual data are missing
- The receiver has been switched off
- The connection has ended
- The receiver’s window is zero
= Therefore it repeats at once and slows down only moderately.
@practice Work with loss | seq id=reliability
Run through all three variants and count along.
?input Variant “Segment 2”: which acknowledgement number does the receiver repeat?
+ 1001
= It is still waiting for the byte at which segment 2 begins.
?input Same variant: which acknowledgement follows after the repetition of segment 2?
+ 5001
= Segments 3 to 5 were already in the buffer. One number confirms everything.
? Variant “An acknowledgement”: why is nothing repeated?
+ The later ACK 2001 confirms the first segment as well
- The sender ignores losses
- The acknowledgement is resent by the router
- The receiver sends the data back
= Cumulative acknowledgements forgive the loss of individual ACKs.

== windows | Windows and congestion control | 13
@goals
- Explain the receive window and its influence on throughput
- Calculate the bandwidth-delay product
- Describe slow start and the reaction to loss
@terms
- Receive window (rwnd): how many bytes the receiver can currently accept
- Congestion window (cwnd): how much the sender considers the network capable of
- Bandwidth-delay product: amount of data that is on the way when the line is full
- Slow start: rapid, exponential growth of the congestion window at the beginning
@theory
### Do not wait for each packet
If a sender waited for an acknowledgement after each segment, it could send only one segment per round trip: 1460 bytes every 100 ms, about 117 kbit/s, no matter how fast the line is. So it may send several at once, as many as the **window** allows.

The best rate for a window size is:

`throughput ≤ window ÷ RTT`

Example: 64 KB window (65 535 bytes), RTT 100 ms → 524 280 bits ÷ 0.1 s ≈ **5.2 Mbit/s**, even on a 1 Gbit/s line.
### How much fits into the line?
To fill a line completely, as much must be on the way as fits into it: **bandwidth × RTT**. For 1 Gbit/s and 100 ms that is 100 Mbit = 12.5 MB. The original window field has only 16 bits (64 KB). The option *window scaling* multiplies it, up to 1 GB. If an old middlebox removes this option, connections over long distances become inexplicably slow.
### Respect for the network
The receiver announces its window, but nobody announces the state of the network. TCP feels its way:

1. **Slow start**: begin with about 10 segments, double per RTT.
2. From a threshold on, increase only **linearly**.
3. **Loss**: halve approximately (with duplicate ACKs) or start again from the beginning (with a timeout).

The result is the well-known sawtooth. The sender always uses the **smaller** of rwnd and cwnd. Thus many connections share a line fairly well without knowing of one another. Modern methods such as CUBIC and BBR refine the principle.
@example Backup to another continent
A company backs up from Zurich to Singapore: 1 Gbit/s line, RTT 170 ms. The backup reaches 3 Mbit/s. The line is almost empty and free of loss. The old backup program uses a fixed window of 64 KB: 524 280 bits ÷ 0.17 s = 3.1 Mbit/s. Exactly what is observed. A new version with a scaled window, or several parallel connections, reaches hundreds of Mbit/s. The bandwidth was never the problem.
@check
?input Window 125 000 bytes, RTT 50 ms. What is the maximum throughput in Mbit/s?
~ Mbit/s
+ 20
= 125 000 × 8 = 1 000 000 bits; ÷ 0.05 s = 20 Mbit/s.
? The receiver reports window 0. What does the sender do?
+ It pauses until the receiver reports free space again
- It terminates the connection
- It sends faster to empty the buffer
- It switches to UDP
= Flow control protects the receiver. Small probes keep asking whether space is available.
? Why does TCP reduce its rate after a loss?
+ It interprets loss as a sign of an overloaded network
- Since the receiver demands it :: The receiver uses its window for this.
- Because the packets have become larger
- To save power
= This restraint has prevented the collapse of the Internet since 1988.

== challenge | Challenge: the slow transfer | 10
@text
A company transfers data from its headquarters to a branch overseas: line **500 Mbit/s**, RTT **80 ms**, no other traffic. Measured: **6.5 Mbit/s**. In the capture you see: window constantly 65 535 bytes, no retransmissions.
@tool transfer size=1000 rate=500 rtt=80
@quiz
? What limits the transfer?
+ The window size in combination with the RTT
- The bandwidth of the line :: Only about 1 % of it is being used.
- Packet loss :: There are no retransmissions.
- The DNS server
= 65 535 × 8 ÷ 0.08 s ≈ 6.55 Mbit/s: exactly the measured value.
?input How many megabytes must be on the way to fill the line (bandwidth × RTT)?
~ MB
+ 5
= 500 Mbit/s × 0.08 s = 40 Mbit = 5 MB.
? The management wants to upgrade to 1 Gbit/s. What do you say?
+ This would change nothing for this transfer as long as the window remains so small
- The rate would double
- The RTT would halve :: The RTT depends on the distance.
- The rate would fall
= Window ÷ RTT does not contain the bandwidth at all.
? Which measures help? Choose all that apply.
+ Enable window scaling at both ends
+ Use several parallel connections
- Shorter names for the files
- Lower the TTL
= A larger window or several windows side by side: both increase the amount on the way.
? After the change the rate is 400 Mbit/s, but drops to half every few seconds and rises again. How do you assess this?
+ Normal behaviour of congestion control with occasional loss
- A defect in the cable, which must be replaced immediately
- A routing loop
- The receiver has too little memory :: Then the window would shrink.
= The sawtooth shows that TCP is exploring the limit of the line.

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
- Destination port
- Length
- Checksum
= UDP has only four fields: two ports, length, checksum.
? A program sends three UDP messages of 100 bytes. What does the receiver get if nothing is lost?
+ Three separate messages of 100 bytes
- One message of 300 bytes :: This may happen with TCP, which delivers a stream.
- 300 individual bytes
- An acknowledgement
= UDP preserves the boundaries of the messages.
? Why are UDP services suited to amplification attacks?
+ Without a handshake, answers go to a forged source address
- UDP is faster than light
- UDP packets have no destination address
- UDP is not blocked by any firewall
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
A web server has only port 443, but 10 000 connections. How does it keep them apart? By the **5-tuple**. As long as one of the five values differs, it is another connection. Two tabs of the same PC differ in the source port, two PCs in the source address.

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
+ By the combination of protocol, source and destination address and both ports
- It opens a new server port for each client :: The server side stays at 443.
- By the MAC address
- By the order of arrival
= The 5-tuple is unique for each connection.
? `ss` shows a database at 127.0.0.1:5432. A colleague cannot reach it over the network. Why?
+ It only accepts connections from the server itself
- Port 5432 is reserved for UDP
- The colleague’s cable is defective
- 5432 is a dynamic port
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
+ Keep it for administrators, but restrict access to the management network
- Leave it open for everyone
- Remove it and administer by Telnet :: That would be a step backwards.
- Move it to UDP
= Necessary services are not switched off but limited to those who need them.
? A colleague only pings the server and says “all ports are fine”. What do you object?
+ Ping says nothing about ports, since ICMP has none
- Ping only tests port 80
- Ping only tests UDP ports
- Nothing, he is right
= Ports are a concept of the transport layer.
? The web server is to be reachable from outside, the database on the same host is not. What is the simplest first measure at the database?
+ Let it listen on 127.0.0.1 only
- Assign it a random port
- Delete its password
- Switch it to broadcast
= What does not listen to the outside cannot be attacked from outside. A firewall rule is a sensible second line.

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
- The network cable is unplugged
- The DNS server is not reachable :: Then it would be a timeout.
- The web server is off
= A negative answer is an answer too.
? You want to change an address in two days with as little delay as possible. What do you do today?
+ Reduce the TTL of the record
- Increase the TTL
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
- The cables of all clients
- The DNS zone
= The difference between the two groups is the source of their configuration.
? A DHCP server is in subnet A, clients in subnet B do not get an address. What is missing?
+ A relay agent on the router of subnet B
- A second MAC address
- A longer lease
- A DNS record for the server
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
- 53
- 80
= Client 68 → server 67.
? Why is the Request also sent as a broadcast?
+ So that other DHCP servers learn that their offer was not accepted
- Because the server has no address
- Because UDP does not permit unicast
- So that all clients get the same address
= Rejected servers can release their reserved address.

== challenge | Challenge: everyone has 169.254 | 18
@lab dhcp-failure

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
- Only DHCP
- None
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
+ It is gateway and DNS server at once, and its MAC address was not yet known
- It is the web server
- To obtain an IP address :: That would be DHCP.
- ARP is part of HTTP
= In this network the router is DNS server as well. Even a local DNS query needs a frame.
? What takes the longest single stretch of time before the first HTTP request is sent?
+ Waiting for the SYN-ACK (one round trip to the server)
- The ARP reply
- The PC’s final ACK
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
+ Whether existing services still work and forbidden access is still blocked
- Nothing, the goal has been achieved
- Whether the firewall is still switched on
- The colour of the cables
= New, old, forbidden: all three belong to the test.
?match Match question and command (Windows).
+ Which address does this name have? -> nslookup
+ Which routers are on the way? -> tracert
+ Which MAC address does my gateway have? -> arp -a
+ Who gave me my address? -> ipconfig /all
= Each command answers exactly one question.
? Which entry belongs in a test report?
+ “tracert 10.70.0.10 from KIOSK1: 3 hops, as expected”
- “Network feels fast”
- “All good”
- “Tested by somebody”
= Reproducible: command, place, result, expectation.

== challenge | Challenge: from bare metal to web page | 35
@lab stack-capstone

%% exam | TCP/IP Model: final assessment
? Which TCP/IP layer corresponds to OSI layers 5, 6 and 7?
+ Application layer
- Transport layer
- Internet layer
- Link layer
= TCP/IP combines session, presentation and application.
? PC 192.168.4.10/24, gateway 192.168.4.1, empty ARP cache. It pings 192.168.7.20. What is the first frame it sends?
+ An ARP request for 192.168.4.1 by broadcast
- An ARP request for 192.168.7.20 by broadcast :: The target is in another subnet.
- The ping to the MAC address of 192.168.7.20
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
- ACK 8001
- No acknowledgement
= Cumulative: it expects 5001 next. These duplicates trigger fast retransmit.
?match Match the reaction to a SYN with the state of the port.
+ SYN, ACK -> Open
+ RST, ACK -> Closed
+ No answer -> Filtered or unreachable
= The type of answer shows how far the request got.
? An error message “TTL exceeded” comes from alternating routers A and B. What is the cause?
+ A routing loop between A and B
- A closed port
- An expired DHCP lease
- A wrong DNS record
= Both point to each other until the TTL has been used up.
?input Window 65 535 bytes, RTT 200 ms: what is the maximum throughput in Mbit/s, rounded to one decimal place?
~ Mbit/s, e.g. 1.5
+ 2.6
+ 2,6
= 524 280 bits ÷ 0.2 s = 2.62 Mbit/s.
? `nslookup` returns “timed out”, while pings to remote IP addresses work. What do you check?
+ Address and reachability of the configured DNS server, and whether the service is running
- The spelling of the name :: A wrong name would give a clear answer (NXDOMAIN).
- The default gateway :: Remote addresses are reachable.
- The TCP window
= No answer means that the DNS server itself is not reachable or not running.
? Which statements about UDP are correct? Choose all that apply.
+ It preserves message boundaries
+ It is suitable for broadcast and multicast
- It repeats lost datagrams
- It adapts its rate to the receiver’s window
= Repetition and flow control are missing in UDP; the application takes care if necessary.
? A server has thousands of connections in state CLOSE-WAIT. Who must act?
+ The developers of the application on this server
- The network provider
- The users of the clients
- The DHCP administrator
= The partner has closed, but the own program does not.
?order Order the events when a PC that has just been switched on opens a web page.
+ DHCP provides the configuration
+ ARP finds the MAC address of the gateway
+ DNS resolves the name
+ TCP opens the connection
+ HTTP requests the page
= Configuration, next hop, name, connection, content. (Here the DNS server is reached through the gateway.)

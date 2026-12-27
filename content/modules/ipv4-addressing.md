%% address-structure | Structure of an IPv4 Address | 32 bits with an inner boundary.
== bits-and-octets | 32 bits, four octets, one boundary | 13
@goals
- Convert complete addresses between binary and decimal
- Separate the network and host portion for any prefix
- Recognise invalid addresses at a glance
@terms
- Octet: a group of eight bits, one of the four decimal numbers
- Prefix length: number of leading bits that identify the network
- Network portion: identical for all hosts of a subnet
- Host portion: distinguishes the hosts within a subnet
@theory
### What a computer sees
`192.168.1.10` is a notation for humans. The computer works with a single 32-bit number:

```
192      .168      .1        .10
11000000 .10101000 .00000001 .00001010
```

Each octet has the place values 128, 64, 32, 16, 8, 4, 2, 1. The largest value is 255. An address such as `10.0.300.1` therefore cannot exist: 300 does not fit in eight bits.
### The boundary
An address has two parts, and the address itself does not reveal where one ends. That is the job of the **prefix length**: `/24` means that the first 24 bits name the network and the other 8 the host.

::subnet cidr=172.20.45.130/20 | Move the slider: the address stays the same, the boundary wanders, and with it network, broadcast and size.

With /8, /16 and /24 the boundary lies between two octets and can be read directly. With /20 it lies *inside* the third octet: 4 bits belong to the network, 4 to the host. That is all that makes subnetting “difficult”.
### Two addresses with a special meaning
- All host bits 0: the **network address**, the name of the subnet
- All host bits 1: the **broadcast address**, everyone in the subnet

Neither can be assigned to a host. With *h* host bits, 2ʰ − 2 usable addresses remain. Whether an address is a network or a host address depends on the prefix: `10.1.4.0` is the network address with /24, but an ordinary host with /16.
@example The printer with .0
A technician finds a printer at 10.8.1.0 and reports it as a mistake, “because .0 is always the network”. The subnet is 10.8.0.0/22. The network address is 10.8.0.0, the broadcast 10.8.3.255; 10.8.1.0 lies in the middle and is perfectly valid. The printer stays. Only some very old software dislikes such addresses.
@check
?input Which decimal value has the octet 10101100?
+ 172
= 128 + 32 + 8 + 4.
? What does /20 say about an address?
+ The first 20 bits name the network
- The network has 20 hosts :: 12 host bits remain, that is 4094 hosts.
- The address has 20 digits
- The host part has 20 bits
= 32 − 20 = 12 bits are left for hosts.
? Which address is invalid?
+ 192.168.256.4
- 10.0.0.0
- 172.16.255.255 :: Valid as an address; whether a host may use it depends on the prefix.
- 1.1.1.1
= An octet reaches at most 255.
@practice Read the boundary | subnet cidr=10.8.1.0/22
Set the address and prefix as given and read off the result.
? Is 10.8.1.0/22 usable for a host?
+ Yes, it lies between the network address 10.8.0.0 and the broadcast 10.8.3.255
- No, .0 is always a network address
- No, it is the broadcast address
- Only with a router
= The host bits are neither all 0 nor all 1.
?input What is the network address of 172.20.45.130/20?
+ 172.20.32.0
= The boundary lies in the third octet; 45 belongs to the block 32–47.

== mask-notations | Prefix, mask and wildcard | 11
@goals
- Move freely between prefix and subnet mask
- Recognise invalid masks
- Know the purpose of a wildcard mask
@terms
- Subnet mask: 32 bits, ones for the network, zeros for the host portion
- CIDR notation: address followed by a slash and prefix length
- Wildcard mask: the inverted mask, used in access lists and OSPF
@theory
### Three spellings, one meaning
| Prefix | Mask | Wildcard | Addresses |
|---|---|---|---|
| /24 | 255.255.255.0 | 0.0.0.255 | 256 |
| /25 | 255.255.255.128 | 0.0.0.127 | 128 |
| /26 | 255.255.255.192 | 0.0.0.63 | 64 |
| /27 | 255.255.255.224 | 0.0.0.31 | 32 |
| /28 | 255.255.255.240 | 0.0.0.15 | 16 |
| /29 | 255.255.255.248 | 0.0.0.7 | 8 |
| /30 | 255.255.255.252 | 0.0.0.3 | 4 |

Windows asks for the mask, Linux and most documentation use the prefix, Cisco access lists want the wildcard. You need all three.
### Only nine values are possible
In a mask, ones always come first, without gaps. An octet of a mask can therefore only be one of these:

`0, 128, 192, 224, 240, 248, 252, 254, 255`

Learn this series. Then you see immediately that `255.255.255.250` cannot be right (250 = 11111010) and that `255.0.255.0` is invalid because of the gap.
### Converting
**Prefix → mask**: divide by 8. /21 = 2 full octets (255.255) and 5 more bits: 128+64+32+16+8 = 248. Result: 255.255.248.0.

**Mask → prefix**: count the ones. 255.255.255.224: 24 + 3 = /27.

**Mask → wildcard**: subtract each octet from 255. 255.255.248.0 → 0.0.7.255.

**Number of addresses**: 2 to the power of (32 − prefix). Per prefix step the number halves.
@example One digit, half the office
A colleague types 255.255.255.128 instead of 255.255.255.0 on a workstation at 10.4.4.200. Printing works (printer .210), the file server (.20) does not. With /25 the PC sees itself in the range 128–255. The server, seen from there, is in another network, and the packet goes to the gateway 10.4.4.1, which for the PC is also not local. One wrong octet of the mask divides the office in half.
@check
?input Which subnet mask belongs to /27?
+ 255.255.255.224
= Three bits in the last octet: 128 + 64 + 32.
?input Which prefix length does 255.255.252.0 have?
+ /22
= 8 + 8 + 6.
? Which mask is invalid?
+ 255.255.253.0
- 255.255.254.0
- 255.128.0.0
- 255.255.255.252
= 253 = 11111101 has a gap in the ones.

== challenge | Challenge: mixed notation | 9
@text
A handover list contains interface addresses in every imaginable notation:

- A: 10.12.80.17, mask 255.255.240.0
- B: 172.16.9.300/24
- C: 192.168.40.64/27
- D: 10.0.5.1, mask 255.255.255.0, wildcard 0.0.0.255
- E: 11000000.10101000.00000001.11111111, /24
@quiz
? Which entry contains an octet that is impossible?
+ B
- A
- C
- D
= 300 exceeds 255.
?input Which prefix length does A have?
+ /20
= 255.255.240.0: 8 + 8 + 4.
? What is wrong with C as an interface address?
+ It is the network address of its subnet
- Nothing :: 64 is a multiple of the block size 32, so all host bits are 0.
- 64 is not allowed in private networks
- /27 is not a valid prefix
= The block runs from .64 to .95; usable are .65 to .94.
? What is E?
+ The broadcast address 192.168.1.255
- The host 192.168.1.254
- An invalid address
- The network address 192.168.1.0
= The last octet consists only of ones.

%% classful-history | From Classes to CIDR | Why A, B and C still appear in exams.
== classes | Classes A to E | 10
@goals
- Determine the historical class of an address from the first octet
- Name the default mask of each class
- Quantify how much space classes wasted
@terms
- Class A: first octet 1–126, default mask /8
- Class B: 128–191, default mask /16
- Class C: 192–223, default mask /24
- Classful: a device deduces the mask from the address
@theory
### The boundary was built in
From 1981 to 1993 there was no prefix length. The first bits of an address told every device where the boundary was:

| Class | First bits | First octet | Mask | Hosts per network |
|---|---|---|---|---|
| A | 0 | 1–126 | /8 | 16,777,214 |
| B | 10 | 128–191 | /16 | 65,534 |
| C | 110 | 192–223 | /24 | 254 |
| D | 1110 | 224–239 | – | multicast |
| E | 1111 | 240–255 | – | reserved |

0 and 127 are missing: 0 means “this network”, 127 is loopback.
### Three sizes for the whole world
An organisation with 1000 computers had two options. Four Class C networks, each with its own entry in every routing table of the Internet. Or one Class B with room for 65,534, of which 98 % remained empty. Most took a Class B. There were only 16,384 of them, and around 1990 it was foreseeable that they would run out within a few years.
### What remains
Classes have had no technical meaning since 1993. They are nevertheless worth knowing:

- Exams and older documentation use them.
- People say “a Class C” when they mean a /24.
- Some software suggests the old default mask when you enter an address: for 10.x.x.x it proposes 255.0.0.0. Those who click “Next” have a mask that is far too large.
- Old routing protocols such as RIPv1 do not transmit a mask.
@example The helpful suggestion
A technician enters 172.16.5.20 on a server. The dialogue fills in 255.255.0.0 by itself. In fact the subnet is a /24. The server now considers all of 172.16.0.0/16 local and sends ARP requests for hosts in other subnets, which never answer. It reaches its own subnet and the Internet, but not the neighbouring departments. The class-based suggestion had been accepted without a look.
@check
? To which historical class does 172.16.5.20 belong?
+ B
- A
- C
- D
= 172 lies between 128 and 191.
?input How many addresses remain unused if 1000 hosts use a Class B with 65,534 usable addresses?
+ 64534
= 65,534 − 1000, about 98 %.
? Why does knowledge of classes still matter?
+ Software and documents still use the old terms and default masks
- Routers on the Internet decide by class :: They have used prefixes since the 1990s.
- DNS requires a class
- Switches learn classes
= They have become language and a source of mistakes, no longer technology.

== cidr | CIDR and prefix allocation | 11
@goals
- Explain what CIDR changed
- Show how prefixes slow the growth of routing tables
- Combine several networks into a larger one
@terms
- CIDR: Classless Inter-Domain Routing, prefixes of any length
- Aggregation: combining several networks into one shorter prefix
- Longest prefix match: the most specific matching route wins
@theory
### Two problems, one solution
In 1993 **CIDR** was introduced. The mask no longer follows from the address, but is always stated with it. This solved two problems:

1. **Waste**: 1000 hosts get a /22 with 1022 usable addresses instead of a /16.
2. **Table growth**: a provider receives one large block and passes parts on to customers. To the outside it announces only the large block.

### Aggregation in an example
A provider owns `203.0.112.0/20`. It gives sixteen customers one /24 each:

```
203.0.112.0/24, 203.0.113.0/24, … 203.0.127.0/24
              ↓ announced as
203.0.112.0/20
```

One line instead of sixteen. The rest of the world only needs to know the way to the provider. Which customer sits where concerns only the provider’s own routers.
### The most specific route wins
Because prefixes may now lie within each other, routers need a rule: among all matching routes, the **longest prefix** wins. If a customer moves with its /24 to another provider, the new provider announces `203.0.115.0/24`. This route is more specific than the old /20 and attracts the traffic, although the old block still covers it.

That also has a price: customers who take their prefix along undo the aggregation. The global table has therefore grown to about one million IPv4 prefixes.

CIDR bought time, but no new addresses. The free pool of the central authority was empty in 2011; the rest of the story is told by NAT and IPv6.
@example From 254 to 1000 places
A university needs addresses for a new building with 900 computers. Under the class system it would have received a Class B or four separate Class C networks with four gateways. With CIDR it receives 198.51.100.0/22: one subnet, one gateway, 1022 hosts, one route.
@check
? What did CIDR change?
+ The network boundary can lie at any bit and is stated explicitly
- Addresses became longer :: They remained at 32 bits; longer ones came with IPv6.
- Private addresses were abolished
- Routers have since ignored the mask
= Prefix lengths replaced the classes.
? Two routes match: 203.0.112.0/20 and 203.0.115.0/24. Which is used for 203.0.115.9?
+ /24, because it is more specific
- /20, because it is larger
- Both alternately
- None, since they overlap
= The longest matching prefix always wins.
?input A provider announces 16 adjacent /24 networks as one. Which prefix length does the summary have?
+ /20
= 16 = 2⁴, so four bits fewer than 24.

== challenge | Challenge: re-planning a classful company | 10
@text
A company has used three networks since 1990, each with its default mask:

- 172.30.0.0 (Class B): 1,800 office computers
- 192.168.5.0 (Class C): 20 servers
- 192.168.6.0 (Class C): 2 routers on one line

Everything is to be moved into 172.30.0.0/16 using CIDR.
@quiz
?input Smallest prefix for 1,800 office computers?
+ /21
= 2¹¹ − 2 = 2046; a /22 with 1022 would be too small.
?input Smallest prefix for 20 servers?
+ /27
= 2⁵ − 2 = 30 usable addresses.
?input Smallest classic prefix for two routers, with network and broadcast address?
+ /30
= 2² − 2 = 2.
?input How many addresses do these three subnets occupy in total?
+ 2084
= 2048 + 32 + 4.
? What does the company gain?
+ More than 95 % of the /16 becomes free for new subnets
- Faster cables
- Public addresses
- Nothing, the waste remains
= 2084 of 65,536 are about 3 %.

%% private-public | Private and Public Space | Ownership, allocation and overlap.
== rfc1918-registries | Private ranges and public allocation | 12
@goals
- Name the private ranges and choose one that will not collide
- Trace who assigned a public prefix
- Distinguish carrier-grade NAT space from private space
@terms
- RFC 1918: the document that defines the private ranges
- RIR: Regional Internet Registry, for example RIPE NCC for Europe and parts of Asia
- LIR: a provider that receives addresses from an RIR and passes them on
- CGNAT: 100.64.0.0/10, for providers between customer and Internet
@theory
### Three ranges for everyone
| Range | Prefix | Addresses |
|---|---|---|
| 10.0.0.0 – 10.255.255.255 | /8 | 16.7 million |
| 172.16.0.0 – 172.31.255.255 | /12 | 1 million |
| 192.168.0.0 – 192.168.255.255 | /16 | 65,536 |

Anyone may use them without asking. That is why they are not unique, and no Internet router forwards them. A frequent mistake: 172.32.x.x is *not* private any more; the range ends at 172.31.
### Choose so that it does not hurt later
Almost every home router uses 192.168.0.0/24 or 192.168.1.0/24. If the company does so too, every employee working from home has an overlap in the VPN: the server 192.168.1.20 is searched for on the kitchen table. Likewise, 10.0.0.0/24 and 10.1.1.0/24 are in use at half of all partners.

Therefore take an inconspicuous slice from the middle, such as 10.83.0.0/16 or 172.23.0.0/16. This costs nothing and avoids much trouble with VPNs and mergers.
### Who gives out public addresses?
IANA → five regional registries → providers → customers. The registries maintain public databases: a **whois** query shows to whom a prefix is assigned and who takes complaints about abuse.

Many providers no longer have enough public addresses for each customer. They place customers behind a shared address and use `100.64.0.0/10` in between. If the WAN port of your router has such an address, you cannot be reached directly from outside.
@example The server in the kitchen
An employee connects from home via VPN. E-mail works, the file server at 192.168.1.20 does not. In their home, 192.168.1.20 is the smart TV. The PC finds the address in its own subnet and never sends the packet into the tunnel. In the short term the home router gets another range; in the long term the company moves to 10.83.0.0/16.
@check
? Which address is private?
+ 172.31.4.4
- 172.32.4.4 :: The range ends at 172.31.255.255.
- 192.169.1.1
- 11.0.0.1
= 172.16.0.0/12 reaches up to 172.31.
? Which range is the best choice for a company with home workers?
+ 10.83.0.0/16
- 192.168.1.0/24
- 192.168.0.0/24
- 203.0.113.0/24
= Rarely used parts avoid overlaps with home routers.
? The WAN port of your router has 100.72.5.9. What follows?
+ Your provider uses carrier-grade NAT; you cannot be reached directly from outside
- You have a fixed public address
- The router is defective
- It is a multicast address
= 100.64.0.0/10 is reserved for this purpose.

== overlap | When two networks are the same | 11
@goals
- Recognise the effects of overlapping networks
- Compare renumbering with address translation
- Plan a merger step by step
@terms
- Overlap: the same prefix exists at two places that are to be connected
- Renumbering: assigning new addresses to one of the networks
- Twice NAT: translating both source and destination address
@theory
### The merger
Company A uses 10.1.0.0/16, company B as well. A router can have only one route to 10.1.0.0/16. No matter how it decides, one side remains unreachable. And a host with 10.1.5.5 looking for 10.1.7.7 does not ask the router at all, if it considers the address local.
### Option 1: renumber
One network gets new addresses. This is the clean solution: afterwards everything is simple, troubleshooting included. The effort is in the details: fixed addresses in printers, machines, firewall rules, licences, scripts. DHCP clients are quickly converted; everything typed by hand is the problem.

A proven procedure:
1. Make an inventory: what uses fixed addresses?
2. Set up new subnets in parallel, on the same VLAN if necessary.
3. Shorten DNS TTL and DHCP lease some days before.
4. Move DHCP clients, then servers in groups.
5. Watch the old addresses: who still uses them?
6. Only then remove them.
### Option 2: translate
A NAT device between the networks shows B’s hosts to A as 10.201.0.0/16, and the other way round. This works within a day and without touching the hosts. But every address now has two names, logs become ambiguous, and applications that carry addresses in their data fail.

Translation is a good **bridge** and a bad permanent state. Define an end date when you introduce it.
@example Two years “temporary”
After a takeover, 14 servers are made reachable via translation “for a few weeks”. Two years later there are 160 translations, two employees who understand them, and one is leaving. The renumbering then takes four weekends. The migration plan from the first week would have needed two.
@check
? Why can a router not simply hold two routes to 10.1.0.0/16 for two different companies?
+ It could not tell which of the two is meant by a packet
- Routers can store only one route in total
- The prefix is too long
- Private addresses must not be routed at all :: Within an organisation they are routed normally.
= The destination address is the only thing it decides by.
? Which advantage does translation have over renumbering?
+ It works quickly and without changes to the hosts
- It makes troubleshooting easier :: The opposite: every address has two forms.
- It needs no documentation
- It yields public addresses
= That is why it is suitable as an intermediate solution.
?order Order the steps of a renumbering.
+ Record all fixed addresses
+ Set up the new subnets in parallel
+ Shorten DHCP leases and DNS TTLs
+ Move clients and servers
+ Check who still uses old addresses
+ Remove the old subnet
= The inventory comes first, the removal last.

== challenge | Challenge: two companies, one address space | 10
@text
North AG and South GmbH merge. Both use 10.1.0.0/16. North has 1,900 devices, 1,800 of them DHCP clients. South has 240 devices, including 90 machines with fixed addresses that the manufacturer must change. In three weeks both must be able to reach North’s ERP server. South’s router has a free interface; 10.60.0.0/16 is unused everywhere.
@quiz
? What do you do for the deadline in three weeks?
+ Translation between both networks for the necessary connections
- Renumber all 2,140 devices within three weeks
- Enter two equal routes and hope
- Change the ERP server to IPv6 only
= Quick and limited, with an end date.
? Which network do you renumber in the long term?
+ South into 10.60.0.0/16, as it has fewer devices
- North, because it is larger
- Both into 10.1.0.0/16
- Neither, translation is enough for ever
= 240 devices are less work than 1,900.
? Which part of the plan needs the longest lead time?
+ The 90 machines with fixed addresses
- The DHCP clients :: They receive new addresses automatically at the next lease.
- The unused interface
- The route to the ERP server
= Third parties and manual work determine the schedule.
? How do you find out whether anyone still uses the old addresses?
+ Evaluate traffic and ARP entries for the old subnet over several weeks
- Switch it off and wait for calls
- Ask the DNS root servers
- Check the cable labels
= Measure before you remove.

%% special-ranges | Special-Use Ranges in Depth | Addresses with a job description.
== loopback-linklocal-multicast | Loopback, link-local and multicast | 11
@goals
- Predict how far packets to special addresses can get
- Distinguish the scopes of multicast addresses
- Use loopback for diagnosis
@terms
- Loopback: 127.0.0.0/8, never leaves the device
- Link-local: 169.254.0.0/16, valid only on one link
- Local network control: 224.0.0.0/24, multicast that no router forwards
- Administratively scoped: 239.0.0.0/8, multicast for private use
@theory
### Loopback
Everything from **127.0.0.0/8** stays in the device, not only 127.0.0.1. A ping to it proves that the IP software works; it says nothing about cable, adapter or gateway. A service that listens only on 127.0.0.1 is invisible from outside. This is a deliberate protection for databases, and a frequent reason for “it works on the server, but not from my PC”.
### Link-local
If a client wants DHCP and receives no answer, it chooses an address from **169.254.0.0/16** at random. Routers do not forward it. Two devices with such addresses can talk to each other on the same link, but nothing else. Seeing 169.254 therefore means: *DHCP failed*, look at the way to the server.

Cloud providers use 169.254.169.254 for a service with which a virtual machine queries information about itself.
### Multicast ranges
| Range | Scope | Examples |
|---|---|---|
| 224.0.0.0/24 | only this link | .1 all hosts, .2 all routers, .5 OSPF, .251 mDNS |
| 224.0.1.0/24 | Internet-wide control | 224.0.1.1 NTP |
| 232.0.0.0/8 | source-specific multicast | IPTV |
| 239.0.0.0/8 | own organisation | your own applications |

For your own streams use 239.x.x.x, like private addresses for multicast. Anyone who uses 224.0.0.x for an application wonders why it does not cross the router: these packets are usually sent with TTL 1, and routers never forward the range.
@example Works on the server
A new web application answers on the server itself with `curl http://127.0.0.1`. From every other computer: “connection refused”. Firewall and routing are examined for an hour. `ss -tln` finally shows `127.0.0.1:80`. The application only listens on the loopback address. After the change to 0.0.0.0 it can be reached.
@check
? A PC has 169.254.17.3. What does that say?
+ It received no answer from a DHCP server
- It has a public address
- It is a router
- Its cable is broken :: Without a link it would usually show no address. The cable is one possible reason among several.
= It assigned itself an address.
? ping 127.0.0.1 succeeds. What is proven?
+ The IP software of this computer works
- The network cable is fine
- The gateway answers
- DNS works
= Loopback never touches the hardware.
? Which multicast range do you choose for your own company-wide stream?
+ 239.0.0.0/8
- 224.0.0.0/24 :: Routers never forward it.
- 240.0.0.0/4
- 127.0.0.0/8
= It is meant for private use within an organisation.

== bogons | Bogons and filtering | 11
@goals
- List address ranges that must never arrive from the Internet
- Build a filter list for an Internet edge
- Explain why outgoing filtering helps others
@terms
- Bogon: an address that must not appear as a source on the Internet
- Martian: a packet with an impossible source or destination address
- Spoofing: sending with a forged source address
- BCP 38: recommendation to let only one’s own source addresses out
@theory
### Impossible senders
Some addresses can never be a genuine source on the Internet:

| Range | Reason |
|---|---|
| 0.0.0.0/8 | “this network” |
| 10/8, 172.16/12, 192.168/16 | private |
| 100.64.0.0/10 | carrier-grade NAT |
| 127.0.0.0/8 | loopback |
| 169.254.0.0/16 | link-local |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | documentation |
| 224.0.0.0/4 | multicast, never a source |
| 240.0.0.0/4 | reserved |

Also in the list: **your own public prefix**. A packet from outside that claims to come from your own network is forged.
### Incoming
At the outer interface discard everything with these sources. There is no legitimate reason for it, and replies could never arrive. The list must be maintained: ranges that were unallocated in the past are now in use. Block only the special-use ranges permanently, and obtain anything beyond that from an updated source.
### Outgoing
Equally important is the other direction: only packets with **your own** source addresses may leave. This is recommended by BCP 38. If a computer in your network is infected and sends with forged addresses, it ends at your router. Attacks that let third parties answer to a victim (reflection) live from networks that do not filter this. Many routers offer an automatic check for it: *unicast reverse path forwarding* asks whether the source address would be reached via the same interface.
@example The odd log
A small provider logs thousands of packets from 192.168.1.x on the outer interface. An attack? A customer’s router was connected without NAT and sends its private addresses out. The filter discards them, and the log names the port. The customer is informed, and the case is closed in ten minutes. Without the filter the packets would have wandered on through the network, and replies would never have come.
@check
? Which source address must be discarded at the Internet interface? Choose all that apply.
+ 10.4.4.4
+ 224.0.0.9
- 8.8.4.4
- 172.40.1.1 :: The private range ends at 172.31.
= Private addresses and multicast can never be a genuine source there.
? Your prefix is 198.18.5.0/24, for this exercise a public one. From outside comes a packet with source 198.18.5.20. Assessment?
+ Forged, discard
- Welcome, it is one of our own
- A normal reply
- A broadcast
= Your own addresses are inside, not outside.
? Whom does filtering of *outgoing* source addresses protect most?
+ Others, since forged packets do not leave your network
- Only your own printers
- Nobody
- The root DNS servers exclusively
= That is why it is an act of good neighbourhood.

== challenge | Challenge: clean the edge log | 9
@text
The edge router of a company with the public prefix 185.10.20.0/24 logs incoming packets on the Internet interface. Classify the sources.
@quiz
?sort Permit or discard?
+ Discard: 192.168.0.14; 127.0.0.1; 185.10.20.7; 100.65.3.3
+ Permit for further checks: 9.9.9.9; 172.33.1.1; 193.0.6.139
= Private, loopback, own prefix and carrier NAT are impossible sources from outside. 172.33 is public.
? 239.4.4.4 appears as a *source*. What does this mean?
+ A martian: multicast can never be a sender
- A normal IPTV stream
- A DHCP server
- A private host
= A group cannot send.
? Which outgoing rule follows from BCP 38?
+ Permit only sources from 185.10.20.0/24, discard everything else
- Permit only destinations in 185.10.20.0/24
- Discard all ICMP
- Permit everything, as it comes from inside
= Nothing with a foreign source address may leave the company.

%% unicast-broadcast | Unicast, Broadcast and Anycast | Who receives a packet.
== broadcast-types | Limited and directed broadcast | 11
@goals
- Distinguish limited and directed broadcast
- Explain why routers block directed broadcasts
- Identify services that break across subnets
@terms
- Limited broadcast: 255.255.255.255, only on one’s own link
- Directed broadcast: the broadcast address of a certain subnet, such as 10.1.2.255
- Wake-on-LAN: starting a computer with a special packet
- IP helper: a router function that forwards selected broadcasts as unicast
@theory
### Two ways to say “everyone”
- **255.255.255.255**: to all on *this* link. It never crosses a router. DHCP clients use it because they do not know their own network yet.
- **10.1.2.255** (with /24): to all in the subnet 10.1.2.0/24. From another subnet the packet travels as an ordinary unicast to the last router. Only that router could turn it into a broadcast.
### Why the last router refuses
In the 1990s this was abused: an attacker sent pings with the *forged source address of the victim* to the broadcast addresses of large networks. Hundreds of hosts replied to the victim. This “smurf attack” ended when routers were forbidden to convert directed broadcasts. It has been the default since 1999. Leave it that way.
### What breaks at subnet borders
Some services rely on everybody hearing them. As soon as client and server are in different subnets, they fail:

| Service | Solution |
|---|---|
| DHCP | relay (IP helper) |
| Wake-on-LAN | sender in the same subnet, or a narrowly permitted exception |
| Finding printers and TVs (mDNS) | gateway for mDNS, or enter them by name |
| Old network neighbourhood (NetBIOS) | DNS |
| Games, machine controllers | same subnet |

Before you divide a network, ask: which of our applications search by broadcast?
@example The vanished printers
A school separates Wi-Fi and wired network into two subnets. The next day no tablet finds a printer any more, although each can be reached by ping. The tablets search using mDNS (224.0.0.251), which ends at the router. The access point controller has a function that passes on mDNS between both VLANs for printers. After it has been switched on, they appear again.
@check
? How far does a packet to 255.255.255.255 get?
+ To the end of its own link
- To the whole Internet
- To the default gateway and then to all subnets :: The gateway receives it but does not forward it.
- Only to the DHCP server
= Routers never forward the limited broadcast.
? What happens by default to a packet for 10.1.2.255/24 from another subnet?
+ It is routed to the last router, which discards it
- The first router blocks it :: This router cannot know that it is a broadcast address there.
- All hosts receive it
- It turns into multicast
= Only the last router knows the mask and refuses the conversion.
? Which services need help when client and server are in different subnets? Choose all that apply.
+ DHCP
+ Finding devices by mDNS
- Opening a web page
- SSH to an IP address
= Both use broadcast or link-local multicast.

== anycast | One address, many places | 10
@goals
- Describe how one address can exist in several places
- Judge for which services anycast is suitable
- Assign the four delivery types to applications
@terms
- Anycast: the same address at several locations; routing leads to the nearest
- Nearest: the best path according to routing, not necessarily geographically
- Stateless service: each request stands alone
@theory
### The same address several times, on purpose
Two devices with one address in the *same* subnet are a fault. In *different* networks it can be intended: several locations announce the same prefix, for example 192.0.2.0/24. Each router chooses the best route from its point of view. Users in Baku reach the server in Istanbul, users in Lisbon the one in Madrid, although all of them enter the same address.

This is **anycast**. There is no special address range and no mark in the packet. To the host it looks like unicast.
### Advantages
- Short paths, thus low latency
- Failure of a location: it stops announcing its route, and traffic moves to the next one
- An attack is distributed over many locations
### Limits
If routing changes in the middle of a conversation, packets suddenly arrive at *another* server, which knows nothing about the connection. For **DNS** (one question, one answer) this is irrelevant. That is why the root servers and public resolvers such as 9.9.9.9 use anycast: 13 addresses, well over a thousand locations. TCP works in practice too, because routes are mostly stable for minutes, but it needs more care.

| Type | Receiver | Example |
|---|---|---|
| Unicast | exactly one | web page |
| Broadcast | all in the subnet | ARP, DHCP |
| Multicast | all subscribers | IPTV, OSPF |
| Anycast | the nearest one | public DNS |
@example The resolver around the corner
A traceroute from Baku to a public DNS resolver ends after 6 hops and 25 ms. A colleague in Tokyo tests the same address: 5 hops, 4 ms. Light would need far longer between the two cities. Both speak with different computers that share one address.
@check
? How does a packet reach the “right” anycast server?
+ Routing leads it to the location with the best path
- The client asks for the location by ARP
- The address contains a country code
- A central server distributes the packets
= Several places announce the same prefix, and each router picks its best route.
? Why is DNS particularly suitable for anycast?
+ One question and one answer; a change of server in between does no harm
- DNS needs broadcast
- DNS uses only IPv6
- Because DNS packets are encrypted
= There is hardly any state that could get lost.
?match Match service and delivery type.
+ DHCP discover -> broadcast
+ OSPF hello -> multicast
+ SSH login -> unicast
+ Public DNS resolver with many sites -> anycast
= Ask who is supposed to receive the packet.

== challenge | Challenge: what will the router do? | 9
@text
A company moves its servers from the common office network into a subnet of their own, 10.40.2.0/24. The office becomes 10.40.1.0/24. The router has default settings.
@quiz
?sort Which services continue to work without further measures?
+ Continues to work: Intranet by name through DNS; SSH to 10.40.2.10
+ Needs measures: DHCP server now in 10.40.2.0/24; Wake-on-LAN of office PCs from a server; Clients search for a licence server by broadcast
= Unicast with a known address passes a router, broadcast does not.
? What does the router do with a packet from a server to 10.40.1.255?
+ It discards it, since directed broadcasts are not converted by default
- It delivers it to all office PCs
- It sends it to the Internet
- It answers itself
= The protection against amplification attacks is active by default.
? Two DNS servers, one in each building, are to answer under the same address 10.40.9.53. How is that called and what is required?
+ Anycast; both sites announce the address through routing
- Broadcast; both must be in one subnet
- An address conflict that can never work
- Multicast; clients must join
= The nearest server answers, and if one fails the other takes over.

%% address-assignment | Static, Dynamic and Reserved | Who gets which address, and how.
== assignment-methods | Choosing an assignment method | 11
@goals
- Assign static, reserved or dynamic addresses to each device class
- Separate ranges cleanly within a subnet
- Define conventions a stranger can follow
@terms
- Static: entered by hand on the device
- Dynamic: assigned by DHCP from a pool for a limited time
- Reservation: DHCP always gives a certain MAC address the same IP address
- Pool: the range from which DHCP distributes
@theory
### Three methods
| Method | For | Why |
|---|---|---|
| **Static** | routers, switches, DHCP and DNS servers | must work even if DHCP is down |
| **Reservation** | printers, cameras, access points, many servers | fixed address, managed centrally |
| **Dynamic** | PCs, phones, guests | no effort, addresses are reused |

The reservation is the most underrated method. The device is set to “automatic”, and its address nevertheless never changes. If the gateway or DNS server changes, you change it in *one* place.
### Never mix the ranges
The most common cause of address conflicts: a static address lies in the DHCP pool. For weeks nothing happens, until DHCP assigns exactly this address to a phone. Divide the subnet before assigning the first address:

```
10.40.1.1  –  .9     routers and gateways
10.40.1.10 –  .49    infrastructure, static
10.40.1.50 –  .99    reservations
10.40.1.100 – .239   DHCP pool
10.40.1.240 – .254   reserve
```
### Conventions
Use the same pattern in **every** subnet: gateway always .1, printers always from .50. Then every colleague recognises the role from the address, even at three in the morning. Which pattern is chosen is secondary; that it is the same everywhere is decisive. Write it down and enter every fixed address in a list with name, purpose, date and person responsible.
@example The coffee machine
Every few weeks the till in the canteen loses its connection for a few hours. The log shows no pattern. At last someone compares: the till has the static address 10.5.0.120, and the pool ranges from .100 to .200. Whenever the server happens to assign .120 to a guest’s phone, the till falls silent. The coffee machine was suspected for three months.
@check
? Which method is best for a network printer?
+ DHCP reservation
- Dynamic address from the pool :: The address could change, and the PCs would no longer find it.
- 169.254.x.x
- A public address
= Fixed address, managed centrally.
? Why should the DHCP server itself have a static address?
+ It must be reachable before anyone can distribute addresses
- Because servers do not support DHCP
- Because static addresses are faster
- So that it receives a public address
= It cannot give an address to itself.
? The DHCP pool is .100–.200. A camera has the static address .150. What is the danger?
+ DHCP may assign .150 to another device
- None, since cameras do not use DHCP
- The camera becomes the gateway
- The pool becomes larger
= Static addresses belong outside the pool.

== conflict-detection | Address conflicts | 11
@goals
- Explain how systems notice duplicate addresses
- Recognise the symptoms of a conflict
- Find the second device
@terms
- ARP probe: an ARP request with sender address 0.0.0.0 for the address one wants to use
- ARP announcement: gratuitous ARP after successful checking
- Decline: message with which a DHCP client rejects an occupied address
@theory
### Asking before using
Before a system uses an address, it asks into the network: “Who has 10.40.1.120?”, using 0.0.0.0 as the sender so that nobody’s cache is falsified. That is an **ARP probe**. If someone replies, the address is taken. If nobody does, the host announces it with a **gratuitous ARP**.

- **Windows** reports a conflict and does not use the address (it often falls back to 169.254.x.x).
- **DHCP clients** reject the offer (*decline*) and ask for another one.
- **Many devices** (printers, cameras, old systems) do not check at all.

The probe only finds devices that are switched on at that moment. If both are started at different times, the conflict remains undetected at first.
### The picture of a conflict
Both devices answer ARP requests. In each neighbour’s cache stands the one that replied last. So the connection *jumps*: sometimes it works, sometimes not; from one PC yes, from the next no. Connections break off when the entry changes. Whoever switches one device off “repairs” the other, which leads to false conclusions.
### Finding the second device
1. Unplug the known device and ping the address. If there is still a reply, there is a second one.
2. Read its MAC address with `arp -a`.
3. Look up the manufacturer (OUI).
4. Find the switch port with `show mac address-table`.

From two different places you may see two different MAC addresses for the same IP address. That is already the proof.
@example Mornings yes, afternoons no
A label printer works in the morning; in the afternoon it does not. From 1 p.m. an employee works whose private tablet has a fixed address, set months ago for a private purpose. It is the address of the printer. The tablet comes, the printer goes. `arp -a` in the morning and afternoon shows two different manufacturers.
@check
? Why does an ARP probe use 0.0.0.0 as the sender address?
+ So that other hosts do not store a wrong mapping if the address is already taken
- Because the host has no MAC address
- To reach the router
- So that the packet leaves the subnet :: ARP never leaves the link.
= The check must not itself cause damage.
? You unplug the server 10.0.0.5, but a ping to it is still answered. Conclusion?
+ Another device uses the same address
- The server has a battery
- The cache answers the ping :: The cache only holds MAC addresses; an echo reply comes from a real device.
- The router is broken
= Somebody replies, and it is not the server.
?order How do you find the second device?
+ Disconnect the known device
+ Ping the address
+ Read the MAC address from the ARP cache
+ Look up the manufacturer
+ Find the switch port through the MAC table
= From the IP address to the MAC address, from the MAC address to the port.

== challenge | Challenge: static addresses in the pool | 16
@lab pool-overlap

%% address-planning | Address Planning | Plans that survive growth.
== hierarchical-plan | Hierarchical plans | 12
@goals
- Design a plan by site and function
- Show why hierarchy keeps routing tables small
- Choose reserves consciously
@terms
- Hierarchy: address blocks are divided by site, then by function
- Summarisable: all subnets of a site fit in one prefix
- Growth reserve: space deliberately left free
@theory
### An address that explains itself
Good plans divide from the large to the small: organisation → site → function → device. An example with 10.80.0.0/13:

```
10.8S.F.H     S = site, F = function, H = host

10.81.0.0/16  Baku       10.82.0.0/16  Ganja
10.81.10.0/24 office     10.82.10.0/24 office
10.81.20.0/24 phones     10.82.20.0/24 phones
10.81.30.0/24 servers    10.82.30.0/24 servers
10.81.99.0/24 management 10.82.99.0/24 management
```

Whoever reads 10.82.20.57 immediately knows: Ganja, phone. If the third octet corresponds to the VLAN number, that saves a further table.
### One line per site
Because everything from Baku lies in 10.81.0.0/16, the other sites need *one* route to it. New subnets in Baku change nothing for the others. The same applies to firewall rules: “phones at all sites” or “everything from Ganja” can be written down compactly.

Assigning addresses in the order of requests gives the opposite: 10.0.0.0/24 Baku, 10.0.1.0/24 Ganja, 10.0.2.0/24 Baku again. Every site needs a line for each subnet.
### How much reserve?
Private space costs nothing, renumbering costs weekends. Therefore be generous:

- Every site gets a complete block, even if it is small.
- Leave gaps between functions: 10, 20, 30 instead of 1, 2, 3.
- Do not fill a subnet beyond 60–70 %.
- But no single huge subnet: above a few hundred hosts, divide.

With public addresses the opposite applies: there you must calculate exactly.
@example Ten sites, two hundred routes
A logistics company has grown for eight years and assigned “the next free network” each time. Each router holds 214 routes, and firewall rules contain long lists. With the new plan every site gets a /16. After six months of step-by-step migration there are eleven routes, and the rule “warehouse scanners may reach the database” is one line instead of 38.
@check
? What is the greatest advantage of a hierarchical plan?
+ One route per site is sufficient, no matter how many subnets it has
- Addresses are assigned faster by DHCP
- It needs no router
- It is prescribed by the IEEE
= Blocks that belong together can be summarised.
? Why number functions 10, 20, 30 instead of 1, 2, 3?
+ To keep space for later additions beside each function
- Because 1, 2 and 3 are reserved
- Routers only understand multiples of ten
- To save addresses :: It costs addresses, which is acceptable in private space.
= Growth fits in without breaking the pattern.
? A subnet /24 has 230 occupied addresses. What do you advise?
+ Plan now for a further subnet or a larger one
- Nothing, 24 are still free
- Move everything to 169.254.0.0/16
- Shorten the cables
= Above about 70 % you should act, before the pool is empty.

== ipam | IPAM: the register of addresses | 10
@goals
- Define what a record in an address register must contain
- Explain why a spreadsheet reaches its limits
- Keep the register and reality in agreement
@terms
- IPAM: IP Address Management, software and process for managing addresses
- Source of truth: the one place whose data applies
- Discovery: scanning the network and comparing it with the register
@theory
### The minimum
Without a register everyone pings an address, gets no reply, considers it free and causes the next conflict: the device was merely switched off. A register entry needs at least:

| Level | Fields |
|---|---|
| Subnet | prefix, VLAN, site, purpose, gateway, DHCP range, person responsible |
| Address | IP, name, device type, MAC, status, date, ticket |

Status is more than used/free: *reserved*, *in use*, *to be released*. An address that has become free should rest for some weeks, since forgotten rules may still refer to it.
### Spreadsheet or tool?
For 50 addresses a spreadsheet is fine. Its limits: two people edit at the same time, there is no history, nobody prevents double entries, and it knows nothing of DHCP and DNS. Tools such as NetBox or the IPAM functions of server systems check for overlaps, record who changed what, and offer an **interface for scripts**. Then a script fetches the next free address instead of a person looking for it.
### Reality check
Every register becomes outdated unless it is compared. A monthly scan yields three lists:

- **In the register and in the network**: fine.
- **Only in the network**: unknown device, investigate.
- **Only in the register**: gone or switched off, clarify.

More important than the tool is the rule: **register first, then configure**. An address that is not in the register does not exist.
@example The free address
An administrator needs an address for a new firewall, pings 10.2.0.40, gets no answer and uses it. On the first of the following month the payroll fails: 10.2.0.40 belongs to a print server that is switched on only once a month. In the register it would have been marked “in use, payroll”.
@check
? Why does a missing ping reply not prove that an address is free?
+ The device may be switched off or not answer pings
- Ping only checks MAC addresses
- Because free addresses reply
- Because the router blocks all pings :: Possible, but this is only one of several reasons.
= Only a maintained register gives information.
? A scan finds 10.2.0.77, which is not in the register. What do you do?
+ Investigate which device it is
- Ignore it
- Assign it to another device
- Delete the register
= Unknown devices are either forgotten or unwanted.
? Which rule keeps a register reliable?
+ Entry first, configuration second
- Configuration first, entry when there is time
- Every department has its own list
- Entries are deleted every year
= The register is the source, not the minutes afterwards.

== challenge | Challenge: six sites and room to double | 11
@text
A company with six sites, at most 12 within ten years, plans with 10.96.0.0/12 (10.96.0.0 to 10.111.255.255). Every site needs subnets for office (up to 400 devices), phones (200), servers (30), guests (300) and management (40), with room for the unforeseen.
@quiz
?input How many /16 networks are there in 10.96.0.0/12?
+ 16
= 2⁴: 10.96 to 10.111.
? Which block per site makes sense?
+ One /16 per site: enough for 12 sites and four in reserve
- One /24 per site :: 254 addresses do not even suffice for the office.
- One /12 per site
- One /30 per site
= 16 blocks for 12 sites, each easy to remember.
?input Smallest prefix for the office with 400 devices?
+ /23
= 510 usable addresses.
? The sites are numbered consecutively from 10.96. What does the route to site 3 look like at the other sites?
+ 10.98.0.0/16
- 10.3.0.0/16
- 10.96.3.0/24
- Five separate routes for five subnets
= Site 1 = 10.96, site 2 = 10.97, site 3 = 10.98; one line for everything.
? Management gets a /24 instead of a /26, although 40 devices would fit in 62. Is this wrong?
+ No, private space is abundant, and equal sizes simplify the plan
- Yes, it wastes money
- Yes, /24 is not permitted for management
- Yes, because it slows down routing
= Simplicity outweighs economy here.

%% ip-on-interfaces | Addresses on Interfaces | Configuration on hosts, routers and switches.
== interface-types | Loopback, secondary and management addresses | 11
@goals
- Justify a loopback address on every router
- Give a layer 2 switch a reachable management address
- Assess the use of secondary addresses
@terms
- Loopback interface: a virtual interface that is always up
- Secondary address: a further address on the same interface
- SVI: Switch Virtual Interface, the IP address of a switch in a VLAN
@theory
### An address that never fails
A router has several physical interfaces. If you manage it via 10.0.12.1 and precisely this link fails, it seems dead, although it can be reached by another way. A **loopback interface** is virtual and never goes down as long as the router is running:

```
interface loopback0
 ip address 10.255.0.1 255.255.255.255
```

The prefix is /32: one single address. If it is distributed by the routing protocol, the router can be reached at this address over *every* remaining path. It also serves as a stable identity for OSPF, BGP, monitoring and logs.
### Switches need an address too
A layer 2 switch forwards frames without any IP address. For management it nevertheless needs one, along with a gateway:

```
interface vlan 99
 ip address 10.81.99.11 255.255.255.0
ip default-gateway 10.81.99.1
```

It acts like a host in VLAN 99. If the gateway is missing, the switch can be managed only from its own subnet: a typical fault after installation.
### Secondary addresses
An interface may have a second address from another subnet. This is useful while renumbering: both old and new subnets work on the same VLAN. As a permanent solution it is bad, because both subnets share one broadcast domain and there is no separation between them. If you need two networks permanently, use two VLANs.
@example Unreachable, but alive
At night the monitoring reports “Router R4 down”. The technician drives 60 km. R4 is running; only one of its two links had failed, the one whose address was monitored. Since then every router has had a loopback address, and monitoring uses it. If it is reported down now, it really is.
@check
? Why does a router get a loopback address?
+ It can be reached as long as any path to the router exists
- It speeds up forwarding
- It replaces the default gateway of the hosts
- It is needed for ARP :: ARP uses the address of the respective interface.
= It does not depend on any single physical interface.
? A switch can be managed from its own subnet but not from another one. What is missing?
+ A default gateway on the switch
- A loopback cable
- The MAC table
- A DHCP pool
= Its replies do not find the way back.
? When is a secondary address sensible?
+ Temporarily while a subnet is being renumbered
- As a permanent separation of guests and staff :: Both would share one broadcast domain.
- To double the bandwidth
- On every router as a matter of principle
= Two subnets on one VLAN are a transitional state.

== p2p-links | Point-to-point links | 10
@goals
- Compare /30 and /31 for links between two routers
- Address a small routed network completely
- Keep transit addresses orderly
@terms
- Point-to-point link: a link with exactly two devices
- /30: four addresses, two of them usable
- /31: two addresses, both usable (RFC 3021)
- Transit network: a link between routers without hosts
@theory
### Two devices, how many addresses?
A line between two routers needs two addresses. With **/30** there are four: network, two hosts, broadcast. Half is lost. On a link with exactly two participants, though, neither network nor broadcast address is of use: whoever is not me is the other. Therefore RFC 3021 permits **/31**: two addresses, both usable.

| | /30 | /31 |
|---|---|---|
| Addresses | 4 | 2 |
| Usable | 2 | 2 |
| Example | 10.0.0.0/30: .1 and .2 | 10.0.0.0/31: .0 and .1 |
| Support | everywhere | almost all routers, few hosts |

With private addresses the saving is unimportant; with public ones it doubles the number of possible links. Rule: /31 between routers, /30 if one side is an older or unknown device.
### Order for transit networks
Take all links from **one** block, such as 10.255.0.0/24: room for 64 links with /30 or 128 with /31. Then the block can be treated as a whole in filters and documentation. Decide on a rule, for example: the side nearer to headquarters always has the lower address.
### A frequent mistake
Both ends must have the same prefix. If one side has /30 and the other /24, the link works at first, because each considers the other local. However, the /24 side then believes that a further 252 addresses are on this line, and packets for other links vanish there.
@example 64 links from one /24
A provider connects 60 customer routers. With a /30 each, 240 public addresses are consumed; with /31 120. At the prices for public addresses the switch saves several thousand euros, at the cost of one evening of work.
@check
?input How many usable addresses does a /31 have on a link between two routers?
+ 2
= Neither network nor broadcast address is needed there.
? The usable addresses of 10.0.0.8/30 are …
+ 10.0.0.9 and 10.0.0.10
- 10.0.0.8 and 10.0.0.9 :: .8 is the network address. With /31 this would be right.
- 10.0.0.10 and 10.0.0.11
- 10.0.0.8 and 10.0.0.11
= Block of four: .8 network, .11 broadcast.
? Why use one common block for all transit networks?
+ Filters, routes and documentation can handle it as one
- So that the routers become faster
- Because the IANA requires it
- To avoid ARP
= Order simplifies everything that comes later.

== challenge | Challenge: address a network from a plan | 22
@lab address-from-plan

%% header-in-practice | IPv4 Header in Practice | Fields that change behaviour.
== dscp-ttl | Marking traffic: DSCP | 11
@goals
- Read and assign markings for common traffic classes
- Explain at which point markings are trusted
- Say what happens to the marking on the Internet
@terms
- DSCP: Differentiated Services Code Point, six bits in the IPv4 header
- EF: Expedited Forwarding, value 46, for voice
- AFxy: Assured Forwarding, class x, drop precedence y
- Trust boundary: the point from which markings are believed
@theory
### Six bits with great effect
The second byte of the header contains **DSCP** (6 bits) and ECN (2 bits). On its own the marking does nothing. It is a note to every router on the way: “treat me like this”. The effect only comes from the configuration of the queues.

| Name | Decimal | Use |
|---|---|---|
| EF | 46 | voice |
| AF41 | 34 | video conference |
| AF31 | 26 | important business data |
| CS0 / default | 0 | everything else |
| CS1 | 8 | background: updates, backups |
| CS6 | 48 | routing protocols |

With AF*xy* the value is 8x + 2y: AF41 = 32 + 2 = 34. The second digit states what is dropped *first* under congestion: AF43 before AF41.
### Whom do you believe?
Any PC can set EF. If everybody does, nobody has priority. Therefore you define a **trust boundary**: markings from IP phones are accepted, those from PCs are reset and assigned anew according to your own rules. The ideal place is the access switch, the first device under your control.
### And on the Internet?
Providers usually ignore or delete foreign markings. DSCP works in your own network and on lines with a contract (MPLS, SD-WAN with agreed classes). On an ordinary Internet connection you can only ensure that your own router sends the important packets *first*.
@example Clear voice, slow updates
Whenever updates are distributed, conversations in the branch crackle. The line has 20 Mbit/s and 40 calls need just 4. The bandwidth is sufficient, but voice packets wait behind long update packets. The router gives EF its own queue with priority, and updates are marked CS1. The updates take twelve minutes longer, and nobody notices.
@check
? What does the marking EF do by itself?
+ Nothing; only the configured queues give it an effect
- It doubles the bandwidth
- It encrypts the packet
- It shortens the path
= DSCP is a wish that every router must be configured to respect.
?input Which decimal value does AF31 have?
+ 26
= 8 × 3 + 2 × 1.
? Where should the trust boundary lie?
+ As close as possible to the source, on the access switch
- At the Internet provider
- In the user’s PC :: It is outside your control.
- There should be none
= The first device you control decides on the marking.

== fragmentation-options | Fragmentation and options | 13
@goals
- Reassemble a fragmented packet using the header fields
- Explain why fragments cause problems with firewalls
- Assess the risk of IP options
@terms
- Identification: the same number for all fragments of a packet
- Fragment offset: position of the data, in units of eight bytes
- MF: More Fragments, 1 for all but the last fragment
- Source routing: an option with which the sender dictates the path
@theory
### Dividing a packet
A packet of 4000 bytes (20 header + 3980 data) meets a link with MTU 1500. Each fragment holds at most 1480 bytes of data:

| Fragment | Data | Offset field | MF |
|---|---|---|---|
| 1 | 1480 | 0 | 1 |
| 2 | 1480 | 185 | 1 |
| 3 | 1020 | 370 | 0 |

The offset counts in steps of eight bytes: 1480 / 8 = 185. All three carry the same *identification*. Only the **destination** reassembles them. If one fragment is lost, everything is lost.
### Why fragments are unpopular
Only the **first** fragment contains the TCP or UDP header with the ports. A simple packet filter cannot tell which connection the others belong to. Attackers used this, and many firewalls therefore discard fragments or have to collect them first. In addition, one lost fragment means everything must be sent again.

So today: **avoid fragmentation**. TCP adapts its segment size, and Path MTU Discovery finds the limit. IPv6 forbids routers to fragment at all.
### Options
The header can be extended by up to 40 bytes of options. *Record route* and *timestamp* were for diagnosis; **source routing** lets the sender determine the path. That is a gift to attackers, who could use it to bypass filters or misuse a trusted host as an intermediate station. In addition, every packet with options has to be processed by the slow main processor. Routers at network borders therefore discard them: `no ip source-route`.
@example Large answers vanish
Queries to a DNS server sometimes receive no answer, always for the same names. Their answers are over 3000 bytes in size and are sent by UDP in three fragments. The firewall lets the first one pass and discards the others, as they have no port number. The server is set to a maximum of 1232 bytes; larger answers now switch to TCP.
@check
?input A fragment has an offset field of 185. At which byte of the original data does it begin?
+ 1480
= 185 × 8.
? How do you recognise the last fragment?
+ MF is 0 and the offset is greater than 0
- MF is 1
- The TTL is 0
- It has another identification :: This number is the same for all fragments of the packet.
= No more fragments follow.
? Who reassembles the fragments?
+ The destination host
- The next router :: Routers forward fragments individually, possibly over different paths.
- The switch
- The sender
= Only there do all parts arrive.
@practice Find the fields | header name=ipv4
Click on the fields of the header.
? Which three fields serve fragmentation?
+ Identification, flags, fragment offset
- Version, TTL, protocol
- Source, destination, checksum
- DSCP, ECN, IHL
= They are together in the second row of the header.
? In which unit does the fragment offset count?
+ Eight bytes
- One bit
- One byte
- 1500 bytes
= 13 bits for up to 65,535 bytes require steps of eight.

== challenge | Challenge: one path fails | 9
@text
Site A reaches site B over two paths. Over path 1 everything works. Over path 2, ping and login work, but file transfers freeze. A capture at A during a transfer over path 2 shows:

```
A → B   TCP  len 1500  DF=1  DSCP 0
A → B   TCP  len 1500  DF=1  DSCP 0   (retransmission)
A → B   TCP  len 1500  DF=1  DSCP 0   (retransmission)
A → B   TCP  len   40  DF=1           (answered)
```
@quiz
? What is the cause most likely?
+ A link on path 2 has a smaller MTU, and the error message does not reach A
- DSCP 0 is forbidden on path 2
- The TTL is too small
- B is switched off :: Small packets are answered.
= Full-size packets disappear, small ones pass.
? Which message is missing in the capture?
+ ICMP “fragmentation needed”
- ARP reply
- DHCP ACK
- ICMP echo reply
= The router should have reported it, but a filter discards it.
? Which measure solves the cause and not merely the symptom?
+ Permit ICMP “fragmentation needed” in the filter on path 2
- Set DSCP to EF
- Increase the TTL
- Set DF to 1 again
= Then Path MTU Discovery works.
?input As an immediate measure the MSS is limited. Path 2 has an MTU of 1400. Which MSS do you set?
+ 1360
= 1400 − 40 bytes for IP and TCP.

%% ipv4-troubleshooting | IPv4 Address Troubleshooting | Wrong by one digit.
== mask-gateway-faults | Mask and gateway mistakes | 12
@goals
- Predict symptoms from a faulty configuration
- Distinguish a wrong mask from a wrong gateway
- Follow a fixed order when checking
@terms
- Symptom matrix: a table of what works and what does not
- Asymmetric fault: one direction works, the other does not
@theory
### Three values, three pictures
Address, mask and gateway can each be wrong, and each leaves different traces. Given: PC 10.1.5.20/24, gateway 10.1.5.1.

| Mistake | Own subnet | Other subnets |
|---|---|---|
| Address in the wrong network (10.1.6.20) | no | no |
| Gateway wrong (10.1.5.2, free) | yes | no |
| Mask too short (/16) | yes | those within 10.1.x.x no, others yes |
| Mask too long (/25) | only half | depends on whether the gateway is still inside |

The mask too short is the most insidious: Internet works, own subnet works, only the *neighbouring* subnets do not. The PC considers 10.1.7.9 local, sends an ARP request and receives no reply.
### The reply counts too
A mask affects the direction in which *this* host sends. If only the server’s mask is wrong, the PC’s request arrives, but the reply goes astray. Therefore always check **both ends**.
### A fixed order
1. `ipconfig`: read address, mask and gateway, and compare them with a working neighbour.
2. Ping a neighbour in the subnet.
3. Ping the gateway.
4. Ping a host beyond it.
5. Only then DNS and application.

“Destination host unreachable” from your *own* address means: ARP failed, the PC considered the target local. The same message from the *gateway* means: it got at least that far.
@example The neighbours are missing
A new server reaches the Internet and its rack neighbours, but not the backup server in the subnet beside it. Firewall? The ping reports “Reply from 10.1.5.20: destination host unreachable”, i.e. from its own address. The mask is 255.255.0.0, taken from the suggestion of the installer. After the change to /24 the server sends to the gateway, and the backup runs.
@check
? Own subnet: works. Internet: works. Neighbouring subnets of the company: not. What is suspicious?
+ A mask that is too short
- A wrong gateway :: Then the Internet would not work either.
- A broken cable
- A wrong DNS server
= The host considers the neighbouring subnets local.
? “Destination host unreachable” comes from the PC’s own address. What does it mean?
+ The PC looked for the target on its own link and received no ARP reply
- The target refuses the ping
- The gateway has no route
- The DNS name is wrong
= The packet never left the PC.
? PC → server works, but nothing comes back. Only the PC’s settings were checked. What next?
+ Check address, mask and gateway of the server
- Replace the PC
- Check the PC once more
- Change the DNS zone
= The reply is routed by the server’s configuration.

== duplicates-proxyarp | Duplicates, stale ARP and proxy ARP | 11
@goals
- Prove a conflict from two vantage points
- Recognise when proxy ARP hides an error
- Clear stale ARP entries deliberately
@terms
- Stale entry: an ARP mapping that is no longer correct
- Proxy ARP: a router answers ARP requests on behalf of hosts in other subnets
@theory
### Two views of one address
In a conflict, ask the same question from two places:

```
PC-A> arp -a 10.1.5.50     02-00-5e-00-11-01
PC-B> arp -a 10.1.5.50     02-00-5e-00-22-01
```

Two different answers: two devices. If both show the same but *wrong* address, the entry is probably stale, for example after a replaced network card. Delete it (`arp -d`) and test again.
### The well-meaning router
With **proxy ARP** a router replies to ARP requests for addresses it can reach in other subnets: “10.1.7.9? Send it to me!” Thus a host with a mask that is too short works anyway. That was once helpful for old devices without knowledge of subnets.

For troubleshooting it is a trap. The wrong mask is not noticed for years, until the router is replaced by one without proxy ARP. Then forty devices suddenly fail, “although nothing was changed on them”.
### How to recognise it
In the ARP cache of the host, *many different IP addresses* have the **same MAC address**, that of the router, and among them are addresses outside its own subnet. In a properly configured host there is only a single entry for the router: its own address.

The same picture can also be a sign of ARP spoofing. The difference: with proxy ARP the MAC address belongs to the known gateway.

New routers are usually configured with `no ip proxy-arp` so that mistakes come to light early.
@example Forty faults at once
A factory replaces its old router. On Monday 40 machines no longer reach the control system in the neighbouring subnet. The new router is blamed. In fact all 40 machines have the mask 255.255.0.0 since 2009; the old router had concealed this with proxy ARP. As an immediate measure it is activated on the new one as well, and the masks are corrected within two weeks.
@check
? In a PC’s ARP cache, ten addresses from different subnets have the MAC address of the gateway. What do you conclude?
+ The mask is too short, and proxy ARP conceals it
- The gateway has ten IP addresses in this subnet
- Normal condition :: Normally only the gateway’s own address appears.
- The switch is a hub
= The PC sends ARP requests for remote addresses, and the router answers them.
? After replacing the network card of a server, one single router no longer reaches it. What helps fastest?
+ Clear the ARP entry on this router
- Give the server a new IP address
- Replace the switch
- Extend the DHCP pool
= The router still uses the old MAC address.
? Why is proxy ARP often switched off?
+ It conceals configuration errors
- It uses too much electricity
- It prevents broadcasts
- It changes MAC addresses on the server
= Errors should show themselves early.

== challenge | Challenge: six hosts, six faults | 24
@lab six-faults

%% exam | IPv4 Addressing: final assessment
?input Which decimal value has 11100000?
+ 224
= 128 + 64 + 32.
? Which mask belongs to /21?
+ 255.255.248.0
- 255.255.240.0
- 255.255.252.0
- 255.248.0.0
= 16 + 5 bits: 128+64+32+16+8 = 248.
? Is 10.4.3.255 with /22 a valid host address?
+ No, it is the broadcast address of 10.4.0.0/22
- Yes, because only x.x.0.255 is a broadcast
- Yes, always
- No, 255 is never allowed
= The block runs from 10.4.0.0 to 10.4.3.255.
? Which address is *not* private?
+ 172.32.0.1
- 172.16.0.1
- 10.255.0.1
- 192.168.200.1
= The range 172.16.0.0/12 ends at 172.31.255.255.
? What does 169.254.x.x on a client point to?
+ DHCP did not answer
- A public address
- Multicast
- Correct static configuration
= The client chose the address by itself.
? Why do routers not convert directed broadcasts by default?
+ They were abused for amplification attacks
- They would be too slow
- They are used only by IPv6
- Because switches forbid it
= Smurf attacks used forged sources and broadcast addresses.
? Which method suits printers best?
+ DHCP reservation
- Dynamic lease
- APIPA
- Anycast
= Always the same address, managed in one place.
? Two PCs see different MAC addresses for the same IP address. Meaning?
+ Two devices use the same address
- One cable is defective
- The router uses OSPF
- The mask is too short
= An address conflict, proven from two sides.
? Host 10.1.5.20 has the mask 255.255.0.0 instead of /24. What fails?
+ Connections to other subnets within 10.1.0.0/16
- The Internet
- The own subnet
- Everything
= It considers them local and sends ARP requests in vain.
? Why does a router get a loopback address?
+ It stays reachable as long as any one path exists
- It replaces NAT
- It increases the bandwidth
- It serves as a DHCP pool
= The virtual interface does not fail with a cable.
?input A packet with 2980 bytes of data is divided for MTU 1500 (1480 bytes of data per fragment). How many fragments result?
+ 3
= 1480 + 1480 + 20.
?input What is the value in the offset field of the third fragment in this case?
+ 370
= 2960 / 8.
? Which DSCP value is customary for voice?
+ 46 (EF)
- 0
- 8 (CS1)
- 64
= Expedited Forwarding.
? What does a hierarchical address plan mainly save?
+ Routes and rules, since each site is one prefix
- MAC addresses
- Switch ports
- DNS records
= Summarisation needs contiguous blocks.
? Which source address must never come in from the Internet?
+ 192.168.4.4
- 193.168.4.4
- 172.15.4.4
- 11.4.4.4
= Private sources are always discarded at the edge.

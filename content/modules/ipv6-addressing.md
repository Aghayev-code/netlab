%% why-ipv6 | Why IPv6 | More than longer addresses.
== exhaustion-and-design | Scarcity, its price and a new design | 13
@goals
- Explain what CGNAT and address trading cost users and providers
- Compare design decisions of IPv4 and IPv6
- Name three things IPv6 deliberately left out
@terms
- Exhaustion: no unassigned IPv4 blocks remain at the registries
- CGNAT: many customers of a provider share one public IPv4 address
- End-to-end principle: any two hosts can address each other directly
@theory
### What scarcity costs
There are 4.3 billion IPv4 addresses and far more devices. The central pool has been empty since 2011. Since then providers have had three options, and all of them cost something:

- **Buy** addresses on the second-hand market, at roughly the price of a good lunch per address.
- **Share** them with carrier-grade NAT. Thousands of customers appear under one address. If one of them misbehaves, all are blocked. Nobody can offer a service at home, and the provider must log who used which port when.
- **Introduce IPv6.**

### Not just longer
An IPv6 address has 128 bits. That is 3.4 × 10³⁸ addresses; a single LAN prefix contains more addresses than the entire IPv4 Internet squared. With so much space, designers could rethink old decisions:

| Topic | IPv4 | IPv6 |
|---|---|---|
| Address resolution | ARP by broadcast | Neighbor Discovery by multicast |
| Broadcast | yes | does not exist |
| Header | 20–60 bytes, checksum | always 40 bytes, no checksum |
| Fragmentation | also by routers | only by the sender |
| Configuration | by hand or DHCP | additionally by itself (SLAAC) |
| Addresses per interface | usually one | always several |
| NAT | the normal case | not necessary |

### What did not change
Ethernet, TCP, UDP, HTTP, DNS as a principle, longest prefix match: all as before. IPv6 is layer 3, nothing more. Whoever understands routing in IPv4 understands it in IPv6.

Two myths: IPv6 is **not automatically more secure** (encryption is possible in both), and it is not noticeably **faster**. It removes the detour via NAT devices and restores direct addressability.
@example The blocked customer
A customer can no longer log on to a game: “Your IP address is banned.” They have done nothing. Behind the same CGNAT address there are 800 other connections, one of which was used for cheating. The support team can do nothing. Over IPv6 the customer has a prefix of their own, and the ban does not affect them. The game server has supported it for years; it was only switched off in the customer’s router.
@check
? What is the disadvantage of CGNAT for customers?
+ They share an address, cannot be reached from outside and suffer from blocks caused by others
- They have no Internet access
- Their data is transmitted unencrypted
- They need two cables
= Sharing has consequences beyond the numbers.
? Which function no longer exists in IPv6?
+ Broadcast
- Multicast
- Routing
- TCP
= Multicast with suitable groups replaces it.
? Which statement is a myth?
+ IPv6 is automatically encrypted and therefore secure
- IPv6 interfaces have several addresses
- Routers do not fragment in IPv6
- The header has a fixed length
= IPsec is available for both protocols and is mandatory in neither.

== adoption | IPv6 today | 10
@goals
- Assess where IPv6 is already in daily use
- Check whether your own connection uses IPv6
- Explain why both protocols run side by side
@terms
- Dual stack: a device uses IPv4 and IPv6 at the same time
- AAAA record: DNS entry with an IPv6 address
- Adoption: share of traffic or users with working IPv6
@theory
### Neither future nor niche
Large content providers now see almost half of their users arriving over IPv6. The figure varies greatly by country and provider: some countries are above 60 %, others below 5 %. Mobile networks are at the front, since there everything was built anew and address scarcity was greatest. Many phones receive *only* an IPv6 address and reach old servers by translation.

In corporate networks it is slower. Private IPv4 addresses are sufficient internally, and a changeover brings effort without a visible gain. But:

- All current operating systems have IPv6 **switched on** and prefer it.
- Every PC in your LAN already has a link-local IPv6 address, even without a router.
- Whoever ignores IPv6 does not have a network without IPv6, but one with *unobserved* IPv6.
### Do I have it?
1. `ipconfig` or `ip addr`: is there an address that begins with 2 or 3? Then you have global IPv6. If there is only `fe80:`, IPv6 exists only on your own link.
2. `ping -6 www.example.com`: does an answer come?
3. `nslookup -type=AAAA name`: does the destination offer IPv6?

All three conditions are required: your device, your provider and the destination.
### Side by side
The two protocols cannot talk to each other. A host with only IPv6 does not reach a server with only IPv4 without translation. Therefore most networks run **dual stack** for a long time: both protocols on the same cable, with separate addresses, separate routes and, please note, *separate firewall rules*.
@example The invisible second network
In a security review of a company “without IPv6”, two laptops exchange files via their fe80 addresses, past the filter that blocks this over IPv4. Nobody had set anything up. Windows activates IPv6 from the start. The conclusion is not to switch it off, but to include it: rules, monitoring and address plan for both protocols.
@check
? A PC only shows an address beginning with fe80. What does that mean?
+ IPv6 works on the local link only; no router announces a prefix
- The PC has full IPv6 Internet access
- IPv6 is broken :: Link-local addresses are normal and always present.
- The PC uses CGNAT
= A global address needs a prefix from a router.
? Which conditions must be met for you to open a page over IPv6? Choose all that apply.
+ Your provider carries IPv6
+ The destination has an AAAA record
- Your router supports ARP for IPv6
- The page uses HTTPS
= Device, path and destination must all support it.
? Your company does not use IPv6. What follows for security?
+ It is active on the hosts anyway and must be covered by rules and monitoring
- Nothing, as it does not exist
- It must be blocked in DNS
- Only the phones are affected
= Unobserved is not the same as absent.

== challenge | Challenge: audit a connection | 9
@text
You examine a home connection and note:

```
> ipconfig
   IPv6 Address . . . . . . : 2001:db8:77:1::25
   Link-local IPv6 Address  : fe80::25
   IPv4 Address . . . . . . : 192.168.1.25
   Default Gateway  . . . . : fe80::1
                              192.168.1.1
Router WAN IPv4: 100.90.4.7

> nslookup -type=AAAA video.example.net     2001:db8:9::80
> nslookup -type=AAAA oldshop.example.org   (no AAAA record)
```
(2001:db8 stands for a real global prefix here.)
@quiz
? Which protocol is probably used for video.example.net?
+ IPv6, since both sides offer it and it is preferred
- IPv4, because it is older
- Both alternately per packet
- Neither
= Current systems prefer IPv6 if it works.
? And for oldshop.example.org?
+ IPv4, because there is no AAAA record
- IPv6 via link-local
- It cannot be reached :: IPv4 is available as well.
- IPv6 by broadcast
= Without an AAAA record the client only knows the IPv4 address.
? What does the WAN address 100.90.4.7 tell you?
+ The provider uses CGNAT for IPv4
- The router has a public IPv4 address
- The router is infected
- The connection uses only IPv6
= 100.64.0.0/10 is reserved for this.
? The family wants to reach a camera at home from outside. What is the most promising way?
+ Over IPv6, with an explicit permission in the router’s firewall
- Port forwarding for IPv4 on the home router :: Behind CGNAT requests never arrive there.
- Give the camera the address 100.90.4.7
- Switch off IPv6
= With IPv6 there is an address of its own; the firewall must permit the access, and only from known senders if possible.

%% ipv6-notation | Writing IPv6 Addresses | 128 bits, readable.
== hextets-and-double-colon | Hextets and the double colon | 13
@goals
- Shorten and expand addresses correctly
- Apply the double colon once and find ambiguous notations
- Determine the network portion for prefixes in steps of four
@terms
- Hextet: a group of 16 bits, written as up to four hexadecimal digits
- Double colon: stands for one or more groups of zeros, allowed once
- Nibble: four bits, one hexadecimal digit
@theory
### Eight groups
128 bits are written as eight groups of four hexadecimal digits:

`2001:0db8:0000:0001:0000:0000:0000:0010`

One digit is four bits. That is more pleasant than with IPv4: with prefixes divisible by four, the boundary lies *between* two digits, and you need no arithmetic at all. A /48 covers three groups, a /64 four.
### Two rules for shortening
1. **Leading zeros** of a group may be left out: `0db8` → `db8`, `0010` → `10`, `0000` → `0`. Trailing zeros may *not*: `1000` stays `1000`.
2. **One** run of zero groups may be replaced by `::`.

Applied step by step:

```
2001:0db8:0000:0001:0000:0000:0000:0010
2001:db8:0:1:0:0:0:10          rule 1
2001:db8:0:1::10               rule 2
```

::ipv6 addr=2001:db8:0:1:0:0:0:10 prefix=64 | Enter addresses in any notation and compare the short and the full form.
### Why only once?
`2001:db8::1::5` is invalid. There would be 4 zero groups to distribute over two places, and nobody could know how many belong where. With a single `::` the number follows from the calculation: 8 minus the written groups.
### Expanding
`2001:db8::10` has three written groups, so `::` stands for 5 zero groups: `2001:0db8:0000:0000:0000:0000:0000:0010`. Extreme cases: `::1` is loopback, `::` alone is the address consisting only of zeros.

In URLs an IPv6 address must be in square brackets, because the colon there already separates the port: `http://[2001:db8::10]:8080/`.
@example One zero too many removed
An administrator shortens `2001:db8:1000::5` to `2001:db8:1::5` and enters it on the firewall. The rule does not work. The two addresses have nothing to do with each other: only *leading* zeros may be dropped. `1000` is 4096, `1` is 1. Since then they have copied addresses instead of retyping them.
@check
?input Shorten 2001:0db8:0000:0000:0000:0000:0000:0001 as far as possible.
+ 2001:db8::1
= Leading zeros away, five zero groups become the double colon.
? Which notation is invalid?
+ 2001:db8::25::1
- fe80::1
- ::
- 2001:db8:0:0:1:0:0:1
= The double colon may appear only once.
?input How many zero groups does the double colon in ff02::1:ff00:b replace?
+ 4
= Written are ff02, 1, ff00 and b: 8 − 4.
@practice Shorten and expand | ipv6 addr=2001:0db8:00a0:0000:0000:0000:0c00:0100 prefix=48
Work with the address calculator.
? What is the shortest form of the preset address?
+ 2001:db8:a0::c00:100
- 2001:db8:a::c:1 :: Trailing zeros must not be removed.
- 2001:db8:a0::c00::100
- 2001:db8:a0:c00:100
= Only leading zeros are dropped.
? Which /48 prefix does it belong to?
+ 2001:db8:a0::/48
- 2001:db8::/48
- 2001:db8:a0:c00::/48
- 2001::/48
= The first three groups.

== canonical-form | One address, one spelling | 11
@goals
- Produce the one recommended spelling
- Name the rules of RFC 5952
- Explain why different spellings cause problems in logs and scripts
@terms
- Canonical form: the uniform spelling according to RFC 5952
- Zone index: addition such as %eth0 that names the interface of a link-local address
@theory
### Many correct spellings
All of these denote the same address:

```
2001:DB8:0:0:1:0:0:1
2001:db8::1:0:0:1
2001:db8:0:0:1::1
2001:0db8::0001:0:0:0001
```

All are valid, but if you search a log file for one of them, you will not find the others. RFC 5952 therefore defines **one** recommended form:

1. **Lower case**: `db8`, not `DB8`.
2. **Remove all leading zeros**.
3. `::` replaces the **longest** run of zero groups. If two runs are equally long, the **first** one.
4. A **single** zero group is written `0`, not `::`.
5. `::` must shorten as much as possible.

So the canonical form of the above is `2001:db8::1:0:0:1`.
### Consequences for practice
- **Scripts** must compare addresses as numbers, not as text. Every programming language has a function for this.
- **Databases** should have a suitable data type for addresses instead of a text field.
- **Documentation** only uses the canonical form.
### Link-local needs an addition
Every interface has an address from fe80::/10, and always the same prefix. If you enter `ping fe80::1`, the system does not know *which* interface to use. The **zone index** states it: `fe80::1%eth0` on Linux, `fe80::1%12` on Windows (number of the interface). It is valid only on your own computer and is never transmitted.
@example The user who was not found
A provider receives an enquiry about `2001:DB8:0:7:0:0:0:0A`. The search in the log yields nothing, and the case is closed. Three weeks later a colleague notices that the log contains `2001:db8:0:7::a`. Same address, other spelling. Since then the search form has converted every input into the canonical form first.
@check
?input What is the canonical form of 2001:DB8:0:0:1:0:0:1?
+ 2001:db8::1:0:0:1
= Two equally long runs, so the first is shortened.
?input Canonical form of FE80:0:0:0:02AA:0:0:0001?
+ fe80::2aa:0:0:1
= The run of three zero groups is longer than the run of two.
? What does %eth0 in fe80::1%eth0 mean?
+ The interface over which the link-local address is to be reached
- The prefix length
- 0 per cent packet loss
- The port number
= Every link has the same prefix, so the system needs this statement.

== challenge | Challenge: twenty spellings, how many hosts? | 11
@text
An export from three systems contains these entries:

```
1  2001:0db8:0001:0000:0000:0000:0000:0010
2  2001:DB8:1::10
3  2001:db8:1::1:0
4  2001:db8:1:0:0:0:0:10
5  2001:db8:1::0010
6  2001:db8:1:0:0:0:1:0
7  2001:db8:10::1
8  2001:db8:1:0::10
9  2001:db8:1::10::
```
@tool ipv6 addr=2001:db8:1::10 prefix=64
@quiz
? Which entry is not a valid address?
+ 9
- 2
- 3
- 8
= Two double colons.
?input How many different valid addresses are in the list?
+ 3
= …:1::10 (entries 1, 2, 4, 5, 8), …:1::1:0 (3, 6) and 2001:db8:10::1 (7).
? Which entry denotes the same address as number 3?
+ 6
- 2
- 5
- 7
= 2001:db8:1::1:0 means the last two groups are 1 and 0.
?input Canonical form of entry 1?
+ 2001:db8:1::10
= Leading zeros removed, longest run shortened.
? How should a script compare such addresses?
+ Parse them and compare the 128-bit numbers
- Compare the text in capitals
- Compare the length of the text
- Compare only the last group
= Only then does the spelling play no role.

%% ipv6-types | Address Types and Scopes | One interface, many addresses.
== unicast-types | Global, unique local and link-local | 13
@goals
- Choose the right type for a purpose
- Recognise the type from the first digits
- Explain why several addresses per interface are normal
@terms
- Global unicast: 2000::/3, worldwide unique and routable
- Unique local: fc00::/7, in practice fd…, for internal use
- Link-local: fe80::/10, valid on one link only, present on every interface
@theory
### Three kinds of address
| Type | Begins with | Range | Comparable to |
|---|---|---|---|
| Global unicast (GUA) | 2 or 3 | worldwide | public IPv4 |
| Unique local (ULA) | fd | own organisation | private IPv4 |
| Link-local (LLA) | fe80 | own link | 169.254, but always present |

Also: `::1` loopback, `::` unspecified (“I have no address yet”), `2001:db8::/32` for documentation. All examples in this course come from the last one.
### Link-local: the foundation
As soon as an interface is active, it forms an address from fe80::/64, without a server and without a router. Neighbor Discovery, router announcements and routing protocols run over it. That is why the **default gateway in IPv6 is usually a link-local address** such as fe80::1. This looks strange but is correct: the gateway only has to be reachable on the same link.
### Unique local: private, but unique
ULA begins with `fd`, followed by **40 random bits**. So your prefix could be `fd3c:91a7:5e02::/48`. Since it is random, two companies are practically never in conflict when they merge, which was the worst weakness of the private IPv4 ranges. `fd00::/48` or `fd12:3456:789a::/48` defeats the purpose; roll the dice.

ULA is useful for internal devices that must keep their address when the provider changes. It is *not* translated: for access to the Internet, a host has an additional global address.
### Several at once is normal
A laptop typically has: one link-local, one stable global, one or more temporary global and perhaps one ULA address. The operating system selects the appropriate source address for every destination.
@example “Your gateway is wrong”
A trainee sees `Default Gateway: fe80::1` and wants to correct it to `2001:db8:5:1::1`. The colleague shows that both belong to the same router. The router announces itself with its link-local address, because that remains the same even if the global prefix changes. Nothing needs correcting.
@check
?match Assign address and type.
+ 2a02:1234:5::8 -> Global unicast
+ fd3c:91a7:5e02:1::8 -> Unique local
+ fe80::8 -> Link-local
+ ::1 -> Loopback
= The first digits are sufficient.
? Why should the 40 bits of a ULA prefix be random?
+ So that prefixes of different organisations do not collide
- For encryption
- Because the provider demands it
- So that routers can process them faster
= The problem of overlapping private ranges shall not repeat itself.
? A PC has the gateway fe80::1. Assessment?
+ Normal: gateways are announced with their link-local address
- An error, the gateway must be global
- The PC has no Internet
- The router is in another subnet
= It only has to be reachable on the link.

== multicast-anycast | Multicast instead of broadcast, and anycast | 12
@goals
- Name the important groups and their scope
- Derive the solicited-node group from an address
- Explain how the nearest instance is found with anycast
@terms
- Scope: fourth hexadecimal digit of a multicast address, its reach
- Solicited-node multicast: ff02::1:ff + last 24 bits of the address
- Anycast: the same unicast address at several places
@theory
### Nobody shouts any more
IPv6 has no broadcast. Everything that was sent to everybody now goes to a **group**. Multicast addresses begin with `ff`; the third digit contains flags, the fourth the **scope**:

| Scope | Digit | Reaches |
|---|---|---|
| Interface | 1 | only the device itself |
| Link | 2 | this link |
| Site | 5 | the site |
| Organisation | 8 | the organisation |
| Global | e | everywhere |

Important groups on the link:

- `ff02::1` all nodes (closest to the old broadcast)
- `ff02::2` all routers
- `ff02::5` OSPF routers
- `ff02::1:2` DHCPv6 servers and relays
- `ff02::fb` mDNS
### The solicited-node group
Every host joins a group for each of its addresses: `ff02::1:ff` followed by the **last 24 bits**. For `2001:db8::4d:1234:5678` the last six digits are `34:5678`, so the group is `ff02::1:ff34:5678`.

Whoever is looking for the MAC address of this host asks only this group. In a LAN with 200 hosts, on average exactly one adapter is addressed. The others are not even interrupted, since the adapter filters by the MAC address `33:33:ff:34:56:78`.
### Anycast
An anycast address looks like an ordinary unicast address. It is assigned to several devices, and routing leads to the nearest one. The concept is the same as in IPv4; in IPv6 it was part of the design from the beginning.

::ipv6 addr=2001:db8::4d:1234:5678 prefix=64 | The solicited-node group is computed for every unicast address.
@example Two thousand sleeping phones
In a conference Wi-Fi with IPv4, every ARP request wakes 2,000 phones. Batteries drain faster than at home. With IPv6, a request goes to a group in which usually only one phone listens; all others stay asleep. The access point can even filter the groups.
@check
?input Solicited-node group for 2001:db8::ab12:3456?
+ ff02::1:ff12:3456
= The last 24 bits: 12:3456.
? What does ff05::2 mean?
+ All routers at the site
- All routers on the link
- All hosts worldwide
- A link-local unicast address
= 5 = site, 2 = routers.
? What replaced the ARP broadcast?
+ A request to the solicited-node group of the target
- A request to ff0e::1
- A DNS query
- Nothing; MAC addresses are no longer needed :: Ethernet still needs them.
= Only hosts with matching last 24 bits have to look at it.

== challenge | Challenge: label a host’s addresses | 9
@text
```
$ ip -6 addr show eth0
  inet6 2a02:5ec0:77:10:9c1f:44e2:7a10:3b5d/64 scope global temporary dynamic
  inet6 2a02:5ec0:77:10::25/64                 scope global
  inet6 fd8b:2d91:c044:10::25/64               scope global
  inet6 fe80::21a:2bff:fe3c:4d5e/64            scope link
$ ip -6 maddr show eth0
  ff02::1
  ff02::1:ff00:25
  ff02::1:ff10:3b5d
  ff02::1:ff3c:4d5e
```
@quiz
?sort Assign the addresses.
+ Global unicast: 2a02:5ec0:77:10::25; 2a02:5ec0:77:10:9c1f:44e2:7a10:3b5d
+ Unique local: fd8b:2d91:c044:10::25
+ Link-local: fe80::21a:2bff:fe3c:4d5e
+ Multicast: ff02::1; ff02::1:ff00:25
= 2 or 3, fd, fe80, ff.
? Why is there one solicited-node group for two addresses ending in ::25?
+ Both have the same last 24 bits
- Because one of the addresses is invalid
- Because ULA does not use groups
- Because of a configuration error
= The group only depends on the last six digits.
? Which address will the host probably use as the source to open a web page?
+ The temporary global address
- The link-local address
- The ULA address
- ff02::1
= Outgoing connections prefer temporary addresses for privacy.
? Which address do you enter in the DNS for an internal service that must survive a change of provider?
+ fd8b:2d91:c044:10::25
- fe80::21a:2bff:fe3c:4d5e :: Not valid beyond the link.
- The temporary address
- ff02::1:ff00:25
= ULA belongs to the organisation, not to the provider.

%% ipv6-header | The IPv6 Header | Simpler, fixed and extensible.
== eight-fields | Eight fields in 40 bytes | 12
@goals
- Compare the header with IPv4 field by field
- Explain why the checksum was dropped
- Use the header explorer to locate each field
@terms
- Flow label: 20 bits that mark packets of one conversation
- Next header: what follows after the header
- Hop limit: number of routers still allowed, formerly TTL
@theory
### Tidied up
Although the addresses are four times as long, the header only doubled in size and has fewer fields:

::header name=ipv6 | Click on a field. Then switch to IPv4 and compare.

| IPv4 | IPv6 |
|---|---|
| Version | Version (6) |
| Header length | dropped: always 40 bytes |
| DSCP/ECN | Traffic class |
| Total length | Payload length, *without* the header |
| Identification, flags, offset | moved to an extension header |
| TTL | Hop limit |
| Protocol | Next header |
| Checksum | dropped |
| Options | extension headers |
| – | Flow label (new) |
### Why no checksum?
In IPv4 every router has to recalculate the checksum, since it changes the TTL. That costs work at every hop. Ethernet already checks each frame, and TCP and UDP check from end to end, including the addresses. A third check brought little benefit. As a consequence, the UDP checksum is **mandatory** in IPv6.
### Why a fixed length?
A router must find the destination address immediately. At a fixed position, hardware can read it without first interpreting the length. Everything rare is placed *behind* the header, where routers do not have to look.
### The flow label
Routers with several equal links distribute conversations by means of a hash over addresses and ports. In IPv6 the ports may be hidden behind extension headers or encryption. The **flow label** gives each conversation its own number, so distribution works with the header alone.
@example Reading a dump
A colleague sends a hex dump and asks what it is:
`60 00 00 00 00 40 3a 40 20 01 0d b8 …`
6 = version 6. Traffic class and flow label 0. Payload length 0x0040 = 64 bytes. Next header 0x3a = 58 = ICMPv6. Hop limit 0x40 = 64. Then the source address begins with 2001:db8. It is a ping, read in twenty seconds, because every field is always in the same place.
@check
? Which IPv4 field has no counterpart in the fixed IPv6 header?
+ Header checksum
- TTL
- Protocol
- DSCP
= It was dropped without replacement.
?input How many bytes does the IPv6 base header have?
+ 40
= 8 bytes of fields and 2 × 16 bytes of addresses.
? What does “next header 58” mean?
+ ICMPv6 follows
- TCP follows :: That is 6.
- The packet has 58 bytes
- 58 hops remain
= The numbers are the same as in the protocol field of IPv4.
@practice Compare the headers | header name=ipv6
Click through the fields.
? Which field contains the priority class?
+ Traffic class
- Flow label
- Hop limit
- Version
= It contains DSCP and ECN.
? Which value does the payload length include?
+ Everything after the 40-byte header, extension headers included
- The entire packet with header :: This was the total length in IPv4.
- Only the header
- Only the addresses
= The base header is always 40 bytes and is not counted.

== extension-and-pmtud | Extension headers and packet size | 13
@goals
- Follow the next-header chain
- Explain the role of path MTU discovery
- State why 1280 bytes is an important number
@terms
- Extension header: optional header between IPv6 header and payload
- Minimum MTU: 1280 bytes, which every IPv6 link must carry
- Packet Too Big: ICMPv6 type 2, reports the largest possible size
@theory
### A chain
Each header names its successor in the field *next header*:

```
IPv6 (next: 0) → Hop-by-Hop (next: 44) → Fragment (next: 17) → UDP
```

| Number | Header |
|---|---|
| 0 | Hop-by-Hop: must be read by every router |
| 43 | Routing |
| 44 | Fragment |
| 50 / 51 | IPsec ESP / AH |
| 60 | Destination options |
| 6, 17, 58 | TCP, UDP, ICMPv6: end of the chain |

To read the ports, a firewall must follow the chain to the end. Packets with long or strange chains are often discarded, partly out of caution, partly because the hardware can only look so far.
### Routers do not cut
In IPv6 only the **sender** may fragment. If a packet is too large for the next link, the router discards it and reports **ICMPv6 Packet Too Big** with the permitted size. The sender then sends smaller packets. This is path MTU discovery, and here it is not an option but indispensable.

Hence the most common IPv6 fault: a firewall blocks all ICMPv6. Small packets pass, large ones vanish without a message. Pages load halfway or not at all.
### 1280
Every link that carries IPv6 must be able to transport at least **1280 bytes**. Whoever never sends more never needs path MTU discovery. Some DNS servers and tunnels use precisely this value as a safe choice. The usual size on Ethernet is still 1500; the TCP segment then has 1440 bytes instead of 1460, since the header is 20 bytes longer.
@example Half a page
A company introduces IPv6. The home page appears, the login page does not. Its certificate is large and fills several full packets. The path leads through a tunnel with 1480 bytes. The router reports Packet Too Big, but the firewall blocks ICMPv6 “for security reasons”. After permitting type 2, everything works.
@check
? What does an IPv6 router do with a packet that is too large?
+ It discards it and sends Packet Too Big to the sender
- It divides it into fragments
- It compresses it
- It forwards it by another protocol
= Only the sender may fragment.
? What happens if a firewall blocks all ICMPv6?
+ Large packets can vanish without an explanation, and even address resolution fails locally
- Nothing, ICMPv6 is only for ping
- IPv6 becomes faster
- Only traceroute is affected
= In IPv6, ICMP is part of the basic function.
?input Which MTU must every IPv6 link support at least?
+ 1280
= Whoever stays below it never needs to discover the path MTU.

== challenge | Challenge: find the payload | 10
@text
Open the capture and analyse packet 10. Use the filters `ipv6`, `icmpv6` and `udp`.
@tool capture id=ipv6
@quiz
? What does the next-header field of the IPv6 header contain in packet 10?
+ Hop-by-Hop (0)
- UDP (17)
- Fragment (44)
- ICMPv6 (58)
= The chain begins with the hop-by-hop options.
?order Put the headers of packet 10 in order.
+ IPv6
+ Hop-by-Hop Options
+ Fragment
+ UDP
= Each one names its successor.
? What is the content of this packet?
+ The first part of a DNS answer
- A ping reply
- A router advertisement
- A web page
= UDP with source port 53, offset 0, more fragments follow.
? Who divided this packet?
+ The sender, the DNS server
- The router fe80::1
- The switch
- The receiver
= Routers do not fragment in IPv6.
? The second fragment does not arrive. What happens?
+ The host cannot reassemble the answer and asks again after a timeout
- The router sends it again
- The host uses the first half
- The TTL is increased
= Without all fragments the entire packet is lost.

%% neighbor-discovery | Neighbor Discovery | What replaced ARP.
== ns-na-dad | Finding neighbours and checking addresses | 13
@goals
- Trace a resolution using solicited-node multicast
- Explain when an address may be used
- Read the states of the neighbour cache
@terms
- Neighbor Solicitation (NS): ICMPv6 type 135, “who has this address?”
- Neighbor Advertisement (NA): ICMPv6 type 136, “I do, my MAC address is …”
- DAD: Duplicate Address Detection, the check before use
- Neighbour cache: mapping of IPv6 to MAC addresses
@theory
### The question to a small group
A wants to send to `2001:db8:1::b`. The process is similar to ARP, but in a better form:

::seq id=ndp | Step through the process. Then switch host B off.

1. A calculates B’s solicited-node group `ff02::1:ff00:b`.
2. A sends an **NS** to this group, with its own MAC address enclosed.
3. B answers with an **NA** directly to A.

Because NS and NA are ICMPv6 packets and not a protocol of their own, they pass the same filters, logs and tools as everything else. All of them carry the **hop limit 255**. If a packet arrives with less, it has crossed a router and cannot come from a neighbour: it is discarded. This simple trick keeps attackers out from outside.
### Checking before using
Before a host uses an address, it asks for *itself*: an NS with the source `::` and its own future address as the target. Silence for about one second → the address is free. If somebody answers, it is **not used**, and the system reports a duplicate. In IPv6 this check is mandatory for every unicast address, even manually entered ones.
### The states in the cache
| State | Meaning |
|---|---|
| INCOMPLETE | request sent, no answer yet |
| REACHABLE | confirmed within the last 30 seconds or so |
| STALE | known, but not confirmed recently: normal |
| DELAY / PROBE | is being checked again |
| FAILED | nobody answered |

View: `ip -6 neigh` on Linux, `netsh interface ipv6 show neighbors` on Windows. STALE is not a fault, but the normal state of rest.
@example The virtual machine twins
Two virtual machines were cloned, including their fixed IPv6 address. The second one starts and shows the address with the note `dadfailed tentative`. It is not used. With IPv4 the same situation would have led to an hour of jumping connections. Here the second machine simply stays offline at this address, and the note names the reason.
@check
?order Put the resolution of an IPv6 address in order.
+ Calculate the solicited-node group
+ Send a Neighbor Solicitation to the group
+ Target answers with a Neighbor Advertisement
+ Enter the MAC address in the cache
= The group replaces the broadcast.
? How do you recognise an NS that serves duplicate address detection?
+ The source address is ::
- The hop limit is 1
- It is sent to ff02::2
- It has type 136
= The host does not have a valid address yet.
? A neighbour is shown as STALE. What do you do?
+ Nothing, this is normal; it is checked at the next use
- Delete it immediately
- Restart the switch
- Replace the cable
= Only FAILED means that nobody answered.

== router-advertisements | Router advertisements | 13
@goals
- Read prefix, lifetime and flags
- Explain how a host obtains its gateway
- Recognise a rogue router
@terms
- Router Solicitation (RS): type 133, a host asks for routers
- Router Advertisement (RA): type 134, a router announces itself and the prefix
- Lifetime: how long the router or prefix may be used
- Router preference: low, medium or high
@theory
### The router introduces itself
In IPv4 the DHCP server says who the gateway is. In IPv6 the **router does so itself**. It sends a **Router Advertisement** to `ff02::1` every few minutes, and immediately when a host asks with a **Router Solicitation**. Important contents:

| Field | Meaning |
|---|---|
| Source address | the link-local address of the router = the gateway |
| Router lifetime | how long it may be used as a gateway; 0 = not at all |
| M flag | obtain addresses by DHCPv6 |
| O flag | obtain other settings by DHCPv6 |
| Prefix + A flag | form an address from this prefix yourself |
| Prefix + L flag | this prefix is on this link |
| MTU, DNS server (RDNSS) | further settings |

The gateway therefore *never* comes from DHCPv6. Anyone who installs only a DHCPv6 server and expects a gateway waits in vain.
### Trust on a shared cable
Every host believes every RA. That makes setup easy and creates a weakness: any device on the link can pose as a router. Often without evil intent, for example a Windows PC with shared Internet access or a router connected the wrong way round. Hosts then form additional addresses and send their traffic to the wrong place. With *preference high* the wrong router even wins over the right one.

The remedy is **RA Guard** on the switch: router advertisements are only permitted on the port of the real router.
### Looking at it
`ip -6 route` shows the gateway with the note `proto ra`. If there are *two* default routes with different fe80 addresses, ask whether you really have two routers.
@example Slow since Tuesday
Since Tuesday some PCs in one department have been slow. Each of them shows a second global address from an unknown prefix and a second gateway. The gateway’s MAC address leads to a colleague’s notebook with Internet sharing switched on. It announces a prefix through a slow tunnel. Notebook off, two hours later RA Guard is active on all access ports.
@check
? From where does an IPv6 host receive its default gateway?
+ From a Router Advertisement
- From DHCPv6 :: DHCPv6 has no option for it.
- From DNS
- From the switch
= The router announces itself.
? What does a router lifetime of 0 mean?
+ Do not use this router as a default gateway
- Use it forever
- The router has just started
- The prefix is invalid
= This is how a router says goodbye, or announces only a prefix.
? What does RA Guard do?
+ It lets router advertisements through only on defined switch ports
- It encrypts router advertisements
- It replaces the router
- It assigns addresses
= Other ports are not allowed to play router.

== challenge | Challenge: the rogue router | 11
@text
In the capture, a host joins the network. The known router is fe80::1 with the MAC address 02:00:5E:00:00:01. Examine all router advertisements (`icmpv6.type == 134`) and what follows.
@tool capture id=ipv6
@quiz
?input In which packet does the rogue router appear?
+ 8
= Source fe80::bad with another MAC address.
? Why will the host prefer this router?
+ It announces itself with the preference “High”
- It has the shorter address
- It came first
- Its hop limit is larger
= The regular router has the preference “Medium”.
?input Which prefix does the rogue router announce? (with /64)
+ 2001:db8:bad::/64
= The host forms an additional address from it.
? What does packet 9 prove?
+ The host accepts the prefix and is checking a new address from it
- The host rejects the prefix
- The host is asking for its gateway
- The rogue router leaves the network
= Duplicate address detection for 2001:db8:bad::a.
? What stops this permanently?
+ RA Guard on the access ports
- A longer prefix
- Switching off multicast
- A static ARP entry
= Router advertisements are then only accepted from the router’s port.
? What do you do immediately?
+ Find the switch port of the MAC address 02:00:5E:00:00:66 and disconnect it
- Restart all PCs
- Block ICMPv6 completely :: Then the real router would also fall silent, and no neighbour could be found.
- Change the DNS server
= From the MAC address through the MAC table to the port.

%% slaac-dhcpv6 | SLAAC and DHCPv6 | Automatic configuration, two philosophies.
== slaac-privacy | Stateless autoconfiguration and privacy | 13
@goals
- Derive how a host builds its address
- Convert a MAC address to EUI-64
- Explain temporary addresses and their effect on logs
@terms
- SLAAC: Stateless Address Autoconfiguration
- Interface ID: the last 64 bits of the address
- EUI-64: interface ID derived from the MAC address
- Temporary address: random address that changes regularly
@theory
### Prefix plus something of one’s own
With **SLAAC** the router supplies the first 64 bits, the host the other 64. No server keeps a list; that is what *stateless* means. With 2⁶⁴ possibilities a collision is practically impossible, and duplicate address detection checks nonetheless.

::seq id=slaac | Follow the start of a host. Switch the flags and see who supplies the address.
### Where do the last 64 bits come from?
**Formerly: EUI-64.** The MAC address is cut in the middle, `ff:fe` is inserted, and the seventh bit is flipped:

```
MAC          00:1a:2b:3c:4d:5e
insert       00:1a:2b:ff:fe:3c:4d:5e
flip bit 7   02:1a:2b:ff:fe:3c:4d:5e
ID           21a:2bff:fe3c:4d5e
```

The disadvantage: the same laptop has the same last 64 bits in every network in the world. It could be tracked everywhere.

**Today: random.** Current systems form a *stable* random ID per network. It stays the same in the same network, but is different elsewhere. In addition there are **temporary addresses** for outgoing connections, which usually change daily and are valid for a week.
### And who was that?
For administrators this has consequences. With DHCP a server knows who had which address. With SLAAC nobody knows. If you need to assign an address to a device weeks later, you have to collect the neighbour table of the routers regularly, or use 802.1X with accounting. Consider this *before* the first enquiry.

For servers, use fixed addresses such as `::10` or `::443`: short, documented, without temporary addresses.
@example The enquiry about last Thursday
A security system reports suspicious traffic from `2001:db8:4:20:9c1f:44e2:7a10:3b5d`, last Thursday. Today no device has this address. DHCP logs? There are none, as the network uses SLAAC. Since the routers’ neighbour tables are collected every five minutes, the MAC address, switch port and laptop can still be determined.
@check
? What does the router contribute to an SLAAC address?
+ The prefix, the first 64 bits
- The complete address
- The interface ID
- The MAC address
= The host forms the rest itself.
?input Which characters does EUI-64 insert into the middle of the MAC address? (form xx:xx)
+ ff:fe
= 48 bits become 64.
? Why do current systems no longer use EUI-64 addresses for browsing?
+ They would make the device recognisable in every network
- They are too short
- Routers no longer support them
- They are always occupied twice
= The last 64 bits would be the same everywhere.
@practice Calculate EUI-64 | ipv6 addr=fe80::1 prefix=64 mac=00:1A:2B:3C:4D:5E
Enter MAC addresses and observe the interface ID.
?input Which link-local address results from the MAC address 02:00:5E:00:00:0A?
+ fe80::5eff:fe00:a
= The flipped bit turns 02 into 00.
? Which bit is flipped in the conversion?
+ The seventh bit of the first byte
- The last bit of the address
- The first bit
- None
= It is the bit that says “globally unique”.

== dhcpv6-modes | Stateless and stateful DHCPv6 | 12
@goals
- Combine the M and O flags correctly
- Choose an assignment method for a network
- Name differences between DHCPv4 and DHCPv6
@terms
- Stateless DHCPv6: supplies only settings such as DNS, no addresses
- Stateful DHCPv6: assigns addresses and keeps a list
- DUID: identifier with which a client logs in to DHCPv6
@theory
### Three models
The router says in its RA how things are done:

| Model | A | M | O | Address from | DNS from |
|---|---|---|---|---|---|
| SLAAC only | 1 | 0 | 0 | host itself | RA (RDNSS) |
| SLAAC + stateless DHCPv6 | 1 | 0 | 1 | host itself | DHCPv6 |
| Stateful DHCPv6 | 0 | 1 | (1) | DHCPv6 server | DHCPv6 |

If you set M = 1 and leave A = 1, a host gets *both*: an address from DHCPv6 and one formed by itself. That is a popular surprise. Whoever wants only assigned addresses must switch **A off**.
### What is different from IPv4
- Messages: **S**olicit, **A**dvertise, **R**equest, **R**eply (SARR instead of DORA).
- Ports: client UDP 546, server UDP 547.
- The client uses its link-local address from the start and asks the group `ff02::1:2`.
- The client is identified by a **DUID**, not by the MAC address. Existing reservation lists cannot simply be adopted.
- **No gateway** via DHCPv6. The RA remains necessary in every case.
### Which model?
**Android supports no stateful DHCPv6.** If you use it as the only method, all Android phones remain without an IPv6 address. That is why SLAAC is the right choice for Wi-Fi with private devices. In server networks people use fixed addresses, and in office networks with a duty to provide evidence stateful DHCPv6 is common, provided that all devices support it.
@example The phones stay outside
A university switches its Wi-Fi to stateful DHCPv6 so that every address can be traced. Laptops work. Android phones have only IPv4 and are slower on some services. After two weeks of complaints, the A flag is switched on again, and tracing is done by collecting neighbour tables.
@check
? RA with A = 1, M = 0, O = 1. What does the host do?
+ It forms its address itself and obtains DNS via DHCPv6
- It obtains the address via DHCPv6
- It gets no address
- It uses IPv4 only
= Stateless DHCPv6 only supplies the additional settings.
? You want only assigned addresses. Which flags?
+ A = 0, M = 1
- A = 1, M = 1 :: Then the host additionally forms an address of its own.
- A = 1, M = 0
- A = 0, M = 0
= Both must be set accordingly.
? Why does stateful DHCPv6 not suffice without a router advertisement?
+ DHCPv6 does not transmit a default gateway
- DHCPv6 only works with ARP
- The server would not find the client
- It does suffice
= The gateway is always learned from the RA.

== challenge | Challenge: three subnets, three methods | 10
@text
A company introduces IPv6 in three networks:

1. **Guest Wi-Fi**: any device, no evidence required beyond the login portal.
2. **Office LAN**: company PCs with Windows only; every address must be assigned to a device by a central list.
3. **Servers**: 25 machines, addresses appear in firewall rules and DNS.
@quiz
?match Assign the method.
+ Guest Wi-Fi -> SLAAC with DNS in the router advertisement
+ Office LAN -> Stateful DHCPv6 with A = 0 and M = 1
+ Servers -> Static addresses
= Devices, evidence and rules decide.
? Why is stateful DHCPv6 wrong for the guests?
+ Android devices would receive no IPv6 address
- It is not encrypted
- It needs a public IPv4 address
- The access point does not support multicast
= Android supports only SLAAC.
? In the office LAN the PCs unexpectedly have two global addresses. What was forgotten?
+ Switching off the A flag in the router advertisement
- The DNS server
- The gateway in DHCPv6
- The link-local address
= With A = 1 hosts additionally form addresses themselves.
? In the server network, should router advertisements be switched off completely?
+ They can remain without the A flag; servers then have a fixed address and may learn the gateway, or it is entered statically
- They must be switched off, otherwise servers lose their address
- They are not possible there
- They must have M = 1
= Without the A flag no additional addresses arise.

%% ipv6-subnetting | Subnetting IPv6 | Planning without scarcity.
== why-64-and-48 | /64 for every LAN, /48 for every site | 13
@goals
- Justify the standard size of a LAN prefix
- Encode site and function in the subnet ID
- Count subnets for a given prefix
@terms
- Subnet ID: the bits between the assigned prefix and the /64
- Nibble boundary: prefix length divisible by four
- Site prefix: usually /48, 65,536 subnets
@theory
### A LAN is a /64
In IPv4 you calculate how many hosts fit. In IPv6 every LAN gets a **/64**, no matter whether there are 3 or 3,000 devices. Reasons:

- SLAAC requires exactly 64 bits for the interface ID.
- Nobody ever has to enlarge a subnet again.
- An attacker cannot scan 2⁶⁴ addresses. At a million per second it would take over 500,000 years.

“What a waste” is the reflex of anyone who has learned IPv4. The number of *hosts* does not matter; the number of *subnets* does, and there are plenty of those too.

Exceptions: links between two routers are often assigned a **/127** to prevent certain attacks, and loopback addresses a **/128**. You reserve a /64 for each anyway.
### The subnet ID
You typically receive a **/48**. Between 48 and 64 there are 16 bits, precisely **one group** that you may design freely:

```
2001:db8:42 : SSSS : interface ID
 your /48    subnet      /64
```

65,536 subnets, and each one can be read as four hexadecimal digits. Give the digits a meaning:

| Digit | Meaning | Example |
|---|---|---|
| 1 | site | 3 = Ganja |
| 2 | function | 2 = phones |
| 3–4 | serial number or VLAN | 10 |

`2001:db8:42:3210::/64` = Ganja, phones, network 10. Site 3 in total: `2001:db8:42:3000::/52`. Function “phones” at all sites cannot be a single prefix; if firewall rules by function are more important to you, swap the first two digits.
### Stay on the boundaries
Divide only at multiples of four: /48, /52, /56, /60, /64. Then every boundary lies between two digits, and nobody has to calculate. The space is there; use it for readability.
@example Reading instead of calculating
At 2 a.m. the monitoring reports trouble with `2001:db8:42:3210::25`. The person on duty reads: site 3, function 2, network 10. A phone in Ganja. No table, no subnet calculator. A colleague in another company with addresses assigned consecutively first opens a spreadsheet.
@check
?input How many /64 subnets does a /48 contain?
+ 65536
+ 65,536
= 2¹⁶.
? How large do you plan the subnet for a LAN with 12 devices?
+ /64
- /124 :: SLAAC would not work, and nothing is gained.
- /28
- /48
= The size of a LAN does not depend on the number of devices.
?input Site 3 uses all subnets 3000 to 3fff of 2001:db8:42::/48. Which prefix length summarises them?
+ /52
= One digit = 4 bits after /48.

== prefix-delegation | Prefix delegation | 11
@goals
- Follow how a home router obtains its prefix
- Explain what happens when the prefix changes
- Judge which prefix size a customer needs
@terms
- Prefix delegation (DHCPv6-PD): a router requests a whole prefix from another router
- Requesting router: usually the customer’s router
- Dynamic prefix: a prefix that may change after reconnecting
@theory
### Not one address, but a block
In IPv4 the home router receives *one* address and hides everybody behind it with NAT. In IPv6 it asks for a **prefix**: “please give me a /56”. This is **DHCPv6 prefix delegation**.

1. The router connects to the provider and gets an address for the WAN side.
2. It sends a DHCPv6 request for a prefix (option IA_PD).
3. The provider assigns, for example, `2001:db8:77:1a00::/56` and sets a route for it to this customer.
4. The router divides this into /64 networks: `:1a00::/64` for the LAN, `:1a01::/64` for guests …
5. In each LAN it sends router advertisements with the respective /64.

All devices have global addresses. No translation is needed any more.
### How large?
| Prefix | Subnets | Suitable for |
|---|---|---|
| /64 | 1 | too small: no guest network possible |
| /60 | 16 | minimum for households |
| /56 | 256 | common for households |
| /48 | 65,536 | companies |

If a provider offers only a single /64, the customer cannot separate the guest network from the LAN. This is a mistake by the provider, not economy.
### If the prefix changes
Many providers assign a *new* prefix after each reconnection. Then all addresses in the home change. For browsing this does not matter. For an address of a NAS in DNS it does. Remedies: a fixed prefix (often only for business customers), additional **ULA** addresses internally, and dynamic DNS for the outside.

A bad moment: the router restarts and forgets the old prefix without withdrawing it. Devices keep using old addresses until their lifetime expires. Good routers announce the old prefix with lifetime 0.
@example Working until the power cut
A small company operates a NAS over IPv6 with a DNS entry. After a power cut nobody reaches it from outside. The router received a new /56. Internally it still works, since a ULA address is used there. The provider assigns a fixed prefix for a small fee, and the DNS entry is changed one last time.
@check
? What does a home router receive through prefix delegation?
+ A whole prefix that it divides into /64 networks
- One single address for NAT
- A list of DNS names
- The MAC address of the provider
= The router is responsible for several subnets.
?input How many /64 networks does a /56 contain?
+ 256
= 2⁸.
? Why does it make sense to use ULA in addition when the provider’s prefix changes?
+ Internal addresses remain the same
- ULA is faster
- ULA is routed on the Internet
- Because global addresses are forbidden internally
= Internal services do not depend on the provider.

== challenge | Challenge: a university with a /48 | 12
@text
A university receives 2001:db8:500::/48. It has 9 faculties and up to 6 central facilities. Each faculty has several buildings (at most 14), and each building needs networks for staff, students, laboratories, phones, management and others. Every faculty is to administer its own block and be summarisable in one route.
@quiz
? Which structure for the four digits of the subnet ID is best?
+ Faculty – building – network (two digits)
- Consecutive numbers in the order of requests
- Building – faculty – random – random
- The number of students in decimal
= The first digit gives one prefix per faculty, 16 values are enough for 9 + 6.
?input Which prefix length does a faculty block have?
+ /52
= 48 + 4.
?input How many /64 networks does each building have at its disposal?
+ 256
= Two hexadecimal digits.
?input Faculty 4, building b, network 20. Write the /64 prefix in short form with prefix length.
+ 2001:db8:500:4b20::/64
= The fourth group is 4 b 20.
?input What is the summary route of faculty 4?
+ 2001:db8:500:4000::/52
= All subnets from 4000 to 4fff.
? A colleague suggests /120 for a laboratory with 200 devices, “so that nothing is wasted”. Answer?
+ /64: SLAAC needs it, and there is no scarcity
- /120 is ideal
- /96 as a compromise
- /48 for the laboratory
= Calculating hosts is a habit from IPv4.

%% ipv6-routing | Routing IPv6 | Familiar principles, new details.
== static-and-dynamic | Static routes and dynamic protocols | 13
@goals
- Configure routes with global and link-local next hops
- Compare OSPFv3 and MP-BGP to their IPv4 forms
- Read an IPv6 routing table
@terms
- ::/0: the IPv6 default route
- OSPFv3: OSPF for IPv6
- MP-BGP: BGP with extensions for several address families
@theory
### Same logic
Longest prefix match, next hop, metric: everything stays the same. On most routers, forwarding of IPv6 must first be switched on:

```
ipv6 unicast-routing
interface g0/0
 ipv6 address 2001:db8:1::1/64
ipv6 route 2001:db8:2::/64 2001:db8:12::2
ipv6 route ::/0 2001:db8:12::2
```

`::/0` is the default route, the counterpart of 0.0.0.0/0. If `ipv6 unicast-routing` is missing, the router itself has addresses and answers pings, but it forwards nothing and sends no router advertisements. That is the most common mistake in the first laboratory.
### Next hop: link-local
Routing protocols use link-local addresses as next hop. That works because the neighbour is always on the same link. For a static route you must then name the interface:

```
ipv6 route 2001:db8:2::/64 g0/1 fe80::2
```

Without `g0/1`, the router would not know where fe80::2 is to be found: this address could exist on every link.
### Dynamic protocols
| IPv4 | IPv6 | Remarks |
|---|---|---|
| OSPFv2 | OSPFv3 | separate process, neighbours over link-local addresses, router ID remains 32 bits |
| IS-IS | IS-IS | carries both protocols in one process |
| BGP | MP-BGP | one session can transport both address families |

The **router ID** of OSPFv3 is still written like an IPv4 address (1.1.1.1). If a router has no IPv4 address, you must set it by hand; otherwise OSPFv3 does not start.
### Back and forth
IPv6 needs routes in both directions as well. The old rule remains: if the way there works and nothing comes back, look at the far side.
@example The mute router
A lab setup: PC1 – R1 – R2 – PC2, all addresses correct, all routes entered. PC1 pings R1 successfully and R2 not. R1’s configuration lacks `ipv6 unicast-routing`. R1 receives the packet for R2, is not its destination, and does not forward because forwarding is switched off. One line, and everything runs.
@check
?input How is the IPv6 default route written?
+ ::/0
= Prefix length 0 matches everything.
? Why must the interface be stated for a link-local next hop?
+ fe80 addresses are only unique on one link
- Link-local addresses change every second
- For encryption
- Because OSPFv3 requires it
= The same address may exist on several links.
? A router has IPv6 addresses, answers pings, but forwards nothing. What is probably missing?
+ ipv6 unicast-routing
- A default gateway on the router
- ARP
- A broadcast address
= Forwarding must be activated.

== first-hop-redundancy | When the gateway fails | 11
@goals
- Explain how gateways are backed up in IPv6
- Compare router advertisements with HSRP and VRRP
- Predict the interruption for hosts
@terms
- First-hop redundancy: a second gateway takes over if the first fails
- VRRPv3 / HSRPv2: protocols for a shared virtual gateway address, also for IPv6
- NUD: Neighbor Unreachability Detection, the host notices a dead neighbour
@theory
### Built-in redundancy
Two routers on one LAN may both send router advertisements. Hosts then know two gateways. If one fails, a host notices this by itself: **Neighbor Unreachability Detection** checks whether a neighbour that is currently in use still confirms. If not, the host changes to the other router.

This works without any additional protocol. But it takes a while: about 40 seconds in the unfavourable case with default values. For browsing this is annoying, for telephone calls it is a disconnection.
### Preference
With the *router preference* (low, medium, high) you define which router is normally used. If the main router withdraws in an orderly way, it sends an RA with **lifetime 0**, and all hosts change immediately. With a sudden power failure there is no such farewell.
### Virtual gateways
If it has to be faster, the same means as in IPv4 help: **VRRPv3** or HSRP version 2. Two routers share a virtual link-local address, such as fe80::1, with a virtual MAC address. Router advertisements are sent with this address as their source. If the active router fails, the second one takes over address and MAC address. Hosts notice nothing; the interruption lasts between under a second and about three seconds, depending on the timers.

| | RA only | VRRPv3/HSRP |
|---|---|---|
| Effort | none | configuration on both routers |
| Interruption | up to about 40 s | about 1–3 s |
| Host involved | yes | no |

For an office without telephony the first method may suffice; for networks with voice, take the second.
@example Forty seconds of silence
In a test, the main router of an office is unplugged. Web pages hang for a good half minute, two phone calls break off. Afterwards everything works via the second router. For the management that is “a failure”, although the redundancy worked. With VRRPv3 the same test takes two seconds, and no call is lost.
@check
? How does a host notice, without VRRP, that its IPv6 gateway has failed?
+ By Neighbor Unreachability Detection
- By a broadcast from the switch
- By DNS
- It does not notice it at all
= It checks whether the neighbour in use still confirms.
? What does a router send if it leaves in an orderly manner?
+ A router advertisement with lifetime 0
- A TCP reset
- A DHCP release
- Nothing
= All hosts remove it as a gateway immediately.
? Why use VRRPv3 although RA already offers redundancy?
+ Because the changeover is considerably faster and invisible to hosts
- Because RA does not work with two routers
- Because it encrypts
- Because IPv6 requires it
= A second instead of half a minute.

== challenge | Challenge: connect three sites | 12
@text
Three sites are connected in a line: A – B – C.

```
A: LAN 2001:db8:a::/64    link to B: 2001:db8:ab::1/127 (A) … ::0 (B)
B: LAN 2001:db8:b::/64    link to C: 2001:db8:bc::1/127 (C) … ::0 (B)
C: LAN 2001:db8:c::/64

Routes on A:  ::/0 → 2001:db8:ab::
Routes on B:  2001:db8:a::/64 → 2001:db8:ab::1
Routes on C:  ::/0 → 2001:db8:bc::
```
All routers have IPv6 forwarding switched on.
@quiz
? A host at A pings a host at C. How far does the packet get?
+ To router B, which has no route to 2001:db8:c::/64
- To the host at C, but no reply comes
- It does not leave A
- To router C, which discards it
= A sends everything to B; B only knows A and its own networks.
?input Which destination prefix is missing in B’s table?
+ 2001:db8:c::/64
= C’s LAN.
?input Which next hop must this route have?
+ 2001:db8:bc::1
= C’s address on the link.
? Why does C manage with a single default route?
+ Everything not local lies behind B
- C is not a real router
- IPv6 needs no routes
- C learns the rest by RA
= A site with only one exit needs one route.
? After the correction, ping works from A to C, but large downloads hang. What do you check?
+ Whether ICMPv6 Packet Too Big is filtered along the way
- Whether ARP is active
- Whether the LANs are /48
- Whether broadcast is permitted
= Small packets pass, large ones do not: path MTU.

%% transition | Coexistence and Transition | Two protocols side by side.
== dual-stack | Dual stack and Happy Eyeballs | 12
@goals
- Predict which protocol a client will choose
- Explain how Happy Eyeballs conceals faults
- Estimate the double operating effort
@terms
- Happy Eyeballs: client tries IPv6 and IPv4 almost simultaneously and takes the faster one
- Dual stack: both protocols are active in parallel
@theory
### Which one is chosen?
A dual-stack client asks DNS for **A** and **AAAA**. If both exist, it prefers IPv6. In the past that had an unpleasant effect: if IPv6 was broken somewhere on the way, the browser waited 20 seconds or more before trying IPv4.

**Happy Eyeballs** (RFC 8305) solved this:

1. Send both DNS queries.
2. Start the connection over IPv6.
3. If it is not established after about 250 ms, *additionally* start IPv4.
4. Whoever is ready first wins; the other connection is dropped.

The user no longer notices a broken IPv6.
### The dark side
Neither do you. Broken IPv6 can remain undiscovered for months, because everything “works”: each connection just takes a quarter of a second longer. Programs without Happy Eyeballs, such as many command-line tools, backup software or mail servers, hang nonetheless. Therefore monitor **both protocols separately**: one test with IPv4 only, one with IPv6 only.
### Double work
Dual stack means two address plans, two routing tables, two sets of firewall rules, two sources of faults. The rule that is forgotten in IPv6 is the open door. That is why the goal for new networks is increasingly **IPv6 only** with translation at the edge: one protocol inside, and the old Internet can still be reached.

Until then: every rule, every monitoring check and every change always for both protocols. A template that contains both prevents forgetting.
@example Quarter of a second
Staff call the intranet “somehow sluggish”. Every page consists of files from eight servers, and at each first contact 250 ms are lost. The capture shows: SYN over IPv6 without an answer, 250 ms later SYN over IPv4 with an answer. A firewall rule for IPv6 had been missing since the last changeover. Nobody had received an error message.
@check
? Both A and AAAA exist, IPv6 works. What does the browser take?
+ IPv6
- IPv4
- Both, half of the packets each
- The one with the shorter address
= IPv6 gets a head start.
? Why does Happy Eyeballs make troubleshooting harder?
+ It conceals a broken IPv6 behind a small delay
- It switches off IPv4
- It encrypts DNS
- It changes addresses
= Everything works, only a little slower.
? How do you monitor a dual-stack server properly?
+ With separate checks for IPv4 and IPv6
- With one check by name :: This tests only the protocol that is chosen.
- Only over IPv4
- Only by ping to the gateway
= Otherwise the failure of one protocol stays hidden.

== nat64-and-tunnels | NAT64, DNS64 and tunnels | 13
@goals
- Trace an IPv6-only client reaching an IPv4 server
- Judge when a tunnel is acceptable
- Convert an IPv4 address into the NAT64 form
@terms
- NAT64: translates IPv6 packets into IPv4 packets and back
- DNS64: creates AAAA records for names that only have A records
- 64:ff9b::/96: well-known prefix for NAT64
- Tunnel: IPv6 packets are transported inside IPv4 packets, or vice versa
@theory
### An IPv6-only client and an old server
The client has only IPv6; the server `shop.example` has only the IPv4 address 198.51.100.7. Two helpers cooperate:

1. The client asks for the AAAA record.
2. The **DNS64** server finds only an A record. It *builds* an AAAA: prefix `64:ff9b::/96` plus the IPv4 address in hexadecimal: 198.51.100.7 → c6.33.64.07 → `64:ff9b::c633:6407`.
3. The client sends its packet to this address.
4. The route for 64:ff9b::/96 leads to the **NAT64** device. It reads the last 32 bits, builds an IPv4 packet and sends it to 198.51.100.7.
5. The reply is translated back.

Many mobile networks have worked like this for years. The user notices nothing.

**The limit**: applications that contain an IPv4 address as a number, without DNS. For them there is an additional translator on the phone (464XLAT).
### Tunnels
If a section of the route only knows one protocol, the other can be packed inside: `6in4` transports IPv6 in IPv4 (protocol number 41). It costs 20 bytes per packet, therefore the MTU is 1480.

A **configured** tunnel between two known endpoints is an acceptable bridge, for instance to a branch whose provider does not offer IPv6. **Automatic** tunnels such as 6to4 or Teredo are obsolete: unreliable, slow and a security risk, since they bypass filters. Switch them off and block protocol 41 at the edge if you do not use it.
### Order of preference
Native before translation, translation before tunnel. A tunnel always gets an end date.
@example Phone without IPv4
A user’s phone has only the address `2001:db8:900::5`. Nevertheless they open the page of a small club whose server speaks only IPv4. The provider’s DNS returns `64:ff9b::cb00:710a`. This contains 203.0.113.10. Somewhere in the provider’s network, the packet changes its protocol. The club’s server sees a visitor from the provider’s IPv4 address and knows nothing about IPv6.
@check
?input Which IPv4 address is contained in 64:ff9b::c633:6407?
+ 198.51.100.7
= c6 = 198, 33 = 51, 64 = 100, 07 = 7.
? What does DNS64 do?
+ It creates an AAAA record from an A record if no real one exists
- It translates packets
- It encrypts DNS
- It assigns addresses
= NAT64 translates the packets, DNS64 the names.
? Which tunnel is acceptable?
+ A configured 6in4 tunnel to a branch until its provider offers IPv6
- Automatic 6to4 on all PCs
- Teredo through the firewall
- Any tunnel that users set up themselves
= Known endpoints, known purpose, limited in time.

== challenge | Challenge: choose a strategy | 10
@text
A company with 40 sites plans the transition:

- **Headquarters**: newly built, all devices from this year, 2,000 workplaces, private IPv4 space nearly exhausted.
- **30 branches**: provider offers IPv4 and IPv6.
- **9 branches**: provider offers only IPv4 until the end of next year.
- **Production**: 300 machines with software that contains fixed IPv4 addresses, in use for another 15 years.
@quiz
?match Which approach suits which area?
+ Headquarters clients -> IPv6 only with NAT64/DNS64
+ 30 branches -> Dual stack
+ 9 branches -> Configured tunnel until the provider offers IPv6
+ Production -> Remain on IPv4, separated, with controlled access
= There is no single answer for everything.
? Why does DNS64 not help the machines in production?
+ They use fixed IPv4 addresses and ask no DNS
- They are too slow
- DNS64 only works with Wi-Fi
- They have no MAC addresses
= DNS64 only takes effect if a name is resolved.
? What must be done for every firewall rule during the transition?
+ Define it for both protocols
- Only for IPv4
- Only for IPv6
- Delete it
= A forgotten IPv6 rule is a gap or a fault.
? How do you notice that IPv6 has failed in a branch, although nobody complains?
+ By separate monitoring over IPv6
- By a phone call
- By the MAC table
- Not at all, it does not matter
= Happy Eyeballs conceals the failure.

%% ipv6-security-ops | Operating IPv6 Safely | The protocol you did not know was on.
== firewalling-icmpv6 | Firewalling ICMPv6 and first-hop security | 13
@goals
- Permit what is required and nothing more
- Explain RA guard and ND inspection
- Replace the accidental protection of NAT with rules
@terms
- Stateful inspection: only replies to one’s own connections are allowed in
- ND inspection: the switch checks neighbour messages against known mappings
- First-hop security: protection against forged messages on the access link
@theory
### No NAT, no protection?
“Without NAT every PC is exposed to the Internet.” Wrong. NAT’s protection consists in the fact that unsolicited packets find no entry. A **stateful firewall** does exactly the same with one rule: *permit outgoing connections and their replies, block everything else incoming*. This rule belongs on every IPv6 router. Global addresses mean addressable, not accessible.
### ICMPv6: which must pass?
Blocking everything breaks IPv6. RFC 4890 recommends:

| Type | Name | Through the firewall | On the link |
|---|---|---|---|
| 1 | Destination unreachable | permit | permit |
| 2 | Packet too big | **permit, always** | permit |
| 3 | Time exceeded | permit | permit |
| 4 | Parameter problem | permit | permit |
| 128/129 | Echo | your decision | permit |
| 133–136 | RS, RA, NS, NA | never forwarded | **permit, always** |
| 137 | Redirect | block | mostly block |

Types 133–136 must work *at the firewall’s own interface*; otherwise it cannot find its neighbours.
### Dangers on the link
On the local link, IPv6 has the same weaknesses as ARP and DHCP: anyone can claim anything. The countermeasures are on the switch:

- **RA Guard**: router advertisements only from the router port
- **DHCPv6 Guard**: server replies only from the server port
- **ND inspection / source guard**: only known pairs of address and MAC address

Clever attackers hide RAs behind extension headers. Good switches discard neighbour messages that contain such headers.
@example Tightened too much
After a security course, an administrator blocks “all ICMPv6” on the firewall’s inside interface. Within a minute IPv6 is dead: the firewall can no longer answer neighbour solicitations, and nobody finds its MAC address. In IPv4 the same rule would only have prevented ping, since ARP is not part of ICMP. In IPv6, ICMP is the foundation.
@check
? What replaces the side effect of NAT, that nobody gets in uninvited?
+ A stateful firewall that only lets in replies
- A shorter prefix
- Temporary addresses
- Nothing can replace it
= The same protection, but by intention instead of as a by-product.
? Which ICMPv6 message must always pass through the firewall?
+ Packet too big
- Router advertisement
- Redirect
- Neighbor solicitation :: Only valid on the link, never forwarded.
= Without it, large packets vanish.
? A PC pretends to be a router. Which function on the switch prevents this?
+ RA Guard
- STP
- Port mirroring
- Autonegotiation
= RAs are only accepted from the router port.

== dual-stack-faults | Troubleshooting dual-stack faults | 12
@goals
- Prove which protocol is failing
- Apply a fixed order of tests
- Recognise typical symptoms of IPv6 faults
@terms
- Protocol isolation: testing with only one protocol
- Black hole: packets vanish without an error message
@theory
### First separate
If a name works “sometimes” or “slowly”, clarify the protocol first:

```
ping -4 www.example.com        ping -6 www.example.com
curl -4 https://www.example.com    curl -6 https://www.example.com
```

If one of the two fails, you have halved the search area. Never skip this step: nearly all wasted hours with dual stack arise because somebody examines IPv4 while the fault lies in IPv6.
### Then from bottom to top
1. **Own address**: `ip -6 addr`. Only fe80 → no RA arrives. Look at the router and RA Guard.
2. **Gateway**: `ping -6 fe80::1%eth0`. No answer → link, filter, neighbour discovery.
3. **Router**: ping a global address outside, by number.
4. **Name**: `nslookup -type=AAAA`. Is the entry correct, is it perhaps outdated?
5. **Size**: `ping -6 -s 1452` (1500 bytes in total). Small yes, large no → path MTU, Packet Too Big blocked.
6. **Service**: does the server listen on IPv6 at all? `ss -tln` shows `[::]:443` or only `0.0.0.0:443`.
### Typical pictures
| Symptom | Suspicion |
|---|---|
| Everything a little sluggish, no errors | IPv6 broken, Happy Eyeballs switches over |
| Home page yes, large pages no | Packet Too Big filtered |
| Only some PCs affected, two gateways | rogue router advertisement |
| Works by address, not by name | old AAAA record |
| Server reachable over IPv4 only | service listens only on IPv4, or a rule is missing |

“Switch off IPv6” removes the symptom and leaves the cause. As an emergency measure on one host it is tolerable, as a solution it is not.
@example The forgotten record
The web server was moved. The A record was updated, the AAAA record not. Most users notice nothing, as the old address no longer answers and their browsers switch to IPv4 after 250 ms. The mail server of a partner, however, tries IPv6 for minutes and gives up. Two weeks later the partner calls. `curl -6` shows the cause in five seconds.
@check
? “The website is slow.” What is your first test?
+ Call it separately over IPv4 and IPv6
- Switch off IPv6 on all PCs
- Buy more bandwidth
- Restart the DNS server
= First determine which protocol is concerned.
? ping -6 with 56 bytes works, with 1452 bytes there is no answer. Suspicion?
+ Packet Too Big messages are filtered on the way
- Wrong DNS entry
- Missing router advertisement
- Address used twice
= Small ones pass, large ones do not.
? ss -tln shows 0.0.0.0:443 but no [::]:443. What follows?
+ The service does not accept IPv6 connections
- The service is not running
- The port is blocked by the firewall
- The certificate is wrong
= It listens only on IPv4 addresses.

== challenge | Challenge: slow only over IPv6 | 12
@text
Users report that portal.example.com opens slowly. Your measurements:

```
curl -4 https://portal.example.com     200 OK   0.18 s
curl -6 https://portal.example.com     timeout after 30 s
ping -6 portal.example.com             OK, 12 ms
ping -6 -s 1452 portal.example.com     no answer
ping -6 -s 1200 portal.example.com     OK, 12 ms
traceroute -6: hop 3 is a tunnel router (MTU 1480)
```
@quiz
? Why do users see “slow” and not “broken”?
+ Browsers switch to IPv4 when IPv6 makes no progress
- IPv6 is generally slower
- The server is overloaded
- DNS answers slowly
= Happy Eyeballs, repeated for each new connection.
? What do the pings prove?
+ The path works, but not for packets of full size
- The server is off
- DNS is wrong
- The gateway is missing
= 1200 passes, 1452 (1500 in total) does not.
? Which message ought to reach the server or client?
+ ICMPv6 type 2, Packet Too Big, from the tunnel router
- ICMPv6 type 134
- TCP RST
- A DHCPv6 reply
= The sender would then reduce its packets to 1480 bytes.
? What is the correct repair?
+ Permit type 2 in the filters on the path
- Switch off IPv6 on the clients
- Delete the AAAA record permanently
- Reduce the hop limit
= It removes the cause; deleting the record would only conceal it.
? Which measure prevents such a fault from going unnoticed for months?
+ Separate monitoring of the page over IPv4 and IPv6
- A larger mailbox
- A second DNS name
- Weekly restarts
= Otherwise browsers conceal it.

%% exam | IPv6 Addressing: final assessment
?input Shortest form of 2001:0db8:0000:0a00:0000:0000:0000:0001?
+ 2001:db8:0:a00::1
= The longest run of zero groups is replaced.
? Which address is valid?
+ 2001:db8::a:0:0:1
- 2001:db8::1::2
- 2001:db8:12345::1
- 2001:db8:g::1
= One double colon, at most four digits, only hexadecimal.
? Which prefix marks link-local addresses?
+ fe80::/10
- fc00::/7
- ff00::/8
- 2000::/3
= Every IPv6 interface has one.
?input Solicited-node group for 2001:db8:5::aa:bbcc?
+ ff02::1:ffaa:bbcc
= The last 24 bits.
? What replaced ARP?
+ Neighbor Discovery with ICMPv6
- DHCPv6
- mDNS
- SLAAC
= Neighbor Solicitation and Advertisement.
? Who tells the host its default gateway?
+ The router, in a Router Advertisement
- The DHCPv6 server
- The DNS server
- The switch
= DHCPv6 contains no gateway option.
? RA: A = 1, M = 0, O = 0. Where does the address come from?
+ The host forms it itself
- From a DHCPv6 server
- From the DNS
- It has to be entered by hand
= SLAAC.
? What does an IPv6 router do with a packet larger than the MTU of the next link?
+ Discard it and send Packet Too Big
- Fragment it
- Compress it
- Forward it unchanged
= Only the sender may fragment.
?input How many /64 subnets are in a /56?
+ 256
= 2⁸.
? Which size do you plan for an ordinary LAN?
+ /64
- /120
- /96
- /30
= SLAAC requires it, and there is no scarcity.
? What is the purpose of ULA addresses?
+ Internal addresses that are independent of the provider
- Faster Internet access
- Encryption
- Translation to IPv4
= fd… with a random part.
?input Which IPv4 address is in 64:ff9b::c000:221?
+ 192.0.2.33
= c0 = 192, 00 = 0, 02 = 2, 21 = 33.
? Why must ICMPv6 not be blocked completely?
+ Neighbour discovery and path MTU discovery depend on it
- Because ping would not work
- Because DNS uses it
- Because TCP runs over it
= It is part of the basic functions.
? An IPv6 fault is hidden by browsers. Why?
+ Happy Eyeballs changes to IPv4 after a short time
- Browsers do not use IPv6
- The provider repairs it
- DNS removes the record
= Hence monitor both protocols separately.
? What is the use of a source address :: in a Neighbor Solicitation?
+ Checking whether the host’s own future address is free
- Asking for the router
- Leaving a group
- Finding the DNS server
= Duplicate Address Detection.

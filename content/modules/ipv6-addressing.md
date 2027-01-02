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
- They have no Internet access at all and only reach other customers :: Access works, but only outwards.
+ They share an address and the blocks caused by others
- Their data is transmitted unencrypted, because the provider translates it :: Translation changes addresses, not the content.
- They need a second line for each additional device :: The number of devices at home does not matter.
= Sharing has consequences beyond the numbers.
? Which function no longer exists in IPv6?
- Multicast :: It has become even more important.
+ Broadcast
- Routing :: It works as in IPv4.
- TCP :: Layer 4 stays the same.
= Multicast with suitable groups replaces it.
? Which statement is a myth?
- IPv6 interfaces have several addresses :: True: link-local, global and often more.
- Routers do not fragment in IPv6 :: True: only the sender may.
- The header has a fixed length :: True: always 40 bytes.
+ IPv6 is automatically encrypted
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
- The PC has full IPv6 Internet access through this address :: Link-local addresses do not pass a router.
+ IPv6 works on this link only, no router announces a prefix
- IPv6 is broken and has to be installed again :: Link-local addresses are normal and always present.
- The PC is behind CGNAT of its provider :: This concerns IPv4.
= A global address needs a prefix from a router.
? Which conditions must be met for you to open a page over IPv6? Choose all that apply.
+ Your provider carries IPv6
+ The destination has an AAAA record
- Your router supports ARP for IPv6
- The page uses HTTPS
= Device, path and destination must all support it.
? Your company does not use IPv6. What follows for security?
- Nothing, since what nobody has set up does not exist :: Every system switches it on by itself.
- It must be blocked in the DNS, then it is gone :: Link-local addresses work without DNS.
+ It is active anyway and needs rules and monitoring
- Only the phones are affected, as PCs need a driver :: PCs have had it switched on for many years.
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
- IPv4, because it is older and better tested :: Age plays no role in the choice.
+ IPv6
- Both, alternately for each packet :: A connection stays with one protocol.
- Neither, the name has no IPv4 address :: An AAAA record is enough.
= Both sides offer it, and current systems prefer it.
? And for oldshop.example.org?
- IPv6, by way of the link-local address :: This only reaches the home network.
+ IPv4, since there is no AAAA record
- None, the shop cannot be reached from here :: IPv4 is available as well.
- IPv6, after a question to all hosts by broadcast :: There is no broadcast in IPv6.
= Without an AAAA record the client only knows the IPv4 address.
? What does the WAN address 100.90.4.7 tell you?
- The router has a public IPv4 address of its own :: 100.64.0.0/10 is not public.
- The router is infected and sends its traffic elsewhere :: The address comes regularly from the provider.
+ The provider uses CGNAT for IPv4
- The connection uses only IPv6, this is a placeholder :: IPv4 is really used through it.
= 100.64.0.0/10 is reserved for this.
? The family wants to reach a camera at home from outside. What is the most promising way?
- By port forwarding for IPv4 on the home router :: Behind CGNAT requests never arrive there.
- By giving the camera the address 100.90.4.7 :: It belongs to the router and is not public.
+ Over IPv6, with a firewall rule for it
- By switching off IPv6, so that only one way is left :: This would remove the only possible way in.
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
- fe80::1 :: One double colon, perfectly normal.
- :: :: The address consisting only of zeros.
+ 2001:db8::25::1
- 2001:db8:0:0:1:0:0:1 :: Not shortened, but correct.
= The double colon may appear only once.
?input How many zero groups does the double colon in ff02::1:ff00:b replace?
+ 4
= Written are ff02, 1, ff00 and b: 8 − 4.
@practice Shorten and expand | ipv6 addr=2001:0db8:00a0:0000:0000:0000:0c00:0100 prefix=48
Work with the address calculator.
? What is the shortest form of the preset address?
- 2001:db8:a::c:1 :: Trailing zeros must not be removed.
+ 2001:db8:a0::c00:100
- 2001:db8:a0::c00::100 :: Two double colons are not allowed.
- 2001:db8:a0:c00:100 :: Here the place of the zeros is missing.
= Only leading zeros are dropped.
? Which /48 prefix does it belong to?
- 2001:db8::/48 :: The third group is a0 and not 0.
- 2001:db8:a0:c00::/48 :: This names four groups, but a /48 has three.
- 2001::/48 :: The second and third group are missing.
+ 2001:db8:a0::/48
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
- The prefix length of the link-local address :: This stands behind a slash.
- The port number of the service on this host :: This stands behind a colon, outside square brackets.
+ The interface to be used
- The share of packets lost on this link :: The percent sign only separates here.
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
- 2 :: Capitals are allowed.
- 3 :: One double colon, two groups behind it.
- 8 :: A single zero may stand before the double colon.
+ 9
= Two double colons.
?input How many different valid addresses are in the list?
+ 3
= …:1::10 (entries 1, 2, 4, 5, 8), …:1::1:0 (3, 6) and 2001:db8:10::1 (7).
? Which entry denotes the same address as number 3?
- 2 :: Its last group is 10.
+ 6
- 5 :: 0010 is the same as 10.
- 7 :: Its third group is 10.
= 2001:db8:1::1:0 means the last two groups are 1 and 0.
?input Canonical form of entry 1?
+ 2001:db8:1::10
= Leading zeros removed, longest run shortened.
? How should a script compare such addresses?
- Compare the text after changing it to capitals :: Zeros may still be written differently.
- Compare the length of the text first :: Equal addresses may have different lengths as text.
- Compare only the last group :: Entries 1 and 7 show how little this says.
+ As 128-bit numbers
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
- For encryption between two sites of the organisation :: An address encrypts nothing.
+ So that two organisations do not collide
- Because the provider assigns them by drawing lots :: The provider has nothing to do with ULA.
- So that routers can process the prefix faster :: To a router, all prefixes are equal.
= The problem of overlapping private ranges shall not repeat itself.
? A PC has the gateway fe80::1. Assessment?
- An error, the gateway must have a global address :: It only has to be reachable on the link.
- The PC has no Internet access over IPv6 :: The gateway leads exactly there.
- The router is in another subnet than the PC :: fe80 exists only on the same link.
+ Normal: this is how routers announce themselves
= Routers announce themselves with their link-local address.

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
- All routers on the link :: This is ff02::2.
+ All routers at the site
- All hosts worldwide :: The digit 5 limits the group to the site.
- A link-local unicast address :: ff always means multicast.
= 5 = site, 2 = routers.
? What replaced the ARP broadcast?
- A request to ff0e::1, which reaches all hosts :: Nobody asks the whole world for a neighbour.
- A DNS query for the name of the neighbour :: DNS knows no MAC addresses.
+ A request to a small multicast group
- Nothing, MAC addresses are no longer needed :: Ethernet still needs them.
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
- Because one of the two addresses is invalid :: Both are in order.
- Because unique local addresses do not use groups :: Every unicast address has one.
+ Both have the same last 24 bits
- Because the host has joined the wrong group by mistake :: It calculates the group itself.
= The group only depends on the last six digits.
? Which address will the host probably use as the source to open a web page?
- The link-local address, since it was there first :: It does not pass the router.
- The unique local address, because it is stable :: There is no way back to it on the Internet.
- ff02::1, so that all neighbours can help :: A group is never a source.
+ The temporary global address
= Outgoing connections prefer temporary addresses for privacy.
? Which address do you enter in the DNS for an internal service that must survive a change of provider?
- fe80::21a:2bff:fe3c:4d5e :: Not valid beyond the link.
+ fd8b:2d91:c044:10::25
- The temporary address :: Tomorrow it will be another one.
- ff02::1:ff00:25 :: A group is not the address of a service.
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
- TTL :: It is now called hop limit.
- Protocol :: It is now called next header.
+ Header checksum
- DSCP :: It is in the traffic class.
= It was dropped without replacement.
?input How many bytes does the IPv6 base header have?
+ 40
= 8 bytes of fields and 2 × 16 bytes of addresses.
? What does “next header 58” mean?
- TCP follows :: That is 6.
- The packet has 58 bytes :: This would be the payload length.
- 58 hops remain :: This would be the hop limit.
+ ICMPv6 follows
= The numbers are the same as in the protocol field of IPv4.
@practice Compare the headers | header name=ipv6
Click through the fields.
? Which field contains the priority class?
- Flow label :: It marks packets of one conversation.
+ Traffic class
- Hop limit :: It counts routers.
- Version :: It is always 6.
= It contains DSCP and ECN.
? Which value does the payload length include?
- The entire packet with its header :: This was the total length in IPv4.
- Only the header with its eight fields :: It is always 40 bytes and needs no statement.
+ Everything after the 40-byte header
- Only the data of the application without TCP :: Every header after the first one counts.
= Extension headers count as well.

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
- It divides it into fragments of suitable size :: Only the sender may fragment.
+ It discards it and reports the size
- It compresses it until it fits into the link :: Routers do not change the content.
- It waits for a link with a larger MTU :: Routing does not know packet sizes.
= Packet Too Big goes to the sender.
? What happens if a firewall blocks all ICMPv6?
- Nothing, because ICMPv6 is only used for ping :: It finds neighbours and routers.
- IPv6 becomes faster, as there are fewer packets :: The blocked ones are needed.
- Only traceroute is affected, all else continues :: Type 3 is just one of many.
+ Large packets vanish, neighbours are not found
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
- UDP (17) :: This comes at the end of the chain.
- Fragment (44) :: This is the second link of the chain.
+ Hop-by-Hop (0)
- ICMPv6 (58) :: This packet carries no ICMPv6.
= The chain begins with the hop-by-hop options.
?order Put the headers of packet 10 in order.
+ IPv6
+ Hop-by-Hop Options
+ Fragment
+ UDP
= Each one names its successor.
? What is the content of this packet?
- A ping reply of the DNS server :: This would be ICMPv6.
+ The first part of a DNS answer
- A router advertisement with options :: This comes from fe80::1 and is type 134.
- A web page over an encrypted connection :: This would use TCP or port 443.
= UDP with source port 53, offset 0, more fragments follow.
? Who divided this packet?
- The router fe80::1, because its link is narrower :: Routers do not do this in IPv6.
- The switch between server and router :: A switch does not look at IPv6 headers.
- The receiver, when it stored the packet :: It arrives divided already.
+ The DNS server
= It is the sender, and routers do not fragment in IPv6.
? The second fragment does not arrive. What happens?
- The router sends the missing half again :: It has not kept it.
- The host uses the first half of the answer :: An incomplete packet is never handed on.
+ The whole answer is lost
- The hop limit is increased and the packet returns :: A hop limit never increases.
= Without all fragments the packet cannot be assembled. The host asks again after a timeout.

%% icmpv6 | ICMPv6 Messages | IPv6 cannot do without them.
== three-jobs | One protocol, three jobs | 12
@goals
- Sort ICMPv6 messages by their job
- Name the IPv4 protocols whose work ICMPv6 has taken over
- Judge what a network loses if ICMPv6 is missing
@terms
- Error message: ICMPv6 type 0–127, reports that a packet was lost and why
- Informational message: type 128–255, asks or announces something
- MLD: Multicast Listener Discovery, a host reports the groups it listens to
@theory
### More than ping
In IPv4, ICMP is an assistant: useful for troubleshooting, but web pages load without it. In IPv6 it belongs to the foundation. **Without ICMPv6 no host finds its router, and none finds its neighbour.**

| Job in IPv4 | Done there by | In IPv6 |
|---|---|---|
| Find the MAC address | ARP | ICMPv6 types 135 and 136 |
| Learn the gateway | DHCP | ICMPv6 types 133 and 134 |
| Join multicast groups | IGMP | ICMPv6 types 130–132 and 143 |
| Report errors | ICMP | ICMPv6 types 1–4 |
| Ping | ICMP | ICMPv6 types 128 and 129 |

Four protocols have become one. That makes analysis easier: a single filter, `icmpv6`, shows everything that happens before the first useful byte.
### The number tells you the kind
The type field is one byte, and its first bit divides the messages into two halves:

- **0–127: errors.** Something happened to a packet. The message contains the beginning of this packet, so that the sender knows which connection is meant.
- **128–255: information.** Questions, answers, announcements: ping, neighbours, routers, groups.

Two rules prevent an avalanche. An error message is never answered with another error message, and routers limit how many they send per second. So if only every third line answers in a traceroute, the path may still be fine.
### Groups and the switch
Every host reports the groups it listens to with **MLD**, type 143. Switches with **MLD snooping** read along and send multicast only to the ports that want it. This saves traffic, but it can go wrong: if no device in the network regularly asks for the groups (the *querier* is missing), the switch forgets its list after a few minutes.

Then neighbour solicitations no longer arrive, because they go to a multicast group too. Symptom: IPv6 works after plugging in and dies after about five minutes.
@example Five minutes of IPv6
After replacing a switch, IPv6 works in the morning and not at ten. Unplugging and plugging in the cable helps, for five minutes. IPv4 runs without a fault. The new switch has MLD snooping switched on, but no router in this network asks for the groups. The administrator activates the querier on the router. Since then nobody has touched a cable.
@check
?sort Which job do these messages have?
+ Error: Packet Too Big; Time Exceeded; Destination Unreachable
+ Information: Echo Request; Router Advertisement; Neighbor Solicitation
= Types up to 127 are errors, from 128 they are information.
? Which IPv4 protocol did not move into ICMPv6?
- ARP, which finds the MAC address of a neighbour :: Types 135 and 136 do this now.
- IGMP, which reports multicast groups :: MLD does this, and MLD is part of ICMPv6.
+ DNS, which resolves names
- ICMP, which reports errors on the way :: Types 1 to 4 have the same job.
= Names are still resolved by DNS, over UDP and TCP.
? IPv6 works for five minutes after plugging in and then dies. IPv4 is fine. What fits?
- The cable has a loose contact that only affects long addresses :: A cable knows nothing about protocols.
+ MLD snooping without a querier
- The global prefix has expired, as its lifetime is always five minutes :: The usual lifetimes are hours or days.
- The DNS server no longer delivers AAAA records :: Then addresses would still answer.
= The switch forgets the groups, and the neighbour solicitations no longer arrive.
@practice Sort a capture | capture id=ipv6 filter=icmpv6
Read the type of every message.
?input In which packet does the host ask for a router? (number)
+ 1
= Type 133, Router Solicitation, sent to ff02::2.
? Which two packets do the work of ARP here?
- 1 and 2 :: They search for and introduce the router.
+ 4 and 5
- 6 and 7 :: This is the ping that becomes possible afterwards.
- 8 and 9 :: A second router and an address check.
= Solicitation to the group, advertisement back.
? How many of the ICMPv6 messages report an error?
- One
- Two
+ None, they all belong to normal operation
- All of them :: All types here are 128 or higher.
= The whole traffic is normal operation. Whoever blocks it blocks the network.

== error-messages | Reading error messages | 12
@goals
- Draw conclusions about the place of a fault from type and code
- Distinguish silence from an answer
- Use the sender of a message as a signpost
@terms
- Code: second number of an ICMPv6 message, makes the type more precise
- Administratively prohibited: a filter has refused the packet and says so
@theory
### Five answers, five places
Type 1, *Destination Unreachable*, has several codes. Each one points to a different device:

| Output of ping on Linux | Code | Who says it | What to do |
|---|---|---|---|
| `No route` | 0 | a router | look at its routing table |
| `Administratively prohibited` | 1 | a firewall | look at the rules |
| `Address unreachable` | 3 | the last router | is the host on, is the address correct? |
| `Port unreachable` | 4 | the destination itself | the service is not running |

The sender of the message is at least as valuable as its text: the device that reports is the last one that the packet reached.
### Too big and too far
Two more error messages are used as tools:

- **Type 2, Packet Too Big.** Contains the MTU of the next link. `From 2001:db8:f::2: Packet too big: mtu=1480` tells you the place *and* the remedy.
- **Type 3, Time Exceeded.** The hop limit has reached zero. Traceroute provokes this on purpose, with 1, 2, 3 … and collects the senders.

If you see *Time Exceeded* without having started traceroute, a packet is circling between routers: a routing loop.
### And if nothing comes?
Silence has only a few causes: a filter that discards without a word, a missing way back, or an answer that was itself filtered. In this case the message you need never reaches you, and you have to ask at the other end: does the packet arrive there?

One message comes from your own computer: `ping: connect: Network is unreachable`. No packet was sent. You have no global address or no default route.
@example Three colleagues, three texts
“The server cannot be reached” is in three tickets. The technician asks for the exact text. First: `No route` from the company’s own router, so a route is missing since yesterday’s change. Second: `Address unreachable` from the last router, so the server is switched off. Third: nothing at all, so a filter is discarding. Three departments are responsible, and all three get the right ticket at the first attempt.
@check
?match Which message points to which cause?
+ No route -> A router does not know the destination network
+ Address unreachable -> The destination does not answer on its own link
+ Port unreachable -> The host is there, the service is not
+ Administratively prohibited -> A filter refuses and says so
= Each code belongs to a different device on the path.
? ping says “connect: Network is unreachable”. Who reports this?
- The last router before the destination :: It would be named as the sender.
- The firewall of the destination network :: No packet got that far.
+ Your own computer, before sending anything
- The DNS server, because the name does not exist :: The text would speak of a name.
= Without an address or default route, nothing is sent at all.
? In normal operation, without traceroute, you receive Time Exceeded. What is the reason?
- The server needs too long to calculate the answer :: The name is misleading: hops are counted, not seconds.
- The packet was larger than the MTU of a link :: This is type 2.
+ A routing loop between two routers
- The lifetime of the address prefix has expired :: Then no packet would leave the host from it.
= Two routers send the packet to each other until the hop limit is used up.

== challenge | Challenge: five outputs, five causes | 11
@text
A colleague tests from the host 2001:db8:1::25. The path is: host – R1 (2001:db8:1::1) – R2 (2001:db8:f::2) – firewall (2001:db8:f2::2) – server network.

```
A  ping 2001:db8:80::10   From 2001:db8:f::2 icmp_seq=1 Destination unreachable: No route
B  ping 2001:db8:90::10   From 2001:db8:f2::2 icmp_seq=1 Destination unreachable: Address unreachable
C  ping 2001:db8:90::20   64 bytes from 2001:db8:90::20: icmp_seq=1 ttl=61 time=1.2 ms
D  ping -s 1452 2001:db8:90::20   From 2001:db8:f::2 icmp_seq=1 Packet too big: mtu=1480
E  ping 2001:db8:95::7    (no output for 10 seconds)
```
@quiz
? Test A: on which device do you continue?
- On the host, its gateway is wrong :: The packet got past the gateway.
- On R1, it has no default route :: R1 passed the packet on.
+ On R2, in its routing table
- On the server, it is switched off :: This would be “Address unreachable”.
= The sender of the message, 2001:db8:f::2, does not know the network.
? What do you know for certain about test B?
- The firewall forbids the access by a rule :: It would say “Administratively prohibited” or nothing.
+ Nobody answers at this address in the server network
- The route to the server network is missing on R1 :: The packet reached the last device before the network.
- The server is there, but the web service has crashed :: Ping needs no web service.
= The last device looked for the neighbour and did not find it.
?input Test D: what is the largest packet, in bytes, that passes on this path?
+ 1480
= The router names the MTU of the narrowest link.
? Is D a fault that must be repaired?
- Yes, every link must have an MTU of 1500 :: At least 1280 is required.
+ No, this is how path MTU discovery works
- Yes, R2 should divide the packet into fragments :: Routers never do this in IPv6.
- No, since large packets do not occur in practice :: Every download consists of them.
= The sender learns the size and adapts. It only becomes a fault if the message is filtered.
? Test E stays silent. Which next step brings the most?
- Repeat the ping with 100 packets :: A hundred times silence says no more than once.
- Replace the cable of the host :: Test C proves that it works.
- Switch the host to IPv4 :: This only changes the question.
+ Capture at the firewall, on both of its sides
= The firewall is the last known place. There you see whether the packet arrives and whether an answer comes back.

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
- The hop limit is 1, so that it stays local :: It is 255, as in all these messages.
- It is sent to ff02::2, the group of routers :: It goes to the solicited-node group.
+ The source address is ::
- It has type 136 and carries the own address :: This is the answer, the NA.
= The host does not have a valid address yet.
? A neighbour is shown as STALE. What do you do?
- Delete it at once, before it does any damage :: It is only out of date, not wrong.
+ Nothing, this is the normal state of rest
- Restart the switch, which has forgotten the port :: The state belongs to the host, not to the switch.
- Replace the cable, since the neighbour is silent :: Nobody has asked it recently.
= It is checked at the next use. Only FAILED means that nobody answered.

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
- From the DHCPv6 server, together with its address :: DHCPv6 has no option for it.
- From the DNS server, by a reverse query :: DNS comes later.
+ From a Router Advertisement
- From the switch, which knows the uplink :: The switch only forwards frames.
= The router announces itself.
? What does a router lifetime of 0 mean?
- This router may be used for ever :: Infinity has another value, and only for prefixes.
- The router has just started and is not ready yet :: Then it would simply be silent.
- The prefix in this message is invalid :: Prefixes have lifetimes of their own.
+ Do not use it as a gateway
= This is how a router says goodbye, or announces only a prefix.
? What does RA Guard do?
+ It lets advertisements in only on chosen ports
- It encrypts router advertisements on the link :: Nobody could read them any more.
- It replaces the router if this one fails :: A switch does not become a router by this.
- It assigns addresses to unknown devices :: It only filters one message type.
= Other ports are not allowed to play router.

@lab v6-first-link

== challenge | Challenge: the rogue router | 11
@text
In the capture, a host joins the network. The known router is fe80::1 with the MAC address 02:00:5E:00:00:01. Examine all router advertisements (`icmpv6.type == 134`) and what follows.
@tool capture id=ipv6
@quiz
?input In which packet does the rogue router appear?
+ 8
= Source fe80::bad with another MAC address.
? Why will the host prefer this router?
- It has the shorter address of the two :: The length of the notation means nothing.
- It was the first to send an advertisement :: It came five seconds later.
+ Its preference is “High”
- Its hop limit is larger than that of the other :: Both send with 255.
= The regular router has the preference “Medium”.
?input Which prefix does the rogue router announce? (with /64)
+ 2001:db8:bad::/64
= The host forms an additional address from it.
? What does packet 9 prove?
- The host rejects the foreign prefix :: Then it would not check an address from it.
- The host is asking for its old gateway :: The target is 2001:db8:bad::a.
- The rogue router is leaving the network :: It would announce lifetime 0.
+ The host accepts the foreign prefix
= It is checking its new address 2001:db8:bad::a for duplicates.
? What stops this permanently?
- A longer prefix on the regular router :: Both prefixes exist side by side.
+ RA Guard on the access ports
- Switching off multicast on the switch :: Then IPv6 would be dead.
- A static ARP entry for the gateway :: IPv6 does not use ARP.
= Router advertisements are then only accepted from the router’s port.
? What do you do immediately?
- Restart all PCs, so that they forget the router :: They would learn it again at once.
- Block ICMPv6 completely on the switch :: Then the real router would also fall silent, and no neighbour could be found.
+ Find its switch port and disconnect it
- Change the DNS server of the affected PCs :: The wrong way would remain.
= The MAC address 02:00:5E:00:00:66 leads through the MAC table to the port.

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
- The complete address with all 128 bits :: This would be DHCPv6.
- The interface ID, derived from its own MAC address :: The host forms this half.
+ The prefix, the first 64 bits
- The MAC address of the host :: The host has brought it along.
= The host forms the rest itself.
?input Which characters does EUI-64 insert into the middle of the MAC address? (form xx:xx)
+ ff:fe
= 48 bits become 64.
? Why do current systems no longer use EUI-64 addresses for browsing?
- They are too short for current browsers :: They have 64 bits like all the others.
- Routers no longer support them :: To a router, all endings are equal.
- They are always occupied twice in large networks :: MAC addresses are practically unique.
+ They make the device recognisable everywhere
= The last 64 bits would be the same everywhere.
@practice Calculate EUI-64 | ipv6 addr=fe80::1 prefix=64 mac=00:1A:2B:3C:4D:5E
Enter MAC addresses and observe the interface ID.
?input Which link-local address results from the MAC address 02:00:5E:00:00:0A?
+ fe80::5eff:fe00:a
= The flipped bit turns 02 into 00.
? Which bit is flipped in the conversion?
- The last bit of the address :: This one comes unchanged from the MAC address.
+ The seventh bit of the first byte
- The first bit of the first byte :: This would change more than one digit step.
- None, only ff:fe is inserted :: Compare 02 with 00 in the result.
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
**Android takes no single address from a DHCPv6 server.** If this is the only method, Android phones remain without IPv6. (Newer versions can request a whole prefix by DHCPv6-PD, but the network must offer this.) That is why SLAAC is the right choice for Wi-Fi with private devices. In server networks people use fixed addresses, and in office networks with a duty to provide evidence stateful DHCPv6 is common, provided that all devices support it.
@example The phones stay outside
A university switches its Wi-Fi to stateful DHCPv6 so that every address can be traced. Laptops work. Android phones have only IPv4 and are slower on some services. After two weeks of complaints, the A flag is switched on again, and tracing is done by collecting neighbour tables.
@check
? RA with A = 1, M = 0, O = 1. What does the host do?
- It obtains address and DNS via DHCPv6 :: The address would need M = 1.
- It gets no address, as the flags contradict each other :: They complement each other.
+ It forms its address and asks for DNS
- It uses IPv4 only, until all flags are set :: A alone is enough for an address.
= Stateless DHCPv6 only supplies the additional settings.
? You want only assigned addresses. Which flags?
- A = 1, M = 1 :: Then the host additionally forms an address of its own.
- A = 1, M = 0 :: This is pure SLAAC.
- A = 0, M = 0 :: Then there is no global address at all.
+ A = 0, M = 1
= Both must be set accordingly.
? Why does stateful DHCPv6 not suffice without a router advertisement?
- DHCPv6 only works together with ARP :: ARP does not exist in IPv6.
+ DHCPv6 has no option for a gateway
- The server would not find the client :: The client asks the server by multicast.
- It does suffice if the server is on the same link :: The gateway would still be missing.
= The gateway is always learned from the RA.

== dns-and-lifetimes | DNS, lifetimes and a change of prefix | 13
@goals
- Supply hosts with DNS servers over IPv6
- Explain the four states of an address
- Exchange a prefix without cutting off connections
@terms
- RDNSS: option of the router advertisement that names DNS servers
- Preferred lifetime: how long new connections may use an address
- Valid lifetime: how long an address exists at all
@theory
### Two ways to the DNS server
An address and a router are not enough; without DNS no page opens. There are two sources:

- **In the router advertisement** (option RDNSS, RFC 8106). All current systems understand it, Windows since 2017.
- **By DHCPv6**, if the O or M flag is set. Android does not ask there.

If you offer both, every device finds its server. Make sure that both name the *same* servers; otherwise one half of the office resolves names differently from the other.

In a dual-stack network, a missing DNS server over IPv6 is not noticed: the hosts simply ask the IPv4 server, which delivers AAAA records too. It is noticed on the day when IPv4 is switched off.
### The life of an address
The advertisement gives the prefix two lifetimes, and the address passes through four states:

| State | New connections | Existing connections |
|---|---|---|
| Tentative | no, check is running | – |
| Preferred | yes | yes |
| Deprecated | only without an alternative | yes |
| Invalid | no | cut off |

::lifetimes | Move the slider and then shorten the lifetimes.

Every new advertisement starts the clock again. An address therefore only ages when its router falls silent.
### Changing the prefix in an orderly way
The state *deprecated* was invented for a move: for a while both prefixes are valid, but only the new one is used.

1. Announce the new prefix in addition. All hosts form a second address.
2. Change DNS and firewall rules.
3. Announce the old prefix with **preferred lifetime 0**. New connections use the new address, and old ones finish in peace.
4. After one or two days, remove the old prefix.

Hosts do not accept a sudden end: a valid lifetime of less than **two hours** is ignored in an unprotected advertisement. Otherwise a single forged packet could delete all addresses. So you cannot hurry a move by force.
@example The router that forgot its past
After a power cut, the router of a small office receives a new prefix from the provider. It advertises this at once but says nothing about the old one. The PCs now have two addresses, both *preferred*, and some choose the old one. Half of the pages hang. After a new installation the router withdraws prefixes that it no longer has: it announces them with preferred lifetime 0. The next power cut passes without a call.
@check
? A network uses only SLAAC, and DNS comes by stateless DHCPv6. What is the problem for Android phones?
- They form no address, because the O flag forbids it :: The A flag decides about the address.
+ They learn no DNS server over IPv6
- They use the router as a DHCPv6 server :: Android does not ask for DHCPv6 settings.
- They lose their link-local address :: It exists in any case.
= The remedy is the option RDNSS in the advertisement.
? An address is “deprecated”. What does the host do with it?
- It deletes the address and ends all connections :: This only happens when it becomes invalid.
- It checks by DAD whether somebody else has it :: This is the state “tentative”.
+ It finishes old connections with it
- It uses it only inside the local link :: The scope does not change.
= New connections take another address, if there is one.
?order Put an orderly change of prefix in order.
+ Announce the new prefix in addition
+ Change DNS entries and firewall rules
+ Announce the old prefix with preferred lifetime 0
+ Remove the old prefix after one or two days
= First add, then shift, then remove.
@practice Who supplies what? | raflags flags=a+m
Start with the preset flags and change one thing at a time.
? A = 1 and M = 1 are set. What does the Windows PC have?
- Only an assigned address, because M has priority :: There is no priority between the flags.
- Only a self-made address, because A comes first :: Each flag acts by itself.
+ Two global addresses from two sources
- No address, because the flags contradict each other :: They complement each other.
= One formed by itself and one assigned.
? Which setting gives both Windows and Android an address and DNS, without any server?
- M flag and a DHCPv6 server :: Android stays without an address.
+ A flag and the DNS server in the advertisement
- A flag and O flag, without anything else :: The O flag needs a server that answers.
- All flags off, DNS in the advertisement :: Then nobody has a global address.
= This is the simplest complete IPv6 network.
? The flags say M = 1, A = 0, and the DHCPv6 server has failed. What does a new PC still have?
- Nothing at all :: The link-local address needs no server.
- A self-made global address as a replacement :: With A = 0 it must not form one.
- The last global address of another PC :: Addresses are not passed on.
+ A link-local address and its router
= It can talk on its own link but not beyond.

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
- It is not encrypted and can be read by others :: The same holds for advertisements.
- It needs a public IPv4 address for each guest :: The protocols are independent.
+ Android devices would get no address
- The access point does not support multicast :: Then not even advertisements would arrive.
= Android does not take addresses from a DHCPv6 server.
? In the office LAN the PCs unexpectedly have two global addresses. What was forgotten?
- Entering the DNS server in the advertisement :: This does not produce an address.
+ Switching off the A flag
- Entering the gateway in the DHCPv6 server :: There is no option for this.
- Deleting the link-local address :: It is not global.
= With A = 1 hosts additionally form addresses themselves.
? In the server network, should router advertisements be switched off completely?
- Yes, otherwise the servers lose their fixed address :: It is not touched by advertisements.
- Yes, they are not possible in a server network :: They work on every link.
- No, but they must have M = 1 :: Then servers would ask for a second address.
+ Not necessarily, A = 0 is enough
= Without the A flag no additional addresses arise, and the servers may still learn their gateway.

%% ipv6-hosts | IPv6 on the Host | Which address does what?
== many-addresses | Several addresses, one choice | 13
@goals
- Explain every address of an interface
- Predict the source address for a destination
- Decide where temporary addresses do harm
@terms
- Source address selection: rules by which the system picks its own address (RFC 6724)
- Stable address: same ending as long as the device is in the same network
- Policy table: list with which the system ranks kinds of addresses
@theory
### Five addresses are not a fault
In IPv4, a second address on a PC is a reason to ask questions. In IPv6 it is normal. Each has a job:

| Address | Job | Lifetime |
|---|---|---|
| Link-local | neighbours, router | as long as the interface is active |
| Global, stable | to be found: DNS, remote maintenance | as long as the prefix is valid |
| Global, temporary | to go out without being recognised | about one day, then a new one |
| Unique local | internal services | as long as you announce it |

Older temporary addresses remain for a few days as *deprecated*, so that running connections do not break. That is why there are sometimes ten lines.
### Which one is used as the sender?
The system goes through a list of rules until only one candidate is left. The four most important:

1. **Scope**: to fe80 with fe80, to the Internet with a global address.
2. **Freshness**: *preferred* before *deprecated*.
3. **Kind**: to a unique local address with a unique local address.
4. **Privacy**: the temporary one before the stable one.

::srcselect | Choose a destination. Then take addresses away from the host.
### Where this becomes a trap
- **Firewall rules for a server.** If the server goes out with a temporary address, a rule for its stable address does not match, tomorrow even less. Switch temporary addresses off on servers.
- **Only unique local addresses, no global one.** The PC has IPv6 but does not get out. Well-behaved systems then take IPv4.
- **Unique local and IPv4 for the same name.** By the usual policy table, IPv4 ranks *before* unique local. Whoever gives an internal server both is surprised that nobody uses IPv6.
@example The mail server with a new face every day
A company’s mails land in spam, but only on some days. Its mail server has a stable address with a correct DNS entry. But outgoing connections use temporary addresses without any entry, and many recipients reject these. In the log of a partner, a different sender address appears each day. One setting switches temporary addresses off on the server. From now on, it always arrives under its own name.
@check
? A host with link-local, unique local, stable global and temporary global address opens a web page on the Internet. Which is the sender?
- The link-local one, because it was formed first :: It does not get past the router.
- The unique local one, because it is private :: No answer would find its way back.
- The stable global one, because it is in the DNS :: It is meant for being found.
+ The temporary global one, for privacy
= Scope leaves two candidates, and privacy decides between them.
? An internal server has the address fd3c:…::80 and 10.0.0.80 under the same name. Which do dual-stack clients usually take?
- fd3c:…::80, because IPv6 always has priority :: This only holds for global addresses.
+ 10.0.0.80
- Both in turn, for load sharing :: The order is fixed.
- Neither, the name must be unique :: Several addresses per name are allowed.
= In the usual policy table, IPv4 ranks before unique local.
? On which device do you switch temporary addresses off?
- On a laptop that is often used in hotels :: Here they protect the user.
- On a phone in a mobile network :: Nobody needs to find it by its address.
+ On a server named in firewall rules
- On every device, as they confuse the logs :: Then users could be tracked everywhere.
= Whoever appears in rules needs a sender address that stays.
@practice Predict the sender | srcselect have=ll+ula to=0
The host has no global address yet. Think first, then look.
? What happens when this host calls a web server on the Internet?
- It uses fe80::25, and the router translates the address :: Link-local addresses are not forwarded.
+ The packet can leave, but no answer comes back
- The host forms a global address on its own :: It needs a prefix for this.
- The server answers to the unique local address :: On the Internet, there is no route to it.
= A unique local address is unknown outside.
? Give the host the stable global address, and choose the router on the link as the destination. Which sender?
- The global one, because it is better :: The smaller matching scope wins.
- The unique local one, as the router is in-house :: The router’s address begins with fe80.
+ The link-local one
- All three at the same time :: A packet has exactly one sender.
= Same scope on both sides.
? Now add the address from the old prefix and remove the stable global one. Is the old address used for the Internet?
- No, a deprecated address is never used :: “Deprecated” means: only if there is nothing better.
+ Yes, if no other global address is there
- Yes, always, because it is older :: Age is a disadvantage here.
- No, the host takes the link-local address :: Its scope is too small.
= It is out of date but still valid.

== windows-and-linux | Reading and setting IPv6 on Windows and Linux | 14
@goals
- Find address, router, neighbours and DNS on both systems
- Set a fixed address in a way that survives a restart
- Read from the origin of an address who supplied it
@terms
- Prefix origin: tells whether the prefix came by advertisement, DHCPv6 or by hand
- Zone: number or name of the interface behind the % sign
@theory
### The same four questions
| Question | Windows (PowerShell) | Linux |
|---|---|---|
| Which addresses? | `Get-NetIPAddress -AddressFamily IPv6` | `ip -6 addr` |
| Which router? | `Get-NetRoute -DestinationPrefix ::/0` | `ip -6 route show default` |
| Which neighbours? | `Get-NetNeighbor -AddressFamily IPv6` | `ip -6 neigh` |
| Which DNS server? | `Get-DnsClientServerAddress -AddressFamily IPv6` | `resolvectl status` |

If you ask these four questions in this order, you have the complete IPv6 state of a host in a minute.
### Where does this address come from?
Windows shows the origin in two columns, one for each half of the address:

| PrefixOrigin | SuffixOrigin | Meaning |
|---|---|---|
| WellKnown | Link | link-local |
| RouterAdvertisement | Link | SLAAC, stable |
| RouterAdvertisement | Random | SLAAC, temporary |
| Dhcp | Dhcp | assigned by DHCPv6 |
| Manual | Manual | entered by hand |

Linux writes the same into the line: `dynamic` came from an advertisement or DHCPv6, `temporary` is the private one, `mngtmpaddr` the stable one behind it, `deprecated` and `tentative` are states. An address without `dynamic` was entered by hand.
### Setting a fixed address
On a Windows server, in an administrator’s PowerShell:

```
New-NetIPAddress -InterfaceAlias Ethernet -IPAddress 2001:db8:10::25 -PrefixLength 64 -DefaultGateway fe80::1
Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 2001:db8:10::53
Set-NetIPv6Protocol -UseTemporaryAddresses Disabled
```

On Linux, to try it out until the next restart:

```
sudo ip -6 addr add 2001:db8:10::25/64 dev eth0
sudo ip -6 route add default via fe80::1 dev eth0
```

Without `dev eth0` the second line fails, as the system cannot know on which link fe80::1 is. Permanently it belongs in the configuration of the distribution, for example Netplan:

```
network:
  version: 2
  ethernets:
    eth0:
      accept-ra: false
      addresses: [ "2001:db8:10::25/64" ]
      routes: [ { to: "::/0", via: "fe80::1", on-link: true } ]
      nameservers: { addresses: [ "2001:db8:10::53" ] }
```

With `accept-ra: false` the server no longer listens to advertisements. That protects it from a forged router, but from now on you are responsible for its default route.
@example Gone after the restart
A trainee gives a Linux server its address with `ip -6 addr add`. Everything works, and the ticket is closed. Three months later the server is restarted after an update, and the address is gone. The colleague who is now on duty finds nothing in the configuration. Since then a rule applies in the team: after every setting, restart once, and then test again.
@check
? Windows shows PrefixOrigin RouterAdvertisement and SuffixOrigin Random. What kind of address is this?
- One assigned by a DHCPv6 server :: Then both columns would say Dhcp.
- A link-local address made from the MAC address :: Its prefix is WellKnown.
+ A temporary SLAAC address
- One entered by hand by an administrator :: Both columns would say Manual.
= Prefix from the router, ending from the dice.
? Why does `ip -6 route add default via fe80::1` fail without `dev eth0`?
- The default route needs a global next hop :: Link-local is even the normal case.
+ The address could be on any interface
- Only the router may set the route :: By hand is allowed too.
- The prefix length is missing behind fe80::1 :: A next hop has none.
= Every link has the prefix fe80::/64.
? A server is set to `accept-ra: false`. What must you not forget?
- A DHCPv6 server that names the gateway :: DHCPv6 has no option for this.
- To switch off neighbour discovery as well :: Without it nothing works any more.
- To shorten the prefix to /48 :: The LAN remains a /64.
+ A default route of your own
= The router is otherwise learned from the advertisement.

== challenge | Challenge: explain every address | 11
@text
A Windows PC shows the following. Explain each line before you answer.

```
> Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, PrefixOrigin, SuffixOrigin, AddressState
IPAddress                             PrefixOrigin         SuffixOrigin  AddressState
fe80::d1a4:77b0:3c29:e5f1%12          WellKnown            Link          Preferred
2001:db8:10:20:d1a4:77b0:3c29:e5f1    RouterAdvertisement  Link          Preferred
2001:db8:10:20:6c02:19fe:b3d7:408a    RouterAdvertisement  Random        Preferred
2001:db8:10:20:e9b1:5d3c:7f60:22c4    RouterAdvertisement  Random        Deprecated
2001:db8:10:20::1f4                   Dhcp                 Dhcp          Preferred
::1                                   WellKnown            WellKnown     Preferred

> Get-NetRoute -DestinationPrefix ::/0
NextHop  fe80::1        InterfaceAlias  Ethernet
```
@quiz
? Which address does the PC use as the sender for a web page on the Internet?
- 2001:db8:10:20:d1a4:77b0:3c29:e5f1 :: The stable one is for being found.
+ 2001:db8:10:20:6c02:19fe:b3d7:408a
- 2001:db8:10:20:e9b1:5d3c:7f60:22c4 :: It is deprecated.
- fe80::d1a4:77b0:3c29:e5f1%12 :: It is only valid on the link.
= Temporary and still preferred.
? What do you conclude about the flags of the router advertisement?
- Only M is set, because there is a Dhcp address :: Then there would be no SLAAC addresses.
- Only A is set, because most addresses are self-made :: One comes from DHCPv6.
+ A and M are both set on the router
- None is set, because the gateway begins with fe80 :: This is always so.
= Both sources have supplied an address.
? Why is the address ending in 22c4 still there?
- Windows never deletes addresses :: They disappear when they become invalid.
+ Older connections may still use it
- It belongs to another PC with the same prefix :: The command shows only your own addresses.
- It is the reserve in case the router fails :: All of them depend on the same router.
= Yesterday’s temporary address is being phased out.
? The security department wants exactly one traceable address per office PC. What do you change?
- Delete the unwanted addresses by hand on each PC :: They come back with the next advertisement.
- Switch the router advertisements off completely :: Then the gateway is missing.
- Shorten the lifetimes to five minutes :: The PCs would only get new addresses more often.
+ Switch the A flag off at the router
= Then only the assigned address remains, besides link-local. Phones with Android need another network.

%% ipv6-subnetting | Subnetting IPv6 | Planning without scarcity.
== why-64-and-48 | /64 for every LAN, /48 for every site | 35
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
- /28 :: This is thinking in IPv4.
- /48 :: This is the size of a whole site.
= The size of a LAN does not depend on the number of devices.
?input Site 3 uses all subnets 3000 to 3fff of 2001:db8:42::/48. Which prefix length summarises them?
+ /52
= One digit = 4 bits after /48.

@lab cli-v6-plan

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
- One single address, which it shares by NAT :: This is how IPv4 does it.
- A list of DNS names for its devices :: These are not part of a prefix.
+ A whole prefix to divide
- The MAC address of the provider’s router :: It finds this by neighbour discovery.
= The router is responsible for several subnets.
?input How many /64 networks does a /56 contain?
+ 256
= 2⁸.
? Why does it make sense to use ULA in addition when the provider’s prefix changes?
- ULA is faster, since no provider is involved :: The speed is the same.
- ULA is routed on the Internet as a reserve :: It is not routed there at all.
- Because global addresses are forbidden internally :: They are perfectly normal there.
+ Internal addresses remain the same
= Internal services do not depend on the provider.

== challenge | Challenge: a university with a /48 | 12
@text
A university receives 2001:db8:500::/48. It has 9 faculties and up to 6 central facilities. Each faculty has several buildings (at most 14), and each building needs networks for staff, students, laboratories, phones, management and others. Every faculty is to administer its own block and be summarisable in one route.
@quiz
? Which structure for the four digits of the subnet ID is best?
- Consecutive numbers in the order of requests :: Then no faculty has one prefix.
+ Faculty – building – network (two digits)
- Building – faculty – random – random :: The faculties would be scattered.
- The number of students, written in decimal :: This number changes every term.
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
- Good, /120 is ideal for up to 254 devices :: SLAAC would fail.
- /96 as a compromise between the two :: SLAAC needs exactly 64 bits.
+ /64, there is no scarcity
- /48, because laboratories grow quickly :: This is the whole university.
= SLAAC needs it, and there is no scarcity. Calculating hosts is a habit from IPv4.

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
- Link-local addresses change every second :: They remain the same.
+ The same fe80 address may exist on every link
- For the encryption of the routing messages :: The interface encrypts nothing.
- Because OSPFv3 requires it in the table :: It holds for static routes as well.
= The same address may exist on several links.
? A router has IPv6 addresses, answers pings, but forwards nothing. What is probably missing?
- A default gateway on the router itself :: Then only unknown networks would fail.
- ARP for the IPv6 neighbours :: Neighbour discovery does this, and ping works.
+ ipv6 unicast-routing
- A broadcast address for each network :: IPv6 has none.
= Forwarding must be activated.

@lab v6-two-sites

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
- By a broadcast from the switch :: The switch does not know who is a gateway.
- By an error message of the DNS server :: It cannot even be reached.
- It does not notice it until it is restarted :: It checks neighbours that it is using.
+ By Neighbor Unreachability Detection
= It checks whether the neighbour in use still confirms.
? What does a router send if it leaves in an orderly manner?
- A TCP reset to every host :: It has no TCP connection with them.
+ An advertisement with lifetime 0
- A DHCP release for its own address :: The gateway does not come from DHCP.
- Nothing, hosts find out by themselves :: This only happens with a power failure.
= All hosts remove it as a gateway immediately.
? Why use VRRPv3 although RA already offers redundancy?
- RA does not work with two routers on one link :: It does, with different preferences.
- It encrypts the traffic between the two routers :: It only agrees on who is active.
+ The changeover takes only a second or so
- IPv6 requires it as soon as there are two routers :: It is optional.
= Without it, hosts may need more than half a minute.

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
- To the host at C, but no reply comes :: The request itself does not get that far.
- It does not leave A, as the route is missing there :: A has a default route.
- To router C, which discards it as unknown :: B already does not know the way.
+ To router B, which has no route to C
= B has no route to 2001:db8:c::/64. It only knows A and its own networks.
?input Which destination prefix is missing in B’s table?
+ 2001:db8:c::/64
= C’s LAN.
?input Which next hop must this route have?
+ 2001:db8:bc::1
= C’s address on the link.
? Why does C manage with a single default route?
+ Everything not local lies behind B
- C is an end device and not a real router :: It has a LAN and a link to B.
- IPv6 needs no routes between neighbouring sites :: B has just proved the opposite.
- C learns the remaining routes by RA :: Routers do not take routes from advertisements.
= A site with only one exit needs one route.
? After the correction, ping works from A to C, but large downloads hang. What do you check?
- Whether ARP is active on all three routers :: IPv6 does not use it.
+ Whether Packet Too Big is filtered
- Whether the LANs should be /48 instead of /64 :: Small packets arrive, so the addresses are right.
- Whether broadcast is permitted on the links :: There is none in IPv6.
= Small packets pass, large ones do not: path MTU.

%% transition | Coexistence and Transition | Two protocols side by side.
== dual-stack | Dual stack and Happy Eyeballs | 28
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

::eyeballs v6=20 | Let IPv6 fail, then switch Happy Eyeballs off.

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
- IPv4, because it is entered first in DNS :: The order of entries plays no role.
- Both, half of the packets each :: A connection stays with one protocol.
- The one with the shorter address :: The length does not matter.
+ IPv6
= IPv6 gets a head start.
? Why does Happy Eyeballs make troubleshooting harder?
- It switches IPv4 off as soon as IPv6 works :: IPv4 stays available.
+ It conceals a broken IPv6
- It encrypts the DNS queries :: This is another technique.
- It changes the addresses of the host :: It only chooses between connections.
= Everything works, only a little slower.
? How do you monitor a dual-stack server properly?
- With one check by name every minute :: This tests only the protocol that is chosen.
- Only over IPv4, as all clients have it :: The failure of IPv6 would remain hidden.
+ With one check per protocol
- By a ping to the gateway of the server :: This says nothing about the service.
= Otherwise the failure of one protocol stays hidden.

@lab v6-half-broken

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
- It translates packets from IPv6 to IPv4 :: This is the job of NAT64.
- It encrypts queries between client and server :: It changes answers, it does not hide them.
- It assigns addresses to clients :: This is done by SLAAC or DHCPv6.
+ It makes an AAAA record from an A record
= NAT64 translates the packets, DNS64 the names.
? Which tunnel is acceptable?
- Automatic 6to4 on all PCs of the company :: Obsolete and unreliable.
+ A configured tunnel to a branch
- Teredo through the company’s firewall :: It bypasses the rules.
- Any tunnel that users set up themselves :: Nobody knows where it leads.
= Known endpoints, known purpose, and an end date.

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
- They are too slow for a translation :: The translation happens elsewhere.
- DNS64 only works with wireless devices :: The kind of link does not matter.
+ They use fixed addresses and ask no DNS
- They have no MAC addresses of their own :: Every network card has one.
= They use fixed IPv4 addresses, and DNS64 only takes effect when a name is resolved.
? What must be done for every firewall rule during the transition?
+ Define it for both protocols
- Define it for IPv4, IPv6 inherits it :: Nothing is inherited.
- Define it for IPv6 and delete the old one :: IPv4 is still running.
- Delete it until the transition is finished :: The network would stand open.
= A forgotten IPv6 rule is a gap or a fault.
? How do you notice that IPv6 has failed in a branch, although nobody complains?
- By a call from the users in the branch :: They notice at most a small delay.
- By the MAC table of the switch in the branch :: It looks the same as before.
- Not at all, and it does not matter :: Programs without the quick change hang.
+ By monitoring over IPv6
= Happy Eyeballs conceals the failure.

%% ipv6-deployment | Introducing IPv6 | In steps, each with a way back.
== order-of-steps | The right order | 13
@goals
- Put the steps of an introduction in a safe order
- Find the services that will stand in the way
- Explain why clients come last
@terms
- Inventory: list of all devices and programs with their IPv6 capability
- Pilot: small real network in which a step is tried first
@theory
### Beside IPv4, not instead of it
Nobody switches from IPv4 to IPv6 over a weekend. IPv6 is built *beside* the running network, and for a long time nobody notices anything. That is a great advantage: every step can be tested while IPv4 carries the load.

But there is one moment when it becomes serious: **as soon as a host has a global address and a default route, it prefers IPv6.** From this moment every gap hits real users. So everything behind it must be ready first.
### From the edge inwards
| Step | What | Done when … |
|---|---|---|
| 1 | Inventory and address plan | every device is marked: can, cannot, unknown |
| 2 | Provider, border router, **firewall rules** | a test host outside is reached, a forbidden port is not |
| 3 | Routing inside | the router of each site answers over IPv6 |
| 4 | Monitoring, logs, DNS | an artificial fault raises an alarm |
| 5 | Servers | each service passes a test over IPv6 alone |
| 6 | Pilot with your own IT department | two weeks without an open fault |
| 7 | Clients, one network at a time | as in step 6, per network |

Clients come last, since they use everything that lies before them. Security and monitoring come early, since afterwards nobody catches up on them.
### What the inventory brings to light
The network devices are seldom the problem. It is the small things:

- Programs that store an IP address in a field of 15 characters.
- Scripts that split addresses at the dot.
- Licences that are bound to an IPv4 address.
- Access lists of partners who let in only your IPv4 address.
- Old cameras, door controllers, machines. They may stay on IPv4: dual stack forces nobody.
@example The booking system with 15 characters
A hotel chain introduces IPv6 on its web server. Pages load perfectly, but every tenth booking fails. The booking program writes the guest’s address into a field for 15 characters. An IPv6 address does not fit, and the database refuses the entry. No network test would have shown this. In the inventory there was a line “booking system: unknown”, and nobody had followed it up.
@check
?order Put the introduction in a safe order.
+ Inventory and address plan
+ Border router with firewall rules
+ Monitoring and DNS
+ Servers
+ Clients
= Whoever uses the most comes last.
? Why do you not switch on router advertisements for the clients at the very beginning?
- Advertisements overload switches that carry IPv4 as well :: They are a few small packets per minute.
+ They would use IPv6 at once, with all its gaps
- Clients would lose their IPv4 address :: Both exist side by side.
- The provider has to permit each client separately :: It only routes the prefix.
= With a global address and a default route, IPv6 has priority.
? Twelve door controllers cannot do IPv6. What follows for the project?
- It has to wait until they have been replaced :: They disturb nobody.
- They need a tunnel that packs IPv4 into IPv6 :: The IPv4 network is still there.
- They get a unique local address instead :: This is an IPv6 address too.
+ They simply stay on IPv4 for now
= Beside, not instead of. Just note them for the day when IPv4 is to go.

== pilot-and-way-back | Pilot, switch-on and the way back | 13
@goals
- Define how a step is tested and when it is broken off
- Publish an AAAA record without risk
- Undo each step within minutes
@terms
- Stop criterion: measured value at which you go back without discussion
- TTL of a DNS record: how long others remember the old answer
@theory
### Test without the safety net
In dual stack, IPv4 hides every mistake. So each service must pass a test in which IPv6 is **alone**:

- With a switch: `curl -6`, `ping -6`, `ssh -6`.
- With a test client that has no IPv4 at all. Here you also see what a program opens in the background.
- With large packets: `ping -6 -s 1452` and a real download.
- **Also the forbidden**: a port that is closed over IPv4 must be closed over IPv6.
### The AAAA record is the switch
A server may have an IPv6 address for weeks, and nobody uses it, as long as there is no AAAA record. So:

1. Set up the address, service and firewall. Test by address: `curl -6 https://[2001:db8:80::10]/`.
2. Publish the record under a test name, `www6.example.com`, for your own people.
3. Publish it under the real name with a **TTL of 300 seconds**.
4. After a few quiet days raise the TTL.

The way back is to delete the record. After five minutes almost everybody uses IPv4 again. With a TTL of one day it would take a whole day.
### The way back for client networks
For a client network, the router advertisement is the switch. If you have to go back:

- Send advertisements with **router lifetime 0**. Hosts remove the default route at once and use IPv4 for everything outside.
- Do *not* simply switch the router’s advertisements off: the hosts would believe in the old router for up to half an hour.

Write down the stop criterion beforehand, for example: “more than three tickets or 1 % failed connections within an hour”. During a fault, nobody wants to discuss what “bad” means.
@example Tuesday, 10:00 to 10:10
A town library publishes the AAAA record of its catalogue on Tuesday at ten, not on Friday evening. Monitoring tests both protocols each minute. At 10:04 the IPv6 test reports: search works, cover pictures do not. The pictures come from a second server without a firewall rule for IPv6. At 10:05 the record is deleted, and at 10:10 nobody sees the fault any more. The rule is added, tested over IPv6 alone, and on Thursday the second attempt runs through.
@check
? A web server has a working IPv6 address but no AAAA record. Who uses it over IPv6?
- All clients with IPv6, since they try both protocols :: They learn the address only from DNS.
- All clients in the same network, by neighbour discovery :: This finds a MAC address for a known IP address.
+ Only those who type the address
- Nobody, the server refuses without a record :: The server knows nothing about it.
= This gives you time to test in peace.
? Why a TTL of 300 seconds on the day of the switch-on?
- The record expires by itself after the test :: It remains until you delete it.
- Browsers then prefer the IPv6 address :: The TTL has no influence on this.
+ The way back takes only minutes
- The name server has less work with it :: It gets more queries, not fewer.
= Others forget the record after five minutes.
? Client networks must go back to IPv4 at once. What do you do?
- Unplug the router and wait :: The hosts keep trying it, and IPv4 would be gone too.
+ Advertise with router lifetime 0
- Switch off IPv6 on every PC by hand :: This takes days and is forgotten later.
- Delete all AAAA records of the company :: Foreign websites have their own.
= One setting on the router, and all hosts drop the default route within seconds.
@practice What does the user notice? | eyeballs v6=broken servers=4
IPv6 is broken here. Compare programs with and without Happy Eyeballs.
?input How many milliseconds does the page with four servers take in total? (whole number)
+ 1100
+ 1,100
= Four times 250 ms head start plus 25 ms connection.
? Switch Happy Eyeballs off. Which kind of program shows you the fault most clearly?
- A modern browser with many tabs :: It switches over after 250 ms.
- A phone with a mobile connection :: This is another network.
+ A backup job without this technique
- A ping over IPv4 :: This does not touch the fault.
= It waits about 21 seconds per server. Such complaints are the best early warning.
? Set IPv6 to 300 ms. Who wins, and what does this mean?
- IPv6, as its head start makes up for everything :: 250 ms are not enough here.
+ IPv4: a detour can switch IPv6 off unnoticed
- Neither, both connections are cut off :: The faster one stays.
- IPv4, because IPv6 is broken :: It answers, only late.
= 275 ms against 300 ms. IPv6 works and is still not used. Only separate monitoring shows this.

== challenge | Challenge: the switch-on plan | 12
@text
A company with 300 employees has IPv6 on the border router and in the server network. A colleague submits this plan for approval:

```
Friday 17:30   AAAA records for www, mail and intranet, TTL 86400
Friday 17:45   Router advertisements on for all 12 client networks
Friday 18:00   Short test: open www in the browser. Done.
Way back:      if necessary, switch the router advertisements off
Open points:   firewall rules for IPv6 follow next week
```
@quiz
? Which point forbids the switch-on entirely?
- The time, because users have already left :: Unfavourable, but not forbidden.
- The long TTL, because it slows pages down :: It only lengthens the way back.
+ The missing firewall rules for IPv6
- Twelve networks, as a router can only advertise one :: It can do one per interface.
= For a week, 300 PCs with global addresses would be reachable or cut off, depending on the default.
? The test at 18:00 is successful. What does it prove?
- That IPv6 works for the website :: The browser may have used IPv4.
- That all three services can be reached over IPv6 :: Only one was opened.
- That the client networks are correctly set up :: One PC in one network was tested.
+ Almost nothing, perhaps it was IPv4
= Happy Eyeballs hides a fault. The test must force IPv6, for each service and from each network.
?match Improve the plan.
+ TTL 86400 -> 300 seconds until everything is quiet
+ All 12 networks at once -> First the IT department, then one network at a time
+ Friday 17:30 -> Tuesday morning with everybody present
+ Switch advertisements off -> Advertise with router lifetime 0
= Small, visible, quickly undone.
? A month later you ask: may the IPv4 addresses of the clients be removed? What do you need for this decision?
- The opinion of the users, who have not complained :: They do not know which protocol they use.
+ The list of what still runs over IPv4
- A second Internet line that only carries IPv4 :: This would only preserve the old state.
- A longer prefix for every client network :: A LAN stays a /64.
= Flow data from the border and the server network shows it. Whatever remains needs NAT64 or an exception.

%% ipv6-security-ops | Security and Troubleshooting | The protocol you did not know was on.
== firewalling-icmpv6 | Firewall rules for IPv6 | 12
@goals
- Permit what is required and nothing more
- Replace the accidental protection of NAT with rules
- Check that both protocols are treated alike
@terms
- Stateful inspection: only replies to one’s own connections are allowed in
- Rule parity: what applies to IPv4 applies to IPv6 as well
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
### One intention, two rule sets
Many firewalls keep separate lists for IPv4 and IPv6. Whoever maintains one forgets the other. Three habits help:

- **Write rules with names, not addresses.** An object “WEB1” contains both addresses, and one rule covers both. On Linux, an nftables table of the family `inet` does the same.
- **Name whole prefixes for clients**, as their addresses change daily. Individual addresses only for servers.
- **Test the forbidden over both protocols** from outside: a port that is closed over IPv4 has to be closed over IPv6.
@example Tightened too much
After a security course, an administrator blocks “all ICMPv6” on the firewall’s inside interface. Within a minute IPv6 is dead: the firewall can no longer answer neighbour solicitations, and nobody finds its MAC address. In IPv4 the same rule would only have prevented ping, since ARP is not part of ICMP. In IPv6, ICMP is the foundation.
@check
? What replaces the side effect of NAT, that nobody gets in uninvited?
- A shorter prefix, so that fewer addresses are visible :: The number of addresses protects nobody.
+ A firewall that only lets replies in
- Temporary addresses, which nobody can guess :: They become visible with every connection.
- Nothing, global addresses are always open :: Addressable does not mean accessible.
= The same protection, but by intention instead of as a by-product.
? Which ICMPv6 message must always pass through the firewall?
- Router advertisement :: Only valid on the link, never forwarded.
- Redirect, so that hosts learn better ways :: It could divert hosts.
+ Packet too big
- Neighbor solicitation :: Only valid on the link, never forwarded.
= Without it, large packets vanish.
? Port 3389 is closed from outside over IPv4. What do you know about IPv6?
- It is closed too, as the rule names the port :: The rule may exist only in the IPv4 list.
- It is closed, since nobody finds the server among 2⁶⁴ addresses :: DNS and logs give the address away.
- It is open, as IPv6 firewalls permit everything :: This depends on the device.
+ Nothing until you have tested it
= Two rule sets, two tests.

== first-hop-security | Protecting the local link | 12
@goals
- Name the forgeries that are possible on the link
- Assign a protective function of the switch to each
- Switch RA Guard on without shutting out the real router
@terms
- RA Guard: the switch lets router advertisements in only on trusted ports
- DHCPv6 Guard: the same for the replies of DHCPv6 servers
- ND inspection: the switch checks neighbour messages against known mappings
@theory
### Everyone may claim anything
Neighbour discovery trusts the link. It knows no password and no signature in everyday use. Four kinds of forgery follow from this, and three of them have relatives in IPv4:

| Forgery | Effect | Relative in IPv4 | Protection |
|---|---|---|---|
| Router advertisement | foreign gateway and prefix | rogue DHCP server | RA Guard |
| DHCPv6 reply | foreign DNS server | rogue DHCP server | DHCPv6 Guard |
| Neighbour advertisement | traffic passes through a foreign device | ARP spoofing | ND inspection |
| Flood of unknown destinations | the router’s neighbour cache overflows | – | limits, /127 between routers |

One rule protects against forgeries from *outside*: neighbour discovery messages must arrive with hop limit 255. Whoever sits on the same link fulfils it, though.
### It also hits networks without IPv6
In a network in which “we have no IPv6”, all PCs are nevertheless waiting for a router advertisement. Anyone who sends one becomes their preferred gateway, and nobody looks there, since monitoring only knows IPv4. That is why RA Guard belongs on access switches **even if you do not use IPv6 at all**.

Most cases are not attacks: a home router with the cable in the wrong socket, a laptop with a shared connection, a virtual machine with a router inside.
### Switching it on without an accident
1. Find out on which port the real router is: from its link-local address to the MAC address, from there to the switch port.
2. Mark this port, and the uplinks leading there, as trusted.
3. Switch RA Guard on.
4. Check on a PC: is there *one* default router, and the right one?

If you swap steps 2 and 3, the whole network loses its gateway, not at once but when the router lifetime runs out, often half an hour later. By then nobody thinks of the switch any more.

Clever attackers hide advertisements behind extension headers. Ask the manufacturer whether the switch discards neighbour discovery messages with such headers; good ones do.
@example Half an hour of calm
At 14:00 an administrator switches RA Guard on, tests with their own PC, and goes for coffee. At 14:30 IPv6 fails in the entire building. The uplink port was not marked as trusted. Until then the PCs had lived on the last advertisement, which was valid for 1800 seconds. Since this day the checklist says: “After switching on, renew the connection of a test PC”, so that it must ask for the router anew.
@check
?match Which function stops which forgery?
+ A laptop announces itself as a router -> RA Guard
+ A box distributes a foreign DNS server by DHCPv6 -> DHCPv6 Guard
+ A PC claims to own the gateway’s address -> ND inspection
= Each message type has its own check on the switch.
? A company does not use IPv6. Does it need RA Guard?
- No, without an IPv6 router there is nothing to protect :: Precisely then the first forged one wins.
- No, IPv4 firewalls also filter router advertisements :: These never cross the firewall.
+ Yes, the PCs wait for an advertisement anyway
- Yes, otherwise IPv4 routing fails :: The two are independent.
= IPv6 is switched on in every current system.
? RA Guard is switched on, and after 30 minutes the whole floor loses IPv6. What was forgotten?
- To restart the PCs, so that they learn the function :: They need not know about it.
- To lengthen the prefix to /96 :: This has nothing to do with it.
- To switch on MLD snooping as well :: It filters groups, not routers.
+ To trust the port towards the router
= Without new advertisements, the default route expires.
@lab v6-rogue-ra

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
- Switch off IPv6 on all PCs and wait for calls :: This removes the symptom and the clue.
+ Call it over each protocol separately
- Buy more bandwidth for the Internet line :: Nothing has been measured yet.
- Restart the DNS server of the company :: There is no sign of a DNS fault.
= First determine which protocol is concerned.
? ping -6 with 56 bytes works, with 1452 bytes there is no answer. Suspicion?
- A wrong DNS entry for the server :: Both pings go to the same address.
- A missing router advertisement :: Then the small ping would fail too.
+ Packet Too Big is filtered
- An address that is used twice :: This would not depend on the size.
= Small ones pass, large ones do not.
? ss -tln shows 0.0.0.0:443 but no [::]:443. What follows?
- The service is not running at all :: It listens over IPv4.
- The firewall is blocking the port for IPv6 :: The output only shows what listens.
- The certificate does not contain the IPv6 address :: This would be checked only later.
+ The service does not accept IPv6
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
- IPv6 is generally slower than IPv4 :: The small ping takes only 12 ms.
+ Browsers switch to IPv4
- The server is overloaded in the morning :: Over IPv4 it answers in 0.18 s.
- The DNS server answers slowly :: The name is resolved in both tests.
= Happy Eyeballs, repeated for each new connection.
? What do the pings prove?
- The server is switched off or has crashed :: It answers small packets.
- The name leads to the wrong address :: The same address answers once and is silent once.
+ Packets of full size do not pass
- The client has no gateway for IPv6 :: Then no ping would work.
= 1200 passes, 1452 (1500 in total) does not.
? Which message ought to reach the server or client?
- Type 134, the router advertisement :: It does not cross routers.
- A TCP RST from the tunnel router :: Routers do not take part in TCP.
- A DHCPv6 reply with a smaller MTU :: DHCPv6 does not know the path.
+ Type 2, Packet Too Big
= The tunnel router sends it, and the sender then reduces its packets to 1480 bytes.
? What is the correct repair?
+ Permit type 2 in the filters on the path
- Switch off IPv6 on all clients of the company :: The cause remains for everybody else.
- Delete the AAAA record of the portal permanently :: This only hides the fault.
- Reduce the hop limit of the packets :: It counts routers, not bytes.
= It removes the cause; deleting the record would only conceal it.
? Which measure prevents such a fault from going unnoticed for months?
- A larger mailbox for error messages :: Nobody had sent a message.
- A second DNS name for the same server :: It would lead to the same place.
+ Monitoring each protocol separately
- A weekly restart of the tunnel router :: The filter stands in another device.
= Otherwise browsers conceal it.

%% exam | IPv6 Addressing: final assessment
?input Shortest form of 2001:0db8:0000:0a00:0000:0000:0000:0001?
+ 2001:db8:0:a00::1
= The longest run of zero groups is replaced.
? Which address is valid?
- 2001:db8::1::2 :: Two double colons.
+ 2001:db8::a:0:0:1
- 2001:db8:12345::1 :: Five digits in one group.
- 2001:db8:g::1 :: g is not a hexadecimal digit.
= One double colon, at most four digits, only hexadecimal.
? Which prefix marks link-local addresses?
- fc00::/7 :: Unique local addresses.
- ff00::/8 :: Multicast groups.
- 2000::/3 :: Global unicast addresses.
+ fe80::/10
= Every IPv6 interface has one.
?input Solicited-node group for 2001:db8:5::aa:bbcc?
+ ff02::1:ffaa:bbcc
= The last 24 bits.
? What replaced ARP?
- DHCPv6, which knows all devices :: It assigns addresses and settings.
- mDNS, which asks the whole link :: It resolves names.
+ Neighbor Discovery
- SLAAC, which forms addresses :: It gives the host its own address.
= Neighbor Solicitation and Advertisement.
? Who tells the host its default gateway?
- The DHCPv6 server, with its reply :: DHCPv6 contains no gateway option.
+ The router itself, in its advertisement
- The DNS server, with an AAAA record :: DNS is used only afterwards.
- The switch, when the link comes up :: It does not know the router.
= It sends a Router Advertisement. DHCPv6 contains no gateway option.
? RA: A = 1, M = 0, O = 0. Where does the address come from?
- From a DHCPv6 server on the link :: M is off.
- From the DNS, by the name of the host :: DNS assigns no addresses.
- It has to be entered by hand :: A = 1 makes this unnecessary.
+ The host forms it itself
= SLAAC.
? What does an IPv6 router do with a packet larger than the MTU of the next link?
- Fragment it, as an IPv4 router does :: Not in IPv6.
- Compress it until it fits :: Routers do not touch the content.
+ Discard it and report the size
- Forward it unchanged and hope for the best :: The link cannot carry it.
= By Packet Too Big. Only the sender may fragment.
?input How many /64 subnets are in a /56?
+ 256
= 2⁸.
? Which size do you plan for an ordinary LAN?
- /120 :: SLAAC would not work.
+ /64
- /96 :: This belongs to NAT64.
- /30 :: This is larger than the block of a provider.
= SLAAC requires it, and there is no scarcity.
? What is the purpose of ULA addresses?
- Faster Internet access for important hosts :: They do not reach the Internet at all.
- Encryption between two sites :: An address encrypts nothing.
- Translation to IPv4 at the edge :: This is done by NAT64 with its own prefix.
+ Internal use, independent of the provider
= fd… with a random part.
?input Which IPv4 address is in 64:ff9b::c000:221?
+ 192.0.2.33
= c0 = 192, 00 = 0, 02 = 2, 21 = 33.
? Why must ICMPv6 not be blocked completely?
- Because web servers check by ping whether clients exist :: They do not.
+ It finds neighbours and packet sizes
- Because DNS sends its queries over it :: DNS uses UDP and TCP.
- Because TCP runs over it :: TCP is a protocol of its own.
= It is part of the basic functions.
? An IPv6 fault is hidden by browsers. Why?
- Browsers do not use IPv6 on purpose :: They even prefer it.
- The provider repairs it in the background :: It knows nothing about it.
+ They change to IPv4 after a moment
- DNS removes the faulty record by itself :: Records stay until somebody deletes them.
= This is Happy Eyeballs. Hence monitor both protocols separately.
? What is the use of a source address :: in a Neighbor Solicitation?
- Asking all routers for a prefix :: This is a Router Solicitation.
- Leaving a multicast group :: This is done by MLD.
- Finding the DNS server of the link :: It comes from the advertisement or DHCPv6.
+ Checking whether an address is free
= Duplicate Address Detection.

? ping reports: “From 2001:db8:f::2 Destination unreachable: No route”. Where do you look?
- At the cable of your own computer :: The packet has already passed a router.
- At the service on the destination host :: It would report “Port unreachable”.
+ At the routing table of 2001:db8:f::2
- At the rules of a firewall :: It would say “prohibited” or nothing.
= The sender of the message is the place of the fault.
? A server with a stable address is rejected by a partner’s firewall, but only on some days. What do you check first?
- Whether its cable is plugged in properly :: Then all connections would suffer.
+ Whether it goes out with temporary addresses
- Whether the partner has switched on DNS64 :: This concerns names of IPv4 servers.
- Whether its prefix is shorter than /64 :: This would not change from day to day.
= The sender address changes, the partner’s rule does not.
? An address has the state “deprecated”. What does this mean?
- It is used twice and has been blocked :: This would be “duplicate” or “dadfailed”.
- It may only be used on the local link :: The scope stays global.
- It is being checked and not yet valid :: This is “tentative”.
+ Only old connections still use it
= The preferred lifetime has ended, the valid lifetime has not.
? Two default routers with different fe80 addresses appear on a PC, and you only know one. What is the most urgent question?
- Which of them has the shorter address :: The notation says nothing.
- Whether the PC needs more memory for two routes :: Two lines need none worth mentioning.
+ Behind which switch port the other one is
- Whether IPv4 has the same fault :: The advertisements concern IPv6 only.
= MAC address, MAC table, port. Afterwards RA Guard.
?order Put the introduction of IPv6 for a web server in order.
+ Set address, service and firewall rule
+ Test over IPv6 alone, by address
+ Publish the AAAA record with a short TTL
+ Raise the TTL after quiet days
= The record invites the users, so it comes after the test.

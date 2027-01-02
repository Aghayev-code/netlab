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
- The network has room for exactly 20 hosts :: 12 host bits remain, that is 4094 hosts.
+ The first 20 bits name the network
- The last 20 bits name the host :: It counts from the left, and 12 bits are left over.
- The third octet may reach 20 at most :: It may take any value up to 255.
= 32 − 20 = 12 bits are left for hosts.
? Which address is invalid?
- 10.0.0.0 :: Valid as an address. Whether a host may use it depends on the prefix.
- 172.16.255.255 :: Valid as well; with a short prefix even an ordinary host.
+ 192.168.256.4
- 1.1.1.1 :: A well-known public DNS resolver.
= An octet reaches at most 255.
@practice Read the boundary | subnet cidr=10.8.1.0/22
Set the address and prefix as given and read off the result.
? Is 10.8.1.0/22 usable for a host?
- No, .0 is always the network address :: Only if all host bits are 0. Here two of them lie in the third octet.
- No, it is the broadcast address of the block :: That is 10.8.3.255.
- Yes, but only for the router of the subnet :: Any host may have it.
+ Yes, it lies between 10.8.0.0 and 10.8.3.255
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
- 255.255.254.0 :: 254 = 11111110, seven ones in a row.
- 255.128.0.0 :: 128 = 10000000, that is /9.
+ 255.255.253.0
- 255.255.255.252 :: 252 = 11111100, that is /30.
= 253 = 11111101 has a gap in the ones.
@practice The mask in bits | subnet cidr=10.4.4.200/25
This is the workstation from the example. Move the prefix and read off mask and range.
?input Which mask does /25 have?
+ 255.255.255.128
= One bit of the last octet belongs to the network.
?input What is the first address the PC takes for a neighbour?
+ 10.4.4.129
= The network address is .128. The gateway .1 is not in this range.
? Which is the shortest prefix change that brings back server .20 and gateway .1?
- From /25 to /26 :: The range becomes even smaller.
+ From /25 to /24
- From /25 to /16 :: It would bring them back, and hide other subnets.
- From /25 to /32 :: Then the PC has no neighbour at all.
= One bit less, and both halves are together again.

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
- A :: 240 in the mask is one of the nine possible values.
+ B
- C :: 64 is a normal value. Its problem is another one.
- D :: Mask and wildcard fit together.
= 300 exceeds 255.
?input Which prefix length does A have?
+ /20
= 255.255.240.0: 8 + 8 + 4.
? What is wrong with C as an interface address?
- Nothing, 64 is an ordinary host address :: 64 is a multiple of the block size 32, so all host bits are 0.
- 64 is not allowed in private networks :: Every value from 0 to 255 is allowed.
- /27 is too long for a 192.168 address :: Any prefix length is possible there.
+ It is the network address of its subnet
= The block runs from .64 to .95; usable are .65 to .94.
? What is E?
+ The broadcast address 192.168.1.255
- The last usable host, 192.168.1.254 :: The last bit would be 0.
- The network address 192.168.1.0 :: Then the last octet would consist of zeros.
- An invalid address, since 255 is too large :: 255 is the largest valid value.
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
- A :: It ends at 126.
+ B
- C :: It begins at 192.
- D :: It begins at 224 and is for multicast.
= 172 lies between 128 and 191.
?input How many addresses remain unused if 1000 hosts use a Class B with 65,534 usable addresses?
+ 64534
= 65,534 − 1000, about 98 %.
? Why does knowledge of classes still matter?
- Routers on the Internet still decide by class :: They have used prefixes since the 1990s.
- Switches sort their tables by class :: They know MAC addresses only.
+ Software and people still use the old terms
- Private addresses exist only in class A :: They exist in A, B and C.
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
- Addresses became longer, from 32 to 128 bits :: Longer ones came with IPv6.
- Private addresses are now routed on the Internet :: They still are not.
- Routers have ignored the mask ever since :: On the contrary, they need it for every route.
+ The boundary can lie at any bit and is always stated
= Prefix lengths replaced the classes.
? Two routes match: 203.0.112.0/20 and 203.0.115.0/24. Which is used for 203.0.115.9?
+ /24, because it is more specific
- /20, because it covers more addresses :: The size of a block gives no priority.
- Both in turn, to share the load :: That only happens with equal prefixes.
- Neither, since the two overlap :: Overlapping routes are quite normal.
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
- Public addresses for all of its servers :: 172.30.0.0/16 is private and remains so.
+ More than 95 % of the /16 is free again
- A faster connection between the subnets :: Prefix lengths do not change the speed.
- Nothing, the waste has only been moved :: Only 2084 addresses are occupied now.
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
- 172.32.4.4 :: The range ends at 172.31.255.255.
- 192.169.1.1 :: Only 192.168 is private.
+ 172.31.4.4
- 11.0.0.1 :: Only 10 is private.
= 172.16.0.0/12 reaches up to 172.31.
? Which range is the best choice for a company with home workers?
- 192.168.1.0/24 :: The most frequent range of home routers.
- 192.168.0.0/24 :: The second most frequent one.
- 203.0.113.0/24 :: Reserved for documentation.
+ 10.83.0.0/16
= Rarely used parts avoid overlaps with home routers.
? The WAN port of your router has 100.72.5.9. What follows?
- You have a fixed public address of your own :: 100.64.0.0/10 is not public.
+ The provider translates; you cannot be reached directly
- The router is defective and made the address up :: That would be 169.254.
- The router has joined a multicast group :: Those begin with 224 to 239.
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
+ It could not tell which company a packet is for
- It can store only one single route in total :: Large routers hold over a million.
- The prefix /16 is too long for two entries :: The length of the prefix is not the problem.
- Private addresses must not be routed at all :: Within an organisation they are routed normally.
= The destination address is the only thing it decides by.
? Which advantage does translation have over renumbering?
- It makes troubleshooting easier later on :: The opposite: every address has two forms.
- It gives every host a public address :: Both sides stay private.
+ It works quickly, without changes to the hosts
- It works for every application without exception :: Those that carry addresses in their data fail.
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
- Renumber all 2,140 devices within three weeks :: The machines alone need the manufacturer.
- Enter two equal routes and let the router choose :: Half of the packets would go to the wrong side.
- Change the ERP server to IPv6 only :: Then nobody who uses IPv4 reaches it.
+ Translate the addresses of the connections needed
= Quick and limited, with an end date.
? Which network do you renumber in the long term?
- North, because it is the larger of the two :: 1,900 devices mean more work.
+ South, into 10.60.0.0/16
- Both, into a common 10.1.0.0/16 :: The overlap would stay.
- Neither, translation is enough for ever :: It is a bridge, not a permanent state.
= 240 devices are less work than 1,900.
? Which part of the plan needs the longest lead time?
- The 1,800 DHCP clients in North :: They stay as they are, and would change by themselves.
- The free interface of South’s router :: It is set up in an hour.
+ The 90 machines with fixed addresses
- The route to North’s ERP server :: One line, entered in a minute.
= Third parties and manual work determine the schedule.
? How do you find out whether anyone still uses the old addresses?
+ Watch traffic and ARP entries for some weeks
- Switch it off and wait for the first calls :: That finds them, at the cost of an outage.
- Send an e-mail and ask all the employees :: Hardly anybody knows the address of a machine.
- Check the labels on all of the cables :: They say nothing about addresses in use.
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
- It has received a public address by mistake :: 169.254 is never public.
- It is working as a router for its neighbours :: Nothing points to that.
- Its network cable is not plugged in :: Without a link there is usually no address shown.
+ No DHCP server has answered it
= It assigned itself an address.
? ping 127.0.0.1 succeeds. What is proven?
- The network cable and the card are in order :: Loopback never touches the hardware.
+ The IP software of this computer works
- The default gateway can be reached :: The packet never leaves the computer.
- The DNS server answers its queries :: No name was used here.
= Loopback never touches the hardware.
? Which multicast range do you choose for your own company-wide stream?
- 224.0.0.0/24 :: Routers never forward it.
- 240.0.0.0/4 :: Reserved, and no multicast.
+ 239.0.0.0/8
- 127.0.0.0/8 :: That is loopback.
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
- One of our own computers, so let it in :: Your computers send from inside.
- A normal reply to a request from inside :: A reply has the address of the other side as source.
- A broadcast for the whole of the subnet :: The source says nothing about the receiver.
+ Forged, so discard it
= Your own addresses are inside, not outside.
? Whom does filtering of *outgoing* source addresses protect most?
+ Others, who get no forged packets from you
- Your own servers, which are attacked less :: Attacks on them come from outside.
- The provider, who has to carry less traffic :: The amount hardly matters.
- Nobody, since forged sources are harmless :: Whole attacks are built on them.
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
- A normal stream from an IPTV provider :: There it would be the destination.
+ Impossible: a group can never be a sender
- A DHCP server that serves several subnets :: It sends from its own unicast address.
- A private host behind a faulty NAT :: It would have a private source address.
= A group cannot send.
? Which outgoing rule follows from BCP 38?
- Permit only destinations in 185.10.20.0/24 :: Then nobody would reach the Internet.
- Discard all ICMP messages without exception :: That breaks Path MTU Discovery, and filters no source.
- Permit everything, since it comes from inside :: An infected PC also sits inside.
+ Permit only sources from 185.10.20.0/24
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
- To the end of the whole Internet :: Routers never pass it on.
- To the gateway and from there to all subnets :: The gateway receives it but does not forward it.
+ To the end of its own link
- Only to the DHCP server of the subnet :: All devices on the link receive it.
= Routers never forward the limited broadcast.
? What happens by default to a packet for 10.1.2.255/24 from another subnet?
+ The last router discards it
- The first router blocks it :: This router cannot know that it is a broadcast address there.
- All hosts of the subnet receive it :: That was the case until 1999.
- It is turned into a multicast :: Nobody converts it in this way.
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
- The client asks for the nearest site by ARP :: ARP ends at the own link.
- A country code in the address names the site :: An IPv4 address contains none.
- A central server distributes the packets :: There is no centre, and that is the advantage.
+ Routing leads it along the best path
= Several places announce the same prefix, and each router picks its best route.
? Why is DNS particularly suitable for anycast?
- DNS packets are always sent as broadcast :: They are sent as unicast.
+ One question, one answer, no connection to lose
- DNS servers are all under the same company :: Thousands of organisations run them.
- DNS packets are encrypted and cannot be lost :: Neither is true of ordinary DNS.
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
- It delivers it to all the office PCs :: Only if somebody has expressly permitted it.
- It sends it out to the Internet :: It knows the network 10.40.1.0/24 very well.
+ It discards it, as a directed broadcast
- It answers itself, in place of the PCs :: It is not the receiver.
= The protection against amplification attacks is active by default.
? Two DNS servers, one in each building, are to answer under the same address 10.40.9.53. How is that called and what is required?
+ Anycast; both sites announce the address by routing
- Broadcast; both servers must be in one subnet :: There it would be a conflict.
- A conflict; it can never work in any network :: It is one only within the same subnet.
- Multicast; every client has to join the group :: Clients need no preparation here.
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
- A dynamic address from the pool :: The address could change, and the PCs would no longer find it.
- A link-local address, 169.254.x.x :: It cannot be reached from other subnets.
- A public address of the company :: Nobody on the Internet should print here.
+ A DHCP reservation
= Fixed address, managed centrally.
? Why should the DHCP server itself have a static address?
- Server systems do not support DHCP at all :: They do, and many servers use reservations.
+ It must be there before anyone can get an address
- Static addresses are transmitted faster :: The way an address was assigned plays no part.
- Otherwise it would be given a public address :: A DHCP server gives out what is in its pool.
= It cannot give an address to itself.
? The DHCP pool is .100–.200. A camera has the static address .150. What is the danger?
- None, since cameras do not use DHCP :: That is exactly why the server knows nothing of it.
- The camera could become the gateway :: The gateway is stated in the pool settings.
+ DHCP may give .150 to another device
- The pool could run out within a day :: One address more or less hardly matters.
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

::seq id=dad | Compare the three cases. Why does the check fail in the third?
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
+ So that nobody stores a wrong entry
- Because the host has no MAC address yet :: It has one, and it is in the probe.
- So that the router answers the question too :: It asks everybody, not the router.
- So that the packet can leave the subnet :: ARP never leaves the link.
= The check must not itself cause damage.
? You unplug the server 10.0.0.5, but a ping to it is still answered. Conclusion?
- The cache of the PC answers the ping :: The cache only holds MAC addresses; an echo reply comes from a real device.
- The server keeps running on its battery :: Without a cable no reply would arrive.
- The switch has stored the last reply :: Switches store addresses, no packets.
+ Another device uses the same address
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

%% host-configuration | Setting an Address on Real Systems | Windows, Linux and a router: for now, or for good?
== windows-address | Windows: reading, setting, going back | 13
@goals
- Read all four values of an adapter and where they come from
- Set a static address with PowerShell
- Return completely to DHCP
@terms
- Interface alias: the name of an adapter in Windows, such as Ethernet
- Prefix origin: states whether an address came from DHCP or was entered by hand
- Active store: settings that only apply until the next restart
@theory
### First write down what is there
Before you change anything, save the present state. That takes ten seconds and is your way back:

```
Get-NetIPConfiguration -InterfaceAlias Ethernet
ipconfig /all > before.txt
```

Four values belong together: **address, prefix, gateway, DNS server**. Look at the origin too. `Get-NetIPAddress` shows *Dhcp* or *Manual*. A static address that nobody remembers is the most frequent surprise at a new workplace.
### Set and check
In an administrator window:

```
New-NetIPAddress -InterfaceAlias Ethernet -IPAddress 10.83.10.20 -PrefixLength 24 -DefaultGateway 10.83.10.1
Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 10.83.10.10
```

The first line stores the address for good, it survives a restart. With `-PolicyStore ActiveStore` it applies only until then, which is useful for a test.

Then check the state. Windows asks by ARP whether the address is free:

| AddressState | Meaning |
|---|---|
| Tentative | the check is running |
| Preferred | all right, in use |
| Duplicate | somebody else has it, this address is not used |
### The way back has three parts
Most people only think of the address. Gateway and DNS server stay behind and cause strange faults weeks later:

```
Remove-NetRoute -InterfaceAlias Ethernet -DestinationPrefix 0.0.0.0/0 -Confirm:$false
Set-NetIPInterface -InterfaceAlias Ethernet -Dhcp Enabled
Set-DnsClientServerAddress -InterfaceAlias Ethernet -ResetServerAddresses
ipconfig /renew
```

Finally compare with `before.txt`. In the window of the Windows settings the same three things are one click: *IP assignment: Automatic*, and below it *DNS server assignment*, which is a separate entry.
@example The DNS server from the last job
A field engineer gives a laptop a static address to reach a machine. Afterwards the address goes back to automatic, and the Internet works, if slowly: every page needs several seconds to begin. The DNS entry 10.20.0.5 of the machine network has remained as the first server. Each time Windows waits for it in vain before asking the second. `Get-DnsClientServerAddress` shows it in one line.
@check
? After `New-NetIPAddress` the state shows Duplicate. What does it mean?
- You have entered the command twice by mistake :: Then the command itself would report an error.
+ Another device in the network uses this address
- The adapter now has a second, additional address :: That is allowed and would be shown as Preferred.
- The address is stored in both of the two stores :: That is normal and has nothing to do with the state.
= Somebody has answered the ARP probe. Windows does not use the address.
? You want to try an address that must be gone after the next restart. What do you add?
- `-Confirm:$false` :: It only suppresses the question.
- `-PrefixLength 32` :: This changes the network, not the lifetime.
+ `-PolicyStore ActiveStore`
- `-Dhcp Enabled` :: That belongs to the interface and switches DHCP on.
= Without it Windows writes the address into the persistent store as well.
? The address is back on automatic. What else do you have to reset?
+ The DNS server and the old default gateway
- The MAC address of the network adapter :: It was never changed.
- The name of the computer in the network :: It is independent of the address.
- The speed and duplex mode of the card :: They belong to layer 1 and were not touched.
= They are separate settings and stay until somebody removes them.

== linux-address | Linux: for the moment and for good | 13
@goals
- Read and change addresses with `ip`
- Store a setting with netplan or NetworkManager
- Find out which program is in charge on a strange system
@terms
- iproute2: the tool box with the command `ip`
- netplan: description of the network in a YAML file, customary on Ubuntu servers
- NetworkManager: service that manages connections, customary on desktops and Red Hat systems
@theory
### Four short commands
```
ip -br addr                                addresses, one line per card
ip route                                   routes, including the gateway
ip addr add 10.83.10.20/24 dev eth0        add an address
ip route add default via 10.83.10.1        set the gateway
```

The changes apply at once and are **gone after a restart**. Two things are surprising at first:

- `ip addr add` *adds*. The old address stays, and the card has two. To replace it you also need `ip addr del`.
- `ip` does not check whether the address is free. Ask yourself beforehand: `arping -D -I eth0 10.83.10.20`.
### Storing the setting
Which file counts depends on the system. Two are common. **netplan**, in `/etc/netplan/01-lan.yaml`:

```
network:
  version: 2
  ethernets:
    eth0:
      dhcp4: false
      addresses: [10.83.10.20/24]
      routes:
        - to: default
          via: 10.83.10.1
      nameservers:
        addresses: [10.83.10.10]
```

`netplan apply` activates the file. In YAML the indentation is part of the meaning: two spaces per level, never tabs.

**NetworkManager** stores everything by command:

```
nmcli con mod lan ipv4.method manual ipv4.addresses 10.83.10.20/24 ipv4.gateway 10.83.10.1 ipv4.dns 10.83.10.10
nmcli con up lan
```

If you do not know the system, ask first: `networkctl` and `nmcli device` show who manages the card. If you change the file of the wrong program, nothing happens, until after the next update suddenly something does.
### Testing with a safety net
::configlife system=linux | Run the commands in different orders and restart the device in between.

`netplan try` activates the new setting and waits for the Enter key. If you do not press it within 120 seconds, for example because you have just cut your own connection, the old setting returns. On a server in another city this is the only right way.
@example The server that came back wrong
In March an administrator repairs a server at night with `ip addr add` and `ip route add`. Everything runs. In October a power cut lasts longer than the battery. All servers start again, only this one cannot be reached: it has the address from two years ago. Nobody remembers the night in March. Since then the rule has been: whoever uses `ip` writes the file as well, on the same day.
@check
? You run `ip addr add 10.83.10.20/24 dev eth0` on a server with 192.168.1.20/24. What does `ip -br addr` show?
- Only 10.83.10.20/24, the new one replaces the old one :: `add` means add.
- Only 192.168.1.20/24 until the next restart :: It is the other way round: the new one applies at once.
- An error, since a card can have only one address :: It can have as many as you like.
+ Both addresses, side by side
= That is useful for moving without an interruption.
? You have edited the netplan file, but the address has not changed. What is missing?
- A new network cable :: The setting has not even been activated.
+ `netplan apply`
- A new MAC address :: It has nothing to do with it.
- `ip addr show` :: It only displays.
= File and running configuration are two different things.
? Why is `netplan try` recommended for a server far away?
- It changes the server without interrupting any connection :: Connections to the old address may well break.
- It checks whether the address is free in the network :: For that you need `arping -D`.
+ It goes back by itself if you lose the connection
- It sends a copy of the file to the network team :: It knows nothing of teams.
= Without your confirmation the old setting returns after 120 seconds.

== router-and-rollback | Routers, and changing without locking yourself out | 12
@goals
- Tell the running from the startup configuration
- Change the address through which you are connected
- Prepare a way back before every change
@terms
- Running configuration: what the router is doing now
- Startup configuration: what it loads at the next start
- Rollback: planned return to the last good state
@theory
### Two configurations in one device
A router applies each line the moment you press Enter. Nothing is stored yet:

```
R1(config)# interface g0/0
R1(config-if)# ip address 10.83.10.1 255.255.255.0
R1(config-if)# no shutdown
R1# copy running-config startup-config
```

Unlike Linux, a new `ip address` *replaces* the old one. If both are to work for a while, add the word `secondary`.

| | Now | After a restart |
|---|---|---|
| Linux `ip addr add` | yes | no |
| netplan file without `apply` | no | yes |
| Windows `New-NetIPAddress` | yes | yes |
| Router, without `copy` | yes | no |
### Sawing off the branch
If you change the address through which you are connected, your session ends with this line. The remedy is an order in which there is always one way left:

1. **Add** the new address, keep the old one.
2. Connect to the **new** address in a second window.
3. Only if this works: remove the old address there.
4. Store the configuration, last of all.
### The timer as life insurance
Before a risky change you give the router an appointment:

```
R1# reload in 10
   ... make the change, test it ...
R1# reload cancel
R1# copy running-config startup-config
```

If you lock yourself out, the router restarts after ten minutes with the *stored*, old configuration. That is why you must not store before testing. Newer systems can do it without a restart: `configure terminal revert timer 10`, confirmed with `configure confirm`. On Linux the counterpart is `netplan try`.
@example Eleven minutes instead of a journey
A technician in Baku changes the address of a router in Ganja and mistypes one digit. The session freezes. A year ago that would have meant a journey of four hours. This time `reload in 10` had been entered before. After eleven minutes the router is back with the old address, and at the second attempt the digit is right.
@check
? A router has run with new addresses for a year. After a power cut the old ones are back. Why?
- The power cut has damaged the memory of the router :: Then it would hardly have a complete old configuration.
- The DHCP server has given it the old addresses :: Routers have static addresses.
+ The running configuration was never stored
- The neighbours still had the old addresses in the ARP :: ARP entries do not configure a router.
= `show running-config` and `show startup-config` would have shown the difference at any time.
?order Change the address of a remote router through which you are connected yourself.
+ Set the timer with `reload in 10`
+ Add the new address beside the old one
+ Connect to the new address in a second window
+ Remove the old address there
+ Cancel the timer and store
= At every moment there is one way in, and a way back.
? You have entered `reload in 10` and stored the new configuration at once. Then you lock yourself out. What does the restart do?
+ It loads the same wrong configuration again
- It brings back the last one that was working :: The router does not know which one worked.
- It deletes both, so that the router is empty :: A restart deletes nothing.
- It asks for the new address on the screen :: Nobody is sitting there.
= The timer only helps as long as the startup configuration is still the good one.
@practice Now or after the restart? | configlife system=router
Try all three systems. Before each restart, say what will remain.
? Router: only `ip address …`, then a restart. Which address is active?
- 10.83.10.20, as it was the last one entered :: It was never stored.
- Both of them, one after the other :: On a router the new one replaces the old one.
+ 192.168.1.20, the stored one
- None, the interface stays without an address :: The startup configuration contains one.
= Running configuration without `copy` lives until the next restart.
? Linux: which two steps make the new address active *and* permanent, with the old one gone?
+ Edit the file, then `netplan apply`
- `ip addr add`, then a restart :: The restart removes the new address.
- `ip addr add`, then `netplan apply` :: Without an edited file the old setting returns.
- `netplan apply`, then edit the file :: Then the file waits for the next restart.
= First describe, then activate.
? Windows: you run only the second command. What is stored for the next start?
- Nothing at all :: Without ActiveStore Windows stores it.
- Only the new address :: The old one has not been removed.
- Only the old address :: Look at the right-hand box.
+ Both addresses
= Here as well, adding is not replacing.

== challenge | Challenge: a branch gets new addresses | 25
@lab renumber-site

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

::planmap plan=requests nets=9 | Assign more and more networks, then switch to the numbering by site.
### How much reserve?
Private space costs nothing, renumbering costs weekends. Therefore be generous:

- Every site gets a complete block, even if it is small.
- Leave gaps between functions: 10, 20, 30 instead of 1, 2, 3.
- Do not fill a subnet beyond 60–70 %.
- But no single huge subnet: above a few hundred hosts, divide.

With public addresses the opposite applies: there you must calculate exactly.
### One plan from start to finish
A dental laboratory has three sites. This is how the plan is made, in five steps:

**1. Ask.** Count devices, and ask what will come. Baku: 140 PCs, 90 phones, 12 servers. Ganja: 35 PCs, 20 phones. Sumgait: opens next year, about 30 people. Guests everywhere. Existing networks: 192.168.1.0/24 at two sites, and a partner who uses 10.0.0.0/16.

**2. Choose the block.** 10.80.0.0/13 covers 10.80 to 10.87 and collides neither with the partner nor with home routers.

**3. Divide by site.** 10.81 Baku, 10.82 Ganja, 10.83 Sumgait. 10.84 to 10.87 stay free, 10.80 is for links between the sites.

**4. Divide by function**, the same everywhere, third octet = VLAN number:

| VLAN | Function | Baku | Ganja | Largest need | Filled |
|---|---|---|---|---|---|
| 10 | PCs | 10.81.10.0/24 | 10.82.10.0/24 | 140 | 55 % |
| 20 | phones | 10.81.20.0/24 | 10.82.20.0/24 | 90 | 35 % |
| 30 | servers | 10.81.30.0/24 | – | 12 | 5 % |
| 40 | guests | 10.81.40.0/23 | 10.82.40.0/23 | 300 | 59 % |
| 99 | management | 10.81.99.0/24 | 10.82.99.0/24 | 25 | 10 % |

**5. Divide the subnet**, also the same everywhere, and enter it in the register before the first device is configured:

```
subnet         VLAN  site  purpose  gateway     pool        owner     date
10.81.10.0/24  10    BAK   PCs      10.81.10.1  .100–.239   IT Baku   2026-03-02
```

Now test the plan with three questions. Which route does Ganja need to Baku? One: 10.81.0.0/16. Where does Sumgait go? It is already in the plan. What if Baku grows to 250 PCs? A second network 10.81.11.0/24 is free beside the first.
@example Ten sites, two hundred routes
A logistics company has grown for eight years and assigned “the next free network” each time. Each router holds 214 routes, and firewall rules contain long lists. With the new plan every site gets a /16. After six months of step-by-step migration there are eleven routes, and the rule “warehouse scanners may reach the database” is one line instead of 38.
@check
? What is the greatest advantage of a hierarchical plan?
- Addresses are assigned faster by DHCP :: DHCP does not care about the plan.
+ One route per site, however many subnets it has
- The sites can do without routers between them :: Subnets always need a router.
- It saves addresses, since nothing is left over :: It uses more of them, and deliberately so.
= Blocks that belong together can be summarised.
? Why number functions 10, 20, 30 instead of 1, 2, 3?
- Because 1, 2 and 3 are reserved numbers :: They are ordinary values.
- Because VLAN numbers are multiples of ten :: Any number from 1 to 4094 is possible.
- To save addresses in every single site :: It costs addresses, which is acceptable in private space.
+ To leave room for additions in between
= Growth fits in without breaking the pattern.
? A subnet /24 has 230 occupied addresses. What do you advise?
- Nothing yet, since 24 are still free :: One new team, and the pool is empty.
- Shorten the prefix on the PCs, one by one :: Until the last one is done, two masks are in use.
+ Plan a second or a larger subnet now
- Move the printers to 169.254.0.0/16 :: They would be cut off from everybody else.
= Above about 70 % you should act, before the pool is empty.
@practice Count the routes | planmap plan=requests nets=12
Twelve networks have been given out in the order of requests.
?input How many lines do the routing tables need for all three sites together?
+ 11
= Only 10.80.8.0 and 10.80.9.0 went to the same site one after the other, by luck. They become 10.80.8.0/23.
?input Switch to the numbering by site and function. How many lines now?
+ 3
= One /16 per site, and it stays at three with every further network.
? Ganja gets a tenth, eleventh and twelfth network. What has to be changed at the other sites with the plan by site?
- Three new routes on every single router :: That applies to numbers in the order of requests.
- The mask of the route, which becomes shorter :: The /16 covers them already.
+ Nothing, the block is already known there
- The gateway address of each of the subnets :: Gateways are a local matter of Ganja.
= That is what hierarchy is for.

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
+ The device may be off or may ignore pings
- A ping only checks the MAC address :: It checks whether an IP address answers.
- Free addresses answer a ping as well :: Nobody is there to answer.
- Every router blocks pings by default :: Most forward them, and neighbours need no router.
= Only a maintained register gives information.
? A scan finds 10.2.0.77, which is not in the register. What do you do?
- Assign the address to the next new device :: It is already in use.
- Ignore it, since the register is the truth :: The register is to be true. Here it is not.
- Delete the register and rebuild it from the scan :: Then purpose and owner would be lost.
+ Find out which device it is
= Unknown devices are either forgotten or unwanted.
? Which rule keeps a register reliable?
- Configure first, enter it when there is time :: There never is.
+ Enter first, configure second
- Every department keeps a list of its own :: Then there are several truths.
- All entries are deleted once every year :: Then you would begin with nothing each time.
= The register is the source, not the minutes afterwards.

== challenge | Challenge: six sites and room to double | 11
@text
A company with six sites, at most 12 within ten years, plans with 10.96.0.0/12 (10.96.0.0 to 10.111.255.255). Every site needs subnets for office (up to 400 devices), phones (200), servers (30), guests (300) and management (40), with room for the unforeseen.
@quiz
?input How many /16 networks are there in 10.96.0.0/12?
+ 16
= 2⁴: 10.96 to 10.111.
? Which block per site makes sense?
- One /24 per site :: 254 addresses do not even suffice for the office.
- One /12 per site :: That is the entire space, for a single site.
+ One /16 per site
- One /30 per site :: It has two usable addresses.
= 16 blocks for 12 sites, each easy to remember.
?input Smallest prefix for the office with 400 devices?
+ /23
= 510 usable addresses.
? The sites are numbered consecutively from 10.96. What does the route to site 3 look like at the other sites?
+ 10.98.0.0/16
- 10.3.0.0/16 :: This block does not belong to the plan.
- 10.96.3.0/24 :: That lies within site 1.
- 10.99.0.0/16 :: That is site 4, since counting begins at 10.96.
= Site 1 = 10.96, site 2 = 10.97, site 3 = 10.98; one line for everything.
? Management gets a /24 instead of a /26, although 40 devices would fit in 62. Is this wrong?
- Yes, it wastes money for 200 addresses :: Private addresses cost nothing.
- Yes, management needs exactly the right size :: No rule says so.
- Yes, larger subnets slow down the routing :: The prefix length does not change the speed.
+ No, equal sizes make the plan simpler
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
- It makes forwarding between the ports faster :: No packet passes through it on the way.
+ It can be reached while any path is left
- It replaces the default gateway of the hosts :: They need an address in their own subnet.
- It is needed for ARP on each of the ports :: ARP uses the address of the respective interface.
= It does not depend on any single physical interface.
? A switch can be managed from its own subnet but not from another one. What is missing?
- A loopback cable on one of its ports :: That is a tool for testing.
- An entry in its own MAC table :: The table fills by itself.
+ A default gateway on the switch
- A DHCP pool for the management :: Its address is there and works.
= Its replies do not find the way back.
? When is a secondary address sensible?
+ For a while, during a renumbering
- For good, to separate guests from staff :: Both would share one broadcast domain.
- Whenever a link needs twice the bandwidth :: An address adds no bandwidth.
- On every router port, as a precaution :: It only makes the network harder to understand.
= Two subnets on one VLAN are a transitional state.

== p2p-links | Point-to-point links | 30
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
- 10.0.0.8 and 10.0.0.9 :: .8 is the network address. With /31 this would be right.
- 10.0.0.10 and 10.0.0.11 :: .11 is the broadcast address.
- 10.0.0.8 and 10.0.0.11 :: These two are exactly the ones you may not use.
+ 10.0.0.9 and 10.0.0.10
= Block of four: .8 network, .11 broadcast.
? Why use one common block for all transit networks?
- Routers forward packets faster that way :: The speed is the same.
+ Filters and documents can treat it as one
- The IANA requires it for private networks :: It makes no rules for the inside of a network.
- Otherwise ARP would not work on the links :: ARP works with any address.
= Order simplifies everything that comes later.
@practice The smallest networks | subnet cidr=10.255.0.9/30
Compare /30, /31 and /32 for the same address.
?input One end is 10.255.0.9/30. Which address does the other end get?
+ 10.255.0.10
= The block is .8 to .11, and only .9 and .10 are usable.
?input And with /31?
+ 10.255.0.8
= The pair always begins with an even number: .8 and .9.

@lab cli-from-plan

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
- It doubles the bandwidth for the packet :: The line stays as it is.
- It encrypts the content of the packet :: A marking hides nothing.
+ Nothing; only the queues give it an effect
- It chooses a shorter path through the network :: The path depends on the destination.
= DSCP is a wish that every router must be configured to respect.
?input Which decimal value does AF31 have?
+ 26
= 8 × 3 + 2 × 1.
? Where should the trust boundary lie?
+ On the access switch
- At the Internet provider :: By then the packet has crossed your whole network.
- In the PC of the user :: It is outside your control.
- In the core of the network :: The access layer would work with false markings.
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

::fragments data=3980 mtu=1500 | Reduce the MTU and watch number, size and offset of the pieces.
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
- MF is 1 and the offset is 0 :: That is the first one.
- Its TTL has reached the value 0 :: Such a packet would be discarded.
- It has an identification of its own :: This number is the same for all fragments of the packet.
+ MF is 0 and the offset is above 0
= No more fragments follow.
? Who reassembles the fragments?
- The next router :: Routers forward fragments individually, possibly over different paths.
+ The destination host
- The last switch :: Switches do not look into the IP header.
- The sending host :: It never sees them again.
= Only there do all parts arrive.
@practice Find the fields | header name=ipv4
Click on the fields of the header.
? Which three fields serve fragmentation?
- Version, TTL, protocol :: They have other tasks.
- Source, destination, checksum :: They are in every packet, divided or not.
+ Identification, flags, fragment offset
- Header length, total length, DSCP :: The length changes, but it does not put the parts in order.
= They are together in the second row of the header.
? In which unit does the fragment offset count?
+ Eight bytes
- Single bits :: Nobody cuts a byte in two.
- Single bytes :: 13 bits would reach only 8191 bytes.
- 1500 bytes :: The MTU differs from link to link.
= 13 bits for up to 65,535 bytes require steps of eight.
@practice Cut it yourself | fragments data=2980 mtu=1500
Calculate first, then compare with the table.
?input Data 2980, MTU 1400. How many bytes of data does the first fragment carry?
+ 1376
= 1380 would fit, but it is no multiple of eight.
?input And what is in the offset field of the second fragment?
+ 172
= The 1376 bytes before it, divided by eight.
? One more byte of data than fits into one packet: 1481 bytes at MTU 1500. What does the last fragment look like?
- 1481 bytes of data, since the router makes an exception :: The link cannot carry more than its MTU.
+ 1 byte of data behind a header of 20 bytes
- 740 bytes of data, as both halves are made equal :: The router fills each fragment as far as possible.
- None, the single byte is added to the first one :: The first one is already full.
= Twice the packets for one byte. That is why senders keep to the MTU.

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
- DSCP 0 is discarded on path 2 :: The short packet has the same source and arrives.
- The TTL is used up on path 2 :: Then the small packets would not arrive either.
- B has no free memory for files :: Over path 1 the same transfer works.
+ A link there has a smaller MTU, and A is not told
= Full-size packets disappear, small ones pass.
? Which message is missing in the capture?
- ARP reply :: Without it not even the small packet would get out.
+ ICMP “fragmentation needed”
- ICMP “time exceeded” :: That belongs to a used-up TTL.
- TCP reset :: Nobody has refused the connection.
= The router should have reported it, but a filter discards it.
? Which measure solves the cause and not merely the symptom?
- Set the DSCP value of the transfer to EF :: Priority does not make a packet smaller.
- Increase the TTL at the sender to 255 :: The TTL has nothing to do with it.
+ Permit this ICMP message in the filter
- Limit the size of files to 1400 bytes :: Files are always divided into many packets.
= Then Path MTU Discovery works.
?input As an immediate measure the MSS is limited. Path 2 has an MTU of 1400. Which MSS do you set?
+ 1360
= 1400 − 40 bytes for IP and TCP.

%% neighbour-and-duplicate | Neighbours and Duplicates | How long an entry lives, and when two devices claim it.
== arp-entry-life | The life of an ARP entry | 12
@goals
- Read the states of a neighbour entry
- Say how long a wrong entry survives on PC, switch and router
- Tell “no answer” from “old answer”
@terms
- Reachable: the entry was confirmed a moment ago
- Stale: the entry is still used, but no longer certain
- Probe: the host asks the known MAC address directly whether it is still right
- Incomplete: a question is open and nobody has answered yet
@theory
### Four states
::seq id=arplife | First follow an ordinary entry, then give the server a new network card.

An entry is not simply there or gone. Windows and Linux keep a state beside it, and this state tells you more than the address:

| State | Meaning | In troubleshooting |
|---|---|---|
| Reachable | confirmed within the last 30 seconds or so | the neighbour is alive |
| Stale | older, will be checked at the next use | normal, no fault |
| Delay, Probe | the check is running | wait five seconds and look again |
| Incomplete, Unreachable, Failed | asked, no answer | target off, wrong VLAN, wrong address or wrong mask |

```
> Get-NetNeighbor -AddressFamily IPv4
IPAddress      LinkLayerAddress   State
10.1.5.1       02-00-5E-00-05-01  Reachable
10.1.5.30      02-00-5E-00-05-30  Stale
10.1.7.9       00-00-00-00-00-00  Unreachable
```

On Linux the same list is called `ip neigh`. The last line here is a find: 10.1.7.9 belongs to another subnet, so this PC should never have asked for it. Its mask is too short.
### Three memories, three lifetimes
When a server gets a new network card, three devices still remember the old address, each for a different time:

| Memory | Usual lifetime | What you see |
|---|---|---|
| ARP cache of a PC | checked after about 30 seconds | a pause of a few seconds |
| MAC table of a switch | 5 minutes | hardly anything, the server soon sends |
| ARP table of many routers | 4 hours | unreachable from other subnets, fine from its own |

So the typical complaint after a repair is: “In the same room it works, everybody else cannot get in.” Most systems prevent this by sending a **gratuitous ARP** at the start, which corrects all tables at once. Simple devices do not. Then you delete the entry on the router: `clear ip arp 10.1.5.30`.
@example Four hours of silence
On a Saturday a technician replaces the network card of the access control server and tests it from the PC beside it: everything works. On Sunday morning no door in the building opens, since the door controllers are in another subnet. The router still has the old MAC address. By the time the technician arrives, the fault has gone: the four hours were over. Since then the test list contains one more line: *test from another subnet as well*.
@check
? An entry for the printer shows the state Stale. What does that tell you?
- The printer is switched off or has lost its cable :: Then the next use would end in Unreachable.
+ Nothing bad, it was simply not used for a while
- Another device has taken over its IP address :: The address would change, not the state.
- The PC has the wrong subnet mask :: A mask has no influence on this state.
= Stale is the normal resting state of an entry.
? After replacing a network card, a server is reachable from its own subnet, but not from others. Where is the old address stored?
- In the DNS, which still has the old name :: The IP address and the name have not changed.
- In the MAC table of the switch in the other building :: This switch only knows the router, not the server.
- In the ARP cache of every PC in the other subnets :: They ask for their own gateway only.
+ In the ARP table of the router
= Everybody from outside comes through this one table.
? `ip neigh` on a PC with 10.1.5.20/24 lists 10.1.9.4 as FAILED. What is suspicious?
+ It should have asked for the gateway instead
- The device 10.1.9.4 is switched off :: Even then a PC with /24 would only ask for its gateway.
- The switch has deleted the entry :: A switch has no influence on this list.
- The PC has two network cards :: Possible, but nothing in the line points to it.
= An ARP question for an address of another subnet always means: the real mask differs from the planned one.

== ipv4-troubleshooting/duplicates-proxyarp | Duplicates, stale ARP and proxy ARP | 11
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
+ Its mask is too short, and proxy ARP hides it
- The gateway has ten IP addresses in this subnet :: Then they would all lie in this subnet.
- This is the normal state of every PC :: Normally only the gateway’s own address appears.
- The switch is flooding all of the frames :: Flooding does not change any ARP entry.
= The PC sends ARP requests for remote addresses, and the router answers them.
? After replacing the network card of a server, one single router no longer reaches it. What helps fastest?
- Give the server a new IP address :: Then every client has to be changed.
- Restart the switch in between :: It has learned the new address long ago.
- Extend the DHCP pool by some addresses :: The address of the server has not changed.
+ Clear the ARP entry on this router
= The router still uses the old MAC address.
? Why is proxy ARP often switched off?
- It uses too much bandwidth on the link :: A few small answers hardly matter.
+ It conceals configuration errors
- It prevents all broadcasts in the subnet :: It answers them, it does not stop them.
- It changes the MAC address of the servers :: It only names its own.
= Errors should show themselves early.

== challenge | Challenge: who answers for .60? | 10
@text
The time clock of a factory has the address 10.1.5.60. Since this morning only some employees can clock in. You collect three outputs within one minute:

```
PC-A> arp -a 10.1.5.60      00-1b-c5-07-20-3c
PC-B> arp -a 10.1.5.60      da-4e-19-83-c2-05
SW1# show mac address-table | include da4e.1983.c205
      5    da4e.1983.c205    DYNAMIC     Gi1/0/48
```

Port 48 leads to an access point. The DHCP pool of this subnet is 10.1.5.50 to 10.1.5.200.
@quiz
? What do the first two outputs prove?
- The cache of PC-B is stale and only has to be deleted :: The second address really exists, behind port 48.
+ Two devices use 10.1.5.60 at the same time
- The router answers for the clock with proxy ARP :: Then it would be the known MAC address of the gateway.
- The time clock has two network cards in use :: The second one would hardly be connected by Wi-Fi.
= Two places, two answers, and the second MAC address has been seen on a port.
? What kind of device is da-4e-19-83-c2-05 probably?
- A second time clock made by the same company :: Its address would begin with 00-1b-c5 as well.
- The access point itself, on its cable side :: Possible in theory, but a maker’s address does not have the local bit.
- The router, since it is seen on a switch port :: Every device is seen on some port.
+ A phone or laptop with a random address
= The second digit A marks a locally set address, and the port leads to Wi-Fi.
? How did the phone get exactly this address?
+ From the DHCP server, because .60 lies in the pool
- From the time clock, which passes on its address :: A device cannot give away its address.
- From the access point, which copies addresses :: It forwards frames and assigns nothing here.
- By calculation from its own MAC address :: IPv4 does not work like that.
= The clock is static and stands in the middle of the pool. It did not answer the check of the server, or there was none.
? What do you do so that it never happens again?
- Delete the ARP entries on all PCs every morning :: The conflict would return within seconds.
- Block this phone by its MAC address in the Wi-Fi :: It simply takes another address, and the next phone gets .60.
+ Turn .60 into a reservation or move the pool
- Give the time clock a shorter subnet mask :: Its address would still be in the pool.
= Fixed addresses and the pool must not overlap. And both belong in the register.

%% ipv4-troubleshooting | IPv4 Address Troubleshooting | Wrong by one digit.
== mask-gateway-faults | Mask and gateway mistakes | 14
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

::hostview prefix=16 | Change one value at a time and watch which targets are lost.

| Mistake | Own subnet | Other subnets |
|---|---|---|
| Address in the wrong network (10.1.6.20) | no | no |
| Gateway wrong (10.1.5.2, free) | yes | no |
| Mask too short (/16) | yes | those within 10.1.x.x no, others yes |
| Mask too long (/25) | the other half only by a detour through the router | works, if the gateway is in the own half |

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
### What each fault prints
Collect these four outputs and compare. You need no guessing:

| Fault | ping neighbour | ping gateway | ping 10.1.7.9 | arp -a afterwards |
|---|---|---|---|---|
| none | Reply | Reply | Reply | gateway and neighbour |
| Gateway .2 entered | Reply | `10.1.5.1`: Reply | Destination host unreachable, from your own address | no entry for .2 |
| No gateway | Reply | Reply | `PING: transmit failed. General failure.` | nothing new |
| Mask /16 | Reply | Reply | Destination host unreachable, from your own address | no entry for 10.1.7.9 |
| Server’s mask wrong | Reply | Reply | Request timed out | gateway is there |

Two lines look alike: wrong gateway and /16. One more ping separates them, to an address on the Internet. With /16 it succeeds. And `tracert` shows the last router that still answered, when the fault lies beyond the gateway.
@example The neighbours are missing
A new server reaches the Internet and its rack neighbours, but not the backup server in the subnet beside it. Firewall? The ping reports “Reply from 10.1.5.20: destination host unreachable”, i.e. from its own address. The mask is 255.255.0.0, taken from the suggestion of the installer. After the change to /24 the server sends to the gateway, and the backup runs.
@check
? Own subnet: works. Internet: works. Neighbouring subnets of the company: not. What is suspicious?
- A wrong gateway :: Then the Internet would not work either.
- A broken cable :: Then nothing at all would work.
+ A mask that is too short
- A wrong DNS server :: Then names would fail everywhere.
= The host considers the neighbouring subnets local.
? “Destination host unreachable” comes from the PC’s own address. What does it mean?
+ The PC asked its own link by ARP, in vain
- The target has received the ping and refuses it :: The packet never left the PC.
- The gateway has no route to this target :: Then the message would come from the gateway.
- The DNS server does not know this name :: That gives a different message, before any ping.
= The packet never left the PC.
? PC → server works, but nothing comes back. Only the PC’s settings were checked. What next?
- Replace the network card of the PC :: It sends without any problem.
- Check the settings of the PC once more :: They have been checked and are right.
- Clear the DNS cache on both computers :: Names are not involved in the reply.
+ Check mask and gateway of the server
= The reply is routed by the server’s configuration.
@practice Break it on purpose | hostview prefix=24
Begin with the right settings. Predict the result before every change.
? Set the address to 10.1.5.200 and the prefix to /25. What is still reached?
- Everything but the Internet :: The server next door is lost as well.
- Nothing at all, not even the own subnet :: The printer .210 lies in the same half.
+ Only the printer
- Only the neighbour PC .90 :: It lies in the other half.
= The range is .128 to .255. The gateway .1 lies outside, so there is no way out.
? Address 10.1.5.20, prefix /16, proxy ARP on. What do you see?
- Nothing works, since the two mistakes add up :: Proxy ARP hides the other mistake.
+ Everything works, although the mask is wrong
- Only the server next door is lost :: That is the picture without proxy ARP.
- Only the Internet is lost :: It is reached through the gateway as always.
= That is how wrong masks survive for years, until a new router answers only for itself.
?input Address 10.1.5.20, prefix /16. For which address does the PC ask when it wants to reach the server next door?
+ 10.1.7.9
= It takes the server for a neighbour and asks for it directly.

== two-gateways | Two cards, two gateways | 12
@goals
- Predict which way a computer with two cards takes
- Recognise replies that leave by the wrong card
- Set up a second network without a second default gateway
@terms
- Default gateway: the way for everything that no other route covers
- Metric: a cost; among equal routes the lowest one wins
- Multihomed: a host with addresses in several networks
@theory
### Only one can be the default
A laptop with cable and Wi-Fi, a server with a backup network, a PC with an active VPN: they all have several addresses. Each card offers its own gateway, and so two lines say “everything else this way”:

```
> Get-NetRoute -DestinationPrefix 0.0.0.0/0
ifIndex DestinationPrefix  NextHop        RouteMetric  ifMetric
12      0.0.0.0/0          10.1.5.1       0            25
17      0.0.0.0/0          192.168.44.1   0            50
```

The line with the **lowest sum of metrics** wins, here the cable. The other one is not a helper that takes half of the load. It waits until the first disappears.

That is useful for a laptop. But if the first gateway is *alive* and merely has no way to the Internet, nothing switches over. The PC keeps sending into the dead end.
### The reply that leaves by the wrong door
A server has 10.1.5.30 for the users and 10.9.0.30 for the backup. Somebody has entered a gateway for both. A user with 10.1.7.20 opens a connection to 10.1.5.30. The request arrives on the first card. The reply goes to 10.1.7.20, a foreign network, and so to the winning default gateway. If that is the one of the backup network, the reply takes a completely different way. A firewall there has never seen the request and discards the reply.

The picture: from the same subnet the server is reachable, from others it is not or only sometimes, for example after each restart differently.
### The right way
1. **One** default gateway per computer, on the card towards the users and the Internet.
2. The second card gets address and mask, but *no* gateway. Its own subnet is reachable without one.
3. If there are further networks behind the second card, enter exactly these as routes.

```
Linux    ip route add 10.9.8.0/24 via 10.9.0.1
Windows  New-NetRoute -DestinationPrefix 10.9.8.0/24 -InterfaceAlias Backup -NextHop 10.9.0.1
```

Which way is really taken is shown by `ip route get 10.9.8.7`, and in Windows by `Find-NetRoute -RemoteIPAddress 10.9.8.7`. Do not guess, ask.
@example The helpful guest Wi-Fi
An employee’s PC is connected by cable and, since yesterday, also to the guest Wi-Fi “because it is faster”. Web pages work, the file server in the next subnet does not. The cable had been plugged in later and got the higher metric after a driver update, so the default route points to the Wi-Fi. The guest network leads only to the Internet. Once the Wi-Fi is switched off, everything works.
@check
? Two default routes have the metric sums 25 and 50. What happens?
- Two thirds of the traffic use the first one :: There is no such division.
- The PC tries both and keeps the faster answer :: It decides by the table, without a test.
+ All of it uses the route with 25
- Windows reports an error and uses neither :: Two default routes are allowed.
= The second only matters when the first has gone.
? A server has a card in the backup network 10.9.0.0/24. All backup devices are in this network. What does this card need?
+ Address and mask, nothing else
- Address, mask and its own default gateway :: Then it would compete with the real one.
- Only a MAC address, since it is a local network :: Without an IP address nobody can reach it.
- The same address as the first card, for failover :: One address in two networks does not work.
= Neighbours in the same subnet are reached directly.
? Requests reach a server with two gateways, but clients from other subnets get no answer. What do you run on the server?
- `ping 127.0.0.1`, to test the IP software :: It works, or no request would be seen.
- `arp -d *`, to clear all the old entries :: The fault would come back at the next packet.
- `ipconfig /flushdns`, to renew the names :: Names play no part in the reply.
+ A route query for the client’s address
= `ip route get` or `Find-NetRoute` shows through which card the reply leaves.


== challenge | Challenge: six hosts, six faults | 24
@lab six-faults

%% exam | IPv4 Addressing: final assessment
?input Which decimal value has 11100000?
+ 224
= 128 + 64 + 32.
? Which mask belongs to /21?
- 255.255.240.0 :: That is /20.
+ 255.255.248.0
- 255.255.252.0 :: That is /22.
- 255.248.0.0 :: That is /13.
= 16 + 5 bits: 128+64+32+16+8 = 248.
? Is 10.4.3.255 with /22 a valid host address?
- Yes, since only 10.4.0.255 is a broadcast :: With /22 this one is an ordinary host.
- Yes, every address in the block may be used :: Two are always excluded.
+ No, it is the broadcast address of the block
- No, 255 is never allowed in the last octet :: 10.4.1.255 would be allowed here.
= The block runs from 10.4.0.0 to 10.4.3.255.
? Which address is *not* private?
+ 172.32.0.1
- 172.16.0.1 :: The first address of the range.
- 10.255.0.1 :: Everything that begins with 10 is private.
- 192.168.200.1 :: The whole of 192.168 is private.
= The range 172.16.0.0/12 ends at 172.31.255.255.
? What does 169.254.x.x on a client point to?
- It has a public address :: 169.254 is only valid on one link.
- It has joined a group :: Group addresses begin with 224 to 239.
- It was set by hand :: Hardly anybody would enter this.
+ DHCP did not answer
= The client chose the address by itself.
? Why do routers not convert directed broadcasts by default?
- They would be too slow to copy the packets :: Routers can do that easily.
+ They were abused for amplification attacks
- They exist only in IPv6 networks any more :: IPv6 has no broadcast at all.
- The switches behind them would refuse them :: A switch floods every broadcast.
= Smurf attacks used forged sources and broadcast addresses.
? Which method suits printers best?
- Dynamic lease :: The address may change.
- APIPA address :: Only reachable on the same link.
+ DHCP reservation
- Anycast address :: It is for one service in many places.
= Always the same address, managed in one place.
? Two PCs see different MAC addresses for the same IP address. Meaning?
+ Two devices use the same address
- One of the two cables is defective :: A cable changes no address.
- The router is using proxy ARP here :: Then both would see the router.
- The mask of one PC is too short :: It would still get the same answer.
= An address conflict, proven from two sides.
? Host 10.1.5.20 has the mask 255.255.0.0 instead of /24. What fails?
- Connections to the Internet :: They still go to the gateway.
- Connections in its own subnet :: These neighbours do answer.
- All connections without exception :: Most of them work, and that is the trap.
+ Connections to the rest of 10.1.0.0/16
= It considers them local and sends ARP requests in vain.
? What is a loopback address on a router good for?
- It replaces NAT towards the Internet :: It translates nothing.
+ The router stays reachable by any path left
- It adds bandwidth to all of the interfaces :: It is virtual and carries no extra traffic.
- It hands out addresses to the clients :: That is the task of DHCP.
= The virtual interface does not fail with a cable.
?input A packet with 2980 bytes of data is divided for MTU 1500 (1480 bytes of data per fragment). How many fragments result?
+ 3
= 1480 + 1480 + 20.
?input What is the value in the offset field of the third fragment in this case?
+ 370
= 2960 / 8.
? Which DSCP value is customary for voice?
- 0 (default) :: Everything unmarked has it.
- 8 (CS1) :: That is for background traffic.
+ 46 (EF)
- 48 (CS6) :: That is for routing protocols.
= Expedited Forwarding.
? What does a hierarchical address plan mainly save?
+ Routes and filter rules
- Private IP addresses :: It uses more of them.
- Ports on the switches :: Every device needs its port.
- Names in the DNS zone :: Every host still needs one.
= Summarisation needs contiguous blocks.
? Which source address must never come in from the Internet?
- 193.168.4.4 :: Public, only 192.168 is private.
- 172.15.4.4 :: The private range begins at 172.16.
- 11.4.4.4 :: Public, only 10 is private.
+ 192.168.4.4
= Private sources are always discarded at the edge.
? You set an address on a Linux server with `ip addr add`. What happens at the next restart?
+ It is gone
- It stays :: Only what is in the file stays.
- It becomes the main address :: `ip` stores nothing.
- The server asks you :: Nobody is asked at a restart.
= Permanent settings belong in netplan or NetworkManager.
? You change a distant router to which you are connected. What do you do first?
- Store the running configuration, to be safe :: Then your way back may contain the mistake.
- Remove the old address, so that none is there twice :: It is the branch you are sitting on.
+ Set a timer that undoes the change
- Clear the ARP table of the router :: It has nothing to do with the danger.
= `reload in 10` or `configure terminal revert timer 10`.
? An entry in the neighbour list shows Stale. What do you do?
- Delete it, since it leads to the wrong device :: It is probably still right.
- Replace the cable to this neighbour :: The state says nothing about the cable.
- Look for a second device with this address :: That would show as two MAC addresses.
+ Nothing, it is checked at the next use
= Only Unreachable, Incomplete or Failed point to a fault.
? A server has a second card for backups. Where does the default gateway belong?
- To both, so that one can replace the other :: Replies would leave by the wrong card.
+ Only to the card for the users
- Only to the card for the backups :: Then users in other subnets get no answer.
- To neither, two cards need no gateway :: Remote networks could not be reached at all.
= One default, and exact routes for everything behind the second card.

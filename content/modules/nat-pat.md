%% nat-motivation | Why NAT Exists | A workaround that became permanent.
== scarcity-and-terms | Scarcity and the four address terms | 12
@goals
- Relate NAT to private addressing
- Use inside, outside, local and global correctly
- Label every address of a translated conversation
@terms
- NAT: Network Address Translation, replacing addresses in packets
- Inside local: the internal host’s address as seen inside, usually private
- Inside global: the internal host’s address as seen from outside
- Outside global / outside local: the external host’s address as seen outside / inside
@theory
### A temporary solution from 1994
In the early 1990s it was clear that 4.3 billion addresses would not be enough. IPv6 was to solve it, but would take time. As a bridge, two ideas were combined: **private addresses** that may be used by everyone at the same time, and a router that replaces them with a public one at the border. The bridge has now been standing for more than thirty years and carries most of the Internet’s users.
### What the router does
```
inside                    router                     outside
10.1.0.10 → 198.51.100.7  ═══►  203.0.113.5 → 198.51.100.7
10.1.0.10 ← 198.51.100.7  ◄═══  203.0.113.5 ← 198.51.100.7
```

On the way out, the **source** is replaced, on the way back the **destination**. The server never sees 10.1.0.10. Checksums in the IP, TCP and UDP headers are recalculated.
### Four terms
Two questions: *Whose* address (inside or outside host)? *From where* is it seen (local = inside, global = outside)?

| Term | Example |
|---|---|
| Inside local | 10.1.0.10 |
| Inside global | 203.0.113.5 |
| Outside global | 198.51.100.7 |
| Outside local | 198.51.100.7 (usually the same) |

The outside local address only differs if the *external* host is also translated, for example with overlapping networks. You will meet these terms in every translation table.

::flow net=home from=PC1 to=WEB op=http table=R1 | Follow a web request through the home router and look at source and destination before and after it.
@example Whose address is it?
A colleague reports: “The log of our partner shows accesses from 203.0.113.5. That must be the PC 203.0.113.5.” There is no such PC. It is the *inside global* address of the entire company; behind it are 340 inside local addresses. Without the time and the port, nobody can say who it was. A later submodule deals with precisely this.
@check
?match Assign the terms for the conversation 10.1.0.10 → (router 203.0.113.5) → 198.51.100.7.
+ Inside local -> 10.1.0.10
+ Inside global -> 203.0.113.5
+ Outside global -> 198.51.100.7
= Whose address, seen from where?
? What does the router replace in packets on the way from inside to outside with ordinary source NAT?
+ The source address
- The destination address
- Both always
- The MAC address only
= On the way back it is the destination.
? Why was NAT introduced?
+ To bridge the scarcity of IPv4 addresses
- To encrypt traffic
- To speed up routers
- To replace DNS
= Private addresses are reused everywhere.
@practice Before and after the router | flow net=home from=PC1 to=WEB op=http
Send the request and inspect the frames.
? Which source address does WEB see?
+ 203.0.113.2
- 192.168.1.10
- 192.168.1.1
- 198.51.100.7
= The router’s outside address.
? Which destination address does the reply have between ISP and R1?
+ 203.0.113.2
- 192.168.1.10
- 198.51.100.1
- 192.168.1.1
= R1 only replaces it on arrival.

== nat-is-not | What NAT is not | 10
@goals
- Refute the claim that NAT is a firewall
- Name the side effects of translation
- Judge advantages fairly
@terms
- End-to-end principle: every host can address every other one directly
- Stateful filter: permits replies to conversations started inside
- State: memory of the router about each conversation
@theory
### “NAT protects us”
A packet arrives from outside for 203.0.113.5, port 40022. There is no entry in the translation table. The router does not know whom it is for and discards it. This looks like protection, but it is a **side effect**, not a rule:

- As soon as an internal host makes an outgoing connection, there is an entry. Depending on the NAT type, *others* can use it too.
- NAT checks no content. Malware that your users fetch themselves comes in as a reply.
- Outgoing traffic is not restricted at all.
- A neighbour in the provider’s network could send packets with a *private* destination directly to your router. Without a filter it would forward them.

Protection is provided by a **stateful firewall**. Home routers contain both, and that is why the two are constantly confused. With IPv6, NAT disappears and the firewall remains, and the security with it.
### The price
| Side effect | Consequence |
|---|---|
| Inbound connections impossible | port forwarding, tunnels, workarounds |
| Address within the payload wrong | FTP, SIP need helpers |
| State in the router | failure → all connections gone; table can fill up |
| Many behind one address | blocking one blocks all; logs lose meaning |
| Checksums change | IPsec AH impossible |
### Fair advantages
- Changing the provider without renumbering internally.
- Internal structure is not visible at first glance.
- Overlapping networks can be connected.

NAT is a tool for **scarcity**, not for security. Whoever plans a rule set as if there were no NAT ends up with a secure network. Whoever relies on NAT does not.
@example The neighbour in the provider’s network
A small company has a router with NAT, but its filter has been switched off “because it caused problems”. In a penetration test, a device in the same provider segment simply sets a static route: 192.168.1.0/24 via the company’s public address. The router receives packets for 192.168.1.20 and forwards them obediently. The file server is accessible. NAT was active throughout.
@check
? Which component actually protects against unsolicited connections?
+ A stateful firewall
- NAT
- The private address
- The DHCP server
= NAT merely has no entry for them.
? Why does blocking a single public address often affect many people?
+ Many users share it through NAT
- Addresses are assigned twice
- Blocking works by country
- DNS distributes the block
= The outside cannot distinguish them.
? Which statement about IPv6 without NAT is right?
+ With a stateful firewall it is just as protected as IPv4 with NAT and firewall
- It is insecure in principle
- It requires NAT66
- Internal hosts are always openly accessible
= Reachable by address does not mean permitted.

== challenge | Challenge: label every address | 10
@text
A capture was made on both sides of the router:

```
inside:   10.8.0.23:51012   → 192.0.2.80:443     SYN
outside:  203.0.113.9:51012 → 192.0.2.80:443     SYN
outside:  192.0.2.80:443    → 203.0.113.9:51012  SYN, ACK
inside:   192.0.2.80:443    → 10.8.0.23:51012    SYN, ACK
inside:   10.8.0.31:51012   → 192.0.2.80:443     SYN
outside:  203.0.113.9:1024  → 192.0.2.80:443     SYN
```
@quiz
?sort Assign the addresses.
+ Inside local: 10.8.0.23; 10.8.0.31
+ Inside global: 203.0.113.9
+ Outside global: 192.0.2.80
= Two inside local addresses share one inside global.
? Why does the last packet have port 1024 instead of 51012?
+ 51012 was already in use for the same public address
- Port 51012 is reserved
- The server requested it
- The PC has changed the port
= Otherwise the replies could not be told apart.
? A packet 192.0.2.80:443 → 203.0.113.9:1024 arrives. To whom does the router send it?
+ 10.8.0.31, port 51012
- 10.8.0.23, port 51012
- 10.8.0.31, port 1024
- To both
= The entry restores address *and* port.
? Which statement does the capture prove about security?
+ None: it only shows translation, not filtering
- NAT blocks attackers
- The server is trustworthy
- The connection is encrypted by NAT
= Port 443 suggests TLS, but that has nothing to do with NAT.

%% static-nat | Static NAT | One to one.
== publishing | Publishing a server | 12
@goals
- Configure a fixed mapping
- Trace a connection from outside
- Combine translation and filter rules
@terms
- Static NAT (1:1): one private address permanently corresponds to one public one
- Proxy ARP: the router answers ARP requests for the additional public addresses
@theory
### A permanent entry
Dynamic translations arise when someone *inside* begins. For a server, someone *outside* begins. So there must be an entry in advance:

```
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
ip nat inside source static 10.1.0.80 203.0.113.80
```

One private address, one public address, all ports, both directions:

| Direction | What is replaced? |
|---|---|
| from outside → 203.0.113.80 | destination becomes 10.1.0.80 |
| reply of the server | source becomes 203.0.113.80 |
| server starts itself | source becomes 203.0.113.80 |

The last line is an advantage: the server always appears outside with *its* address, which is important for mail and for partners with address filters.
### How do packets reach the router?
203.0.113.80 is on no interface. Two cases:

1. The address belongs to the network on the outside link: the provider asks by **ARP**, and the router must answer for it. It does so automatically with a static entry.
2. The provider **routes** the block to your router: no ARP needed. Cleaner.
### Do not forget the filter
Static NAT opens *all* ports of the server. A rule must restrict this:

```
permit tcp any host 203.0.113.80 eq 443
deny   ip  any host 203.0.113.80
```

Does the rule use the public or the private address? That depends on the order of processing. On Cisco routers, an inbound list on the outer interface sees the **public** address, since it is checked before translation. Many firewalls (Cisco ASA since 8.3, for example) use the **private** one. Look it up and test.
@example Everything open
A web server is published 1:1. The website works, and everyone is pleased. A scan from outside shows that besides 443 also 22, 3389 and 5432 (database) answer. The administrator had assumed that “only what is needed is translated”. Static NAT asks for nothing. Two rules, new scan: only 443.
@check
? Which entry is created with static 1:1 NAT?
+ A permanent one, for all ports and both directions
- One per connection
- One that expires after 60 seconds
- Only for outgoing traffic
= It exists before the first packet.
? Why must a published server additionally be protected by a filter?
+ 1:1 NAT makes all of its ports reachable
- NAT is slower without a filter
- Otherwise the reply is not translated
- The provider requires it
= Translation is not permission.
? 203.0.113.80 is not on any interface. How does the router receive packets for it?
+ It answers ARP requests for the address, or the provider routes it there
- By DNS
- The server announces it
- By broadcast
= Otherwise packets would not arrive at all.

== directions-and-limits | Limits and address calculation | 10
@goals
- Calculate the public addresses needed
- Decide between 1:1 NAT, port forwarding and a reverse proxy
- Verify a mapping from both sides
@terms
- Address block: public addresses assigned by the provider
- Reverse proxy: a server that receives requests by name and distributes them
@theory
### Counting
Provider block 203.0.113.0/29: eight addresses.

| Address | Use |
|---|---|
| .0 | network |
| .1 | provider’s router |
| .2 | your router |
| .3–.6 | **4 free** |
| .7 | broadcast |

So four servers 1:1, no more. If the provider *routes* the /29 to you and uses a separate transit network, all eight can be used, because they are not on a shared link.

A /29 costs money, and a /24 is practically no longer available. Therefore the question is not “how do I get more?” but “do I need 1:1 at all?”.
### Alternatives
| Requirement | Solution |
|---|---|
| Many websites | one address, **reverse proxy** decides by name |
| Different services | one address, **port forwarding** by port |
| Two servers, same port, no name in the protocol | two addresses |
| Server with special protocols, fixed sender address | **1:1** |
| Only for certain people | VPN, no publication at all |
### Verifying
1. From inside: does the server appear outside with the right address? (`curl` to a service that displays your address.)
2. From **outside**, for example by mobile phone without Wi-Fi: is the service reachable?
3. In the table: is the entry there, do hits increase?
4. From outside to a port that should *not* work.

Point 2 is often tested from inside. Then either hairpin NAT is involved or nothing works although everything is right. More on this in a later submodule.
@example Five servers, four addresses
A company has five servers to publish and a /29 with four free addresses. Three of the servers are websites. Instead of ordering a larger block for 30 € a month, a reverse proxy receives all three sites on one address and distributes them by name. Mail gets its own address (because of the PTR record), VPN another. One remains free for the next idea.
@check
?input A /28 is on the link with the provider’s router and your router. How many addresses remain for 1:1 NAT?
+ 12
= 16 − 2 − 2.
? Six websites are to be published on one public address. What is suitable?
+ A reverse proxy
- 1:1 NAT six times
- Six VLANs
- Not possible
= It distinguishes them by name.
? From where do you test a publication meaningfully?
+ From a connection outside your own network
- From the server itself
- From the router
- From a PC in the same VLAN
= Only this path corresponds to that of the visitors.

== challenge | Challenge: publish two, protect the third | 22
@lab static-publish

%% dynamic-nat | Dynamic NAT | A pool of public addresses.
== pools | Pools and exhaustion | 11
@goals
- Define who is translated
- Predict what the next user experiences
- Distinguish dynamic NAT from PAT
@terms
- Dynamic NAT: each active internal host temporarily gets a public address of its own from a pool
- Translation list: rule that determines which sources are translated
@theory
### Lending instead of sharing
```
access-list 10 permit 10.1.0.0 0.0.0.255
ip nat pool OFFICE 203.0.113.33 203.0.113.62 netmask 255.255.255.224
ip nat inside source list 10 pool OFFICE
```

- The **list** says who may be translated.
- The **pool** contains 30 addresses.
- As soon as 10.1.0.10 sends its first packet, it gets 203.0.113.33, *exclusively*, until the entry expires.

30 addresses, thus 30 hosts **at the same time**. Number 31 gets none. The router discards its packets, possibly with an ICMP message “host unreachable”. The user sees “no Internet”, while the colleagues work on.
### The nasty pattern
Whoever comes first in the morning has network access. Whoever comes later does not. After a lunch break it is perhaps the other way round. The fault moves, restarts sometimes help. `show ip nat statistics` shows the truth: *30 of 30 allocated, 412 misses*.
### The one word
```
ip nat inside source list 10 pool OFFICE overload
```

With **overload**, the router additionally uses ports, so that thousands share the 30 addresses. That is PAT, the subject of the next submodule.
### Who is not in the list?
Hosts that are not covered are *not translated* but forwarded with a private source address. Their packets even reach the destination in some cases, but no reply comes back. For users: timeout. The same picture as with a missing route, but only for one subnet. Typical after adding a new VLAN: routing, DHCP, DNS right, and the NAT list forgotten.
@example A new VLAN without the Internet
VLAN 60 is new: 10.1.60.0/24. DHCP works, internal servers are reachable, the Internet is not. Trace on the outside interface: packets leave with the source 10.1.60.14. The translation list contains `permit 10.1.0.0 0.0.31.255`, i.e. only up to 10.1.31.255. One more line, and the VLAN is online. The provider had discarded the packets silently.
@check
? Pool with 14 addresses, dynamic NAT without overload. What does the 15th simultaneous user experience?
+ No Internet access
- Slower access
- Another user is thrown out
- They share an address
= Without ports, each needs an address of its own.
? A new subnet has internal but no Internet access; packets leave the router with a private source. What is missing?
+ The subnet in the translation list
- The DHCP pool
- The DNS server
- A static route on the PC
= Not translated, but forwarded.
? Which word turns dynamic NAT into PAT?
+ overload
- static
- pool
- inside
= Then ports are included.

== timeouts | Timeouts and tuning | 11
@goals
- Explain when entries disappear
- Tune timers to typical traffic
- Recognise faults caused by timeouts
@terms
- Timeout: time after which an unused entry is deleted
- Keepalive: regular small packet that keeps an entry alive
@theory
### Entries must die
An entry costs memory and occupies an address or a port. With **TCP** the router sees FIN or RST and deletes shortly afterwards. With **UDP** and **ICMP** there is no end; there the clock decides.

| Traffic | Cisco IOS default | Home routers, often |
|---|---|---|
| TCP, established | 24 h | 1–2 h, partly 5 min |
| TCP after FIN/RST | 60 s | 10–60 s |
| UDP | 300 s | 30–180 s |
| DNS | 60 s | 30 s |
| ICMP | 60 s | 30 s |
| Dynamic 1:1 address | 24 h | – |

The recommendation (RFC 5382) for TCP: at least 2 hours and 4 minutes, so that the default keepalive of operating systems (2 hours) suffices.
### Too short
- An SSH session that is idle for ten minutes “hangs”: the router has forgotten it, and neither side knows.
- A push notification does not arrive.
- An idle database connection from an application dies unnoticed; the first query in the morning fails.

Remedy: **keepalives** in the application (SSH: `ServerAliveInterval 60`; WireGuard: `PersistentKeepalive 25`), not infinitely long timeouts.
### Too long
Crashed computers and closed laptops leave entries behind. With dynamic NAT and 24 hours, each occupies an *address*. A pool that is always full in the afternoon is often a timeout problem, not one of size: 45 people work there, but 60 devices have been there today.

Rule: reduce UDP before TCP, never go below two hours for established TCP connections without a compelling reason, and measure what has changed.
@example The frozen terminal
Administrators complain that SSH sessions to a cloud server freeze when they make a phone call. Always after about five minutes. The office firewall deletes idle TCP entries after 300 seconds. The next keystroke creates a packet without an entry, which is discarded. With `ServerAliveInterval 60` in the SSH configuration, it stops at once. The timeout was later raised to two hours as well.
@check
? Why do UDP entries need a timer?
+ UDP has no recognisable end of a conversation
- UDP is slower
- UDP has no ports
- UDP is encrypted
= TCP says FIN or RST.
? An idle SSH session freezes after exactly 5 minutes. What is the best remedy?
+ Keepalives in the SSH client
- Restarting the server
- A new cable
- Unlimited timeouts for everything
= A small packet every 60 seconds keeps the entry alive.
? What is the consequence of a 24-hour timeout with a small dynamic pool?
+ Devices that left long ago still occupy addresses
- Connections become faster
- Nothing
- The router restarts
= The pool runs out although few are active.

== challenge | Challenge: the 31st user | 10
@text
```
R1# show ip nat statistics
Total active translations: 30 (0 static, 30 dynamic, 0 extended)
Outside interfaces: g0/1     Inside interfaces: g0/0
Hits: 88120411   Misses: 1190
access-list 10 pool OFFICE refcount 30
 pool OFFICE: start 203.0.113.33 end 203.0.113.62
     type generic, total addresses 30, allocated 30 (100%), misses 1190

R1# show ip nat translations | count  (entries unused for > 1 h):  11
```
In the office: 52 employees, currently 34 present.
@quiz
? Why does the 31st user have no Internet?
+ All 30 addresses are allocated
- The access list is wrong
- The outside interface is down
- The hits are too high
= 100 % allocated, misses are rising.
? What does “0 extended” say?
+ No ports are used: it is dynamic NAT without overload
- There are no more entries
- The table is damaged
- IPv6 is not translated
= Extended entries contain ports.
? What is the best permanent solution?
+ Add overload
- Buy 30 more addresses
- Send 4 employees home
- Restart the router daily
= Then ports distinguish the connections.
? A colleague suggests reducing the timeout from 24 h to 1 h. What would that achieve today?
+ 11 addresses would be free at once, but with 52 employees present it would not be enough
- Nothing at all
- It solves everything permanently
- It interrupts all active connections
= It treats the symptom.
? Which host could require its own address in spite of PAT?
+ One whose partner filters by a fixed sender address or whose protocol has no ports
- Every PC with a browser
- The printer
- The DHCP server
= For these, static NAT is appropriate.

%% pat | Port Address Translation | Thousands behind one address.
== port-mapping | Following several flows | 12
@goals
- Predict a translation table
- Explain port collisions
- Follow replies back to the right host
@terms
- PAT: Port Address Translation, also NAT overload or masquerading
- Tuple: combination of protocol, source and destination with ports
- Port preservation: the router keeps the original port if it is free
@theory
### The port as a coat-check number
::seq id=nat | Compare “One PC browses” with “Two PCs use the same source port”.

All coats hang on one rack; the number shows whose is whose. The router writes down:

| Protocol | Inside local | Inside global | Outside |
|---|---|---|---|
| tcp | 192.168.1.10:50000 | 203.0.113.5:50000 | 198.51.100.7:443 |
| tcp | 192.168.1.11:50000 | 203.0.113.5:**50001** | 198.51.100.7:443 |
| udp | 192.168.1.10:53211 | 203.0.113.5:53211 | 9.9.9.9:53 |

If a reply arrives at 203.0.113.5:50001, the router replaces destination *address and port* with 192.168.1.11:50000. Neither PC notices anything.
### Collision
Two PCs may choose the same source port at the same time. If it is still free, the router keeps it (*port preservation*); otherwise it takes another. The server sees two different connections. TCP and UDP are counted separately: tcp 50000 and udp 50000 do not collide.

Strictly speaking, a conversation is identified by *five* values: protocol, source address, source port, destination address, destination port. A clever router can therefore use the same public port **several times**, as long as the destinations differ. This multiplies the capacity, but makes some peer-to-peer techniques more difficult.
### What it looks like
```
R1# show ip nat translations
Pro  Inside global        Inside local          Outside
tcp  203.0.113.2:49152    192.168.1.10:49152    198.51.100.7:80
```
@example Two identical game consoles
Two consoles in one household want to play the same game. Both use UDP source port 3074 *and* expect the outside port to be 3074 as well. The first gets it, the second is given 3075. The game’s server reports to other players: “This console can be found on 3074”, and they reach the wrong one. The second reports “strict NAT”. The remedy is a game that copes with other ports, or IPv6: there, both have 3074.
@check
? Two PCs use the same source port to the same server. What does the router do?
+ It assigns a different outside port to the second one
- It blocks the second one
- It informs the PC
- It uses a second public address in every case
= The port is the number on the coat check.
? What does the router replace in a reply packet with PAT?
+ Destination address and destination port
- Only the destination address
- The source address
- Only the port
= Both return to the original values.
? Do tcp 50000 and udp 50000 collide on the same public address?
+ No, the protocols are managed separately
- Yes
- Only with IPv6
- Only for port 53
= The protocol is part of the key.
@practice See the table | terminal net=home dev=PC1
Open the page with `curl http://198.51.100.7`, then switch to R1 and enter `show ip nat translations`.
? Which inside global address do you see?
+ 203.0.113.2
- 192.168.1.10
- 198.51.100.7
- 203.0.113.1
= R1’s outside address.
? What is in the column “Outside”?
+ The web server with port 80
- The DNS server
- The ISP router
- The gateway of PC1
= The partner of the conversation.

== capacity-and-icmp | Capacity, ICMP and protocols without ports | 11
@goals
- Estimate the number of connections
- Explain how ping is translated
- Name protocols that fail with PAT
@terms
- Query ID: number in ICMP echo packets, replaces the port
- NAT traversal: packing a protocol in UDP so that it gets through
@theory
### How many fit?
Ports 1024–65535 are 64,512 per protocol and public address. A modern PC with an open browser holds 50 to 300 connections, a phone 20 to 100.

```
64,512 / 200 ≈ 320 busy users per address (to the same destinations at worst)
```

Since the same port can be reused for different destinations, it is far more in practice. The more frequent limit is the **table** in the router: cheap devices handle 4,000 to 16,000 entries. A single file-sharing program or an infected PC that scans can fill it. Symptom: *existing* connections run, *new* ones fail. A restart “helps” for an hour.

Therefore set a limit **per host**, e.g. 1,000 entries.
### Ping has no ports
ICMP echo contains an **identifier** instead. The router treats it like a port: entry `icmp 203.0.113.5:512 ↔ 192.168.1.10:512`. ICMP *error messages* (e.g. “fragmentation needed”) carry the header of the triggering packet. The router looks into this, finds the conversation and passes the message on. If it does not do so, path MTU discovery fails.
### No port, no ID?
| Protocol | Problem | Solution |
|---|---|---|
| **ESP** (IPsec) | encrypted, no ports | packed in UDP 4500 (NAT-T) |
| **GRE** (PPTP) | no ports, only a call ID | helper, or avoid |
| **AH** (IPsec) | protects the IP addresses by a checksum | impossible with NAT |
| **6in4** tunnel | no ports | only 1:1 |

Without a helper, exactly *one* host behind PAT can use ESP. “The first employee’s VPN works, the second one’s throws the first one out” is the classic picture of this.
@example New pages do not open any more
In the afternoon, new web pages in the office no longer load, while a running video conference continues. The router is not overloaded, the line is half empty. The table: 16,384 of 16,384 entries, of which 15,100 from one address: a PC contacts thousands of addresses on port 445. It is isolated from the network, and the table empties within minutes. The symptom “new ones fail, old ones run” pointed to the table from the beginning.
@check
? Existing connections run, new ones cannot be established. What do you check on the NAT router?
+ Whether the translation table is full
- The cable
- The TTL
- The DNS root servers
= Without a free entry, no new conversation.
? What does the router use for ping in place of a port?
+ The ICMP identifier
- The TTL
- The MAC address
- Nothing, ping does not work through PAT
= It is unique per ping process.
? Why does IPsec use UDP 4500 behind NAT?
+ ESP itself has no ports that PAT could distinguish
- UDP is encrypted
- 4500 is always free
- Because TCP is blocked
= The packaging provides ports.

== challenge | Challenge: predict the table | 12
@text
Router: inside 192.168.5.0/24, outside 203.0.113.60. It keeps the source port if it is free for this protocol, otherwise it takes the next higher free one. The table is empty. The following packets go out in this order:

```
1  tcp  192.168.5.10:40000 → 198.51.100.1:443
2  tcp  192.168.5.11:40000 → 198.51.100.1:443
3  udp  192.168.5.12:40000 → 9.9.9.9:53
4  tcp  192.168.5.12:40001 → 198.51.100.2:80
5  tcp  192.168.5.10:40000 → 198.51.100.1:443     (next packet of connection 1)
6  icmp 192.168.5.13 id 7  → 198.51.100.1
```
@quiz
?input Which outside port does packet 2 get?
+ 40001
= 40000 is occupied for TCP.
?input Which outside port does packet 3 get?
+ 40000
= UDP is counted separately.
?input Which outside port does packet 4 get?
+ 40002
= 40001 was taken by packet 2.
?input Which outside port does packet 5 get?
+ 40000
= The entry already exists.
?input How many entries are in the table after six packets?
+ 5
= Packet 5 uses an existing entry.
? A TCP reply arrives at 203.0.113.60:40001. Who receives it?
+ 192.168.5.11, port 40000
- 192.168.5.12, port 40001
- 192.168.5.10, port 40001
- Nobody
= The table decides, not the similarity of the numbers.

%% port-forwarding | Port Forwarding and Hairpinning | Visitors from outside.
== destination-nat | Forwarding rules | 11
@goals
- Write forwarding rules
- Distinguish external and internal port
- Restrict a publication sensibly
@terms
- Port forwarding: destination NAT for one port of a public address
- DNAT / SNAT: replacing destination / source
- DMZ host: catch-all for all unmatched ports (dangerous)
@theory
### A signpost at the entrance
```
203.0.113.5:443   → 10.1.0.80:443      website
203.0.113.5:8443  → 10.1.0.81:443      second website
203.0.113.5:51820/udp → 10.1.0.1       VPN
```

An external and an internal port may differ. With one public address you can publish up to 65,535 *different* ports, but each only once.

```
ip nat inside source static tcp 10.1.0.80 443 203.0.113.5 443
```
### Checklist if it doesn’t work
1. Is the service running, and does it answer **internally**?
2. Has the server a fixed address (reservation)? Otherwise the rule points to someone else after a week.
3. Does the server have the right **default gateway**? The reply must return through the *same* router.
4. Does the firewall permit it? Forwarding and permission are often two separate rules.
5. Does the *server’s own* firewall accept foreign sources?
6. Is your address public at all? If the router has 100.64.x.x or 10.x on the outside, you are behind the provider’s NAT.
7. Does the provider block the port (25, 445)?
### “Security” by odd ports
Moving SSH from 22 to 2222 reduces the noise in the log. It does not protect: scanners check all ports of the entire IPv4 Internet within hours. Publish as little as possible: only what *everyone* needs to reach. For everything that only your own people use (cameras, remote desktop, administration): **VPN**.

If publication is unavoidable, then: permit only certain sources, keep the software up to date, place the server in a DMZ, two-factor login.
@example Works internally, not from outside
A forwarded web server answers inside, from outside there is a timeout. The counter of the forwarding rule rises, so packets arrive. Capture on the server: SYN arrives, SYN-ACK leaves. To where? The server’s default gateway is 10.1.0.2, a second router for a leased line. The reply takes another way and is never translated back. The right gateway solves it.
@check
? 203.0.113.5:8080 → 10.1.0.90:80. What does a visitor enter in the browser?
+ http://203.0.113.5:8080
- http://10.1.0.90
- http://203.0.113.5:80
- http://10.1.0.90:8080
= The external port counts.
? The server receives the SYN, but the visitor no answer. What do you check on the server?
+ The default gateway
- The MAC address
- The DNS suffix
- The name of the website
= The reply must go through the translating router.
? How do you make a surveillance system accessible for two employees?
+ By VPN, without publication
- By forwarding port 80
- By a DMZ host
- By a port above 50000
= Only accessible to those who need it.

== hairpin-and-upnp | Hairpin NAT and automatic rules | 12
@goals
- Explain why the public name fails from inside
- Compare the remedies
- Judge UPnP and PCP
@terms
- Hairpin NAT: a packet from inside to the own public address returns inside
- UPnP IGD / PCP: protocols by which devices open ports themselves
@theory
### Works everywhere, only not at home
`cam.firm.example` → 203.0.113.5. From the mobile network it works, from the office it does not. Why?

1. The PC 10.1.0.20 sends to 203.0.113.5. The router recognises its own forwarding rule and changes the *destination* to 10.1.0.90.
2. The packet reaches the camera with the **source 10.1.0.20**.
3. The camera sees a neighbour in its own subnet and replies *directly*, past the router: 10.1.0.90 → 10.1.0.20.
4. The PC expected an answer from 203.0.113.5 and discards it.

Many routers do not even do step 1, as the rule only applies to the *outer* interface.
### Three remedies
| Method | Advantage | Disadvantage |
|---|---|---|
| **Split DNS**: inside, the name leads to 10.1.0.90 | direct path, simple | maintain two views; external port must equal internal port |
| **Hairpin NAT**: the router additionally replaces the *source* with its own address | one name, one address | the server sees the router as the visitor; unnecessary detour |
| Server in its **own VLAN** (DMZ) | replies must pass the router anyway | needs structure; the best design |

IPv6 solves it by itself: inside and outside the same address, no translation.
### UPnP: open sesame
Game consoles and cameras ask the router by **UPnP**: “Please forward port 3074 to me.” No password, no question, no notice. Malware can do this too. Many cameras thereby put themselves on the Internet without their owner’s knowledge.

Recommendation: **off** in companies. At home: off, or only for individual devices, and look at the list of open ports regularly. **PCP** is the more modern successor with better control (expiry times, IPv6), but the basic question remains: should *devices* decide what is accessible from outside?
@example A camera on the Internet, without anyone knowing
A nursery finds a picture of its playground on a search engine for open cameras. Nobody set up a forwarding rule. The router’s list shows one: port 8000, “created by UPnP”, 14 months ago. The camera had opened it at first start, with the standard password. UPnP off, rule deleted, password changed, parents informed. Since then, access has only been possible by VPN.
@check
? Why does the PC discard the camera’s direct reply?
+ It comes from 10.1.0.90, but the PC was talking to 203.0.113.5
- It is encrypted
- The TTL is wrong
- The camera is switched off
= Source address and connection do not match.
? What does hairpin NAT additionally replace?
+ The source address, so that the reply returns through the router
- The MAC address of the camera
- The DNS name
- The TTL
= Then the router can translate back in both directions.
? What is the danger of UPnP?
+ Any device, including malware, can open ports without asking
- It slows down the network
- It uses up IP addresses
- It encrypts forwarding rules
= Convenience without control.

== challenge | Challenge: one name, inside and outside | 24
@lab camera-one-name

%% nat-tables | Reading Translation Tables | Evidence in motion.
== table-and-timers | Interpreting a live table | 11
@goals
- Interpret entries, flags and timers
- Recognise conspicuous patterns
- Delete entries without disturbing others
@terms
- Entry: one line per conversation
- Clear: manually deleting entries
@theory
### A table with a lot to tell
```
Pro  Inside global      Inside local       Outside              age     left
tcp  203.0.113.9:49211  10.3.0.21:49211    198.51.100.7:443     00:12   23:59
tcp  203.0.113.9:50118  10.3.0.44:50118    192.0.2.15:22        06:31   17:28
udp  203.0.113.9:61002  10.3.0.21:61002    9.9.9.9:53           00:00   00:00:59
tcp  203.0.113.9:1025   10.3.0.77:44120    192.0.2.1:445        00:00   00:00:20
tcp  203.0.113.9:1026   10.3.0.77:44121    192.0.2.2:445        00:00   00:00:20
tcp  203.0.113.9:1027   10.3.0.77:44122    192.0.2.3:445        00:00   00:00:20
```

Lines 1–3: everyday life, a website, an SSH session open for six hours, a DNS query. Lines 4–6: **10.3.0.77 tries consecutive addresses on port 445.** That is a scan. Nobody does this by hand.
### Patterns
| Picture | Interpretation |
|---|---|
| One host, many destinations, same port | scan or worm |
| One host, one destination, regular new connections | program, possibly remote control by malware |
| Many hosts, one unknown destination | software update, or widespread infection |
| Many half-open entries (short remaining time) | no answers: scan, or destination off |
| Entries of a host that is switched off | normal, until the timeout |
### Tidying up
`clear ip nat translation *` deletes **all** dynamic entries, i.e. all users’ connections. That is the sledgehammer. Delete specifically:

```
clear ip nat translation inside 203.0.113.9 1025 10.3.0.77 44120 …
```

When do you need this at all? After changing the NAT configuration: existing conversations keep their old entry until it expires. “I changed the rule, but nothing happens” often means precisely that. Test with a **new** connection, or delete the entry concerned.
@example The change that did not work
A server is to appear outside with a new address. The static entry is changed; a test ping still shows the old one. The administrator changes it back, changes it again, searches for errors for half an hour. The ping had been running *permanently* in a second window and kept the old ICMP entry alive every second. After stopping it for a minute, the new address is displayed.
@check
? One host has entries to 300 consecutive addresses on port 22. What do you conclude?
+ It is scanning, probably infected or used for a test
- It is a DNS server
- It is a web browser
- The table is defective
= Consecutive destinations are not chance.
? After changing a NAT rule, an existing connection still shows the old address. Why?
+ Its entry remains until it ends or expires
- The change was not saved
- The router must be replaced
- NAT rules only apply at night
= Test with a new connection.
? What does deleting the entire table cause?
+ All users’ running translated connections break off
- Nothing noticeable
- The configuration is lost
- Static entries are removed
= Only do it if there is no alternative.

== logs-to-users | From the public port to the user | 11
@goals
- Identify the internal host behind a public port
- State which data are needed for it
- Name time as the most common source of error
@terms
- NAT logging: recording the creation and deletion of entries
- Attribution: assigning an event to a device or person
@theory
### “An attack came from your address”
An external party writes:

> On 14 March, 21:07:33 UTC, there was a login attempt on our server 192.0.2.50, port 22, from **203.0.113.9, port 1188**.

203.0.113.9 is your entire company. To answer, you need four links:

1. **NAT log**: 203.0.113.9:1188 at 21:07:33 UTC → 10.3.0.77:44310.
2. **DHCP log**: who had 10.3.0.77 at this time? → MAC address 02:00:5E:…
3. **Switch / 802.1X**: where was this MAC address, who was logged in? → port 14, meeting room 2.
4. **Interpretation**: a device is not a person.

If one link is missing, the chain is broken. Without the *port* in the enquiry, step 1 already fails: at that moment 200 conversations were using the same address.
### Time
Log 1 is in UTC, log 2 in local time, log 3 runs four minutes slow. PAT ports are reused after a minute. A one-hour error therefore leads to an *innocent* person. So:

- NTP on all devices, logs in UTC or with a time zone.
- When comparing, always check beforehand: how do the clocks of the systems differ?
### Volume and law
One line per conversation: 300 users easily create 10 million lines a day. Log the *start* with all five values, send it to a central server, compress it. These are personal data: define purpose and retention period, restrict access. Providers are subject to special legal regulations.
@example The innocent colleague
After a complaint, the wrong employee is suspected: their PC had the address in question “at 21:07”. The complaint gave the time in UTC, the DHCP log in local time (UTC+1). At 22:07 local time, the address already belonged to a guest device; the lease had changed at 21:40. An apology and a new rule followed: two people check each attribution, and the time zone is the first line of the form.
@check
?order Put the links in order, starting from the complaint.
+ Public address, port and time from the complaint
+ NAT log: internal address and port
+ DHCP log: MAC address
+ Switch or 802.1X log: port and login
= From outside to inside.
? The complaint only mentions the public address and the date. What do you answer?
+ Without the exact time and source port no assignment is possible
- The name of the last user
- The names of all users
- That there is no NAT
= Many conversations share the address.
? What is the most common error when assigning logs?
+ Different time zones or wrong clocks
- Wrong MAC addresses
- Too few VLANs
- Too long a TTL
= Ports and addresses change quickly.

== challenge | Challenge: find the infected host | 12
@text
**Complaint** (all times UTC): *“2026-05-04 13:22:10, source 203.0.113.9:2041, 40 login attempts on 192.0.2.50:22.”*

**NAT log** (UTC):
```
13:19:58  create  tcp 10.3.1.15:52110 → 203.0.113.9:2041 → 198.51.100.7:443
13:20:41  delete  tcp 10.3.1.15:52110 ↔ 203.0.113.9:2041
13:21:55  create  tcp 10.3.1.62:40912 → 203.0.113.9:2041 → 192.0.2.50:22
13:24:02  delete  tcp 10.3.1.62:40912 ↔ 203.0.113.9:2041
```
**DHCP log** (local time, UTC+2):
```
12:58  ACK  10.3.1.62  02:00:5E:00:0A:31  “TABLET-07”
14:40  RELEASE 10.3.1.62 02:00:5E:00:0A:31
15:02  ACK  10.3.1.62  02:00:5E:00:0B:90  “LAB-PC-3”
15:31  ACK  10.3.1.15  02:00:5E:00:0A:44  “ANNA-NB”
```
**Switch log** (UTC, clock 3 minutes fast):
```
13:04  MAC 02:00:5E:00:0B:90 learned on ACC-2 fa0/9
```
@quiz
?input Which internal address was behind port 2041 at the time in question?
+ 10.3.1.62
= Entry from 13:21:55 to 13:24:02.
?input What was the local time (hh:mm) at 13:22 UTC?
+ 15:22
= UTC + 2.
? Which device was it?
+ LAB-PC-3
- TABLET-07 :: It returned the address at 14:40 local time.
- ANNA-NB
- Cannot be determined
= Lease since 15:02 local time.
? Where is it?
+ ACC-2, port fa0/9
- ACC-2, port fa0/3
- Unknown
- In the DMZ
= The MAC address matches; the deviation of three minutes changes nothing.
? What do you do first?
+ Isolate the port, leave the device switched on, secure evidence
- Reinstall the device immediately
- Give notice to the user
- Clear the NAT table
= Contain first, but do not destroy traces.

%% nat-problems | Protocols that Break | Addresses inside the payload.
== payload-addresses | FTP, SIP, IPsec and their helpers | 12
@goals
- Explain why certain protocols have difficulties with NAT
- Judge application layer gateways
- Diagnose one-way audio
@terms
- ALG: Application Layer Gateway, looks into the payload and corrects addresses
- Active / passive FTP: who opens the data connection
- RTP: protocol for voice and video data
@theory
### The address in the letter
NAT changes the envelope, not the letter. Some protocols write addresses *into the letter*:

**SIP** (telephony) says in its text: “Send me the voice to `192.168.1.30:16384`.” The other side obediently sends to a private address, i.e. into nothing. Result: the call rings, is accepted, and **one side hears nothing**. In the other direction it works, since those packets start inside.

**Active FTP**: the client says “connect to me on 192.168.1.10, port 50123”. The server tries, and fails. **Passive FTP** turns this round: the *client* opens the data connection too.

**IPsec**: AH protects the addresses by checksum; each change is regarded as forgery. ESP has no ports. Solution: NAT-T with UDP 4500.
### The helper that sometimes harms
An **ALG** reads along: it finds `192.168.1.30:16384` in SIP, replaces it with the public address and opens the port. That works as long as

- the traffic is **unencrypted** (with TLS, the ALG is blind),
- the ALG understands the protocol **correctly**, which is not certain with cheap routers,
- the application does not already solve the problem **itself**. Then two helpers correct against each other.

That is why the advice for many telephone providers is: **switch off SIP ALG**. Modern phones discover their public address by themselves (STUN) or work through a session border controller of the provider.
### Pattern recognition
“Ring yes, voice no” = signalling gets through, media does not. Always look separately at **SIP (5060/5061)** and **RTP (high UDP ports)**.
@example Silence for thirty seconds
After replacing the router, calls are established, but callers do not hear the company. In the SIP message from inside, a capture shows on the outside: `c=IN IP4 192.168.1.30`. The old router had an ALG, the new one does not. Instead of looking for the switch, the administrator enables “NAT support (STUN)” in the telephone system. Now the message contains the public address, and it works, with TLS too.
@check
? A call is established, but one side hears nothing. What is probable?
+ A private address in the SIP message, RTP goes nowhere
- The phone has no power
- DNS failure
- SIP port 5060 is blocked :: Then no call would be established.
= Signalling and media take separate paths.
? Why does an ALG not work for encrypted signalling?
+ It cannot read or change the content
- TLS uses UDP
- It is too slow
- Encryption changes the MAC address
= Then the end devices must solve it themselves.
? Which FTP mode gets along better with NAT on the client side?
+ Passive
- Active
- Both equally
- Neither works
= All connections start at the client.

== traversal | NAT traversal: STUN, TURN and ICE | 12
@goals
- Describe STUN, TURN and ICE
- Explain hole punching
- Predict when a relay is needed
@terms
- STUN: server that tells you your public address and port
- Hole punching: both sides send simultaneously, so that both NATs have an entry
- TURN: relay server through which all data passes
- ICE: method that tries all possibilities and takes the best
- Symmetric NAT: assigns a different outside port per destination
@theory
### Two people behind locked doors
Anna and Ben are both behind NAT. Neither can be called from outside. How do they start a video call without all the data passing through a server?

1. **STUN**: both ask a public server: “How do you see me?” Anna: 203.0.113.9:40100. Ben: 198.51.100.4:51200.
2. They exchange these addresses through the signalling server of the service.
3. **Hole punching**: Anna sends to Ben’s address. Ben’s NAT discards the packet, but *Anna’s* NAT now has an entry. Ben sends to Anna at the same time: his packet matches Anna’s entry and gets through. Next packet from Anna: gets through too.
### When it fails
A **symmetric** NAT assigns a *different* port for each destination. The port that STUN has seen is not the one that applies to Ben. The hole is in the wrong place. If this is so on one side and the other is strict too, only a detour is left:

4. **TURN**: a relay in the data centre. Works practically always, costs bandwidth and delay. The service pays for each minute, which is why it is the last resort.

**ICE** collects all candidates (local address, STUN address, TURN address), tests all pairs and takes the best one that works. If both are in the same Wi-Fi, they talk to each other directly.

This is why your browser needs a second or two at the start of a call.
### And in companies?
If the firewall blocks UDP to the outside, STUN and TURN over UDP fail. ICE then uses TURN over TCP/TLS 443: works, but quality suffers. So permit the UDP ports the provider specifies.
@example Good quality at home, bad in the office
Video calls are clear at home and jerky in the office, although the office has ten times the bandwidth. The statistics in the browser show the candidate type `relay`, protocol `tcp`. The firewall only permits TCP 443. Each lost packet stops the whole TCP stream. After permitting UDP 3478 and the media ports of the provider, `srflx/udp` appears, and the picture is still.
@check
?match Assign the roles.
+ STUN -> Tells you your public address and port
+ TURN -> Relays all the data
+ ICE -> Tests all paths and chooses one
= Find out, detour, choose.
? Why does STUN not help with symmetric NAT?
+ Another outside port is used for the other partner than for the STUN server
- STUN is encrypted
- Symmetric NAT blocks DNS
- The address is private
= The port learned does not apply.
? Video calls run over a relay with TCP. What do you check?
+ Whether the firewall permits the necessary UDP ports
- The screen resolution
- The SIP password
- The MAC table
= UDP would permit the direct path.

== challenge | Challenge: restore one-way audio | 11
@text
Company: phones 192.168.20.0/24, router with PAT 203.0.113.70, provider’s SIP server 198.51.100.20. Outgoing calls: the person called hears nothing, the caller hears everything. Capture on the **outside** interface:

```
1  203.0.113.70:5060 → 198.51.100.20:5060  SIP INVITE
      Contact: sip:200@192.168.20.31:5060
      c=IN IP4 192.168.20.31     m=audio 16400 RTP/AVP 8
2  198.51.100.20:5060 → 203.0.113.70:5060  SIP 200 OK
      c=IN IP4 198.51.100.21     m=audio 30200 RTP/AVP 8
3  203.0.113.70:16400 → 198.51.100.21:30200  RTP  (50 packets per second)
4  198.51.100.21:30200 → 203.0.113.70:16400  RTP  (50 packets per second)
```
@quiz
? Which two streams do you see in 3 and 4?
+ Voice in both directions
- Signalling
- Only incoming voice
- DNS
= On the outside, both directions exist.
? The caller hears everything, the person called nothing, although packet 3 leaves. Where is the cause *not*?
+ In your own router’s inbound direction
- In the content of packet 3
- At the provider
- In the codec
= Inbound voice works.
? In packet 1 the private address is in the SDP. What does a well-behaved provider do nevertheless?
+ It sends voice to the address from which RTP arrives (symmetric RTP)
- It rejects the call always
- It sends to 192.168.20.31
- It asks DNS
= That is why direction 4 works.
? What do you examine next for the lost direction?
+ Whether packet 3 contains sound at all, and whether the provider accepts it although the SDP states another address
- The cable of the router
- The DHCP pool
- The web proxy
= Evidence first: does your side deliver correct RTP?
? The provider confirms: “We discard RTP that does not come from the announced address.” Solution?
+ Let the telephone system announce its public address (STUN or a fixed setting)
- Permit more ports inbound
- Switch off NAT
- Use another codec
= Then announcement and reality match.

%% cgnat | Carrier-Grade NAT | Translation at the provider.
== double-translation | Double translation and its consequences | 12
@goals
- Recognise CGNAT from addresses and traceroute
- List what no longer works
- Offer options
@terms
- CGNAT: Carrier-Grade NAT, translation in the provider’s network
- Shared address space: 100.64.0.0/10, reserved for the section between provider and customer
- DS-Lite: IPv4 through an IPv6 tunnel to the provider’s NAT
@theory
### Two coat checks in a row
Providers do not have enough public IPv4 addresses either. So they assign customers an address from **100.64.0.0/10** and translate a second time:

```
PC 192.168.1.10 → home router 100.72.4.19 → provider’s NAT 203.0.113.200 → Internet
```

Why a range of its own? If the provider used 10.0.0.0/8, it could collide with the customer’s home network.
### Recognising it
1. Read the router’s **WAN address**. 100.64.0.0–100.127.255.255, or 10.x → CGNAT.
2. Compare it with the address displayed by a “what is my IP” website. Different? → a second NAT.
3. **traceroute**: hop 2 is a 100.64 or private address.
### What no longer works
- **Port forwarding**: you can enter rules on *your* router, but the provider’s NAT has none for you.
- Hosting servers, VPN to your home, some games, cameras without a cloud.
- **Shared reputation**: if a neighbour is blocked, so are you. More captchas.
- Location services are often wrong.

What continues to work: everything that *starts inside*.
### Options for customers
| Option | Remark |
|---|---|
| **IPv6** | every device has a public address, no NAT; the visitor needs IPv6 as well |
| Public IPv4 address on request | often a few euros a month |
| Tunnel to a small rented server | WireGuard outbound, then forwarding there |
| Overlay services | build connections by hole punching and relay |
| DS-Lite customers | the same as above: only IPv4 is translated |
@example Three hours of port forwarding
A customer tries for three hours to make their network storage accessible. The rules are right, the device answers internally. The support employee asks for the WAN address: 100.89.12.7. “You can enter whatever you like there, it cannot work.” After activating IPv6 on the storage device, it is accessible from the mobile network, which also has IPv6. The first question should always be about the WAN address.
@check
? The WAN address of a router is 100.70.1.5. What follows?
+ The customer is behind CGNAT; port forwarding has no effect
- The router is defective
- The customer has a fixed public address
- The address comes from DHCP failure
= 100.64.0.0/10.
? Which connections still work behind CGNAT?
+ Those started from inside
- Those started from outside
- None
- Only DNS
= Entries arise from inside.
? What is the best permanent solution for access from outside?
+ IPv6
- More port forwarding
- A second router behind the first
- A longer cable
= Without translation, the problem does not exist.

== port-blocks | Port blocks and traceability | 10
@goals
- Calculate how many customers share an address
- Explain why port blocks reduce logging
- Name the consequences of too small blocks
@terms
- Port block allocation: each customer receives a fixed range of ports
- Deterministic NAT: the assignment is calculated, not stored
@theory
### Who gets how many ports?
64,512 usable ports per address. If each customer receives a **block** of 1,024:

```
64,512 / 1,024 = 63 customers per address
```

With 100,000 customers, 1,588 public addresses are sufficient instead of 100,000.

| Block | Customers per address | Risk |
|---|---|---|
| 4,096 | 15 | none noticeable |
| 1,024 | 63 | fine for most |
| 512 | 126 | busy households reach the limit |
| 256 | 252 | pages load incompletely |

A household with several people easily has 500 to 1,000 simultaneous connections. If the block is exhausted, *new* connections fail: pages appear without pictures, apps report “no Internet” sporadically. Providers therefore assign a second block when required.
### Logging
Providers must be able to answer enquiries from authorities, depending on the law. Logging every connection means thousands of lines per customer and day. With blocks, one line suffices: “customer 4711 has 203.0.113.200, ports 5120–6143, from 08:12 to 20:31”.

With **deterministic NAT** even this is not necessary: from the internal address, block and public address are *calculated*.

This is why the **source port** is indispensable in every log on servers. Whoever only records the IP address in their web server log can no longer assign it to anybody nowadays: 63 households are behind it. RFC 6302 has therefore recommended since 2011 that servers log the port and exact time.
@example Pictures missing in the evening
Customers of a small provider report that pages load without pictures between 19 and 22 o’clock. The line is not full. Blocks of 256 ports were chosen “to save addresses”. In the evening, with streaming, games and phones, many households exceed that. After changing to 1,024 with a second block on demand, complaints end. Cost: 40 additional addresses.
@check
?input 64,512 ports, blocks of 2,048. How many customers share one address?
+ 31
= 64,512 / 2,048 = 31.5, so 31 complete blocks.
? What is the advantage of fixed port blocks for logging?
+ One entry per block assignment instead of one per connection
- No more logs are needed by law
- The ports are encrypted
- Logs become anonymous
= The amount of data drops drastically.
? What must a server log so that an access can be assigned to a customer?
+ Address, source port and exact time
- Only the address
- The browser’s name
- The MAC address
= Many share the address.

== challenge | Challenge: explain it to a customer | 10
@text
A customer writes: *“I have been your customer for years. Since the change to the new fibre tariff, my camera is no longer accessible from the road, and the connection to my home via OpenVPN no longer works either. I have entered port forwarding exactly as before. Your line is faulty!”*

Data: WAN address of the router 100.91.7.44. IPv6 prefix 2001:db8:91:700::/56 delegated. Camera: IPv4 only. The router supports WireGuard and OpenVPN, over IPv6 as well. The customer’s mobile network: dual stack.
@quiz
? What is the cause?
+ The new tariff uses CGNAT, there is no public IPv4 address any more
- The line is faulty
- The port forwarding contains a typing error
- The camera is defective
= Recognisable by 100.91.7.44.
? Which solution costs nothing and fits this customer best?
+ VPN over IPv6 to the router, then access the camera by its private address
- Publish the camera by IPv6 :: It only supports IPv4.
- Port forwarding on a different port
- A second router
= The phone reaches the router over IPv6; inside the tunnel, IPv4 works.
? The customer is sometimes in a hotel without IPv6. What do you offer in addition?
+ A public IPv4 address for a surcharge
- Nothing, that is impossible
- A longer lease
- A different DNS server
= Then the previous set-up works too.
? How do you formulate the explanation?
+ “Your line works. The new tariff shares IPv4 addresses among several customers, so calls from outside do not arrive. Here are two ways.”
- “You are behind CGNAT, RFC 6598.”
- “That is your router’s problem.”
- “Restart everything.”
= Take the concern seriously, state the cause, offer ways out.
? What should the provider improve in its processes?
+ Inform about the consequences before a change of tariff
- Block port forwarding in the router
- Not mention it
- Switch off IPv6
= The annoyance was avoidable.

%% nat-ipv6 | NAT and IPv6 | Life after translation.
== nat64-dns64 | NAT64 and DNS64 in depth | 11
@goals
- Follow the address synthesis
- Calculate a synthesised address
- Name what does not work
@terms
- NAT64: translates between IPv6 and IPv4 packets
- DNS64: invents an AAAA record if a name only has an A record
- Well-known prefix: 64:ff9b::/96
- 464XLAT: additional translation on the client for programs that only know IPv4
@theory
### IPv6 inside, the old world outside
A mobile operator only gives its phones IPv6. How do they reach a server that only has IPv4?

1. The phone asks for the **AAAA** record of old.example. There is only `A 198.51.100.7`.
2. **DNS64** synthesises: prefix `64:ff9b::/96` + IPv4 address in hexadecimal:

```
198 . 51 . 100 . 7   →  c6 33 64 07   →  64:ff9b::c633:6407
```

3. The phone sends an IPv6 packet to this address. The route for 64:ff9b::/96 leads to the **NAT64** gateway.
4. It reads the last 32 bits, builds an *IPv4* packet to 198.51.100.7 with its own public source address and a port, and remembers the mapping.
5. The reply takes the way back.
### What does not work
- **IPv4 addresses in the text**: `http://198.51.100.7` involves no DNS query, therefore no synthesis.
- Programs that only know IPv4 at all.
- **DNSSEC**: the invented record has no valid signature; a client that checks itself refuses it.
- Encrypted DNS to another resolver: that one does not know about DNS64.

The solution for the first two is **464XLAT**: the phone itself offers the programs a pretend IPv4 address and translates to IPv6; the gateway translates back. Android, iOS (in a similar way) and Windows master this. The client learns the prefix by **RA option PREF64** or DNS.
### Where is it used?
In mobile networks around the world and increasingly in company Wi-Fi: “IPv6-mostly”. Devices that can do without IPv4 say so by DHCP option 108 and receive no IPv4 address at all. Old devices continue to receive one. So IPv4 addresses are saved without excluding anyone.
@example The app that only failed with one operator
A taxi app works everywhere except in one operator’s network. Its developers had entered the server as `203.0.113.40`. This operator is IPv6-only with NAT64: no name, no DNS64, no way. The app store requires functioning in such networks. After replacing the address by a name, it works, without any change to the server.
@check
?input What is the synthesised address for 192.0.2.33? (form 64:ff9b::xxxx:xxxx)
+ 64:ff9b::c000:221
+ 64:ff9b::c000:0221
= 192 = c0, 0 = 00, 2 = 02, 33 = 21.
? Why does http://203.0.113.40 not work in a pure NAT64/DNS64 network without 464XLAT?
+ Without a name there is no DNS query and thus no synthesised address
- The server is off
- Port 80 is blocked
- NAT64 only supports UDP
= The trick is in DNS.
? What does the NAT64 gateway do?
+ Translates IPv6 packets to IPv4 and back, with state
- Assigns DNS names
- Announces prefixes
- Encrypts traffic
= Many clients share its IPv4 address through ports.

== nptv6-and-policy | NPTv6 and security without NAT | 12
@goals
- Assess prefix translation for multihoming
- Build a stateful policy for IPv6
- Explain why NAT66 is rarely sensible
@terms
- NPTv6: Network Prefix Translation, replaces only the prefix, 1:1 and without state
- Multihoming: connection to several providers
- Default deny inbound: only replies and explicitly permitted things come in
@theory
### Why would anyone still want to translate?
Two providers, each delegates its own prefix. If provider A fails, the PCs have addresses from A’s prefix, whose replies no longer arrive. Clean solutions: your own prefix with BGP, or two prefixes per PC with correct announcements and lifetimes. The latter does not switch quickly enough on many devices.

**NPTv6** offers a compromise: inside ULA `fd12:3456:789a::/48`, at the edge the prefix is swapped:

```
fd12:3456:789a:10::25  ⇄  2001:db8:a:10::25   (via A)
                       ⇄  2001:db8:b:10::25   (via B)
```

1:1, without ports, without state; connections from outside remain possible. But: addresses in the payload are wrong again, and internally the public address is unknown. Therefore only for this case.

**NAT66** with overload, as in IPv4, solves a problem that does not exist: there is no scarcity.
### The policy
“Without NAT, every PC is on the open Internet!” Only if you do not filter. Equivalent to the usual IPv4 protection:

```
1  permit  established, related                    replies
2  permit  inside → outside                        everything started from inside
3  permit  icmpv6: destination-unreachable, packet-too-big, time-exceeded, parameter-problem
4  permit  tcp any → 2001:db8:a:30::80 port 443     published server
5  deny    any → inside                            log
```

Differences from IPv4:

- **Rule 3 is mandatory.** Without *packet too big*, path MTU discovery fails, because routers do not fragment.
- Rule 4 names the server’s **real** address. No forwarding, no hairpin problem, any number of servers on port 443.
- Filter on the *router*, not only on the hosts; printers and cameras do not protect themselves.
- Apply the rules to **both** protocols. Attackers like the forgotten IPv6.
@example IPv4 locked, IPv6 open
A company has had a strict IPv4 firewall for years. The provider activates IPv6, the router announces prefixes, and everyone is happy. The firewall has *no* rules for IPv6, and in this product that means: permit everything. For five weeks, 200 PCs and a building control system are directly accessible. A scan during an audit reveals it. The rule set is now written once and applied to both protocols.
@check
? What does NPTv6 replace?
+ Only the prefix, one to one
- Address and port
- The interface ID
- The MAC address
= Without state, both directions possible.
? Which ICMPv6 message must be permitted from outside in any case?
+ Packet too big
- Router advertisement :: It only belongs on the local link.
- Neighbor solicitation
- Redirect
= Without it, large transfers hang.
? What replaces the “protection by NAT” with IPv6?
+ A stateful firewall that only lets in replies and explicit exceptions
- NAT66
- ULA addresses only
- Nothing, it is not possible
= The same effect, but as a rule instead of a side effect.

== challenge | Challenge: from NAT rules to an IPv6 policy | 11
@text
Existing IPv4 configuration of a company:

```
PAT:       10.5.0.0/16 → 203.0.113.12
Forward:   203.0.113.12:443  → 10.5.30.80:443   (website)
Forward:   203.0.113.12:8443 → 10.5.30.81:443   (partner portal, only from 192.0.2.0/24)
Forward:   203.0.113.12:25   → 10.5.30.25:25    (mail)
Inbound otherwise: nothing. Guests 10.5.50.0/24 may only go to the Internet.
```
New: prefix 2001:db8:5::/48, scheme: VLAN n → 2001:db8:5:n::/64. Partner has 2001:db8:77::/48.
@quiz
? How is the partner portal published in IPv6?
+ permit tcp 2001:db8:77::/48 → 2001:db8:5:30::81 port 443
- Forwarding from port 8443
- permit any → 2001:db8:5:30::81
- Not possible
= Its own address, normal port, source restricted.
? Which rules are required for outgoing traffic of staff?
+ Permit inside → outside, and replies through state
- PAT to the router’s address
- A forwarding rule per PC
- None at all is possible
= No translation.
? What must be entered in DNS?
+ AAAA records for website, portal and mail
- Nothing
- An A record with an IPv6 address
- PTR only
= And PTR for the mail server as well.
? Guests must not reach internal networks. What does the rule look like?
+ deny 2001:db8:5:50::/64 → 2001:db8:5::/48, then permit → any
- Only permit → any
- A NAT rule
- deny any → any
= Specific before general, as with IPv4.
? Which rule has no counterpart in the old configuration but is needed?
+ Permit certain ICMPv6 errors inbound
- Permit ARP
- Permit DHCP from outside
- Permit broadcasts
= Especially packet too big.

%% nat-troubleshooting | NAT Troubleshooting | Translation or routing?
== order-of-operations | Order of operations and verification | 13
@goals
- Determine whether routing, ACL or NAT comes first
- Compare captures on both sides
- Work through a fixed checklist
@terms
- Order of operations: sequence in which a router processes a packet
- NAT exemption: traffic that is deliberately not translated, for example into the VPN
@theory
### Who comes first?
On a typical Cisco router:

| Inside → outside | Outside → inside |
|---|---|
| 1. inbound ACL (inside) | 1. inbound ACL (outside): sees the **public** address |
| 2. **routing** | 2. **NAT**: destination becomes private |
| 3. **NAT**: source becomes public | 3. **routing** with the private destination |
| 4. outbound ACL (outside): sees the **public** address | 4. outbound ACL (inside) |

Consequences:

- Outbound, a *route* is necessary first. Without a default route, nothing is ever translated: the table remains empty.
- An ACL on the outside interface must name the *public* address.

Linux (netfilter): DNAT *before* routing, SNAT *after* it; filter rules in the middle see the *private* addresses. Other firewalls have their own order. It is in the documentation, look it up **before** you guess.
### The checklist
1. **Does it work without NAT?** Can the router itself ping the destination? (Route, provider.)
2. Are *inside* and *outside* on the right interfaces?
3. Does the source match the translation list?
4. Is there an **entry** in the table after a test?
   - No entry → route, list, interface marking.
   - Entry, but no reply → way back, provider, filter outside.
5. Is there `overload`? Pool full?
6. For publications: internal address right? Server’s gateway? Permission?
### Capturing on both sides
The most reliable method: one capture inside, one outside, simultaneously.

| Inside | Outside | Interpretation |
|---|---|---|
| packet | nothing | router discards: route, ACL, NAT |
| packet | with private source | not translated: list or marking |
| packet | public source, no reply | outside, or provider |
| packet | reply arrives, but not inside | no matching entry, or ACL |
@example VPN up, nothing works
A site-to-site VPN is up, but no host reaches the other side. The table shows entries such as `10.1.0.20 → 203.0.113.5` for destinations in 10.2.0.0/16. NAT takes place *before* encryption: the packets now have the public source and no longer match the tunnel’s rule. A **NAT exemption** (do not translate 10.1.0.0/16 → 10.2.0.0/16) before the general rule solves it. It is the most frequent VPN fault of all.
@check
? The translation table stays empty although users are trying. Which causes are possible? Choose all that apply.
+ The default route is missing
+ Inside and outside are not marked
+ The source is not in the list
- The remote server is off
= If the remote server were off, an entry would still arise.
? Outside you see packets with the source 10.1.0.20. What does this mean?
+ They have not been translated
- The provider has made a mistake
- The PC is defective
- NAT works perfectly
= List or marking is wrong.
? A VPN tunnel is up, but internal traffic does not enter it, since the source has been changed to the public address. What is missing?
+ A NAT exemption for the other site’s network
- A longer key
- More bandwidth
- A second tunnel
= Traffic into the tunnel must not be translated.

== overlapping-networks | Connecting overlapping networks | 11
@goals
- Connect two sites with the same range
- Follow double translation
- Plan the exit from the makeshift
@terms
- Overlap: both sides use the same address range
- Twice NAT: source and destination are translated at the same time
- Mapped network: invented range under which the other side appears
@theory
### Both are 192.168.1.0/24
Company A takes over company B. Both use 192.168.1.0/24. A PC at A wants to reach the server 192.168.1.50 at B. For it, this address is *local*: it asks by ARP and never sends anything to the router. No route in the world changes this.
### Everyone gets a pseudonym
| Real | Appears to the other as |
|---|---|
| A: 192.168.1.0/24 | 10.101.1.0/24 |
| B: 192.168.1.0/24 | 10.102.1.0/24 |

The PC at A addresses **10.102.1.50**:

1. PC: 192.168.1.20 → 10.102.1.50. Not local, so to the router.
2. Router A replaces the source: 10.101.1.20 → 10.102.1.50. Through the tunnel.
3. Router B replaces the destination: 10.101.1.20 → 192.168.1.50.
4. The reply goes to 10.101.1.20 and is translated back in the opposite way.

1:1 for the whole network: the last octet is preserved. This way, everyone can calculate the pseudonym in their head.

If only *one* side needs to connect to the other, one of the two translations is often sufficient.
### Names
Nobody wants to type 10.102.1.50. A’s DNS must deliver the *mapped* address for B’s servers: a zone of its own with 10.102.1.x, or a firewall that corrects DNS answers.
### Makeshift, not home
Each additional application with addresses in its payload causes trouble; logs show pseudonyms; every newcomer needs an explanation. Set a date for **renumbering** one side and start with the servers. Do not begin to add a third site by the same method.
@example Works for everything except the phones
After connecting two overlapping sites with twice NAT, files, web and mail work. Calls between the sites are silent. The telephone system writes 192.168.1.40 into the SIP messages, and for the other side this is a local address. A short-term solution is to route all media through one telephone system, the permanent one is moving the voice VLANs to unique ranges. Three weeks later this is done, and nobody mourns the pseudonym for voice.
@check
? Why does a normal route not suffice if both sites use 192.168.1.0/24?
+ The PC considers the destination local and never sends to the router
- Routers do not support private addresses
- The tunnel does not support /24
- The TTL is too small
= The decision is made on the PC.
? B’s server 192.168.1.50 appears to A as 10.102.1.50. What does a user at A enter?
+ 10.102.1.50 or a name pointing to it
- 192.168.1.50
- 10.101.1.50
- The public address
= The pseudonym.
? What is the clean permanent solution?
+ Renumbering one of the two sites
- Adding further mapped networks
- A longer prefix
- Switching off DHCP
= Only then does the special case disappear.

== challenge | Challenge: four independent faults | 26
@lab nat-faults

%% exam | NAT and PAT: final assessment
? What does “inside global” mean?
+ The address of an internal host as seen from outside
- The internal address of a host
- The address of the external server
- The address of the provider
= Whose, and seen from where.
? Which statement about NAT and security is right?
+ Protection against unsolicited connections comes from the stateful filter, not from NAT
- NAT replaces a firewall
- NAT encrypts traffic
- Without NAT, IPv6 cannot be protected
= NAT is a tool against scarcity.
? A web server and a mail server are each to have a public address of their own, with all ports. Which method?
+ Static 1:1 NAT
- PAT
- Dynamic NAT
- NPTv6
= Permanent and in both directions.
? Dynamic NAT, 14 addresses in the pool, 20 active hosts, no overload. How many have Internet access?
+ 14
- 20
- 13
- 1
= One address each.
? What does PAT use to distinguish conversations?
+ Ports
- MAC addresses
- TTL values
- DNS names
= With ICMP, the identifier.
? Existing connections work, new ones fail. What do you check?
+ Whether the translation table is full
- The DNS TTL
- The cable
- The certificate
= No new entries can be created.
? 203.0.113.5:8443 is forwarded to 10.1.0.81:443. Which URL do external visitors use?
+ https://203.0.113.5:8443
- https://10.1.0.81
- https://203.0.113.5
- http://203.0.113.5:443
= External address and external port.
? Why does access to one’s own public address often fail from inside?
+ The reply comes directly from the internal address, or the rule only applies to the outer interface
- Public addresses are blocked inside
- DNS is encrypted
- The TTL expires
= Hairpin problem.
? A complaint names the public address and the minute, but no port. Can you identify the PC?
+ Not reliably, many hosts share the address
- Yes, always
- Yes, by DNS
- Yes, by the TTL
= The port is indispensable.
? A call is established, but one side hears nothing. Typical NAT cause?
+ A private address in the SIP message
- A blocked port 5060
- A missing PTR record
- A full DHCP pool
= Signalling works, media goes nowhere.
? What does a TURN server do?
+ It relays the media when no direct path is possible
- It tells the public address
- It assigns ports
- It translates DNS
= The last resort of ICE.
? The WAN address is 100.88.3.2. What does not work?
+ Port forwarding to a server at home
- Surfing
- Outgoing VPN connections
- Video calls
= The provider’s NAT has no rule for you.
? What is the synthesised NAT64 address of 10.0.0.1 with the well-known prefix?
+ 64:ff9b::a00:1
- 64:ff9b::10.0.0.1:80
- 2002:a00:1::
- ::ffff:a00:1
= 0a00:0001.
? On a Cisco router, an ACL on the outside interface, inbound, for a published server must contain …
+ the public address
- the private address
- the MAC address
- the address of the router
= It is checked before translation.
? The tunnel is up, but packets for the other site leave with the public source address. What is missing?
+ A NAT exemption
- A DNS record
- A port forwarding rule
- A longer timeout
= Traffic in the tunnel must not be translated.

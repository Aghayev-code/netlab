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
- The destination address :: This happens with the reply.
+ The source address
- Source and destination together :: Only special cases need both.
- Nothing but the MAC address :: Every router does that, without NAT as well.
= On the way back it is the destination.
? Why was NAT introduced?
- To encrypt all of the traffic :: It encrypts nothing.
- To make the routers faster :: It gives them more work.
+ IPv4 addresses were scarce
- To replace the DNS servers :: Names have nothing to do with it.
= Private addresses are reused everywhere.
@practice Before and after the router | flow net=home from=PC1 to=WEB op=http
Send the request and inspect the frames.
? Which source address does WEB see?
- 192.168.1.10 :: R1 has replaced it.
- 192.168.1.1 :: This is the inner side of the router.
- 198.51.100.7 :: This is WEB itself.
+ 203.0.113.2
= The router’s outside address.
? Which destination address does the reply have between ISP and R1?
- 192.168.1.10 :: Only behind R1 again.
+ 203.0.113.2
- 198.51.100.1 :: The packet only passes this router.
- 192.168.1.1 :: This address is unknown outside.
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
- The translation by NAT :: It merely has no entry, and checks nothing.
- The private address :: It is no lock.
+ A stateful firewall
- The DHCP server :: It only hands out addresses.
= NAT merely has no entry for them.
? Why does blocking a single public address often affect many people?
+ Many users share it through NAT
- Addresses are always assigned twice :: A public address is unique.
- Blocking always works by country :: It applies to exactly this address.
- DNS passes the block on to others :: DNS knows nothing of it.
= The outside cannot distinguish them.
? Which statement about IPv6 without NAT is right?
- It is insecure in principle and has to be avoided :: What counts is the filter.
- It needs NAT66 in order to work safely at all :: There is no scarcity to bridge.
- Every internal host is always open to everybody :: Only without a filter.
+ A stateful firewall protects it just as well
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
- Port 51012 is reserved for the system :: It is an ordinary client port.
- The server has asked for another port :: It knows nothing of the translation.
+ 51012 was already in use outside
- The PC has changed its own port :: Inside it is still 51012.
= Otherwise the replies could not be told apart.
? A packet 192.0.2.80:443 → 203.0.113.9:1024 arrives. To whom does the router send it?
- 10.8.0.23, port 51012 :: This conversation has another outside port.
+ 10.8.0.31, port 51012
- 10.8.0.31, port 1024 :: The PC does not know 1024.
- To both of them at once :: One entry, one recipient.
= The entry restores address *and* port.
? Which statement does the capture prove about security?
- NAT has blocked an attacker :: There is no blocked packet to be seen.
- The server can be trusted :: Addresses do not tell that.
- NAT encrypts the connection :: It only rewrites headers.
+ None, it only shows translation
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
- One for every connection, with its port :: That is PAT.
+ A permanent one for all ports
- One that expires after 60 seconds :: Dynamic entries expire.
- One for outgoing traffic only :: It works in both directions.
= It exists before the first packet.
? Why must a published server additionally be protected by a filter?
- NAT would be too slow without a filter :: The filter costs time rather than saving it.
- The reply would not be translated :: It is translated in any case.
- The provider asks for it in writing :: It is your own interest.
+ 1:1 NAT makes all its ports reachable
= Translation is not permission.
? 203.0.113.80 is not on any interface. How does the router receive packets for it?
- It looks up the address in the public DNS :: DNS delivers no packets.
- The server announces the address to everyone :: It does not even know it.
+ By answering ARP, or by a provider’s route
- The switch sends them to all of its ports :: This does not lead past the provider’s router.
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
- Six times static 1:1 NAT :: This would need six addresses.
- Six different VLANs inside :: The address outside stays the same one.
- It cannot be done at all :: The name in the request tells them apart.
= It distinguishes them by name.
? From where do you test a publication meaningfully?
- From the published server itself :: Its packets never leave it.
- From the router that translates :: It uses another path.
- From a PC in the same VLAN :: At most you test the hairpin.
+ From a connection outside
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
- Somewhat slower access :: It is all or nothing.
+ No Internet access
- Somebody else is thrown out :: Entries are not taken away.
- Two users share one address :: This is what overload would do.
= Without ports, each needs an address of its own.
? A new subnet has internal but no Internet access; packets leave the router with a private source. What is missing?
- A DHCP pool for the new subnet :: Internal access works.
- A DNS server for the new subnet :: The source address would still be private.
+ The subnet in the NAT list
- A static route on every PC :: The packets do reach the router.
= Not translated, but forwarded.
? Which word turns dynamic NAT into PAT?
- static :: This makes a fixed pair.
- pool :: This names the addresses.
- inside :: This marks a side.
+ overload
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
+ UDP never says that it is finished
- UDP is much slower than TCP is :: The speed has nothing to do with it.
- UDP does not have any ports :: It does, just like TCP.
- UDP is encrypted by default :: The router can read the header.
= TCP says FIN or RST.
? An idle SSH session freezes after exactly 5 minutes. What is the best remedy?
- A restart of the server every night :: The entry sits in the router.
- A new cable between PC and switch :: A cable knows no five minutes.
+ Keepalives in the SSH client
- Unlimited timeouts for everything :: Dead entries would fill the table.
= A small packet every 60 seconds keeps the entry alive.
? What is the consequence of a 24-hour timeout with a small dynamic pool?
- All of the connections become faster :: The timer does not change the speed.
+ Absent devices still occupy addresses
- None, as every entry is deleted at the end :: The address itself stays allocated.
- The router restarts once every day :: The timer only concerns entries.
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
- The access list is wrong :: The other thirty are on it.
- The outside interface is down :: Then nobody would get out.
- The number of hits is too high :: Hits are successful translations.
+ All 30 addresses are taken
= 100 % allocated, misses are rising.
? What does “0 extended” say?
- There is no free entry left in the table :: It counts a kind of entry, not the space.
- The table has been damaged by an error :: It is an ordinary counter.
+ Ports are not used, there is no overload
- IPv6 packets are not being translated :: The line is about IPv4.
= Extended entries contain ports.
? What is the best permanent solution?
+ Adding overload
- Buying 30 more addresses :: Expensive, and used up again some day.
- Sending 4 employees home :: The network has to serve the people.
- Restarting the router daily :: At noon it is full again.
= Then ports distinguish the connections.
? A colleague suggests reducing the timeout from 24 h to 1 h. What would that achieve today?
- Nothing at all, as the timeout only applies to UDP :: It applies to the address entries.
+ 11 addresses become free, too few for 52 people
- It would solve the problem permanently for everybody :: 52 people still do not fit into 30 addresses.
- It would interrupt all of the active connections :: Active entries are renewed all the time.
= It treats the symptom.
? Which host could require its own address in spite of PAT?
- Every PC on which a browser is used :: Browsers get along with PAT very well.
- The printer in the corridor on each floor :: It does not even need the Internet.
- The DHCP server of the internal network :: It only works inside.
+ One whose partner permits a single address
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
- It blocks the second one until the first one ends :: Both work at the same time.
- It tells the PC to choose another port :: The PC notices nothing.
+ It gives the second one a new port
- It always takes a second public address :: Mostly there is only one.
= The port is the number on the coat check.
? What does the router replace in a reply packet with PAT?
- The destination address only, never the port :: The port was changed too.
+ Destination address and port
- The source address of the server :: The PC must recognise its partner.
- The port only, never the address :: The public address is not the PC’s.
= Both return to the original values.
? Do tcp 50000 and udp 50000 collide on the same public address?
+ They do not, the protocol is part of the key
- They do, a port can only exist once per address :: Once per address *and protocol*.
- They do, but only if the packets are IPv6 :: The protocols are separate there as well.
- They do, but only if both are for DNS :: No port is an exception.
= The protocol is part of the key.
@practice See the table | terminal net=home dev=PC1
Open the page with `curl http://198.51.100.7`, then switch to R1 and enter `show ip nat translations`.
? Which inside global address do you see?
- 192.168.1.10 :: This is the inside local one.
- 198.51.100.7 :: This is the partner.
- 203.0.113.1 :: This is the provider’s router.
+ 203.0.113.2
= R1’s outside address.
? What is in the column “Outside”?
- The DNS server with port 53 :: This line is about the web page.
- The ISP router without a port :: It only forwards.
+ The web server with port 80
- The gateway of PC1 and its port :: This is the router itself.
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
- Whether the cable is plugged in properly :: Then nothing would run.
+ Whether the NAT table is full
- Whether the TTL of the packets is sufficient :: It would be the same for old ones.
- Whether the DNS root servers can be reached :: This is not decided on the router.
= Without a free entry, no new conversation.
? What does the router use for ping in place of a port?
- The TTL of the packet :: It changes at every hop.
- The MAC address of the PC :: It does not leave the network.
- Nothing, PAT stops every ping :: Ping does work from inside.
+ The ICMP identifier
= It is unique per ping process.
? Why does IPsec use UDP 4500 behind NAT?
+ ESP itself does not have any ports
- UDP encrypts better than ESP does :: UDP does not encrypt at all.
- Port 4500 is never blocked anywhere :: Firewalls can block it.
- TCP is not allowed through any NAT :: TCP is the normal case.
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
- 192.168.5.12, port 40001 :: The outside number deceives.
- 192.168.5.10, port 40001 :: This PC has 40000 outside.
+ 192.168.5.11, port 40000
- Nobody, it is discarded :: There is an entry for it.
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
::natsides case=publish | Follow a visitor to the published server. Then choose “A stranger knocks”: what is the difference in the table?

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
- http://10.1.0.90 :: This address is not known outside.
+ http://203.0.113.5:8080
- http://203.0.113.5:80 :: There is no rule for port 80.
- http://10.1.0.90:8080 :: Neither address nor port is right.
= The external port counts.
? The server receives the SYN, but the visitor no answer. What do you check on the server?
- The MAC address :: It arrived, so this is right.
- The DNS suffix :: No name is needed for an answer.
- The website’s name :: The TCP handshake comes first.
+ The default gateway
= The reply must go through the translating router.
? How do you make a surveillance system accessible for two employees?
+ By VPN, without publication
- By forwarding port 80 to the recorder :: The whole world sees the login page.
- By entering the recorder as DMZ host :: This opens even more.
- By forwarding a port above 50000 :: Scanners try all ports.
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
::natsides case=hairpin | Step through the case, then choose “The same with source translation”. Which address does the server see each time?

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
- The camera has encrypted the reply :: It answers quite normally.
- The TTL of the reply has run out :: Both are in the same network.
+ It comes from an unexpected address
- The camera has been switched off :: Then there would be no reply.
= Source address and connection do not match.
? What does hairpin NAT additionally replace?
- The MAC address of the camera :: It stays as it is.
+ The source address
- The name in the DNS answer :: This would be split DNS.
- The TTL of each packet :: It does not bring the reply back.
= Then the router can translate back in both directions.
? What is the danger of UPnP?
- It slows down the whole network :: It sends only few messages.
- It uses up the free IP addresses :: It assigns none.
- It encrypts the forwarding rules :: They are readable for all.
+ Malware can open ports too
= Convenience without control.

== nat-on-linux | NAT on Linux with nftables | 14
@goals
- Write source and destination NAT as an nftables file
- Read the connection table of the kernel
- Let the kernel show the path of a packet
@terms
- nftables: packet filter and NAT of the Linux kernel, operated with the command nft
- masquerade: source NAT to whatever address the outgoing interface has at the moment
- conntrack: the kernel’s list of connections, and with it the NAT table
@theory
### Two chains are enough
Home routers, cloud gateways and container hosts do their NAT with the Linux kernel. The whole configuration of a small router:

```
table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wan" tcp dport 8443 counter dnat to 192.168.50.80:80
  }
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" counter masquerade
  }
}
```

- **prerouting**: before the kernel decides where the packet goes. Here the *destination* is replaced.
- **postrouting**: after the decision, just before it leaves. Here the *source* is replaced.
- **counter** counts the first packet of each connection. It is the cheapest proof that a rule is reached.

Check with `nft -c -f nat.nft`, load with `nft -f nat.nft`. In addition, the kernel must forward at all: `net.ipv4.ip_forward=1`.
### Reading one line of conntrack
Two PCs, both from source port 50000, to the same server:

```
tcp 6 119 TIME_WAIT src=192.168.50.11 dst=203.0.113.9 sport=50000 dport=8080
                    src=203.0.113.9 dst=203.0.113.2 sport=8080 dport=50000 [ASSURED]
tcp 6 119 TIME_WAIT src=192.168.50.12 dst=203.0.113.9 sport=50000 dport=8080
                    src=203.0.113.9 dst=203.0.113.2 sport=8080 dport=26673 [ASSURED]
```

Each entry contains two directions. The first four values are the packet **as the PC sent it**. The second four are the reply **as the kernel expects it**. If NAT is active, the second half does not mirror the first: here the reply goes to 203.0.113.2. The first PC kept port 50000, the second one got 26673, because 50000 was taken.
### The path of a packet, told by the kernel
Mark the packets with `meta nftrace set 1` and read along with `nft monitor trace`. Shortened output for a visitor to port 8443:

```
ip nat prerouting  ip daddr 203.0.113.2    rule … dnat to 192.168.50.80:80
ip f   forward     ip daddr 192.168.50.80  rule … tcp dport 80 accept
ip nat postrouting ip daddr 192.168.50.80  policy accept
```

In the middle, in the filter, the **private** address and the **internal** port already apply. So a Linux filter rule must permit `192.168.50.80` port `80` and not `203.0.113.2` port `8443`. This is the most frequent mistake of everyone who comes from a Cisco router.
### Hairpin in practice
In the file above, the forward only applies to packets from `wan`. We called the public address from a PC inside. What happened in three stages:

| Rules | Result at the PC | Reason |
|---|---|---|
| forward only for `wan` | “connection refused”, at once | the router itself answers: nothing is listening on 8443 |
| forward for every interface | timeout | the server replies directly, the PC refuses with RST |
| plus masquerade to the server | works | the server sees 192.168.50.1 as the visitor |

Three different symptoms for the same wish. Whoever knows them saves the capture.
@example The rule that counted nothing
A small company replaces its router by a Linux machine. The website is not reachable from outside. The forward rule has the counter 1, 2, 3: packets arrive. In the filter, the administrator had permitted `tcp dport 8443`. Its counter stays at **zero**, because at this point the port is already 80. They change one number and do not need any restart. Since then, every rule in this company carries the word `counter`.
@check
? A forward goes from port 8443 to 192.168.50.80:80. Which port must the filter rule in the chain forward permit?
- 8443, as the visitor has typed it :: It was already replaced in prerouting.
- Both of them in the same rule :: 8443 never appears there.
+ 80, the internal one
- None, as NAT is a permission :: Translation and filter are two things.
= On Linux, destination NAT comes before the filter.
? In a conntrack line the second half says dst=203.0.113.2. What does this show?
+ The source was translated
- The server has a second address :: It is the address of the router.
- The connection has been refused :: Then the state would be different.
- The PC uses a wrong gateway :: Then there would be no entry.
= Without NAT, the reply would go to 192.168.50.11.
? The PC inside gets “connection refused” at once when it calls the public address. What is probable?
- The server is overloaded :: Then there would be a timeout.
+ The forward only applies to wan
- The server replies past the router :: This ends in a timeout.
- The public address has expired :: The router does answer.
= The router itself refuses, as nothing listens there.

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
+ It is scanning for SSH servers
- It is a DNS server with many requests :: DNS uses port 53.
- It is a web browser with many tabs :: Browsers use 443 and 80.
- The table on the router is defective :: The entries are plausible.
= Consecutive destinations are not chance.
? After changing a NAT rule, an existing connection still shows the old address. Why?
- The change has not been saved yet :: It takes effect at once, even unsaved.
- The router needs a new memory card :: The entry is simply still valid.
+ Its entry stays until it expires
- NAT rules only take effect at night :: They apply to new connections at once.
= Test with a new connection.
? What does deleting the entire table cause?
- Nothing that anybody would notice :: Calls and downloads break off.
+ All translated connections break
- The configuration is lost as well :: Only dynamic entries go.
- Only the static entries are removed :: These stay in particular.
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
- The name of the user who logged on last :: This would be guesswork.
- The names of all users of that day :: It accuses everybody and proves nothing.
- That your company does not use any NAT :: This is untrue.
+ That you need the exact time and port
= Many conversations share the address.
? What is the most common error when assigning logs?
+ Time zones and wrong clocks
- MAC addresses with a typing error :: They are recorded automatically.
- Too few VLANs in the company :: This does not falsify a log.
- A TTL that is far too long :: It is not in these logs.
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
- TABLET-07 :: It returned the address at 14:40 local time.
- ANNA-NB :: This one has 10.3.1.15.
+ LAB-PC-3
- Not to be determined :: The three logs fit together.
= Lease since 15:02 local time.
? Where is it?
- ACC-2, port fa0/3 :: The log says otherwise.
+ ACC-2, port fa0/9
- Unknown, as the clock is fast :: Three minutes change nothing here.
- In the DMZ, next to the server :: The switch is an access switch.
= The MAC address matches; the deviation of three minutes changes nothing.
? What do you do first?
- Reinstall the device at once from the image :: This destroys the evidence.
- Dismiss the person who uses the device :: The device may be infected without their knowledge.
- Clear the NAT table of the whole company :: It hits everybody and removes traces.
+ Isolate the port, leave the device on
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
- The phone has no electricity at all :: Then it would not ring.
+ A private address in the SIP message
- The name of the provider is not found :: Then no call would be established.
- The SIP port 5060 is blocked outside :: Then no call would be established.
= Signalling and media take separate paths.
? Why does an ALG not work for encrypted signalling?
- TLS always runs over UDP :: It usually runs over TCP.
- It would be far too slow :: It cannot do it at all.
+ It cannot read the content
- Encryption changes the MAC :: It does not touch it.
= Then the end devices must solve it themselves.
? Which FTP mode gets along better with NAT on the client side?
- Active mode :: The server would have to call inside.
- Both modes equally :: Who opens the connection differs.
- Neither of the two :: One of them starts only inside.
+ Passive mode
= All connections start at the client.

== helpers | Helpers: when do they help, when do they harm? | 12
@goals
- Recognise protocols that write addresses into their messages
- Decide whether a helper is needed
- Prove by capture whether a helper has worked
@terms
- Helper: part of the NAT that understands one protocol and corrects its messages, also called ALG
- Related connection: a second connection that a helper has announced from the text of the first
@theory
### Who writes their address into the text?
| Protocol | What is in the text | How it is solved today |
|---|---|---|
| Active FTP | address and port for the data connection | passive mode, or SFTP over a single connection |
| SIP with SDP | where the voice should go | STUN in the phone, or the provider answers to the real source |
| RTSP (cameras) | ports for the picture | everything in one TCP connection |
| IPsec AH | checksum over the addresses | not through NAT; ESP in UDP 4500 |
| Web, SSH, mail | nothing | no problem |

The pattern is always the same: **a second connection is arranged within the first**. Protocols with only one connection, started from inside, pass through every NAT.
### Active FTP, looked at closely
We let a PC behind a Linux router talk to a server by active FTP. The PC sends:

```
PORT 192,168,50,11,195,203
```

The first four numbers are the address, the last two the port: 195 × 256 + 203 = **50123**. The server reads exactly this line, unchanged, although the packet arrived from 203.0.113.2. It then tries to call 192.168.50.11 and gets “Network is unreachable”. The PC waits, and there is a timeout.

A helper would do three things here: replace the six numbers with the public address, announce port 50123 as a *related connection*, and adjust the TCP sequence numbers if the line becomes longer or shorter.
### Three questions before you switch one on
1. **Does the application solve it itself?** Passive FTP, STUN, a fixed public address in the telephone system. Then no helper: two corrections produce a wrong address.
2. **Can the helper read the text at all?** With FTPS or SIP over TLS it cannot.
3. **Who may trigger it?** A helper opens ports because of a text that somebody has sent. Restrict it to the server for which you need it.

Linux kernels therefore no longer assign helpers by themselves. Each one must be requested by a rule:

```
ct helper ftp-std { type "ftp" protocol tcp }
chain pre { type filter hook prerouting priority 0;
            ip daddr 198.51.100.20 tcp dport 21 ct helper set "ftp-std" }
```

The proof is always the same: capture outside and read the **text**. If the private address is still in it, no helper was at work.
@example Two helpers, one wrong address
A telephone system uses STUN and writes 203.0.113.70 into its messages, as it should. After an update, the firewall switches on its SIP helper. It finds the port 16400 in the message, opens another one outside, 20388, and replaces the number. The system, however, sends from 16400. The voice from outside now arrives at a port behind which nobody is waiting. “But we have not changed anything about the telephones.” That is right. Helper off, silence gone.
@check
?input A PC sends PORT 192,168,50,11,200,10. Which port number does it mean?
+ 51210
= 200 × 256 + 10.
? A telephone system announces its public address by STUN. What do you do with the SIP helper of the firewall?
- Switch it on in addition, for safety :: Two corrections get in each other’s way.
+ Switch it off
- Switch it on for all addresses :: This opens ports for strangers.
- Leave the decision to the provider :: It is your firewall.
= Only one of the two may correct the address.
? How do you prove that a helper has changed the message?
- By a ping from inside to the server :: A ping has no such text.
- By the number of entries in the table :: It does not show the text.
- By reading the manual of the router :: It describes, it does not prove.
+ By the text in an outside capture
= Compare the same message inside and outside.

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
- Two times signalling :: This is in packets 1 and 2.
+ Voice in both directions
- Incoming voice, twice :: Compare the sources.
- Queries to a DNS server :: The ports are those from the SDP.
= On the outside, both directions exist.
? The caller hears everything, the person called nothing, although packet 3 leaves. Where is the cause *not*?
- In the content of packet 3, which may be silent :: This is possible.
- At the provider, which may discard packet 3 :: This is possible.
- In the codec that the two sides have agreed :: This is possible.
+ In your own router’s inbound direction
= Inbound voice works.
? In packet 1 the private address is in the SDP. What does a well-behaved provider do nevertheless?
+ It sends voice to where RTP comes from
- It rejects every call from such a network :: Most calls would fail.
- It sends the voice to 192.168.20.31 :: This address leads nowhere outside.
- It asks a DNS server for the address :: There is no name to ask for.
= That is why direction 4 works.
? What do you examine next for the lost direction?
- The cable between the router and the provider :: All packets pass.
- The DHCP pool of the telephone network :: The phone has an address.
+ Packet 3: is there sound, is it accepted?
- The settings of the company’s web proxy :: Voice does not use it.
= Evidence first: does your side deliver correct RTP?
? The provider confirms: “We discard RTP that does not come from the announced address.” Solution?
- Permit more ports in the inbound direction :: The outbound direction is lost.
+ Let the system announce its public address
- Switch NAT off on the router completely :: Then nobody would get out.
- Agree on another codec with the provider :: The address would still be wrong.
= Then announcement and reality match.

%% nat-traversal | NAT Traversal | Two people behind locked doors.

== nat-problems/traversal | NAT traversal: STUN, TURN and ICE | 12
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
+ For Ben another outside port applies
- STUN messages are always encrypted :: The answer is readable.
- Symmetric NAT blocks all DNS queries :: Names do work.
- The address learned is a private one :: It is public, but the port is wrong.
= The port learned does not apply.
? Video calls run over a relay with TCP. What do you check?
- The resolution of the screen in the office :: It does not choose the path.
- The SIP password of the telephone system :: The call is established.
+ Whether the firewall permits UDP
- The MAC table of the switch in the office :: The detour arises at the firewall.
= UDP would permit the direct path.

== nat-behaviour | How NAT devices behave | 13
@goals
- Describe a NAT by mapping and filtering
- Predict whether a direct path is possible
- Recognise the behaviour in a capture
@terms
- Mapping: which outside port the NAT uses for which destination
- Filtering: from whom the NAT lets packets in through this port
- RFC 4787: recommendations for the behaviour of NAT with UDP
@theory
### Two questions instead of four names
Old texts sort NAT devices into “full cone”, “restricted cone”, “port restricted cone” and “symmetric”. Many real devices fit none of them. RFC 4787 therefore asks two separate questions:

| Question | Generous | Strict |
|---|---|---|
| **Mapping**: do I get the same outside port for every destination? | yes, the same | no, a new one for each destination |
| **Filtering**: who may send through this port to me? | everybody | only the address and port to which I have sent |

“Symmetric” means: strict in both. Strict *filtering* is good and protects. Strict *mapping* protects nobody additionally, but it makes STUN useless.
### Try it
::natpunch a=same-port b=same-port | Give Ben’s router a new port for each destination. Then find out which single change at Anna’s router makes the direct path possible again.

The rule behind it: the packet must arrive **at the port that is open** and come **from an address that is expected**. If a router takes a new port for Ben, it violates the first condition for him and the second one for the others.
### What we measured
Two Linux routers, a meeting point, and behind each router a program that does nothing but hole punching:

| Both routers | Seen by the meeting point | Result |
|---|---|---|
| `masquerade`, unexpected packets dropped | port 40100 on both sides | direct after the first exchange |
| one with `masquerade random` | 40100 and 24325 | no connection |
| both with `masquerade random` | 15141 and 24325 | no connection |

One detail surprised us. Without the line that drops unexpected packets, even the first case failed. The early packet of the other side reached the router *itself* and occupied port 40100 in its table. For its own PC it then had to take another port. A missing filter rule broke the connection: here, more strictness means more success.
### What RFC 4787 recommends
- The **same** outside port for every destination.
- A UDP entry lives at least **two minutes** without traffic, better five.
- Only packets from **inside** extend the life of an entry reliably.
- **Hairpin** has to work.

Not every device complies. Linux, for example, removes a UDP entry without an answer after 30 seconds and a running one after 120. So programs send a small packet every 15 to 25 seconds.
@example The game console and the word “strict”
A console reports “NAT type: strict”. Two consoles in the household want to play online at the same time, both from port 3074. The first one keeps it outside, the second one gets another port for every partner. Some advise putting it in the DMZ, that is, opening everything. The better solution: give each console a port of its own in the settings, 3074 and 3075. Now both keep their ports, and the display says “moderate”, without a single open door.
@check
? A router uses a new outside port for each destination. Which question of RFC 4787 does this answer?
- Filtering: who may come in :: This is about the other direction.
- Timeout: how long an entry lives :: The time plays no role here.
- Hairpin: the way back inside :: No internal destination is meant.
+ Mapping
= Mapping concerns the port on the way out.
? Anna’s router keeps the port, Ben’s takes a new one for each destination. Both only let in the exact address and port. What happens?
+ Only the relay works
- The direct path works at once :: Ben’s port is not the announced one.
- It works, but only for Anna :: Nobody’s packet gets through.
- It works after a restart of Ben’s PC :: The router decides, not the PC.
= Her packets arrive at a closed port, his from an unknown one.
? Why do video programs send a tiny packet every 20 seconds even in silence?
- To measure the volume of the microphone :: This happens on the PC.
- To find a faster server on the way :: The path stays the same.
+ So that the NAT entry stays alive
- To keep the encryption key secret :: Keys do not depend on it.
= Without traffic, some devices delete it after 30 seconds.

== challenge | Challenge: three calls, three paths | 12
@text
The help desk of a clinic collects the statistics of three video calls. `host` is the local address, `srflx` the one from the STUN server, `relay` the TURN server.

```
Call A   local host  10.20.4.15:51000      remote host  10.20.7.33:52000       udp    1 ms
Call B   local srflx 203.0.113.9:40100     remote srflx 198.51.100.4:51200     udp   24 ms
Call C   local relay 192.0.2.10:443        remote relay 192.0.2.10:49170       tcp   95 ms

Capture at the router for call C:
  10.20.4.15:51002 → 192.0.2.10:3478   udp  Binding Request      (5 times, no answer)
  10.20.4.15:60211 → 192.0.2.10:443    tcp  connection established
```
@quiz
? Where are the two partners of call A?
- Both at home, each behind a NAT :: Then it would not say host.
+ Both inside the clinic’s network
- One in the clinic, one in a hotel :: A hotel would not reach 10.20.4.15.
- Both connected to the TURN server :: Then it would say relay.
= ICE takes the shortest path: two local addresses.
? What made call B possible?
- A forwarding rule for port 40100 :: Nobody entered any rule.
- A public address on both of the PCs :: srflx means: seen behind a NAT.
- The TURN server between the two :: No relay is involved.
+ Hole punching by both sides
= Both routers kept the port STUN had seen.
? Why does call C run through the relay?
+ The clinic blocks outgoing UDP
- The TURN server is the nearest one :: The distance does not decide.
- The doctor has entered a wrong name :: The connection was established.
- The partner has switched the camera off :: This does not change the path.
= Five Binding Requests without an answer, but TCP 443 works.
? What do you ask the firewall team for?
- Port forwarding to every PC in the clinic :: All calls start inside.
- To switch the firewall off during office hours :: One rule is sufficient.
+ Outgoing UDP 3478 to the provider
- A faster line for the whole of the building :: The detour remains a detour.
= Only outgoing, and only to the addresses that the provider names.
? After the change, call C still says relay, but now with udp. The partner is in a mobile network. What is the likely cause?
- The rule has not been saved :: Then udp would not appear.
+ Its NAT changes the port per destination
- The STUN server gives wrong answers :: Call B worked with it.
- The mobile network has no NAT at all :: Then it would be easier.
= That is normal there. UDP by relay is already much better than TCP.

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
- The router is defective and has to be replaced :: The address is quite normal there.
- The customer has a fixed public address :: 100.64.0.0/10 is not public.
+ The provider translates a second time
- No DHCP server has answered the router :: Then it would be 169.254.
= 100.64.0.0/10.
? Which connections still work behind CGNAT?
- Those started from outside :: The provider’s NAT has no entry.
- None of them any more :: Surfing works normally.
- Those for DNS and no others :: There is no such limit.
+ Those started from inside
= Entries arise from inside.
? What is the best permanent solution for access from outside?
+ IPv6
- More forwarding rules :: The second NAT does not know them.
- A second router at home :: This adds a third NAT.
- A longer Ethernet cable :: The obstacle is at the provider.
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
- The law then no longer demands any logs :: The duty stays the same.
+ One line per block, not per connection
- The ports are encrypted inside the log :: They are written down openly.
- The log no longer points to any customer :: Exactly this is its purpose.
= The amount of data drops drastically.
? What must a server log so that an access can be assigned to a customer?
- The address and the date, as always :: Dozens share the address.
- The name and version of the browser :: Thousands have the same one.
+ Address, source port and time
- The MAC address of the visitor :: It never arrives at the server.
= Many share the address.

== challenge | Challenge: explain it to a customer | 10
@text
A customer writes: *“I have been your customer for years. Since the change to the new fibre tariff, my camera is no longer accessible from the road, and the connection to my home via OpenVPN no longer works either. I have entered port forwarding exactly as before. Your line is faulty!”*

Data: WAN address of the router 100.91.7.44. IPv6 prefix 2001:db8:91:700::/56 delegated. Camera: IPv4 only. The router supports WireGuard and OpenVPN, over IPv6 as well. The customer’s mobile network: dual stack.
@quiz
? What is the cause?
- The line between house and provider is faulty :: Everything from inside works.
- The port forwarding contains a typing error :: It is as before.
- The camera has broken down after the change :: The VPN fails as well.
+ The new tariff works with CGNAT
= Recognisable by 100.91.7.44.
? Which solution costs nothing and fits this customer best?
- Publish the camera itself by IPv6 :: It only supports IPv4.
+ VPN over IPv6 to the router
- Port forwarding on a different port :: The provider’s NAT stops every port.
- A second router behind the first one :: It costs money and changes nothing.
= The phone reaches the router over IPv6; inside the tunnel, IPv4 works.
? The customer is sometimes in a hotel without IPv6. What do you offer in addition?
+ A public IPv4 address for a surcharge
- Nothing, as there is no way for this case :: There is at least one.
- A longer lease for the camera’s address :: The address is not the problem.
- Another DNS server on the phone :: DNS does not build a way.
= Then the previous set-up works too.
? How do you formulate the explanation?
- “You are behind CGNAT in accordance with RFC 6598, so DNAT is not possible.” :: Correct, and not understandable.
- “This is a problem of your router, please contact its manufacturer about it.” :: It is not true.
+ “Several customers share one address. Here are two ways.”
- “Please restart everything first and call again in case it still does not work.” :: It wastes the customer’s time.
= Take the concern seriously, state the cause, offer ways out.
? What should the provider improve in its processes?
- Block port forwarding in every router :: It works with a public address.
- Mention it only if somebody complains :: This is how the annoyance arose.
- Switch IPv6 off for these customers :: It is their best way out.
+ Inform before the change of tariff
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
+ Without a name there is no DNS query
- The server is off at this moment :: Others reach it.
- Port 80 is blocked in the network :: With a name it works.
- NAT64 only translates UDP packets :: It translates TCP as well.
= The trick is in DNS.
? What does the NAT64 gateway do?
- It gives names to the IPv6 devices :: This is a task of DNS.
- It announces prefixes to the phones :: The router does this.
+ It translates IPv6 to IPv4 and back
- It encrypts everything on the way :: It only changes headers.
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
- Address and port of the sender :: This would be PAT.
+ Only the prefix, one to one
- The interface ID of every host :: It stays the same.
- The MAC address in each frame :: This is done by every router.
= Without state, both directions possible.
? Which ICMPv6 message must be permitted from outside in any case?
- Router advertisement :: It only belongs on the local link.
- Neighbor solicitation :: It is only meant for neighbours.
- Redirect to another router :: Attackers would like that.
+ Packet too big
= Without it, large transfers hang.
? What replaces the “protection by NAT” with IPv6?
+ A stateful firewall
- NAT66 with overload at the edge :: It solves a scarcity that does not exist.
- ULA addresses for every device :: Then nobody would reach the Internet.
- Nothing, it cannot be replaced :: A rule does it better.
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
- A forwarding rule from port 8443 to the portal :: Each server has its own address.
- permit tcp any → 2001:db8:5:30::81 port 443 :: Only the partner may enter.
+ permit tcp 2001:db8:77::/48 → …30::81 port 443
- It cannot be published without translation at all :: It becomes simpler.
= Its own address, normal port, source restricted.
? Which rules are required for outgoing traffic of staff?
- PAT to the address of the router :: There is nothing to translate.
+ Inside → outside, replies by state
- One forwarding rule for each PC :: These are for incoming traffic.
- None, as staff must not go out :: They were allowed to before.
= No translation.
? What must be entered in DNS?
- Nothing, as IPv6 needs no names :: Nobody types such addresses.
- An A record with an IPv6 address :: A is for IPv4 only.
- PTR records and nothing else :: They only help in reverse.
+ AAAA records for all three
= And PTR for the mail server as well.
? Guests must not reach internal networks. What does the rule look like?
+ First deny to 2001:db8:5::/48, then permit
- Only permit from the guest network to any :: “any” includes the internal networks.
- A NAT rule that hides the internal networks :: Hiding is not filtering.
- deny from any to any as the only rule :: Then guests have no Internet.
= Specific before general, as with IPv4.
? Which rule has no counterpart in the old configuration but is needed?
- Permit ARP from the outside interface :: IPv6 has no ARP.
- Permit DHCP requests from outside :: Nobody outside needs an address from you.
+ Permit certain ICMPv6 errors
- Permit broadcasts to all networks :: IPv6 has none.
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
- The provider has mixed up two customers :: The address is from your network.
+ They have not been translated
- The PC has a defective network card :: The packet itself is in order.
- NAT is working exactly as intended :: Then the source would be public.
= List or marking is wrong.
? A VPN tunnel is up, but internal traffic does not enter it, since the source has been changed to the public address. What is missing?
- A longer key for the encryption :: The tunnel is already up.
- More bandwidth on both lines :: Not a single packet enters.
- A second tunnel as a reserve :: The same would happen there.
+ A NAT exemption
= Traffic into the tunnel must not be translated.

== both-sides | Both sides in one view | 13
@goals
- Combine two captures and the table to a statement
- Find the same packet on both sides
- Look up the order of operations for a product
@terms
- Order of operations: differs from vendor to vendor and decides which address a rule sees
- Marker: a feature of a packet that NAT does not change, for example the sequence number
@theory
### One fault, one pattern
::natsides case=list | Look at the cases “missing in the NAT list”, “A stranger knocks” and “One PC opens a page”. What would you see in a capture inside, and what outside?

NAT faults are so tiresome because each side by itself looks right. Inside: “I am sending, nothing comes.” Outside: “Nothing arrives here.” Only both together show in which of the three places the packet disappears: **before**, **in** or **behind** the router.
### Finding the same packet twice
Outside, address and port are different. What do you compare? What NAT leaves alone:

| Marker | Filter in Wireshark | Suitable for |
|---|---|---|
| TCP sequence number, raw | `tcp.seq_raw == 871670587` | every TCP connection |
| IP identification | `ip.id == 0x765d` | single packets |
| DNS transaction | `dns.id == 0x1101` | DNS through PAT |
| Partner and time | `ip.addr == 198.51.100.7` | a first overview |

Use the **raw** sequence number. The relative one always begins with 0 and so is the same everywhere.
### The order belongs to the product
The table in the previous lesson applies to a classic Cisco router. For a rule on incoming traffic to a published server, this means:

| Product | Address in the rule |
|---|---|
| Cisco IOS, ACL inbound outside | public |
| Cisco ASA since version 8.3 | private |
| Linux, chain forward | private |
| AWS security group | private: it is attached to the server |
| Other firewalls | **look it up**: some want the public address with the internal zone |

Do not memorise the table, remember the question: *at this point, has the address already been replaced?* The counter of the rule gives the answer in one minute.
@example Forty minutes, two captures
After a change of firewall, mail no longer arrives. The network team says: “Our NAT counter is rising.” The server team says: “There is nothing here.” For forty minutes each of them is right. Then they capture at the same time, outside and on the server. Outside: SYN to 203.0.113.12:25. At the server: nothing. So it disappears *in* the firewall, between NAT and server. The rule permitted the public address, as on the old device. The new one is filtering after the translation.
@check
? Inside you see the SYN of a PC, outside nothing. Where does the packet disappear?
- At the provider, behind your line :: Then you would still see it outside.
- On the PC, before it is sent :: Inside you have seen it.
+ In your router
- At the server, as it is switched off :: The packet does not get that far.
= Route, rule, translation: one of the three.
? With what do you find the same TCP packet inside and outside?
+ With the raw sequence number
- With the source address of the PC :: This is exactly what NAT replaces.
- With the relative sequence number 0 :: Every connection begins with it.
- With the MAC address of the PC :: Outside, it is that of the router.
= NAT changes address and port, not the number.
? On a new firewall, the rule for the published server has the counter 0, although the NAT rule is counting. What do you suspect?
- The server has run out of memory :: This would not affect the counter.
- The line to the provider is overloaded :: Packets do arrive.
- The NAT table needs to be cleared :: New connections are being counted.
+ It names the address before NAT
= At this point the private address already applies.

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
+ The PC takes the destination for local
- Routers do not forward private addresses :: Inside and in tunnels they do.
- A tunnel cannot carry any /24 networks :: It carries every length.
- The TTL is too small for two sites :: The packet does not even set out.
= The decision is made on the PC.
? B’s server 192.168.1.50 appears to A as 10.102.1.50. What does a user at A enter?
- 192.168.1.50, its real address :: At A, this is somebody else.
- 10.101.1.50, as at site A :: This is how A appears to B.
+ 10.102.1.50, or its name
- The public address of site B :: The server is not published.
= The pseudonym.
? What is the clean permanent solution?
- Adding further mapped networks :: The makeshift would grow.
+ Renumbering one of the sites
- A longer prefix at both sites :: The ranges still overlap.
- Switching DHCP off everywhere :: The addresses stay the same.
= Only then does the special case disappear.

== challenge | Challenge: four independent faults | 26
@lab nat-faults

%% exam | NAT and PAT: final assessment
? What does “inside global” mean?
- The address a host has in its own network :: This is inside local.
- The address of a server in the Internet :: This is outside global.
- The address of the provider’s router :: It is not part of the pair.
+ An inside host as seen from outside
= Whose, and seen from where.
? Which statement about NAT and security is right?
+ The stateful filter protects, not NAT
- NAT makes any firewall unnecessary :: It checks nothing.
- NAT encrypts the traffic on the way :: It rewrites addresses.
- IPv6 cannot be protected without NAT :: A filter is sufficient.
= NAT is a tool against scarcity.
? A web server and a mail server are each to have a public address of their own, with all ports. Which method?
- PAT with one shared address :: Each should have its own.
- Dynamic NAT from a pool :: The address would change.
+ Static 1:1 NAT
- NPTv6 at the edge :: This is for IPv6.
= Permanent and in both directions.
? Dynamic NAT, 14 addresses in the pool, 20 active hosts, no overload. How many have Internet access?
- 20 :: This would require overload.
+ 14
- 13 :: No address is lost.
- 1 :: Each address serves one host.
= One address each.
? What does PAT use to distinguish conversations?
- MAC addresses :: They stay in the local network.
- TTL values :: They change on the way.
- DNS names :: They are not in the header.
+ Ports
= With ICMP, the identifier.
? Existing connections work, new ones fail. What do you check?
+ Whether the NAT table is full
- Whether the DNS TTL is too long :: It does not affect new connections only.
- Whether the cable is broken :: Then the old ones would fail too.
- Whether a certificate expired :: This would concern one website.
= No new entries can be created.
? 203.0.113.5:8443 is forwarded to 10.1.0.81:443. Which URL do external visitors use?
- https://10.1.0.81 :: This address is private.
- https://203.0.113.5 :: This would be port 443.
+ https://203.0.113.5:8443
- http://203.0.113.5:443 :: Wrong port and no TLS.
= External address and external port.
? Why does access to one’s own public address often fail from inside?
- Public addresses are always blocked inside :: There is no such rule.
+ The reply comes straight from the server
- DNS queries are encrypted inside the network :: The name is not the problem.
- The TTL runs out between PC and router :: This is a single hop.
= Hairpin problem.
? A complaint names the public address and the minute, but no port. Can you identify the PC?
- Yes, a minute is always precise enough :: In one minute there are thousands of connections.
- Yes, DNS shows the name of the PC :: It only knows the public address.
- Yes, the TTL gives the PC away :: Many have the same one.
+ Not reliably, many share it
= The port is indispensable.
? A call is established, but one side hears nothing. Typical NAT cause?
+ A private address in the SIP message
- A blocked signalling port 5060 :: Then no call would be established.
- A missing PTR record of the provider :: It is important for mail.
- An exhausted DHCP pool for phones :: The phone would have no address.
= Signalling works, media goes nowhere.
? What does a TURN server do?
- It only tells you your public address :: STUN does that.
- It assigns ports to the customers :: This is a task of CGNAT.
+ It relays the media for both
- It translates DNS names :: DNS64 invents addresses.
= The last resort of ICE.
? The WAN address is 100.88.3.2. What does not work?
- Opening ordinary websites :: This begins inside.
+ Forwarding to a server at home
- A VPN from home to the company :: This begins inside.
- Video calls with a provider :: ICE finds a way, if need be by TURN.
= The provider’s NAT has no rule for you.
? What is the synthesised NAT64 address of 10.0.0.1 with the well-known prefix?
- 64:ff9b::10.0.0.1:80 :: A port is not part of it.
- 2002:a00:1:: :: This is the old 6to4.
- ::ffff:a00:1 :: This is a mapped address in programs.
+ 64:ff9b::a00:1
= 0a00:0001.
? On a Cisco router, an ACL on the outside interface, inbound, for a published server must contain …
+ the public address
- the private address :: NAT has not yet replaced it.
- the MAC address :: An IP ACL does not check it.
- the address of R1 inside :: It is not the destination.
= It is checked before translation.
? The tunnel is up, but packets for the other site leave with the public source address. What is missing?
- A DNS record for the other site :: The address is already known.
- A port forwarding rule :: It is for visitors.
+ A NAT exemption
- A longer timeout for NAT :: The entry should not exist at all.
= Traffic in the tunnel must not be translated.

? On a Linux router, port 8443 is forwarded to 192.168.50.80:80. What must the rule in the chain forward permit?
- 203.0.113.2, port 8443 :: Already replaced at this point.
+ 192.168.50.80, port 80
- 203.0.113.2, port 80 :: This pair never exists.
- 192.168.50.80, port 8443 :: The server is listening on 80.
= Destination NAT happens before the filter.
? STUN has reported port 40200, but the packets to the partner come from 40201. What does this router do?
- It lets in packets from everybody :: This would be filtering.
- It deletes entries after 30 seconds :: The port would only change later.
- It works as a relay for both sides :: This is a TURN server.
+ It takes a new port per destination
= Therefore the announced port is of no use to the partner.
? An application writes its public address into its messages itself. What applies to the helper on the firewall?
+ It should be off
- It should be on for certainty :: Two corrections collide.
- It should encrypt the message :: No helper can do that.
- It should use another port :: The address would still be changed twice.
= Exactly one side corrects the address.

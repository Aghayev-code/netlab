%% dhcp-messages | DHCP Messages in Depth | Every field, every type.
== packet-fields | The packet and its fields | 12
@goals
- Read op, xid, ciaddr, yiaddr and giaddr
- Match requests and replies by the transaction ID
- Predict whether a reply is broadcast or unicast
@terms
- xid: transaction ID, connects question and answer
- ciaddr: address that the client already uses
- yiaddr: “your” address, assigned by the server
- giaddr: address of the relay
- chaddr: the client’s MAC address in the DHCP packet
@theory
### An old form
DHCP uses the packet format of its predecessor BOOTP from 1985. Imagine a printed form in which each party fills in its fields:

| Field | Who fills it in? | Meaning |
|---|---|---|
| op | both | 1 = request, 2 = reply |
| xid | client | random number, returned by the server |
| flags | client | broadcast bit |
| ciaddr | client | “I already have this address” |
| yiaddr | server | “you get this address” |
| siaddr | server | server for the next boot step |
| giaddr | relay | “the client is in my subnet” |
| chaddr | client | MAC address |
| options | both | everything else |

The actual message type (Discover, Offer …) is *not* in `op`, but in **option 53**.

::seq id=dhcp | Step through the normal case and note the addresses of each message.
### What does xid help with?
If 50 PCs start at 8 a.m., all replies are broadcast. Every client hears everything and only picks out the replies with *its* xid and its MAC address. In a capture you filter by the xid to see exactly one conversation.
### ciaddr or not?
- New client: ciaddr = 0.0.0.0, wish as **option 50** (requested address).
- Renewal: ciaddr = own address, unicast to the server.

These two cases explain at first glance whether a Request belongs to a new lease or to a renewal.
### Broadcast or unicast?
How do you send an IP packet to somebody who does not have an address yet? The server knows the MAC address and the assigned IP address, so it could address the frame directly. Some systems, however, do not accept unicast packets before their address has been configured. They set the **broadcast flag**, and the server answers to 255.255.255.255. Others leave it at 0 and accept unicast. Both appear in the same network, and both are correct.
@example Two conversations in one trace
A capture shows Discover, Discover, Offer, Offer, Request, Ack, Request, Ack within 40 ms. It looks as if one client had asked twice. The xid sorts it out: 0x3F21 belongs to the new laptop, 0x90AB to the phone that was plugged in at the same moment. Two perfectly normal four-step sequences, interleaved.
@check
? In which field is the address assigned to the client?
+ yiaddr
- ciaddr
- giaddr
- siaddr
= “Your IP address”.
? How does a client recognise that a broadcast reply is meant for it?
+ By the transaction ID and its MAC address
- By the source port
- By the TTL
- By the length
= Both are returned unchanged.
? A Request has ciaddr = 10.4.2.17 and is sent by unicast. What is it?
+ A renewal of an existing lease
- The third step of a new assignment
- A Discover
- A rejection
= The client is already using the address.
@practice Read the four messages | capture id=lease
Open the DHCP layer of each packet.
? In which packet does the mask appear for the first time?
+ 2
- 1
- 3
- 4
= The Offer already contains the options.
? What does the Request contain so that other servers withdraw their offers?
+ The server identifier
- The lease time
- The router
- The mask
= It names the chosen server and is a broadcast.

== message-types | All eight message types | 11
@goals
- Explain NAK, DECLINE, RELEASE and INFORM
- Deduce the cause from an unusual message
- Follow a restart with an existing lease
@terms
- NAK: the server’s refusal: “you may not use this address”
- DECLINE: the client’s complaint: “this address is already in use”
- RELEASE: early return of the lease
- INFORM: “I have an address, but give me the options”
@theory
### Beyond DORA
| Type | Direction | When? |
|---|---|---|
| Discover (1) | C → S | looking for a server |
| Offer (2) | S → C | proposal |
| Request (3) | C → S | acceptance, renewal or confirmation |
| **Decline (4)** | C → S | address is occupied |
| Ack (5) | S → C | confirmed |
| **Nak (6)** | S → C | refused |
| **Release (7)** | C → S | returned |
| **Inform (8)** | C → S | options only |
### NAK: wrong network
A laptop comes from the office (10.1.0.0/24) into the branch (10.2.0.0/24). It remembers its lease and asks for confirmation straight away with a Request for 10.1.0.55, without Discover. The branch server knows that this does not fit here and says **NAK**. The laptop immediately starts with Discover. Without the NAK, it would have waited for several seconds.

Many NAKs in the log? Two servers with different ideas of the subnet, or a VLAN that was renumbered.
### DECLINE: conflict detected
After the Ack, the client checks with ARP whether anyone answers to the new address. If so: **DECLINE**. The server marks the address as unusable (*BAD_ADDRESS* in Windows) and assigns another one. Many of these entries are a clear signal: static addresses inside the pool.
### RELEASE and what happens without it
`ipconfig /release` returns the address. When simply switched off or unplugged, clients do **not** send anything. The server only finds out when the lease expires. This is why the lease time decides how long “dead” addresses block the pool.
### Restart
A PC that is restarted sends just Request and receives Ack: two messages instead of four. So a trace without Discover is no fault.
@example 40 bad addresses
In a school, the DHCP server shows 40 entries “BAD_ADDRESS” in a pool of 100. Nobody gets an address any more. The declines come from many clients, all for addresses between .100 and .140. There a contractor had set up 40 new projectors with static addresses the day before, *inside* the pool. After the projectors were given reservations, the entries were deleted.
@check
? What does a NAK mean?
+ The requested address is not valid here, the client should start again
- The pool is empty :: Then there is usually no reply at all.
- The client has the wrong password
- The connection has failed
= Typical after moving to another network.
? The server log contains many DECLINE messages. Which cause is most probable?
+ Static addresses within the pool
- Lease time too long
- Missing relay
- Wrong DNS server
= Clients find the assigned address already in use.
? A trace only shows Request and Ack. Assessment?
+ Normal: a client confirms its existing lease after a restart
- Discover was lost
- A rogue server
- The pool is exhausted
= It still knows its address.
? Which message does a laptop send when the cable is unplugged?
+ None
- Release
- Decline
- Inform
= It could not send anything any more.

== challenge | Challenge: a client’s history | 11
@text
Server log, one client (MAC …:4A:17), shortened:

```
Mon 08:01:12  Request  10.1.5.33  ciaddr 0.0.0.0    → Ack
Mon 20:01:14  Request  ciaddr 10.1.5.33 (unicast)   → Ack
Tue 08:03:40  Request  10.1.5.33  ciaddr 0.0.0.0    → Ack
Tue 13:30:02  Request  10.1.5.33  giaddr 10.1.9.1   → Nak
Tue 13:30:02  Discover            giaddr 10.1.9.1   → Offer 10.1.9.61
Tue 13:30:02  Request  10.1.9.61  giaddr 10.1.9.1   → Ack
Tue 13:30:03  Decline  10.1.9.61
Tue 13:30:13  Discover            giaddr 10.1.9.1   → Offer 10.1.9.62
Tue 13:30:13  Request  10.1.9.62  giaddr 10.1.9.1   → Ack
Tue 16:45:20  Release  10.1.9.62
```
@quiz
? What happened on Monday at 08:01?
+ The client was started and had its old lease confirmed
- It received an address for the first time
- It moved to another subnet
- It renewed the lease halfway through
= Request without Discover, ciaddr empty.
?input How many hours is the lease time if the client renewed halfway through on Monday at 20:01?
+ 24
= 12 hours are 50 %.
? What happened on Tuesday at 13:30:02?
+ The client moved to subnet 10.1.9.0/24
- The server failed
- The pool of 10.1.5.0/24 was exhausted
- Its MAC address changed
= A different giaddr, and the old address does not fit there.
? What does the Decline tell you?
+ Another device in 10.1.9.0/24 is already using .61
- The client does not like the address
- The server has no more addresses
- The mask is wrong
= Look for a static address in the pool.
? What does the Release at 16:45 suggest?
+ The address was deliberately returned, for example by a command
- The cable was unplugged :: Then no message arrives.
- The lease expired
- The server was restarted
= It is an active step.

%% lease-lifecycle | The Lease Lifecycle | From binding to expiry.
== t1-t2-expiry | T1, T2 and expiry | 12
@goals
- Calculate renewal times
- Predict who fails when after a server outage
- Distinguish renewing and rebinding
@terms
- T1: 50 % of the lease time, renewal with the own server by unicast
- T2: 87.5 %, search for any server by broadcast
- Renewing / rebinding: states of the client after T1 and T2
@theory
### Three points in time
```
0 % ─────────── 50 % (T1) ─────────── 87.5 % (T2) ──── 100 %
Bound           Renewing               Rebinding        Address gone
                unicast to             broadcast to
                own server             all servers
```

Lease of 24 hours, obtained at 08:00: T1 at 20:00, T2 at 05:00, end at 08:00 the next day.

At T1, the client asks *its* server directly. If it replies, the full time starts again. In normal operation, a lease therefore **never** gets below half. If there is no answer, the client repeats at half of the remaining time, and from T2 it asks all of them. At 100 %, it must stop using the address **immediately**, and all connections break off.
### The server is down. Who notices?
With a 24-hour lease, all clients have between 12 and 24 hours of time left (because they renew at the latest at half). So:

- **Immediately** affected: devices that are switched on for the first time or move into another subnet.
- **After 12 hours** at the earliest: the first running devices.
- **After 24 hours**: all.

A restarted PC with a valid lease, when no server answers, tries its remembered gateway. If it replies, Windows keeps the address. That is why the failure is often discovered only hours later, and always by the visitors first.
### Rule
You have **half the lease time** to repair the server. With an 8-day lease that is four days, with one hour it is 30 minutes. Short leases require a highly available server.
@example Friday to Monday
On Friday at 17:00, the DHCP server fails unnoticed. Lease time: 8 days. On Monday, 300 employees work without any problem. Only a trainee with a new laptop gets no address. “Something is wrong with this laptop” is the first guess, and two hours are spent on it. A look at `ipconfig /all` on a neighbouring PC would have shown: lease obtained last Tuesday, renewal due today, not extended.
@check
?input A lease of 8 days is obtained on Monday at 12:00. After how many days does the client first try to renew it?
+ 4
= T1 = 50 %.
? How does the client’s request at T1 differ from that at T2?
+ T1: unicast to its own server; T2: broadcast to all
- T1: broadcast; T2: unicast
- No difference
- T2 asks for a new address
= Only when the own server is silent is everyone asked.
? The DHCP server with 24-hour leases fails. Who has no network first?
+ Newly connected devices
- All devices at once
- The servers with static addresses
- The devices with the oldest cable
= Running clients have at least 12 hours left.
? What must a client do at 100 %?
+ Stop using the address
- Keep it until a server objects
- Use the address of its neighbour
- Restart
= Others could otherwise receive the same address.

== choosing-lease-times | Choosing lease times | 11
@goals
- Match the lease time to user behaviour
- Calculate the pool size needed
- Prepare address changes by shortening the lease
@terms
- Turnover: number of new devices per unit of time
- Peak occupancy: largest number of leases valid at the same time
@theory
### The calculation
Departed devices occupy their address until the end of the lease. Roughly:

```
addresses needed ≈ devices at the same time + new devices per hour × lease time in hours
```

Café: 40 guests at the same time, 60 new per hour.

| Lease | Needed |
|---|---|
| 24 h (open 12 h) | 40 + 60 × 12 = 760 |
| 2 h | 160 |
| 1 h | 100 |
| 30 min | 70 |

With a /24 (about 250), one hour is fine, 24 hours are not.
### Recommendations
| Environment | Lease |
|---|---|
| Offices with fixed PCs | 1–8 days |
| Offices with many laptops | 8–24 h |
| Guest Wi-Fi | 30–120 min |
| Training rooms | half a day |
| Phones, printers | 1–8 days, or reservation |

Too **short** costs: more requests (harmless today, 1,000 clients with a one-hour lease make about 0.6 renewals per second), but above all less time to react to a failure. Too **long** costs addresses and makes changes sluggish.

Note that modern phones use a *random* MAC address per Wi-Fi network, some even change it regularly. To the DHCP server, each one is a new device. For guest networks, short leases have thus become more important.
### Before a change
You want to give all clients a new DNS server on Saturday. Clients only ask at T1. With a lease of 8 days, some would use the old one until the following week. So **shorten in good time**:

1. At least one full old lease time beforehand: lease to 1 hour.
2. On the day before, everyone has the short lease.
3. Change on Saturday: within 30–60 minutes, everyone knows.
4. Then raise the lease again.
@example Every Wednesday
In an office with 180 desks and a /24 pool, the addresses run out every Wednesday. The lease time is 5 days. On Mondays and Tuesdays, the field staff bring 60 laptops, on Wednesdays another 50 other people come. The laptops from Monday keep their address until Saturday. With 12 hours, the maximum falls from 290 to 215, without a single new address.
@check
?input 50 devices at the same time, 30 new per hour, lease 4 hours. How many addresses are needed approximately?
+ 170
= 50 + 30 × 4.
? Why does a DNS change take effect late with an 8-day lease?
+ Clients only receive new options when renewing
- The DNS cache lasts 8 days
- The server sends options only once
- Routers store the old options
= Up to 4 days, or 8 with a failure at T1.
? What is the most important disadvantage of very short leases?
+ Little time to react when the server fails
- The network becomes overloaded
- Addresses run out faster
- Clients become slower
= Half the lease time is your repair window.

== challenge | Challenge: office, café, training centre | 11
@text
You are planning lease times for three sites, each with one subnet:

- **Office**: 120 PCs with fixed places, 20 laptops. Pool 200 addresses. The DHCP server is a single device; replacement takes a day.
- **Café**: open from 8 to 20 h, up to 60 guests at the same time, 80 new guests per hour. Pool 230 addresses.
- **Training centre**: 5 rooms with 24 participants each, new groups daily, sometimes two per day (morning/afternoon). Pool 250.
@quiz
? Which lease suits the office?
+ 4 days
- 1 hour
- 12 hours :: Then only 6 hours remain in the event of a failure.
- 60 days
= T1 after 2 days: enough time to replace the server.
?input Café with a 2-hour lease: how many addresses are needed approximately?
+ 220
= 60 + 80 × 2 = 220, just under 230.
? What is better for the café?
+ 1 hour, since 140 addresses leave a reserve
- 2 hours, since it is just sufficient
- 12 hours
- An unlimited lease
= A rush or random MAC addresses would otherwise exhaust the pool.
? Training centre with 24-hour leases and two groups per day: what happens?
+ Up to 240 leases plus participants’ phones: the pool runs out in the afternoon
- No problem, 120 addresses are enough
- The afternoon group gets the addresses of the morning group
- The server deletes the leases at noon
= Morning devices still hold their addresses.
? What do you choose there?
+ 4 hours
- 5 days
- 5 minutes
- 24 hours
= Morning leases expire by the time the afternoon is under way, and no one is disturbed during a course.

%% dhcp-scopes | Scopes and Pools | Managing address space.
== ranges-and-reservations | Ranges, exclusions and reservations | 12
@goals
- Avoid overlap with static hosts
- Use reservations for printers and servers
- Lay out a uniform scheme
@terms
- Scope: an address range with its options on the server
- Exclusion: part of a scope that is not assigned
- Reservation: fixed assignment of an address to a MAC address or client ID
@theory
### One subnet, clear zones
```
10.4.20.0/24
  .1  – .9     network devices (gateway, VRRP)       static
  .10 – .49    servers, controllers                  static or reserved
  .50 – .99    printers and special devices          reservation
  .100 – .229  pool for clients                      dynamic
  .230 – .254  reserve                               free
```

The same scheme in every subnet: then .60 is always a printer, and nobody has to look up anything.

An **exclusion** is the second-best solution: scope .1–.254, with .1–.99 excluded. It does the same, but anyone who forgets an exclusion creates conflicts. A scope that only contains what may be assigned is safer.
### Reservation instead of static
| | Static on the device | Reservation |
|---|---|---|
| Address always the same | yes | yes |
| Managed centrally | no | **yes** |
| New DNS server or gateway | adjust each device | arrives by itself |
| After device replacement | set again | adjust the MAC address |
| Works without a DHCP server | yes | only until the lease expires |

For **printers, cameras, phones, access points**: reservation. For **routers, DHCP and DNS servers themselves**: static, as they must work before DHCP does.

The reservation is tied to the **MAC address** (or the client ID). A replaced network card, a docking station, or a random MAC address, and it no longer applies.
### Does the reservation belong inside the pool?
That depends on the product. With Windows servers it must be within the scope, with ISC software such as Kea it can be outside the dynamic pool. Look it up; a wrong assumption causes either an error message or a conflict.
@example The printer on the move
A print server knows its printers by address. After a power cut, a printer without a reservation gets another address. 25 employees print into the void, and at another desk mysterious pages appear, since the old address now belongs to a different printer. A reservation takes one minute to set up. The search had taken one and a half hours.
@check
? Which device should get a static address rather than a reservation?
+ The DHCP server itself
- A printer
- A camera
- An IP phone
= It must run before addresses are assigned.
? A printer has a reservation but receives a different address after repair. Why?
+ The network card and thus the MAC address was changed
- The lease time was too long
- The printer has no DNS name
- Reservations apply only once
= The server does not recognise it any more.
? What is the advantage of a uniform zone scheme in every subnet?
+ The kind of device can be recognised from the address, and conflicts are avoided
- More addresses
- Faster DHCP
- No need for masks
= Uniformity saves looking things up.

== utilisation | Utilisation and alerts | 11
@goals
- Detect exhaustion before users do
- Choose among the remedies
- Distinguish a genuine shortage from an attack
@terms
- Utilisation: share of assigned addresses in the pool
- Threshold: value at which an alert is triggered
- Superscope / multinet: several subnets in one VLAN
@theory
### Monitoring
A full pool announces itself, if someone is looking. Measure the utilisation every five minutes and set two thresholds: **80 %** as a warning, **95 %** as an alarm. Look at the *trend*: from 60 to 75 % in three months means you still have half a year. From 60 to 95 % in ten minutes means something is happening right now.

Also measure *NAK*, *Decline* and Discovers without an Offer. They are early signs of other faults.
### Four remedies, from quick to thorough
1. **Clean up**: delete leases of devices that have demonstrably disappeared. Works immediately, but only once. Beware: if you delete the lease of a device that is still in use, you create a conflict.
2. **Shorten the lease**: lasting with high turnover. Takes effect as the old leases expire.
3. **Enlarge the pool**: is there still space in the subnet?
4. **Enlarge the subnet** (/24 → /23) or **divide** it into two VLANs. With /23, the mask must be changed on *all* devices, including statically configured ones and the gateway. A second VLAN is often cleaner.

A **superscope**, i.e. two subnets in the same VLAN, looks tempting as you do not need to renumber anything. But the subnets then talk to each other through the router, and troubleshooting becomes confusing. Only as a transition.
### Or is it an attack?
Hundreds of leases within a minute, with MAC addresses without a recognisable manufacturer, without host names, all at the same switch port: that is **starvation**, the subject of a later submodule. Enlarging the pool would only feed the attacker.
@example The alarm that came too early, fortunately
On Tuesday at 10:12, a warning comes in: pool VLAN 40 at 81 %, normally 55 %. Nobody has complained. The lease list shows 60 new entries from one manufacturer: the building technology company has installed sensors that morning and connected them to the office VLAN. They are moved to the IOT VLAN. Without the warning, the remaining 60 sensors would have paralysed the office in the afternoon.
@check
? The utilisation jumps from 60 to 95 % within ten minutes. What do you do first?
+ Look at the new leases: manufacturer, port, names
- Enlarge the subnet immediately
- Ignore it, 5 % are still free
- Restart the DHCP server
= The speed suggests a particular event.
? What is dangerous about manually deleting leases?
+ The address of an active device can be assigned again
- The server loses its configuration
- The pool shrinks
- Nothing
= The device continues to use its address.
? You change a subnet from /24 to /23. What is often forgotten?
+ Devices with a static configuration keep the old mask
- The DNS root servers
- The MAC addresses
- The TTL
= They consider half the subnet to be remote.

== challenge | Challenge: the scope that is full on Wednesdays | 11
@text
Subnet 10.8.16.0/24, scope 10.8.16.20–10.8.16.239 (220 addresses), lease 6 days. Lease list on Wednesday at 9:40:

```
Total leases                                           220
  last seen within 1 hour                              131
  last seen Monday or Tuesday                           74
  manufacturer unknown (random MAC), names “iPhone”…    58   (part of the above)
Discover without Offer since 08:00                      46
Decline since 08:00                                      9   (for .33, .34, .35)
```
@quiz
?input How many addresses are blocked by devices not seen since Tuesday (at least)?
+ 74
= They are waiting for their expiry.
? Which measure solves the shortage permanently with the least effort?
+ Shorten the lease to about 8–12 hours
- Change the subnet to /23
- Delete leases every Wednesday
- Buy a second DHCP server
= Then Monday’s devices no longer occupy anything on Wednesday.
? What do the declines point to?
+ Static devices at .33 to .35 within the pool
- Too short a lease
- Phones with random MAC addresses
- A rogue server
= Find them, then set reservations or change their addresses.
? The 58 devices with random MAC addresses are private phones. What is the right solution?
+ Offer them a guest Wi-Fi with its own subnet and a short lease
- Reservations for all
- Block them on the DHCP server by MAC address
- Nothing can be done
= They do not belong in the office network anyway.
? How do you find out next time before users do?
+ Alert at 80 % utilisation and on Discovers without an Offer
- Ask on Wednesdays
- Restart daily
- Longer leases
= Monitoring instead of surprise.

%% dhcp-options | DHCP Options | Far more than addresses.
== essential-options | Essential options | 11
@goals
- Configure router, DNS, domain and NTP
- Recognise faults caused by wrong options
- Distinguish global, scope and reservation level
@terms
- Option: numbered additional information in the DHCP message
- Parameter request list: option 55, the client’s wish list
- Inheritance: more specific settings override general ones
@theory
### The numbers you need
| Option | Content | If wrong |
|---|---|---|
| 1 | subnet mask | some neighbours unreachable |
| 3 | router | no access outside the subnet |
| 6 | DNS servers | addresses work, names do not |
| 15 | domain name | short names fail |
| 42 | NTP server | wrong time, login problems |
| 51 | lease time | – |
| 53 | message type | – |
| 54 | server identifier | – |
| 119 | search list | short names of other domains fail |
| 121 | additional static routes | special destinations unreachable |

The client asks by **option 55** for what it wants. The server only delivers what has been requested *and* configured. If a device does not ask for option 42, you can configure it as often as you like. Conversely, Windows does not use the NTP server from option 42 at all.
### Three levels
```
Global        DNS 10.1.0.5, 10.1.0.6      domain corp.example
  Scope 20    router 10.4.20.1            lease 1 day
    Reservation  printer                  lease 8 days
```

The more specific value wins. Define what applies everywhere **once** at the top. If a DNS server changes, that is one entry instead of 60. A typical error arises the other way round: in one scope, somebody once overrode the DNS setting as a test, and years later only this subnet still uses the old server.
### The pattern of a wrong option
- Affects *all* DHCP clients of a scope, but no static devices.
- Occurs *gradually* after a change, as the clients renew.
- Disappears just as gradually after correction.

This time pattern is the best clue. “It started this morning with a few people, and there are more every hour” practically always points to a DHCP option.
@example Growing by the hour
At 9:00 three employees report that they cannot open web pages. At 10:00 there are twelve, at 11:00 thirty. The DNS server, the line and the firewall are fine. At 8:40 someone had entered a new DNS server in the scope, with a typing error: 10.1.0.50 instead of 10.1.0.5. Every client that renews its lease receives the wrong one. After the correction, `ipconfig /renew` helps immediately, or waiting.
@check
? Clients reach addresses, but not names. Which option do you check?
+ 6
- 3
- 1
- 51
= The DNS servers.
? A fault affects a few DHCP clients at first and more every hour. What does this suggest?
+ A wrong option that spreads with renewals
- A defective cable
- A loop
- An overloaded line
= Clients receive the change one after another.
? You configure option 42, but a device does not use it. What do you check?
+ Whether the device requests option 42 in its list (option 55) and uses it
- Whether the lease is long enough
- The MAC address of the server
- The TTL
= The server only delivers what has been requested.

== provisioning-and-classes | Phones, network boot and classes | 12
@goals
- Provision devices with options 43, 66, 67 and 150
- Give different settings to different devices
- Explain the start of a PC from the network
@terms
- Option 66/67: boot server and file name
- Option 150: list of TFTP servers for phones
- Option 43: manufacturer-specific information
- Vendor class: option 60, what kind of device the client is
- PXE: start of a PC over the network
@theory
### An IP phone finds its way
A phone without any settings is plugged in:

1. LLDP-MED: “voice VLAN 20” → the phone tags its frames.
2. DHCP in VLAN 20: address, gateway, **option 150** or **66**: provisioning server 10.1.0.30.
3. The phone loads its configuration, named after its MAC address: `SEP001122334455.cnf.xml`.
4. It registers with the telephone system.

A thousand phones can be installed without touching a single one. Access points find their controller similarly through **option 43**. Its content is defined by each manufacturer itself; often it is a hexadecimal chain from the documentation.
### PXE: a PC without an operating system
The network card asks by DHCP with the vendor class `PXEClient`. The answer: server (66) and file (67). The PC loads this file by TFTP and starts an installation.

BIOS and UEFI devices need **different** files. A fixed option 67 only fits one of the two. Better: a relay to the deployment server, which looks at the architecture and answers accordingly, or a rule by class.
### Classes
With option 60, the client says *what* it is (“MSFT 5.0”, “Cisco AP”). A policy on the server uses this:

| If … | then |
|---|---|
| vendor class starts with “Cisco AP” | option 43 = controller |
| vendor class = PXEClient, UEFI | file bootx64.efi |
| MAC address begins with that of the phone maker | addresses .200–.229 |
| otherwise | normal options |

Caution: classes are **self-declared**. Any device can claim to be a phone. For orderly distribution that is fine, for *security* it is not. That is what 802.1X is for.
@example Half of the new laptops do not install
The deployment has worked for years. Of 40 new laptops, none starts from the network, while the old ones do. In the scope is `67 = pxelinux.0`, a file for BIOS. The new laptops only start with UEFI and cannot use it. With two policies by architecture, both generations install themselves.
@check
? How does a new IP phone learn from which server it should load its configuration?
+ By DHCP option 150 or 66
- By ARP
- By option 3
- By a sticker
= Depending on the manufacturer.
? Why does a fixed option 67 not suffice for all PCs?
+ BIOS and UEFI devices need different boot files
- The file is too large
- Each PC needs its own server
- Option 67 is only for phones
= The architecture is in the client’s request.
? Can a vendor class be used as access control?
+ No, the client states it itself and can lie
- Yes, it is signed
- Yes, but only for printers
- Only with short leases
= Use 802.1X for that.

== challenge | Challenge: phones and PCs from one server | 10
@text
A server distributes options for two scopes. Report from users: (1) Phones receive an address but stay on “Searching for server”. (2) PCs in VLAN 10 resolve names, but `files` fails while `files.corp.example` works. (3) New access points do not find their controller.

```
Global:    6 = 10.1.0.5, 10.1.0.6
Scope 10:  3 = 10.1.10.1
Scope 20:  3 = 10.1.20.1    66 = 10.1.0.3O          (voice)
Scope 30:  3 = 10.1.30.1    43 = (empty)            (access points)
```
@quiz
? What is the cause of (1)?
+ Option 66 contains a letter O instead of zero
- Option 3 is wrong
- The DNS servers are missing
- The lease is too short
= “10.1.0.3O” is interpreted as a name that does not exist.
? What is missing for (2)?
+ Option 15 or 119 with corp.example
- Option 42
- Option 3
- A second DNS server
= The PC does not know which domain to append.
? At which level do you enter the solution for (2)?
+ Globally, as the domain applies to all
- Separately on every PC
- In a reservation
- In scope 30
= Once at the top instead of repeatedly.
? What do the access points need?
+ Option 43 with the controller’s address in the manufacturer’s format
- Option 67 with a boot file
- Option 1
- Option 150
= Alternatively a DNS name that the manufacturer specifies.
? You correct the options. Why do some phones still not work?
+ They hold their old lease and only receive new options when renewing or restarting
- The server ignores corrections
- Phones never renew
- The cable is too long
= Restart them, for example by switching PoE off and on.

%% dhcp-relay | DHCP Relay | One server for many subnets.
== relay-and-giaddr | How the relay works | 12
@goals
- Follow giaddr and scope selection
- Name the addresses and ports on each section
- Explain why the return route matters
@terms
- Relay agent: function of a router that passes DHCP on by unicast
- giaddr: gateway address; tells the server which subnet is involved
- Helper address: Cisco’s name for the relay’s target
@theory
### From broadcast to unicast
::seq id=relay | Watch what the router changes. Then switch the relay off.

1. Client: Discover as a broadcast in VLAN 20.
2. Router: receives it on 10.0.20.1, writes this address into **giaddr**, sends it as **unicast** to 10.0.99.5.
3. Server: looks for the scope in which 10.0.20.1 lies, and offers 10.0.20.50. It sends the reply **to giaddr**, i.e. to 10.0.20.1.
4. Router: puts the reply into VLAN 20.

| Section | Source | Destination | Ports |
|---|---|---|---|
| Client → router | 0.0.0.0 | 255.255.255.255 | 68 → 67 |
| Router → server | 10.0.20.1 | 10.0.99.5 | 67 → 67 |
| Server → router | 10.0.99.5 | 10.0.20.1 | 67 → 67 |
| Router → client | 10.0.20.1 | broadcast or client | 67 → 68 |
### giaddr is everything
The server chooses the scope *solely* by giaddr. It has no interface in VLAN 20 and does not need one. If there is no scope matching giaddr, it remains silent.
### Three conditions
1. The relay is on **the router interface of the client’s VLAN**, not on that of the server.
2. The server has a **scope** for this subnet.
3. The server knows a **route back** to 10.0.20.1. The reply goes to the giaddr, not to the router’s nearest interface.

The third is often overlooked: the Discover arrives, the server logs an offer, and the client gets nothing. The offer goes to the wrong gateway.

After assignment, the client renews by *unicast* directly with the server, past the relay function. This too needs a working route and a permitting firewall (UDP 67/68).
@example Works for a day, then no longer
New VLAN 60: all devices receive an address, everyone is satisfied. The next day, addresses are lost here and there and return after seconds. The relay works, but a firewall rule between VLAN 60 and the server only permits traffic *from the router*. Renewals by unicast from the client itself are blocked. At T2, the broadcast via the relay saves the day in most cases. One additional rule brings silence.
@check
? By what does the DHCP server recognise which scope to use for a relayed request?
+ By the giaddr field
- By the client’s MAC address
- By the source port
- By the VLAN tag
= It contains the router’s address in the client’s subnet.
? Where is the relay configured?
+ On the router interface in the client’s VLAN
- On the DHCP server
- On the client
- On the router interface to the server
= There the broadcast arrives.
? The server logs “Offer 10.0.20.50” for each request, the client receives nothing. What do you check?
+ Whether the server has a route to 10.0.20.1
- Whether the pool is empty
- The client’s DNS settings
- The lease time
= The reply goes to the giaddr.
@practice Follow the relay | terminal net=relay dev=PC1
Enter `ipconfig /renew` and look at the steps.
? Which address does PC1 receive?
+ An address from 10.0.20.0/24
- An address from 10.0.99.0/24
- 169.254.x.x
- 0.0.0.0
= The server selects the scope by giaddr.
? Which address does the router write into the request?
+ 10.0.20.1
- 10.0.99.1
- 10.0.99.5
- 255.255.255.255
= Its interface in the client’s network.

== placement-and-option-82 | Placement, redundancy and option 82 | 11
@goals
- Place relays correctly on routers and layer 3 switches
- Set up two servers behind the relay
- Use information about switch and port
@terms
- Option 82: Relay Agent Information, appended by the switch or router
- Circuit ID: port and VLAN of the client
- Remote ID: identity of the switch
@theory
### Wherever the gateway is
The relay is part of the **gateway configuration**: on the router’s sub-interface or on the SVI.

```
interface vlan 20
 ip address 10.0.20.1 255.255.255.0
 ip helper-address 10.0.99.5
 ip helper-address 10.0.99.6
```

With two helpers, *both* servers receive every request, and the client takes the first offer. With VRRP, the relay must be configured on **both** routers. This is forgotten because everything works until the first failover.

On some Cisco devices, `ip helper-address` also forwards other broadcasts: TFTP, DNS, NetBIOS. Limit this with `no ip forward-protocol udp …`.
### Where exactly is the client?
With **option 82**, the switch adds a note: “came from switch ACC-3, port 14, VLAN 20.” The server can:

- log *where* each lease is located: valuable for incidents;
- assign addresses **by port** instead of by MAC address: the device on machine 7’s socket always receives the same address, even after replacement;
- limit the number of addresses per port.

Providers use this to identify a customer’s connection.
### A classic trap
A switch with DHCP snooping inserts option 82 but leaves giaddr at 0.0.0.0. The next router regards such a packet as suspicious and **discards it**. Symptom: after switching on snooping, nobody receives an address any more. Remedy: on the switch `no ip dhcp snooping information option`, or on the router `ip dhcp relay information trust-all`.
@example Same address for each machine
A production line has 80 machines, each with a controller at a fixed address. When a controller fails, someone replaces it at 3 a.m. With reservations by MAC address, the new MAC address would have to be entered first. With option 82, the address depends on the switch port: unplug the old one, plug in the new one, done. The night shift does not need an administrator.
@check
? On which device do you configure the relay for VLAN 20 if a layer 3 switch is its gateway?
+ On its interface vlan 20
- On every access switch
- On the DHCP server
- On the PCs
= The relay belongs to the gateway.
? After switching on DHCP snooping, no client behind a relay receives an address. Typical cause?
+ Option 82 with giaddr 0.0.0.0 is discarded by the router
- The lease is too short
- The switch has no IP address
- Snooping encrypts DHCP
= Switch off the insertion or trust it.
? What does option 82 make possible?
+ Address assignment by switch port
- Longer leases
- DHCP without a server
- Encryption
= Circuit ID and remote ID name the socket.

== challenge | Challenge: one server for all VLANs | 26
@lab central-dhcp

%% dhcp-high-availability | DHCP High Availability | Leases must not depend on one box.
== split-and-failover | Split scopes and failover | 12
@goals
- Calculate a split of the pool
- Compare hot standby with load sharing
- Explain why two servers must not share a pool uncoordinated
@terms
- Split scope: two servers with separate parts of the same subnet
- DHCP failover: two servers that synchronise their leases
- MCLT: Maximum Client Lead Time, short lease if the partner is unreachable
@theory
### The simplest wrong solution
Two servers, same pool 10.4.0.100–.199, no coordination. Server A assigns .100 to Anna, server B assigns .100 to Ben. Address conflict. So either **split** or **synchronise**.
### Split scope
```
Server A: 10.4.0.100 – .179   (80 %)
Server B: 10.4.0.180 – .199   (20 %, answers with a delay)
```

Simple, works with any product and without a connection between the servers. But: each part must be able to carry the load until the other server is repaired. Example: 90 clients, pool of 100. If A fails, B only has 20 addresses. New clients from the 21st get nothing.

For a real safety net you need **twice** the addresses: 2 × 90 for 90 clients. With private addresses, a /23 instead of a /24 is not a problem.

Reservations must be entered on *both* servers identically.
### Failover with synchronisation
Both know all leases.

| | Load sharing | Hot standby |
|---|---|---|
| Who answers? | both, divided by hash of the MAC address | the active one |
| Pool | divided internally, balanced | nearly everything with the active one |
| Suitable for | same site | headquarters as standby for branches |

If the connection between the two is lost, neither knows whether the other is dead or merely unreachable. That is why each only grants short leases in this state (**MCLT**, e.g. 1 hour) and only from its own part. Only when an administrator (or a timer) declares “partner is down” does the survivor take over everything. Whoever forgets this step wonders why addresses run out after two days although one server is running.
@example The second server that did not help
A company has an 80/20 split. The main server fails on Monday at 7:30, just when 200 employees arrive, and 40 addresses are available on B. Employees 1 to 40 work, the others see 169.254. The redundancy was in place, only it was calculated for a failure in the afternoon. After changing to synchronised failover, the next failure goes unnoticed.
@check
? Two servers assign the same range without coordination. What happens?
+ Address conflicts
- Twice the speed
- The servers find each other automatically
- Clients receive two addresses
= Neither knows the other’s leases.
?input 150 clients. How many addresses does each of the two servers need in a split scope so that it can serve all alone?
+ 150
= Thus 300 in total.
? The link between two failover partners breaks, both keep running. What prevents double assignment?
+ Each only assigns from its own part and with a short lease
- Both switch off
- The clients decide
- Nothing
= Until it is clear whether the partner is really down.

== backup-and-restore | Backup and restoring leases | 11
@goals
- Avoid duplicate addresses after recovery
- Decide what must be backed up
- Plan a server replacement
@terms
- Lease database: list of assigned addresses with expiry
- Conflict detection: the server pings an address before assigning it
@theory
### A server without memory
The server is reinstalled, scopes and options restored from documentation. The lease database is empty. In the server’s view, *all* addresses are free. It assigns .100 to the next new client, although this address has been in use on a running PC for three days.

What happens then?

- The new client checks by ARP, discovers the conflict, sends a *Decline*. Fine, but not every device checks.
- When the old PC renews, the server does not know it. Depending on the product, it accepts the address or answers with NAK.
### Precautions
1. **Back up the lease database**, at least daily, better hourly. A backup from the previous day is much better than none, as most leases have not changed.
2. **Conflict detection** on (server pings before assigning). Slows down by about one second; useful temporarily after recovery. PCs with firewalls often do not answer pings, so it is only a partial protection.
3. **Assign from a different part** first: if the old leases were in the lower half, set the pool to the upper half until the old leases have expired.
4. **Short leases** for a few days, then back.
### Planned replacement
- Export and import scopes, options, reservations **and leases** (tools of the products do this).
- Shortly before: stop the old server, export for the last time.
- New server with the **same IP address**? Then renewals by unicast work immediately. With a *different* address: adjust the relays; clients find it at T2 at the latest, by broadcast.
- Never run both at once.
@example The backup from three weeks ago
A server is restored from an image from three weeks ago. Within an hour, 14 conflicts occur: leases from back then have long since been given to others. The administrator switches on conflict detection, moves the pool to a previously unused part, and sets the lease to 2 hours. By the evening, everything has sorted itself out. The new hourly backup of the lease file takes 0.2 seconds and 90 KB.
@check
? Why are configuration and scopes alone not enough for recovery?
+ The server does not know which addresses are in use
- The options are missing
- The clients need a new MAC address
- The licence is invalid
= Without leases, it considers everything free.
? How do you avoid conflicts most effectively after losing the lease database?
+ First assign from a previously unused address range, with short leases
- Extend all leases to 30 days
- Switch the server off
- Give all clients static addresses
= The old leases can then expire undisturbed.
? The new server gets a different IP address. What must be adjusted?
+ The relay targets on the routers
- The MAC addresses of the clients
- The subnet masks
- The VLANs
= Otherwise requests go into the void.

== challenge | Challenge: failure during ongoing renewals | 10
@text
Two servers in *hot standby*: active A, standby B with 5 % of the pool (10 of 200 addresses). 180 clients, lease 8 hours, MCLT 1 hour. A fails at 10:00. B notices this immediately and is in the state “communication interrupted”. An automatic change to “partner down” is not configured.
@quiz
? A client with a lease from A reaches T1 at 10:30. Who answers?
+ Nobody at T1, B at T2 by broadcast (or relay) at the latest
- A
- B immediately at T1 :: The client asks A by unicast.
- Nobody at all
= At T1 the client only knows its own server.
? B renews this lease. For how long?
+ One hour (MCLT)
- 8 hours
- Unlimited
- One minute
= As long as it is not certain that A is down.
?input How many completely new clients can B serve in this state?
+ 10
= Only its own 5 %.
? At noon, 15 new devices arrive. What do you do?
+ Set B to “partner down” after making sure that A is really off
- Restart all clients
- Enlarge the subnet
- Switch A on again quickly, without checking :: That can lead to outdated leases.
= Then B is allowed to assign the entire pool.
? What prevents conflicts when A returns?
+ A first synchronises with B before answering
- All clients request new addresses
- A deletes the pool
- B is switched off
= Recovery state before normal operation.

%% dhcp-security | DHCP Security | A protocol that trusts the first answer.
== rogue-and-starvation | Rogue servers and starvation | 12
@goals
- Detect and locate a rogue server
- Explain starvation
- Judge the danger of a manipulated gateway
@terms
- Rogue DHCP server: unauthorised server in the network
- Starvation: exhausting the pool with invented MAC addresses
- Man in the middle: attacker through whom traffic passes
@theory
### First come, first served
A client accepts the first suitable offer. There is no password, no signature. Whoever answers more quickly determines gateway and DNS server.

**The harmless and most common case**: someone brings a home router to have “more sockets” and plugs the cable into a *LAN* port. Its DHCP server now distributes 192.168.1.x with itself as the gateway. Some employees have network access, others do not, and it changes with each restart.

**The malicious case**: the attacker offers the right subnet, but themselves as the gateway or DNS server. All traffic passes through their computer and is forwarded. The user notices nothing.
### Recognising it
- `ipconfig /all`: is the **DHCP server** the right one? Are gateway and DNS server right?
- *Pattern*: random distribution of affected people within one VLAN.
- Capture: **two offers** for one Discover, with different server identifiers.
### Locating it
1. On an affected PC: `arp -a` → MAC address of the wrong gateway.
2. On the switch: `show mac address-table address …` → port.
3. If the port is an uplink: continue on the next switch.
4. Switch off the port, then go there. In this order.
### Starvation
The attacker sends thousands of Discovers with invented MAC addresses until the pool is empty. The real server falls silent, and the attacker’s own takes over. Defence: **port security** (few MAC addresses per port), limited DHCP rate, and a check that the MAC address in the Ethernet header equals that in the DHCP message.
@example Seven out of forty
In an open-plan office, seven of forty people have no access to the file server but do have Internet. `ipconfig /all` shows 192.168.8.x, gateway 192.168.8.1. The MAC address belongs to a manufacturer of mobile routers. The table on the switch leads to port 22, a meeting room. There stands a presenter’s LTE router, connected by network cable “for the presentation”. Port off, seven restarts, finished in ten minutes.
@check
? Only some of the PCs in a VLAN have a foreign address range. What do you suspect?
+ A second DHCP server
- A defective switch
- An exhausted pool :: Then they would have 169.254.
- Wrong DNS
= The quicker offer wins, and that varies.
?order Locate the rogue server.
+ Read the wrong gateway with ipconfig on an affected PC
+ Look up its MAC address with arp -a
+ Find the port in the switch’s MAC table
+ Switch off the port
+ Go there and clarify
= From the address to the socket.
? What does a starvation attack aim at?
+ Exhausting the pool so that the attacker’s own server can take over
- Destroying the switch
- Deleting all leases
- Reading passwords in DHCP
= It is often the preparation for a rogue server.

== snooping | DHCP snooping in depth | 12
@goals
- Configure trusted ports and rate limits
- Use the binding table for further protection
- Avoid the typical configuration errors
@terms
- DHCP snooping: the switch reads DHCP messages and filters them
- Trusted port: server messages are permitted
- Binding table: MAC, IP, VLAN, port and lease of every client
- Dynamic ARP Inspection: checks ARP messages against the binding table
- IP source guard: only permits the assigned source address
@theory
### The switch listens in
```
ip dhcp snooping
ip dhcp snooping vlan 10,20
interface g0/1                      uplink to the server
 ip dhcp snooping trust
interface range fa0/1-24            user ports
 ip dhcp snooping limit rate 10
```

| Message | On an untrusted port |
|---|---|
| Discover, Request | permitted (limited rate) |
| **Offer, Ack, Nak** | **discarded** |
| Release / Decline for someone else’s address | discarded |

A user port can thus *ask*, but not *answer*. The home router is still plugged in, but its offers no longer get through.
### Trust: only towards the server
Trusted are the port of the DHCP server and **every uplink that leads towards it**. The most common mistake: forgetting an uplink. Then all clients behind it are without addresses. The second most common: making user ports trusted “because of a problem”. That undoes the protection.

If a relay is in use, the replies come from the gateway: so the port to the *router* is trusted.
### The binding table as a foundation
```
MAC               IP          Lease   VLAN  Port
02:00:5E:00:01:01 10.4.10.55  86210   10    fa0/3
```

The switch now knows which address belongs at which port. Two more protections build on it:

- **Dynamic ARP Inspection**: an ARP reply “10.4.10.1 is at …” from port fa0/3 is discarded, since the table says otherwise. This stops ARP spoofing.
- **IP source guard**: packets from fa0/3 with a source other than 10.4.10.55 are discarded.

Devices with a **static** address are not in the table. For them you need manual entries, otherwise printers and servers fail as soon as ARP inspection is switched on. The table should also be stored in flash or on a server; otherwise it is empty after a restart.

Sequence: first snooping, let it run for at least one lease time, then ARP inspection VLAN by VLAN.
@example Monday, 8:00, everything dead
Over the weekend an administrator switches on snooping *and* ARP inspection. On Monday nobody works: the binding table is empty, as the PCs still had valid leases and had not asked for anything. For the switch, every ARP message is forged. ARP inspection is switched off again, activated a week later with a full table, and with entries for 14 static devices. Nobody notices.
@check
? Which ports must be trusted with DHCP snooping?
+ Those that lead to the DHCP server, including uplinks in its direction
- All user ports
- None
- Only ports in VLAN 1
= Server replies must be able to arrive there.
? What does the switch do with an Offer on an untrusted port?
+ It discards it
- It forwards it with a warning
- It switches off the VLAN
- It answers itself
= A client port has no business answering.
? Why does ARP inspection fail immediately after switching on snooping?
+ The binding table does not yet contain the clients
- ARP is encrypted
- The switch is too slow
- Snooping deletes ARP
= It only fills up when leases are obtained or renewed.
? A printer with a static address stops working after activating ARP inspection. What is missing?
+ A manual entry for it
- A longer lease
- A trusted user port for everyone
- A new cable
= It never obtained a lease.

== challenge | Challenge: the home router in the office | 24
@lab rogue-server

%% dhcpv6 | DHCPv6 | Same goal, different protocol.
== duid-and-sarr | DUID, IAID and SARR | 12
@goals
- Identify clients without MAC addresses
- Compare the message sequence with DORA
- Explain why the gateway is missing
@terms
- DUID: DHCP Unique Identifier, identifies a device
- IAID: identifies an interface or address request of the device
- SARR: Solicit, Advertise, Request, Reply
- Router advertisement: message in which the router announces itself and the prefix
@theory
### Not simply “DHCP with longer addresses”
| | DHCPv4 | DHCPv6 |
|---|---|---|
| Messages | Discover, Offer, Request, Ack | **S**olicit, **A**dvertise, **R**equest, **R**eply |
| Ports | 67 / 68 | server 547, client 546 |
| Destination | 255.255.255.255 | ff02::1:2 (multicast) |
| Client’s source | 0.0.0.0 | its link-local address |
| Identification | MAC address | **DUID** + IAID |
| Default gateway | option 3 | **not included** |
### No gateway!
This is the most surprising difference. DHCPv6 has **no** option for the default gateway. The gateway comes only from the **router advertisement**. If it is missing, a client may have a perfect DHCPv6 address and still get nowhere.

The advertisement also controls whether DHCPv6 is used at all:

| Flags | Meaning |
|---|---|
| A = 1, M = 0, O = 0 | SLAAC only |
| A = 1, O = 1 | SLAAC + options (DNS) from DHCPv6: *stateless* |
| M = 1 | addresses from DHCPv6: *stateful* |

Android does not support stateful DHCPv6. A network that relies on it alone excludes these devices.
### Who are you?
The **DUID** belongs to the *device*, not to the network card. It is generated once and remains, even if the card is replaced. The **IAID** distinguishes several interfaces.

Practical consequences:
- Reservations by MAC address do not work directly. You must read out the DUID (`ipconfig /all`).
- **Cloned** machines may have the same DUID and thus receive the same address. Delete the DUID before creating the image.
- A PC in dual-boot mode has two DUIDs.
### Shortcut
With the option *rapid commit*, two messages suffice: Solicit, Reply.
@example Thirty identical PCs
In a computer room, 30 cloned PCs all want the same IPv6 address. IPv4 works perfectly. All have the same DUID, as the image was created after the first start. For the DHCPv6 server, it is *one* device that keeps asking. After deleting the value from the registry in the image and restarting, each generates its own.
@check
? From where does a client learn its default gateway with IPv6?
+ From the router advertisement
- From DHCPv6 option 3
- From DNS
- From ARP
= DHCPv6 has no option for this.
? By what does a DHCPv6 server identify a client?
+ By DUID and IAID
- By the MAC address only
- By the host name
- By the port number
= The DUID belongs to the device.
? Cloned PCs receive the same IPv6 address. Cause?
+ Identical DUIDs in the image
- Too small a prefix
- A missing relay
- The hop limit
= The server regards them as one device.
? What does the M flag = 1 say?
+ Addresses are obtained by DHCPv6
- The router is the main router
- Multicast is switched off
- SLAAC is mandatory
= “Managed”.

== prefix-delegation | Prefix delegation in practice | 11
@goals
- Provide a branch router with a prefix
- Divide a delegated prefix into subnets
- Plan for a change of prefix
@terms
- Prefix delegation (PD): assignment of an entire prefix instead of a single address
- Delegating router: assigns the prefix; requesting router: receives it
- IA_PD: the part of the message in which a prefix is requested
@theory
### A network instead of an address
With IPv4, the home router receives *one* public address and hides everything behind NAT. With IPv6 it receives an entire **prefix**, for example 2001:db8:4a00::/56, and distributes real addresses.

1. Router (requesting) → provider: Solicit with IA_PD: “I need a prefix, please /56.”
2. Provider → router: “2001:db8:4a00::/56 for 24 hours.”
3. The router forms /64 networks from it: `:00` LAN, `:01` guests, `:02` IOT …
4. It announces each /64 in the respective VLAN by router advertisement.
5. The provider enters a **route** for the /56 to this router.

A /56 contains 2⁸ = 256 networks, a /60 only 16, a /64 exactly one. With a /64 you cannot form a guest network; ask for more.
### Configuration (Cisco)
```
interface g0/1
 ipv6 address dhcp
 ipv6 dhcp client pd PROVIDER
interface vlan 10
 ipv6 address PROVIDER ::10:0:0:0:1/64
```

The second interface address is made up of the *received* prefix and the subnet part `10`. If the prefix changes, all addresses change with it.
### When the prefix changes
Private customers often get a new prefix when reconnecting. Consequences:

- Old addresses must be marked as invalid (lifetime 0 in the advertisement). Poor routers do not do this after a restart, and clients use dead addresses for hours.
- Internal devices should also have **ULA** addresses (fd…) so that printers remain reachable.
- DNS entries and firewall rules must not be tied to the prefix; use rules by interface ID or dynamic updates.

Business customers should insist on a **fixed** prefix.
@example Internet broken after a power cut
After a power cut, half the devices in a household load pages slowly or not at all, others are fine. The router received a new prefix after the restart, but did not withdraw the old one. The PCs have two addresses and often choose the old one, to which no reply comes. Reconnecting the Wi-Fi solves it. The permanent solution was a firmware that remembers and withdraws the previous prefix.
@check
?input How many /64 networks does a delegated /56 contain?
+ 256
= 2⁸.
? What must the provider set up in addition to delegating the prefix?
+ A route for the prefix to the customer’s router
- A NAT rule
- A VLAN per /64
- A DNS zone
= Otherwise replies do not find their way.
? A customer only receives a /64 but wants a separate guest network. What do you advise?
+ Request a larger prefix from the provider
- Divide the /64 into two /65 :: SLAAC needs /64.
- Use the same /64 in both VLANs
- Switch IPv6 off
= One /64 per VLAN is the rule.
? Why are ULA addresses useful in a home network with a changing prefix?
+ Internal devices remain reachable under a stable address
- They are faster
- They replace the provider
- They are translated by the provider
= They do not depend on the provider.

== challenge | Challenge: dual stack for one VLAN | 10
@text
VLAN 30 (10.6.30.0/24, 2001:db8:6:30::/64) is to be supplied with dual stack. There are Windows PCs, Android phones and printers. Company policy: every address must be traceable to a device; DNS servers must be distributed for both protocols.

Current router advertisement: prefix 2001:db8:6:30::/64, A = 0, M = 1, O = 1. DHCPv6 server reachable by relay.
@quiz
? Which devices have no global IPv6 address with this setting?
+ Android phones
- Windows PCs
- All
- None
= Android does not support stateful DHCPv6, and with A = 0 there is no SLAAC.
? What do you change?
+ Set A = 1 so that SLAAC is possible as well
- Set M = 0 and O = 0
- Extend the prefix to /80
- Switch off the advertisement :: Then the gateway would be missing.
= DHCPv6 remains available for the others.
? How do Android devices learn the DNS servers?
+ By the RDNSS option in the router advertisement
- By DHCPv6 option 3
- By ARP
- Not at all
= Distribute it additionally in the advertisement.
? With SLAAC, how can an address be traced to a device?
+ Collect the neighbour tables of the router regularly
- Not at all, IPv6 is anonymous
- By the DUID in every packet
- By the VLAN number
= Address, MAC address and time are recorded.
? To which address does a DHCPv6 relay in VLAN 30 react?
+ ff02::1:2
- 255.255.255.255
- ff02::1
- ff02::fb
= All DHCP servers and relays on the link.

%% dhcp-dns-integration | DHCP and DNS Together | Names that follow addresses.
== dynamic-updates | Dynamic updates | 11
@goals
- Explain who writes which record
- Compare update by client and by server
- Prevent takeover of names
@terms
- Dynamic DNS update: automatic writing of records
- Secure update: only authenticated parties may write
- Dynamic updates by proxy: the DHCP server writes on behalf of the client
@theory
### Two records per device
When PC-17 receives the address 10.1.0.55, the following should arise:

- **A**: pc-17.corp.example → 10.1.0.55
- **PTR**: 55.0.1.10.in-addr.arpa → pc-17.corp.example

Who writes them?

| Variant | A | PTR | Advantage |
|---|---|---|---|
| Client writes both | client | client | simple, not all devices can do it |
| Windows default | client | DHCP server | works in domains |
| Server writes both | DHCP server | DHCP server | also for printers, phones, Linux |

The client informs the server by **option 81** of its name and its wish as to who should write.
### Who may write?
If everyone is allowed to write, a visitor names their laptop `fileserver`. The DHCP server dutifully registers `fileserver → 10.1.0.77`, and everyone connects to the visitor.

With **secure updates** (Active Directory), the creator becomes the *owner* of the record. Only they may change it. This leads to a new problem: if the *DHCP server* creates the record, it belongs to it. If a second DHCP server takes over, it may not change it. Solution: both servers use the same **service account** for updates.

On other systems, a TSIG key for the DHCP server ensures that only it may write, and the DHCP server refuses protected names.
### DHCID
So that two devices do not fight over a name, some servers store a fingerprint of the client in an additional record (**DHCID**). If a different device with the same name arrives, the existing entry is kept.
@example The laptop called “proxy”
A student gives their laptop the name `wpad`. All browsers with automatic proxy detection look for exactly this name. The DHCP server registers it, and suddenly dozens of PCs ask the laptop for their proxy settings. Since then, a list of protected names has existed, and guests are given no DNS entries at all. Windows DNS servers have blocked `wpad` by default for years, precisely for this reason.
@check
? Which record maps the address to the name?
+ PTR
- A
- CNAME
- MX
= In the reverse lookup zone.
? Two DHCP servers write secure updates. After failover, records are not updated. Why?
+ The records belong to the first server’s account
- The DNS server is full
- PTR records cannot be changed
- The lease is too short
= Use a common service account.
? What is the danger of unprotected dynamic updates?
+ A device can take over the name of a server
- The zone becomes too large
- The TTL is too short
- Addresses run out
= Other devices then connect to the wrong one.

== stale-and-scavenging | Stale records and scavenging | 11
@goals
- Explain how stale records arise
- Match cleaning intervals to the lease time
- Clean up safely
@terms
- Stale record: record whose device has disappeared or has a different address
- Scavenging: automatic deletion of old records
- No-refresh and refresh interval: periods that determine when a record counts as old
@theory
### Names that point to yesterday
A laptop is closed and taken away. Its lease expires, the address goes to another device. But the record `laptop-9 → 10.1.0.80` stays, if nobody removes it. After a month, five names point to 10.1.0.80. Whoever uses remote maintenance to “laptop-9” lands on somebody else’s computer.
### Two ways of cleaning
1. The **DHCP server deletes** the records when the lease expires. Clean, but only for what it created itself.
2. **Scavenging** on the DNS server: every dynamic record has a timestamp. If it is not refreshed for long enough, it is deleted.

```
Timestamp ──── no-refresh ──── refresh ──── then: may be deleted
              (e.g. 4 days)   (e.g. 4 days)
```

Both intervals together should be somewhat longer than the **lease time**. With a lease of 8 days: 4 + 4 or more. If they are shorter, records of living devices are deleted. If they are much longer, the zone is full of corpses. Common default: 7 + 7 days, which is far too long with an 8-hour lease.
### Switching on safely
Scavenging must be enabled in *three* places on Windows: zone, server, record timestamp. Static records have no timestamp and are never deleted. Beware: if someone uses the command to “age all records”, static ones receive a timestamp as well, and after two weeks the mail server has vanished from DNS.

Proceed like this: enable it on the zone, wait for one full period, look at the list of candidates, only then enable it on the server.
@example Remote maintenance on the wrong computer
The help desk connects to `PC-ANNA` and shuts it down after consultation. At the other end of the building, Ben’s computer goes off in the middle of a contract. Anna’s PC had received a new address, but the A record had belonged to a deleted account since a migration and could no longer be updated. A search found 312 records like this. Since the clean-up, the help desk always compares the host name before acting.
@check
? The lease is 8 hours, scavenging deletes after 14 days. Effect?
+ Many stale records, several names per address
- Records of living devices are deleted
- No effect
- Leases become longer
= Addresses change much faster than names disappear.
? Why are static records normally not affected by scavenging?
+ They have no timestamp
- They are encrypted
- They have a longer TTL
- They are in another zone
= Do not let them age by mistake.
? What should the sum of the two intervals be?
+ At least the lease time
- Exactly one hour
- Shorter than T1
- One year
= Otherwise records of active devices would be deleted.

== challenge | Challenge: names pointing to yesterday | 10
@text
```
> nslookup pc-31          → 10.2.0.88
> nslookup pc-47          → 10.2.0.88
> nslookup 10.2.0.88      → pc-12.corp.example

DHCP lease list:  10.2.0.88  pc-47   obtained today 08:12
                  10.2.0.91  pc-31   obtained today 08:20
                  pc-12: no lease since 3 May
DNS:  A pc-31 owner: DHCP-OLD$   A pc-47 owner: DHCP-NEW$   PTR .88 owner: DHCP-OLD$
Lease 8 h, scavenging: off.   DHCP-OLD was replaced by DHCP-NEW on 2 June.
```
@quiz
? Which record is right?
+ A pc-47 → 10.2.0.88
- A pc-31 → 10.2.0.88
- PTR .88 → pc-12
- None
= The lease list is the truth.
? Why was pc-31 not updated?
+ The record belongs to the old server’s account
- pc-31 has no lease
- The TTL is too long
- pc-31 is switched off
= DHCP-NEW may not change it.
?order Put the steps in order.
+ Set up a service account for updates in the DHCP server
+ Delete the records owned by DHCP-OLD
+ Have the clients renew their leases
+ Switch on scavenging with intervals matching the lease
+ Check samples of forward and reverse lookup
= Cause first, then clean up, then prevent.
? Which intervals fit a lease of 8 hours?
+ About 1 day each
- 7 days each
- 10 minutes each
- 90 days each
= Longer than the lease (for weekends and short absences), but not weeks.
? What does the help desk do until the clean-up is finished?
+ Check the host name on the target computer before each action
- Only use names
- Only use the reverse lookup
- Nothing
= Names cannot be trusted at the moment.

%% dhcp-troubleshooting | DHCP Troubleshooting | From symptom to message.
== missing-message | Which message is missing? | 12
@goals
- Locate the fault within the DORA sequence
- Choose the right place for a capture
- Recognise partial failures
@terms
- DORA analysis: finding the last successful message
- Three-point capture: at the client, at the relay and at the server
@theory
### Where does it break off?
| Last message | Suspicion |
|---|---|
| No Discover visible at the client | service stopped, card off, static address set |
| Discover, but nothing arrives at the server | VLAN, trunk, relay, firewall |
| Arrives, server silent | no scope for giaddr, pool full, service bound to the wrong interface, MAC filter |
| Server sends Offer, client receives nothing | return route, snooping (untrusted uplink) |
| Offer received, no Request | client chose another server |
| Request, then **Nak** | wrong subnet, second server |
| Ack, then **Decline** | address in use |
| Ack, everything there, and yet “no Internet” | **options** wrong |

Work **from the middle**: does the Discover arrive at the server? That halves the problem.
### Quick test without a capture
1. Set a suitable *static* address on the client. Does it reach the gateway? Then cable, VLAN and gateway are in order, and only DHCP is affected.
2. Does another PC on the same port receive an address? Then it is the client.
3. Does the same PC receive an address on another port or VLAN? Then it is the port or VLAN.
4. Look at the server: log, pool utilisation, service state.
### Typical traps
- **Spanning Tree**: the port is blocked for 30 seconds, the PC gives up asking after 10. Remedy: edge port. Recognisable because `ipconfig /renew` works a minute later.
- **802.1X** not yet completed: the port only opens after login.
- **Two answers**: an old server that was “just quickly” switched on again.
@example Works on the second attempt
Every morning, about ten PCs have 169.254. A restart helps. The network card initialises, the port goes up, Spanning Tree listens and learns for 30 seconds. The PC sends four Discovers in this time, none of which gets through. During a restart with Windows, the port remains up, and it works. After setting the access ports to *edge*, the morning is quiet.
@check
? The Discover arrives at the server, the server is silent. What do you check?
+ Scope for the giaddr and free addresses
- The client’s cable
- The client’s DNS server
- The return route :: That only matters if it replies.
= It has nothing to offer, or does not feel responsible.
? With a static address, the PC reaches everything. What have you proved?
+ Cable, VLAN and gateway are fine, the fault is in DHCP
- The DHCP server is defective
- The PC is defective
- DNS is wrong
= The search is narrowed to DHCP’s path.
? PCs get no address when switched on, but do one minute later with /renew. Typical cause?
+ The switch port is not an edge port, STP delays it
- The pool is empty
- The lease is too long
- A rogue server
= 30 seconds blocked after link up.

== partial-and-intermittent | Partial and intermittent failures | 11
@goals
- Correlate pool, lease and time
- Recognise wrong options from the pattern
- Prove an intermittent fault
@terms
- Correlation: common occurrence of two events
- Pattern of those affected: who, where, since when
@theory
### Ask three questions
**Who?** All in a VLAN → scope, relay, server. Some → rogue server, full pool, wrong option in the course of renewals. One → client or port.

**Where?** One VLAN → its scope or relay. All VLANs → server or its connection. One switch → uplink, snooping.

**Since when?** Suddenly for everyone → server or network. Gradually → options. Regularly at the same time → pool and lease. After restarts only → STP.
### Read the clock
| Time pattern | Cause |
|---|---|
| Mornings, new devices only | pool full |
| Increasing over half a lease time | changed option |
| Exactly one lease time after a change | clients could not renew (firewall), and the lease ran out |
| Every few minutes at one client | duplicate server, conflict, Wi-Fi roaming |

“Exactly 8 hours after the firewall change” is not a coincidence if the lease is 8 hours.
### Proving it
Intermittent faults are not found by looking at the right moment, but by **recording**: let the server log, monitor the utilisation, let a capture run on the server filtered by UDP 67/68, with a ring buffer. Then compare the time of the report with the record. A second of evidence is better than an hour of guessing.

Finally, prove the *absence* of the fault: not “it works now”, but “no Discover without an Offer for 48 hours”.
@example Every day at 14:05
At 14:05, a department loses its connection for a minute, daily. The lease is 12 hours, and most PCs start at 8:00: T1 at 14:00. The new firewall blocks unicast renewals, and the clients would only be rescued at T2 at 18:30. But why 14:05? The device software of this department restarts the network card if a renewal fails. One permit rule for UDP 67/68, and the daily minute has disappeared.
@check
? Lease 8 hours. Exactly 8 hours after a firewall change, clients lose their addresses. What happened?
+ Renewals by unicast and broadcast did not get through, and the leases expired
- The firewall deletes addresses
- The DHCP server was restarted
- The pool was enlarged
= The change took effect immediately but was only visible at the end of the lease.
? Only devices behind one switch have no addresses, in all VLANs. What do you check?
+ The uplink of this switch: trunk, snooping trust
- The scopes of the server
- The lease time
- The DNS zone
= All VLANs, one switch: the common element is its uplink.
? How do you prove that an intermittent fault has been remedied?
+ Record over a sufficient period and show that the error does not occur any more
- A single successful ping
- A restart
- The user says nothing
= Define beforehand what counts as proof.

== challenge | Challenge: five tickets | 13
@text
**Ticket 1**: VLAN 70 is new. No device gets an address. Capture on the server: Discovers with giaddr 10.9.70.1 arrive. No reply. Scopes: 10.9.10.0/24 to 10.9.60.0/24.

**Ticket 2**: One PC: Discover, Offer, Request, Ack, Decline, and then from the beginning, each time with a different address.

**Ticket 3**: Since 9:00, a growing number of PCs cannot open websites by name. nslookup shows server 10.9.0.35, “timed out”. The DNS server is 10.9.0.53.

**Ticket 4**: Users behind switch ACC-7 have had 169.254 since yesterday evening. Work yesterday: “DHCP snooping activated on ACC-7”.

**Ticket 5**: Two laptops in the lobby have 192.168.0.x, others 10.9.20.x.
@quiz
?match Assign the cause.
+ Ticket 1 -> Scope missing on the server
+ Ticket 2 -> Something answers every ARP check
+ Ticket 3 -> Transposed digits in option 6
+ Ticket 4 -> Uplink not trusted
+ Ticket 5 -> Second DHCP server in the VLAN
= Each trace points to exactly one place.
? What is a typical cause for ticket 2, if *every* address is considered occupied?
+ A device with proxy ARP answers for all addresses
- The pool is empty
- The client has a wrong MAC address
- Snooping
= A misconfigured router or security tool answers each ARP request.
? What do you do first for ticket 3?
+ Correct option 6 and have affected PCs renew their lease
- Restart the DNS server
- Replace the PCs
- Extend the lease
= The server is fine; the clients have the wrong address of it.
? Which command narrows down ticket 5 most quickly?
+ ipconfig /all and arp -a on one of the two laptops
- ping 8.8.8.8
- show vlan brief on all switches
- tracert
= It provides the address and MAC address of the foreign server.
? For ticket 4, why were not all users affected immediately in the evening?
+ Running PCs still had valid leases
- Snooping only starts in the morning
- The switch was off
- They have static addresses
= The fault shows itself when renewing or restarting.

%% exam | DHCP: final assessment
? Which field does the relay fill in?
+ giaddr
- yiaddr
- ciaddr
- chaddr
= The server uses it to select the scope.
? What does a Decline mean?
+ The client found the address already in use
- The server refuses the address
- The client returns its lease
- The pool is empty
= Typical of static addresses in the pool.
?input Lease of 12 hours. After how many hours does the client first try to renew it?
+ 6
= T1 = 50 %.
? What happens at T2?
+ The client asks all servers by broadcast
- The lease ends
- The client requests a new subnet
- The server deletes the lease
= 87.5 % of the time.
? 100 devices at the same time, 50 new per hour, lease 3 hours. Addresses needed?
+ About 250
- About 100
- About 150
- About 1,000
= 100 + 150.
? Clients have IP connectivity but cannot resolve names. Which option?
+ 6
- 3
- 15
- 150
= DNS server.
? What tells an IP phone where to load its configuration?
+ Option 66 or 150
- Option 1
- Option 51
- Option 82
= Depending on the manufacturer.
? On which interface is the relay configured?
+ On the gateway interface of the client VLAN
- On the server
- On the uplink to the Internet
- On the access port
= There the broadcast arrives.
? The server sends offers to relayed clients, but nobody receives them. Cause?
+ No route from the server to the giaddr
- The clients have the wrong DNS
- The pool is full
- The lease is too short
= The reply goes to the relay’s address in the client subnet.
? Two servers with identical pools without coordination lead to …
+ address conflicts
- higher speed
- longer leases
- better redundancy
= Split or synchronise.
? Which messages does DHCP snooping block on untrusted ports?
+ Offer and Ack
- Discover
- Request
- All DHCP messages
= Users may ask, but not answer.
? What is built on the snooping binding table?
+ Dynamic ARP Inspection
- Spanning Tree
- OSPF
- NTP
= It compares ARP messages with known assignments.
? What does DHCPv6 not provide?
+ The default gateway
- DNS servers
- Addresses
- Prefixes
= It comes from the router advertisement.
? Names in DNS point to old addresses. Which function cleans up automatically?
+ Scavenging
- Snooping
- Relay
- Rapid commit
= Matched to the lease time.
? In a VLAN, some clients have a foreign address range. First suspicion?
+ A rogue DHCP server
- An exhausted pool
- A missing relay
- STP
= The first offer wins.

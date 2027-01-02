%% fragments | Wireshark: read an IPv4 header in the wild | 30 | wireshark | fragments
A ping that is too large, a phone call and a packet that dies on the way. Everything is in the IPv4 header.
@steps
1. Open the file. Packets 1 to 3 belong together. Compare *Identification*, *Flags* and *Fragment Offset* in the three headers.
2. If Wireshark shows only the last one as ICMP: it puts the pieces together there. Open *IPv4 Fragments* in packet 3.
3. Compare *Time to Live* in packets 3 and 6. Typical starting values are 64, 128 and 255.
4. Select packet 7 and open *Differentiated Services Field*. The phone has marked its packets.
5. Add this field as a column: right-click it and choose **Apply as Column**.
6. Look at packets 13 and 14. Which value did packet 13 start with, and who reported the end?
@plain The header is the label of the packet: from, to, how long it may live, how urgent it is, and whether it is a piece of something. || A wardrobe in three parcels: “1 of 3”, “2 of 3”, “3 of 3”, all with the same order number. If one is missing, you cannot build it.
@quiz
?input Into how many fragments was the large ping split?
+ 3
= 1480 + 1480 + 48 bytes of content.
?input What is the offset of the second fragment in bytes?
+ 1480
= Wireshark shows it already multiplied by eight.
?input The reply arrives with TTL 52. It probably started with 64. How many routers has it passed?
+ 12
= Every router subtracts one.
?input Which DSCP value do the voice packets carry? Give the number.
+ 46
+ EF
+ EF (46)
= 46 is called Expedited Forwarding and is common for voice.

%% two-claims | Wireshark: two devices claim one address | 25 | wireshark | two-claims
A laptop takes an address politely. Five minutes later a printer is switched on that does not ask.
@steps
1. Open the file. Packets 1 to 3 are called *ARP Probe*. Compare *Sender IP address* and *Target IP address*.
2. Look at the time between the three questions and at packets 4 and 5, the announcements.
3. Packets 6 to 9: a neighbour asks and gets one answer. Note MAC address and TTL.
4. Packet 10, five minutes later: Wireshark reports *duplicate use detected*. Who is the sender?
5. Packet 11: the laptop defends its address once.
6. Packets 12 to 16: the neighbour asks again. Count the answers, and find out who replies to the ping.
@plain Asking first only helps if everybody does it. Whoever does not ask takes an address that has already been given away. || You put your coat on a chair in the cinema and fetch popcorn. Most people ask, “Is this seat taken?” One simply sits down.
@quiz
?input How many probes does the laptop send before it uses the address?
+ 3
= All three with the sender address 0.0.0.0.
?input Which MAC address does the printer have?
+ 02:00:5e:00:00:22
+ 02-00-5e-00-00-22
= The sender of packet 10.
?input Which TTL does the last ping reply carry?
+ 64
= In packet 9 it was 128. Another system is answering under the same address.
? Why does the neighbour talk to the printer from packet 15 on, and not to the laptop?
- The printer has the higher MAC address :: The value of the address decides nothing.
- The laptop was switched off in the meantime :: It answers in packet 13.
+ Its answer came last and overwrote the other
- The neighbour prefers a device with TTL 64 :: The TTL plays no part in ARP.
= 1.7 ms decide. At the next question it can be the other way round.

%% configure-and-roll-back | Command line: a second address, and back again | 25 | terminal
You add a second address to your own computer, use it and remove it without a trace. The existing one stays untouched, so your connection does not break.
@steps
1. Save the present state. Windows, in an administrator window: `ipconfig /all > before.txt`. Linux: `ip addr > before.txt`. Do not do this on a company computer without permission.
2. Windows with DHCP refuses a second static address or switches DHCP off. Use the loopback adapter, which is always there: `New-NetIPAddress -InterfaceAlias "Loopback Pseudo-Interface 1" -IPAddress 10.83.10.20 -PrefixLength 24 -PolicyStore ActiveStore`.
3. Linux: `sudo ip addr add 10.83.10.20/24 dev lo`.
4. Look at the result: `Get-NetIPAddress -IPAddress 10.83.10.20` or `ip addr show lo`. Ping the address.
5. Look at the routes: which line was added by itself?
6. Remove it: `Remove-NetIPAddress -IPAddress 10.83.10.20 -Confirm:$false` or `sudo ip addr del 10.83.10.20/24 dev lo`.
7. Compare with `before.txt`. Nothing may have remained.
@plain Whoever can undo a change may also dare to make it. || A climber tests the rope close to the ground before going up.
@proof The output of steps 4 to 6, with the commands.
* The second address is there ~~ (inet 10\.83\.10\.20/24|IPAddress : 10\.83\.10\.20)
* It answers a ping ~~ 10\.83\.10\.20.*ttl=\d+
* You have removed it again ~~ (ip addr del|Remove-NetIPAddress).*10\.83\.10\.20
@quiz
? Why does the ping to 10.83.10.20 succeed although no cable leads there?
- The gateway answers in place of the address :: The packet never reaches the gateway.
+ It is an address of your own computer
- Ping does not check whether the address exists :: Without an answer there is no success.
- The address has already been entered in the DNS :: Ping to an address needs no name.
= Packets to an address of your own never leave the computer.
? What would happen to the address if you restarted instead of removing it?
- It would stay and become the main address :: It was set only for the moment.
- It would be taken over by the DHCP server :: The server knows nothing of it.
- It would stay, but without its prefix :: Address and prefix belong together.
+ It would be gone, in Windows and Linux
= ActiveStore and `ip addr add` both last only until the next start.
? You run `ip addr add` with /32 instead of /24. Which line is missing in the routing table?
+ The network 10.83.10.0/24
- The default route :: It belongs to another card and stays.
- The route to 127.0.0.0/8 :: It exists independently of this.
- None, the prefix has no effect here :: The prefix decides who is a neighbour.
= With /32 the computer knows itself, but no neighbours.

%% packet-tracer-renumber | Packet Tracer: renumber without an interruption | 30 | packettracer
Old and new addresses work side by side until the last device has moved.
@steps
1. Build it: router 2911, switch 2960, three PCs and a server. Router g0/0: `192.168.1.1 255.255.255.0`. PC0 and PC1: `.11` and `.12`, server `.10`, gateway `.1`.
2. Ping the server from PC0. Everything works with the old addresses.
3. On the router add the new network beside the old one: `interface g0/0`, `ip address 10.83.10.1 255.255.255.0 secondary`. Check with `show running-config`.
4. Move PC0 to `10.83.10.11`, gateway `10.83.10.1`. The server will get `10.83.10.10` later. Ping the server, which still has its old address.
5. Use `tracert` from PC0 to the server. Which device lies in between, although both hang on the same switch?
6. Move server and PC1. Then make the new address the main one: `no ip address 10.83.10.1 255.255.255.0 secondary`, `ip address 10.83.10.1 255.255.255.0`.
7. Store with `copy running-config startup-config`, switch the router off and on, and test again.
@plain Two addresses on one interface are a bridge for moving: everybody crosses when they are ready. || A shop has two entrances for a month, the old one and the new one. Then the old one is bricked up.
@proof `show running-config` of the router after step 7, and a successful ping from PC0 to the server.
* The new address is the main one ~~ ^ip address 10\.83\.10\.1 255\.255\.255\.0$
* The old one is gone ~~ !^ip address 192\.168\.1\.1
* The server answers under its new address ~~ ^Reply from 10\.83\.10\.\d+: bytes=32
@compare
The router after step 6. PC0 has `10.83.10.11`, PC1 `10.83.10.12`, the server `10.83.10.10`, all with the gateway `10.83.10.1`.
```
hostname R1
interface g0/0
 ip address 10.83.10.1 255.255.255.0
 no shutdown
```
@quiz
? Why does traffic from PC0 (new) to the server (old) go through the router?
- The switch separates the two networks by itself :: It knows nothing of IP networks.
+ They are in different subnets, although one cable away
- PC0 has lost its MAC address during the move :: It is fixed in the adapter.
- The router has a faster connection to the server :: Speed plays no part in the decision.
= Address and mask decide who is a neighbour, not the cable.
? What does step 7 prove?
- That the switch has learned the new addresses :: It learns them anew within seconds anyway.
- That the PCs do not need a gateway any more :: They need it for every other network.
+ That the new setting survives a restart
- That both of the networks are still active :: The old one was removed in step 6.
= Without `copy` the router would come back with 192.168.1.1.
? When may the old address be removed from the router?
- As soon as the new address has been added :: Then everybody who has not moved yet is cut off.
- After exactly 24 hours, when the leases expire :: Fixed addresses know no lease.
- Never, a secondary address must stay for good :: It is meant for the transition.
+ When no device uses it any more
= The ARP table of the router shows who still speaks with an old address.

%% your-addresses | Command line: private inside, public outside | 15 | terminal, browser
Your computer has one address, and the Internet sees another.
@steps
1. Read your IPv4 address and mask: `ipconfig`, `ifconfig` or `ip addr`.
2. Decide: private (10.x, 172.16–31.x, 192.168.x), link-local (169.254.x) or public?
3. Open your router’s status page and find the address on the Internet side.
4. Search the web for “what is my IP address” and compare. Do not post this address anywhere.
5. Calculate your network and broadcast address from the mask and check them in the [subnet visualiser](/tools/subnet).
6. If you have a mobile phone: compare Wi-Fi with mobile data.
@plain Inside your home you use an internal number; to the outside the whole house has one address. || Extension 14 in a company: colleagues dial it directly, but customers only know the main number.
@quiz
? Your computer shows 169.254.20.7. What does it tell you?
- It is connected directly to the Internet :: This range is never used there.
+ It asked by DHCP and got no answer
- It has a normal private address :: 169.254 is given by the computer to itself.
- Its subnet mask has been lost :: The mask is always there, here 255.255.0.0.
= Look for the DHCP server, the cable or the VLAN.
? The router’s Internet side shows 100.72.9.14, a website says 203.0.113.80. What is the reason?
- The router is broken and shows a wrong value :: The address is real, only not public.
- The website shows the address of its own server :: It shows from where your request came.
- You are using IPv6 without knowing it :: Both addresses are IPv4.
+ The provider translates once more (CGNAT)
= 100.64.0.0/10 is reserved for this purpose. You share the public address with others.
? Address 192.168.4.130, mask 255.255.255.192. What is the network address?
- 192.168.4.0 :: That would be right with /24.
- 192.168.4.64 :: This block ends at 127.
+ 192.168.4.128
- 192.168.4.192 :: This is the next block.
= The block size is 64: 0, 64, 128, 192.

%% packet-tracer-mask-mistake | Packet Tracer: the mask that hides a neighbour | 25 | packettracer
Two PCs on the same switch cannot talk although both addresses look right.
@steps
1. Connect two PCs to a switch. PC0: `192.168.1.10`, mask `255.255.255.0`. PC1: `192.168.1.200`, mask `255.255.255.128`. No gateways.
2. Ping from PC0 to PC1. It fails.
3. Before you repair it, calculate for each PC which addresses it takes for neighbours.
4. Ping from PC1 to PC0 as well. Compare the message.
5. Correct the mask on PC1 to `255.255.255.0` and test in both directions.
6. Now set the mask of PC0 to `255.255.0.0` and test again. Explain why this wrong mask is not noticed here.
@plain The mask decides whom a computer regards as a neighbour. A wrong one makes it look for the way in the wrong place. || You live at number 10, your friend at number 200 of the same street. But your friend’s map ends at number 128, so they think you live in another town.
@proof From the command prompt of PC0: the pings of steps 2 and 5, then `ipconfig`.
* At first the ping fails ~~ (Request timed out|Destination host unreachable)
* After the repair PC1 answers ~~ ^Reply from 192\.168\.1\.200: bytes=32
* PC0 still has its correct mask ~~ ^Subnet Mask[. ]*: ?255\.255\.255\.0$
@compare
There is nothing to configure on the switch. In the end PC0 has `192.168.1.10` and PC1 `192.168.1.200`, both with the mask `255.255.255.0`.
@quiz
? Which addresses does PC1 with 255.255.255.128 regard as neighbours?
- 192.168.1.1 to 192.168.1.254 :: That would be /24.
+ 192.168.1.129 to 192.168.1.254
- 192.168.1.1 to 192.168.1.126 :: That is the other half.
- 192.168.1.200 only, so itself :: That would be /32.
= 200 lies in the upper half, 128 to 255.
? Why does the ping from PC0 fail, although PC0 takes PC1 for a neighbour?
+ PC1 takes PC0 for remote and has no gateway
- The switch blocks PCs with different masks :: A switch knows no masks.
- PC0 sends the ping to the broadcast address :: It sends it directly to PC1.
- Addresses above .128 are not allowed :: They are perfectly normal.
= Every ping needs both directions.
? With 255.255.0.0 on PC0 everything still works. When does this mistake become visible?
- At the next restart of PC0 :: The setting stays the same.
- As soon as a third PC is connected :: If it is in the same subnet, it works as well.
- Never, since a larger mask includes the smaller :: Including too much is the mistake.
+ At the first access to another 192.168.x network
= PC0 would then ask for a foreign address by ARP, and nobody answers.

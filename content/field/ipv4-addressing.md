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
+ It asked for an address by DHCP and got no answer
- It is connected directly to the Internet
- It has a normal private address :: 169.254 is given by the computer to itself.
- The mask is missing
= Look for the DHCP server, the cable or the VLAN.
? The router’s Internet side shows 100.72.9.14, a website says 203.0.113.80. What is the reason?
+ The provider translates once more (carrier-grade NAT)
- The router is broken
- The website shows a wrong address
- You are using IPv6
= 100.64.0.0/10 is reserved for this purpose. You share the public address with others.
? Address 192.168.4.130, mask 255.255.255.192. What is the network address?
+ 192.168.4.128
- 192.168.4.0
- 192.168.4.192
- 192.168.4.64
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
@quiz
? Which addresses does PC1 with 255.255.255.128 regard as neighbours?
+ 192.168.1.129 to 192.168.1.254
- 192.168.1.1 to 192.168.1.254
- 192.168.1.1 to 192.168.1.126
- Only itself
= 200 lies in the upper half, 128 to 255.
? Why does the ping from PC0 fail, although PC0 takes PC1 for a neighbour?
+ PC1 cannot send the reply: it considers PC0 foreign and has no gateway
- The switch blocks different masks :: A switch knows no masks.
- PC0 does not find PC1’s cable
- Addresses above 192.168.1.128 are not allowed
= Every ping needs both directions.
? With 255.255.0.0 on PC0 everything still works. When does this mistake become visible?
+ When PC0 wants to reach another 192.168.x network behind a router
- After a restart
- When a third PC is connected
- Never
= PC0 would then ask for a foreign address by ARP, and nobody answers.

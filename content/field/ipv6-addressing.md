%% ipv6-join | Wireshark: a PC joins an IPv6 network | 30 | wireshark | ipv6-join
Nobody configured anything, and after two seconds the PC has a global address. Follow how it happened.
@steps
1. Open the file. In packet 1, look at the source address. Why can it not have one yet?
2. Read the target address in packet 1. The PC asks whether someone else already uses it.
3. Packet 2 asks for routers, packet 3 answers. Open packet 3 down to *ICMPv6 Option (Prefix information)*.
4. In the same packet read *MTU* and the two flags *Managed* and *Other*.
5. Packet 4 checks the new global address. Compare its second half with the first address.
6. Packets 5 and 6 replace what ARP does in IPv4. Note the *Hop Limit* of all these messages.
7. Filter for `icmpv6.type == 134` to see only router advertisements.
@plain The router announces the first half of the address, and the PC adds the second half itself. || You move into a new house. The sign at the street corner tells you the street; the number on the door you choose yourself, after asking whether it is taken.
@quiz
?input From which source address is the very first packet sent?
+ ::
= The unspecified address. The PC may not use its own before the check is finished.
?input Which prefix does the router announce? Give it with its length.
+ 2001:db8:50:1::/64
= The option “Prefix information” in packet 3.
?input Which hop limit do all neighbour discovery messages have?
+ 255
= A router would subtract one. 255 proves that the sender is on the same link.
?input Which MTU does the router announce?
+ 1492
= A typical value for DSL with PPPoE.

%% dhcpv6-office | Wireshark: an office network with DHCPv6 | 25 | wireshark | dhcpv6
Another network, another rule: here the router sends its hosts to a server. Find out who supplies what.
@steps
1. Open the file and go to packet 3, the router advertisement. Open *Flags* and note *Managed* and *Other*.
2. In the same packet open *ICMPv6 Option (Prefix information)*. Is the *Autonomous* flag set?
3. Filter for `dhcpv6`. Four messages remain. Write down their names in order.
4. In packet 4 read the destination address and the UDP ports.
5. Open packet 7 down to *IA Address* and to *DNS recursive name server*. Look for a gateway. There is none.
6. Remove the filter. What does the PC do in packet 8 before it uses the address?
@plain The router only says where addresses are to be had. The address itself comes from the server. || The porter at the entrance does not hand out staff cards. They send you to the second floor, and how you get out of the building you learn from them as well.
@quiz
?input Which address does the server assign to the PC?
+ 2001:db8:60:1::1a7
= In the option “IA Address” of the reply.
?input Which DNS server does the reply name?
+ 2001:db8:60:1::53
= Option 23, “DNS recursive name server”.
?input To which group address does the PC send its first DHCPv6 message?
+ ff02::1:2
= All DHCPv6 servers and relays on the link.
? From where does this PC learn its default router?
- From packet 7, the DHCPv6 reply :: It contains an address and DNS, but no gateway.
+ From packet 3, the router advertisement
- From packet 10, the neighbour advertisement :: It names the MAC address of the DNS server.
- It has none in this capture :: The router lifetime is 1800 seconds.
= That is always so in IPv6.
? What would change if the Autonomous flag were set as well?
- The PC would no longer ask the DHCPv6 server :: The M flag still sends it there.
- The server would assign two addresses :: The second one would not come from the server.
+ The PC would have a second, self-made address
- The PC would take the router as its DNS server :: The flag says nothing about DNS.
= M and A do not exclude each other.

%% own-ipv6 | Command line: do you have IPv6? | 15 | terminal, browser
@steps
1. Show your addresses: `ipconfig` or `ip -6 addr` or `ifconfig`.
2. Mark `fe80::` (link-local), `fd…` (unique local) and `2…` or `3…` (global). Often there are several global ones.
3. Show the neighbours: Windows `netsh interface ipv6 show neighbors`, Linux `ip -6 neigh`, macOS `ndp -an`.
4. Try `ping -6 example.com` on Windows and Linux, `ping6 example.com` on macOS.
5. Compare with `ping -4 example.com`.
6. In the browser, open the developer tools, *Network*, and show the column *Remote address*. Which sites are reached over IPv6?
@plain Many networks speak both languages, and the computer chooses one without telling you. || A family that speaks two languages at home: you only notice which one they are using if you listen.
@proof The output of steps 3 and 5. Shorten your global addresses; only the neighbours with `fe80` are needed.
* A neighbour with a link-local address ~~ \bfe80::\S*.*\b([0-9a-f]{1,2}[:-]){5}[0-9a-f]{1,2}\b
* A ping over IPv4 ~~ ttl=\d+
@quiz
? You only see addresses that begin with fe80. What does that mean?
+ IPv6 works on your own link, but no router has announced a prefix
- You have full IPv6 access to the Internet
- IPv6 is switched off :: Then there would be no fe80 address either.
- The address was given by DHCP
= Link-local addresses are created without any router.
? Why does a computer often have two global addresses with the same prefix?
+ One is stable, the other changes regularly to protect privacy
- One is for sending, the other for receiving
- One of them is wrong
- One belongs to the router
= Outgoing connections normally use the temporary one.
? Sites load slowly at first, then normally. `ping -6` fails, `ping -4` works. What do you suspect?
+ IPv6 is configured but does not work, and programs try it first
- The DNS server is slow
- IPv4 is overloaded
- The browser is out of date
= A half-working IPv6 is worse than none.

%% packet-tracer-slaac | Packet Tracer: let the router hand out the prefix | 30 | packettracer
@steps
1. Connect two PCs, a switch and a **2911** router.
2. On the router: `configure terminal`, `interface g0/0`, `ipv6 address 2001:db8:10:1::1/64`, `no shutdown`.
3. On PC0: **IP Configuration › IPv6 › Automatic**. Wait. It gets no global address.
4. Now on the router in global mode: `ipv6 unicast-routing`. Set PC0 to automatic again.
5. Read its address and its gateway. What kind of address is the gateway?
6. Repeat on PC1 and ping between the PCs, then the router: `ping 2001:db8:10:1::1`.
7. On the router: `show ipv6 interface brief` and `show ipv6 neighbors`.
@plain One missing line, and the router keeps silent although its own address is right. || The new teacher stands in the classroom but has not introduced themselves. Nobody knows whom to ask.
@proof The output of step 7, and the ping from PC0 to the router.
* The router has its address ~~ ^2001:DB8:10:1::1$
* The router knows a PC ~~ ^2001:DB8:10:1:\S+ \d+ [0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}
* The router answers the PC ~~ ^Reply from 2001:DB8:10:1::1: bytes=32
@compare
Connect the router with *GigabitEthernet0/0* to the switch. The PCs stay on automatic.
```
hostname R1
ipv6 unicast-routing
interface g0/0
 ipv6 address 2001:db8:10:1::1/64
 no shutdown
```
@quiz
? Why did PC0 get no address in step 3?
+ Without `ipv6 unicast-routing` the router sends no router advertisements
- The prefix must be shorter than /64
- The PC needs a DHCPv6 server :: SLAAC works without one.
- The switch does not support IPv6
= The interface is configured, but the device does not act as an IPv6 router yet.
? Which kind of address does the PC use as its gateway?
+ The router’s link-local address
- 2001:db8:10:1::1
- The multicast address ff02::1
- The router’s IPv4 address
= It comes from the source address of the router advertisement.
? What does `show ipv6 neighbors` correspond to in IPv4?
+ To the ARP table
- To the routing table
- To the MAC table of the switch
- To the DHCP leases
= It lists IPv6 addresses with their MAC addresses.

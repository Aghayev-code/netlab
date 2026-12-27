%% inside-outside | Wireshark: look at NAT from both sides | 30 | wireshark | inside-outside
The router recorded inside and outside at the same time. So you see every packet before and after the translation.
@steps
1. Open the file. Packets 1 and 2 are the same SYN. Compare source address and source port.
2. Find the counterpart of packet 9. What is different this time?
3. Fill in a translation table: inside address and port, outside address and port, for all three PCs.
4. Packets 11 and 12 are the way back. Which field tells the router to whom the answer belongs?
5. Filter for the outside only: `ip.addr == 203.0.113.5`. This is what the web server sees.
6. Filter for `http.request` and compare inside with outside. Has the content changed?
@plain The router replaces the internal sender by its own and remembers, by a number, who it was. || A company secretary sends all letters with the company’s address and writes “file 62001” on them. When the answer comes, the file number shows whose desk it belongs on.
@quiz
?input Which public address do all three PCs use?
+ 203.0.113.5
= Three PCs, one address.
?input To which outside port was port 50000 of 192.168.1.11 changed?
+ 62001
= 50000 was already taken by 192.168.1.10 outside.
? Why did 192.168.1.10 and 192.168.1.12 keep their ports?
+ Their port was still free on the outside
- They have a higher priority
- Their connections are not translated
- They use port forwarding
= Many routers keep the port as long as it is free.
? The web server blocks 203.0.113.5 because of too many errors. Who is affected?
+ All PCs behind this address
- Only the PC that caused the errors
- Nobody, as NAT hides the PCs
- Only the router
= Outside, the three cannot be told apart by address.

%% packet-tracer-pat | Packet Tracer: configure PAT and a port forward | 45 | packettracer
@steps
1. Left: two PCs and a server on a switch, then router **R1**. Right: router **ISP** with one PC as “Internet”.
2. Inside `192.168.1.0/24`, between the routers `203.0.113.0/30`, right `198.51.100.0/24`. R1 gets a default route to ISP. ISP gets **no** route to 192.168.1.0.
3. Mark the interfaces on R1: `ip nat inside` and `ip nat outside`.
4. `access-list 1 permit 192.168.1.0 0.0.0.255`, then `ip nat inside source list 1 interface g0/1 overload`.
5. Ping from both PCs to the right PC, then `show ip nat translations`.
6. Port forward for the server: `ip nat inside source static tcp 192.168.1.10 80 203.0.113.1 80`.
7. From the right PC open `http://203.0.113.1` in the **Web Browser**. Then try `http://192.168.1.10`.
@plain From the inside everyone may go out; from the outside only one marked door leads in. || A house with a front door that locks itself: residents go in and out freely, but a visitor needs a bell with a name.
@quiz
? What does the word “overload” do?
+ Many inside addresses share one outside address, told apart by ports
- It permits more traffic than the line can carry
- It switches on a spare router
- It distributes the load over two lines
= Without it, one outside address would serve only one PC at a time.
? Why can the right PC not open http://192.168.1.10?
+ The ISP router has no route to this private network
- Port 80 is blocked everywhere
- The server only answers inside PCs
- The browser forbids private addresses
= Private networks are not routed in the Internet.
? The translation table remains empty. What do you check first?
+ Whether “inside” and “outside” are set on the right interfaces and the list matches the addresses
- The cable type of the PCs
- The router’s clock
- The DNS server
= Mixed-up sides are the most common cause.

%% own-nat | Browser and router: your own NAT | 20 | browser, terminal
@steps
1. Note your own IPv4 address and the public one your router shows on its status page.
2. In the router, look for the page *Port forwarding*, *Port sharing* or *NAT*. Only read, change nothing.
3. List every entry: outside port, inside address, purpose. Do you know each one?
4. Look for *UPnP*. If it is on, programs may open ports themselves.
5. If an address on the router’s Internet side begins with 100.64 to 100.127 or is private, you are behind a second NAT.
6. Look at active connections with `netstat -ano` or `ss -tan`: these are the lines the router has to remember.
@plain Your router keeps a list of who asked for what, and a second one of doors you have opened for good. || The doorman lets answers through to those who asked. Permanent guests stand on a separate list, and it should be checked now and then.
@quiz
? You find a forward for TCP 3389 to a PC you no longer own. What do you do?
+ Delete it: the port leads to whatever device gets this address next
- Leave it, as the PC is gone
- Change the port to 3390 :: Scanners find that as well.
- Switch NAT off
= Forgotten forwards are a real entry point.
? Port forwarding is right, the server works inside, but nobody reaches it from outside. The router’s Internet address is 100.80.1.5. What is the reason?
+ The provider’s NAT lies in front, and you have no forward there
- The server needs a second network card
- Port forwarding works only with UPnP
- The address is a multicast address
= Solutions: a public address from the provider, IPv6, or an outgoing tunnel.
? Is NAT a firewall?
+ No. It only drops unexpected packets as a side effect and checks nothing
- Yes, a complete one
- Yes, as long as UPnP is on
- Only for IPv6
= Real rules belong in a firewall.

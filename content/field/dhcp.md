%% two-dhcp-servers | Wireshark: one question, two answers | 30 | wireshark | two-servers
Since this morning, users in one office land on strange pages. A PC was restarted and recorded.
@steps
1. Open the file and filter for `dhcp`.
2. Packet 1 is the question to all. Who answers, and who is quicker?
3. Open both offers and compare: offered address (*Your IP address*), *DHCP Server Identifier*, *Router*, *Domain Name Server*, *IP Address Lease Time*.
4. Packet 4: whose offer does the PC accept? Look at the option *DHCP Server Identifier*.
5. Packets 6 to 9: whom does the PC ask for bank.example.test, and what is the answer?
6. The real server is 192.168.1.1. Note the MAC address of the other one, so that you can find its switch port.
@plain The PC believes whoever answers first. DHCP has no identity check. || A tourist asks at the station for a taxi. The first to call “here!” gets the customer, licensed or not.
@quiz
?input Which IP address does the foreign DHCP server have?
+ 192.168.1.66
= It answered after less than a millisecond.
?input Which address does the PC use as its DNS server afterwards?
+ 192.168.1.66
= Thus the attacker controls names and, as gateway, the traffic.
? Why is the foreign lease only 600 seconds long?
+ The clients come back soon, and the attacker can change the values quickly
- It is the shortest value allowed
- The PC asked for it
- Short leases are more reliable
= The real server offers 86,400 seconds. A deviating time is a clue as well.
? Which switch function stops this?
+ DHCP snooping: offers are allowed only from trusted ports
- Spanning Tree
- Port mirroring
- A larger address pool
= Server messages arriving on a user port are dropped.

%% renew-your-lease | Wireshark: record your own lease | 25 | wireshark, terminal
Your connection is interrupted for a few seconds. Do not do this over remote access.
@steps
1. Note the current values: `ipconfig /all` on Windows. Find DHCP server, lease obtained and lease expires.
2. Start a capture on the active interface with the display filter `dhcp`.
3. Windows: `ipconfig /release`, then `ipconfig /renew`. macOS: *System Settings › Network › Details › TCP/IP › Renew DHCP Lease*. Linux with NetworkManager: `nmcli connection down <name>`, then `up`.
4. Stop. Sort the messages: Discover, Offer, Request, Acknowledge. Is Discover missing?
5. Open the *Parameter Request List* in the request. What does your computer ask for?
6. Compare the *Transaction ID* of all messages.
@plain Asking for a new lease has four sentences: “Is anyone there?” – “Here is one.” – “I’ll take it.” – “Agreed.” || Renting a holiday flat: enquiry, offer, booking, confirmation. If you only want to extend, booking and confirmation are enough.
@quiz
?order Put the messages of a new lease in order.
+ Discover
+ Offer
+ Request
+ Acknowledge
= D-O-R-A.
? You only see Request and ACK. Why?
+ The computer renews or confirms an address it already had
- The capture is faulty
- The server skipped the offer because it is overloaded
- The address is static :: Then there would be no DHCP at all.
= Two messages are enough for an extension.
? How do you recognise that messages belong to the same process?
+ By the same transaction ID
- By the same source port
- By the same IP address
- By their length
= In a busy network several devices ask at the same time.

%% packet-tracer-dhcp-relay | Packet Tracer: one server for two networks | 35 | packettracer
@steps
1. One 2911 router, two switches, a PC on each side. The left side also gets a server.
2. Networks: left `10.1.1.0/24`, right `10.1.2.0/24`, the router has `.1` on both sides, the server `10.1.1.10` (static).
3. Server › **Services › DHCP**: create two pools, one for each network, each with its own gateway. Switch the service on.
4. Left PC: DHCP. It works. Right PC: DHCP. It fails and gets 169.254.x.x.
5. In simulation mode, watch where the Discover of the right PC ends.
6. Router, interface on the right side: `ip helper-address 10.1.1.10`. Try again.
@plain The PC’s call reaches only its own network. The relay passes it on to a server elsewhere. || Reception takes your order by word of mouth and passes it on to the kitchen, which you cannot see.
@quiz
? Why does the Discover of the right PC not reach the server at first?
+ Routers do not forward broadcasts
- The server knows only one pool
- The cable is too long
- The PC does not know the server’s MAC address
= A broadcast ends at the router.
? On which interface does the helper address belong?
+ On the one that receives the clients’ broadcast
- On the one towards the server :: No Discover arrives there from the right side.
- On the switch port of the PC
- On both, otherwise it does not work
= The router has to hear the call where it is made.
? How does the server know from which pool to give the address?
+ From the address of the router interface that the relay writes into the message (giaddr)
- From the PC’s MAC address
- It gives them out in turn
- From the time of arrival
= giaddr 10.1.2.1 leads to the pool 10.1.2.0/24.

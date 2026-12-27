%% hub-or-switch | Wireshark: hub or switch? | 20 | wireshark | hub-or-switch
The capture was made on PC C (192.168.1.13). In the first minute it was connected to one device, afterwards to another one. The traffic tells you which was which.
@steps
1. Open the file. Note which packets are sent to everybody (*Broadcast*).
2. Hide everything that belongs to C itself: `not eth.addr == 02:00:5e:00:00:0d`.
3. Look at the times. What is left before second 60, what after it?
4. Remove the broadcasts too: `not eth.addr == 02:00:5e:00:00:0d and not eth.dst == ff:ff:ff:ff:ff:ff`.
5. These are private conversations of others. C should never see them on a switch that has learned.
@plain On a hub everybody hears everything; a switch delivers only to the right port. || A hub is an announcement over the loudspeaker in a waiting room. A switch is a nurse who walks to the right person.
@quiz
?input What is the number of the first packet that is a private message between two other devices?
+ 10
= Packet 10 is the ARP reply from 192.168.1.12 straight to 192.168.1.11.
? What was C connected to after second 60?
+ A hub
- A switch that knows both addresses :: It would not send C these packets.
- A router
- Nothing; the capture was made on another PC
= C sees requests and replies between A and B.
? In the first minute C also sees packets of A and B, for example number 1 and 8. Does that speak against a switch?
+ No, these are broadcasts, and a switch forwards them to all ports
- Yes, a switch hides all foreign packets
- Yes, ARP exists only on hubs
- No, because C asked for them
= A switch separates collision domains, not broadcasts.

%% your-own-adapters | Command line: take stock of your own adapters | 15 | terminal
Your computer has more network cards than you think. Make a list, as a technician does with an unknown device.
@steps
1. Windows: `ipconfig /all`. macOS: `ifconfig`. Linux: `ip addr`.
2. For each adapter write down: name, physical (MAC) address, state, IPv4 address, default gateway.
3. Mark the virtual ones: names with *VPN*, *Virtual*, *vEthernet*, *docker*, *utun* or *Loopback*.
4. Windows: `Get-NetAdapter` in PowerShell shows the link speed. Linux: `ethtool <name>`. macOS: hold Option and open *About This Mac › System Report › Network*.
5. Pull the network cable or switch Wi-Fi off, repeat the command and compare. Switch it on again.
@plain Every way out of your computer has its own card, and some of the cards exist only as software. || A house has a front door, a back door and a garage door. Before you ask why the post does not arrive, you check which door the postman uses.
@quiz
? What does “Media disconnected” next to an adapter mean?
+ There is no link: no cable, or no Wi-Fi connection
- The IP address is wrong :: The adapter has a link in that case.
- The driver is missing
- The Internet provider has a fault
= The message is about layer 1, before any address matters.
? Which entry tells you where packets to the Internet are handed over?
+ Default gateway
- Physical address
- Subnet mask
- DHCP server
= The gateway is the router of your network.
? You see an adapter “vEthernet” with its own address, but there is no such card in the computer. Why?
+ Software such as Hyper-V or WSL created a virtual adapter
- The computer has been attacked
- Windows shows the neighbour’s card
- It is the MAC address of the switch
= Virtual machines and VPNs bring their own adapters. They are often the reason why a packet takes an unexpected way.

%% packet-tracer-mac-table | Packet Tracer: watch a switch learn | 25 | packettracer
You read the memory of a switch while it fills.
@steps
1. Connect three PCs to a 2960 switch and give them `192.168.10.1` to `192.168.10.3`, mask `255.255.255.0`.
2. Click the switch › **CLI**. Type `enable`, then `show mac address-table`. Note the entries.
3. Ping from PC0 to PC1. Show the table again. Which addresses are new?
4. Empty it with `clear mac address-table dynamic`.
5. Go to simulation mode and ping again. Watch which PCs receive the first ARP request, and which receive the ping.
6. Move PC1’s cable to another port, ping, and read the table once more.
@plain A switch writes down behind which port it has seen each address. || A new postman on his first day asks at every door. After a week he knows who lives where.
@quiz
? What does the switch learn from?
+ From the source MAC address of arriving frames
- From the destination MAC address :: The destination is looked up, not learned.
- From the IP address
- From a configuration file
= Whoever sends reveals the port behind which they are.
? How are learned entries marked in the table?
+ DYNAMIC
- STATIC
- TRUNK
- LEARNED BY IP
= Dynamic entries age and disappear, static ones stay.
? After you moved PC1 and it sent something, what does the table show?
+ The same MAC address on the new port
- The address on both ports
- No address at all until a restart
- A new MAC address on the new port :: The address belongs to the PC, not to the port.
= The last sighting counts.

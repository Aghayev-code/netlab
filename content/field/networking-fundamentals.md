%% wireshark-first-look | Wireshark: your first look inside a network | 25 | wireshark | first-look
Someone opened `http://library.example.test/books` and then pinged a server in the same room. Every message was recorded. You will find the conversation in it.
@steps
1. Install Wireshark and start it. Download the file above and open it with **File › Open**.
2. Look at the three areas: the packet list on top, the layers of the selected packet below, and the raw bytes.
3. Type `arp` into the filter bar and press Enter. Read what is asked and who answers. Clear the filter with the ✕.
4. Filter for `dns`. Select the response and open *Domain Name System › Answers*. Note the address.
5. Filter for `tcp`. The first three packets are the greeting between browser and server.
6. Select the packet with `GET /books`. Open *Ethernet II* and compare the destination MAC address with the ARP reply from step 3.
7. Right-click this packet and choose **Follow › TCP Stream (HTTP Stream)**. You now read the conversation as text.
@plain Wireshark shows every message that passed the network card, one line per message. || It is like the itemised phone bill plus a recording of the calls: who called whom, when, and what was said.
@quiz
?input Which IP address did DNS return for library.example.test?
+ 198.51.100.25
= It is in the answer section of packet 4.
?input How many packets does the filter `arp` leave?
+ 2
= One question to everybody and one answer.
? The HTTP request is addressed to the web server’s IP address. Whose MAC address is its destination?
+ That of the gateway 192.168.1.1
- That of the web server :: The server is in another network, so its MAC address is never seen here.
- The broadcast address
- That of the server 192.168.1.20
= The MAC address leads only to the next station. For foreign networks that is the gateway.
?input On which TCP port does the web server listen?
+ 80
= Port 80 is the standard port of unencrypted HTTP.

%% record-your-own-ping | Wireshark: record your own ping | 20 | wireshark, terminal
Now with real traffic. Record only on your own network or with permission: a capture contains other people’s data too.
@steps
1. In Wireshark, double-click the interface whose small curve is moving. That is the one in use, usually *Wi-Fi* or *Ethernet*.
2. Find your gateway: `ipconfig` on Windows, `ip route` on Linux, `route -n get default` on macOS.
3. Ping it four times: `ping <gateway>` on Windows, `ping -c 4 <gateway>` elsewhere.
4. Stop the capture with the red square. Filter for `icmp`.
5. Select a request and compare source and destination with the reply that follows.
6. Open the ICMP part of the reply and read the line *Response time*. Compare it with what ping printed.
7. Save the file if you like: **File › Save As**. It is your first own capture.
@plain ping sends a small question and waits for the same text to come back. || You knock on a neighbour’s door and count the seconds until you hear “yes?”.
@quiz
?input Four pings, all answered: how many ICMP packets do you see?
+ 8
= Four requests and four replies.
? You see the requests in Wireshark, but no replies. What have you proved?
+ The request left your computer, and no reply came back to it
- The cable of your computer is broken :: Then the request could not have left.
- The other device is certainly off :: It may simply not answer pings.
- Wireshark is set up wrongly
= A capture shows what passed this one point. The rest is to be found out by further tests.
? Why is a ping to your gateway a good first test?
+ It checks your own cable or Wi-Fi and your address without needing the Internet
- The gateway answers faster than any other device
- It also tests DNS :: No name is used, so DNS is not involved.
- It repairs the ARP cache
= It limits the fault: if this fails, look at home first.

%% packet-tracer-first-network | Packet Tracer: build your first network | 30 | packettracer
Two PCs and one switch, built in the program used in Cisco’s own courses.
@steps
1. Create a free Networking Academy account, install Packet Tracer and sign in.
2. Drag two PCs and a **2960** switch into the workspace. Choose the copper straight-through cable and connect each PC’s *FastEthernet0* to a switch port.
3. Watch the triangles at the switch ports. They are amber first and turn green after about half a minute.
4. Click PC0 › **Desktop › IP Configuration**: `192.168.10.1`, mask `255.255.255.0`. PC1 gets `192.168.10.2`.
5. PC0 › **Desktop › Command Prompt**: `ping 192.168.10.2`.
6. Switch to **Simulation** (bottom right), run `arp -d` and ping again. Step forward with the arrow and click the coloured envelopes.
7. Change PC1 to `192.168.20.2` and ping that address.
@plain Packet Tracer is a construction kit: you plug devices together and see whether they talk. || A flight simulator for networks. You may crash as often as you like, and nobody loses their connection.
@quiz
? Why are the switch ports amber for about half a minute?
+ Spanning Tree checks for loops before it forwards
- The PCs are still booting
- The cable type is wrong :: Then the port would stay red.
- The switch is learning the IP addresses
= The port listens and learns first. Module 9 explains why.
? In simulation mode with an empty ARP cache, which envelope leaves PC0 first?
+ ARP
- ICMP :: PC0 does not know the MAC address yet, so it cannot send the ping.
- DNS
- TCP
= First the MAC address is asked for, then the ping goes out.
? After the change to 192.168.20.2 the ping fails. Why?
+ The PCs are now in different networks, and there is no router
- A switch can only connect two addresses
- The cable must be replaced
- 192.168.20.2 is not a valid address
= PC0 looks for a gateway for the foreign network and has none.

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
@record The recording from step 4.
* Four ping requests ~~ 4 ~~ icmp.type == 8
* Four replies ~~ 4 ~~ icmp.type == 0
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
@proof The command prompt of PC0 with both pings from steps 5 and 7.
* PC1 answers in the same network ~~ ^Reply from 192\.168\.10\.2: bytes=32
* You have pinged the other network too ~~ ^Pinging 192\.168\.20\.2 with 32 bytes
* From there nothing comes back ~~ !^Reply from 192\.168\.20\.2
@compare
The switch needs no configuration. In the end PC0 has `192.168.10.1` and PC1 `192.168.20.2`, both with the mask `255.255.255.0` and without a gateway. Without a router there is no way between the two networks.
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


%% find-the-rule | Browser: find the rule in an RFC | 25 | browser
Four claims from everyday work. You do not decide them by feeling, but with number and section, as in a real dispute.
@steps
1. Open `https://www.rfc-editor.org/info/rfc793`. Find the line “Obsoleted by” and follow it.
2. In the head of the successor, count the numbers after “Obsoletes”.
3. Open the text of RFC 1122 and search with **Ctrl+F** for `Echo server`. Write down the section number and the word in capitals.
4. Open RFC 5737 and search for `TEST-NET`. Write down the three blocks.
5. Open the list of port numbers at `iana.org/assignments/service-names-port-numbers` and search for the number `443`.
6. Write one sentence of proof for each: claim, document, section.
@plain Looking up is a craft: the right document, the right word, and the place written down. || In court, “I heard that” does not count. The paragraph does.
@quiz
?input How many older RFCs does RFC 9293 replace?
+ 7
= 793, 879, 2873, 6093, 6429, 6528 and 6691.
?input In which section does RFC 1122 require an answer to a ping?
+ 3.2.2.6
= “Every host MUST implement an ICMP Echo server function”: the software has to be able to.
?input Which block is called TEST-NET-3? Write it with its prefix.
+ 203.0.113.0/24
= It is used in many examples of this course, and belongs to nobody.
? A firewall discards all pings. Does its owner violate RFC 1122?
- Yes, every ping in the world must be answered :: The rule is about what a host is able to do.
- Yes, and the IETF can impose a fine for it :: It has no such power.
+ No, the rule binds the software of the host
- No, as RFC 1122 has been replaced entirely :: It has been updated, but is still valid.
= Being able to answer and being allowed to are two different questions.

%% measure-a-download | Terminal: measure a download yourself | 20 | terminal
How fast is your line really? You do not trust a coloured needle but measure size and time and do the calculation.
@steps
1. Look for a large file whose address you know, for example the installation image of a Linux distribution (several hundred MB). Cancel other downloads.
2. Download it without saving it (on Windows write `curl.exe` and `-o NUL`):
```
curl -L -o /dev/null -w "%{size_download} bytes in %{time_total} s\n" <address>
```
3. Calculate Mbit/s: bytes × 8 ÷ seconds ÷ 1 000 000.
4. Repeat it twice, and once more over Wi-Fi if the first measurement was by cable.
5. Repeat it with a file from another provider. Does the result change?
6. Write into a small table: time of day, cable or Wi-Fi, server, Mbit/s, share of the contract.
@plain Measure several times and change one thing each time. Then you know what slows it down. || If you want to know which way to work is the quickest, you do not stop the time only once, in the rain.
@proof The three result lines from steps 2 and 4.
* A file of at least 10 MB ~~ ^\d{8,} bytes in [\d.,]+ s
* Three measurements ~~ bytes in [\d.,]+ s[\s\S]*bytes in [\d.,]+ s[\s\S]*bytes in [\d.,]+ s
@quiz
?input In our measurement curl printed “22068596 bytes in 14.716318 s”. How many Mbit/s is that, to the nearest whole number?
+ 12
= 22 068 596 × 8 ÷ 14.716 ÷ 1 000 000 = 12.0. Your contract uses the same unit.
? By cable 94 Mbit/s, over Wi-Fi 31 Mbit/s, same server, same minute. What do you look at?
- The line of the provider :: By cable it delivers.
+ The Wi-Fi at home
- The server of the file :: It was the same one.
- The size of the file :: It was the same one, too.
= One thing was changed, so this one thing explains the difference.
? Why should it not be a very small file?
- Small files are not permitted for tests :: Nobody forbids them.
- Small files are always compressed :: Compression depends on the kind of file.
- curl cannot measure small files :: It can, down to the microsecond.
+ Setting up the connection would dominate
= With a small file you mainly measure the round trips, not the rate.

%% sparing-capture | Wireshark: record sparingly | 25 | wireshark
The same fault, recorded twice: once carelessly and once professionally. You do it on your own computer and with your own router.
@steps
1. Record for one minute without any filter while you visit two websites. Save the file as `careless.pcapng`.
2. Filter for `dns or tls.handshake.extensions_server_name`. Write down everything that somebody could learn about you from it.
3. Open *Capture › Options*. Type `icmp and host <gateway>` into the field for the capture filter. In the column *Snaplen* enter `96` for your interface.
4. Start the recording, visit the two websites again, and ping your gateway with 1000 bytes: `ping -n 4 -l 1000 <gateway>` on Windows, `ping -c 4 -s 1000 <gateway>` elsewhere. Stop.
5. Compare for one packet *Frame Length* and *Capture Length* in the topmost line of the details.
6. In `careless.pcapng`, filter for the address of one website and save only these packets: *File › Export Specified Packets › Displayed*.
7. Delete `careless.pcapng`.
@plain What you have not recorded cannot be lost, stolen or published. || Whoever takes only the shopping list along does not lose the whole wallet.
@record The second recording, from step 4.
* Your large pings and the replies ~~ 4 ~~ icmp and frame.len > 1000
* Nothing but pings ~~ 0 ~~ not icmp
@quiz
?input Four pings, all answered, capture filter `icmp and host <gateway>`: how many packets are in the file, if nothing else pings?
+ 8
= Four requests, four replies. The websites never got into the file.
? What is the difference between a capture filter and a display filter?
- The capture filter is only a faster notation :: The languages are different, and so is the effect.
- The display filter deletes the other packets :: They remain in the file, only hidden.
+ Only the first keeps data out of the file
- There is none, both hide the same packets :: Afterwards, a capture filter cannot be undone.
= What the capture filter drops does not exist later. That protects, but it can also cost you the evidence.
? The details show “Frame Length: 1042 bytes, Capture Length: 96 bytes”. What does that mean?
- The packet was damaged on the way :: It arrived complete.
- The router cut the packet into pieces :: Then you would see several fragments.
- The ping was sent with only 96 bytes :: It was sent with 1000.
+ Only the beginning was recorded
= The headers are there, the content is missing. That was the purpose.

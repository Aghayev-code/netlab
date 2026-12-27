%% five-stacks | Wireshark: take five packets apart | 30 | wireshark | five-stacks
ARP, ping, DNS, HTTP and HTTPS in one file. Each packet uses a different number of layers.
@steps
1. Open the file. Select packet 1 and count the layers in the middle area. *Frame* is only information from Wireshark and does not count.
2. In packet 1 open *Ethernet II* and read the field *Type*.
3. Do the same with packets 3 (ping), 5 (DNS), 10 (HTTP) and 24 (encrypted data). Make a table: packet, layer 2, 3, 4, above.
4. In packet 5 open *Internet Protocol* and find the field *Protocol*. It tells the receiver to whom the content belongs.
5. In packet 10 click *Hypertext Transfer Protocol*. In the bytes below, the status bar shows where it starts. Add up the headers before it.
6. Compare packet 10 with packet 24. Which parts can you still read?
7. In packet 20 open *Transport Layer Security* down to *Extension: server_name*.
@plain Every layer adds its own label, and the receiver removes them in reverse order. || A gift in wrapping paper, in a parcel, in a sack, in a van. Everyone on the way opens only their own wrapping.
@quiz
?input Which EtherType marks an ARP frame? Give the value as shown.
+ 0x0806
+ 0806
= 0x0800 would be IPv4, 0x86dd IPv6.
?input Which protocol number does the IP header of the DNS query carry?
+ 17
= 17 means UDP, 6 TCP, 1 ICMP.
?input How many bytes stand before the text “GET / HTTP/1.1” in packet 10?
+ 54
= 14 bytes Ethernet, 20 bytes IP, 20 bytes TCP.
? The second connection is encrypted. What can an observer still read?
+ The addresses, the ports and the server name in the Client Hello
- Nothing at all :: The outer layers must stay readable for the way.
- The requested page
- The password
= Encryption covers the content, not the envelope.

%% browser-timing | Browser: see the layers in the loading time | 20 | browser
Every browser shows how long each layer needed. No installation necessary.
@steps
1. Open a private window, press F12 and choose the **Network** tab.
2. Tick *Disable cache*, then open a site you have not visited today.
3. Click the first line, the document itself, and open **Timing** (Chrome, Edge) or **Timings** (Firefox).
4. Note the times for *DNS lookup*, *Initial connection* or *Connecting*, *SSL* or *TLS setup*, *Waiting* and *Content download*.
5. Reload the page and read the same values. Some have disappeared.
6. Now throttle the line in the same tab, for example to *Slow 4G*, and repeat.
@plain The loading time is a sum: ask for the address, say hello, agree on a secret, wait, receive. || Ordering a pizza: look up the number, wait until someone answers, agree on the order, wait for the oven, and then the delivery itself.
@quiz
?match Assign each time to the layer it tells you something about.
+ DNS lookup -> Application layer: name to address
+ Initial connection -> Transport layer: TCP handshake
+ SSL or TLS setup -> Encryption between transport and application
+ Waiting for the first byte -> The server’s own working time, plus one round trip
= Each number sends you to a different colleague.
? On the reload, DNS lookup and connection show zero or are missing. Why?
+ The address is cached, and the open connection is used again
- The browser skips the network layer
- The server has saved your address
- The page was not loaded at all :: The document was requested again because the cache is disabled.
= That is why a second visit is faster.
? “Waiting” takes 4 seconds, everything else 50 ms. Where do you look?
+ At the web server and its database
- At the DNS server
- At the cable of the PC
- At the switch
= The network is quick here. The server is thinking.

%% layer-by-layer-test | Command line: test your connection layer by layer | 15 | terminal
Six commands from near to far. After them you can say how far your connection reaches.
@steps
1. Link: is the cable or Wi-Fi connected? `ipconfig` must not show *Media disconnected*.
2. Own software: `ping 127.0.0.1`.
3. Own address: ping the IPv4 address that `ipconfig` shows for your adapter.
4. Own network: ping the default gateway.
5. Internet by number: `ping 1.1.1.1`.
6. Internet by name: `ping example.com`. Read the address in the first line: DNS has worked if it appears, even without a reply.
7. Write down the last step that worked. This one line belongs in every fault report.
@plain Test from yourself outwards, and stop at the first step that fails. || No water in the bathroom: first the tap, then the valve in the flat, then the neighbours, and only then the waterworks.
@quiz
?order Put the tests in order from near to far.
+ ping 127.0.0.1
+ ping your own address
+ ping the default gateway
+ ping 1.1.1.1
+ ping example.com
= Each step uses everything the previous one used, and one thing more.
? Step 5 works, step 6 says “could not find host”. What is wrong?
+ Name resolution
- The cable
- The gateway :: It carried the ping to 1.1.1.1.
- The whole Internet line
= Only the name was new in this step.
? The gateway does not answer, but web pages open. What does that mean?
+ The gateway ignores pings but forwards traffic
- The test proves that the gateway is broken
- The browser goes around the gateway
- DNS is answering instead of the gateway
= A missing reply is only a hint. The working page is the stronger evidence.

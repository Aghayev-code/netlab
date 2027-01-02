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
@proof The output of steps 2 to 6. Leave out your own address if you like.
* Your own software answers ~~ \b127\.0\.0\.1\b.*ttl=\d+
* The gateway answers ~~ \b(10|192\.168|172\.(1[6-9]|2\d|3[01])|100)\.[\d.]+\b.*ttl=\d+
* The Internet answers by number ~~ \b1\.1\.1\.1\b.*ttl=\d+
* The name was translated into an address ~~ example\.com [\[(][0-9a-f.:]+[\])]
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


%% known-sizes | Wireshark: predict the size, then measure it | 25 | wireshark | known-sizes
A program has sent messages of 12, 100 and 1472 bytes by UDP, and then 500 and 3000 bytes by TCP. Take a sheet of paper and work out every frame before you open the file. Recorded at a mirror port: padding is visible, the FCS is not.
@steps
1. On paper: 14 bytes of Ethernet, 20 of IPv4, 8 of UDP or 20 of TCP. Add the content for all five messages.
2. Open the file and filter for `udp`. Compare the column *Length* with your three results. One of them does not match.
3. Open this packet and look for the field *Padding* in the Ethernet part. How many bytes were added?
4. Filter for `tcp.len > 0`. Which packets carry the 3000 bytes, and how are they divided?
5. Look at the options of packet 8: which MSS does the sender announce? Does this fit with step 4?
6. Work out for 12 and for 1472 bytes: what share of the frame is content?
@plain Every parcel has the same wrapping. For a ring the box weighs more than the ring; for a wardrobe you do not notice it. || Posting ten letters in ten envelopes costs more than putting ten sheets into one.
@quiz
?input How long is the frame with the 12 bytes of content, as shown in the file?
+ 60
= 54 bytes were worked out. The adapter pads to 60; with the FCS this makes the minimum of 64.
?input How many segments carry the 3000 bytes?
+ 3
= 1460 + 1460 + 80 = 3000.
? Why did the program choose 1472 bytes for the largest UDP message?
- UDP cannot carry any more than that :: It could, but the packet would be fragmented.
+ With 28 bytes of headers it is exactly 1500
- It is the MSS which both sides have agreed on :: The MSS belongs to TCP.
- The switch does not accept longer frames :: The frame is at the limit, the reason is the MTU.
= 1472 + 8 + 20 = 1500, the MTU of Ethernet.

%% five-answers | Command line: five answers from your own computer | 20 | terminal
You produce five different results with one tool and read from each how far the request got. Nothing leaves your computer except one question for a name and one attempt to reach an address.
@steps
1. Create an empty folder, open a terminal in it and start a small web server with Python: `python -m http.server 8000` (on Linux and macOS `python3`). Leave the window open.
2. In a second terminal: `curl.exe -i http://localhost:8000/` (on Linux and macOS `curl`). Note the first line of the answer.
3. A page that does not exist: `curl.exe -i http://localhost:8000/nothing`.
4. A port on which nobody listens: `curl.exe http://localhost:8001/`.
5. A name that is guaranteed not to exist: `curl.exe http://no-such-host.invalid/`.
6. An address reserved for documentation: `curl.exe --connect-timeout 5 http://192.0.2.1/`.
7. Make a table: command, message, highest layer that worked. Then stop the server with Ctrl+C.
@plain Five calls, five answers: “Here you are”, “We do not have that”, “Nobody works here”, “No such number”, and silence. || Each answer on the phone tells you how far your call got, even if you did not get what you wanted.
@proof The output of steps 2 to 6.
* The page is there ~~ ^HTTP/1\.[01] 200 OK
* The page does not exist ~~ ^HTTP/1\.[01] 404 File not found
* Nobody listens at the port ~~ curl: \(7\) .*8001
* The name does not exist ~~ curl: \(6\) .*no-such-host\.invalid
* Nobody answers ~~ curl: \(28\)
@quiz
?match Assign the message to the highest layer from which an answer came.
+ 404 -> Layer 7, the web server
+ Connection refused -> Layer 4, the host
+ Timed out -> No answer at all
= Some versions of curl write “Could not connect to server” for the refusal. What matters is that it comes at once.
?input Which status code does the small server return for the page that does not exist?
+ 404
= The server works perfectly. It only does not have this page.
? Why does step 5 fail without a single packet to a web server?
- The port is closed on this server :: There is no such server.
- The certificate of the name has expired :: http does not use a certificate.
- The cable carries no signal at the moment :: The other steps worked.
+ Without an address there is no destination
= First the name is resolved, then the connection is opened. The first step has already failed.

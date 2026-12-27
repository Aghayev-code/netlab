%% mail-refused | Wireshark: why did the scan not arrive? | 25 | wireshark | mail
A scanner sends documents by mail. One of the two receivers never gets them. SMTP is plain text here, so you can read the whole conversation.
@steps
1. Open the file. Right-click a packet marked SMTP and choose **Follow › TCP Stream**.
2. Read it as a dialogue: one colour is the scanner, the other the server.
3. Find the two RCPT TO lines and the answers to them.
4. Compare the sender in `MAIL FROM` with the line `From:` in the message itself.
5. The server offered `STARTTLS`. Did the scanner use it?
6. Which numbers begin the good answers, which the bad one?
@plain Mail has two senders: one on the envelope and one on the letterhead. Nobody forces them to match. || On the envelope it says “Post office, counter 3”, on the letterhead “The Director”. The postman reads only the envelope, the receiver only the letter.
@quiz
?input Which receiver was refused?
+ archive@partner.test
= “550 5.7.1 Relaying denied”: the server does not deliver to foreign domains for this sender.
?input Which three-digit code did the server answer to this receiver?
+ 550
= Codes with 5 are final, those with 4 temporary.
? What does the reader of the mail see as sender?
+ director@example.test, although the scanner sent it
- scanner@example.test :: That stands only in the envelope.
- The IP address of the scanner
- mail.example.test
= That is why SPF, DKIM and DMARC exist.
? What is the security problem of this conversation?
+ It is unencrypted, although the server offers STARTTLS
- Port 25 must never be used
- The server gives its name
- The document has an attachment
= Everyone on the path can read the document.

%% docker-web-server | Docker: a web server and a proxy | 40 | docker, browser
@steps
1. Create a folder `site` with a file `index.html` containing one sentence.
2. `docker network create webnet`.
3. Web server: `docker run -d --name web --network webnet -v "${PWD}/site:/usr/share/nginx/html:ro" nginx:alpine`. It has no port to the outside.
4. A file `proxy.conf`: `server { listen 80; location / { proxy_connect_timeout 3s; proxy_pass http://web; } }`.
5. Proxy: `docker run -d --name proxy --network webnet -p 8080:80 -v "${PWD}/proxy.conf:/etc/nginx/conf.d/default.conf:ro" nginx:alpine`.
6. Open `http://localhost:8080` and press F12. Read status and response headers.
7. Call `http://localhost:8080/nothing`. Then `docker stop web`, reload and wait a few seconds.
8. Read `docker logs proxy`. Clean up: `docker rm -f web proxy`, `docker network rm webnet`.
@plain The proxy stands at the front and fetches the page from behind. If the one behind is missing, the one in front says so. || The waiter brings the food from the kitchen. If the cook has gone, it is the waiter who tells you, not the kitchen.
@quiz
?match Which code do you see when?
+ 200 -> Everything is running
+ 404 -> The server runs, the page does not exist
+ 502 or 504 -> The proxy runs, the web server behind it does not answer
= 4xx points to the request, 5xx to the servers.
? How does the proxy find the container “web”?
+ By the name, which Docker’s own DNS resolves inside the network
- By a broadcast
- By the port 8080
- Its address is stored in nginx
= In your own Docker network the container name is a DNS name.
? Why is it good that “web” has no published port?
+ It can be reached only through the proxy
- It starts faster
- It saves an IP address
- nginx requires it
= One entrance is easier to protect and to watch.

%% ntp-real | Wireshark: check the time | 20 | wireshark, terminal
@steps
1. Start a capture with the display filter `ntp`.
2. Windows, in a shell with administrator rights: `w32tm /stripchart /computer:time.windows.com /samples:3 /dataonly`. macOS: `sntp time.apple.com`. Linux: `chronyc tracking`, or restart the time service.
3. Read the offset: how many seconds is your clock out?
4. In the capture, open an answer (*server*) and read *Peer Clock Stratum* and the reference.
5. Look at the four time stamps in the answer.
6. Optional: set the clock two hours wrong, open an HTTPS page, read the message, and set it right again at once.
@plain Clocks run a little fast or slow. NTP asks a better clock and subtracts the travel time. || You set your watch by the radio signal, not by the neighbour, whose watch is also only a guess.
@quiz
?input Which UDP port does NTP use?
+ 123
= Client and server often both use 123.
? What does stratum 2 mean?
+ The server gets its time from a stratum 1 server
- It is two seconds out
- It has two clocks
- It is the second-best server in the world
= Stratum 1 is attached to a reference clock such as GPS. Smaller means closer to it.
? The clock of a server is two hours slow. What fails?
+ Certificate checks and Kerberos sign-ins, and the logs can no longer be matched
- Nothing important
- Only the screen display
- The IP address expires
= Kerberos normally tolerates only five minutes.

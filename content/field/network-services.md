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
- `scanner@example.test` :: That stands only in the envelope.
+ `director@example.test`
- The IP address of the scanner :: It is hidden in the headers.
- The name of the mail server :: Programs do not display it.
= Although the scanner sent it. That is why SPF, DKIM and DMARC exist.
? What is the security problem of this conversation?
- Port 25 must never be used :: Servers need it among themselves.
- The server states its name :: It has to do that.
+ It is unencrypted, despite STARTTLS
- The message carries an attachment :: This is what scanners are for.
= Everyone on the path can read the document.

%% docker-web-server | Docker: a web server and a proxy | 40 | docker, browser
@steps
1. Create a folder `site` with a file `index.html` containing one sentence.
2. `docker network create webnet`.
3. Web server: `docker run -d --name web --network webnet -v "${PWD}/site:/usr/share/nginx/html:ro" nginx:1.30.9-alpine`. It has no port to the outside.
4. A file `proxy.conf`: `server { listen 80; location / { proxy_connect_timeout 3s; proxy_pass http://web; } }`.
5. Proxy: `docker run -d --name proxy --network webnet -p 8080:80 -v "${PWD}/proxy.conf:/etc/nginx/conf.d/default.conf:ro" nginx:1.30.9-alpine`.
6. Open `http://localhost:8080` and press F12. Read status and response headers.
7. Call `http://localhost:8080/nothing`. Then `docker stop web`, reload and wait a few seconds.
8. Read `docker logs proxy`. Clean up: `docker rm -f web proxy`, `docker network rm webnet`.
@plain The proxy stands at the front and fetches the page from behind. If the one behind is missing, the one in front says so. || The waiter brings the food from the kitchen. If the cook has gone, it is the waiter who tells you, not the kitchen.
@proof The output of `docker logs proxy` from step 8.
* The page was delivered ~~ "GET / HTTP/1\.1" 200\b
* The page that does not exist ~~ "GET /nothing HTTP/1\.1" 404\b
* The web server was gone ~~ "GET / HTTP/1\.1" 50[24]\b
@quiz
?match Which code do you see when?
+ 200 -> Everything is running
+ 404 -> The server runs, the page does not exist
+ 502 or 504 -> The proxy runs, the web server behind it does not answer
= 4xx points to the request, 5xx to the servers.
? How does the proxy find the container “web”?
+ By its name, through Docker’s DNS
- By a broadcast to all containers :: nginx does not send any.
- By the published port 8080 :: This belongs to the proxy itself.
- By an address stored in nginx :: The file only contains a name.
= In your own Docker network the container name is a DNS name.
? Why is it good that “web” has no published port?
- It starts faster this way :: The port makes no difference.
- It saves an IP address :: It has one inside all the same.
- nginx does not permit it :: The proxy is nginx too, and has one.
+ Only the proxy can reach it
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
@record The recording from step 2.
* Questions to a time server ~~ 1 ~~ ntp and udp.dstport == 123
* Answers of a time server ~~ 1 ~~ ntp and udp.srcport == 123
@quiz
?input Which UDP port does NTP use?
+ 123
= Client and server often both use 123.
? What does stratum 2 mean?
- It is two seconds out :: It says nothing about accuracy.
+ Its source is a stratum 1 server
- It has two clocks for safety :: The number of sources is separate.
- It is the second-best server in the world :: There are thousands of them.
= Stratum 1 is attached to a reference clock such as GPS. Smaller means closer to it.
? The clock of a server is two hours slow. What fails?
- Only the display on the screen :: Programs calculate with the clock.
- The IP address, as its lease expires :: Leases count durations, not times of day.
- The cable connection to the switch :: It needs no time of day.
+ Certificate checks and Kerberos
= And the logs can no longer be matched. Kerberos normally tolerates only five minutes.


%% radius-silent | Wireshark: the access point that nobody answers | 25 | wireshark | aaa
Two devices ask the same RADIUS server, 192.168.1.20. One of them gets answers, the other does not. The packets come from a real FreeRADIUS server.
@steps
1. Open the file and filter with `radius`. Read only the column *Info* first.
2. Packet 1: open *Attribute Value Pairs*. Which parts are readable, which one is hidden?
3. Packet 2: which three attributes does the server send along?
4. Compare packets 5 and 6. Both times a user was refused or accepted: which code says so?
5. Filter with `ip.addr == 192.168.1.3`. Look at the time between the packets and at their identifier.
6. Right-click packet 1, *Protocol Preferences › RADIUS*, and enter the shared secret `Kupfer-Regen-81`. Open the password once more.
7. Filter with `radius.code == 4` and compare the two accounting messages.
@plain The server only talks to devices that know its secret. With a wrong one, it says nothing at all. || Knock in the wrong rhythm at a secret club, and nobody even calls “no” through the door.
@quiz
?input Into which VLAN does the server put Anna?
+ 30
= `Tunnel-Private-Group-Id` in the Access-Accept.
?input How many seconds did Anna’s session last?
+ 8040
= `Acct-Session-Time` in the Stop message: 2 hours and 14 minutes.
?input How many packets does 192.168.1.3 send in vain?
+ 3
= The same question three times, with the same identifier.
? The server answers 192.168.1.2. What is the most probable cause for its silence towards 192.168.1.3?
- Ben typed a wrong password :: Then a Reject would come, as in packet 6.
- The server is switched off :: It answers the other device.
+ A wrong shared secret
- Ben does not exist on the server :: This is answered with a Reject as well.
= Or the device is not entered in the server at all. Only its log tells you which.


%% ticket-by-address | Wireshark: no ticket for an address | 25 | wireshark | tickets
Anna signs in, opens one share by name and one by address, and later mistypes a password. All messages were recorded from a real KDC.
@steps
1. Open the file and filter with `kerberos`. Read the column *Info* from top to bottom.
2. Packets 1 to 4 are the sign-in. Find the name of the user and of the realm.
3. Packet 4: two parts are encrypted. For whom is each of them intended?
4. Packets 5 and 7 each ask for a ticket. Compare *sname* in both.
5. Packets 8 and 10 are errors. Open them and read the error code.
6. Search the whole recording for the password: *Edit › Find Packet*, “String”.
@plain A ticket is always issued for a name. For a house number the office knows nobody. || “A parcel for the third door on the left” is not accepted by the post office. It wants a name.
@quiz
?input Which error code comes for the wrong password?
+ 24
= `KRB5KDC_ERR_PREAUTH_FAILED`. 25, on the other hand, is only the normal demand for a proof.
?input In which packet does the KDC say that it does not know the service?
+ 8
= Somebody asked for `cifs/10.1.0.20`.
? What does Windows do after this refusal?
- It asks the KDC once more by name :: It does not know that the address has one.
+ It tries the older NTLM
- It locks the account after three attempts :: No wrong password was involved here.
- It takes the ticket of the other service :: Each ticket applies to one name.
= The share may open all the same. So the fault goes unnoticed for a long time.
? Did the password travel across the network?
- Yes, in packet 3 in clear text :: There is only an encrypted time.
- Yes, as a hash in packet 1 :: Packet 1 contains only the name.
- Only with the wrong attempt in packet 9 :: This too is only an encrypted time.
+ No, nowhere
= It only served as the key for encrypting the time.


%% docker-ssh-jump | Docker: one door, a key, a tunnel | 45 | docker, terminal, browser
You build an inner network that nobody can reach directly, and a jump host in front of it.
@steps
1. In an empty folder: `ssh-keygen -t ed25519 -f labkey -N ""`. This key is only for the lab, so it has no passphrase.
2. A file `Dockerfile` with five lines: `FROM alpine:3.25.1`, `RUN apk add --no-cache openssh && ssh-keygen -A && mkdir -p /root/.ssh`, `COPY labkey.pub /root/.ssh/authorized_keys`, `RUN chmod 700 /root/.ssh && chmod 600 /root/.ssh/authorized_keys`, `CMD ["/usr/sbin/sshd","-D","-e","-o","AllowTcpForwarding=yes","-o","PasswordAuthentication=no"]`.
3. `docker build -t labssh .`, then `docker network create --internal inner`. “Internal” means: no way in or out.
4. Inside: `docker run -d --name srv --network inner labssh` and `docker run -d --name web --network inner nginx:1.30.9-alpine`.
5. The door: `docker run -d --name jump -p 127.0.0.1:2222:22 labssh`, then `docker network connect inner jump`.
6. A file `cfg`: `Host *`, `User root`, `IdentityFile ./labkey`, `UserKnownHostsFile ./known`, then `Host jump`, `HostName 127.0.0.1`, `Port 2222`, then `Host srv`, `ProxyJump jump`, each on its own line.
7. `ssh -F cfg srv hostname`. You pass through the jump host, and the answer comes from `srv`. Look at `docker logs jump` and `docker logs srv`: what does each of them see?
8. Tunnel: `ssh -F cfg -N -L 8080:web:80 jump`, and open `http://localhost:8080`. End it with Ctrl+C and reload the page.
9. Provoke the warning: `docker rm -f jump`, build with `docker build --no-cache -t labssh .`, repeat step 5 and then step 7. Read the message to the end.
10. Clean up: `docker rm -f jump srv web`, `docker network rm inner`, and delete the folder with the key.
@plain Nobody gets to the inner rooms directly. All go through the lobby, and the lobby keeps no keys. || In the bank, the vault has no door to the street. You are led there through the hall.
@proof `docker logs jump` and `docker logs srv` from step 7, and the message from step 9.
* Two logins from different addresses ~~ Accepted publickey for root from (\S+) port[\s\S]*Accepted publickey for root from (?!\1 )\S+ port
* The warning about the changed key ~~ REMOTE HOST IDENTIFICATION HAS CHANGED
@quiz
? In step 7, where is the private key?
- On the jump host, which uses it for you :: Look there: only the public part exists.
+ Only in your folder
- On both servers :: They contain only `authorized_keys`.
- In the file `known` :: This contains the host keys of the servers.
= Both logins are made by your own computer.
? Why does `http://localhost:8080` lead to a server that your computer cannot reach?
- Docker publishes the port of `web` :: It was started without `-p`.
- The browser goes to the address of `web` :: It has no route there.
- The network `inner` opens for SSH :: It stays closed.
+ The jump host makes the connection
= Your end of the tunnel listens locally, the other end dials from the jump host.
? Step 9 ends with “Host key verification failed”. What was the real reason here?
+ The server was rebuilt
- Your key is no longer accepted :: The login is not even reached.
- Somebody listens in on the tunnel :: This time you know who it was.
- The port 2222 is wrong :: A server has answered there.
= You know it, because you did it. On a real server, you would first have to ask.


%% docker-own-ca | Docker: your own CA and an incomplete chain | 50 | docker, terminal
All commands from step 2 on run in one container, so you need no OpenSSL on your computer.
@steps
1. `docker run -it --rm --name ca nginx:1.30.9-alpine sh`, and inside `apk add openssl curl`, `mkdir /ca && cd /ca`.
2. The root: `openssl req -x509 -newkey rsa:2048 -nodes -keyout root.key -out root.pem -days 3650 -subj "/CN=Lab Root"`.
3. The intermediate: `openssl req -newkey rsa:2048 -nodes -keyout inter.key -out inter.csr -subj "/CN=Lab Issuing CA"`, `echo "basicConstraints=critical,CA:TRUE" > i.ext`, `openssl x509 -req -in inter.csr -CA root.pem -CAkey root.key -CAcreateserial -days 1825 -extfile i.ext -out inter.pem`.
4. The leaf: `openssl req -newkey rsa:2048 -nodes -keyout web.key -out web.csr -subj "/CN=www.firm.test"`, `echo "subjectAltName=DNS:www.firm.test" > w.ext`, `openssl x509 -req -in web.csr -CA inter.pem -CAkey inter.key -CAcreateserial -days 90 -extfile w.ext -out web.pem`.
5. Server with only the leaf: `cp web.pem use.pem`, `echo 'server { listen 443 ssl; server_name www.firm.test; ssl_certificate /ca/use.pem; ssl_certificate_key /ca/web.key; location / { return 200 "hello\n"; } }' > /etc/nginx/conf.d/lab.conf`, `echo "127.0.0.1 www.firm.test shop.firm.test" >> /etc/hosts`, `nginx`.
6. `curl --cacert root.pem https://www.firm.test/`, then `echo | openssl s_client -connect www.firm.test:443 -servername www.firm.test -CAfile root.pem`. Which lines are shown under *Certificate chain*?
7. `cat web.pem inter.pem > use.pem` and ask once more. Nothing has changed yet. Then `nginx -t && nginx -s reload` and ask again.
8. Three further faults: `curl --cacert root.pem https://shop.firm.test/`, then the same page without `--cacert`, then a wrong key: `openssl genrsa -out web.key 2048 && nginx -t`.
9. `exit` removes everything, including the keys of your CA.
@plain You are all three yourself: the office that vouches, the office that signs, and the shop that shows the paper. Then you leave out one paper. || Take one picture out of a comic strip: each remaining one is genuine, but the story no longer makes sense.
@proof The output of steps 7 and 8.
* The server sends the intermediate certificate ~~ ^1 s:CN ?= ?Lab Issuing CA
* The chain is complete ~~ Verify return code: 0 \(ok\)
* The wrong name is refused ~~ no alternative certificate subject name matches target host ?name
* The wrong key is noticed ~~ key values mismatch
@quiz
? In step 7, the file is already correct and curl still fails. Why?
- The order in the file is wrong :: Leaf first, then intermediate, is right.
- curl has stored the old answer :: It starts fresh each time.
- The root is missing in the file :: It is not needed there.
+ nginx has not read it yet
= Only the reload brings it into memory.
?match Assign the message to the cause.
+ unable to get local issuer certificate -> Intermediate missing or root unknown
+ no alternative certificate subject name matches -> Name not in the SAN
+ key values mismatch -> Key and certificate do not belong together
= The first two come from the client, the third from the server itself.
? After step 8, you run `nginx -s reload` in spite of the failed test. What do visitors notice?
+ Nothing, the old configuration stays
- The page is down immediately :: This would happen on a restart.
- They get the page without encryption :: nginx never changes to this by itself.
- They see a warning about the key :: The new key is not in use at all.
= That is why this mistake is often only noticed weeks later, at the next restart.


%% docker-honest-check | Docker: a health check that lies | 40 | docker, browser
Three web servers, one of them broken. First the load balancer does not notice it, then it does.
@steps
1. Three files, `w1.conf`, `w2.conf`, `w3.conf`. The first: `server { listen 80; location / { return 200 "W1\n"; } }`, the second the same with `W2`.
2. The third one is broken: `server { listen 80; location / { return 500 "W3 broken\n"; } }`. It still accepts connections.
3. `docker network create pool`, then for each: `docker run -d --name w1 --network pool -v "${PWD}/w1.conf:/etc/nginx/conf.d/default.conf:ro" nginx:1.30.9-alpine`.
4. A file `haproxy.cfg`, each on its own line: `defaults`, `mode http`, `timeout connect 3s`, `timeout client 30s`, `timeout server 30s`, `frontend web`, `bind :8080`, `default_backend pool`, `backend pool`, `balance roundrobin`, `default-server check inter 1s fall 3 rise 2`, `server w1 w1:80`, `server w2 w2:80`, `server w3 w3:80`.
5. `docker run -d --name lb --network pool -p 8080:8080 -v "${PWD}/haproxy.cfg:/usr/local/etc/haproxy/haproxy.cfg:ro" haproxy:2.8.35-alpine`.
6. Call `http://localhost:8080` nine times and count the answers.
7. Add the line `option httpchk GET /` below `balance`, run `docker restart lb`, wait five seconds and count again. Then read `docker logs lb`.
8. `docker stop w1 w2`, wait and call the page once more. Who is answering now?
9. Clean up: `docker rm -f lb w1 w2 w3`, `docker network rm pool`.
@plain Whoever only asks “are you there?” hears “yes” from the ill as well. || The class register says “present”, although the pupil is asleep at the desk.
@proof The output of steps 6, 7 and 8, with `docker logs lb`.
* At first the broken server answers too ~~ ^W3 broken$
* The load balancer takes it out ~~ Server pool/w3 is DOWN, reason: Layer7 wrong status, code: 500
* With nobody left, it answers itself ~~ 503 Service Unavailable
@quiz
?input How many of the nine requests fail in step 6?
+ 3
= In turn: every third one goes to W3.
? Why does the first check report W3 as healthy?
- It asks too rarely :: It asks every second.
+ The port accepts connections
- HAProxy regards 500 as a success :: It has not read any code yet.
- It needs three failures first :: There has not been a single one.
= Without `httpchk`, only the TCP connection counts.
? In step 8, the browser shows 503. Who has written this page?
- W3, which is the last one left :: Its answer would be 500 and “W3 broken”.
- Docker, as containers are missing :: Docker writes no web pages.
- The browser itself :: It has received an answer.
+ The load balancer
= “No server is available to handle this request.”

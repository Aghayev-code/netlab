%% web-services | Web Services | HTTP from version 1.1 to 3.
== http-exchange | Reading an HTTP exchange | 13
@goals
- Read requests and responses line by line
- Assign status codes to the responsible side
- Use curl as a diagnostic tool
@terms
- Method: what should be done (GET, POST, PUT, DELETE, HEAD)
- Header: additional information line of a request or response
- Status code: three-digit result
- Idempotent: repeating it does not change the result further
@theory
### Text with a fixed structure
```
GET /menu?day=mon HTTP/1.1            ← method, path, version
Host: www.canteen.test                ← which website?
Accept: text/html
Cookie: session=8f3a…
                                      ← empty line: end of the headers
HTTP/1.1 200 OK                       ← version, status
Content-Type: text/html; charset=utf-8
Content-Length: 5120
Cache-Control: max-age=300
Set-Cookie: lang=en; Secure; HttpOnly

<!doctype html>…                      ← content
```

HTTP is **stateless**: each request stands alone. A login only “persists” because the browser sends a cookie each time.
### Methods
**GET** reads and must not change anything. **POST** creates or triggers something, and repeating it may order twice. **PUT** replaces, **DELETE** deletes; both are idempotent, i.e. they can be safely repeated. Load balancers and proxies rely on this: they repeat a failed GET, but not a POST.
### Status codes: who has to act?
| Class | Meaning | Typical | Who? |
|---|---|---|---|
| 2xx | success | 200, 204 | – |
| 3xx | look elsewhere | 301 permanent, 302 temporary, 304 unchanged | client follows |
| 4xx | request faulty | 400, 401 not logged in, 403 forbidden, 404 not found, 429 too many | client |
| 5xx | server failed | 500 program error, 502 bad answer from behind, 503 overloaded, 504 no answer from behind | operator |

For network people, **502 and 504** are the most interesting: a proxy or load balancer *in front* works, the server *behind it* does not. You have reached something, only not the application.
### curl
```
curl -v  https://www.canteen.test/          show headers and TLS
curl -I  …                                  only headers (HEAD)
curl -o /dev/null -w "%{http_code} %{time_connect} %{time_starttransfer} %{time_total}\n" …
curl --resolve www.canteen.test:443:203.0.113.8 https://www.canteen.test/   test a certain server
```

::capture id=web | A complete request in a recording. Filter for http and compare the headers.
@example 504 is not “the Internet”
Users see “504 Gateway Timeout” when they open the time recording. The help desk checks the cable and Wi-Fi. However, a 504 is an *answer*: DNS, network and TLS up to the proxy all work. The proxy waited 60 seconds for the application behind it. There a database query was hanging. The number at the top of the page would have directed the ticket to the right team immediately.
@check
? A page delivers 502. What do you know for certain?
+ A server in front was reached, but received no usable answer from the one behind
- The client has no network
- DNS does not work
- The page does not exist
= Look between the proxy and the application.
? Which request must a proxy not simply repeat?
+ POST /order
- GET /menu
- HEAD /
- DELETE /cart/7
= It could trigger the action twice.
? What does 401 mean compared with 403?
+ 401: not logged in; 403: logged in, but not permitted
- Both are identical
- 401: server error; 403: network error
- 401: page has moved
= The first can be solved by logging in.
@practice Request and response | capture id=web filter="http"
Select the HTTP packets.
? What status does the server report?
+ 200
- 301
- 404
- 500
= Success.
? Which method does the client use?
+ GET
- POST
- PUT
- HEAD
= A simple page request.

== versions-and-hosts | HTTP versions, virtual hosts and certificates | 13
@goals
- Compare HTTP/1.1, 2 and 3 by connections and delays
- Explain how a server selects site and certificate
- Find certificate errors with several sites
@terms
- Persistent connection: several requests over one TCP connection
- Multiplexing: several requests simultaneously in one connection
- Head-of-line blocking: one lost piece stops everything behind it
- SNI: Server Name Indication, name in the TLS handshake
- Virtual host: one of several websites on a server
@theory
### Three generations
| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Year | 1997 | 2015 | 2022 |
| Transport | TCP | TCP | **QUIC (UDP 443)** |
| Parallel requests | up to 6 connections per host | many in one connection | many in one connection |
| Header | text | binary, compressed | binary, compressed |
| Packet loss | stops one connection | stops **all** streams | stops only the stream affected |

Set-up times until the first request (TLS 1.3), in round trips: TCP + TLS = 2; QUIC = 1; QUIC with a known server = 0. With an RTT of 100 ms, that is 200 ms compared with 100 or 0.

With 40 small pictures at 100 ms RTT: HTTP/1.1 with six connections needs seven rounds, at least 700 ms. HTTP/2 requests all at once: about 100 ms plus transfer.

If UDP 443 is blocked, browsers fall back to HTTP/2. Nobody notices, it is only a little slower.
### Many sites, one address
The server at 203.0.113.8 runs three websites. How does it know which is meant?

- **HTTP**: the header `Host: www.canteen.test`.
- **HTTPS**: the certificate must be shown *before* any HTTP header can be read. That is why the browser already says the name in the TLS handshake: **SNI**.

If there is no site with this name, the server takes the **default**, usually the first one configured, along with *its* certificate. The browser then reports “certificate is valid for another name”.
### A certificate is valid for names
The list is in the **SAN** field: `www.canteen.test, canteen.test`. A wildcard `*.canteen.test` covers *one* level: `www.canteen.test` yes, `a.b.canteen.test` no, `canteen.test` itself no.

```
openssl s_client -connect 203.0.113.8:443 -servername www.canteen.test </dev/null | openssl x509 -noout -subject -ext subjectAltName -dates
```

Test with and without `-servername`: this shows what the default is.
@example The renewal that never arrived
A certificate is renewed automatically every 60 days. On day 91, all browsers report an error anyway. In the directory lies the new, valid certificate. The web server had loaded the old one into its memory 91 days ago and had never been told to reload it. One line after the renewal (`reload`) was missing. Monitoring should therefore check the certificate **over the network**, not the file.
@check
? What improves with HTTP/3 compared with HTTP/2 on a line with packet loss?
+ A lost packet only stops the stream concerned
- No more packets are lost
- Pictures become smaller
- DNS is no longer necessary
= QUIC streams are independent.
? How does a server select the right certificate among several?
+ By the server name (SNI) in the TLS handshake
- By the Host header
- By the client’s IP address
- By the cookie
= The Host header only comes later, encrypted.
? For which name is a certificate for *.firm.test valid?
+ shop.firm.test
- firm.test
- a.shop.firm.test
- firm.test.com
= Exactly one level.
? A page works over TCP 443 even though UDP 443 is blocked. Why?
+ The browser falls back to HTTP/2 over TCP
- UDP is never used
- The firewall translates UDP to TCP
- HTTP/3 also uses TCP
= The fallback is automatic.

== challenge | Challenge: the wrong certificate | 11
@text
One server, 203.0.113.8, three sites. www.garden.test shows a certificate error. Findings:

```
Configuration
  site 1: name www.bakery.test   cert A   SAN: www.bakery.test, bakery.test
  site 2: name www.florist.test  cert B   SAN: www.florist.test
  site 3: name garden.test       cert C   SAN: garden.test, www.garden.test

DNS: www.bakery.test, www.florist.test, garden.test, www.garden.test → 203.0.113.8

openssl … -servername www.garden.test   → subject: www.bakery.test
openssl … -servername garden.test       → subject: garden.test
openssl … (without -servername)         → subject: www.bakery.test
```
@quiz
? Why does www.garden.test get certificate A?
+ No site is configured with this name, so the default answers
- Certificate C has expired
- DNS points to the wrong server
- SNI is not supported by the browser
= Site 3 only knows garden.test.
? Is a new certificate required?
+ No, C already contains www.garden.test
- Yes, a wildcard
- Yes, one per name
- Yes, since A is wrong
= Only the server configuration is incomplete.
? What is the repair?
+ Add www.garden.test as a further name of site 3 and reload
- Delete site 1
- Change the DNS record
- Restart the clients
= Then SNI matches.
? What would visitors see if they ignored the warning?
+ The bakery’s page
- The garden’s page
- An empty page
- A 504
= The default site answers for unknown names.
? A fourth site, shop.florist.test, is added. Which statement is right?
+ Certificate B does not cover it
- B covers all subdomains
- It automatically receives a certificate
- It needs its own IP address
= Only the names in the SAN list count.

%% mail-services | Mail Services | From sender to mailbox.
== smtp-dialogue | SMTP step by step | 12
@goals
- Conduct a mail dialogue by hand
- Distinguish envelope and letter
- Interpret answer codes
@terms
- SMTP: Simple Mail Transfer Protocol
- MTA: Mail Transfer Agent, server that passes on mail
- Envelope: MAIL FROM and RCPT TO, relevant for delivery
- STARTTLS: switching to encryption in an existing connection
- Open relay: server that forwards mail for anyone
@theory
### A polite conversation
::seq id=smtp | Follow a mail from the sender to the mailbox. Also try a server that is not listed in SPF.

```
S: 220 mx1.firm.test ESMTP
C: EHLO mail.partner.test
S: 250-mx1.firm.test   250-SIZE 52428800   250 STARTTLS
C: STARTTLS                       … from here encrypted
C: MAIL FROM:<jo@partner.test>
S: 250 OK
C: RCPT TO:<anna@firm.test>
S: 250 OK
C: DATA
S: 354 End with <CRLF>.<CRLF>
C: From: Jo <jo@partner.test>
C: To: anna@firm.test
C: Subject: Offer
C:
C: Hello Anna, …
C: .
S: 250 queued as 4F2A91
```
### Envelope and letter
**MAIL FROM / RCPT TO** are the envelope; only they decide on delivery. **From: / To:** in the text are the letterhead, what the user sees. Both can differ. This is why blind copies work (Bcc is only in the envelope), and that is why the letterhead can be forged. SPF checks the envelope, DMARC demands agreement with the letterhead.
### Codes
| Code | Meaning | Reaction of the sender |
|---|---|---|
| 2xx | accepted | done; the receiving server is now responsible |
| 3xx | go on | send the text |
| 4xx | temporary | keep, try later |
| 5xx | permanent | back to the sender with an error message |

`250 queued` is the moment when responsibility changes hands. If your log shows a 250 from the other side, the mail is **no longer your problem**: the search continues over there, with the queue number.
### Not everyone may do everything
A server accepts mail for **its own** domains from anyone, and mail to **foreign** domains only from logged-in users. If this rule is missing, it is an *open relay*, will be used for spam within hours and ends up on every block list.
@example “We never received your mail”
The customer claims that no mail has arrived. Your own log says: `status=sent (250 2.0.0 queued as 7C1D220)`. With this line, the date and the queue number, the customer’s administrator finds the mail in a minute: it lies in quarantine because of an attached ZIP file. Without the number, two companies would have spent days suspecting each other.
@check
? What decides to which mailbox a mail is delivered?
+ RCPT TO in the envelope
- To: in the header
- The subject
- The Message-ID
= The letterhead is only text.
? The other server answered “250 queued”. Who is now responsible for the mail?
+ The receiving server
- The sender
- The DNS server
- Both
= It has confirmed acceptance.
? What does an answer 451 cause?
+ The sending server keeps the mail and tries again later
- Immediate return to the sender
- Deletion
- A change of the MX record
= 4xx is temporary.

== mailboxes-and-queues | Submission, mailboxes and queues | 12
@goals
- Assign ports and protocols to tasks
- Read a queue and bounce messages
- Compare IMAP and POP3
@terms
- Submission: handing over mail by a user’s program, with login
- IMAP: mailbox remains on the server and is synchronised
- POP3: mail is collected and usually deleted from the server
- Bounce: message that delivery has finally failed
@theory
### Who uses which port?
| Task | Protocol | Port |
|---|---|---|
| Server → server | SMTP | **25** |
| Program → own server | Submission | **587** (STARTTLS) or **465** (TLS) |
| Reading the mailbox | IMAP | **993** (TLS), 143 |
| Collecting mail | POP3 | **995** (TLS), 110 |

Port 25 is only for servers. Many providers block it on home connections, against spam from infected PCs. Hence the classic: “I can receive but not send” → the program is set to 25 instead of 587.

**IMAP** suits several devices: read on the phone, marked as read on the laptop. **POP3** loads the mail onto *one* device; if its hard disk fails, everything is gone. Large providers today often use web interfaces of their own, but the roles are the same.
### The queue
```
Queue ID    Size   Arrival           Sender / recipient
7C1D220     5120   Mon 09:12:04      jo@partner.test
            (connect to mx.slow.test[198.51.100.9]:25: Connection timed out)
                                      info@slow.test
9A30E11   880211   Mon 09:30:51      news@partner.test
            (host mx.big.test said: 421 4.7.0 Too many connections)
                                      carl@big.test
```

First entry: the other server does not answer. Is the network to blame? Do other destinations work? Second: the other side throttles; patience, send more slowly.

A **growing queue** is one of the best alarm signals for mail: either the line is dead, a large recipient refuses, or a hijacked account sends spam.
### Reading bounces
| Message | Meaning |
|---|---|
| `550 5.1.1 User unknown` | typing error, mailbox deleted |
| `552 5.2.2 Mailbox full` | recipient must tidy up |
| `552 5.3.4 Message too big` | attachment too large |
| `550 5.7.1 … blocked` | block list or policy |
| `554 5.4.6 Too many hops` | forwarding loop |

Always read the *text* after the code, it often contains a link with an explanation.
@example 40,000 mails overnight
On Monday morning, the queue contains 40,000 mails, all from `sales3@firm.test`, to strangers in twelve countries. The password had been guessed. The administrator blocks the account, empties the queue specifically for this sender and changes the password. The company’s address is on two block lists nevertheless; it takes three days to be removed. Since then: a limit of 200 mails per hour and user, and an alarm at a queue length of 500.
@check
?match Assign the ports.
+ 25 -> Between servers
+ 587 -> Program hands over mail with login
+ 993 -> Reading a mailbox with IMAP over TLS
+ 995 -> Collecting with POP3 over TLS
= Every role has its own port.
? A user can receive but not send from home. What do you check?
+ Whether the program uses port 587 or 465 instead of 25
- The MX record
- The IMAP folder
- The screen resolution
= Providers often block 25.
? A mail bounces with “5.4.6 Too many hops”. What happened?
+ Two servers forward the mail to each other
- The recipient is on holiday
- The attachment is too large
- The password is wrong
= A forwarding loop.

== challenge | Challenge: a mail gets lost | 12
@text
Ella (ella@school.test) sent a mail to office@council.test at 10:02. It has not arrived. Logs (all clocks synchronised):

```
submit.school.test
10:02:11 3F1: from=<ella@school.test> size=18440 login=ella
10:02:12 3F1: to=<office@council.test> relay=out.school.test:25 status=sent (250 ok 8B7)

out.school.test
10:02:12 8B7: from=<ella@school.test> client=submit.school.test
10:02:43 8B7: to=<office@council.test> relay=none status=deferred (connect to mx1.council.test:25: timed out)
10:02:44 8B7: to=<office@council.test> relay=mx2.council.test:25 status=sent (250 queued as C90)

mx2.council.test
10:02:44 C90: from=<ella@school.test> client=out.school.test
10:02:45 C90: spam score 2.1 (limit 5.0) passed
10:02:45 C90: to=<office@council.test> relay=mail.council.test:25 status=deferred (452 4.3.1 Insufficient disk space)
```
@quiz
?order Follow the mail.
+ submit.school.test
+ out.school.test
+ mx2.council.test
= mail.council.test has not accepted it yet.
? Where is the mail now?
+ In the queue of mx2.council.test
- On Ella’s PC
- In the spam folder
- Lost
= Deferred there with a 4xx error.
? What is the cause?
+ The mailbox server of council.test has no storage space
- SPF fails
- mx1 is off
- Ella’s password is wrong
= 452 Insufficient disk space.
? What does the timeout at mx1 tell you?
+ A second problem, but the second MX has compensated for it
- The cause of the loss
- Nothing, it is normal
- That DNS is wrong
= Report it too: redundancy is currently missing.
? What does the school need to do?
+ Nothing technical; inform the council, the mail will arrive as soon as there is space
- Send it again ten times
- Delete the queue
- Change the MX of council.test
= mx2 repeats automatically.

%% file-services | File Services | Shared storage over the network.
== protocols | SMB, NFS and the FTP family | 13
@goals
- Compare the authentication of SMB and NFS
- Choose a secure method for transferring files
- Derive firewall rules from the way FTP works
@terms
- SMB: Server Message Block, file sharing in the Windows world, TCP 445
- NFS: Network File System, Unix world, TCP 2049
- SFTP: file transfer within SSH, TCP 22
- FTPS: FTP with TLS
@theory
### Two worlds of file shares
| | SMB 3 | NFS 4 |
|---|---|---|
| Port | TCP 445 | TCP 2049 |
| Who is checked? | the **user** (Kerberos or password) | traditionally the **host**, the user ID is believed; with Kerberos the user |
| Encryption | can be switched on per share | with Kerberos (krb5p) or TLS |
| Typical | `\\files\sales` | `files:/export/sales` |

The old model of NFS is dangerous in the wrong environment: the server trusts the client’s statement “I am user 1001”. Whoever controls a permitted computer can be anyone.

**Never** make SMB accessible from the Internet. The worms WannaCry and NotPetya spread in 2017 through precisely this port. SMB **version 1** must be off.

Effective permission on Windows = the *stricter* of share permission and file permission. The usual approach: share “everyone: change”, and regulate everything in the file system.
### Transferring instead of sharing
| | Port | Encrypted | Firewall |
|---|---|---|---|
| FTP active | 21, data from server port 20 to the client | no | server connects **to the client**: fails |
| FTP passive | 21, data to a high port on the server | no | port range on the server must be open |
| FTPS | 21 or 990 + port range | TLS | as with FTP; helpers are blind |
| **SFTP** | 22 | SSH | **one port, finished** |
| HTTPS upload | 443 | TLS | one port |

SFTP and FTPS have only the letters in common. SFTP is not FTP, but a part of SSH. For new systems: SFTP with keys, or HTTPS.

FTP itself transmits passwords in readable form. It still lives in machines, scanners and old interfaces. If it cannot be replaced: isolated VLAN, own password, no other rights.
@example The scanner that sends in clear text
A multifunction device stores scans by FTP on the file server, using the account `administrator`, “because it worked then”. In a capture during a routine check, user name and password are readable in packets 4 and 6. Every employee could have recorded them. The device also supports SMB 3 with its own account that may only write to one folder. Conversion time: ten minutes.
@check
? Which port do you open for SFTP?
+ TCP 22
- TCP 21
- TCP 990
- TCP 20 and 21
= Part of SSH.
? Why does active FTP fail behind NAT on the client side?
+ The server opens the data connection to the client
- The password is encrypted
- Port 21 is always blocked
- FTP uses UDP
= From outside to inside, without an entry.
? What does classic NFS without Kerberos believe?
+ The user ID stated by the client computer
- Nothing without a password
- The MAC address
- The DNS suffix
= Therefore only for trusted hosts.
? Share permission: read. File permission: full access. What applies over the network?
+ Read
- Full access
- No access
- It depends on the port
= The stricter one.

== wan-performance | File shares over long distances | 11
@goals
- Calculate waiting times from round trips
- Explain why more bandwidth does not help
- Compare solutions for branches
@terms
- Chatty protocol: many small questions and answers instead of a few large ones
- Compound request: several operations in one packet
- Locking: preventing two people from overwriting the same file
@theory
### It’s not the bandwidth
Opening a document on a file share means: connect, look up folder, check permissions, open, read attributes, read the first block, set a lock … easily **100 to 500 round trips**, as programs often work through them one after another.

| | LAN 0.5 ms | WAN 40 ms | WAN 90 ms |
|---|---|---|---|
| 200 round trips | 0.1 s | 8 s | **18 s** |
| Transfer 5 MB at 100 Mbit/s | 0.4 s | 0.4 s | 0.4 s |

Doubling the line to 200 Mbit/s saves 0.2 of 18.4 seconds. That is why the usual reflex “we need more bandwidth” is useless here.

SMB 2 and 3 have reduced the problem: *compound requests*, reading ahead with several open requests at once, caching directories (*leases*). But many programs still open files in small steps.

::transfer size=5 rate=100 rtt=90 | Change the RTT and the rate. Notice which one matters.
### What helps?
| Solution | Idea | Suitable for |
|---|---|---|
| **Remote desktop** | program runs next to the file, only pictures travel | large files, databases |
| **Synchronisation** | copy locally, compare in the background | office documents; beware of conflicts |
| **Cache in the branch** | second access is local | many people, same files |
| **Web application** | purpose-built for the distance | documents, collaboration |
| Local server with replication | independent of the line | large branches |

The question to ask first: do *several* people work on the *same* file simultaneously? Then locking is needed, and synchronisation alone produces “Copy of … (conflict)”.
@example 1 Gbit/s and no improvement
A design office in Lisbon opens drawings from the server in Hamburg (RTT 45 ms). Opening takes 70 seconds. The line is increased from 100 Mbit/s to 1 Gbit/s for 600 € a month. Opening: 66 seconds. The program reads in 1,400 small steps, 1,400 × 45 ms = 63 s. After switching to remote workstations in Hamburg, opening takes 3 seconds, and the line could be reduced again.
@check
?input A program needs 300 sequential round trips at an RTT of 60 ms. How many seconds is the waiting time?
+ 18
= 300 × 0.06 s.
? The line is doubled from 100 to 200 Mbit/s. What happens to this waiting time?
+ Nothing
- It halves
- It doubles
- It disappears
= Latency remains.
? Five people edit the same large CAD drawings from another continent. What do you recommend?
+ Remote desktops next to the server
- More bandwidth
- FTP
- E-mail with attachments
= Only pictures of the screen travel, and locking works.

== challenge | Challenge: a branch 90 milliseconds away | 11
@text
Branch in Singapore, 14 people, RTT to headquarters 90 ms, line 200 Mbit/s with 12 % use.

- **Office documents** (average 2 MB): each opens in 15–20 s
- **Accounting program**: runs on the PC, database file on the file share, booking takes 40 s
- **Video archive**: one person fetches 20 GB once a month
- **Scanner**: sends by FTP to headquarters, fails since the new firewall
@quiz
? What limits the opening of documents?
+ Round trips × latency
- Bandwidth
- The hard disk in the server
- DNS
= The line is at 12 %.
? What suits the accounting program?
+ Remote desktop at headquarters
- Synchronising the database file :: Several users at once would destroy it.
- More bandwidth
- SFTP
= The program must run next to its data.
? And the office documents?
+ Synchronisation or a document platform with web access
- A database
- Active FTP
- A second firewall
= Local copy, comparison in the background.
?input The video archive: 20 GB at 160 Mbit/s effective. How many seconds does it take (1 GB = 1,000 MB)?
+ 1000
+ 1,000
= 160,000 Mbit / 160 Mbit/s: 17 minutes. Bandwidth counts here, and it is sufficient.
? What is the best repair for the scanner?
+ Change to SFTP or HTTPS
- Open all high ports
- Switch off the firewall
- A longer cable
= One port, encrypted.

%% time-services | Time Synchronisation | Everyone needs the same clock.
== ntp | NTP: strata, offset and good sources | 12
@goals
- Explain stratum and offset
- Set up a time hierarchy in a company
- Read the output of a time client
@terms
- NTP: Network Time Protocol, UDP 123
- Stratum: distance from the reference clock; 1 is directly connected
- Offset: difference between own clock and source
- Drift: how much a clock gains or loses per day
@theory
### Clocks drift
A quartz crystal in a PC deviates by about 1 to 5 seconds a day. After three months, that is several minutes. NTP corrects this, usually to within a few milliseconds.

- **Stratum 0**: atomic clock, satellite receiver
- **Stratum 1**: server directly connected to it
- **Stratum 2**: asks stratum 1, etc. 16 means “not synchronised”
### How can you measure over a slow line?
The client notes four times: request sent (T1), arrived at the server (T2), answer sent (T3), answer arrived (T4).

```
offset = ((T2 − T1) + (T3 − T4)) / 2
delay  = (T4 − T1) − (T3 − T2)

T1 = 10:00:00.000   T2 = 10:00:00.130   T3 = 10:00:00.131   T4 = 10:00:00.061
offset = (130 + 70) / 2 = 100 ms        delay = 61 − 1 = 60 ms
```

So the client’s clock is 100 ms slow. The formula assumes that both directions take the same time; if they do not, half the difference remains as an error.
### In the company
- Two or three **internal servers** obtain time from at least **four** external sources. With one source you believe everything; with two you do not know which is right; from three on, a wrong one can be outvoted, from four on, one may also fail.
- All other devices ask only the internal ones. Distribute the address by DHCP (option 42) or DNS.
- In a Windows domain, PCs follow the domain controllers. Only the *top one* (PDC emulator) gets its time from NTP.
- Virtual machines: *either* NTP *or* the host’s time, not both.

```
$ chronyc sources
^* ntp1.firm.test     2   6   377   31    +0.4ms
^+ ntp2.firm.test     2   6   377   40    -0.2ms
^x ntp.old.test       2   6   377   35    +3601s
```

`*` = chosen, `+` = good, `x` = wrong clock, ignored. 377 (octal) means: the last eight queries were all answered. The third one is off by exactly one hour plus one second: someone set the time zone wrongly there.
@example Two sources, no truth
An administrator enters two time servers. One morning, half of the servers are 17 minutes ahead. One of the two sources had a defective receiver. With two sources that contradict each other, the clients had no way of deciding who was right. With four sources, the outlier would have been marked with `x`, and nobody would have noticed anything except the monitoring.
@check
? What does stratum 3 say?
+ The server gets its time over two intermediate stages from a reference clock server
- It is three seconds off
- It has three sources
- It is the third fastest
= Distance, not accuracy.
? Why are two time sources a bad choice?
+ If they contradict each other, you cannot decide which is right
- NTP permits only one
- They disturb each other
- It costs twice as much
= Better four.
?input T1=0, T2=50, T3=50, T4=40 (ms). What is the offset in ms?
+ 30
= (50 + 10) / 2.

== wrong-time | Effects of wrong time, and precision | 11
@goals
- Attribute puzzling faults to wrong time
- Convert between time zones and UTC
- Judge when PTP is needed
@terms
- UTC: coordinated world time, without time zone and summer time
- Kerberos skew: permitted deviation, 5 minutes by default
- PTP: Precision Time Protocol, IEEE 1588, below a microsecond
@theory
### Strange faults with a common cause
| Symptom | Because |
|---|---|
| Domain login fails, password is right | Kerberos accepts at most **5 minutes** of deviation |
| “Certificate not yet valid” / “expired” on *all* sites | client’s clock is in the wrong year |
| One-time codes are always wrong | they change every 30 seconds |
| VPN with certificates fails after a power failure | the router without a battery starts in 1970 or 2000 |
| DNSSEC: SERVFAIL everywhere | signatures have a period of validity |
| Database cluster falls apart, backups run at night at noon | order and timers |
| Logs contradict each other | see below |

If the *password is right* and nevertheless rejected, look at the clock. It takes three seconds.
### A chicken-and-egg problem
A device without a battery-backed clock starts in the year 2000. It is to fetch the time from `time.example`, for which it needs DNS over TLS, for which it needs a valid certificate, for which it needs the right time. Remedy: enter at least one time server by IP address.
### Logs
Record in **UTC**, or with an offset: `2026-05-04T14:22:10+02:00`. “14:22” alone is useless as soon as two sites or a time change are involved: in autumn, 02:30 happens **twice**.
### When milliseconds are not enough
**PTP** measures in hardware, on the network card and in every switch, and reaches less than a microsecond. It is needed by:

- mobile radio stations (1.5 µs)
- electricity substations, measurement technology
- stock-exchange trading, with statutory requirements
- professional audio and video over IP

All switches on the path must take part. For offices, NTP is completely sufficient.
@example Monday, 7:58, nobody can log in
After a power failure at the weekend, all PCs report “wrong user name or password”. The passwords are right. The domain controller, a virtual machine, had adopted the clock of its host during start-up, whose battery was empty: 1 January 2020. After setting the time (`w32tm /resync`), everyone can log in. The search took 70 minutes because the error message pointed in the wrong direction.
@check
? A domain login fails although the password is right. PC 14:09, server 14:02. What is the cause?
+ The deviation exceeds the 5 minutes permitted by Kerberos
- The password has expired
- DNS caching
- The gateway is wrong
= Seven minutes.
? Every HTTPS site reports an invalid certificate on one PC. What do you check first?
+ Its date and time
- All web servers
- The switch
- The keyboard
= All certificates cannot be broken at the same time.
? For which application do you need PTP?
+ Synchronising mobile radio stations
- Office PCs
- Mail servers
- Time recording at the door
= Microseconds.

== challenge | Challenge: an incident with wrong clocks | 12
@text
A server was reached by a foreign party. You compare the clocks at **15:00:00 UTC**:

| Device | Displays | Time zone of the log |
|---|---|---|
| Firewall | 15:00:00 | UTC |
| Switch | 17:03:00 | local (UTC+2) |
| Server | 14:52:00 | UTC |
| DHCP | 16:00:00 | supposed to be local (UTC+2) |

Log entries:
```
Firewall 12:41:10  permit 198.51.100.66 → SRV:22
Server   12:33:30  login accepted for “backup” from 198.51.100.66
Switch   14:47:00  port fa0/7 up
DHCP     13:45:00  lease 10.1.1.77 to unknown device
Server   12:39:00  file copied to 10.1.1.77
```
@quiz
?input By how many minutes is the switch’s clock wrong?
+ 3
= 17:03 − 2 h = 15:03.
?input What was the real time (UTC, hh:mm:ss) of the login on the server?
+ 12:41:30
= 12:33:30 + 8 minutes.
?input What is the real time (UTC, hh:mm) of the switch entry?
+ 12:44
= 14:47 − 2 h − 3 min.
? The DHCP server shows 16:00 at 15:00 UTC, though it should be 17:00. What is the real time of its entry (UTC)?
+ 12:45
- 11:45
- 13:45
- 14:45
= Its display is one hour ahead of UTC: 13:45 − 1 h.
?order Put the events in the right order.
+ Firewall permits the connection
+ Login on the server
+ Port fa0/7 comes up
+ Lease for the unknown device
+ File copied to 10.1.1.77
= 12:41:10, 12:41:30, 12:44, 12:45, 12:47.
? What does the order suggest?
+ Someone in the building connected a device shortly after the login from outside
- The switch is defective
- The attack came through DHCP
- Nothing, it is a coincidence with certainty
= A lead, not proof. Without corrected clocks it would not have been visible.

%% directory-services | Directory and Authentication | One identity for everything.
== ldap-kerberos | LDAP and Kerberos | 13
@goals
- Read a distinguished name
- Follow a Kerberos ticket
- Distinguish directory and authentication
@terms
- Directory: hierarchical database of users, groups and devices
- DN: Distinguished Name, unique path of an entry
- LDAP: query protocol, TCP 389, with TLS 636
- Ticket: proof, limited in time, that someone has authenticated
@theory
### A directory is a tree
```
dc=firm,dc=test
 ├ ou=people
 │   ├ uid=anna   cn: Anna Berg   mail: anna@firm.test   memberOf: sales
 │   └ uid=ben
 └ ou=groups
     └ cn=sales
```

The **DN** is read from the leaf to the root: `uid=anna,ou=people,dc=firm,dc=test`. An application asks, for example: base `ou=people,dc=firm,dc=test`, filter `(&(uid=anna)(memberOf=cn=sales,ou=groups,dc=firm,dc=test))`.

A programme checks a password by **bind**: it logs in to the directory *as this user*. Over port 389 without TLS, the password travels in clear text. So use **LDAPS (636)** or STARTTLS.
### Kerberos: prove yourself once
Kerberos (port 88) avoids passwords on the network altogether. Three parties: client, service, and in the middle the **KDC** (in Active Directory: the domain controller).

1. **Morning**: Anna’s PC proves to the KDC that it knows her password, by encrypting the *current time* with a key derived from it. It gets a **TGT** (ticket-granting ticket), valid for about 10 hours.
2. **Opening the file share**: the PC shows the TGT and asks for a ticket for `cifs/files.firm.test`.
3. The KDC issues a **service ticket**, encrypted with the *service’s* key.
4. The PC shows it to the file server. This can decrypt it and knows: this is Anna, confirmed by the KDC. It does not need to ask anyone.

Anna only typed her password once. That is *single sign-on*.
### Three prerequisites, three sources of error
- **Time**: at most 5 minutes of deviation.
- **DNS**: clients find the KDC by SRV records.
- **Names**: the ticket applies to a *name*. If you access by `\\10.1.0.20` instead of `\\files`, there is no Kerberos ticket, and Windows falls back to the older, weaker NTLM.
@example Works by IP address, not by name
After replacing the file server, access by name fails, by IP address it works. Everyone suspects DNS, but the name resolves correctly. By name, the PC uses Kerberos; the ticket is encrypted with the key of the *old* computer account, and the new server cannot decrypt it. By address, NTLM is used, which does not need this. After registering the service name for the new account, it works. “Works by IP” is not always DNS.
@check
? Which part of uid=anna,ou=people,dc=firm,dc=test names the organisational unit?
+ ou=people
- uid=anna
- dc=firm
- dc=test
= Organisational unit.
?order Put the Kerberos steps in order.
+ The client proves itself to the KDC and receives a TGT
+ The client requests a ticket for the file server
+ The KDC issues the service ticket
+ The client presents the ticket to the file server
= The file server does not need to ask the KDC.
? Which conditions must be met for Kerberos? Choose all that apply.
+ Clocks agree to within 5 minutes
+ DNS works
+ Access is by name
- Client and server are in the same VLAN
= The network path is irrelevant as long as port 88 is reachable.

== radius-tacacs | RADIUS and TACACS+ | 11
@goals
- Choose the protocol for network access and administration
- Use groups instead of individual rights
- Provide for the failure of the central server
@terms
- AAA: Authentication, Authorisation, Accounting
- RADIUS: UDP 1812/1813, for access to the network
- TACACS+: TCP 49, for administration of devices
- Fallback account: local account in case the server is unreachable
@theory
### Three questions
**Authentication**: who are you? **Authorisation**: what may you do? **Accounting**: what did you do?

| | RADIUS | TACACS+ |
|---|---|---|
| Transport | UDP 1812, 1813 | TCP 49 |
| Encrypts | only the password (RadSec: everything, by TLS) | entire content (old method; new version with TLS) |
| Authentication and authorisation | together in one answer | separate |
| Per command | no | **yes** |
| Typical | Wi-Fi, 802.1X, VPN | logging in to switches and routers |

::seq id=dot1x | The switch asks the RADIUS server. Try the case of rejected credentials.

RADIUS can return attributes: “accept, and **VLAN 30**”. This is how the network assigns people to segments, no matter where they connect. TACACS+ asks about *every command*: the trainee may use `show`, but not `reload`.
### Rights belong to groups
Do not grant “Anna may configure switches” but “members of *net-admins* may …”. If Anna changes department, you change one group membership, not forty devices.
### What happens if the server fails?
Then nobody can log in to a switch, precisely when something is broken. Therefore:

- **Two** servers at different locations.
- A **local account** that only applies if no server *answers* (not: if the server refuses). Password long, unique per device, in the safe.
- Test this case: block the path and log in.

```
aaa authentication login default group tacacs+ local
```

The order says: first TACACS+, and *only without an answer* local.
@example Twenty devices, one password, four departures
A company uses the same password on all 20 network devices. In five years, four administrators have left; it was never changed, “because then you’d have to touch 20 devices”. After introducing central login, each person has their own account. When the next one leaves, one tick suffices. And the first look into the accounting log answers a question that had been unsolved for two years: who switches off port 14 every Friday.
@check
? Which protocol can permit or refuse individual commands on a router?
+ TACACS+
- RADIUS
- LDAP
- DHCP
= Authorisation separate from login.
? When should the local fallback account apply?
+ If no AAA server answers
- If the server refuses the password
- Always in parallel
- Never
= Otherwise a rejected person could try the local one.
? What is suitable for logging in to Wi-Fi with 802.1X?
+ RADIUS
- TACACS+
- SNMP
- SMTP
= Access to the network.

== challenge | Challenge: twenty devices, one login | 11
@text
Starting point: 20 switches and routers at two sites, all with the local password `Netz2019`. Five administrators, two trainees, one external service provider (only site B, only on weekdays). A Windows domain with groups exists. The sites are connected by VPN.
@quiz
? Which protocol do you choose for the logins?
+ TACACS+ connected to the domain’s groups
- FTP
- A new shared password
- 802.1X
= Rights per command and accounting.
?sort Assign the rights.
+ All commands: Administrators
+ Only show commands: Trainees
+ Restricted to site B, with time limits: Service provider
= Groups, not persons.
? Where do the servers stand?
+ One at each site
- Both at site A
- One at the provider
- One is enough
= If the VPN fails, site B must be able to log in.
? What happens to the local password?
+ A unique, long one per device, in the safe, only without an AAA answer
- It is deleted completely
- It stays Netz2019
- It is handed to all users
= The emergency exit remains, but not the shared key.
? What do you test before you switch over all 20 devices?
+ One device: normal login, refusal, failure of both servers, with a second open session
- Nothing, it is standard
- Only the login of the administrator
- The speed of the ports
= The open session saves you if you have locked yourself out.

%% remote-access | Remote Access Services | Working from a distance.
== ssh-in-depth | SSH in depth | 13
@goals
- Use key pairs instead of passwords
- Work through a jump host
- Explain the three kinds of port forwarding
@terms
- SSH: Secure Shell, TCP 22
- Key pair: private key (stays with you) and public key (goes on the server)
- Host key: identity of the server
- Jump host: computer through which you reach others
@theory
### Who are you, and who am I?
On the first connection, SSH shows the fingerprint of the server:

```
The authenticity of host 'srv1 (10.1.0.20)' can't be established.
ED25519 key fingerprint is SHA256:9fK2…
```

Compare it with a trustworthy source. Later, if the key changes, SSH warns loudly: `REMOTE HOST IDENTIFICATION HAS CHANGED!` Either the server was reinstalled, or someone is in between. Do not simply delete the line; ask first.
### Keys instead of passwords
```
ssh-keygen -t ed25519                         create a pair
ssh-copy-id anna@srv1                         public part onto the server
PasswordAuthentication no                     afterwards on the server
```

The server sends a task that can only be solved with the *private* key. The key never leaves your computer; there is nothing to guess and nothing to steal on the server. Protect it with a passphrase, or keep it on a hardware token.
### Jump hosts
Servers in the internal network should not be accessible directly. **One** machine is hardened, monitored and the only entrance:

```
ssh -J anna@jump.firm.test anna@10.1.0.20
```

The connection to 10.1.0.20 is encrypted *end to end*; the jump host only passes it on. Your private key does not have to lie on it (and must not).
### Forwarding
| Form | Command | Meaning |
|---|---|---|
| Local | `-L 8080:10.1.0.30:80` | my port 8080 leads to 10.1.0.30:80, seen from the server |
| Remote | `-R 9000:localhost:3000` | port 9000 on the server leads to me |
| Dynamic | `-D 1080` | SOCKS proxy: browser through the server |

Useful for a web interface on a device you cannot reach directly. But also a hole in the concept: `-R` opens a way *inwards* past the firewall. On jump hosts, only permit what is needed.
@example The warning nobody read
For days, administrators see the warning about a changed host key on a switch and delete the line “because that helps”. Nobody asks why. The reason was harmless this time: the switch had been replaced. In the following penetration test, a tester places a device in between; the same administrator deletes the line again and types the password into the tester’s laptop. Host keys are now published centrally, and a warning means: stop.
@check
? Which part of the key pair is stored on the server?
+ The public key
- The private key
- Both
- The passphrase
= The private one never leaves your device.
? SSH warns that the host key has changed. What do you do?
+ Find out why before you connect
- Delete the line and continue
- Enter the password twice
- Use Telnet
= It could be a man in the middle.
? ssh -L 8443:10.1.0.9:443 jump. What do you open in the browser?
+ https://localhost:8443
- https://10.1.0.9:8443
- https://jump:443
- http://localhost:22
= The local end of the tunnel.

== desktops-and-zero-trust | Remote desktops and zero trust | 12
@goals
- Protect remote desktops
- Compare VPN, bastion host and zero-trust access
- Name minimum requirements for every remote access
@terms
- RDP: Remote Desktop Protocol, TCP/UDP 3389
- Gateway: accepts RDP inside HTTPS and checks the login beforehand
- Zero Trust: no trust merely because of the network location
- MFA: Multi-Factor Authentication
@theory
### RDP on the Internet
A port 3389 open to the Internet is found within minutes and tried around the clock with password lists. Stolen or guessed RDP logins have been among the most frequent entry points for ransomware for years. **Never publish RDP or VNC directly.** Another port changes nothing.

VNC often has only an 8-character password and no encryption at all. Only use it inside a VPN or SSH tunnel.
### Three protected ways
| | VPN | Bastion / gateway | Zero-trust access |
|---|---|---|---|
| Idea | the device becomes part of the network | one door for certain targets | each application checked individually |
| User gets | network access (can be restricted) | a session on a target | exactly this application |
| Infected home PC | is in your network | only sees the screen | sees only the application |
| Open to the outside | VPN port | HTTPS or SSH | often nothing, the connector dials *out* |
| Suited to | many applications, old protocols | administrators, service providers | web applications, many different users |

**Zero trust** is not a product but a principle: *who* (user, MFA) on *which device* (managed, updated) wants to go to *what*, now? The network from which the request comes is not proof. “Inside = good” is no longer valid.
### Minimum requirements for every method
1. **MFA**, without exception, including for the managing director and the service provider.
2. Personal accounts; no `support` with a password shared by six people.
3. Rights only for what is needed, with an end date for external parties.
4. Lockout or delay after failed attempts.
5. **Logging** of who connected when to what, and someone who looks at it.
6. Updates of the gateway within days: it is exposed to the whole world.
@example The heating engineer’s access
The maintenance company for the heating has a VPN account `heating`, set up in 2017, password known to all technicians, no MFA, full access to 10.0.0.0/8. In 2024, someone logs in with it on a Sunday night. It was not a technician. Now each technician has their own account at a bastion host, sees only the controller’s interface, access is activated on request for four hours, and the session is recorded.
@check
? What protects RDP on a different port, such as 33890?
+ Practically nothing, scanners find it anyway
- It is just as secure as a VPN
- It encrypts the password
- It prevents brute force
= Less noise in the log, no protection.
? What does an attacker see from an infected home PC that is connected by an ordinary VPN without restrictions?
+ The company network
- Only the screen of one server
- Nothing
- Only the mail
= Restrict the VPN by rules.
? What is the core of zero trust?
+ Each access is checked, regardless of the network it comes from
- Nobody receives access
- There are no more passwords
- All servers are in the cloud
= Who, with which device, to what.

== challenge | Challenge: one door instead of three | 22
@lab bastion-host

%% load-balancing | Load Balancing in Depth | Sharing work intelligently.
== layers-and-algorithms | Layer 4, layer 7 and algorithms | 12
@goals
- Choose between layer 4 and layer 7
- Compare distribution algorithms
- Explain what the server sees of the client
@terms
- VIP: virtual IP address that clients address
- Pool: servers behind it
- Layer 4 balancing: decision by address and port
- Layer 7 balancing: decision by content (name, path, cookie)
@theory
### Two depths of insight
| | Layer 4 | Layer 7 |
|---|---|---|
| Sees | addresses, ports | names, paths, headers, cookies |
| TLS | passes through | **ends here** |
| Can do | any TCP/UDP protocol | `/api` to group A, `/img` to group B; repeat; compress |
| Effort | small, very fast | larger |
| Example | databases, mail, games | websites, APIs |

Layer 7 needs the certificate, since otherwise it sees nothing. In return, you manage it in *one* place instead of on twelve servers.
### Algorithms
- **Round robin**: one after another. Good for equal servers and short requests.
- **Weighted**: a stronger server gets more.
- **Least connections**: to the one with the least work. Good for connections of very different length.
- **Hash** of the source address: the same client always reaches the same server.
- **Two random choices**: draw two at random, take the less busy one. Astonishingly good for very large systems.

Example: three servers, one is slowly dying: it answers each request with an error *within 1 ms*. With *least connections* it always has the fewest, and gets **almost all** requests. A black hole. Health checks must recognise errors, not only connections.
### Who was the client?
In proxy mode, the server sees the **load balancer’s** address. All logs, limits and locks per address become useless. Remedies:

- HTTP: header `X-Forwarded-For: 198.51.100.9`. Only believe it if it comes from *your* load balancer, as anyone can write it.
- Other protocols: *PROXY protocol*, an additional line at the start.
- **Direct Server Return**: the reply goes from the server directly to the client, past the load balancer. Very fast, only layer 4.
@example Everyone locked out after three errors
A login page blocks an address for 15 minutes after ten failed attempts. After introducing a load balancer, the *whole country* is suddenly locked out: the application sees only one address, 10.0.0.5, and someone has mistyped ten times. The application must read `X-Forwarded-For`, and only from 10.0.0.5. Until then the lock was disabled, which the log noticed the next night.
@check
? Requests to /api and /shop are to go to different servers. Which layer?
+ Layer 7
- Layer 4
- Layer 2
- Layer 3
= The path is only visible in HTTP.
? Connections last from one second to three hours. Which algorithm is suitable?
+ Least connections
- Round robin
- Random without a check
- Alphabetical
= Otherwise long connections pile up on one server.
? The server log only shows 10.0.0.5. What is missing?
+ Evaluation of X-Forwarded-For
- A DNS record
- A certificate
- A default gateway
= The load balancer is the direct partner.

== persistence-health-global | Persistence, health checks and distribution worldwide | 13
@goals
- Design checks that detect real failures
- Remove a server without loss
- Compare DNS-based and anycast distribution
@terms
- Persistence: a user stays with the same server
- Health check: regular test whether a server can work
- Draining: no new connections, let existing ones finish
- GSLB: Global Server Load Balancing
@theory
### Persistence: a crutch
A shopping basket in the memory of server 2 is not on server 3. The solution: tie the user to server 2 by a **cookie** (layer 7) or source address (layer 4). Disadvantages: uneven load, and if server 2 fails, the baskets are gone. Better: store the state **outside**, in a shared database or cache. Then any server can handle any request.

Source address as a criterion is bad with NAT and mobile clients: 3,000 employees behind one address all land on one server.
### Health checks: how deep?
| Test | Detects | Overlooks |
|---|---|---|
| ping | server switched off | crashed web server |
| TCP connect to 443 | service not running | application delivers 500 |
| `GET /health` = 200 | application running | database unreachable |
| `GET /ready` checks dependencies | real operational readiness | – |

But be careful: if *all* servers report “not ready” because the shared database has hiccuped, the load balancer removes **all**. Define: with fewer than half of them healthy, continue to use everyone (*panic mode*).

Values: every 5 s, down after 3 failures, up after 2 successes. That means: up to 15 seconds of errors. Too strict causes *flapping*.
### Maintenance without anyone noticing
1. **Drain** server 2: no new sessions.
2. Wait until existing connections have ended (with an upper limit, e.g. 30 min).
3. Maintenance. Test *directly*, past the load balancer.
4. Take it back, at first with little load (*slow start*), as its cache is empty.
### Worldwide
- **DNS** gives each user the address of the closest site. Coarse: decides by the location of the *resolver*, and failover lasts as long as the TTL.
- **Anycast**: one address, announced from everywhere. BGP finds the closest, failover in seconds. Used by CDNs and DNS.

Often both are combined. And the hardest problem remains: the **data** must be at both sites.
@example Healthy, but useless
A shop shows errors for every third customer. All three servers are “green”. The check was a TCP connect to port 443: the web server accepts connections, but behind it the application has lost its database connection. After changing it to `GET /ready`, which carries out a small database query, the server is removed after 15 seconds. The fault itself existed for hours; what was lacking was the honest question.
@check
? Which health check recognises that the application cannot reach its database?
+ GET on a page that performs a database query
- ping
- TCP connect
- DNS query
= Test the function that users need.
?order Take a server out for maintenance.
+ Drain
+ Wait for existing sessions to end
+ Carry out maintenance and test directly
+ Return it with slowly increasing load
= Nobody notices anything.
? Why is it better to store sessions in a shared cache than in the server’s memory?
+ Any server can take over, even in case of failure
- It is always faster
- It saves certificates
- The load balancer becomes unnecessary
= Persistence is no longer needed.

== challenge | Challenge: maintenance without losing a session | 11
@text
Shop: load balancer (layer 7) in front of W1, W2, W3. Shopping baskets are in the memory of each server; persistence by cookie. Capacity: 400 requests/s per server. Current load: 750 requests/s. Longest session: 40 minutes. The health check is a TCP connect every 10 s, down after 6 failures. W2 has to be updated **today**.
@quiz
? Can the other two bear the load?
+ Yes, 800 against 750, but with hardly any reserve
- No
- Yes, easily
- Cannot be calculated
= So better at a quieter time.
? What happens if you simply switch W2 off now?
+ Up to 60 seconds of errors for a third, and their baskets are lost
- Nothing
- Everyone is logged out
- The load balancer copies the baskets
= 6 × 10 s until it is recognised.
? How do you proceed?
+ In the evening: drain W2, wait 40 minutes, update, test directly, take back slowly
- Reboot W2 at noon
- Reboot the load balancer
- Update all three simultaneously
= No session ends prematurely.
? Which change makes this unnecessary in future?
+ Baskets in a shared store
- A longer cookie
- More RAM in W2
- DNS round robin
= Then any server can continue any session.
? What do you improve in the health check?
+ HTTP request to a readiness page, every 5 s, down after 3
- Only ping, every minute
- Switch it off
- Down after the first failure
= Faster and more honest, without flapping.

%% proxy-cdn | Proxies, Caches and CDNs | Bringing content closer.
== proxies | Forward and reverse proxies | 11
@goals
- Distinguish the two directions
- Choose between explicit and transparent operation
- Judge TLS inspection
@terms
- Forward proxy: stands in front of clients, represents them to the outside
- Reverse proxy: stands in front of servers, represents them to clients
- Transparent proxy: traffic is redirected without the client’s settings
- TLS inspection: the proxy opens encrypted connections
@theory
### On whose side does it stand?
```
employee → [forward proxy] → Internet           protects and controls clients
visitor  → [reverse proxy] → your web servers   protects and relieves servers
```

**Forward proxy**: filters categories, logs, permits certain groups, hides the client address. The browser must know about it: by policy, by PAC file (a small script that decides per URL) or by automatic discovery (WPAD, which has security issues).

**Reverse proxy**: one entrance for many servers. Ends TLS, distributes by name and path, caches, protects against malformed requests, hides the internal structure. Load balancer, reverse proxy and web application firewall are often one product with different functions switched on.
### Explicit or transparent?
With an **explicit** proxy, the browser says `CONNECT www.example.test:443`. The proxy knows the *name* and can decide, even without decrypting. Client-side DNS is not even necessary for external names.

With a **transparent** one, the router redirects packets. No setting on the client, but: problems with login, HTTP/3 and certificates. More maintenance than it appears.
### Looking into TLS
To check contents for malware, the proxy must act as a man in the middle: it issues its *own* certificate for each site. This only works on devices that trust the company CA. Consider:

- Legal and trust: banking, health and private matters must be **excluded**, staff must be informed.
- Apps with certificate pinning fail.
- The proxy becomes the most valuable target in the building: it sees *everything*.
- If the proxy itself checks server certificates badly, everyone is *less* secure than before.

Many companies nowadays rely on protection on the end device instead, which sees the content anyway.
@example The update that could not get through
After introducing a forward proxy, a program no longer updates. The browser works. The program ignores the system’s proxy settings and tries to connect directly, which the firewall blocks. In its log: `connect timed out`. Options: teach the program the proxy (`HTTPS_PROXY`), or a rule for exactly this destination. “Browser works, program does not” is the typical signature of proxies.
@check
? Which proxy ends TLS for your company’s public website?
+ A reverse proxy
- A forward proxy
- A DNS forwarder
- A DHCP relay
= It stands in front of the servers.
? The browser works, another program has no network access. The company uses an explicit proxy. What do you suspect?
+ The program does not use the proxy settings
- DNS is broken
- The cable is loose
- The gateway is wrong
= It tries the direct way.
? What is a prerequisite for TLS inspection?
+ The clients trust the CA of the proxy
- The websites agree
- HTTP/3 is active
- The server sends its private key
= Otherwise every page shows a certificate error.

== caching-and-cdn | Cache headers and CDNs | 13
@goals
- Control what is stored and for how long
- Explain how users reach the nearest node
- Avoid storing private content
@terms
- Cache-Control: header that regulates storage
- ETag: fingerprint of a version
- Edge node: CDN server close to the user
- Hit ratio: proportion of requests answered from the cache
@theory
### The server decides
| Header | Meaning |
|---|---|
| `Cache-Control: max-age=600` | everyone may keep it for 10 minutes |
| `s-maxage=86400` | deviating value for shared caches (CDN) |
| `private` | only the user’s browser, no shared cache |
| `no-store` | do not store at all |
| `no-cache` | store, but ask *before every* use |
| `ETag: "a81f"` | fingerprint; the client later asks “still a81f?” → **304**, without content |
| `Vary: Accept-Encoding` | store a separate version per value of this header |

`no-cache` does **not** mean “do not store”; this is the most misunderstood name on the web.

The best practice for files: put the version **in the name** (`app.4f81c2.js`) and permit `max-age=31536000, immutable`. A new version gets a new name; nobody ever has to delete a cache. Only the HTML page itself has a short time.
### The dangerous mistake
A page “My account” is delivered with `Cache-Control: public, max-age=300`. The CDN stores Anna’s page, and Ben receives it. That has happened to well-known companies. Personal content always: `private, no-store`.
### CDN
A Content Delivery Network has nodes in hundreds of cities. The user in Sydney no longer fetches the picture from Frankfurt (RTT 280 ms), but from Sydney (5 ms).

How do they find the node? By **DNS** (the CNAME of your site leads to the CDN, which returns an address close by) or **anycast**.

Dynamic pages also benefit: TCP and TLS set-up takes place with the *nearby* node, which keeps open connections to the origin. Instead of three round trips of 280 ms, only one remains.

In addition, the CDN absorbs attacks. The price: another party sees the traffic, and if it fails, half of the web is gone.
@example From 4.1 to 1.6 seconds
A Berlin shop loads in 4.1 s in São Paulo (RTT 210 ms). Set-up: DNS, TCP, TLS 1.3 = 3 × 210 ms, HTML 210 ms, then CSS, scripts and 30 pictures in several rounds. With a CDN: set-up with the node in São Paulo (8 ms), files from the cache there, only the HTML from Berlin. 1.6 s. The hit ratio is 94 %, so the server in Berlin suddenly has only a sixteenth of the requests.
@check
? Which header suits a bank statement page?
+ Cache-Control: private, no-store
- Cache-Control: public, max-age=600
- Cache-Control: no-cache
- No header is needed
= Nobody should keep it, not even on the hard disk.
? What does no-cache mean?
+ It may be stored but must be checked before each use
- It must not be stored
- It is never outdated
- Only the CDN may store it
= no-store forbids storing.
? How do you publish a new version of a script with a storage time of one year?
+ Give the file a new name
- Ask all users to clear their cache
- Wait a year
- Change the IP address
= The HTML page refers to the new name.
?input The hit ratio is 95 %. 20,000 requests per second arrive at the CDN. How many reach your server?
+ 1000
+ 1,000
= 5 %.

== challenge | Challenge: halve the loading time | 11
@text
www.tours.test is hosted in Vienna. Users in Auckland (RTT 270 ms) complain. Measurement there:

```
DNS                      30 ms
TCP                     270 ms
TLS 1.2                 540 ms   (2 round trips)
HTML: wait              430 ms   (270 network + 160 server)
CSS + 2 scripts         540 ms   Cache-Control: no-store
24 pictures, HTTP/1.1  1080 ms   Cache-Control: no-store
Total                  2890 ms
```
@quiz
?input How many milliseconds are pure server time?
+ 160
= The server is not the problem.
? What does a server twice as fast bring?
+ About 80 ms
- 1,445 ms
- 540 ms
- Nothing at all
= Less than 3 %.
? What does changing from TLS 1.2 to 1.3 save on a first visit?
+ 270 ms
- 540 ms
- 30 ms
- 0 ms
= One round trip instead of two.
? Which measures bring the most? Choose all that apply.
+ CDN with a node in Auckland
+ Cache headers for CSS, scripts and pictures
+ HTTP/2 or 3
- More RAM in Vienna
= All three attack the round trips.
? With a CDN (RTT to the node 5 ms): DNS 30, TCP 5, TLS 1.3 5, HTML 435, CSS and scripts 10, pictures 15. New total?
+ 500 ms
- 1,445 ms
- 1,000 ms
- 270 ms
= Less than a fifth.
? What must be excluded from shared storage?
+ Booking and account pages
- The logo
- The style sheet
- The pictures of the destinations
= Personal content: private, no-store.

%% voice-video | Voice and Video Services | When milliseconds count.
== sip-rtp-codecs | SIP, RTP and codecs | 13
@goals
- Separate signalling and media
- Calculate the bandwidth of a call
- Compare codecs
@terms
- SIP: Session Initiation Protocol, sets up calls, port 5060/5061
- RTP: Real-time Transport Protocol, carries voice over UDP
- Codec: method for encoding voice
- Packetisation: how many milliseconds of voice per packet
@theory
### Two separate conversations
```
Phone A → SIP server → Phone B     INVITE “call from 200, voice to 10.5.1.31:16400, codecs …”
Phone B → SIP server → Phone A     180 Ringing, 200 OK “voice to 10.5.2.44:17000”
Phone A ⇄ Phone B                  RTP directly, 50 packets per second in each direction
Phone A →                          BYE
```

SIP looks like HTTP: text, status codes (200, 404, 486 Busy, 503). It goes through the server. **RTP** usually goes *directly* between the phones, by UDP: a lost packet would be useless later anyway.

Encrypted: SIP over TLS (5061) and SRTP.
### Calculating bandwidth
Voice codec G.711: 64 kbit/s, 20 ms per packet, thus 50 packets per second with 160 bytes of voice each. In addition, per packet:

| Header | Bytes |
|---|---|
| RTP | 12 |
| UDP | 8 |
| IPv4 | 20 |
| Ethernet with VLAN tag, FCS | 22 |

```
160 + 12 + 8 + 20 = 200 bytes × 50 × 8 = 80 kbit/s   (IP level)
+ Ethernet:         222 bytes × 50 × 8 = 88.8 kbit/s
```

**Per direction.** G.729 needs only 8 kbit/s of voice: 20 + 40 = 60 bytes → 24 kbit/s at IP level. The headers are twice as large as the voice.

| Codec | Voice | IP level | Quality |
|---|---|---|---|
| G.711 | 64 | 80 kbit/s | telephone |
| G.729 | 8 | 24 kbit/s | somewhat worse |
| G.722 | 64 | 80 kbit/s | HD voice |
| Opus | 6–510, adaptive | about 40–60 | very good, copes with loss |

Video: 720p about 1.5, 1080p about 3–4 Mbit/s. Screen sharing: little, but in bursts.
@example Half as many calls as expected
A company calculates for G.729 with 8 kbit/s: “1 Mbit/s is enough for 125 calls.” At about 40, voices start to break up. In reality, each call needs 24 kbit/s at IP level, plus the header of the leased line, plus SIP and other traffic. 1,000 / 24 = 41. Someone had only read the number in the codec’s name, not the packets.
@check
?input How many kbit/s does a G.711 call need per direction at IP level?
+ 80
= 200 bytes × 50 × 8.
? Which protocol carries the voice itself?
+ RTP over UDP
- SIP over TCP
- HTTP
- RTSP over TCP
= SIP only sets up and terminates.
? Why UDP rather than TCP for voice?
+ A packet repeated later would come too late
- TCP is encrypted
- UDP is free of charge
- UDP never loses packets
= Rather a gap than a delay.

== quality | Quality: delay, jitter, loss | 12
@goals
- Interpret MOS, jitter and loss
- Name the task of the jitter buffer
- Assign symptoms to causes
@terms
- MOS: Mean Opinion Score, 1 (bad) to 5 (excellent)
- Jitter: variation of the delay
- Jitter buffer: small store that evens out variations
- DSCP EF: marking for voice packets
@theory
### Three enemies
| Value | Good | Critical | What you hear |
|---|---|---|---|
| **Delay** (one way) | < 150 ms | > 250 ms | people interrupt each other |
| **Jitter** | < 20 ms | > 40 ms | chopped, metallic |
| **Loss** | < 0.5 % | > 2 % | gaps, missing syllables |

**MOS** summarises everything: 4.4 is the maximum for G.711, 4.0 good, below 3.6 people complain, below 3 nobody wants to make calls.
### Where does the time go?
Encoding 20 ms (one packet must first be full), sending, line 5 ms per 1,000 km, queues, **jitter buffer** 40 ms, playback. An additional 100 ms by mobile radio on both sides.

The jitter buffer holds packets back so that latecomers fit in again. Large buffer: fewer gaps, more delay. It cannot conjure up time: whatever arrives after its turn is thrown away and counts as *loss*, even though the network delivered it.
### Assigning symptoms
- **Everyone, at peak times**: line full, no QoS. Look at the queue at the edge.
- **One person, in Wi-Fi**: radio conditions, roaming.
- **One direction**: that direction’s line (often the upload), or NAT.
- **Echo**: almost always the loudspeaker and microphone at the *other* end.
- **Silence after exactly 30 s or 15 min**: SIP timers, NAT timeout, firewall.
### Protection
Voice gets **priority** in the network: marking **DSCP EF (46)**, in the switch and at the router a preferred queue, limited to about a third of the line. How this works is shown in the module Advanced Networking. The most important thing: priority only helps where there is *congestion*, and only if the device that is congested knows about it, i.e. on your side of the internet line.
@example Only when the backup runs
At 17:00 every day, calls become choppy for 40 minutes. Measured values: loss 3 %, jitter 55 ms, delay 380 ms in the outgoing direction. In the incoming one, everything is fine. The off-site backup starts at 17:00 and fills the 20 Mbit/s upload; the router’s buffer is up to 300 ms deep. Limiting the backup to 15 Mbit/s and preferring EF: MOS rises from 2.6 to 4.3, the backup takes 12 minutes longer.
@check
? The delay is 40 ms, loss 0.1 %, jitter 60 ms. What do users hear?
+ Chopped, uneven voice
- An echo only
- Nothing noticeable
- Long pauses before the reply
= Jitter is the culprit.
? A packet arrives 90 ms late with a jitter buffer of 60 ms. What happens?
+ It is discarded and counts as lost
- It is played later
- It is requested again
- The buffer grows without limit
= Its turn is over.
? Calls are only bad when large uploads are running. Where do you intervene?
+ At the queue towards the internet line, with priority and limits
- At the phone’s loudspeaker
- In DNS
- At the SIP password
= That is where the congestion is.

== challenge | Challenge: forty calls on one line | 11
@text
A call centre with 40 simultaneous calls (G.711, 20 ms) is to be connected through a line with symmetrical bandwidth. Voice may use at most 33 % of it. In addition, the 40 PCs need 20 Mbit/s for data in the busiest hour. The provider offers 10, 20, 50 and 100 Mbit/s.
@quiz
?input How many kbit/s do 40 calls need per direction at IP level?
+ 3200
+ 3,200
= 40 × 80.
?input How large must the line be at least so that this is 33 % (in Mbit/s, rounded to one decimal place)?
+ 9.7
= 3.2 / 0.33.
? Which line do you choose?
+ 50 Mbit/s
- 10 Mbit/s
- 20 Mbit/s
- 100 Mbit/s
= 3.2 + 20 = 23.2 Mbit/s plus reserve. Voice alone would fit in 10.
? How much would be saved for voice with G.729 (24 kbit/s)?
+ 2,240 kbit/s
- 56 kbit/s
- 3,000 kbit/s
- 960 kbit/s
= 40 × 56. On a 50 Mbit/s line that is hardly worth the loss in quality.
? Which marking do the voice packets receive?
+ EF (46)
- 0 (best effort)
- CS1 (background)
- VLAN 1
= Expedited forwarding.
? Before going live, you measure: delay 35 ms, jitter 4 ms, loss 0 %. At midday with 40 calls: loss 2.5 %. What is the first suspicion?
+ Prioritisation is missing or ineffective under load
- The codec is defective
- The line is too long
- The phones are too old
= Without load everything is good, with load it is not.

%% service-operations | Running Services Reliably | Ports are only the beginning.
== dependencies-slo | Dependencies and service level objectives | 12
@goals
- Draw a map of dependencies
- Formulate measurable goals
- Calculate an error budget
@terms
- Dependency: service without which another does not work
- SLI: Service Level Indicator, measured value
- SLO: Service Level Objective, target for it
- SLA: agreement with a customer, with consequences
- Error budget: permitted amount of failure
@theory
### Who needs whom?
```
user login → domain controller → DNS → (time!)
website    → web server → database → storage
           → login service → domain controller
           → DNS, certificates
everything → switch → power
```

Such maps bring surprises to light: the documentation is on the server that has failed. The monitoring sends alarms by the mail server that it monitors. The virtual machine host looks for its storage by name, but the DNS server runs *on* it.

Look for **circles**. They work for years, until everything is off at once.

Method: switch a service off *in thought* and ask what still works after ten minutes, after a day (caches, leases, tickets expire).
### Measurable instead of “stable”
- **SLI**: “proportion of requests to the shop answered without errors within 500 ms”
- **SLO**: “99.9 % over 30 days”
- **SLA**: “below 99.5 % the customer gets 10 % back”

Measure from the *user’s point of view*, not “CPU below 80 %”.
### The error budget
99.9 % of 30 days = 43.2 minutes per month may be lost.

| SLO | per 30 days |
|---|---|
| 99 % | 7.2 h |
| 99.9 % | 43 min |
| 99.95 % | 22 min |
| 99.99 % | 4.3 min |

The budget turns an argument into a calculation: is there still some left? Then changes may be made. Used up? Then stability first. 100 % is not a sensible goal: it would forbid any change and cannot be noticed by the user, whose own Wi-Fi fails more often.
@example Alarm by mail that the mail server is down
A mail server fails on Friday evening. The monitoring recognises it after one minute and sends a mail. It is delivered on Monday morning, together with 340 others, after the first employee has restarted the server. Since then, critical alarms go by text message over a separate mobile connection, and the monitoring itself is monitored by an external service.
@check
?input How many minutes of failure does an SLO of 99.9 % permit in 30 days (one decimal place)?
+ 43.2
= 43,200 minutes × 0.001.
? Which SLI reflects the user’s experience?
+ Proportion of successful requests under 500 ms
- CPU load of the server
- Free hard disk space
- Number of employees
= Internal values explain, but do not say whether users are suffering.
? The host for virtual machines finds its storage by a DNS name, and the DNS server is a virtual machine on it. What is that?
+ A circular dependency
- Redundancy
- An error budget
- Load balancing
= After a power failure, nothing starts.

== migration-retirement | Migrating and retiring services | 11
@goals
- Plan a move with a way back
- Find hidden users before switching off
- Retire a service properly
@terms
- Parallel operation: old and new run simultaneously
- Scream test: switching off temporarily to see who complains
- Decommissioning: orderly retirement
@theory
### Moving
1. **Inventory**: who uses the service? Not from memory: evaluate logs, flow data, firewall counters for *at least a month*. Month-end and annual jobs only show themselves rarely.
2. **Lower the TTL** (see DNS).
3. Set up **the new one**, test in parallel, with real data.
4. **Switch over**: small group first, then everyone. Defined criteria for cancelling: “If X is not running by 22:00, we go back.”
5. **Observe** the old one: who still comes?
6. Decide on the **point of no return**: from when on do new data only exist in the new system?

Addresses in configurations are the most common obstacle. Whoever always used **names** changes one DNS record. Whoever entered 10.1.0.20 in 60 scanners has a long week.
### Retiring
Before switching off:

- Logs evaluated, remaining users contacted
- **Scream test**: disconnect the network cable (not: delete), wait two weeks, including a month-end
- Final backup, *test restoring it*, observe retention obligations
- Then: remove DNS records, firewall rules, monitoring, certificates, accounts, licences, documentation

The last point is often forgotten. A DNS record pointing to a returned cloud address can be taken over by the next tenant (*subdomain takeover*). A forgotten firewall rule for 10.1.0.20 applies to whatever gets this address next.
### Communicate
What changes, when, for whom, what to do in case of problems, whom to call. Before, during, after. A user who has been informed reports a fault; one who has not reports “everything is broken”.
@example The server under the desk
“Nobody uses this any more.” The old FTP server is switched off on 12 March. On 31 March, the payroll for 900 employees fails: a job transfers a file to the bank once a month. The firewall counter would have shown it: three connections in 90 days, always at the end of the month. As only the cable had been unplugged and nothing deleted, the server was running again within five minutes. The migration then took place in April, calmly.
@check
? How do you find out reliably who still uses an old server?
+ By evaluating logs and connections for at least one month
- By asking the most experienced colleague
- By switching it off and deleting it immediately
- From the documentation
= Memory and documentation are incomplete.
? What belongs to the retirement in addition to switching off? Choose all that apply.
+ Removing DNS records
+ Removing firewall rules
+ Testing the last backup
- Assigning the same address to a new server on the same day
= Leftovers become security holes.
? What facilitates later migrations the most?
+ Using names instead of addresses everywhere
- Long TTLs
- Static addresses in all programs
- No documentation
= One record instead of sixty devices.

== challenge | Challenge: after the power failure | 26
@lab cold-start

%% exam | Network Services: final assessment
? A website shows “504 Gateway Timeout”. Which part is certainly working?
+ The path to the proxy in front
- The application behind it
- The database
- Nothing
= The error message comes from the proxy.
? How does a server know which certificate to show for several HTTPS sites on one address?
+ By SNI in the TLS handshake
- By the Host header
- By the port
- By the MAC address
= Before the first HTTP line.
? What is an advantage of HTTP/3 with packet loss?
+ Streams do not block each other
- It uses TCP
- It avoids encryption
- It needs no server
= QUIC over UDP.
? Which port is used by a mail program to hand over mail with login?
+ 587
- 25
- 993
- 110
= Submission; 25 is for servers.
? The other mail server replied “250 queued as A77”. The recipient has nothing. Where do you continue searching?
+ At the receiving server with the number A77
- On the sender’s PC
- In the DNS of the sender
- In your own queue
= Responsibility has changed hands.
? Opening files needs 250 round trips, RTT 80 ms. How long is the waiting time?
+ 20 s
- 2 s
- 80 s
- 0.25 s
= More bandwidth does not help.
? Which method for transferring files needs just one firewall port and is encrypted?
+ SFTP
- FTP passive
- FTPS
- FTP active
= Port 22.
? Domain logins fail although the passwords are right. What do you check early on?
+ The time on the PC and server
- The MX records
- The Wi-Fi channel
- The cookie
= Kerberos: 5 minutes.
? Why four NTP sources rather than two?
+ A wrong one can be recognised and outvoted
- It is twice as accurate
- NTP needs even numbers
- For encryption
= With two, there is no majority.
? A trainee is permitted to use only show commands on switches. Which protocol?
+ TACACS+
- RADIUS
- SNMP
- Kerberos
= Authorisation per command.
? How do external technicians best reach an internal server?
+ Through a bastion host with personal accounts and MFA
- By publishing port 3389
- By a shared VPN account
- By VNC with a password
= One monitored door.
? All servers behind the load balancer are “green”, a third of the users see errors. What do you improve?
+ The health check must test the function, not only the port
- More servers
- A longer DNS TTL
- Another certificate
= TCP connect says little.
? Which header belongs to a page with personal data?
+ Cache-Control: private, no-store
- Cache-Control: public
- Cache-Control: max-age=86400
- ETag only
= Otherwise a shared cache may deliver it to others.
? How much bandwidth does a G.711 call need at IP level per direction?
+ 80 kbit/s
- 64 kbit/s
- 8 kbit/s
- 640 kbit/s
= Voice plus headers.
? An SLO of 99.95 % permits how much failure in 30 days?
+ About 22 minutes
- About 4 minutes
- About 7 hours
- None
= 43,200 × 0.0005.

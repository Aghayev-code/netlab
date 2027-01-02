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
- The user’s computer has no network :: An answer has arrived, so it has.
+ The server in front works, the one behind it does not
- DNS does not know the name of the page :: Then no server would have been reached.
- The page does not exist on this server :: That would be a 404.
= Look between the proxy and the application.
? Which request must a proxy not simply repeat?
- `GET /menu` :: Reading twice does no harm.
- `DELETE /cart/7` :: After the first time, it is gone, and it stays gone.
- `HEAD /` :: It only fetches the headers.
+ `POST /order`
= It could trigger the action twice.
? What does 401 mean compared with 403?
+ 401: log in first; 403: not for you
- 401: server error; 403: network error :: Server errors begin with 5.
- 401: page has moved; 403: page deleted :: Moving is 301, deleted is 404 or 410.
- Both mean the same, 403 is only older :: Logging in only helps with one of them.
= The first can be solved by logging in.
@practice Request and response | capture id=web filter="http"
Select the HTTP packets.
? What status does the server report?
- 301 :: That would be a redirection.
+ 200
- 404 :: The content has arrived.
- 500 :: That would be a program error.
= Success.
? Which method does the client use?
- POST :: Nothing is sent along.
- HEAD :: Then the content would be missing.
- PUT :: Nothing is replaced here.
+ GET
= A simple page request.

== versions-and-hosts | Virtual hosts and certificates | 11
@goals
- Explain how a server selects site and certificate
- Find certificate errors with several sites
@terms
- SNI: Server Name Indication, name in the TLS handshake
- Virtual host: one of several websites on a server
@theory
### Many sites, one address
The server at 203.0.113.8 runs three websites. How does it know which is meant?

- **HTTP**: the header `Host: www.canteen.test`.
- **HTTPS**: the certificate must be shown *before* any HTTP header can be read. That is why the browser already says the name in the TLS handshake: **SNI**.

### One certificate for all, or one each?
Three ways lead to the goal. They differ in what happens when something goes wrong:

- **One per site**: the safest. If the bakery’s key is lost, the florist is not affected.
- **One with a list of names**: convenient, but everyone can read the whole list in it, including `test.firm.test`.
- **A wildcard on many servers**: the same key lies everywhere. The weakest server decides on the safety of all.

As renewal is automatic today, there is hardly any reason against one certificate per site.
### The default site
If there is no site with this name, the server takes the **default**, usually the first one configured, along with *its* certificate. The browser then reports “certificate is valid for another name”. So set up a default on purpose: an empty page that gives nothing away.
### A certificate is valid for names
The list is in the **SAN** field: `www.canteen.test, canteen.test`. A wildcard `*.canteen.test` covers *one* level: `www.canteen.test` yes, `a.b.canteen.test` no, `canteen.test` itself no.

```
openssl s_client -connect 203.0.113.8:443 -servername www.canteen.test </dev/null | openssl x509 -noout -subject -ext subjectAltName -dates
```

Test with and without `-servername`: this shows what the default is.
@example The monitoring that saw the bakery
A monitoring system reports for weeks: “Certificate of the florist expires in 3 days”. The florist’s certificate is brand new. The system calls up `https://203.0.113.8/`, the bare address. Without a name, there is no SNI, so the default site answers, and that is the bakery. Its certificate really was about to expire, and nobody had looked at it, because “the message is about the florist”. Since then the monitoring asks by name, once per site.
@check
? How does a server select the right certificate among several?
- By the Host header :: It comes only after the handshake.
- By the cookie of the last visit :: Cookies are only sent in HTTP.
+ By the name in the TLS handshake
- By the IP address of the client :: It says nothing about the wanted site.
= The Host header only comes later, encrypted.
? For which name is a certificate for *.firm.test valid?
- firm.test :: The asterisk needs exactly one word.
+ shop.firm.test
- a.shop.firm.test :: These are two levels.
- firm.test.com :: This is a different domain.
= Exactly one level.

? A monitoring system calls up `https://203.0.113.8/`. Whose certificate does it check?
- All three, one after the other :: One connection shows one certificate.
- The one that expires first :: The server does not choose by date.
+ That of the default site
- None, an address has no certificate :: The server always shows one.
= Without a name, there is no SNI.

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
- Certificate C has expired :: An expired one would still be shown.
- The DNS record points to another server :: All names lead to the same address.
- The browser does not support SNI :: garden.test receives the right one.
+ No site has this name, so the default answers
= Site 3 only knows garden.test.
? Is a new certificate required?
- Yes, since certificate A shows the wrong name :: A is not meant for this site at all.
+ No, C already contains the name
- Yes, a wildcard for all three sites :: Three different domains do not fit into one asterisk.
- Yes, every name needs one of its own :: One certificate may list many names.
= Only the server configuration is incomplete.
? What is the repair?
+ Add the name to site 3 and reload
- Delete site 1, so that it is no longer the default :: Then the next wrong site would answer.
- Point www.garden.test to another address in DNS :: The server is the right one.
- Restart the clients and empty their caches :: The error lies on the server.
= Then SNI matches.
? What would visitors see if they ignored the warning?
- The garden’s page :: No site on the server knows this name.
- An empty page :: The default site has contents.
+ The bakery’s page
- A 504 message :: There is no proxy in front.
= The default site answers for unknown names.
? A fourth site, shop.florist.test, is added. Which statement is right?
- B covers all subdomains of florist.test :: Only a wildcard would do that.
- It automatically receives a certificate :: Somebody has to set this up.
- It needs an IP address of its own :: SNI makes this unnecessary.
+ Certificate B does not cover it
= Only the names in the SAN list count.

%% http-versions | HTTP Versions | From one request at a time to many at once.
== three-generations | Three generations of HTTP | 13
@goals
- Compare HTTP/1.1, 2 and 3 by connections and round trips
- Calculate how long a page with many files waits
- Say on which lines a newer version is worth it
@terms
- Persistent connection: several requests over one TCP connection
- Multiplexing: several requests simultaneously in one connection
- Head-of-line blocking: one lost piece stops everything behind it
- Stream: one of many independent conversations in a connection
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
### Why six connections?
With HTTP/1.1, a connection carries one request at a time: the next one may only start when the answer is complete. So browsers open up to **six** connections to the same site and distribute the files among them.

This has shaped the web for years: several small pictures were glued into one large one, scripts were merged, files were spread over `img1.` and `img2.`. With HTTP/2, these tricks are not only unnecessary but harmful: a second host name costs a further connection with its own set-up.

::httprounds files=40 rtt=100 | Move the round trip time down to 10 ms. Why does nobody in the office notice a difference?
### When one packet is lost
HTTP/2 puts everything into **one** TCP connection. TCP hands over data only in the right order, so one lost packet holds up *all* files behind it, even those that have long since arrived. On a good line this hardly ever happens. At 2 % loss on a train, six connections of HTTP/1.1 may even win.

QUIC, and with it HTTP/3, knows the streams itself: the gap only stops the file it belongs to. In addition, the connection survives a change from Wi-Fi to mobile data because it is recognised by a number and not by addresses.
@example The sprite that nobody needed any more
A shop glues 120 icons into one picture of 900 kB, a good idea from 2012. After the change to HTTP/2, the page still feels slow: every visitor loads 900 kB, although the start page shows nine icons. As single files with long storage times, they are 40 kB, and all nine arrive in the same round.
@check
? What improves with HTTP/3 compared with HTTP/2 on a line with packet loss?
- No more packets are lost on the line :: The line stays as it is.
+ A loss only stops one stream
- Pictures and scripts become smaller :: The contents are the same.
- DNS is no longer necessary :: The name must still be resolved.
= QUIC streams are independent.
? A page works over TCP 443 even though UDP 443 is blocked. Why?
- UDP is never used by browsers :: HTTP/3 and DNS use it.
- The firewall translates UDP to TCP :: Firewalls do not do that.
+ The browser falls back to HTTP/2
- HTTP/3 uses TCP as a second transport :: QUIC only runs over UDP.
= The fallback is automatic.
? 24 small files, HTTP/1.1, six connections. How many rounds are needed for the files?
- 24 :: That would be one connection.
- 1 :: This is how HTTP/2 does it.
+ 4
- 6 :: This is the number of connections.
= 24 / 6.
@practice Count round trips | httprounds files=40 rtt=100
Set the figure to each situation.
?input 60 files, 200 ms, first visit. How many milliseconds does HTTP/2 wait?
+ 800
= Two round trips for the set-up, one for the page, one for all files.
? The same 60 files in the office, round trip time 10 ms. How large is the advantage of HTTP/2 over HTTP/1.1?
- Nine seconds :: The distance is tiny here.
+ 90 ms
- None at all, both wait 40 ms :: HTTP/1.1 needs ten rounds for the files.
- 900 ms :: That would be at 100 ms.
= 130 against 40 ms. Newer versions help those who are far away.

== version-in-operation | Versions in operation | 13
@goals
- Explain how browser and server agree on a version
- Find out which version is really used between which machines
- Avoid errors caused by different waiting times
@terms
- ALPN: list of protocols in the TLS handshake
- Alt-Svc: header that offers HTTP/3 for the next visit
- Keep-alive: time for which an idle connection stays open
@theory
### How both sides agree
Nobody types a version number. It is negotiated on the way:

- **HTTP/2**: in the TLS handshake, the browser sends a list (`h2, http/1.1`), and the server chooses. This is **ALPN**. It costs no additional round trip.
- **HTTP/3**: cannot be negotiated within TCP, as it does not use TCP. So the server says over HTTP/2: `Alt-Svc: h3=":443"; ma=86400`. From the next connection on, the browser tries UDP 443. Or the HTTPS record in DNS says it in advance.

Consequence: the *first* visit to a site often shows h2, the second one h3. This is not a fault.
### Two connections, two versions
```
browser ──HTTP/3──▶ proxy ──HTTP/1.1──▶ application
         UDP 443            TCP 8080
```

The version only applies to **one section**. If the browser displays `h3`, this says nothing about the section behind the proxy. Inside the data centre, HTTP/1.1 is usually sufficient: the round trip time is below one millisecond.

The same applies to the logs: behind the proxy, the application always sees the version and the address of the *proxy*.
### The 502 that comes once an hour
Connections are kept open so that the next request need not wait. Each side closes them after its own **idle time**. If the application closes after 60 s and the proxy only after 75 s, this happens now and then:

1. The connection has been idle for 60 s. The application closes it.
2. In the same millisecond, the proxy sends a new request over it.
3. The answer is a reset. The proxy reports **502**.

Rule: whoever *sends* requests closes first. So the idle time of the proxy must be **shorter** than that of the server behind it.
### Look instead of guessing
```
$ curl -s -o /dev/null -w "%{http_version} %{time_connect} %{time_appconnect} %{time_total}\n" https://www.firm.test/
2 0.101 0.204 0.411
```

Version 2, TCP after 101 ms, TLS after 204 ms, everything after 411 ms. `--http1.1` and `--http3` force a version (the latter only if your curl was built with it). In the browser: F12, *Network*, right-click the column headings and switch on **Protocol**.

Should a company block UDP 443? Then everything still works, over HTTP/2. Some do it because their firewall cannot look into QUIC. This is a decision about control, not about performance, and it should be written down as such.
@example 0.02 per cent
A booking page reports about forty 502 errors a day, with 200,000 requests. Nobody can reproduce them. The log shows: always on connections that had been idle for exactly 60 seconds. The application server closes after 60, the proxy after 75. The proxy is set to 50. Since then there have been none. The servers were never overloaded; they only said goodbye at the wrong moment.
@check
? The first visit to a site shows h2, reloading shows h3. Why?
- The server was updated in between :: This happens on every first visit.
+ The server offered h3 in its first answer
- The browser measures the speed and changes :: It follows an offer, not a measurement.
- UDP 443 is only open for a short time :: Then h3 would not work at all.
= By the header Alt-Svc.
? The browser displays h3. What do you know about the connection between proxy and application?
- It uses h3 as well :: Each section negotiates for itself.
- It uses UDP :: Most applications only speak TCP.
- It is encrypted :: Nothing shows that.
+ Nothing
= The version applies to one section only.
? The server behind the proxy closes idle connections after 60 s. What do you set on the proxy?
+ 50 s
- 60 s, the same value :: Then both close at the same moment.
- 75 s :: Then the server hangs up first.
- No limit at all :: Then the proxy always uses dead connections.
= Whoever sends requests must be the first to close.

== challenge | Challenge: fast in the office, slow on the train | 11
@text
A timetable page is fast in the office and slow on the train. Measured with curl and in the browser:

```
              office          train
version       2               2
round trip    8 ms            140 ms
loss          0 %             3 %
connect       0.008           0.141
TLS (1.2)     0.025           0.424
first byte    0.060           0.600
total         0.110           3.900
files         48, all from www.trains.test, HTTP/2 to the proxy
Alt-Svc       (missing)
UDP 443       blocked on the company firewall in front of the proxy
```
@quiz
?input How many milliseconds does TLS alone take on the train?
+ 283
= 424 − 141: two round trips, because it is TLS 1.2.
? The first byte arrives after 0.6 s, the whole page after 3.9 s. What slows down the files?
- The server calculates for three seconds :: Then the office would wait as well.
- There are six connections, and they block each other :: HTTP/2 uses one.
+ Each loss stops all 48 files
- The DNS query is repeated for each file :: All come from the same name.
= One TCP connection: whatever follows a gap has to wait.
? Which two changes does HTTP/3 need here? Choose all that apply.
+ Open UDP 443 to the proxy
+ Send the header Alt-Svc
- A second IP address for the proxy :: The same address is sufficient.
- HTTP/3 between proxy and application :: This section is short and does not lose anything.
= Without the offer nobody asks, without the port nobody arrives.
? What does changing to TLS 1.3 save on the train per new connection?
- 8 ms :: That is the round trip in the office.
- 283 ms :: One round trip still remains.
- 3.3 s :: The files are what takes so long.
+ About 140 ms
= One round trip instead of two.
? Somebody suggests dividing the files among `img1` to `img6` again. What do you reply?
- Good idea, six connections are always faster :: Each needs its own set-up of 420 ms.
+ That is a trick for HTTP/1.1
- That is not permitted in HTTP/2 :: Permitted, but rarely useful.
- Then the certificate becomes invalid :: The names only have to be included in it.
= It hides the loss a little but costs set-up time. HTTP/3 solves the cause.

%% tls-services | Certificates in Operation | Issue, send, renew, watch.
== chain-to-the-client | The chain that the server sends | 13
@goals
- Name the three certificates of a normal chain and who keeps which
- Recognise a missing intermediate certificate
- Test a server from outside as a stranger would
@terms
- Leaf: certificate of the server itself
- Intermediate: certificate of the CA that signs leaves
- Root: signs itself, built into devices
- Chain file: leaf and intermediate in one file
@theory
### Three certificates, three places
| Certificate | Signed by | Where it lies |
|---|---|---|
| **Root** | itself | in the store of every client, for 10 to 25 years |
| **Intermediate** | root | **on your server** |
| **Leaf** | intermediate | on your server, together with the private key |

Why this detour? The root key lies in a safe and is hardly ever used. If the intermediate key is lost, it can be replaced without having to change billions of devices.
### What the server must send
Leaf **and** intermediate, in this order. Not the root: whoever does not already have it does not believe it anyway.

The most frequent mistake in practice is the missing intermediate certificate, because it **hides**. Many browsers have seen it elsewhere or fetch it themselves. Programs, scripts, phones and other servers do not do that. “It works in my browser” therefore proves nothing.

::chainbuild sends=leaf | Let the server send only its own certificate. Then change from the program to the browser.
### Ask as a stranger
We set up exactly this case with nginx and a test CA:

```
$ echo | openssl s_client -connect www.firm.test:443 -servername www.firm.test
 0 s:CN = www.firm.test
   i:CN = Firm Test Issuing CA
Verify return code: 21 (unable to verify the first certificate)
```

Only number 0 comes: the intermediate one is missing. After the repair:

```
 0 s:CN = www.firm.test
 1 s:CN = Firm Test Issuing CA
Verify return code: 0 (ok)
```

`s:` is the owner (*subject*), `i:` the signer (*issuer*). Each `i:` must be the `s:` of the next line.
### What curl says in each case
| curl (60) reports | Cause |
|---|---|
| `unable to get local issuer certificate` | intermediate missing **or** root unknown |
| `certificate has expired` | not renewed or not loaded |
| `no alternative certificate subject name matches` | name is missing in the SAN |

The first message has two causes. `openssl s_client` separates them: if only line 0 is there, the server is to blame, otherwise the client does not know the root.

`curl -k` switches off the check. Use it for a look, never in a script: it would also accept an attacker.
@example Only the cash registers stop
On Tuesday, a payment provider replaces its certificate. Its website looks perfect in every browser. But 400 cash registers report “connection failed”. The new file only contained the leaf. The browsers of the technicians had long known the intermediate certificate from other websites; the registers knew nothing but roots. Two lines in a file, one reload. It took four hours until somebody tested with something other than a browser.
@check
? A website opens in the browser, but a program reports “unable to get local issuer certificate”. What do you check first?
- Whether the private key has been stolen :: Nothing points to that.
- Whether DNS supplies two addresses :: The connection is established.
+ Whether the chain is complete
- Whether the program supports UDP :: TLS runs over TCP here.
= Browsers often help themselves, programs do not.
? Which certificate does not belong in the chain file of the server?
+ The root
- The one of the server itself :: It is the most important one.
- The intermediate :: Without it, strangers cannot continue.
- All but the first :: Then the chain would end immediately.
= It does no harm but is useless: trust comes from the client’s own store.
? `s_client` shows lines 0 and 1, and still code 20. What is the cause?
- The certificate of the server has expired :: That would be a different message.
- The intermediate certificate is missing :: It is line 1.
- The name does not match the certificate :: The name has not been checked yet.
+ The client does not know the root
= Typical of a company CA that has not been distributed to this device.
@practice Find the gap | chainbuild sends=full
Try out each combination.
? The server sends leaf and root. What happens with a program?
- It works, the root is the strongest :: Between the two, one link is missing.
+ It fails, the middle is missing
- It works if the program is new :: Age plays no role.
- It asks the user :: Programs usually cannot ask.
= The leaf is signed by the intermediate one, not by the root.
? Which setting makes the fault invisible to you?
- A client without the root :: Then nobody gets in.
- A program as the client :: This is what shows it.
- A server that sends everything :: Then there is no fault.
+ A browser that knows the intermediate
= That is why you test with a tool that knows nothing.

== renew-and-watch | Renew, load, watch | 31
@goals
- Arrange renewal so that nobody has to think of it
- Distinguish a new file from a certificate in use
- Watch expiry dates over the network
@terms
- ACME: protocol for obtaining certificates automatically
- HTTP-01: proof by a file on port 80
- DNS-01: proof by a TXT record
- Reload: read the configuration again without breaking connections
@theory
### The renewal proves that the name is yours
Short-lived certificates are fetched by a program, not by people. The CA gives it a task (**ACME**):

| Method | Task | Good for | Fails if |
|---|---|---|---|
| **HTTP-01** | put this text at `http://www.firm.test/.well-known/acme-challenge/…` | a single web server | port 80 is closed, or the load balancer asks another server |
| **DNS-01** | enter this TXT record at `_acme-challenge.www.firm.test` | wildcards, servers without Internet access | the program may not change the zone |

Renew when a third of the lifetime is left. Then a failure at night is an entry in the log and not an emergency.
### A new file is not yet a new certificate
The server reads its certificate at the start and then keeps it in memory. We replaced the file under a running nginx: visitors still got the old one. Only after this did the new one appear:

```
nginx -t                 test first
nginx -s reload          then load, without breaking connections
```

`-t` saves you from the second classic: certificate and key do not belong together.

```
SSL_CTX_use_PrivateKey("…/web.key") failed (… key values mismatch)
nginx: configuration file … test failed
```

Without the test, a *reload* keeps the old configuration running, and everything seems fine. A *restart* instead ends with a server that does not start any more.
### Watch what visitors see
```
echo | openssl s_client -connect www.firm.test:443 -servername www.firm.test 2>/dev/null \
  | openssl x509 -noout -checkend 1814400 || echo "fewer than 21 days left"
```

1,814,400 seconds are 21 days. Ask over the **network**, for each name and each server behind the load balancer. Make a list: most failures are not caused by the website but by the forgotten ones: VPN gateway, mail server, printer, interface between two programs.
### If it has to go quickly
If a private key has become public, renewing is not enough. Order:

1. Create a **new key**. The old one is burnt.
2. Obtain a new certificate for it, and load it everywhere.
3. Only then have the old one revoked, otherwise you lock yourself out.
4. Find out where else the key was: copies, backups, a second server.
@example Two of three
Three web servers stand behind a load balancer. The renewal runs on W1 and copies the file to W2 and W3. For months, all is well. Then every third visitor gets “certificate has expired”. On W3, the hard disk was full, and the copy had failed. The monitoring asked the load balancer once a day and happened to hit W1 or W2. Now it asks each server directly, and the copying script checks whether the serial number of the loaded certificate has really changed.
@check
? The new certificate lies in the folder, visitors still get the old one. What is missing?
+ A reload
- A new DNS record :: The address stays the same.
- A new private key :: It fits if the test succeeds.
- An empty browser cache :: Certificates come fresh with each connection.
= The server keeps the old one in its memory.
? You need a wildcard certificate for a server that cannot be reached from the Internet. Which proof?
- HTTP-01 on port 8080 :: The CA only asks port 80, and it cannot get there.
- A mail to the administrator :: Nobody would answer at night.
+ DNS-01
- None, internal servers are exempt :: A public CA always wants proof.
= A TXT record is enough, and it is the only way for wildcards.
? A private key was in a public repository for an hour. What do you do?
- Delete the file, an hour is short :: Programs search for keys around the clock.
- Extend the certificate with the same key :: The key is the problem.
- Revoke at once and then think about it :: Then the website is down until the new one is there.
+ New key, new certificate, then revoke
= In this order there is no gap.

@lab https-three-warnings

== challenge | Challenge: a renewal at three in the morning | 12
@text
Log of a web server, and a test on the following morning:

```
03:00:01 renew   www.trees.test expires in 29 days, renewing
03:00:04 renew   challenge http-01: placed /.well-known/acme-challenge/x7Qf
03:00:09 renew   CA: 404 Not Found from http://www.trees.test/.well-known/acme-challenge/x7Qf
03:00:09 renew   FAILED, next attempt tomorrow
…  the same on 27 further nights  …
03:00:12 renew   OK (proof by DNS-01 since yesterday), new files written
03:00:12 reload  nginx: key values mismatch, keeping old configuration

08:30    openssl s_client … → notAfter = today 11:20
```

W1 and W2 stand behind a load balancer. The renewal only runs on W1.
@quiz
? Why did the CA get a 404 for weeks?
- Port 80 was closed :: Then there would be no answer at all.
+ The load balancer asked W2
- The DNS name was wrong :: A server has answered under this name.
- The old certificate had expired :: HTTP-01 uses port 80, without TLS.
= The file lay on W1. With two servers this fails by chance, or always.
? The files are new, and nobody gets them. Why?
- The CA has revoked the new certificate :: It was only issued during the night.
- The browsers keep the old certificate :: It comes anew with each connection.
- DNS still points to the old server :: The server is the same one.
+ The reload failed
= nginx keeps the old configuration if the new one does not fit.
? How do you repair it before 11:20?
- Restart the server :: It would not start with this key.
+ Enter the right key file, test, reload
- Set the server’s clock back :: The clients check with their own clock.
- Wait for the next renewal at 03:00 :: The website would be down for 16 hours.
= Do not forget W2: the files have to get there too.
? The log showed the error on 28 nights. Which measure would have helped the most?
- A certificate for ten years :: No public CA issues one.
- A more detailed log :: Nobody has read this one either.
+ An alarm at 21 days, asked over the network
- Renewing every hour :: It would fail 24 times a day.
= Somebody has to be told. A log tells nobody.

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
- `To:` in the header :: This is only the letterhead.
- The Message-ID :: It identifies the mail, not the recipient.
- The subject :: Servers do not use it for delivery.
+ `RCPT TO` in the envelope
= The letterhead is only text.
? The other server answered “250 queued”. Who is now responsible for the mail?
- The sender, until it has been read :: Nobody reports reading.
+ The receiving server
- The DNS server of the recipient :: It has only named the address.
- Both, each for one copy :: After 250, the sender deletes its copy.
= It has confirmed acceptance.
? What does an answer 451 cause?
+ The server keeps the mail and tries again
- The mail immediately goes back to the sender :: This is what 5xx does.
- The mail is deleted without notice :: Nothing may vanish silently.
- The sender’s server enters another MX record :: It cannot change foreign DNS.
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
- The MX record of the company :: It is for incoming mail from other servers.
- The folders on the IMAP server :: Receiving works.
+ The port for sending: 587 or 465
- The storage space of the mailbox :: That would disturb receiving.
= Providers often block 25.
? A mail bounces with “5.4.6 Too many hops”. What happened?
- The recipient is on holiday until Monday :: That would be an automatic reply.
- The attachment is too large for the server :: That would be 5.3.4 or 552.
- The password of the sender is wrong :: That would be 535.
+ Two servers forward it in a circle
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
- On Ella’s PC :: The school’s server has passed it on.
+ In the queue of mx2.council.test
- In the spam folder :: It has not reached a mailbox yet.
- Nowhere, it is lost :: After 250, a server is responsible.
= Deferred there with a 4xx error.
? What is the cause?
- SPF fails for the school :: mx2 has accepted the mail.
- mx1 is switched off :: mx2 has stepped in.
+ The mailbox server is full
- Ella’s password is wrong :: The mail has left the school.
= 452 Insufficient disk space.
? What does the timeout at mx1 tell you?
+ A second, hidden problem
- It is the reason why the mail is missing :: mx2 accepted it afterwards.
- Nothing, timeouts are normal there :: mx1 should answer.
- The DNS of the council supplies wrong names :: Both names were found.
= The second MX has compensated for it. Report it all the same: redundancy is currently missing.
? What does the school need to do?
- Send the mail again ten times to be sure :: Then it will arrive eleven times.
- Delete the queue of its own server :: It is empty already.
- Change the MX record of council.test :: This belongs to the council.
+ Only inform the council
= mx2 repeats automatically as soon as there is space.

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
- TCP 21 :: This is FTP.
+ TCP 22
- TCP 990 :: This is FTPS.
- TCP 20 and 21 :: This is active FTP.
= Part of SSH.
? Why does active FTP fail behind NAT on the client side?
- The password is encrypted :: FTP encrypts nothing.
- Port 21 is always blocked there :: The login does work.
+ The server dials back to the client
- FTP uses UDP for the data :: Both connections use TCP.
= From outside to inside, without an entry.
? What does classic NFS without Kerberos believe?
- The password of the user :: It asks for none.
- The MAC address of the computer :: It is not transmitted beyond the router.
- A certificate of the client :: Classic NFS knows none.
+ The user ID that the client states
= Therefore only for trusted hosts.
? Share permission: read. File permission: full access. What applies over the network?
+ Read
- Full access :: The share restricts it.
- No access at all :: Reading is permitted by both.
- It depends on the port :: Ports have nothing to do with rights.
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
- It halves :: Only the transfer time does.
- It disappears :: Every question still takes its time.
+ Nothing
- It doubles :: More bandwidth never makes it worse.
= Latency remains.
? Five people edit the same large CAD drawings from another continent. What do you recommend?
- Doubling the bandwidth :: The round trips remain.
+ Remote desktops next to the server
- An FTP server for the drawings :: Then nobody knows who has the latest version.
- Sending the drawings by e-mail :: Five versions will soon exist.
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
- The bandwidth of the line :: It is only used to 12 %.
- The hard disk in the server :: In the head office it is fast.
- The DNS query for the server :: It happens once.
+ Round trips × latency
= The line is at 12 %.
? What suits the accounting program?
- Synchronising the database file :: Several users at once would destroy it.
+ Remote desktop at headquarters
- Ten times the bandwidth for the branch :: The line is not full even now.
- SFTP in place of the network drive :: The program needs an open file, not a copy.
= The program must run next to its data.
? And the office documents?
+ Synchronisation or a web platform
- A database for every document :: Nobody can edit it in Word.
- Active FTP in place of SMB :: It knows neither locks nor folders in Explorer.
- A second firewall at the branch :: It makes nothing faster.
= Local copy, comparison in the background.
?input The video archive: 20 GB at 160 Mbit/s effective. How many seconds does it take (1 GB = 1,000 MB)?
+ 1000
+ 1,000
= 160,000 Mbit / 160 Mbit/s: 17 minutes. Bandwidth counts here, and it is sufficient.
? What is the best repair for the scanner?
- Open all high ports on the firewall :: This opens far more than is needed.
+ Change to SFTP or HTTPS
- Switch off the firewall for the scanner :: Devices like these need protection most.
- Replace the network cable :: The login succeeds over it.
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
- It is about three seconds off :: It says nothing about accuracy.
- It compares itself with three sources :: The number of sources is separate.
+ The reference clock is three steps away
- It is the third fastest server in the list :: It is not a ranking.
= Distance from the reference clock, not accuracy.
? Why are two time sources a bad choice?
- NTP permits only one source per device :: It likes to have many.
- They disturb each other on the network :: The packets are tiny.
- They need twice as much power in the data centre :: This can hardly be measured.
+ You cannot tell which one is wrong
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
+ The clocks differ too much
- The password has expired today :: Then you would be asked for a new one.
- An old record in the DNS cache :: The server is found.
- A wrong default gateway on the PC :: The server has answered.
= Seven minutes. Kerberos permits five.
? Every HTTPS site reports an invalid certificate on one PC. What do you check first?
- The certificates of the web servers :: They cannot all be broken at once.
+ Its date and time
- The switch it is connected to :: A switch knows nothing of certificates.
- The DNS server of the provider :: The names are resolved correctly.
= All certificates cannot be broken at the same time.
? For which application do you need PTP?
- Time recording at the door :: Seconds are sufficient here.
- Log files of mail servers :: Milliseconds from NTP are enough.
+ Synchronising mobile radio stations
- Kerberos logins in the office :: Five minutes are allowed there.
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
- 13:45 :: This is its own display.
- 14:45 :: The hour goes the other way.
- 11:45 :: Two hours would be deducted here.
+ 12:45
= Its display is one hour ahead of UTC: 13:45 − 1 h.
?order Put the events in the right order.
+ Firewall permits the connection
+ Login on the server
+ Port fa0/7 comes up
+ Lease for the unknown device
+ File copied to 10.1.1.77
= 12:41:10, 12:41:30, 12:44, 12:45, 12:47.
? What does the order suggest?
+ A device was connected after the login from outside
- The switch is defective and reports ports by itself :: It reports what it sees.
- The attack came through the DHCP server :: It only handed out an address.
- Nothing, three events always fit together somehow :: They lie within minutes of each other.
= A lead, not proof. Without corrected clocks it would not have been visible.

%% directory-services | Directory and Authentication | One identity for everything.
== ldap-kerberos | LDAP: the company’s address book | 12
@goals
- Read a distinguished name
- Write a simple LDAP filter
- Distinguish directory and authentication
@terms
- Directory: hierarchical database of users, groups and devices
- DN: Distinguished Name, unique path of an entry
- LDAP: query protocol, TCP 389, with TLS 636
- Bind: login of a program or person to the directory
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

### How an application uses the directory
Anna types `anna` and her password into the wiki. The wiki does not know her DN. So it needs three steps:

1. It binds with its own **service account**, which may only read.
2. It searches for `(uid=anna)` and receives exactly one DN.
3. It binds again, this time with *this DN and Anna’s password*. If that succeeds, the password is right.

Over port 389 without TLS, both passwords travel in clear text. So use **LDAPS (636)** or STARTTLS, and have the application check the certificate.
### Three mistakes in the configuration
- **Base too narrow**: `ou=people,ou=berlin,…` does not find anyone from Hamburg.
- **Empty password**: some servers treat a bind without a password as an *anonymous* login and answer “success”. The application must refuse empty fields itself.
- **Service account as administrator**: whoever steals the wiki’s configuration file then owns the whole company. Read access is enough.
@example Nobody from Hamburg
A new leave application works perfectly in the test with twelve colleagues. On the first day, 40 people from Hamburg cannot log in: “user unknown”. Their passwords are right, the connection is encrypted, the firewall is open. In the configuration, the search base ends with `ou=berlin`. The twelve testers all came from Berlin. One word shorter, and everyone gets in.
@check
? Which part of uid=anna,ou=people,dc=firm,dc=test names the organisational unit?
- uid=anna :: This is the person.
+ ou=people
- dc=firm :: This is part of the domain.
- dc=test :: This is the root of the tree.
= Organisational unit.
? You look for all members of `sales` whose name begins with “A”. Which filter fits?
- `(|(cn=A*)(memberOf=cn=sales,…))` :: The `|` means “or” and finds far too many.
+ `(&(cn=A*)(memberOf=cn=sales,…))`
- `(cn=A* and sales)` :: LDAP writes the operator in front.
- `(!(cn=A*)(memberOf=cn=sales,…))` :: The `!` turns the condition round.
= Operator first, then each condition in its own brackets.
? A wiki logs people in over LDAP on port 389 without TLS. What does a recording on the way show?
- Only encrypted data :: Encryption needs LDAPS or STARTTLS.
- The name, but a hash instead of the password :: A simple bind sends the password itself.
+ Names and passwords in clear text
- Nothing, LDAP stays within the server :: The wiki and the directory are two machines.
= And not those of the wiki, but those of the whole company.

== kerberos-tickets | Kerberos: tickets instead of passwords | 14
@goals
- Follow a ticket from the morning sign-in to the file share
- Name the step that fails from the message
- Explain why an IP address helps and hides the fault
@terms
- KDC: issues tickets, in a Windows domain the domain controller
- TGT: ticket for obtaining further tickets
- SPN: name of a service, such as `cifs/files.firm.test`
- Clock skew: difference between two clocks
@theory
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
### The same thing on the wire
We set up a KDC and recorded it. These are the frames of a successful morning:

| Frame | Message | Meaning |
|---|---|---|
| 1 | `AS-REQ` | I am `anna@FIRM.TEST` |
| 2 | `PREAUTH_REQUIRED` | Prove it first. **This is normal, not an error** |
| 3, 4 | `AS-REQ`, `AS-REP` | The time, encrypted; here is your TGT |
| 5, 6 | `TGS-REQ`, `TGS-REP` | A ticket for `cifs/files.firm.test`, please; here |

Afterwards, nothing goes to the KDC any more until the ticket expires. `klist` shows what you have:

```
Valid starting     Expires            Service principal
01/01/27 19:12:05  01/02/27 05:12:05  krbtgt/FIRM.TEST@FIRM.TEST
01/01/27 19:12:07  01/02/27 05:12:05  cifs/files.firm.test@FIRM.TEST
```
### Read the message, find the step
| Message | Step | What to do |
|---|---|---|
| `Cannot find KDC for realm` | before 1 | Ask the DNS server of the domain, check SRV |
| `Clock skew too great` | 1 | Repair the time, do not change the password |
| `Server cifs/10.1.0.20 not found in Kerberos database` | 2 | Use the name, not the address |
| `KRB_AP_ERR_MODIFIED` | 4 | Service and KDC have different keys |

::krbvisit skew=0 by=name | Set the clock wrong by 7 minutes. Then repair it and give the server another key.
@example Works by IP address, not by name
After replacing the file server, access by name fails, by IP address it works. Everyone suspects DNS, but the name resolves correctly. By name, the PC uses Kerberos; the ticket is encrypted with the key of the *old* computer account, and the new server cannot decrypt it. By address, NTLM is used, which does not need this. After registering the service name for the new account, it works. “Works by IP” is not always DNS.
@check
?order Put the Kerberos steps in order.
+ The client proves itself to the KDC and receives a TGT
+ The client requests a ticket for the file server
+ The KDC issues the service ticket
+ The client presents the ticket to the file server
= The file server does not need to ask the KDC.
? Which conditions must be met for Kerberos? Choose all that apply.
+ Clocks agree to within 5 minutes
- Client and server are in the same VLAN :: Port 88 may cross any number of routers.
+ Access is by name
+ DNS works
= The network path is irrelevant as long as port 88 is reachable.
? Frame 2 of a recording shows `PREAUTH_REQUIRED`, and then everything works. What do you do?
- Reset the user’s password :: It has just been accepted.
- Switch off pre-authentication :: Then anyone could fetch material for guessing passwords.
+ Nothing, this is the normal course
- Check the clock of the PC :: A wrong clock would stop the next step.
= The KDC asks for a proof before it hands out anything.

== challenge | Challenge: three people, three messages | 12
@text
Monday morning at the service desk. Three people cannot open `\\files.firm.test\sales`, all others can.

```
Anna    signed in on Friday, laptop in standby all weekend
        klist: krbtgt/FIRM.TEST   expired on Saturday 05:12
Ben     new laptop, clock 14:07, the wall clock says 08:07
        "Clock skew too great"
Cem     works from home, DNS server 192.168.1.1 (home router)
        "Cannot find KDC for realm FIRM.TEST"
```
@quiz
?match Assign each person the quickest step that removes the cause.
+ Anna -> Lock the PC and unlock it with the password
+ Ben -> Correct the time and its source
+ Cem -> Connect the VPN with the company’s DNS server
= No ticket, no common time, no way to the KDC.
?input By how many minutes does Ben’s clock differ?
+ 360
= Six hours, permitted are five minutes. A whole number of hours often points to the time zone.
? A colleague advises Cem to open `\\10.1.0.20\sales`. What do you say?
- Good, that solves the problem for good :: The PC still finds no KDC.
- It changes nothing at all :: With NTLM the share could actually open.
+ It bypasses Kerberos and hides the cause
- It is safer, as no name is needed :: The fallback NTLM is the weaker method.
= For an address there is no ticket. The next service will fail again.
? On Tuesday the file server is replaced. By name nobody gets in, by address everyone does. What do you check?
- The clocks of all PCs :: They were right yesterday.
+ To which account the SPN belongs
- The firewall for port 445 :: By address, the same port is used.
- The users’ passwords :: They are accepted by address.
= The ticket is encrypted with the key of the old account.

%% aaa-services | AAA Services | Who may in, what may they do, what did they do?
== directory-services/radius-tacacs | RADIUS and TACACS+ | 11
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
- RADIUS :: It answers once, at login.
- LDAP :: It knows people, not commands.
+ TACACS+
- DHCP :: It hands out addresses.
= Authorisation separate from login.
? When should the local fallback account apply?
- If the server refuses the password :: Then every rejected person could try it.
+ If no server answers
- Always, next to the personal accounts :: Then nobody knows who was there.
- Never, it should be deleted at once :: Then a failure locks you out.
= Otherwise a rejected person could try the local one.
? What is suitable for logging in to Wi-Fi with 802.1X?
+ RADIUS
- TACACS+ :: It is for administering devices.
- SNMP :: It queries counters.
- SMTP :: It carries mail.
= Access to the network.

== radius-on-the-wire | RADIUS on the wire | 13
@goals
- Read a RADIUS packet and its attributes
- Distinguish a refusal from silence
- Use accounting to find out who was where and when
@terms
- NAS: Network Access Server, here the switch or access point that asks
- Shared secret: password between this device and the server
- Attribute: one piece of information in the packet, such as a VLAN
- Accounting: messages at the start and end of a session
@theory
### Four messages
RADIUS is simple: one UDP packet there, one back.

| Message | Port | Says |
|---|---|---|
| `Access-Request` | 1812 | Anna is at port 7 and this is her password |
| `Access-Accept` | 1812 | yes, and put the port into VLAN 30 |
| `Access-Reject` | 1812 | no |
| `Accounting-Request` | 1813 | session started, or: ended after 8040 s |

Everything inside consists of **attributes**: a number, a length, a value. From our FreeRADIUS:

```
Access-Request                          Access-Accept
  User-Name = "anna"                      Tunnel-Type = VLAN
  User-Password = (hidden)                Tunnel-Medium-Type = IEEE-802
  NAS-IP-Address = 192.168.1.2            Tunnel-Private-Group-Id = "30"
  NAS-Port = 7
```

All three tunnel attributes are needed for a VLAN. If one is missing, many switches accept the user and ignore the VLAN.
### The shared secret
Switch and server share a secret. It hides the password in the packet and signs the answer. The user name, however, is **readable**: RADIUS only hides the password. So the path to the server belongs in the management VLAN or in a tunnel (RadSec, IPsec).

Use a long random secret, a different one for each device. Since 2024 (*BlastRADIUS*), the attribute `Message-Authenticator` has to be demanded in every packet as well: without it, somebody on the path could turn a Reject into an Accept.
### No is an answer, silence is not
We sent one request with the wrong secret. The switch waited, asked a second and a third time and gave up. In the log of the server:

```
Dropping packet without response because of error: … invalid Message-Authenticator!
(Shared secret is incorrect.) (from client sw1)
```

So three very different causes look the same from the switch: server off, port blocked, **secret wrong**. Only the log of the server tells them apart. And note:

- **Reject**: a decision. The switch does *not* ask the next server.
- **Silence**: no decision. Next server, then perhaps the local account.

::radiusx first=secret | Give server 1 another secret. Who decides now, and how long does it take?
@example Fifteen seconds every morning
At one site, signing in to the Wi-Fi takes 15 seconds. It always works in the end, so nobody reports it as a fault. Weeks later, somebody looks at the log of the first RADIUS server: thousands of lines “Shared secret is incorrect”. A secret had been changed on 11 of 12 access points. The twelfth waited three times five seconds for server 1, then asked server 2, which still knew the old one. If server 2 had been restarted with the new list, the site would have been offline.
@check
? A switch asks three times and receives no answer. The server is running. What does its log probably say?
- The password of the user is wrong :: Then a Reject would come.
+ The shared secret is wrong
- The user does not exist :: This too is answered with a Reject.
- The VLAN 30 does not exist :: The server does not know the switch’s VLANs.
= The server discards such packets without an answer.
? The user is accepted but lands in the wrong VLAN. Where do you look?
- At the shared secret :: With a wrong one there would be no Accept.
- At port 1813 :: This only concerns accounting.
- At the user’s password :: It has been accepted.
+ At the tunnel attributes in the Accept
= All three must be there, and the VLAN must exist on the switch.
? Server 1 answers with a Reject. What does the switch do?
+ It refuses the user
- It asks server 2 :: Only if server 1 stays silent.
- It tries the local account :: Only if nobody answers.
- It asks twice more :: Repetitions are for missing answers.
= No is an answer.
@practice Who decides? | radiusx first=ok second=ok
Three attempts of five seconds per server.
?input Both servers are off, a local account exists. After how many seconds may it be used?
+ 30
= Twice 15 seconds.
? Both servers run, the password is wrong, a local account exists. Who refuses?
- The switch, after 30 seconds :: It gets an answer immediately.
- Server 2, as the second opinion :: There is no second opinion.
+ Server 1, at once
- The local account :: It is not asked at all.
= One Reject is enough.

== challenge | Challenge: twenty devices, one login | 11
@text
Starting point: 20 switches and routers at two sites, all with the local password `Netz2019`. Five administrators, two trainees, one external service provider (only site B, only on weekdays). A Windows domain with groups exists. The sites are connected by VPN.
@quiz
? Which protocol do you choose for the logins?
- 802.1X on all ports :: This protects access to the network, not to the command line.
- RADIUS with one account per site :: Then it stays unknown who did what.
- A new shared password, longer than before :: It leaves with the next colleague as well.
+ TACACS+ with the groups of the domain
= Rights per command and accounting.
?sort Assign the rights.
+ All commands: Administrators
+ Only show commands: Trainees
+ Restricted to site B, with time limits: Service provider
= Groups, not persons.
? Where do the servers stand?
- Both at site A, next to the domain :: Without the VPN, site B has none.
+ One at each site
- Both at the Internet provider :: Without the Internet, nobody can log in.
- One is enough, at site A :: Its failure would affect all 20 devices.
= If the VPN fails, site B must be able to log in.
? What happens to the local password?
- It is deleted on all devices :: Then there is no way in during a failure.
- It stays as it is, nobody needs it any more :: Four former colleagues still know it.
+ A long one per device, kept in the safe
- It is replaced by a new one for all devices :: One loss opens everything again.
= The emergency exit remains, but not the shared key.
? What do you test before you switch over all 20 devices?
+ One device: login, refusal, dead servers
- Nothing, this is a standard procedure :: One typing error locks you out of 20 devices.
- Only that the administrator can log in :: The emergency is what matters.
- The speed of all ports :: This does not change.
= And always with a second session open: it saves you if you have locked yourself out.

%% remote-access | Remote Access Services | Working from a distance.
== ssh-in-depth | SSH: keys and identities | 12
@goals
- Use key pairs instead of passwords
- Protect a private key from theft
- React correctly to a changed host key
@terms
- SSH: Secure Shell, TCP 22
- Key pair: private key (stays with you) and public key (goes on the server)
- Host key: identity of the server
- Passphrase: protects the private key file itself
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
### Do not lock yourself out
Switching off passwords is the step at which most people lose access to their server. So proceed in this order:

1. Log in with the key, and leave this session **open**.
2. Change the setting and check the file: `sshd -t`. No output means no mistake.
3. Load it: `systemctl reload ssh` (on some systems `sshd`).
4. Log in from a **second** window. Only if this works do you close the first one.

If a key does not work, `ssh -v` shows on your side which ones are offered. “Permission denied (publickey)” means: the server wanted a key and did not know any of them.
@example The warning nobody read
For days, administrators see the warning about a changed host key on a switch and delete the line “because that helps”. Nobody asks why. The reason was harmless this time: the switch had been replaced. In the following penetration test, a tester places a device in between; the same administrator deletes the line again and types the password into the tester’s laptop. Host keys are now published centrally, and a warning means: stop.
@check
? Which part of the key pair is stored on the server?
- The private key :: It never leaves your computer.
- Both parts :: Then the server could be you.
- The passphrase :: It only protects the file at home.
+ The public key
= The private one never leaves your device.
? SSH warns that the host key has changed. What do you do?
- Delete the old line and continue as usual :: This is how the attacker gets in.
+ First find out why
- Enter the password twice to be sure :: Then a stranger may have it.
- Use Telnet for this one time :: It would check nothing at all.
= It could be a man in the middle.
? SSH reports “UNPROTECTED PRIVATE KEY FILE” and ignores the key. What has happened?
- The key has no passphrase to protect it :: That would be permitted.
- The server has rejected the key :: The client does not even offer it.
+ Others may read the file
- The key has been valid for too long :: Plain keys do not expire.
= `chmod 600` repairs this. Then ask who could read it until now.

== ssh-paths | Jump hosts and tunnels | 14
@goals
- Reach inner servers without leaving a key on the jump host
- Choose the right kind of forwarding
- Restrict keys and give them an expiry date
@terms
- Jump host: the only entrance, hardened and monitored
- Port forwarding: a port here leads through SSH to a port there
- SSH agent: keeps unlocked keys in memory
- User certificate: key signed by the company, with an expiry date
@theory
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

Both ends listen on `127.0.0.1` only, unless you order something else. So with `-R`, at first only people *on the jump host* reach your service. `GatewayPorts yes` would open it to everybody: leave it at `no`.

::sshpaths kind=J | Go through the four cases. In which one does a port open on the jump host?
### -J instead of agent forwarding
Many instructions recommend `ssh -A`. This passes your **agent** on to the jump host. Whoever is administrator there can then log in elsewhere *as you* for as long as you are connected. With `-J`, this is impossible: your laptop does the login itself, and the jump host only sees encrypted data.

In the file `~/.ssh/config`, you enter it once:

```
Host 10.1.0.*
    ProxyJump anna@jump.firm.test
```

After that, `ssh anna@10.1.0.20` is enough.
### Keys that can do little, for a short time
A key for a monitoring program needs no shell. In `authorized_keys`, you put the limit in front of it:

```
restrict,command="uptime -p" ssh-ed25519 AAAAC3… monitoring
```

We tried it out: whatever command is sent, only `uptime -p` runs, and a tunnel ends with `administratively prohibited`.

With many servers, **user certificates** save the distribution of keys. A company key signs Anna’s public key for eight hours:

```
ssh-keygen -s company_ca -I anna@firm.test -n anna -V +8h id_ed25519.pub
```

The servers only contain one line, `TrustedUserCAKeys`. Their `authorized_keys` stay empty, the log shows `ID anna@firm.test`, and in the evening the access ends by itself.
@example 214 keys for nobody
An audit counts the lines in all `authorized_keys` files: 214 keys on 38 servers. 61 of them belong to people who have left, 30 to nobody at all. Changing department, notebook or provider had always only added lines. The company changes to certificates with a validity of eight hours. The lists are emptied. Whoever leaves simply does not receive a certificate the next morning.
@check
? ssh -L 8443:10.1.0.9:443 jump. What do you open in the browser?
- `https://10.1.0.9:8443` :: Your laptop has no route there.
- `https://jump:443` :: The jump host only passes it on.
+ `https://localhost:8443`
- `http://localhost:22` :: This would be your own SSH server.
= The local end of the tunnel.
? Why is `-J` better than `ssh -A` to the jump host and on from there?
- It is faster, as it saves one connection :: Both need two connections.
+ Your key cannot be used there
- It works without a login on the jump host :: You still have to log in there.
- It hides the inner servers from the jump host :: It sees the address, but not the contents.
= Your agent stays at home.
? A backup program only has to start one script on a server. What do you put in front of its key?
- Nothing, the key is secret :: Keys are copied together with backups.
- `PasswordAuthentication no` :: This is a setting of the whole server.
- `GatewayPorts yes` :: That opens more instead of less.
+ `restrict,command="…"`
= Whoever steals it can only start this script.
@practice Choose the tunnel | sshpaths kind=L
Look up in the figure which command fits.
?match Assign the wish to the option.
+ A shell on 10.1.0.20 -> -J
+ The web page of a switch in my browser -> -L
+ All inner websites at once -> -D
= `-R` works in the opposite direction.
? You run `ssh -R 9000:localhost:3000 anna@jump`. Who can open your service at first?
- Everyone on the Internet :: Only with GatewayPorts and an open firewall.
- Nobody, as a password is missing :: The tunnel asks for no password.
+ Whoever is logged in on the jump host
- All servers in the inner network :: The port listens on 127.0.0.1.
= It listens on 127.0.0.1:9000 there.

== challenge | Challenge: one door instead of three | 22
@lab bastion-host

%% remote-desktops | Remote Desktops and Single Applications | Work elsewhere as if you were there.
== remote-access/desktops-and-zero-trust | Remote desktops and zero trust | 12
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
@example The heating engineer’s access
The maintenance company for the heating has a VPN account `heating`, set up in 2017, password known to all technicians, no MFA, full access to 10.0.0.0/8. In 2024, someone logs in with it on a Sunday night. It was not a technician. Now each technician has their own account at a bastion host, sees only the controller’s interface, access is activated on request for four hours, and the session is recorded.
@check
? What protects RDP on a different port, such as 33890?
+ Practically nothing
- It is as secure as a VPN :: The same login window stands on the Internet.
- It encrypts the password :: The port changes nothing about the protocol.
- It stops password guessing :: Scanners try all ports.
= Scanners find it anyway. Less noise in the log, no protection.
? What does an attacker see from an infected home PC that is connected by an ordinary VPN without restrictions?
- Only the screen of one server :: This would be a bastion host.
- Only the web page of one application :: This would be access per application.
- Nothing, the tunnel is encrypted :: The PC itself is one end of it.
+ The company network
= Restrict the VPN by rules.
? What is the core of zero trust?
- Nobody receives access :: Then nobody could work.
+ Each access is checked, wherever from
- There are no more passwords :: That is one means, not the core.
- All servers stand in the cloud :: The place is exactly what does not count.
= Who, with which device, to what.

== one-application | One application instead of the whole network | 13
@goals
- Describe an application so precisely that it can be opened alone
- Check every method against six minimum requirements
- Say what happens when the identity service fails
@terms
- Connector: program inside that only dials out
- Identity provider: signs people in for many applications
- Conditional access: rule from person, device, place and target
@theory
### Minimum requirements for every method
1. **MFA**, without exception, including for the managing director and the service provider.
2. Personal accounts; no `support` with a password shared by six people.
3. Rights only for what is needed, with an end date for external parties.
4. Lockout or delay after failed attempts.
5. **Logging** of who connected when to what, and someone who looks at it.
6. Updates of the gateway within days: it is exposed to the whole world.
### From network to application
An ordinary VPN answers the question “may you go into our network?”. Access per application asks it each time anew: *may Anna, on this laptop, open the leave application now?*

```
Anna ──HTTPS──▶ access service ◀──HTTPS── connector ──▶ leave.firm.test
                 who? device?      dials out           only this port
```

The connector stands in your network and dials **out**. So there is no open port at the firewall that someone could find.

Describe each application in four words: **who, from which device, to which name and port, how long**. If you cannot do that, you do not know the application yet.
### What you get in exchange for it
| Advantage | Price |
|---|---|
| A stolen password is not enough | The identity provider is now needed for everything |
| An infected PC reaches one application | Each application has to be described |
| No port is open to the outside | Data passes through a further service |
| A log per application | Old programs with changing ports do not fit |

Therefore always plan an **emergency access** that does not depend on the identity provider: two accounts with long passwords and hardware keys, in the safe, with an alarm at every use.
### A phone that says yes
MFA by a push message has a weak spot: attackers send it at night again and again until somebody presses “Approve”. Better are number matching and best of all **passkeys** or hardware keys: they only answer to the genuine name of the site, so a fake login page receives nothing.
@example The tax adviser needs one folder
The tax adviser receives a VPN account every March. In the firewall log, somebody sees that this account reaches 340 devices, including the cameras. It needs a single web page for uploading. Now this page is described: three persons by name, MFA, port 443, from 1 March to 30 April. The account for the VPN is deleted. In May, the access no longer exists, without anybody having had to think of it.
@check
? Why does access with a connector need no open port at the firewall?
- It uses UDP, which the firewall does not check :: Firewalls check UDP as well.
- The firewall is switched off for it :: The rules stay as they are.
+ It opens the connection from inside
- It runs on the user’s laptop :: It stands beside the application.
= Outgoing connections are permitted, and answers come back over them.
? At night, somebody’s phone receives the twentieth push message for approval. What helps best in the long run?
- A longer password :: The attacker obviously already knows it.
+ Passkeys or hardware keys
- Switching off the phone at night :: Then it happens during the day.
- Sending the message less often :: One careless “Approve” is enough.
= They cannot be talked into anything. And today: change the password.
? The identity provider is down for two hours. Who can still do something?
- Everybody with a correct password :: It is checked there.
- Only people in the office :: Their place is no proof any more.
- Nobody, this has to be accepted :: Two accounts are sufficient against it.
+ Whoever has the emergency accounts
= They must not depend on the service that has failed.

== challenge | Challenge: four requests for access | 12
@text
Four requests lie on your desk. Available are: a VPN gateway, an SSH jump host, a gateway for remote desktops, an access service with a connector.

```
1  Payroll office (external, 2 people)   web page "payslips", once a month
2  Server administrators (3 people)      40 Linux servers, daily
3  Designers at home (5 people)          their powerful office PCs with the picture
4  Machine builder (external)            maintenance program, TCP 4840 and
                                          changing ports, one machine, on demand
```
@quiz
?match Assign the suitable way in.
+ Payroll office -> Access service for one web page
+ Server administrators -> SSH jump host with certificates
+ Designers -> Gateway for remote desktops with MFA
+ Machine builder -> VPN that only permits this one machine
= The smallest opening that is sufficient.
? Why does the access service not fit the machine builder?
- External people may not use it :: The payroll office is external too.
- The machine has no Internet access :: The connector would stand beside it.
+ Its program uses changing ports
- Port 4840 is forbidden :: It is an ordinary port for machines.
= Such a service needs a fixed name and port.
? The machine builder wants a permanent account “because faults come unannounced”. What do you offer?
- A permanent account without MFA for emergencies :: This is exactly what attackers look for.
- The password of an administrator :: Then nobody knows who did what.
- Nothing, they have to travel to the site :: The fault would last a day longer.
+ Personal accounts, activated by phone
= For a few hours, recorded, and then closed by itself.
? One designer asks for port 3389 to be opened directly, “only for my address at home”. What speaks against it?
- RDP cannot be restricted to an address :: A firewall rule can do that.
+ The home address changes, and MFA is missing
- The picture would be too slow :: The path would be the same.
- Port 3389 is needed for the gateway :: The gateway uses 443.
= And tomorrow the address belongs to somebody else.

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
- Layer 4 :: It sees only addresses and ports.
- Layer 3 :: It sees only addresses.
+ Layer 7
- Layer 2 :: It sees only MAC addresses.
= The path is only visible in HTTP.
? Connections last from one second to three hours. Which algorithm is suitable?
+ Least connections
- Round robin :: The long ones may all land on one server.
- By the client’s address :: This distributes people, not duration.
- At random :: Chance does not notice how full a server is.
= Otherwise long connections pile up on one server.
? The server log only shows 10.0.0.5. What is missing?
- A DNS record for the load balancer :: The address would still be the same.
- A certificate on the server :: It does not change the sender.
- A default gateway on the server :: The answers do arrive.
+ Evaluation of `X-Forwarded-For`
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
- `ping` :: It only shows that the kernel is alive.
+ GET on a page that queries the database
- A TCP connection to port 443 :: The web server accepts it, even without a database.
- A DNS query for the name of the server :: This does not touch the server at all.
= Test the function that users need.
?order Take a server out for maintenance.
+ Drain
+ Wait for existing sessions to end
+ Carry out maintenance and test directly
+ Return it with slowly increasing load
= Nobody notices anything.
? Why is it better to store sessions in a shared cache than in the server’s memory?
- It is always faster :: The way over the network takes a little longer.
- It saves certificates on the servers :: Sessions have nothing to do with them.
+ Any server can take over
- The load balancer becomes unnecessary :: It still distributes the requests.
= Persistence is no longer needed.

== challenge | Challenge: maintenance without losing a session | 11
@text
Shop: load balancer (layer 7) in front of W1, W2, W3. Shopping baskets are in the memory of each server; persistence by cookie. Capacity: 400 requests/s per server. Current load: 750 requests/s. Longest session: 40 minutes. The health check is a TCP connect every 10 s, down after 6 failures. W2 has to be updated **today**.
@quiz
? Can the other two bear the load?
- No, each one manages only 250 :: 250 is the present load per server.
- Yes, easily, half is enough :: 750 of 800 are needed.
- It cannot be calculated from this :: Load and limit are given.
+ Yes, with hardly any reserve
= 800 against 750. So better at a quieter time.
? What happens if you simply switch W2 off now?
+ A minute of errors for every third user
- Nothing, the check notices it at once :: It needs six attempts of 10 s.
- All users are logged out :: Only those on W2 are.
- The load balancer copies the baskets to W1 :: It does not know their contents.
= 6 × 10 s until it is recognised, and the baskets on W2 are lost.
? How do you proceed?
- Restart W2 at noon, as it is quick :: At noon the load is highest.
+ In the evening: drain, wait, update, test
- Restart the load balancer first :: This would break all connections.
- Update all three at the same time :: If the update is faulty, all are down.
= No session ends prematurely: sessions last 40 minutes.
? Which change makes this unnecessary in future?
- A cookie that lasts longer :: It binds people even more firmly to W2.
- More RAM in W2 :: It would still have to be restarted.
+ Baskets in a shared store
- Distribution by DNS :: It knows neither baskets nor failures.
= Then any server can continue any session.
? What do you improve in the health check?
- A `ping` every minute is sufficient :: It is even less honest.
- It is switched off, it only causes trouble :: Then a dead server stays in the pool.
- Down after the very first failure :: One lost packet would be enough.
+ A readiness page every 5 s, down after 3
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
- A forward proxy :: It stands in front of your own users.
+ A reverse proxy
- A DNS forwarder :: It only passes on questions about names.
- A DHCP relay :: It only passes on requests for addresses.
= It stands in front of the servers.
? The browser works, another program has no network access. The company uses an explicit proxy. What do you suspect?
- The name of the server is not resolved :: With a proxy, the proxy resolves it.
- The network cable has a loose contact :: The browser would notice it as well.
+ It does not know the proxy
- The default gateway of the PC is wrong :: It applies to all programs.
= It tries the direct way.
? What is a prerequisite for TLS inspection?
- The operators of the websites agree to it :: Nobody asks them.
- HTTP/3 is active on the clients :: It tends to be blocked for this.
- The server sends its private key along :: It never does that.
+ The clients trust the proxy’s CA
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
+ `Cache-Control: private, no-store`
- `Cache-Control: public, max-age=600` :: Then a proxy may show it to others.
- `Cache-Control: no-cache` :: It may still be stored on the disk.
- No header, HTTPS is sufficient :: HTTPS protects the way, not the hard disk.
= Nobody should keep it, not even on the hard disk.
? What does no-cache mean?
- It must not be stored :: This is `no-store`.
- It never goes out of date :: This is `immutable`.
+ Ask before each use
- Only the CDN may store it :: This would be `s-maxage`.
= Storing is permitted. `no-store` forbids it.
? How do you publish a new version of a script with a storage time of one year?
- Ask all users to clear their cache :: Nobody does that.
+ Give the file a new name
- Shorten the storage time afterwards :: Whoever has it does not ask for a year.
- Change the IP address of the server :: The cache goes by the name.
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
- 1,445 ms :: This would be half of everything.
- 540 ms :: This is what two round trips take.
- Nothing at all :: The computing time is halved.
+ About 80 ms
= Less than 3 %.
? What does changing from TLS 1.2 to 1.3 save on a first visit?
- 540 ms :: This is the whole of TLS 1.2.
- 30 ms :: This is the time for DNS.
+ 270 ms
- 0 ms :: TLS 1.3 needs one round trip less.
= One round trip instead of two.
? Which measures bring the most? Choose all that apply.
+ A CDN node in Auckland
- More RAM in Vienna :: The server is not what you wait for.
+ HTTP/2 or HTTP/3
+ Cache headers for scripts and pictures
= All three attack the round trips.
? With a CDN (RTT to the node 5 ms): DNS 30, TCP 5, TLS 1.3 5, HTML 435, CSS and scripts 10, pictures 15. New total?
- 1,445 ms :: Everything except the HTML comes from nearby.
- 1,000 ms :: Add up the six numbers.
- 270 ms :: The HTML alone takes longer.
+ 500 ms
= Less than a fifth.
? What must be excluded from shared storage?
+ Booking and account pages
- The style sheet and the scripts :: They are the same for all.
- The pictures of the destinations :: They gain the most from it.
- The logo of the company :: Everyone may see it.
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
- SIP over TCP :: It only sets up and ends the call.
+ RTP over UDP
- HTTP with long answers :: It would come too late.
- RTSP over TCP :: It controls cameras and players.
= SIP only sets up and terminates.
? Why UDP rather than TCP for voice?
- TCP does not permit encryption :: TLS runs over it.
- UDP costs the provider less :: Both cost the same.
- UDP never loses packets :: It does not even notice losses.
+ A repeated packet would come too late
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
- Long pauses before each reply :: That needs a large delay.
- Nothing, the values are good :: 60 ms of jitter is a lot.
- Only an echo of their own voice :: It arises in the devices.
= Jitter is the culprit.
? A packet arrives 90 ms late with a jitter buffer of 60 ms. What happens?
- It is played later, after the others :: That would jumble the words.
- It is requested again :: It is here already, only too late.
+ It counts as lost
- The buffer grows until it fits :: Then the conversation would become sluggish.
= Its turn is over.
? Calls are only bad when large uploads are running. Where do you intervene?
- At the codec of the phones :: It is fine without uploads.
+ At the queue before the Internet line
- At the DNS server of the provider :: The calls do get through.
- At the SIP password of the phones :: Registration works.
= That is where the congestion is: priority for voice, a limit for uploads.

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
- 10 Mbit/s :: This would only be enough for voice.
- 20 Mbit/s :: The other traffic alone fills this.
- 1,000 Mbit/s :: You would pay for 40 times as much.
+ 50 Mbit/s
= 3.2 + 20 = 23.2 Mbit/s plus reserve. Voice alone would fit in 10.
? How much would be saved for voice with G.729 (24 kbit/s)?
- 56 kbit/s :: This is the saving per call.
+ 2,240 kbit/s
- 3,200 kbit/s :: This is all that G.711 needs.
- 960 kbit/s :: This is what G.729 still needs.
= 40 × 56. On a 50 Mbit/s line that is hardly worth the loss in quality.
? Which marking do the voice packets receive?
- 0 (best effort) :: Everything else has this.
- CS1 (background) :: This comes last.
+ EF (46)
- AF11 (10) :: This is for ordinary bulk data.
= Expedited forwarding.
? Before going live, you measure: delay 35 ms, jitter 4 ms, loss 0 %. At midday with 40 calls: loss 2.5 %. What is the first suspicion?
+ Voice has no priority under load
- The codec of the phones is defective :: The quiet test was perfect.
- The line is too long :: 35 ms stay the same at midday.
- The phones are too old :: They were the same in the morning.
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
- CPU load of the server at midday :: At 95 %, everybody may still be satisfied.
- Free space on the hard disk :: Users do not see it.
- Number of messages in the log :: Many lines may be harmless.
+ Share of quick answers
= For example: proportion of successful requests within 500 ms. Internal values explain, but do not say whether users are suffering.
? The host for virtual machines finds its storage by a DNS name, and the DNS server is a virtual machine on it. What is that?
- Redundancy of two important services :: There is only one of each.
+ A circular dependency
- An error budget for both services :: This is a permitted amount of failure.
- Load balancing between two machines :: Nothing is distributed here.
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
- By asking the most experienced colleague :: Nobody remembers every script.
- By switching it off and deleting it at once :: Then there is no way back.
+ By watching its connections for a month
- From the documentation of the network :: It is never complete.
= Logs and recordings, including the end of the month. Memory and documentation are incomplete.
? What belongs to the retirement in addition to switching off? Choose all that apply.
+ Removing firewall rules
+ Removing DNS records
- Giving the address to a new server the same day :: Forgotten programs would end up there.
+ Testing the last backup
= Leftovers become security holes.
? What facilitates later migrations the most?
- Long TTLs in the zone :: They delay every change.
- Fixed addresses in all programs :: Each one has to be found.
- One large server for everything :: Then everything has to move at the same time.
+ Names instead of addresses
= One record instead of sixty devices.

== challenge | Challenge: after the power failure | 26
@lab cold-start

%% exam | Network Services: final assessment
? A website shows “504 Gateway Timeout”. Which part is certainly working?
- The application behind the proxy :: It did not answer in time.
+ The path to the proxy in front
- The database of the application :: It is often the one that hangs.
- Nothing can be said about it :: Somebody has written this message.
= The error message comes from the proxy.
? How does a server know which certificate to show for several HTTPS sites on one address?
- By the port of the request :: All sites use 443.
- By the Host header :: It is still encrypted at this moment.
- By the address of the visitor :: It does not name the site.
+ By SNI in the TLS handshake
= Before the first HTTP line.
? What is an advantage of HTTP/3 with packet loss?
+ Streams do not block each other
- It repeats lost packets faster over TCP :: It does not use TCP.
- It leaves out encryption and saves data :: It always encrypts.
- It fetches the files from a nearby node :: This is what a CDN does.
= QUIC over UDP.
? Which port is used by a mail program to hand over mail with login?
- 25 :: Only servers use it among themselves.
- 993 :: This is for reading.
+ 587
- 110 :: This is for fetching, without encryption.
= Submission; 25 is for servers.
? The other mail server replied “250 queued as A77”. The recipient has nothing. Where do you continue searching?
- In your own queue :: Your server has finished with it.
+ At the other server, with the number A77
- On the sender’s PC :: The mail has left it long ago.
- In the sender’s DNS :: It is not involved any more.
= Responsibility has changed hands.
? Opening files needs 250 round trips, RTT 80 ms. How long is the waiting time?
- 2 s :: 25 round trips would take this long.
- 80 s :: Milliseconds, not seconds.
- 0.25 s :: This would be at 1 ms.
+ 20 s
= More bandwidth does not help.
? Which method for transferring files needs just one firewall port and is encrypted?
+ SFTP
- FTPS :: It needs further ports for the data.
- Passive FTP :: Many ports and no encryption.
- TFTP :: One port at first, but no login at all.
= Port 22.
? Domain logins fail although the passwords are right. What do you check early on?
- The MX records :: They concern mail.
- The cookies in the browser :: Windows logins use none.
+ The time on PC and server
- The Wi-Fi channel :: The server has answered.
= Kerberos: 5 minutes.
? Why four NTP sources rather than two?
- The time becomes twice as accurate :: Accuracy depends on the path.
+ A wrong one can be outvoted
- NTP needs an even number :: Three would work as well.
- Two of them serve for encryption :: NTS works with a single one.
= With two, there is no majority.
? A trainee is permitted to use only show commands on switches. Which protocol?
- RADIUS :: It does not ask for each command.
- SNMP :: It knows no command line.
- Kerberos :: It proves who somebody is.
+ TACACS+
= Authorisation per command.
? How do external technicians best reach an internal server?
- By publishing port 3389 :: Everyone else would find it too.
- By a shared VPN account :: Nobody knows who was there.
+ By a bastion host with their own accounts
- By VNC with a password :: Eight characters and no encryption.
= One monitored door, with MFA.
? All servers behind the load balancer are “green”, a third of the users see errors. What do you improve?
+ The check must test the function
- More servers have to be added :: A third still goes to the broken one.
- The TTL in DNS must be longer :: DNS does not know the servers.
- Another algorithm is required :: The sick server stays in the pool.
= TCP connect says little.
? Which header belongs to a page with personal data?
- `Cache-Control: public` :: Every cache on the way may pass it on.
- `Cache-Control: max-age=86400` :: It would be kept for a day.
- `ETag` on its own :: It does not forbid anything.
+ `Cache-Control: private, no-store`
= Otherwise a shared cache may deliver it to others.
? How much bandwidth does a G.711 call need at IP level per direction?
- 64 kbit/s :: This is the voice without headers.
+ 80 kbit/s
- 8 kbit/s :: This is the voice of G.729.
- 24 kbit/s :: This is G.729 with headers.
= Voice plus headers.
? An SLO of 99.95 % permits how much failure in 30 days?
- About 4 minutes :: This would be 99.99 %.
- About 43 minutes :: This would be 99.9 %.
+ About 22 minutes
- About 7 hours :: This would be 99 %.
= 43,200 × 0.0005.

? A page with 48 small files is slow on the train and fast in the office, both over HTTP/2. What slows it down?
- Six connections that block each other :: HTTP/2 uses a single one.
- The computing time of the server :: It is the same for both.
+ Losses on a single TCP connection
- The certificate, which is checked per file :: It is checked once per connection.
= Every gap stops all files behind it.
? Forty 502 errors a day, always after 60 s of idle time. What do you change?
+ The proxy closes before the server does
- The server closes before the proxy does :: This is exactly what happens now.
- The server gets more memory :: It is not overloaded.
- The proxy repeats each POST automatically :: This could trigger orders twice.
= Whoever sends requests must hang up first.
? `s_client` only shows certificate number 0 and reports code 21. Who has to act?
- The user, by importing the root :: The root is not what is missing.
- The CA, by issuing a new one :: The certificate itself is fine.
- Nobody, browsers open the page :: Programs do not.
+ The operator of the server
= The intermediate certificate belongs in the file.
?order A private key has become public. Put the steps in order.
+ Create a new key
+ Obtain and load a new certificate
+ Have the old certificate revoked
+ Look for further copies of the old key
= Revoking first would take the website down.
? A share opens by address, but not by name, since the file server was replaced. What is the cause?
- DNS still points to the old server :: Then the name would lead nowhere.
+ The ticket fits the old server’s key
- The passwords have expired :: By address they are accepted.
- Port 445 is blocked :: It is used in both cases.
= By address, Windows uses NTLM and not Kerberos.
?match What does the switch do after each answer of RADIUS server 1?
+ Access-Accept -> It opens the port
+ Access-Reject -> It refuses the user
+ No answer -> It asks server 2
= A wrong shared secret also looks like “no answer”.
? You want to open the web page of an inner switch, 10.1.0.9, on your laptop. Which command?
- `ssh -R 8443:10.1.0.9:443 jump` :: This opens the port on the jump host.
- `ssh -J jump 10.1.0.9:443` :: This would ask for a shell.
- `ssh -A jump` :: This only passes on your agent.
+ `ssh -L 8443:10.1.0.9:443 jump`
= Then open `https://localhost:8443`.
? An external tax adviser needs one web page for two months. What do you give them?
- A VPN account with access to the network :: Far too much for one page.
+ Access to this page, with an end date
- The account of a colleague on leave :: Then the log shows the wrong person.
- Port 443 open to everybody for two months :: Scanners would find it on the first day.
= Who, from where, to what, how long.
? “Least connections” sends nearly everything to W3, and the errors rise. What is wrong with W3?
- It is faster than the others and healthy :: Then there would be no errors.
- It does not accept connections :: Then the check would remove it.
+ It answers at once with an error
- It has the largest weight :: This algorithm looks at open connections.
= So it always has the fewest connections. Only an honest check helps.

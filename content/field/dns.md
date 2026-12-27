%% dns-mix | Wireshark: five questions, five fates | 25 | wireshark | dns-mix
Users report five different problems with names. All five are in this file.
@steps
1. Open the file and filter for `dns.flags.response == 1`. You see only answers.
2. Open *Flags › Reply code* in each and make it a column.
3. Find the answer with two records: an alias (CNAME) and the address behind it.
4. Find the name with a typing error. Which code comes back?
5. Find the mail server entry (MX) and its preference.
6. Open the field *[Time: …]* at the end of an answer. Which one is unusually slow? Filter: `dns.time > 1`.
7. Compare the codes NXDOMAIN and SERVFAIL: which means “does not exist”, which “I could not find out”?
@plain The answer code tells you whether the name does not exist, the server has a problem, or everything is in order but slow. || At directory enquiries: “no such name”, “our computer is down”, and “one moment, please” are three different things, even if you have no number in any case.
@quiz
?input Which alias target does the CNAME point to?
+ web.hosting.test
= The browser then uses the address of this name.
? Which reply code does the mistyped name get?
+ NXDOMAIN
- SERVFAIL
- NOERROR
- REFUSED
= Reply code 3: the name does not exist.
?input How many seconds did the slowest answer take? Give it to two decimal places.
+ 1.84
+ 1,84
= Every first visit waits that long. Afterwards the cache helps.
? A name returns SERVFAIL. What do you check?
+ The resolver and the name servers of this domain
- Your spelling :: A wrong name gives NXDOMAIN.
- The user’s cable
- The web server
= The name may well exist. The server could not find out.

%% nslookup-real | Command line: question real name servers | 25 | terminal
`nslookup` is available everywhere. `dig` shows more; on Windows you can run it in WSL.
@steps
1. `nslookup example.com`. The first two lines name the server you asked.
2. Mail servers: `nslookup -type=mx gmail.com`. Which has the lowest preference?
3. Text records: `nslookup -type=txt google.com`. Find the entry beginning with `v=spf1`.
4. Ask another resolver: `nslookup example.com 9.9.9.9`.
5. Ask for a name that cannot exist: `nslookup nothing.invalid`.
6. With dig: `dig example.com` twice in a row. Compare the TTL. Then `dig +trace example.com`.
7. Show your own cache on Windows: `ipconfig /displaydns`. Empty it: `ipconfig /flushdns`.
@plain You can ask the directory yourself instead of leaving it to the browser. || If a friend claims that a shop has closed, you call the shop yourself.
@quiz
? nslookup says “Non-authoritative answer”. What does that mean?
+ The answer comes from the memory of a resolver, not from the domain’s own server
- The answer is probably wrong
- The domain is not registered
- The server refuses to answer
= That is the normal case.
? The TTL falls from 3600 to 3570 in the second query. Why?
+ The resolver answers from its cache and counts down the remaining time
- The domain’s owner changed it
- The connection has become slower
- 30 routers were passed :: That is the TTL in the IP header.
= At zero, it asks again.
? A page opens for you with 9.9.9.9 but not with the company resolver. What have you shown?
+ The fault, or a deliberate block, is in the company resolver
- The web server is off
- The PC has a virus
- The page has no address
= The same question to two servers separates the causes.

%% docker-dns-server | Docker: run your own name server | 35 | docker, terminal
You run CoreDNS with a small zone of your own.
@steps
1. Create an empty folder with a file named `Corefile`:

```
home.test {
    file /cfg/zone
    log
    errors
}
```

2. A second file named `zone`, without a file extension:

```
$ORIGIN home.test.
@       3600 IN SOA ns admin 1 7200 3600 1209600 60
@       3600 IN NS  ns
ns           IN A   192.168.1.5
printer  300 IN A   192.168.1.60
scan     300 IN CNAME printer
```

3. Start it in this folder: `docker run --rm -p 1053:53/udp -v "${PWD}:/cfg" coredns/coredns -conf /cfg/Corefile`.
4. In a second window: `nslookup -port=1053 printer.home.test 127.0.0.1`.
5. Ask for `scan.home.test` and for `nas.home.test`. Read the log in the first window.
6. Change the printer’s address, raise the serial number from 1 to 2 and wait about a minute. Ask again.
7. Stop with Ctrl+C. The container removes itself.
@plain A zone file is a list: name, type, value. The server only reads it out. || A telephone list on the office wall. Someone looks after it, and when a number changes, a new date goes at the top.
@quiz
? What does the question for nas.home.test return?
+ NXDOMAIN, because the zone does not contain the name
- SERVFAIL, because the server is overloaded
- The printer’s address
- No answer at all
= The server is responsible for the zone and can say so with certainty.
? What is the purpose of the serial number in the SOA record?
+ It shows that the zone has changed, for example to secondary servers
- It counts the queries
- It protects the zone with a password
- It is the port number
= Forgetting to raise it is one of the classic mistakes.
? Why does the example use port 1053 on your computer?
+ Port 53 is often in use already or needs special rights
- DNS does not work on port 53 in Docker
- 1053 is the encrypted DNS port
- nslookup only supports high ports
= Inside the container the server still listens on 53.

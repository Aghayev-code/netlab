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
- SERVFAIL :: This means “I could not find out”.
+ NXDOMAIN
- NOERROR :: This name does not exist, so there is no success.
- REFUSED :: The server has answered the question.
= Reply code 3: the name does not exist.
?input How many seconds did the slowest answer take? Give it to two decimal places.
+ 1.84
+ 1,84
= Every first visit waits that long. Afterwards the cache helps.
? A name returns SERVFAIL. What do you check?
- Your spelling of the name :: A wrong name gives NXDOMAIN.
- The network cable of the user :: Then no answer would arrive.
- The web server behind the name :: DNS does not ask it.
+ The name servers of this domain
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
@proof The output of steps 2, 3 and 5.
* The mail servers with their preference ~~ mail exchanger = (\d+ )?\S*gmail-smtp-in\S*google\.com
* The SPF entry ~~ v=spf1 include:_spf\.google\.com
* The name that does not exist ~~ nothing\.invalid.*(NXDOMAIN|Non-existent domain)
@quiz
? nslookup says “Non-authoritative answer”. What does that mean?
+ The answer comes from a resolver
- The answer is probably wrong :: It is almost always right.
- The domain is not registered :: Then there would be no address.
- The server refuses to answer :: It has just answered.
= It comes from its memory or was fetched for you, and not from the domain’s own server. That is the normal case.
? The TTL falls from 3600 to 3570 in the second query. Why?
- The owner of the domain has lowered it :: Then the cache would not know yet.
- The connection has become slower :: The TTL does not measure speed.
+ The cache counts the time down
- The answer has passed 30 routers :: That is the TTL in the IP header.
= At zero, it asks again.
? A page opens for you with 9.9.9.9 but not with the company resolver. What have you shown?
- The web server is switched off :: With 9.9.9.9, it is reachable.
+ The cause is in the company resolver
- The PC has been infected by a virus :: Nothing points to that.
- The page has no address at all :: 9.9.9.9 has just supplied one.
= A fault or a deliberate block. The same question to two servers separates the causes.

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

3. Start it in this folder: `docker run --rm -p 1053:53/udp -v "${PWD}:/cfg" coredns/coredns:1.15.0 -conf /cfg/Corefile`.
4. In a second window: `nslookup -port=1053 printer.home.test 127.0.0.1`.
5. Ask for `scan.home.test` and for `nas.home.test`. Read the log in the first window.
6. Change the printer’s address, raise the serial number from 1 to 2 and wait about a minute. Ask again.
7. Stop with Ctrl+C. The container removes itself.
@plain A zone file is a list: name, type, value. The server only reads it out. || A telephone list on the office wall. Someone looks after it, and when a number changes, a new date goes at the top.
@proof The log of CoreDNS from the first window, after step 6.
* A question for the alias scan ~~ A IN scan\.home\.test\..* NOERROR
* A question for a name that is not in the zone ~~ A IN nas\.home\.test\..* NXDOMAIN
* The changed zone has been loaded ~~ Successfully reloaded zone "home\.test\.".* (?!1 SOA)\d+ SOA serial
@quiz
? What does the question for nas.home.test return?
- SERVFAIL, the server is overloaded :: It answers at once.
- The address of the printer :: The zone never guesses.
- No answer at all :: A “no” is an answer as well.
+ NXDOMAIN, there is no such name
= The server is responsible for the zone and can say so with certainty.
? What is the purpose of the serial number in the SOA record?
+ It shows that the zone has changed
- It counts the queries to the server :: Only you change it.
- It protects the zone with a password :: Everyone can read it.
- It is the port number of the zone :: The port stands in the command.
= Forgetting to raise it is one of the classic mistakes.
? Why does the example use port 1053 on your computer?
- DNS does not work on port 53 in Docker :: Inside the container it listens there.
- Port 1053 is the encrypted DNS port :: That is 853.
+ Port 53 is often in use already
- nslookup only supports high ports :: Without `-port` it uses 53.
= Or it needs special rights. Inside the container the server still listens on 53.


%% dns-long | Wireshark: the answer that did not fit | 25 | wireshark | dns-long
A PC asks two resolvers for the same long TXT record. With one it works, with the other it does not.
@steps
1. Open the file and filter for `dns`. Find the two names `note.example.test` and `keys.example.test`.
2. Open a question and then *Additional records › OPT*. How large may the answer be?
3. Filter for `dns.flags.truncated == 1`. How many answers are in these packets?
4. Clear the filter and look at what the PC does immediately after the first of them.
5. Open frame 11. In front of the DNS part there is now a field *Length*, which only exists over TCP. Filter: `dns.length`.
6. Filter for `ip.addr == 192.168.1.6`. Compare the course with that at 192.168.1.5.
7. Write one sentence for the operator of 192.168.1.6: what is open, what is blocked, how you can tell.
@plain Short answers come by postcard, long ones by parcel. If the gate for parcels is closed, all postcards still arrive, and nobody thinks of the gate. || “But your letters always arrive!”, says the porter. True, only the boots you ordered have been lying outside for three days.
@quiz
?input How many answers have the flag “truncated”?
+ 2
= One from each of the two resolvers.
?input How many bytes does the long answer over TCP have (field dns.length)?
+ 1750
= The PC had allowed 1232 over UDP.
?input How many SYN packets does the PC send to 192.168.1.6?
+ 4
= One attempt and three repetitions, without an answer.
? What is the most likely cause at 192.168.1.6?
- The resolver is switched off :: It answers over UDP, even afterwards.
- The name does not exist there :: Then NXDOMAIN would come.
+ A firewall drops TCP 53
- The TTL of the record is too short :: It has nothing to do with the connection.
= No SYN-ACK and no RST: somebody discards silently.
? Why does nobody notice this for months?
+ Most answers are short
- TCP 53 is only used for zone transfers :: It is needed for every long answer.
- Windows repairs the fault by itself :: It waits and gives up.
- The long answer comes later by UDP :: It does not fit in there.
= It is caught by long TXT records, many MX records or DNSSEC keys.

%% docker-bind-dnssec | Docker: sign a zone and break it on purpose | 50 | docker, terminal
You run BIND, the most widespread name server, sign your own zone and watch the check fail twice. We ran all commands on Ubuntu 24.04 with BIND 9.18, but directly and not inside Docker.
@steps
1. Start a container and install the tools:

```
docker run -it --rm ubuntu:24.04 bash
apt-get update && apt-get install -y bind9 bind9-utils bind9-dnsutils nano
mkdir /lab && cd /lab
```

2. Create the zone `db.bakery.test` with `nano`:

```
$TTL 300
@    IN SOA ns1 hostmaster 1 3600 900 1209600 300
     IN NS  ns1
     IN A   203.0.113.10
ns1  IN A   127.0.0.1
www  IN CNAME bakery.test.
mail IN A   203.0.113.20
```

3. Check it: `named-checkzone bakery.test db.bakery.test`. Then remove the final dot after `bakery.test.` in the www line and look at what the zone really says: `named-compilezone -o - bakery.test db.bakery.test | grep www`. The check still says OK! Put the dot back.
4. Create two keys and sign:

```
dnssec-keygen -a ECDSAP256SHA256 bakery.test
dnssec-keygen -a ECDSAP256SHA256 -f KSK bakery.test
dnssec-signzone -S -o bakery.test db.bakery.test
cat dsset-bakery.test.
```

The last line is the DS record that you would hand to the registrar.

5. Create `named.conf`, then start the server in the background:

```
options { directory "/lab"; pid-file "named.pid"; recursion no;
          listen-on { 127.0.0.1; }; listen-on-v6 { none; }; allow-transfer { none; }; };
controls { };
zone "bakery.test" { type primary; file "db.bakery.test.signed"; };
```

```
named-checkconf named.conf && named -c named.conf
dig @127.0.0.1 www.bakery.test +dnssec +norecurse
dig @127.0.0.1 example.org | grep status
```

6. Here nobody plays the parent zone. So you give the checking tool the DS record yourself, as its trust anchor:

```
echo "trust-anchors { bakery.test. static-ds $(awk '{print $4,$5,$6,"\""$7$8"\""}' dsset-bakery.test.); };" > anchor
delv @127.0.0.1 -a anchor +root=bakery.test www.bakery.test A
```

The first line must say `; fully validated`.

7. Be the forger: change an address in the signed file, without signing again.

```
sed -i 's/203.0.113.20/203.0.113.66/' db.bakery.test.signed
kill $(cat named.pid); sleep 1; named -c named.conf; sleep 1
dig @127.0.0.1 mail.bakery.test +short
delv @127.0.0.1 -a anchor +root=bakery.test mail.bakery.test A
```

`dig` believes the false address. `delv` reports `RRSIG failed to verify`.

8. Be the forgetful administrator: sign with a period that is long over.

```
dnssec-signzone -P -S -s 20260101000000 -e 20260201000000 -o bakery.test db.bakery.test
kill $(cat named.pid); sleep 1; named -c named.conf; sleep 1
delv @127.0.0.1 -a anchor +root=bakery.test mail.bakery.test A
```

9. Repair it: sign once more without dates, restart, check. Finish with `exit`. The container deletes itself.
@plain The server does not notice that something is wrong. Only whoever checks the signature notices it. || A forged banknote lies in the till like all the others. It is only noticed by the cashier who holds it up to the light.
@proof The output of `delv` from steps 6, 7 and 8.
* The signature is valid ~~ ^; fully validated
* The false address is noticed ~~ RRSIG failed to verify
* The expired signature is noticed ~~ RRSIG has expired
@quiz
? The final dot is missing, but named-checkzone says OK. Why?
- The tool ignores all CNAME records :: It checks them as well.
+ The line is valid, only not what you meant
- It repairs missing dots silently :: Then you would not see the doubled name.
- It only checks the serial number :: It reads the whole zone.
= `bakery.test.bakery.test.` is a permitted name. No tool knows what you wanted.
? In step 7, dig shows the false address without a warning. Why?
- dig uses an old copy from the cache :: The address shown is the new, false one.
- The server has signed the change itself :: Then delv would be content.
- The address is right after all :: You have changed it yourself.
+ It does not check signatures
= dig shows what arrives. Checking is the job of the resolver or of delv.
? Which role does the file “anchor” play here?
+ It replaces the DS record of the parent
- It contains the private key of the zone :: That stays in the file ending in .private.
- It contains the addresses of the zone :: They are in the zone file.
- It switches the check off :: It is what makes it possible.
= In the real world, the chain begins at the root key, which every checking resolver already has.
? After step 8, what would visitors with a checking resolver see?
- The website, but with a warning in the browser :: The browser does not get an address.
- The false address of step 7 :: The zone contains the right one again.
+ Nothing, they would get SERVFAIL
- NXDOMAIN, as if the name were deleted :: The name still exists.
= The data is right, and the domain is gone anyway. This is why you monitor the expiry date.

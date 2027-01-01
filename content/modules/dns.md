%% dns-hierarchy | The DNS Tree | A distributed database without a centre.
== tree-and-zones | Root, domains and zones | 12
@goals
- Read a name from right to left
- Distinguish domain and zone
- Explain why the system scales
@terms
- Label: part of a name between two dots, at most 63 characters
- FQDN: Fully Qualified Domain Name, complete name up to the root, with a final dot
- TLD: Top-Level Domain, for example com, org, de
- Zone: part of the tree managed by one party in one place
@theory
### A tree standing on its head
`www.shop.example.com.` is read from right to left:

```
.                    root
└ com                top-level domain
  └ example          registered by a company
    └ shop           subdomain, created by the company itself
      └ www          a host
```

The final dot is the root. Usually it is left out, but in zone files it is decisive, as you will see. A name may have at most 253 characters, a label 63. Upper and lower case do not matter.
### Domain or zone?
A **domain** is a name with everything beneath it. A **zone** is what *one* administrator manages in *one* file.

If example.com puts all its names into one file, domain and zone are the same. If it hands over `lab.example.com` to the research department with its own name servers, there are two zones: `example.com` *without* lab, and `lab.example.com`. The domain example.com includes both.

The cut between them is called **delegation**. It is the trick of the whole system: every level only knows its immediate children.
### Why does it work for the entire world?
- **13 root addresses** (a to m.root-servers.net), behind them nearly 2,000 servers in all parts of the world by anycast. They only know the TLDs, about 1,400 of them.
- The **TLD servers** for .com know about 150 million names, but only *who is responsible* for each.
- The **authoritative servers** of a domain know the actual addresses.
- **Resolvers** remember answers. That is why most questions never reach the top.

Nobody has the entire list, and no one needs it. In 1983, before DNS, it did exist: a text file HOSTS.TXT that everyone fetched from one computer in California. At a few hundred hosts, this was no longer manageable.
@example Research wants its freedom
A university’s research department creates new names daily and each time writes a ticket to the IT department. After delegating `lab.uni.example`, the department runs its own zone. For the central IT, two NS records remain. Errors in the research zone no longer affect the university’s mail, and no ticket has been needed since.
@check
? In “mail.berlin.example.org”, which part is the top-level domain?
- mail :: This is the host, the most specific part.
- example :: This is the registered domain.
+ org
- berlin :: This is a subdomain made by the owner.
= Read from the right.
? example.com has delegated lab.example.com. Which statement is right?
- lab belongs neither to the domain nor to the zone :: The domain includes everything below its name.
+ lab is in the domain but not in the zone
- lab has become a top-level domain of its own :: Those stand directly below the root.
- Both names still belong to one and the same zone :: Then there would be no delegation.
= The zone ends at the delegation.
? What does a .com server know about example.com?
- The addresses of all its hosts :: Only the servers of example.com know them.
- The address of www.example.com :: It lies one step further down.
- The name and address of the owner :: The registry keeps them, but not in DNS.
+ The name servers responsible for it
= Each level only knows the next one.

== delegation-and-roles | Delegation, glue and who changes what | 12
@goals
- Explain how responsibility is passed on
- Say why glue records are necessary
- Distinguish registry, registrar and registrant
@terms
- NS record: names a responsible name server
- Glue record: address of a name server that is delivered along by the parent zone
- Registry: runs a TLD; registrar: sells domains; registrant: owns one
- Lame delegation: an NS record points to a server that is not responsible
@theory
### Two places must match
The zone `com` contains:

```
example.com.   NS   ns1.example.com.
example.com.   NS   ns2.example.com.
```

The zone `example.com` contains the same NS records itself. The upper ones lead the way, the lower ones are the owner’s own statement. If they do not match, everything works *partly*: some resolvers use the old servers, others the new ones.
### The chicken and the egg
To find example.com, the resolver must ask `ns1.example.com`. But what is its address? It lies in the zone example.com, which it cannot reach yet. That is why the parent zone supplies the address: the **glue record**.

```
ns1.example.com.   A   203.0.113.53      (glue in the zone com)
```

Glue is only required if the name server is *within* the delegated zone. For `ns1.provider.net` it is not.

A typical trap: you give ns1 a new address and change it in your own zone, but not the glue at the registrar. The world continues to ask at the old address.

::digtree second=on | First take away the glue, then enter an old address, and finally switch off ns2. Which faults do the visitors notice?
### Who is who?
| Role | Example | Does |
|---|---|---|
| Registry | operator of .org | runs the TLD’s servers |
| Registrar | your domain provider | passes your changes on to the registry |
| Registrant | your company | owner, decides |
| DNS operator | host, cloud or yourself | runs the authoritative servers |

Registrar and DNS operator are often the same company, but do not have to be. “I change the name servers” happens at the **registrar**, “I change an address” with the **DNS operator**.

The most common cause of a total failure of a domain is not technical: it was not **renewed**. Second place: the account belongs to a former employee.
@example The domain in a private account
A company with 80 employees suddenly loses its website and mail. The domain has expired. Renewal notices were sent to the private address of the agency that had registered it eleven years ago, and that no longer exists. Proof of ownership takes four days. Since then, there has been a company account with two administrators, automatic renewal and an alert 60 days before expiry.
@check
? When is a glue record necessary?
+ If the name server lies in its own zone
- For every name server that is entered :: For ns1.provider.net the normal way is enough.
- If the zone has only one name server :: The number does not matter, the name does.
- Only if the name server uses IPv6 :: Glue exists for A and AAAA alike.
= Otherwise its address cannot be found.
? You want to entrust another provider with your zone. Where do you change the name servers?
- In the A record of the domain :: It leads to the website, not to the zone.
+ At the registrar
- With the operators of the root servers :: They only know the TLDs.
- In the DNS settings of each PC :: These name the resolver of the PC.
= It passes the NS records to the registry.
? What is a lame delegation?
- A name server that answers very slowly :: Slow is not wrong.
- A zone for which no web server exists :: Many zones only serve mail.
+ An NS record to a server without the zone
- A domain that was not renewed in time :: Then the whole delegation disappears.
= The question arrives at the wrong place.

== challenge | Challenge: three delegation paths | 11
@text
```
Zone "."            test.            NS  ns.nic.test.
Zone "test."        ns.nic.test.     A   198.51.100.1
                    alpha.test.      NS  ns1.alpha.test.
                    ns1.alpha.test.  A   203.0.113.5          (glue)
                    beta.test.       NS  ns1.hoster.test.
                    hoster.test.     NS  ns1.hoster.test.
                    ns1.hoster.test. A   203.0.113.9          (glue)
                    gamma.test.      NS  ns1.gamma.test.
                    (no address for ns1.gamma.test)
Zone "alpha.test."  ns1              A   203.0.113.77         (moved yesterday)
                    www              A   192.0.2.10
                    dev.alpha.test.  NS  ns1.hoster.test.
```
203.0.113.5 has been switched off since yesterday.
@quiz
?order A resolver with an empty cache looks for www.beta.test. Whom does it ask?
+ A root server
+ 198.51.100.1 (test)
+ 203.0.113.9 (beta.test)
= The address of ns1.hoster.test comes along as glue.
? Why does alpha.test not work for new visitors?
- The name www has no record in the zone :: It has one: 192.0.2.10.
- The TTL of the zone has been chosen too long :: The fault concerns new visitors, without a cache.
- alpha.test is not delegated at all :: There is an NS record in test.
+ The glue still shows the old address
= The parent zone leads to 203.0.113.5.
? Who must correct this?
- The operators of the root servers :: They know nothing below test.
+ The owner of alpha.test
- The operator of ns1.hoster.test :: This server is responsible for dev and beta.
- The visitors, by clearing their cache :: New visitors have nothing in the cache.
= Glue is in the parent zone and is changed through the registrar.
? What is wrong with gamma.test?
+ The glue is missing
- It has too many name servers :: It has only one.
- Its name server has the wrong name :: Any name is permitted.
- It is missing in the root zone :: The root only lists test.
= Chicken and egg.
? In which zone do you add dev2.dev.alpha.test?
- In alpha.test on ns1.alpha.test :: It has given dev away.
- In test on ns.nic.test :: It only knows the next level.
+ In dev.alpha.test on ns1.hoster.test
- In hoster.test on ns1.hoster.test :: The right server, but the wrong zone.
= dev.alpha.test is delegated.

%% dns-message | The DNS Message | What question and answer look like on the wire.
== message-fields | One form for question and answer | 14
@goals
- Name the five parts of a DNS message
- Read the flags and say who has answered
- Assign every line of `dig` to its place in the message
@terms
- Header: 12 bytes with ID, flags and four counters
- Section: list of records with the same role
- Referral: answer without an answer, it only says whom to ask next
- RCODE: result of the query as a number
@theory
### Five parts, always in the same order
Question and answer use the same form. In the question, most of it is simply empty.

| Part | Contents | In a question | In an answer |
|---|---|---|---|
| Header | ID, flags, counters | ID chosen at random | the same ID |
| Question | name, type, class | what is wanted | repeated unchanged |
| Answer | records for the name | empty | what was found |
| Authority | who is responsible | empty | NS for a referral, SOA for “does not exist” |
| Additional | useful extras | EDNS | glue addresses, EDNS |

The ID connects an answer with its question. Two questions sent at the same time may be answered in any order.
### Seven flags and a result
Two bytes of the header tell you almost everything about the sender:

- **QR**: 0 = question, 1 = answer
- **AA**: the sender is responsible for the zone. It is not reading from a cache.
- **TC**: the answer was cut off because it was too large
- **RD**: “please do the whole search for me”, set by the PC and repeated in the answer
- **RA**: “I do search for others”
- **AD**: the signatures have been checked. **CD**: please do not check them.
- **RCODE**: the result, 0 NOERROR, 2 SERVFAIL, 3 NXDOMAIN, 5 REFUSED

Two patterns are worth remembering. `qr aa` comes from the source itself. `qr rd ra` comes from a resolver that has searched or remembered.

::dnsmsg id=answer | Click the bytes of the flags first, then the bytes beginning with c0. Compare the query and the answer.
### Writing a name only once
In the message, a name has no dots. Each label is preceded by its length: `03 www 06 bakery 04 test 00`. The zero at the end is the root.

If the same name occurs again, there is only a **pointer** of two bytes: `c0 0c` means “continue reading at byte 12”. The question begins at byte 12, so you see `c00c` in nearly every answer. That saves space, and it is a favourite place for programming errors: a pointer that points to itself has crashed more than one DNS program.
### The same message in dig
`dig` prints nothing else than these five parts. This is a real answer of a BIND server in our test network:

```
$ dig @10.53.0.12 bakery.test NS +norecurse
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 58149
;; flags: qr; QUERY: 1, ANSWER: 0, AUTHORITY: 2, ADDITIONAL: 3

;; QUESTION SECTION:
;bakery.test.                   IN      NS

;; AUTHORITY SECTION:
bakery.test.            3600    IN      NS      ns1.bakery.test.
bakery.test.            3600    IN      NS      ns2.bakery.test.

;; ADDITIONAL SECTION:
ns2.bakery.test.        3600    IN      A       10.53.0.14
ns1.bakery.test.        3600    IN      A       10.53.0.13
```

Read it like this: no error, but ANSWER is 0 and the flag `aa` is missing. So this server does not know the answer. It names two servers that do, and gives you their addresses at once. That is a **referral** with glue. The third additional record is EDNS, which `dig` shows separately.
@example “But it says NOERROR”
A trainee checks a new domain at the server of the TLD and reports: “Everything fine, status NOERROR.” The website still cannot be found. A colleague points to one line: `ANSWER: 0, AUTHORITY: 2`. The server had not answered at all but referred to two name servers, and on both of them the zone had not been created yet. Since then the trainee reads the counters before the status.
@check
? An answer shows `flags: qr aa rd` and one record. Who has sent it?
- A resolver that has just searched for it :: Then `ra` would be set and `aa` missing.
+ A server responsible for the zone
- The cache of your own computer :: It does not send DNS messages with `aa`.
- A root server on behalf of the zone :: Root servers only refer you to the TLD.
= The flag aa stands for “authoritative answer”.
? NOERROR, ANSWER: 0, AUTHORITY: 2 with NS records, no flag `aa`. What is this?
- A name that does not exist in the zone :: That would be NXDOMAIN with an SOA record.
- An answer that was too large for UDP :: Then the flag `tc` would be set.
+ A referral to other servers
- A name without an IPv6 address :: There you would see the SOA record, not NS.
= The server says who knows it.
? In an answer, the name of a record consists only of the bytes `c0 0c`. What does this mean?
+ The name is at byte 12 of the message
- The name was encrypted by the server :: DNS messages like this are in plain text.
- The name consists of twelve characters :: The length would stand alone, without c0.
- The record belongs to the root zone :: The root is a single zero byte.
= That is where the question begins, so the name does not have to be repeated.
@practice Read a referral | dnsmsg id=referral
Stay with “Referral from the parent zone”. Click through the bytes from top to bottom.
?input Which address does the message contain for ns1.bakery.test?
+ 203.0.113.53
= This is the glue, in the section Additional.
?input At which byte does the name “www.bakery.test” begin?
+ 12
= Directly after the header of 12 bytes.
? Compare the flags with those of “Answer with an alias”. What is missing here?
- The mark that this is an answer :: QR is 1 in both.
- The result of the query :: The RCODE is NOERROR in both.
- The ID of the question :: Every message has an ID.
+ The offer to search for others
= RA is 0. Servers of a parent zone do not search for anybody.

== size-and-tcp | Large answers: EDNS and TCP | 12
@goals
- Say when DNS changes from UDP to TCP
- Explain the number 1,232
- Recognise a blocked TCP 53 by its symptoms
@terms
- EDNS: extension with which a client says how large an answer may be
- OPT: pseudo-record that carries EDNS
- Truncated: cut off, marked by the flag TC
@theory
### 512 bytes were once enough
In 1987, an answer over UDP was allowed 512 bytes at most. For an address that is plenty. Today answers carry several IPv6 addresses, long TXT records with keys, and signatures.

That is why clients send along an extra record of the type **OPT**. It is called **EDNS** and says: “I accept answers up to so many bytes over UDP.” If it is missing, the old limit applies.
### Too large: the flag TC
If the answer does not fit, the server sends what fits, or nothing at all, and sets **TC**. The client then asks the same question again over **TCP**. On a real server it looks like this:

```
$ dig @10.53.0.13 big.bakery.test TXT +noedns +ignore
;; flags: qr aa tc rd ad; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 0
;; MSG SIZE  rcvd: 462

$ dig @10.53.0.13 big.bakery.test TXT +noedns
;; Truncated, retrying in TCP mode.
;; flags: qr aa rd; QUERY: 1, ANSWER: 3, AUTHORITY: 0, ADDITIONAL: 0
;; SERVER: 10.53.0.13#53(10.53.0.13) (TCP)
;; MSG SIZE  rcvd: 675
```

Two of three records fitted into the first answer. The user notices nothing of the second attempt, apart from about two additional round trips.
### Where the 1,232 comes from
You could also announce 4,096 bytes. Then the answer travels in **fragments**, and many firewalls discard fragments. The client gets nothing and waits for the timeout, because no TC flag tells it anything.

So since 2020, DNS programs have agreed on a value that fits everywhere: 1,280 bytes, the smallest packet that every IPv6 network must carry, minus 40 for the IPv6 header, minus 8 for UDP = **1,232**. Anything larger goes over TCP from the start.

::bigdns size=1650 tcp=off | Repair the fault with the firewall. Then try 4,096 bytes on both sides and block the fragments.
### TCP 53 is part of DNS
“DNS uses UDP 53, TCP is only for zone transfers” is an old mistake that lives on in many firewall rules. Every DNS server **must** also answer over TCP. Otherwise most names work, and some do not: exactly those with signatures, long mail records or many addresses.

Test both ways separately: `dig @server name TXT +notcp` and `dig @server name TXT +tcp`.
@example Mail only to some customers
Since the new firewall was installed, a company’s mail server delivers to most recipients, but to three large customers it reports “DNS timeout”. All three have long TXT records. The rule on the firewall reads “permit udp any any eq 53”. A second line for TCP solves the case. `dig +tcp` would have shown the cause in five seconds.
@check
? An answer has the flag TC. What does the client do?
- It asks the next name server in the list :: The others would have the same large answer.
- It uses the part that has arrived :: Incomplete data must not be used or cached.
+ It asks the same question over TCP
- It halves the size and tries UDP again :: There is no such procedure in DNS.
= TC means “truncated”.
? Why do many servers limit UDP answers to 1,232 bytes?
+ So that no fragments are created anywhere
- Because UDP cannot carry more than that :: UDP can carry up to about 65,000 bytes.
- Because a longer answer could be forged :: The size does not protect against that.
- So that the cache does not become too full :: The cache stores answers from TCP as well.
= 1,280 − 40 − 8 fits into every IPv6 network.
? A firewall permits only UDP 53. What do the users notice?
- No name can be resolved any more :: Short answers still arrive over UDP.
- All names are resolved more slowly :: Names with short answers are as fast as before.
- Nothing, TCP is only for zone transfers :: That is the old mistake behind this rule.
+ Only names with long answers fail
= That is why the fault looks so random.

== challenge | Challenge: read five answers | 12
@text
Five answers to different questions, shortened to the lines that matter. The PC asks the resolver 10.0.0.2. The zone shop.test lies on 203.0.113.53.

```
A  status: NOERROR   flags: qr rd ra     ANSWER: 1  AUTHORITY: 0   www.shop.test.  212  IN A
B  status: NOERROR   flags: qr aa        ANSWER: 1  AUTHORITY: 0   www.shop.test.  300  IN A
C  status: NOERROR   flags: qr           ANSWER: 0  AUTHORITY: 2   shop.test.  86400  IN NS
D  status: NXDOMAIN  flags: qr rd ra     ANSWER: 0  AUTHORITY: 1   shop.test.  600  IN SOA
E  status: NOERROR   flags: qr aa tc     ANSWER: 0  AUTHORITY: 0
```
@quiz
?match Who or what has sent the answer?
+ A -> The cache of the resolver
+ B -> The server of the zone
+ C -> A server of the parent zone
= A has a used-up TTL and no aa. B has aa and the full TTL. C only refers.
? How long does the resolver remember what it says in answer D?
- Until the cache is cleared by hand :: Negative answers also expire.
+ 600 seconds at most
- Not at all, the name does not exist :: “Does not exist” is remembered as well.
- 86,400 seconds, as in answer C :: That is the TTL of other records.
= The SOA record comes along for exactly this purpose.
? What happens next after answer E?
- The client reports that the name is missing :: The status is NOERROR.
- The client waits for the second part :: Over UDP, nothing else will come.
- The client asks the parent zone :: The server with aa is already the right one.
+ The client opens TCP to port 53
= tc is set: the same question again, this time over TCP.
? You have changed the address of www. Which answer shows that the zone itself is right?
- A, because it reached your PC :: It may be an old copy.
- C, because it names the servers :: It contains no address of www.
+ B, because of the flag aa
- Both A and B, they are the same :: The TTL of A shows that it is a copy.
= Test at the source first, then in the cache.

%% dns-records | Resource Records | More than addresses.
== addresses-and-aliases | A, AAAA, CNAME and wildcards | 12
@goals
- Choose the right type
- Avoid CNAME traps
- Predict when a wildcard answers
@terms
- Record: entry with name, TTL, class IN, type and data
- CNAME: alias that points to the actual name
- Apex: the name of the zone itself, for example example.com
- Wildcard: record with `*` that answers for names nobody has created
@theory
### The basic types
```
bakery.test.        3600  IN  A      203.0.113.10
bakery.test.        3600  IN  AAAA   2001:db8:7::10
www.bakery.test.    3600  IN  CNAME  bakery.test.
```

Several A records for one name are permitted. The server returns all, in changing order. This is *round robin*: it distributes roughly but does not recognise failures.
### CNAME: “I am really called …”
The resolver replaces the name and starts afresh. Practical: if the address changes, you change *one* record.

Three rules that are constantly violated:

1. A CNAME stands **alone**. No other record may exist for the same name.
2. Therefore **none at the apex**: bakery.test itself has SOA and NS records. Whoever wants to point the bare domain to a cloud service uses their DNS operator’s special function (*ALIAS*, *ANAME*, flattening) or the newer **HTTPS** record.
3. MX and NS must **not** point to a CNAME.

Chains (a → b → c → d) are permitted but slow down each first call and break at any point.
### One record for all other names
```
*.dev.bakery.test.   3600  IN  A   203.0.113.80
```

Now every name below `dev` has an address: `x.dev`, `test7.dev`, and the typing error `tset.dev` as well. That is practical for test systems, and there are two traps:

- A wildcard only answers if the name does **not exist at all**. If you create `api.dev` with only a TXT record, `api.dev` loses its address from the wildcard.
- Typing errors no longer give NXDOMAIN. They lead to a server that does not know the name, and the search begins at the wrong place.

::zone id=clean name=www.bakery.test type=A | A real zone file. Query names and types, change records and watch the checks.
@example The mail that vanished with the website
A company moves its website to a cloud service whose instructions say: “Create a CNAME for your domain to app.cloud.example.” The administrator does this for company.example itself. The web interface permits it. From that hour on, no mail arrives: the MX record of the same name is hidden behind the CNAME. Using ALIAS instead, both work.
@check
? Why is a CNAME not permitted at the apex of a zone?
- The name of a zone is too short for an alias :: Length does not matter.
- An alias only works below a top-level domain :: Aliases are possible anywhere else.
- Visitors would get the address twice :: The resolver follows the alias once.
+ SOA and NS already stand there
= Rule 1 leads to rule 2.
? The zone contains `*.dev A 203.0.113.80` and `api.dev TXT "team 4"`. What does a question for api.dev, type A, return?
- 203.0.113.80, from the wildcard :: It only answers for names that do not exist.
- NXDOMAIN, there is no such name :: It exists, with a TXT record.
- The text “team 4” instead of an address :: A server never changes the type.
+ NOERROR, but no address
= Give api.dev an A record of its own.
? You move the web server to a new address. `www` and `shop` are aliases of `web`. How many records do you change?
- All three of them :: Aliases contain no address.
+ Only the one of `web`
- Only the two aliases :: They still point to the right name.
- None, the resolver finds out :: It believes what the zone says.
= This is the benefit of aliases. If there is an AAAA record, change it as well.
@practice Query the zone | zone id=clean
Use the query form below the zone file.
? How many answers do you get for www.bakery.test, type A?
- 1 :: The alias would be missing.
- 0 :: The name exists.
+ 2
- 3 :: There is only one alias and one address.
= The CNAME and the address behind it.
? What does the server answer for mail.bakery.test, type AAAA?
+ NOERROR with 0 answers
- NXDOMAIN, the name does not exist :: It exists, with an A record.
- REFUSED, the type is unknown :: The server knows this type well.
- The IPv4 address instead :: A server never changes the type.
= The name exists, only not with this type.
?input Which TTL does shop.bakery.test have?
+ 300
= It overrides the $TTL.

== reverse-records | From address to name | 11
@goals
- Write the reverse name of an IPv4 and an IPv6 address
- Check name and address in both directions
- Find out who is allowed to change a PTR record
@terms
- PTR: mapping from address to name
- in-addr.arpa: branch of the tree for reversed IPv4 addresses
- Forward-confirmed: the name leads back to the same address
@theory
### Backwards
For 203.0.113.10 the PTR record is called

```
10.113.0.203.in-addr.arpa.   PTR   bakery.test.
```

The octets are reversed because DNS reads from right to left from general to specific, and addresses the other way round. With IPv6, each hexadecimal digit is reversed individually, below `ip6.arpa`.

The PTR zone belongs to whoever owns the **address block**, usually the provider, not to the owner of the domain. It is needed for mail, logs and traceroute.
### There and back
A PTR record is only a claim: whoever owns the address block can write any name there, even yours. Therefore programs check in both directions:

```
203.0.113.25        → PTR → mail.bakery.test.
mail.bakery.test.   → A   → 203.0.113.25        both match
```

Mail servers demand exactly this. If a PTR is missing, or if it does not match, many recipients refuse your mail. Never use a PTR name as proof of identity without the second step.
### IPv6 and small blocks
With IPv6, all 32 digits are written individually, zeros included:

```
2001:db8:7::10
0.1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.7.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa.
```

Nobody types this by hand. `dig -x 2001:db8:7::10` does it for you.

The tree can only be cut at dots, so with IPv4 only at /8, /16 and /24. If you have eight addresses, the provider keeps the zone. Either it enters your PTR records for you, or it places a CNAME for each of your addresses that points into a zone of yours. Many cloud providers offer a field for this beside the address.
@example The invoice that came back
A company moves its mail server to a new line. SPF and MX are adapted, yet two customers refuse every invoice: `550 Client host rejected: cannot find your reverse hostname`. For three days the administrator looks for the fault in their own zone. But the PTR record lies in the zone of the new provider. A short message to its support, and an hour later the invoices arrive.

@check
? What is the PTR name for 192.0.2.77?
- 192.0.2.77.in-addr.arpa :: Not reversed.
+ 77.2.0.192.in-addr.arpa
- 77.192.0.2.in-addr.arpa :: Only the last octet has moved.
- 77.2.0.192.ip6.arpa :: This branch is for IPv6.
= Octets reversed.
? Who manages the PTR record of your public address?
- The registrar at which you bought the domain :: It manages names, not addresses.
- Whoever looks after the zone of your domain :: The reverse name lies in another zone.
+ The owner of the address block
- The operators of the root servers :: They only lead to the branch arpa.
= Usually this is your provider, unless it has delegated the reverse zone to you.
? 198.51.100.9 has the PTR bank.test, but bank.test has the address 203.0.113.1. What do you conclude?
- The host belongs to the bank, it has two addresses :: Then bank.test would name both.
+ The name proves nothing
- The A record of the bank is out of date :: Only the owner of the block wrote this PTR.
- A reverse zone may only contain one name :: It may contain any name, and that is the point.
= The way back does not confirm it. Anybody can put a famous name into their own reverse zone.

== challenge | Challenge: six requests, six records | 12
@text
You look after the zone **museum.test**. It contains:

```
@            IN SOA   ns1 admin ( … )
             IN NS    ns1
             IN NS    ns2
             IN A     203.0.113.40
             IN MX    10 mail
mail         IN A     203.0.113.41
www          IN CNAME museum.test.
*.guide      IN A     203.0.113.42
shop.guide   IN TXT   "verify=81f2"
```

The requests of the day:

1. Marketing wants museum.test itself to lead to `museum.cdn.test`, whose addresses change daily.
2. `tickets.museum.test` should lead to `t17.booking.test`.
3. Recipients refuse mail from 203.0.113.41 because the reverse name is missing.
4. `shop.guide.museum.test` does not open, all other names below `guide` do.
@quiz
? How do you fulfil request 1?
- With a CNAME beside the other records of museum.test :: There are SOA, NS and MX, so a CNAME is not permitted.
- With a copy of today’s addresses as A records :: They would be wrong tomorrow.
- By moving the whole zone below cdn.test :: The name must remain museum.test.
+ With ALIAS or an HTTPS record
= The apex needs a special function of the DNS operator, or the newer HTTPS record.
? Which line fulfils request 2?
- tickets IN CNAME t17.booking.test :: Without the final dot it becomes t17.booking.test.museum.test.
+ tickets IN CNAME t17.booking.test.
- t17.booking.test. IN CNAME tickets :: This name belongs to a foreign zone.
- tickets IN A t17.booking.test. :: An A record needs an address.
= The name is used nowhere else, so a CNAME is right.
? Where is request 3 settled?
- In museum.test, with a PTR for mail :: The reverse name lies in another part of the tree.
- At the registrar, together with the glue :: It only knows name servers and their addresses.
+ At the owner of the address block
- On the mail server, in its host name :: The recipient asks DNS, not your server.
= The zone 113.0.203.in-addr.arpa usually belongs to the provider.
? Why does shop.guide.museum.test have no address?
+ The name exists, so the wildcard is not used
- A wildcard only applies to names with one label :: It covers several levels as well.
- The TXT record was written without a final dot :: Text needs no final dot.
- TXT records have a higher priority than A records :: There is no such order among types.
= Add `shop.guide IN A 203.0.113.42`.
? Somebody types `gudie.museum.test`. What does the server answer?
- 203.0.113.42, because of the wildcard :: `*.guide` only covers names below guide.
- 203.0.113.40, the address of the apex :: No name inherits the address of the zone.
+ NXDOMAIN
- NOERROR without an answer :: That would mean that the name exists.
= Neither the name nor a fitting wildcard exists.

%% dns-service-records | Records for Services and the Zone Itself | Mail, ports, certificates and the version number.
== dns-records/service-records | MX, TXT, SRV, CAA and HTTPS | 13
@goals
- Explain which services depend on these records
- Read an SRV and an HTTPS record field by field
- Choose the records a small company needs
@terms
- MX: mail server with preference, lower is preferred
- SRV: host and port of a service
- TXT: free text, used for SPF, DKIM and proof of ownership
- CAA: which certificate authorities may issue certificates
- HTTPS / SVCB: tells the browser in advance how to connect
@theory
### Records for services
| Type | Example | Without it |
|---|---|---|
| MX | `10 mail.bakery.test.` | mail does not arrive |
| TXT | `"v=spf1 mx -all"` | mail lands in spam |
| SRV | `_sip._tcp … 10 60 5060 pbx.bakery.test.` | phones or domain logins do not find the server |
| CAA | `0 issue "ca.example"` | any CA may issue certificates |
| HTTPS | `1 . alpn="h3,h2"` | connection set-up a little slower |

**MX**: the lowest number is tried first. Equal numbers share the load.

**SRV** contains priority, weight, **port** and target. The name follows the pattern `_service._protocol.domain`.

**TXT** proves ownership: a provider asks you to publish a certain text. Whoever can do that controls the zone. Clear these lines up after some years. They tell everybody which services you use.
### The HTTPS record
A browser used to learn only during the first connection that a site also speaks HTTP/3. The **HTTPS** record says so beforehand, in the same round of questions as A and AAAA:

```
bakery.test.   HTTPS  1 .  alpn="h3,h2" ipv4hint=203.0.113.10
museum.test.   HTTPS  0 museum.cdn.test.
```

- First number **1** or higher: parameters for this name. `.` means “the same name”, `alpn` lists the protocols.
- First number **0**: an alias. In contrast to a CNAME, it may stand at the apex.
- Keys for `Encrypted Client Hello` are published here as well.

**SVCB** is the general form for other services. Not every program asks for these records yet. So keep the A and AAAA records, at the apex too.
@example The phones after the move
After moving the telephone system to new hardware, calls work, but newly started phones no longer log in. The administrator had changed the A record of `pbx`. The phones, however, look for `_sip._tcp.firm.test`, and this SRV record still named the old host `pbx-old` with port 5060. The old phones worked because they had kept the address in memory. Since then, the checklist for a move has said: “Who points to this name or host?”
@check
? Two MX records: “10 a” and “20 b”. Which is used first?
- b :: Higher means later.
- Both in turn :: Only with equal numbers.
- The faster one :: Speed is not measured.
+ a
= The lower preference wins.
? What does a CAA record regulate?
- Which servers may send mail for the domain :: That is the job of SPF.
- Which networks may query the zone at all :: Public zones answer everybody.
+ Which authorities may issue certificates
- Whether questions to the zone are encrypted :: That depends on the resolver.
= CAs must check it before issuing.
? `_sip._tcp.firm.test SRV 10 60 5060 pbx.firm.test.` Which number is the port?
- 10, the first number :: This is the priority.
- 60, the second number :: This is the weight for sharing the load.
+ 5060, the third number
- None, the port is fixed by the name :: The great advantage of SRV is that the port can be chosen.
= Priority, weight, port, target.

== soa-and-ns | SOA and NS: the zone about itself | 12
@goals
- Interpret serial number and timers of the SOA
- Choose timers that fit together
- Say why NS records exist in two zones
@terms
- SOA: Start of Authority, administrative data of the zone
- Refresh / retry / expire: timers for secondary servers
- Negative TTL: how long “does not exist” is remembered
@theory
### The SOA record
```
@ IN SOA ns1.bakery.test. admin.bakery.test. (
     2026050401  ; serial
     7200        ; refresh: secondary asks every 2 h
     900         ; retry: if unsuccessful, again after 15 min
     1209600     ; expire: after 14 days without contact, stop answering
     300 )       ; how long “does not exist” is cached
```

`admin.bakery.test.` is a mail address: the first dot stands for the @.

The **serial number** decides whether secondary servers fetch the zone. If you change something without increasing it, *nobody notices*. The pattern YYYYMMDDnn is customary. Many tools do this automatically; for hand-written files it is the most frequent mistake of all.
### Timers that fit together
| Timer | Usual | Too small | Too large |
|---|---|---|---|
| refresh | 1–24 h | needless questions | changes arrive late if NOTIFY is lost |
| retry | 15–60 min | load during a failure | recovery takes long |
| expire | 2–4 weeks | a long weekend takes the zone offline | very old data is still served |
| negative | 5–60 min | many repeated questions | new names appear late |

Two rules: retry is smaller than refresh, and expire is many times larger than both. The last value is the one you notice most often: with 86,400, a name that somebody queried too early remains “non-existent” for a whole day.
### NS: the same list twice
At least two, in different networks and preferably at different locations. The NS records in the zone and at the registry must match.

Why are they needed in both places? The list at the **parent** brings resolvers to you. The list in your **own zone** comes with the flag `aa`, and many resolvers then continue with this one. If you replace a name server in only one of the lists, you have changed half of the world.
@example The mail server that nobody told about
A company adds a second mail server and enters `MX 20 mail2`. The administrator tests on the primary server: right. Two weeks later, the first mail server fails, and half of the senders do not find the second one. The serial number had not been increased. Two of three name servers still delivered the old zone, and whoever happened to ask them only saw one MX.
@check
? You change a record, but the secondary servers keep delivering the old state. What is the most likely cause?
- The TTL of the record is too short :: It concerns caches, not secondaries.
+ The serial number was not raised
- The MX record of the zone is missing :: It has nothing to do with the transfer.
- The registrar has not yet agreed :: It is not asked about records.
= They compare the serial number and see no change.
? What does the mail address of the administrator in “hostmaster.firm.test.” in the SOA look like?
+ hostmaster@firm.test
- hostmaster.firm@test :: The @ replaces the first dot, not the last.
- firm@hostmaster.test :: The order remains the same.
- hostmaster.firm.test :: This is how it is written in the zone.
= The first dot replaces the @.
? The zone has expire = 86,400 seconds. The primary fails on Friday at 18:00. What happens by Monday?
+ The secondaries stop answering on Saturday
- The secondaries continue with the old data :: Only until expire, and that is one day here.
- A secondary takes over as the new primary :: There is no automatic change of roles in DNS.
- The parent zone removes the failed server :: The parent does not check anything by itself.
= One day without contact, then SERVFAIL. Two to four weeks are usual.
@practice Read the SOA record | zone id=clean name=bakery.test type=SOA
Query `bakery.test` with the type SOA and compare the answer with the zone file above it.
?input Which serial number does the zone have?
+ 2026050401
= The second change on the same day would be 2026050402.
? Somebody asks for `cake.bakery.test`, which does not exist. Which value decides how long this is remembered?
- The value of $TTL at the top :: It applies to records that exist.
- The serial number of the zone :: It is for the secondaries.
+ The last number of the SOA
- The expire time of the SOA :: It decides when secondaries stop answering.
= Strictly speaking the smaller of this value and the TTL of the SOA record.

== challenge | Challenge: a complete zone | 14
@text
Below is a minimal zone for **studio.test**. Extend it so that:

1. `studio.test` and `www.studio.test` lead to 203.0.113.20 (www as an alias)
2. a second name server `ns2` with 198.51.100.53 is entered
3. mail goes to `mail.studio.test` (203.0.113.25), preference 10
4. only this server may send mail (SPF)

Write until no problems are reported, then query the names. Afterwards answer the questions.
@tool zone id=empty name=studio.test type=MX
@quiz
? Which line for www is right?
- www IN CNAME studio.test :: Without the final dot, the origin is appended.
- www IN CNAME 203.0.113.20 :: An alias points to a name.
- www IN A studio.test. :: An A record needs an address.
+ www IN CNAME studio.test.
= With a final dot, and an alias points to a name.
? Which records does the bare domain need for the website?
- @ IN CNAME www.studio.test. :: Not beside SOA and NS.
+ @ IN A 203.0.113.20
- @ IN PTR 203.0.113.20 :: PTR leads from an address to a name.
- None, www is enough :: Then studio.test alone leads nowhere.
= A CNAME is not possible at the apex.
? Which SPF record permits only the server of the MX record?
- "v=spf1 +all" :: This permits everyone.
- "v=spf1 -all" :: Then nobody may send.
+ "v=spf1 mx -all"
- "v=spf1 mx +all" :: Then everyone may.
= mx permits, -all refuses all others.
?input What must you increase after every change to the zone? (one word: ... number)
+ serial
+ serial number
= Otherwise the secondaries do not fetch it.
? The query for mail.studio.test AAAA gives NOERROR with 0 answers. What does it mean?
+ The name exists, without IPv6
- The name does not exist :: That would be NXDOMAIN.
- The server is not responsible :: That would be REFUSED.
- The zone contains an error :: A faulty zone would not be loaded.
= “No data” is not the same as NXDOMAIN.

%% dns-resolution | Resolution in Depth | Recursion, iteration, forwarding.
== stub-and-search | Stub resolver and search domains | 11
@goals
- Predict which names are actually queried
- Follow the order of sources on a PC
- Avoid unnecessary queries
@terms
- Stub resolver: small DNS client in the operating system
- Hosts file: local list of names, takes precedence over DNS
- Search domain: suffix that the system appends to short names
@theory
### Before a question leaves the PC
You type `files` in a browser or program. The system searches in this order:

1. **Own cache**
2. **Hosts file** (`/etc/hosts`, `C:\Windows\System32\drivers\etc\hosts`)
3. **DNS**, to the first configured server
4. on a local network also mDNS (`.local`) or older methods

An old entry in the hosts file is one of the nastiest traps: *one* PC resolves differently from all the others, and no change in DNS helps.
### Which name is really queried?
With the search list `corp.example, example`:

| Input | Queries in order |
|---|---|
| `files` | files.corp.example, files.example, files |
| `files.berlin` | depends on the system: first as is, or first with suffixes |
| `files.berlin.example.` | exactly this (final dot = complete) |

`nslookup` follows its own rules and sometimes behaves differently from the browser: it does not read the hosts file and may append suffixes. Compare with `ping` or, on Linux, `getent hosts files`, which use the system’s way.
### Two servers are not two opinions
The second configured DNS server is only asked if the first one **does not answer**. If the first says “does not exist”, that is an answer, and the search ends. So it is no use entering an internal server first and a public one second “so that both worlds work”. On the contrary: if the internal one is slow for a moment, the system switches over, and internal names suddenly do not exist. Enter only servers that give **the same answers**.
@example The colleague’s test from last spring
One developer cannot reach the new shop, all others can. DNS is right, cache cleared, browser reinstalled. After an hour, someone finds the line `203.0.113.99 shop.example` in the hosts file: a test from last spring. `ping shop.example` had shown the wrong address the whole time, while `nslookup` showed the right one. This difference is the clue.
@check
? nslookup shows the right address, ping the wrong one. What do you check?
- The zone on the DNS server :: nslookup has just asked it.
- The cable of the computer :: Then nslookup would fail as well.
+ The hosts file and the cache
- The router to the Internet :: It does not resolve names here.
= nslookup asks the server directly, ping uses the system’s way.
? A PC has an internal DNS server first and a public one second. The internal one answers NXDOMAIN. What happens?
- The second server is asked for its opinion :: Only if the first does not answer at all.
- Both answers are compared with each other :: There is only one answer.
- The PC asks the root servers itself :: The stub resolver never does that.
+ The search is over
= A negative answer is an answer.
? What does the final dot in “files.example.” do?
- It makes the query faster :: At most, it saves useless questions.
+ No suffix is appended
- It is ignored as a typing error :: It has a fixed meaning.
- It asks only for IPv6 :: The type decides that, not the name.
= FQDN.

== forwarders-and-dig | Forwarders, and following a query | 12
@goals
- Distinguish recursive and iterative queries
- Set up conditional forwarding
- Reproduce a resolution step by step
@terms
- Recursive query: “Give me the final answer”
- Iterative query: “Tell me who is next”
- Forwarder: server to which a DNS server passes on what it does not know
- Conditional forwarding: a specific domain is passed to a specific server
@theory
### Two kinds of questions
::seq id=dns | Note which arrows are recursive (client → resolver) and which are iterative.

The client asks **recursively**: the RD flag (*recursion desired*) is set. The resolver works **iteratively** through the tree. An authoritative server that is asked for a foreign name does not search for it but refuses. That is right: otherwise strangers could misuse it for attacks (*open resolver*).
### Forwarding instead of searching
Company DNS servers often do not search themselves but pass unknown names to the provider’s or a filtering resolver. In addition there are rules for particular domains:

```
corp.example          → answered itself (authoritative)
partner.example       → 172.20.0.53   (partner’s server, through the VPN)
168.192.in-addr.arpa  → answered itself (reverse lookup)
everything else       → 9.9.9.9
```

Without the second line, the public DNS would be asked for the partner’s internal names, which it does not know.
### Following with dig
```
$ dig www.example.org +trace         every step from the root
$ dig @203.0.113.53 example.org MX   ask one server directly
$ dig example.org +norecurse         only what is in the cache
```

Read in the answer:

- **status**: NOERROR, NXDOMAIN, SERVFAIL, REFUSED
- **flags**: `aa` = authoritative answer; `ra` = recursion available; `ad` = checked by DNSSEC
- **TTL**: if the number falls with each query, it comes from a cache; if it is always full, from the authoritative server

This last hint is worth gold: it shows at a glance whether you are looking at the original or a copy. On Windows, `nslookup -type=mx example.org 203.0.113.53` does something similar.
@example Two hours or one minute
After changing an address, the administrator repeatedly tests `dig shop.example` and still sees the old one. They suspect an error in the zone and change it three times. The TTL in the answers: 2,811 … 2,790 … 2,744. It is falling: a copy in the cache. `dig @ns1.example shop.example` shows the new address immediately. The zone was right from the first time; only waiting was necessary.
@check
? You query the same name three times and see the TTL 900, 893, 871. What do you conclude?
+ The answer comes from a cache
- The server is responsible for the zone :: Then you would always see the full TTL.
- Someone is changing the zone at the moment :: A change would not count down evenly.
- The line to the server is unstable :: The TTL says nothing about the line.
= The remaining time is running down.
? A company needs names from its partner’s internal zone. What do you set up?
- A CNAME for each of the partner’s names :: Your server could not resolve the target.
- The partner’s server as the second one on each PC :: It is only asked if the first one is silent.
+ Conditional forwarding for its domain
- A copy of the names in all hosts files :: It would be out of date after the first change.
= Only this domain goes there, everything else as before.
? What does the flag aa mean?
- The answer was transmitted encrypted :: DNS flags say nothing about that.
- The answer comes from the cache :: Precisely not: then aa is missing.
- The signatures have been checked :: That is the flag ad.
+ The sender is responsible for the zone
= Authoritative answer.

== challenge | Challenge: one name, two answers | 18
@lab dns-differs

%% dns-caching | Caching and TTL Strategy | The art of forgetting in time.
== cache-levels | Caches at each level | 11
@goals
- List all places where an answer may live
- Calculate how long an old answer can survive
- Clear the right cache
@terms
- TTL: number of seconds an answer may be kept
- Negative caching: remembering that a name does not exist
- Serve stale: a resolver delivers an expired answer if the source is unreachable
@theory
### The layers
| Place | Clear with |
|---|---|
| Browser | restart, or its internal DNS page |
| Operating system | `ipconfig /flushdns`, `resolvectl flush-caches` |
| Home router | restart |
| Company resolver | administrator |
| Provider’s or public resolver | not by you (some offer a form) |
| Long-running programs | restart |

Each layer receives the *remaining* TTL. If the resolver has 1,000 of 3,600 seconds left, the PC also gets 1,000. The time thus does **not** add up, as long as everyone abides by the rules. Not all do: some programs look up a name only once at the start and hold the address for weeks. Some resolvers raise very short TTLs to a minimum.
### “Does not exist” is remembered too
You test `new.example` *before* you have created the record. NXDOMAIN. You create it, test again, and still: NXDOMAIN. The resolver has cached the negative answer, for the duration in the last SOA field, 300 to 3,600 seconds.

Conclusion: **first create, then test**. And test on the authoritative server first.
### When does an old answer disappear?
At the latest **one TTL after the change**, more precisely after the change has arrived on *all* authoritative servers. If the TTL is 86,400 and somebody asked one minute before the change, they will see the old address for almost 24 hours.

DNS changes do not “propagate”. Nothing is distributed. Old copies *expire*, each at its own time. That is why one customer sees the new page and another the old one.
@example 24 hours of patience, unnecessarily
“DNS changes can take up to 48 hours,” says the hosting provider’s help page. The administrator waits two days. In fact, the TTL was 300 seconds; the change was visible everywhere after five minutes, except in the company itself: the internal DNS server held its own old copy of the zone. Waiting would not have helped even after two weeks.
@check
? The TTL is 3,600. A resolver fetched the answer 20 minutes ago. How long may your PC keep it if it asks now?
- 60 minutes :: The time does not start afresh.
+ 40 minutes
- 20 minutes :: This is the time already used up.
- 80 minutes :: The times do not add up.
= The remaining time is passed on.
? You queried a name before creating it. After creating it, NXDOMAIN is still displayed. Why?
- The new name contains an invalid character :: Then it could not be created.
- The zone is locked for some hours after a change :: There is no such lock.
- DNS needs 48 hours for every new name :: New names are visible at once.
+ The “no” is cached
= Duration according to the SOA record.
? What actually happens during “DNS propagation”?
+ Old copies expire, each at its own time
- The root servers distribute the change worldwide :: They do not know your records.
- All resolvers are informed one after the other :: Nobody has a list of them.
- The registry copies the zone to the providers :: It only knows your name servers.
= Nobody sends anything.

== ttl-planning | Planning TTLs for changes | 11
@goals
- Draw up a schedule for a migration
- Choose suitable values for everyday operation
- Avoid the errors that make changes last longer
@terms
- Overlap: period in which old and new systems both run
- Rollback: return to the previous state
@theory
### Everyday values
| Record | TTL | Why |
|---|---|---|
| NS, MX | 1 day | change rarely |
| Website behind load balancer | 60–300 s | quick switchover |
| Internal servers | 1 h | compromise |
| Failover records | 30–60 s | failure should be short |

Low values mean more queries and a greater dependency: if your DNS fails, everything disappears after 60 seconds, while with one day most users notice nothing.
### The schedule
Current TTL: 86,400 (24 h). Move: Saturday 20:00. Goal: at most five minutes with the old address.

| When | What |
|---|---|
| by Friday 19:00 | TTL to 300. From then on it takes *24 hours* until the last old copy has expired |
| Saturday 19:00 | check: do public resolvers show a TTL ≤ 300? |
| Saturday 20:00 | change the address. Old server continues to run |
| 20:05 | everyone who follows the rules is on the new one |
| 20:05–Sunday | look at the old server’s log: who still comes? |
| Sunday | raise the TTL again, switch off the old server when nobody comes any more |

The rule: lower the TTL at least **one old TTL** before the change. If you lower it one hour before, it has no effect for those who asked two hours before.
### What to watch out for
- **Rollback**: with TTL 300, the way back is just as quick. Raise the TTL only when you are sure.
- **Dependent records**: does the CNAME point to a name with another TTL? The longest one in the chain counts.
- **NS change**: when changing the DNS operator, the TTL at the *registry* counts, often two days. Run both operators in parallel with identical content.
- **Data**: DNS moves visitors, not databases. During the overlap, both servers may be written to.
@example Forgotten chain
TTL of `shop.example` lowered to 300 two days before. After the move, half of the customers still land on the old server for hours. `www.shop.example` is a CNAME with a TTL of 86,400, but it points to `shop.example`, so that is harmless. The culprit is a third record: the app uses `api.shop.example`, an A record that nobody had on the list. Before each move, list *all* names that point to the old address.
@check
? Current TTL 86,400. When must you lower it so that a move on Sunday at 12:00 takes effect within minutes?
- On Sunday at 11:55 :: Old copies still live for up to a day.
- A week before, or it has no effect :: One old TTL is enough.
+ By Saturday at 12:00
- Right after the move :: Then the old value has already had its effect.
= One full old TTL beforehand.
? Why should the old server continue running after the change?
- The registrar requires two servers for some days :: It does not know your web servers.
+ Some clients still come to it
- DNS only works with at least two addresses :: One address is enough.
- It stores the old TTL for the resolvers :: The resolvers do this themselves.
= Expired copies, and programs that ignore the TTL.
? What speaks against a TTL of 30 seconds for everything?
- Values below 60 seconds are not permitted :: Even 0 is permitted.
- Browsers ignore such short values :: At most, they raise them a little.
- Nothing, shorter is always better :: Then the cache would be superfluous.
+ If your DNS fails, everyone notices at once
= The cache is also a safety net.

== challenge | Challenge: a move without old addresses | 11
@text
Server move, planned for **Thursday 22:00**. Today is Monday, 9:00. Records:

```
example.test.        86400  A      203.0.113.10
www.example.test.     3600  CNAME  example.test.
mail.example.test.    3600  A      203.0.113.10
api.example.test.      300  CNAME  www.example.test.
example.test.        86400  MX     10 mail.example.test.
ftp.example.test.    43200  A      203.0.113.10
```

All services move from 203.0.113.10 to 198.51.100.10. Nobody should see the old address for more than five minutes.
@quiz
? Which records contain the old address directly? Choose all that apply.
+ example.test. A
- www.example.test. CNAME :: It points to a name.
+ mail.example.test. A
+ ftp.example.test. A
- example.test. MX :: It points to mail.example.test.
= Only A records contain addresses. All others follow.
? By when at the latest must the TTL of example.test A be lowered to 300?
- Thursday 21:55 :: Five minutes do not remove copies from the day before.
- Thursday 10:00 :: That is only twelve hours.
- Thursday 22:00 :: This is the moment of the move.
+ Wednesday 22:00
= 24 hours beforehand.
? Must the TTL of the MX record be changed?
- Yes, to 300 like all the others :: This would do no harm but has no use.
+ No, its content stays the same
- Yes, to 0 because mail is important :: The MX leads to a name, and it remains.
- It must be deleted before the move :: Then no more mail would arrive.
= It continues to point to mail.example.test.
? On Thursday at 22:30, a customer still sees the old address. dig @their-resolver shows a TTL of 41,000. What happened?
+ One TTL was not lowered in time
- This is normal, DNS needs 48 hours :: The TTL decides, not a fixed period.
- The customer’s browser is defective :: The resolver itself shows the old copy.
- The new server is not switched on yet :: The resolver knows nothing about that.
= Such a high remaining time can only come from an old copy, probably of ftp or the apex.
? When do you raise the TTLs again?
- At 22:01, directly after the change :: Then the way back would be long.
- Shortly before the change on Thursday :: This is the opposite of the plan.
+ When no return is expected any more
- Never, short values are always better :: They increase the dependence on your DNS.
= Until then, the short TTL is the quick way back.

%% authoritative-dns | Running Authoritative DNS | Being the source of truth.
== replication | Primary, secondary and zone transfer | 12
@goals
- Set up replication with NOTIFY and IXFR
- Protect zone transfers
- Interpret serial numbers when comparing servers
@terms
- Primary: server on which the zone is edited
- Secondary: server that fetches copies
- AXFR / IXFR: complete / incremental zone transfer, TCP 53
- NOTIFY: message from the primary “there is something new”
- TSIG: shared key that signs transfers
@theory
### One writes, many answer
1. You change the zone on the **primary** and increase the serial number.
2. The primary sends **NOTIFY** to the secondaries.
3. Each asks for the SOA, compares the serial number: 2026050402 > 2026050401 → transfer.
4. **IXFR** only fetches the changes, **AXFR** everything.

If NOTIFY gets lost, the secondary asks by itself after *refresh* (e.g. 2 h). If the primary is unreachable, the secondary continues to answer until *expire* (14 days). After that it says SERVFAIL, since it no longer trusts its copy.

To the outside, primary and secondary are **equal**: both answer authoritatively, both are in the NS records, and resolvers choose at will. A resolver cannot see who the primary is.

A **hidden primary** is not in the NS records at all: nobody knows the server on which the zone is edited. It sits behind the firewall, and only the secondaries are visible.
### Protecting the transfer
An AXFR delivers the complete list of your hosts: vpn, backup, test-old. Permit it only for secondaries, by address *and* TSIG key:

```
zone "example.test" {
  type primary;
  file "example.test.zone";
  allow-transfer { key "sec-key"; };
  also-notify { 198.51.100.53; };
};
```

Test from outside: `dig @ns1.example.test example.test AXFR` must be refused.
### Comparing
```
for s in ns1 ns2 ns3; do dig @$s.example.test example.test SOA +short; done
```

Three equal serial numbers: fine. If one lags behind for more than a few minutes, that server delivers old answers to a third of the world. Monitor this automatically.
@example The secondary that had been dead for 13 days
A firewall change blocks TCP 53 between primary and secondary. UDP still works, so the SOA query and all tests are fine. Only the transfer fails. For 13 days the secondary delivers old data, and on the 14th it says SERVFAIL for the whole zone. Users see failures “now and then”: whenever their resolver chooses this server. Monitoring of the serial numbers would have reported it on day one.
@check
? How does a secondary recognise that the zone has changed?
- By the date of the zone file :: It never sees the file.
- By a shorter TTL of the records :: The TTL is for caches.
- By the number of records :: Changes often leave it the same.
+ By a higher serial number
= Triggered by NOTIFY or by its own query.
? What happens if a secondary cannot reach the primary for longer than the expire time?
- It takes over as the new primary :: Nobody gives it this role.
+ It answers with SERVFAIL
- It continues with the old data for ever :: Only until expire.
- It fetches the zone from the root :: The root does not have your zone.
= Its data is regarded as outdated.
? Why should AXFR not be open to everyone?
+ It reveals all your hosts
- It can change records in the zone :: It only reads.
- It empties the cache of the server :: The cache is not involved.
- It raises the serial number :: Only you do that.
= A gift to attackers.

== zone-files-and-placement | Zone file syntax and placement | 12
@goals
- Find typical syntax errors
- Place name servers sensibly
- Explain anycast in DNS
@terms
- $ORIGIN: what is appended to incomplete names
- $TTL: default value for records
- Anycast: the same address is announced from several places
@theory
### The dot
In a zone file for garden.test:

```
www   IN  CNAME  garden.test       →  garden.test.garden.test.
www   IN  CNAME  garden.test.      →  garden.test.
```

Everything without a final dot is **extended** by the origin. `www` on the left thus becomes `www.garden.test.`, as desired. On the right, `garden.test` becomes nonsense. That is the most common zone file error of all time, and it is hard to see, since the line looks right.
### Other classics
- **Name left empty**: a line that starts with a space takes the name of the previous one. Convenient, until someone inserts a line in between.
- **CNAME next to other records**, MX to a CNAME, MX to an address.
- **TXT** over 255 characters: must be split into several quoted strings.
- **Serial number** forgotten, or accidentally set far too high (2062 instead of 2026). Then secondaries ignore everything until 2062. The way back works by a special procedure in two steps, because serial numbers wrap round.
- **Quotation marks** missing, comment sign `;` within a text.

Before loading, always check: `named-checkzone example.test file`. Our zone editor does something similar.

::serialcheck have=2062010100 next=2026050401 | The typing error from above. Look at the two steps back, and then enter two numbers of your own.
### Where do you place the servers?
At least two, in **different networks**, with different providers. Two servers in the same rack are no redundancy. Consider also: do they both depend on the *same* DNS (name of the name server in the same zone), same routing, same firewall?

Large operators use **anycast**: 50 sites announce the same address, BGP leads each user to the nearest one. If a site fails, its route disappears, and the next one takes over. That is how 13 root addresses serve the world. An attack is distributed over all sites.

For most companies a sensible solution is: hidden primary at home, two or more public secondaries with specialised operators.
@example All four in the same house
In October 2021, the services of a very large platform vanished from the Internet for six hours. Its name servers were distributed over the world but withdrew their BGP routes when they lost contact with the data centres. A faulty maintenance command had cut the backbone. All name servers were gone at the same time, and thus even functioning services could not be found. Redundancy is only as good as the most common shared dependency.
@check
? “www IN CNAME garden.test” in the zone garden.test, without a final dot. Where does www point to?
- garden.test. :: This would need the final dot.
- www.garden.test. :: This is the name on the left.
+ garden.test.garden.test.
- Nowhere, it is a syntax error :: The line is formally correct.
= The origin is appended.
? The serial number was set to 2062010100 by mistake. You correct it to 2026050401. What do the secondaries do?
- They fetch the corrected zone at once :: For them, it is older.
- They report the error to the registrar :: There is no such report.
- They delete the zone until it is clear :: They keep what they have.
+ They ignore it
= They only fetch higher numbers.
? Two name servers stand in the same rack. What is the risk?
- They will quarrel over the same IP address :: Each has its own.
+ One failure takes both offline
- They cannot have the same serial number :: They should have the same one.
- None, two servers are two servers :: They share power, switch and line.
= Power, switch, line: everything is shared.

== build-a-zone | Build, check, hand over | 16
@goals
- Set up a small zone on a BIND server
- Check configuration and zone before loading them
- Prove that the second server has received the zone
@terms
- named: the DNS server program of BIND
- named-checkzone: reads a zone file the way the server would
- rndc: remote control for a running server
@theory
### Two files are enough
All commands and outputs of this lesson come from BIND 9.18 on Ubuntu 24.04 in a closed test network.

First the **zone file**, here `/etc/bind/garden.test.zone`:

```
$ORIGIN garden.test.
$TTL 3600
@     IN SOA ns1 admin ( 2026050401 7200 900 1209600 300 )
      IN NS  ns1
      IN MX  10 mail
ns1   IN A   10.53.0.13
www   IN A   203.0.113.10
mail  IN A   203.0.113.25
```

Then the **configuration** tells the server for what it is responsible and whom it may answer:

```
options {
  directory "/etc/bind";
  recursion no;                  // authoritative only
};
include "/etc/bind/sec-key.conf";
zone "garden.test" {
  type primary;
  file "garden.test.zone";
  allow-transfer { key "sec-key"; };
  also-notify { 10.53.0.14; };
};
```

`recursion no` is the most important line for a server that is visible from the Internet. Without it, strangers could use it as a resolver.
### Check first, then load
`named-checkconf` reads the configuration and is silent if everything is right. `named-checkzone` reads the zone. Here it finds a CNAME beside an A record, then a missing final dot, and at last it is satisfied:

```
$ named-checkzone garden.test garden.test.zone
dns_master_load: garden.test.zone:8: www.garden.test: CNAME and other data
zone garden.test/IN: loading from master file garden.test.zone failed: CNAME and other data
zone garden.test/IN: not loaded due to errors.

$ named-checkzone garden.test garden.test.zone
zone garden.test/IN: NS 'ns1.garden.test.garden.test' has no address records (A or AAAA)
zone garden.test/IN: not loaded due to errors.

$ named-checkzone garden.test garden.test.zone
zone garden.test/IN: loaded serial 2026050401
OK
```

The doubled name in the second output is the typical trace of a forgotten dot. What the program does **not** find are wrong addresses and a serial number that you forgot to raise.

After that, `rndc reload garden.test` loads the zone without a restart. All other zones continue to answer.
### Hand the zone over
`tsig-keygen sec-key` prints a shared key as a finished block. Save it on both servers as `sec-key.conf`. The second server needs only a few lines:

```
include "/etc/bind/sec-key.conf";
server 10.53.0.13 { keys { "sec-key"; }; };
zone "garden.test" { type secondary; primaries { 10.53.0.13; }; file "garden.test.copy"; };
```

Its log shows success, and the log of the primary shows that strangers are refused:

```
zone garden.test/IN: transferred serial 2026050401: TSIG 'sec-key'
client 10.53.0.13#34067 (garden.test): zone transfer 'garden.test/AXFR/IN' denied
```

The clocks of both servers must agree within five minutes, or the signature is refused as too old.
### Three tests before the public follows
| Test | Expected |
|---|---|
| `dig @ns1 garden.test SOA +norecurse`, then the same with `@ns2` | flag `aa`, the same serial number |
| `dig @ns1 example.org` | REFUSED, no address |
| `dig @ns1 garden.test AXFR` from outside | `Transfer failed.` |

Only when all three are right do you enter the name servers at the registrar. In the opposite order, the world is led to servers that do not know anything yet, and remembers this.
@example The reload that did nothing
An administrator changes an address, runs `rndc reload` and sees the old one. They restart the whole server and still see the old one. At last they look into the log: “not loaded due to errors”. BIND had kept the last good version, which is a kindness, but it had said so only in the log. A missing bracket from the previous day was to blame. Since then a small script runs `named-checkzone` first and refuses to reload if it does not end with OK.
@check
? `named-checkzone` reports: NS 'ns1.garden.test.garden.test' has no address records. What is the cause?
- The server ns1 is switched off at the moment :: The program only reads the file.
+ The final dot is missing in the NS line
- The zone needs a second name server :: That would not double the name.
- The glue at the registrar is out of date :: The file knows nothing about the registrar.
= The origin was appended to a name that was already complete.
? Your authoritative server answers a stranger’s question about example.org with an address. What does that mean?
- It is responsible for example.org by mistake :: Then it would need a zone of this name.
- It works especially well for its visitors :: It has nothing to do with foreign names.
- Its cache has not been cleared for a while :: Without recursion it would not have one.
+ It is an open resolver
= `recursion no` is missing. REFUSED would be right.
? In which order do you put a new zone into operation?
+ Load, test both servers, then delegate
- Delegate, load, then test both servers :: Until then, visitors get SERVFAIL.
- Load, delegate, then test with the browser :: The browser tests a cache, not your servers.
- Test the domain in the browser, then load it :: There is nothing to test yet.
= Delegation is the moment at which the world begins to ask.

== challenge | Challenge: seven errors in one zone | 14
@text
The zone garden.test does not load properly. The editor shows the problems with line numbers. Repair the file. The addresses are right except for one; the store runs on the same server as the website (203.0.113.10). Mail server is mail.garden.test.
@tool zone id=broken name=garden.test type=MX
@quiz
? Why is “ns1.garden.test” in line 4 wrong?
+ The final dot is missing
- An NS record needs an address :: It needs a name.
- ns1 has no A record in the zone :: There is one further down.
- NS must stand in the last line :: The order does not matter.
= Without it, the line becomes ns1.garden.test.garden.test.
? How do you repair the MX records?
- Enter another address in the MX :: An MX must point to a name.
- Replace every MX by a CNAME :: Then mail would no longer have a target.
- Increase all the preferences by ten :: The targets remain wrong.
+ Keep only one, to mail.garden.test.
= MX → name with an A record.
? www has an A record and a CNAME. What do you do?
- Give both the same TTL :: The conflict remains.
+ Delete one of them
- Put the CNAME first :: The order does not matter.
- Add a TXT record :: This makes the conflict bigger.
= Both lead to the same address, but only one may exist.
? The editor reports that ns2.garden.test does not exist, although there is a line for it. Why?
- Its name is too long for a zone file :: A label may have 63 characters.
- The NS record stands in the wrong place :: The place does not matter.
+ Its address is invalid
- The zone permits only one name server :: At least two are recommended.
= 198.51.100.530 was discarded. One error caused a second message: repair the cause first.
? All errors are corrected and the zone is loaded. Secondaries still deliver the old version. What have you forgotten?
+ To raise the serial number
- To shorten the TTL of the records :: This would only concern caches.
- To restart your own computer :: It has nothing to do with the transfer.
- To inform the registrar about it :: It only knows the name servers.
= 2026050401 → 2026050402.

%% internal-dns | DNS inside Organisations | Two views of one name.
== split-horizon | Split-horizon DNS | 11
@goals
- Give different answers inside and outside
- Name the maintenance risks
- Compare with alternatives
@terms
- Split horizon: the answer depends on who asks
- View: set of zones for a group of askers
- Internal name: name that is only known inside
@theory
### The same name, two answers
`portal.firm.example`:

- from the Internet → 203.0.113.80 (public address at the firewall)
- from inside → 10.1.30.80 (directly on the server)

Why? Without it, internal PCs would go to their own public address and back in again. Many firewalls do not support this *hairpin* path, and it is a detour. Besides, internal names such as `payroll.firm.example` should not be visible from outside at all.
### Two ways of implementing it
1. **Two servers**: the public DNS operator has the outer zone, the internal server its own copy. Most common.
2. **Views** on one server: rule by source address.

```
view "inside"  { match-clients { 10.0.0.0/8; };  zone "firm.example" { file "inside.zone"; }; };
view "outside" { match-clients { any; };         zone "firm.example" { file "outside.zone"; }; };
```
### The price
The internal server is *authoritative* for firm.example. If a name is missing there, it says NXDOMAIN; it does **not** ask outside. So every *public* name must also be maintained internally. If marketing creates `campaign.firm.example` at the external operator, the whole world sees it, only your own company does not. This is the most frequent ticket with split horizon.

There is a second direction, and nobody complains about it: internal names in the **outer** zone. `intranet`, `dc1` and `backup` with private addresses help no visitor, but they show a stranger how your network is built. Compare both zones automatically, and let the script report three things: names that are missing inside, different addresses, and internal names outside.
The internal server is *authoritative* for firm.example. If a name is missing there, it says NXDOMAIN; it does **not** ask outside. So every *public* name must also be maintained internally. If marketing creates `campaign.firm.example` at the external operator, the whole world sees it, only your own company does not. This is the most frequent ticket with split horizon.

In addition: mobile devices change sides with a cached answer, VPN users see one or the other, and browsers with encrypted DNS ask *outside*, past your internal server.
### Alternatives
- A **subdomain of its own** for internal names: `int.firm.example`. No duplicates, clear separation. Recommended for new networks.
- Do **not** invent TLDs such as `.local` (reserved for mDNS) or `.corp`. Whoever needs a purely private TLD uses `.internal`, which has been reserved for this since 2024, or `home.arpa` at home. But only with a real domain do you get normal certificates.
@example Everyone sees the campaign except us
Marketing presents the new page `summer.firm.example` to the board. On the large screen: “This page cannot be found.” On all private phones it works. The internal server knows nothing of the new name. Since then, there has been a script that compares both zones daily and reports differences, and in the medium term internal names move to `int.firm.example`.
@check
? A new public name works everywhere except in your own company. What is the cause?
- The TTL of the new name is too long :: Nobody has cached it in the company yet.
- The registrar has blocked the name :: Then nobody would see it.
- All browsers in the company are outdated :: The name is missing, not a function.
+ It is missing in the internal zone
= The internal server regards itself as responsible and says NXDOMAIN.
? What is a good naming scheme for internal hosts in a new network?
- firm.local :: Reserved for mDNS.
- firm.corp :: Invented, without certificates.
+ int.firm.example
- No names, only IP addresses :: Every renumbering would hurt.
= A subdomain of your own registered domain: unique, certificates possible, no conflict with mDNS.
? Why is internally often a private address returned for a public service?
+ It avoids a detour over the firewall
- Private addresses are faster in themselves :: The path decides, not the address.
- The public name has to remain secret :: It is public.
- The MX record of the zone demands it :: It only concerns mail.
= Hairpin NAT is thus not needed.

@lab two-views

== ad-and-reverse | Active Directory, SRV and reverse zones | 12
@goals
- Explain why domain logins need DNS
- Create reverse zones for private ranges
- Recognise typical client faults
@terms
- Domain controller: server that manages logins in Active Directory
- SRV record: tells which host and port provides a service
- Reverse zone: zone with PTR records for an address range
@theory
### No DNS, no login
When a Windows PC starts, it does not know its domain controller. It asks DNS:

```
_ldap._tcp.dc._msdcs.corp.example.   SRV  0 100 389  dc1.corp.example.
_kerberos._tcp.corp.example.         SRV  0 100  88  dc1.corp.example.
```

Priority, weight, **port**, host. The domain controllers register these records themselves, dynamically. There is even a variant per *site*, so that a PC in Munich finds the controller in Munich.

Consequences:

- PCs in the domain may **only** have internal DNS servers that know this zone. A public server as the “second one, for safety” leads to sporadic login errors, slow starts and failed group policies.
- If a login takes minutes, check DNS first.
- Test: `nslookup -type=srv _ldap._tcp.dc._msdcs.corp.example`
### Reverse zones
For 10.4.20.0/24 the zone is called `20.4.10.in-addr.arpa`. If you cover the whole of 10.0.0.0/8 with one zone, `10.in-addr.arpa` is sufficient.

What are they good for? Readable logs and traceroutes, mail servers, SSH and some programs that look up the name at each login. If the reverse zone is missing, these programs **wait** for a timeout: “SSH login takes 10 seconds” is a classic with this cause.

Create reverse zones for all private ranges you use. Otherwise your resolver sends queries for 10.in-addr.arpa to the Internet. There they are caught by special servers, but they reveal something about your internal network and take time.
@example Ten seconds of silence
SSH to every server takes exactly ten seconds until the password prompt, then everything is fast. The server looks up the client’s name: two queries of five seconds each to a DNS server that forwards 10.in-addr.arpa to a firewall that discards it. After creating the reverse zone, even an empty one, the prompt comes immediately. NXDOMAIN is a quick answer; silence is not.
@check
? What does a Windows PC look for in DNS in order to log in to its domain?
- MX records of the domain :: They are for mail.
- CAA records of the domain :: They are for certificates.
- PTR records of the servers :: They lead from address to name.
+ SRV records of the domain
= They contain host and port of the domain controllers.
? A domain PC has 10.1.0.5 and 8.8.8.8 as DNS servers. What do you advise?
- Put 8.8.8.8 in first place :: Then logins would fail even more often.
- Add 9.9.9.9 as the third server :: It does not know the internal zone either.
+ Replace 8.8.8.8 by an internal one
- Leave it, a spare one does no harm :: It gives different answers.
= Public servers do not know the internal zone.
? What is the reverse zone for 192.168.50.0/24 called?
- 192.168.50.in-addr.arpa :: Not reversed.
+ 50.168.192.in-addr.arpa
- 0.50.168.192.in-addr.arpa :: The host part does not belong to it.
- 192.168.50.0.ip6.arpa :: This branch is for IPv6.
= Octets reversed, without the host part.

== challenge | Challenge: two views of one domain | 11
@text
clinic.example has: website (hosted externally, 198.51.100.20), patient portal (own server, inside 10.2.30.10, outside 203.0.113.30), mail gateway (inside 10.2.30.25, outside 203.0.113.25), and purely internal: `pacs` (10.2.40.5) and `dc1` (10.2.30.5). Staff are partly in the building, partly at home without a VPN.
@quiz
?sort Which names belong in the outer view?
+ Both views: www; portal; mail
+ Only inside: pacs; dc1
= The website must also be in the inner view, otherwise staff do not reach it.
? What does the inner view return for www.clinic.example?
- 203.0.113.30 :: This is the portal from outside.
- 10.2.30.10 :: This is the portal from inside.
- NXDOMAIN :: Then staff could not reach the website.
+ 198.51.100.20
= It is hosted outside for everyone.
? And for portal.clinic.example?
+ 10.2.30.10
- 203.0.113.30 :: That would be the detour over the firewall.
- 198.51.100.20 :: The external host has only the website.
- Both addresses in turn :: Half of the attempts would take the detour.
= The direct way inside.
? A doctor takes a laptop home. The portal does not open for a few minutes, then it does. Why?
- The portal is closed for some minutes at night :: The complaint is about the change of place.
- The laptop has to install updates first :: The name is resolved, only wrongly.
+ 10.2.30.10 is still in the cache
- The line at home needs time to start :: Other pages open at once.
= After the TTL expires, the outer answer comes. Choose a short TTL for such names.
? Which reverse zones do you create inside?
- 113.0.203.in-addr.arpa :: This one belongs to the provider.
+ 2.10.in-addr.arpa
- 10.2.in-addr.arpa :: The octets are not reversed.
- None, they are only for the Internet :: Private ranges need them especially.
= It covers 10.2.0.0/16. The public one belongs to the provider.

%% dnssec | DNSSEC | Signatures from the root to the record.
== chain-of-trust | The chain of trust | 14
@goals
- Follow the chain from the root key to the address
- Explain why a zone has two keys
- Say what DNSSEC protects against and what it does not
@terms
- RRSIG: signature of a record set
- DNSKEY: public key of the zone
- DS: fingerprint of this key in the parent zone
- Trust anchor: the key that the resolver already has
@theory
### Signed answers
Each record set gets a signature:

```
www.example.org.   A      203.0.113.10
www.example.org.   RRSIG  A 13 3 3600 … (signature)
example.org.       DNSKEY 257 3 13 …
org zone:  example.org.  DS 12345 13 2 …
```

Checking runs upwards: the signature matches the zone’s key; the key matches the **DS** in the zone org; org’s key matches the DS in the root; the root’s key is built into every validating resolver. If one link is missing, the zone is regarded as unsigned. If a link is **wrong**, the resolver answers **SERVFAIL**.
### Two keys, two jobs
Most zones have two keys. The number in front of the algorithm tells you which is which:

- **257**, the *key signing key* (KSK): signs only the list of keys. Its fingerprint is in the parent zone as **DS**. Whoever changes it has to inform the parent zone.
- **256**, the *zone signing key* (ZSK): signs all other records. It can be changed without asking anybody.

The `13` stands for the algorithm ECDSA P-256. Its signatures have only 64 bytes, so the answers stay small. Some operators use a single key for both jobs, which is permitted as well.
### Watch a check step by step
The tool `delv` comes with BIND and checks signatures itself. This is the shortened output from our test network with its own root:

```
$ delv @10.53.0.15 -a ta.conf +vtrace bakery.test
;; validating ./DNSKEY: marking as secure (DS)
;; validating test/DS: verify rdataset (keyid=27978): success
;; validating test/DNSKEY: marking as secure (DS)
;; validating bakery.test/DS: verify rdataset (keyid=63398): success
;; validating bakery.test/DNSKEY: marking as secure (DS)
;; validating bakery.test/A: verify rdataset (keyid=62039): success
; fully validated
bakery.test.   3600  IN  A      203.0.113.10
bakery.test.   3600  IN  RRSIG  A 13 2 3600 20270131160800 20270101160800 62039 bakery.test. PLdWxScE…
```

Read it from top to bottom: root key, DS of test, keys of test, DS of bakery.test, its keys, and finally the address. In the RRSIG line you see **until when** the signature is valid (first 31 January 2027) and from when. On the public Internet, `delv example.org` without further options is enough, because the root key is included.

::trustchain forged=on check=off | First switch the check on. Then remove the DS, and the forgery gets through again.
### What it does and does not do
- It does: *authenticity*. The answer comes from the zone’s owner and is unaltered. Even “does not exist” is signed (NSEC/NSEC3).
- It does not: *secrecy*. Everyone can read along.
- It does not protect the last mile from the resolver to the PC, unless this is encrypted.
- It does not judge: a fraudster can sign their own domain without a fault.
@example Two hours at the wrong server
In 2018, attackers diverted the routes to the name servers of a large cloud provider for about two hours and gave false addresses for the website of a crypto wallet. Money was lost. The domain was not signed. With DNSSEC and a checking resolver, the false answers would have become SERVFAIL: no website for two hours, but no theft either. Exactly this exchange, no answer instead of a false one, is what DNSSEC offers.

@check
? What does DNSSEC protect against?
- Reading along on the way :: The data remains readable.
- Overload of the servers :: The answers even become larger.
- Domains that have expired :: Renewal is a matter for the owner.
+ Falsified answers
= Authenticity, not confidentiality.
? Where is the fingerprint of the key of example.org published?
- In example.org itself, beside the DNSKEY :: There, a forger could replace both together.
+ As a DS record in the zone org
- In the root zone, for all domains together :: The root only knows the TLDs.
- In the certificate of the website :: TLS and DNSSEC are independent of each other.
= The parent vouches for the child.
? A zone is signed, but there is no DS in the parent zone. What does a checking resolver do?
- It answers SERVFAIL because a link is missing :: Only a link that does not fit leads to this.
- It checks the signatures with the keys of the zone :: Nobody vouches for these keys.
- It asks the root servers for the missing key :: They only know the keys of the TLDs.
+ It treats the zone as unsigned
= Everything works, but nothing is protected.

== validation-failures | When the check fails | 14
@goals
- Recognise a DNSSEC fault with two queries
- Find out which link of the chain is broken
- Change keys or operator without a failure
@terms
- Bogus: checked and found to be wrong
- Insecure: unsigned, and the parent zone confirms that
- Rollover: planned change of a key
- NSEC / NSEC3: signed proof that a name does not exist
@theory
### SERVFAIL without an attacker
Most failures due to DNSSEC are home-made: expired signatures, or changing the DNS operator without removing the old DS first. Then your domain is invisible to about a third of the world. Test: `dig example.org` fails with SERVFAIL, `dig example.org +cd` (checking disabled) works → DNSSEC fault.

We let the signatures of our test zone expire. The same resolver, asked twice:

```
$ dig @10.53.0.15 bakery.test
;; status: SERVFAIL    flags: qr rd ra       ANSWER: 0

$ dig @10.53.0.15 bakery.test +cd +dnssec
;; status: NOERROR     flags: qr rd ra cd    ANSWER: 2
bakery.test.  3600  IN  A      203.0.113.10
bakery.test.  3600  IN  RRSIG  A 13 2 3600 20261101000000 20261001000000 62039 bakery.test. 1ioSYUPK…
```

The first date in the RRSIG line is the end of validity: 1 November 2026. The test ran on 1 January 2027. The log of the resolver says it in plain words: `verify failed due to bad signature: RRSIG has expired`.
### Which link is it?
| What you find | Cause | Repair |
|---|---|---|
| the first date in RRSIG has passed | automatic signing has stopped | sign again, then monitor the date |
| key number in `dig name DS` is missing in `dig name DNSKEY` | DS belongs to an old key | correct the DS at the registrar |
| DS exists, no RRSIG at all | the new operator does not sign | remove the DS, or switch signing on |
| every signed domain fails at one resolver | its clock is wrong | set the time |

Note the limits: `+cd` only helps if the resolver has fetched the data at all. If SERVFAIL remains with `+cd`, the cause is the delegation or a dead server.

::trustchain sig=expired | Repair the chain in two different ways. Which one restores the protection as well?
### Changing something without a failure
Old copies live in caches, so old and new must both be valid for a while:

1. **New KSK**: first publish the new key, wait one TTL, then replace the DS, wait for the TTL of the DS, and only then remove the old key.
2. **New operator, the simple way**: remove the DS, wait for its TTL (often one day), change the name servers, sign at the new operator, enter the new DS. In between, the domain is unsigned but reachable.
3. **Monitoring**: an alert if a signature is valid for less than seven days. Ask a checking resolver, not your own server.

BIND does the signing itself with one line in the zone: `dnssec-policy default;`. It renews signatures in time. Only the DS has to be carried to the registrar by you.
### Proof that something does not exist
“No” must be signed too, otherwise an attacker could make names disappear. **NSEC** says: “between `mail` and `www` there is nothing.” Whoever follows these links from name to name obtains the entire list of the zone. **NSEC3** uses hash values of the names instead. That makes it harder, but simple names can still be guessed. Secret names do not belong in a public zone anyway.
@example Gone for some, there for others
After changing the DNS operator, an online shop is reachable from the office, but a third of the customers write that the shop is “switched off”. The office uses a resolver of the provider that does not check signatures. A test with `dig shop.test @9.9.9.9` gives SERVFAIL, with `+cd` the right address. The DS of the old operator is still at the registrar. It is removed, and after the TTL of one hour all customers are back.
@check
? A domain gives SERVFAIL on validating resolvers, but works with +cd. What is the cause?
- The web server of the domain is switched off :: DNS knows nothing about it.
+ The chain of signatures is broken
- The TTL of the records is much too short :: This leads to more queries, not to errors.
- The name does not exist in the zone :: That would be NXDOMAIN.
= Without checking, the data arrives.
? `dig name DS` shows key number 14662, `dig name DNSKEY +cd` only the numbers 501 and 9020. What has happened?
- The signatures have expired during the night :: Then the numbers would still match.
+ The DS belongs to a key that is gone
- The resolver has an outdated root key :: Then all signed domains would fail.
- An attacker has changed the address :: The address is not even looked at here.
= Correct the DS at the registrar.
? You want to change to an operator that does not offer DNSSEC. What is the first step?
- Change the name servers at the registrar :: With the old DS, the domain would then be bogus.
- Delete the keys at the old operator :: Then the signatures would be worthless at once.
+ Remove the DS and wait for its TTL
- Lower the TTL of all A records to 300 :: Sensible, but it does not save the chain.
= From then on, the domain is regarded as unsigned, and nothing can break.
@practice Break it and repair it | trustchain ds=wrong
Start with the DS of an old key. Change only what the question says.
? What is the quickest repair that makes the domain reachable again?
- Renewing the signatures :: The DS still does not fit.
- Waiting until the signatures expire :: Then a second link is broken as well.
+ Removing the DS
- Switching off checking at your own resolver :: The rest of the world still checks.
= Reachable, but without protection. The proper repair is the right DS.
? There is no DS, and an attacker changes the address on the way. Which address does the PC get?
- None, the resolver answers SERVFAIL :: Without a DS, there is nothing to check.
+ 198.51.100.66
- 203.0.113.10, with the flag ad :: This would need an unbroken chain.
- 203.0.113.10, without the flag ad :: The attacker has replaced it.
= The signatures in the zone are useless if the parent does not point to them.

== challenge | Challenge: gone for a third of the world | 13
@text
Monday, 1 March 2027, 9:00. **library.test** moved to a new DNS operator on Friday. Reports: the office and many customers reach the site, others do not. The website itself is running. You collect:

```
1  dig library.test @9.9.9.9            SERVFAIL
2  dig library.test @9.9.9.9 +cd        NOERROR   203.0.113.80
3  dig library.test @office-resolver    NOERROR   203.0.113.80   flags: qr rd ra
4  dig library.test DS +short           14662 13 2 CB3C5065…      (TTL 86400)
5  dig library.test DNSKEY +cd +short   256 3 13 …  (key 501)     257 3 13 …  (key 9020)
6  dig library.test A +cd +dnssec       RRSIG A 13 2 300 20270315000000 20270222000000 501 library.test.
```
@quiz
? What do lines 1 and 2 prove together?
- The name servers cannot be reached :: Line 2 shows data from them.
- The name was created only today :: A new name would not give SERVFAIL.
- The resolver 9.9.9.9 is overloaded :: Then both queries would fail.
+ Only the check of signatures fails
= The data arrives as soon as nobody checks it.
? Why does the office notice nothing?
- Its cache still holds the old answer :: The old operator is gone, and line 3 shows the same address as line 2.
+ Its resolver does not check signatures
- The website is in the same building :: The name has to be resolved there as well.
- Its browser uses encrypted DNS :: This says nothing about checking.
= In line 3, the flag ad is missing.
? Which link of the chain is broken?
+ The DS names a key that no longer exists
- The signature in line 6 has already expired :: It is valid until 15 March 2027.
- The new operator has not signed the zone :: Lines 5 and 6 show keys and a signature.
- The key 501 may not sign any addresses :: With 256, that is exactly its job.
= 14662 belongs to the old operator, 9020 is the new KSK.
? Which step repairs the fault and keeps the protection?
- Remove the DS and leave it at that :: Reachable, but from then on unprotected.
- Sign the zone again with the key 501 :: The chain breaks before this key.
+ Enter the DS of key 9020 at the registrar
- Go back to the old operator for a week :: That would work, but it solves nothing.
= The KSK belongs in the DS.
? You have corrected the DS at 9:30. By when is the domain back for everybody?
- At once, the DS is checked each time :: The old DS is still in caches.
- After five minutes, the TTL of the address :: The TTL of the DS counts here.
- After two weeks, when the signature ends :: This date has nothing to do with the DS.
+ On Tuesday at 9:30
= The old DS may be kept for 86,400 seconds.

%% dns-security | DNS Security | Trusting an answer.
== poisoning | Cache poisoning and spoofing | 12
@goals
- Explain the attack and today’s defences
- Name the various places at which answers are falsified
- Judge the residual risk
@terms
- Cache poisoning: placing a false answer in a resolver’s cache
- Transaction ID: 16-bit number that connects question and answer
- Source port randomisation: random UDP source port per query
- Off-path: attacker who cannot see the traffic
@theory
### A race
The resolver asks by UDP: “Who is bank.example?” and waits for a packet with the right number. If an attacker sends a forged answer **faster**, with matching ID, the resolver believes it and remembers it. All customers of this resolver then land with the attacker, for a whole TTL.

How do they hit the ID? 16 bits are 65,536 possibilities. In **2008**, Dan Kaminsky showed that you can repeat the race as often as you like: ask for `aaa1.bank.example`, `aaa2.bank.example` … names that are never cached, and slip in forged *name servers* for bank.example with each attempt. The world’s DNS software was updated in a concerted action.
### Defences
| Measure | Effect |
|---|---|
| Random transaction ID | 1 : 65,536 |
| + random source port | about 1 : 4 billion |
| + mixed upper and lower case (0x20) | more bits |
| Accept only fitting additional data | no foreign zones slipped in |
| DNS cookies | receiver proves identity |
| **DNSSEC** | forgery is recognised cryptographically |

A NAT device or firewall that replaces the random source ports with *consecutive* ones undoes the second line.
### Other places
Whoever does not guess, but *sees* the traffic, needs no race: an attacker in the same LAN (ARP spoofing), a rogue DHCP server that distributes its own DNS address, malware that changes the settings on the PC, or a **stolen account at the registrar**. The last one is the most effective: then the *genuine* zone contains false data. Protect this account with two factors and a registry lock.

TLS mitigates the damage: the forged website has no valid certificate. But whoever controls the zone gets one, too.
@example The wrong login page
In a guest house, the booking page looks as always, but the browser warns about the certificate. The host clicks it away. The router’s DNS settings had been changed through a known gap in its old firmware: all devices in the house used a foreign resolver, which answered correctly except for five banks and booking platforms. The certificate warning was the only hint, and it was right.
@check
? What must an off-path attacker guess for a forged answer?
- The password of the administrator :: Nobody logs in here.
- The MAC address of the resolver :: It only matters in the same LAN.
+ Transaction ID and source port
- The TTL of the genuine answer :: The attacker chooses their own.
= Both must match, before the genuine answer arrives.
? Why did the attack in 2008 attract so much attention?
+ It could be repeated at will
- It destroyed the disks of the servers :: It only falsified the cache.
- It succeeded with the very first packet :: It needed many attempts, but got them.
- It worked against encrypted DNS as well :: At that time, this hardly existed.
= Previously you had to wait for the TTL after each failure.
? Which account must be protected most carefully?
- The one at the newsletter service :: Annoying, but limited.
- The one of the office printer :: It does not decide about names.
- The one for the guest Wi-Fi :: It only leads into the guest network.
+ The one at the registrar
= Whoever changes the name servers controls everything.

== dnssec-and-tunnels | Tunnels and amplification | 13
@goals
- Explain why DNS is suitable for overload attacks
- Secure your own resolver and your own name server
- Recognise suspicious query patterns
@terms
- Amplification: a small question triggers a large answer to somebody else
- Open resolver: searches for everybody on the Internet
- Response policy zone: list of names that the resolver blocks or changes
- DNS tunnelling: hiding data in DNS queries
@theory
### Data in the name
DNS gets out almost everywhere. Attackers use this: malware asks for

```
4d5a90000300000004.k1.badhost.example
```

The name *is* the stolen data. Its own name server reads along. Signs:

- very **long**, random-looking names (high entropy)
- very many different subdomains of **one** domain
- unusual types (TXT, NULL) in large numbers
- a single host with a hundred times more queries than others

Counter-measures: permit DNS only through your own resolver, log queries, filter known malicious domains, and evaluate the patterns.
### Small question, large answer
UDP does not check the sender. An attacker writes the address of the **victim** into the packet and asks thousands of servers. Their answers all go to the victim:

```
question      about   60 bytes   “sent” by the victim
answer        about 3,000 bytes  to the victim
amplification about   50 times
```

The servers in between are not hacked. They only answer everybody. Two kinds are misused:

- **Open resolvers**, often forgotten routers and test servers. Remedy: answer only your own networks.
- **Authoritative servers**. They must answer everybody. Remedy: *response rate limiting* (RRL). If the same address gets the same answer too often, the server sends only a short one with TC. A genuine client then comes by TCP, a forged sender cannot.

And every network should let only its own source addresses out. Then the trick does not work from there at all.
### A checklist for two kinds of servers
| | Resolver for your network | Authoritative server |
|---|---|---|
| Answers whom? | only its own networks | everybody, but only for its zones |
| Recursion | on | off |
| Signatures | checks them | supplies them |
| Against misuse | firewall towards the Internet | RRL, AXFR only with a key |
| Worth watching | long names, many NXDOMAIN | serial numbers, signature dates |

Never combine both roles on one server that is visible from the Internet. On the resolver, a **response policy zone** blocks known fraudulent domains. This protects every device in the network, even those without protection software. Plan an exception procedure, because such lists also make mistakes.
@example 40,000 questions at night
The resolver’s log shows that one PC in accounting asks 40,000 questions between 2 and 4 a.m., all under `cdn-stat.example`, each with a different 50-character label. That is about one megabyte: enough for the customer list. The firewall had reported nothing; it sees only permitted DNS. Since then, an alert has been triggered for more than 200 different subdomains per host and hour.
@check
? Which pattern suggests DNS tunnelling?
- Many queries for www.example.com from all PCs :: This is a popular website.
+ One host, one domain, endless random names
- One MX query per hour from the mail server :: This is its normal work.
- The same query again and again with a falling TTL :: This is a cache.
= Each query transports a small piece of data.
? Your network suddenly sends 400 Mbit/s of DNS answers to an address you do not know. What is the most likely cause?
- Your own domain has become very popular :: Then the answers would go to many addresses.
- The unknown address is copying your zone :: A transfer uses TCP and ends quickly.
+ An open resolver of yours is being misused
- Your resolver has lost its root servers :: Then it would ask more, not answer more.
= The victim is at the unknown address. Close the resolver to the outside.
? What belongs on a public name server that answers for your own zone?
+ Recursion off, answers for all
- Recursion on, answers for all :: Then it can be misused by everybody.
- Recursion off, answers only for your network :: Then nobody outside finds your names.
- Recursion on, zone transfer for all :: Two mistakes at once.
= The resolver for your people is a second, separate server.

== challenge | Challenge: which answers do you trust? | 11
@text
Six answers to `portal.bank.test A`. Known: the bank’s servers are in 203.0.113.0/24, the zone is signed, the DS is in the parent zone.

```
1  203.0.113.40   flags: qr rd ra ad      your validating resolver, over TLS
2  203.0.113.40   flags: qr rd ra         public resolver, no ad flag
3  198.51.100.9   flags: qr rd ra         hotel router 192.168.4.1
4  203.0.113.40   flags: qr aa  + valid RRSIG, checked by yourself
5  SERVFAIL       your validating resolver, all other domains work
6  198.51.100.9   flags: qr rd ra ad      hotel router 192.168.4.1
```
@quiz
?sort Judge the answers.
+ Trustworthy: Answer 1; Answer 4
+ Plausible but not proven: Answer 2
+ Do not use: Answer 3; Answer 6
= Answer 5 contains no address at all.
? Answer 6 has the flag ad. Why do you not trust it anyway?
- The flag ad marks an advertisement :: It stands for “authenticated data”.
- The flag is only valid for IPv6 addresses :: It applies to all types.
- A checked answer never comes so quickly :: The time says nothing.
+ The hotel router can set it at will
= The flag is only as good as the sender and the path. The checking must take place in a location you trust.
? What does answer 5 probably mean?
+ The signature did not pass the check
- The bank does not exist under this name :: That would be NXDOMAIN.
- Your own cable has come loose :: All the other domains work.
- The website of the bank is switched off :: DNS would still supply the address.
= Forgery on the way, or a DNSSEC fault at the bank. The resolver prefers no answer to a wrong one.
? You only receive answer 3 in the hotel. What do you do?
- Enter the login data as quickly as possible :: The attacker would be pleased.
- Restart the laptop and try again :: The router would give the same answer.
+ Use the VPN and heed every warning
- Clear the cache and accept the warning :: The warning is right.
= Then the hotel’s network is no longer involved.
? How can the bank prevent the genuine zone from being changed?
- By longer TTLs for all records :: This only changes caching.
- By more A records for the portal :: They could be changed as well.
- By DNSSEC alone :: The attacker would sign the false zone.
+ By two factors and a registry lock
= Both at the registrar. DNSSEC does not help if the attacker manages the zone.

%% encrypted-dns | Encrypted DNS | Privacy and its side effects.
== dot-doh-doq | DoT, DoH and DoQ | 11
@goals
- Compare port, visibility and use
- Explain who still sees what
- Distinguish encryption from authenticity
@terms
- DoT: DNS over TLS, TCP port 853
- DoH: DNS over HTTPS, port 443
- DoQ: DNS over QUIC, UDP port 853
- ODoH: Oblivious DoH, separates identity and question
@theory
### A postcard on every trip
Classic DNS is unencrypted. Everyone on the path (café Wi-Fi, provider) sees which names you look up, and can alter the answers. Three methods encrypt the section between **client and resolver**:

| | DoT | DoH | DoQ |
|---|---|---|---|
| Transport | TLS | HTTPS | QUIC |
| Port | TCP 853 | 443 | UDP 853 |
| Recognisable in the network | yes, own port | hardly, looks like web traffic | yes |
| Can be blocked | easily | with difficulty | easily |
| Typical use | operating systems, routers | browsers | newer apps |
### Who still sees something?
- The **resolver** sees everything: your address and every name. You shift trust from the provider to the resolver’s operator. Read their privacy policy.
- The path **resolver → authoritative servers** is still mostly unencrypted, but no longer linked to you.
- Your **provider** still sees the *IP addresses* you connect to, and the server name in the TLS handshake (SNI), unless `Encrypted Client Hello` hides it.

**ODoH** separates further: a *proxy* knows your address but not the question (which is encrypted for the target); the *target* knows the question, but not your address. As long as the two do not cooperate, nobody knows both.
### Encryption is not authenticity
DoT/DoH guarantee: you are talking to *this* resolver, and nobody reads along. Whether the resolver itself has a genuine answer is only shown by **DNSSEC**. Both complement each other.
@example What the café sees
Anna reads her mail in a café. Without encrypted DNS, the operator sees: mail.example, clinic-psychology.example, jobs.example. With DoH, only a connection to a resolver, and then to three IP addresses. Two of them belong to large cloud providers with millions of websites, one to the clinic. Encrypted DNS removes the list with plain names, but not every trace.
@check
? Which method is hardest to distinguish from ordinary web traffic?
- DoT :: It has its own port 853.
+ DoH
- DoQ :: It uses UDP 853.
- Classic DNS :: Port 53, in plain text.
= It uses HTTPS on port 443.
? Who sees your queries with DoT?
- Everyone in the café :: They only see encrypted data.
- Nobody at all :: Somebody has to answer them.
+ The operator of the resolver
- The registrar of the domain :: It is not involved in queries.
= The encryption ends there.
? What does encrypted DNS not guarantee?
+ That the resolver has a genuine answer
- That nobody reads along up to the resolver :: This is exactly what it guarantees.
- That you are talking to the chosen resolver :: The certificate proves it.
- That the café cannot falsify any answers :: It cannot get into the connection.
= That is what DNSSEC is for.

== company-consequences | Consequences for company networks | 11
@goals
- Balance privacy and control
- Prevent bypassing of the internal resolver
- Set up a policy that can be explained
@terms
- Canary domain: name with which a network asks browsers to switch off DoH
- DDR: Discovery of Designated Resolvers, automatic upgrade to encryption
- Filtering resolver: refuses known malicious domains
@theory
### When the browser goes its own way
A browser with DoH asks a public resolver, past the operating system. For companies this means:

- **Internal names** are not found, or reveal themselves outside.
- **Split horizon** does not work any more.
- **Protective filters** and **logging** at the resolver are bypassed, also by malware.

So the ticket reads: “In program A the intranet works, in browser B it does not.”
### Four measures
1. **Managed devices**: set the browsers and the operating system by policy to the company resolver. The most reliable way.
2. Offer an **encrypted resolver of your own**. With **DDR**, clients recognise that the resolver from DHCP also supports DoT/DoH, and switch automatically. That gives privacy *and* control.
3. **Canary domain** `use-application-dns.net`: answer with NXDOMAIN, and some browsers switch off their automatic DoH.
4. Restrict at the firewall: TCP/UDP 53 and 853 only for the company’s own resolver, known DoH addresses blocked. This is never complete.
### Legal and human aspects
DNS logs are personal data: they show who looked for what. Regulate:

- **purpose** (security, troubleshooting), not performance monitoring
- **retention**: days, not years
- **access**: few persons, with a second pair of eyes
- **transparency**: say so openly, involve the works council or data-protection officer

On guest networks, less is more: filter malware, log as little as possible, and do not block private encrypted DNS without need.
@example The intranet only on Tuesdays
After a browser update, the intranet fails for some of the staff: the browser had switched on DoH automatically. The administrator first blocks the best-known DoH servers, with the effect that pages load slowly because the browser waits for a timeout. Then they set the policy for the browsers and answer the canary domain. Three lines, and the problem is solved without waiting.
@check
? The intranet opens in one browser but not in another. What do you check?
- Whether the network cable is firmly plugged in :: The first browser works.
- Whether the DHCP server still has addresses :: The PC has one.
- Whether the MX record of the company is right :: It concerns mail.
+ Whether it uses its own encrypted DNS
= It asks a public resolver that does not know internal names.
? What is the most reliable measure on managed devices?
- Relying on the canary domain :: Not every browser pays attention to it.
+ A policy that sets the resolver
- Blocking port 443 to the outside :: Then the entire web would be gone.
- Clearing the browser cache every day :: The setting would remain.
= You control the device itself.
? How do you treat DNS logs?
- Publish them on the intranet for everyone :: They show who looked for what.
- Keep them for ten years as evidence :: Days or weeks are enough.
+ As personal data, kept only briefly
- Like any other technical file :: A name can reveal an illness.
= They reveal what someone was looking for.

== challenge | Challenge: a DNS policy for a school | 11
@text
A school with 600 pupils: computer rooms (managed PCs), 40 teachers’ laptops (managed), private phones in the pupils’ Wi-Fi. Goals: protection from malware and content harmful to minors, internal learning platform `learn.school.example` with an internal address, data protection. Parents are asking what is being recorded.
@quiz
? What applies to the managed PCs?
+ A policy sets the school’s resolver
- Every pupil chooses their own resolver :: Then filter and platform would fail.
- They get no DNS at all :: Then no website would open.
- A hosts file lists all permitted pages :: Nobody can maintain that.
= Otherwise the learning platform and the filter fail.
? Which solution is sensible for private phones?
- Install a root certificate of the school on each phone :: That would let the school read everything.
- Block port 443 for all private phones :: Then hardly any app would work.
- Take away the IPv6 addresses of the phones :: This has nothing to do with the filter.
+ A filtering resolver, assigned by DHCP
= Offer it with DoT or DoH and block others as far as reasonable. You have no control over the devices, only over the network.
? A pupil bypasses the filter with mobile data. What do you say?
- Jam mobile communications :: This is prohibited in nearly every country.
+ Technology ends here, rules begin
- Make the filter in the Wi-Fi stricter :: The phone does not use the Wi-Fi.
- Record the screens of all phones :: This would not be permissible.
= A network filter covers the network, nothing more.
? What do you answer the parents about records?
- “For security reasons, that is secret” :: Secrecy creates mistrust.
- “Everything that the children do, for ever” :: This would be neither necessary nor allowed.
+ Purpose, duration, and who has access
- “Nothing”, although there are logs :: An untruth will come to light.
= Transparent and truthful: for example, security, 7 days, two persons, no evaluation per child without cause.
? What may the content filter by DNS not be able to do?
+ Block a single page of a site
- Block a whole domain with all its pages :: That is its strength.
- Refuse known malware domains :: This works well.
- Treat subdomains differently :: It sees the complete name.
= DNS only sees the name, not the path behind it.

%% dns-and-mail | DNS for Mail Delivery | Names that prove identity.
== mx-selection | MX selection | 10
@goals
- Predict the delivery order
- Set up backup and load sharing
- Recognise faulty MX configurations
@terms
- MX preference: lower number = preferred
- Null MX: “this domain does not accept mail”
- Backup MX: accepts mail when the main server is unreachable
@theory
### The way of a mail
The sending server wants to send to `anna@firm.test`:

1. Query **MX** for firm.test.
2. Sort by preference, equal ones randomly.
3. For each name, look up A/AAAA and connect on **port 25**.
4. If the first cannot be reached or reports a *temporary* error (4xx) → next one.
5. If all fail: keep it in the queue and retry, for up to about 5 days.
6. A *permanent* error (5xx) → back to the sender immediately, **no** attempt at the next MX.

If there is no MX, the A record of the domain is used. If a domain is not supposed to receive any mail, say so clearly: `MX 0 .` (**null MX**).
### Examples
```
firm.test.  MX  10 mx1.firm.test.
firm.test.  MX  10 mx2.firm.test.
firm.test.  MX  50 backup.provider.test.
```

mx1 and mx2 share the load, backup only comes into play if both are unreachable.
### Is a backup MX useful?
Formerly yes. Today senders keep mails for days by themselves. A poorly maintained backup server does harm: spammers target it deliberately because it often has weaker filters and does not know which recipients exist. If you have one, it needs the **same** filters and recipient list. Two equal servers at different locations are better.
### Typical errors
- MX points to an **IP address** or a **CNAME**.
- MX name has no address.
- Firewall open for port 25 on only one of the two.
- After changing the provider, an old MX remains: mail disappears into the old mailbox, without an error message for the sender.
@example Half of the mail in a museum
A company changes its mail provider. New MX with preference 10, old one forgotten, also 10. Half of all mails land in the old mailbox, which nobody reads any more. No sender receives an error message. It is only noticed after nine days, when a customer asks by phone. `dig firm.test MX` would have shown it in one second.
@check
? MX 10 a, MX 20 b. a answers with “550 user unknown”. What happens?
- The sender tries b straight away :: Only with a temporary error.
- The sender tries a again for five days :: 5xx is final.
- The mail is delivered to both servers :: It is delivered only once.
+ The mail goes back to the sender
= 5xx is final.
? What does “MX 0 .” mean?
- The mail server has the highest priority :: There is no server behind the dot.
+ The domain does not accept mail
- The root servers accept the mail :: They do not handle mail.
- The name of the server is missing :: The dot is intentional.
= Null MX.
? After changing the provider, half of the mails are missing without an error message. What do you check?
+ Whether the old MX still exists
- The TTL of the A record of the website :: It has nothing to do with mail.
- The certificate of the website :: Mail does not ask for it.
- The PTR of the new mail server :: It matters for sending, not for receiving.
= Both with the same preference share the mail.

== spf-dkim-dmarc | SPF, DKIM, DMARC and reputation | 14
@goals
- Explain what each method proves
- Read the records
- Diagnose rejected mail
@terms
- SPF: which servers may send for a domain
- DKIM: signature of the mail with a key in DNS
- DMARC: what should happen in case of failure, and where reports go
- Alignment: the checked domain matches the visible sender
@theory
### SMTP believes everything
Anyone can write “From: boss@firm.test” in a mail. Three DNS records make forgery recognisable.

**SPF**: list of permitted servers.
```
firm.test.  TXT  "v=spf1 mx ip4:203.0.113.25 include:_spf.newsletter.test -all"
```
The receiver compares the address of the *sending server*. `-all` = refuse all others, `~all` = mark. At most **10** DNS lookups are allowed; too many `include` cause an error. SPF breaks when mail is **forwarded**, since then a different server sends.

**DKIM**: the sending server signs the mail. The public key is in DNS:
```
sel1._domainkey.firm.test.  TXT  "v=DKIM1; k=rsa; p=MIIBIjANBg…"
```
It survives forwarding as long as nobody changes the content.

**DMARC**: the policy.
```
_dmarc.firm.test.  TXT  "v=DMARC1; p=quarantine; rua=mailto:dmarc@firm.test"
```
At least one of SPF or DKIM must pass **and** match the visible From domain (*alignment*). `p=none` observes, `quarantine` → spam, `reject` → refuse.
### The way there
1. SPF and DKIM for *all* sending systems: mail server, newsletter, ticket system, shop.
2. DMARC with `p=none`, read the reports for a few weeks. They show who sends in your name, including the forgotten printer.
3. Then `quarantine`, then `reject`.

Large mailbox providers have required these records from bulk senders since 2024.
### In addition: reputation
- **PTR** of the sending address must exist and match: 203.0.113.25 → mail.firm.test → 203.0.113.25.
- Address not on a **block list**.
- No sending from dynamic home connections.
@example Rejected since the new shop
Order confirmations have been landing in spam since the shop moved to a cloud service. The service sends from its own servers with `From: orders@firm.test`. SPF does not list them, DKIM is signed by the service’s domain: passes, but no *alignment*. After setting up a DKIM key for firm.test in the service (three CNAME records), everything passes. SPF could remain unchanged.
@check
?match What does each method prove?
+ SPF -> The sending server is authorised
+ DKIM -> The content was signed by the domain and not altered
+ DMARC -> What happens if both fail, and who receives reports
+ PTR -> The address of the server has a matching name
= They complement each other.
? Why does SPF fail for forwarded mail?
- The signature of the mail becomes invalid :: That would concern DKIM.
- The TTL of the SPF record has expired :: Then it is simply fetched again.
+ The forwarding server is not in the list
- Forwarding deletes the sender address :: The address remains.
= DKIM is the more robust method here.
? What is a sensible first DMARC policy?
- p=reject, so that it works at once :: Forgotten systems could no longer send.
- None, because SPF is sufficient :: Without DMARC, nobody checks the visible sender.
- p=quarantine without any reports :: Then you do not learn who is affected.
+ p=none with reports
= First find all legitimate senders.

== challenge | Challenge: a rejected newsletter | 11
@text
The newsletter of **farm.test** is sent through the service *sendit.test* and is rejected by a large provider:

```
550 5.7.26 Unauthenticated email from farm.test is not accepted due to domain's DMARC policy.

farm.test.                   TXT  "v=spf1 mx -all"
farm.test.                   TXT  "v=spf1 include:_spf.sendit.test -all"
_dmarc.farm.test.            TXT  "v=DMARC1; p=reject"
s1._domainkey.farm.test.     (does not exist)
Header:  From: news@farm.test
         DKIM-Signature: d=sendit.test; s=k7
         Sending address: 198.51.100.77   PTR: out7.sendit.test
         Return-Path: bounce@sendit.test
```
@quiz
? What is wrong with the SPF records?
- “-all” is not permitted at the end :: It is the usual ending.
+ There are two of them
- “mx” has to stand in the last place :: It stands before “all”.
- “include” is an outdated word :: It is used every day.
= Only one is permitted. Two lead to an error (permerror), so combine them.
? What is the combined record?
- "v=spf1 mx -all include:_spf.sendit.test" :: Everything after all is ignored.
- "v=spf1 mx include:_spf.sendit.test +all" :: This permits everyone.
+ "v=spf1 mx include:_spf.sendit.test -all"
- "v=spf1 mx, include:_spf.sendit.test, -all" :: The parts are separated by spaces.
= Both sources, then refuse the rest.
? Even with correct SPF, DMARC still fails. Why?
+ SPF checks another domain
- SPF does not apply to newsletters :: It applies to every mail.
- The PTR of the sender is missing :: There is one: out7.sendit.test.
- p=reject forbids all newsletters :: Only those that fail the check.
= It looks at bounce@sendit.test, which does not match farm.test. The alignment is missing.
? What solves the problem permanently?
- Deleting the PTR of the sending address :: It belongs to sendit.test and is right.
- Giving the MX record a higher preference :: It only concerns receiving.
- Sending from a free mailbox instead :: Then it is not your domain any more.
+ A DKIM key for farm.test at sendit.test
= Published under s1._domainkey.farm.test. Then DKIM passes with a matching domain.
? What is missing in the DMARC record to find such problems earlier?
- p=none for all future :: Then nothing would be refused any more.
+ rua=mailto:… for reports
- A TTL of 0 for the record :: This would only increase the queries.
- A second DMARC record as a spare :: Only one is permitted.
= Without reports, you are blind.

%% dns-troubleshooting | DNS Troubleshooting | It is not always DNS, but often.
== rcodes | Reading response codes | 11
@goals
- Distinguish NXDOMAIN, SERVFAIL, REFUSED and timeout
- Derive the next step from the code
- Prove whether DNS is involved at all
@terms
- RCODE: status in the DNS answer
- NODATA: NOERROR without an answer, name exists but not with this type
- SERVFAIL: the resolver could not obtain a valid answer
@theory
### Five answers, five directions
| Result | Meaning | Where to look |
|---|---|---|
| **NOERROR** + answer | works | is the address right? |
| **NOERROR** without answer | name exists, type does not | record missing (e.g. AAAA) |
| **NXDOMAIN** | name does not exist | spelling, suffix, wrong zone |
| **SERVFAIL** | resolver failed | authoritative servers, DNSSEC, delegation |
| **REFUSED** | I do not answer you | access list, server not responsible |
| **Timeout** | no reply | network, firewall, server off |

The difference between NXDOMAIN and SERVFAIL is decisive: the first is a *statement* (“definitely not there”), the second a *failure* (“I do not know”).
### The same answer in three tools
On Linux and macOS you have `dig`, on Windows `nslookup` and `Resolve-DnsName`. They show the same thing in different words:

| In dig | In nslookup | In Resolve-DnsName |
|---|---|---|
| `status: NXDOMAIN` | `Non-existent domain` | `DNS name does not exist` |
| `status: SERVFAIL` | `Server failed` | `DNS server failure` |
| `status: REFUSED` | `Query refused` | `DNS operation refused` |
| `status: NOERROR`, `ANSWER: 0` | only the name, no address | only the SOA record |
| `aa` in the flags | “Non-authoritative answer” is missing | not shown |

Be careful with two habits: `nslookup` appends the search suffix, so end names with a dot. And `Resolve-DnsName` also reads the hosts file and the cache, unless you add `-DnsOnly -Server`. For a test you want to know **whom** you asked.
### Is it DNS at all?
Three commands:

```
ping 198.51.100.7          works?  → network fine
nslookup shop.example      right?  → DNS fine
curl http://198.51.100.7   works?  → server fine
```

If the address works and the name does not → DNS. If both fail → not DNS. If the name resolves correctly and still nothing works → not DNS.

Beware of quick conclusions: “It is always DNS” is a joke among administrators, not a diagnosis.
### Narrowing down
1. Ask the **same question of another resolver**: `nslookup shop.example 9.9.9.9`. Different answer? → your resolver or its cache.
2. Ask the **authoritative server** directly. Wrong there → zone. Right there → cache or delegation in between.
3. `dig +trace`: at which level does it break off?
4. SERVFAIL? Try with `+cd`. If it works → DNSSEC.
@example “The Internet is down”
Report from a branch: no website opens. `ping 9.9.9.9` works. `nslookup example.com`: timeout. `nslookup example.com 9.9.9.9`: works. So: network fine, DNS in general fine, only the configured server is silent. It is in headquarters, and the VPN there has failed. With a public resolver in the branch router for public names, the branch could have continued to work.
@check
? What does SERVFAIL say?
- The name does not exist :: That would be NXDOMAIN.
- The server does not answer strangers :: That would be REFUSED.
+ No valid answer could be obtained
- The client has no network :: Then no code would arrive at all.
= The cause is further up, or DNSSEC.
? The name resolves to the right address, but the page does not open. Is it DNS?
+ No, look at path and server
- Yes, it is always DNS in the end :: DNS has given the right address.
- Yes, the TTL has to be lowered :: The address is right.
- Yes, the PTR record is missing :: Browsers do not ask for it.
= DNS has done its job.
? nslookup name → NOERROR, but no address. What does it mean?
- The server for the name is switched off :: DNS would still supply its address.
- The name has been misspelled :: That gives NXDOMAIN.
- The check of signatures has failed :: That gives SERVFAIL.
+ The name has no record of this type
= For example only an MX or only an IPv4 address.

== comparing-servers | Comparing servers and intermittent faults | 11
@goals
- Find outdated secondaries
- Prove that one of several servers is wrong
- Rule out client caches
@terms
- Intermittent: occurring only sometimes
- Sampling: many repetitions in order to find a proportion
@theory
### Wrong every third time
“Sometimes the page works, sometimes not, reloading helps.” With DNS, this smells of **several servers with different contents**. Resolvers choose at random among the name servers, and round robin mixes the addresses.

Method:

```
dig example.test NS +short                 → ns1, ns2, ns3
dig @ns1 example.test SOA +short           → … 2026050407 …
dig @ns2 example.test SOA +short           → … 2026050407 …
dig @ns3 example.test SOA +short           → … 2026041902 …   ← old
dig @ns3 www.example.test +short           → old address
```

That is proof, not a guess: ns3 has not received the zone since April. Cause: transfer blocked, serial number not increased, key expired, or ns3 is no longer responsible at all.
### Other sources of “sometimes”
| Pattern | Cause |
|---|---|
| Works at 2 of 3 name servers | outdated secondary |
| Several A records, one server dead | round robin without a health check |
| Slow first, then fast | first DNS server dead, second takes over after a timeout |
| Works with IPv4, sluggish with IPv6 | AAAA points to an unreachable address |
| Works on the phone, not on the PC | different resolver, hosts file, split horizon |
| Large answers fail | UDP fragmentation, TCP 53 blocked |

The last line: answers over about 1,232 bytes are repeated over **TCP**. If a firewall only permits UDP 53, exactly the names with long answers fail, such as those with DNSSEC or many TXT records.
### Repeat correctly
Do not test via your browser: it caches. Ask each server **directly and several times**, and note the result with the time. Twenty queries in a loop take two seconds and show whether “sometimes” means 5 or 33 %.
@example 33 percent
A shop loses a third of its orders since a move. The customers’ reports sound random. A loop over all three name servers takes one minute: ns3 still delivers the old address, and the old server shows an old version of the shop, which accepts orders into nowhere. The firewall at ns3 had been blocking TCP 53 for months; the zone had not changed in the meantime, so nobody noticed.
@check
? ns1 and ns2 have the serial number …07, ns3 …02. What does this mean?
- ns3 is the primary of the other two :: Then it would have the newest number.
+ ns3 delivers outdated data
- ns3 is newer than the other two :: Lower means older.
- Nothing, each server counts on its own :: They all copy the number of the primary.
= Its transfer has not worked since then.
? Names with very long answers fail, others work. What do you suspect?
- The hosts file of the PC :: It does not know about lengths.
- The MX record of the zone :: It only concerns mail.
+ A firewall that blocks TCP 53
- The TTL of the long records :: It decides about time, not about size.
= Large answers change to TCP.
? A page opens after five seconds the first time, then immediately. Typical cause?
- The web server is overloaded :: Then the second call would be slow too.
- The cable to the PC is too long :: This would not cost five seconds.
- The name does not exist :: Then the page would not open at all.
+ The first DNS server is silent
= The client waits for the timeout before asking the second one.

== delegation-faults | Faults between parent and child | 14
@goals
- Compare the list of the parent with that of the zone
- Tell a lame delegation from old and missing glue
- Read `dig +trace` line by line
@terms
- Parent side: NS and glue in the zone above
- Child side: NS and addresses in the zone itself
- Lame delegation: an NS record points to a server that is not responsible
@theory
### Ask both sides
Between two zones there are two lists, and nobody keeps them equal automatically. So ask twice:

```
$ dig @ns.nic.test bakery.test NS +norecurse       the parent
;; AUTHORITY SECTION:    bakery.test.      NS  ns1.bakery.test.
;; ADDITIONAL SECTION:   ns1.bakery.test.  A   10.53.0.99

$ dig @10.53.0.13 bakery.test NS +norecurse        the zone itself
;; ANSWER SECTION:       bakery.test.      NS  ns1.bakery.test.
;; ADDITIONAL SECTION:   ns1.bakery.test.  A   10.53.0.13
```

The names agree, the addresses do not: old glue. Note the section. The parent answers in AUTHORITY without `aa`, the zone itself in ANSWER with `aa`.
### Four faults, one and the same symptom
We built three of them on BIND. Each time the PC got exactly the same: SERVFAIL.

| Fault | How to recognise it | Who repairs it |
|---|---|---|
| **Lame**: the server does not know the zone | `dig @server zone SOA` gives REFUSED, or no `aa` | operator of the server: create the zone |
| **Old glue** | timeout at the address from the parent, right at the new one | owner, at the registrar |
| **Missing glue** | the parent names a server inside the zone, but ADDITIONAL is empty | owner, at the registrar |
| **Different lists** | the NS names of both sides differ | owner: make both lists equal |

With a second, healthy name server, every one of these faults stays hidden. Therefore test **each** server individually and not just the domain.

::digtree glue=old | Three faults, three repairs. Each time read what the resolver gets in step 3.
### Reading a trace
`dig +trace` starts at the root and asks the servers itself. Each block ends with a line that tells you who has answered:

```
.               86400  IN  NS     a.root.
;; Received 169 bytes from 10.53.0.15#53(10.53.0.15) in 0 ms      ← your resolver names the root

test.           86400  IN  NS     ns.nic.test.
;; Received 260 bytes from 10.53.0.11#53(a.root) in 0 ms          ← the root refers to test

bakery.test.     3600  IN  NS     ns1.bakery.test.
bakery.test.     3600  IN  NS     ns2.bakery.test.
;; Received 288 bytes from 10.53.0.12#53(ns.nic.test) in 0 ms     ← test refers to bakery.test

www.bakery.test. 3600  IN  CNAME  bakery.test.
bakery.test.     3600  IN  A      203.0.113.10
;; Received 170 bytes from 10.53.0.14#53(ns2.bakery.test) in 0 ms ← the zone itself
```

The last “Received” line shows how far you got. If it breaks off after the referral of `test`, look at the delegation. Two limits: `+trace` chooses only **one** of several name servers at each step, and it bypasses your resolver, so it says nothing about its cache.
### The order of repair
1. Is the zone loaded and right **on each server**? `aa`, the same serial number.
2. Does the zone contain the right NS names and addresses?
3. Only now adapt the parent zone: names, glue, DS.
4. Leave the old servers running until the TTL of the **parent** has passed. At many TLDs, that is one or two days.
@example Every second Monday
A school’s website fails now and then, for some parents, for some minutes. Two name servers are entered. The second one was replaced three years ago, and the new machine never received the zone: it answers REFUSED. Most resolvers then try the first server, and nobody notices. Only when the first one restarts after its updates, every second Monday, does the website disappear. A test of each server on its own took less than a minute.
@check
? `dig @ns2.firm.test firm.test SOA` gives REFUSED, ns1 answers with `aa`. What is wrong?
- The firewall in front of ns2 blocks port 53 :: Then there would be no answer at all.
- The glue for ns2 shows an old address :: A server has answered, so the address works.
+ ns2 has not loaded the zone
- The serial number of ns2 is too low :: Then it would still answer with `aa`.
= A lame delegation, hidden by ns1.
? The parent zone names `ns1.firm.test` for firm.test, but ADDITIONAL is empty. What follows?
- The resolver asks the root for the address :: The root would refer it back to the same place.
+ Nobody can find the name server
- The resolver uses the address of the website :: It does not know that either.
- It only takes a little longer :: There is no second way to this address.
= The glue is missing, and the name lies in the zone it should open.
? `dig +trace` delivers the right address, your PC still shows the old one. What do you conclude?
- The delegation points to the wrong servers :: The trace has just passed it without a fault.
- The zone on the name servers is out of date :: It delivers the right address.
- The trace was wrong, it must be repeated :: It asks the responsible servers directly.
+ A cache still holds the old copy
= +trace bypasses the resolver and its cache.
@practice Three faults in the delegation | digtree glue=old
Create each situation with the controls before you answer.
? The glue is old, and ns2 is entered as well. What do the visitors notice?
- Nothing works, the PC gets SERVFAIL :: This is the case without ns2.
- Nothing at all, everything is as fast as before :: A silent server costs waiting time.
+ Sometimes they wait
- They see an old version of the website :: The name server is missing, not the web server.
= If the resolver asks the silent address first, it waits for a timeout.
? The glue is right, but ns1 has not loaded the zone, and ns2 is missing. Which answer does ns1 give?
- NXDOMAIN, the name does not exist :: Only a responsible server may say that.
+ REFUSED
- None, it does not answer :: The server is running and answers.
- NOERROR with the address of ns2 :: It does not know anything about this zone.
= The PC turns this into SERVFAIL, because the resolver has nobody left to ask.

== challenge | Challenge: four complaints, two of them not DNS | 24
@lab dns-or-not

%% exam | DNS: final assessment
? Which part of the tree does a root server know?
+ The servers of the TLDs
- All registered domains :: Each TLD knows its own.
- All hosts on the Internet :: Nobody has this list.
- Only the domain .com :: There are about 1,400 more.
= Each level knows the next.
? What is the difference between a domain and a zone?
- A zone is always larger than a domain :: It is at most as large.
- There is none, they are two words for one thing :: Not as soon as something is delegated.
+ A zone ends where a delegation begins
- Domains have servers, zones do not :: It is zones that are loaded on servers.
= Zones are units of administration.
? Your name server ns1.firm.test gets a new address. What must be changed besides your own zone?
- The root zone, by the root operators :: It only contains the TLDs.
+ The glue, through the registrar
- The DNS settings of all visitors :: They only name their resolver.
- The MX record of the domain :: It names the mail server.
= The parent zone delivers its address.
? Why must no CNAME stand at the apex?
- The answer would become too long :: An alias is short.
- Browsers do not follow an alias there :: The resolver does that, not the browser.
- It would first need a PTR record :: The two have nothing in common.
+ Other records already stand there
= SOA and NS at least.
? “mail IN CNAME server.firm.test” in the zone firm.test. Where does mail point to?
- server.firm.test. :: Only with a final dot.
- mail.firm.test. :: This is the name on the left.
+ server.firm.test.firm.test.
- mail.server.firm.test. :: The two names are not joined.
= The final dot is missing.
? How does a secondary detect changes?
+ By a higher serial number
- By a changed TTL of the SOA :: It is the same after most changes.
- By the size of the zone file :: It does not see the file.
- By the expire value running out :: Then it stops answering.
= Do not forget to increase it.
? The TTL is 86,400. The address is to change on Friday at 18:00 with minimal delay. When do you lower the TTL?
- On Friday at 17:55 :: Copies from Thursday evening are still alive.
- On Friday after the change :: Then it is too late.
- On Friday morning at 6:00 :: That is only twelve hours.
+ By Thursday at 18:00
= One old TTL in advance.
? An authoritative server for firm.test is asked for example.org. Proper reaction?
- NXDOMAIN :: It may not claim this for foreign names.
+ REFUSED
- It searches for the answer :: Then it would be an open resolver.
- It passes the question to the root :: It does not pass on anything.
= It must not be an open resolver.
? What does DNSSEC guarantee?
- That nobody can read the query :: This is the job of DoT or DoH.
- That the zone can always be reached :: It even adds a source of faults.
+ That the data is genuine
- That the asker remains anonymous :: The resolver sees the address.
= Signatures, no secrecy.
? A domain delivers SERVFAIL, with checking disabled it works. What do you suspect?
+ A wrong DS or expired signatures
- A missing MX record in the zone :: This would only disturb mail.
- A web server that does not run any more :: DNS does not notice this.
- A typing error in the name :: That gives NXDOMAIN.
= DNSSEC chain broken.
? Which protocol uses TCP port 853?
- DNS over HTTPS :: It uses 443.
- Zone transfer :: It uses TCP 53.
- Multicast DNS :: It uses UDP 5353.
+ DNS over TLS
= DoH uses 443.
? A mail server answers “450 try again later” on MX 10. What does the sender do?
- It returns the mail to its author at once :: Only with 5xx.
+ It tries the next MX or waits
- It deletes the mail without a message :: No mail may vanish silently.
- It changes the MX record of the domain :: Only the owner can do that.
= 4xx is temporary.
? What does DMARC require in addition to a passed check by SPF or DKIM?
- A PTR record for the domain itself :: PTR belongs to addresses.
- At least two MX records in the zone :: One is enough for receiving.
+ A match with the visible sender
- A zone that is signed with DNSSEC :: Useful, but not demanded.
= Alignment.
? Everyone outside sees a new public name, only the company itself does not. Cause?
- The TTL of the new name is too long :: Nobody inside has cached it yet.
- The registrar has not released it yet :: Then nobody outside would see it.
- The browsers of all employees are full :: A cache does not invent “does not exist”.
+ The internal zone lacks the name
= The internal server considers itself responsible.
? ping by address works, nslookup gives a timeout. What do you check?
+ Whether the DNS server is reachable
- Whether the web server is running :: It has not been asked at all.
- Whether the name is spelled correctly :: A wrong name gets a quick answer.
- Whether the gateway is switched on :: The ping has just passed it.
= The network works, the DNS server does not reply.

? An answer over UDP has the flag TC. What should the resolver do?
- Ask the next name server :: It would have the same long answer.
- Report SERVFAIL to the client :: There is still a second way.
+ Ask again over TCP
- Use the part that has arrived :: It may be incomplete.
= TC means “truncated”. That is why TCP 53 must be open as well.
? The zone contains `* A 192.0.2.80` and `shop MX 10 mail`. What does a question for shop, type A, return?
+ NOERROR without an address
- 192.0.2.80 :: The wildcard only applies to names that do not exist.
- NXDOMAIN :: The name exists, with an MX record.
- The address of mail :: Nobody has asked for the MX.
= As soon as a name has any record, the wildcard no longer covers it.
? You move a signed domain to a provider that does not sign. What do you remove first?
- The old zone at the old provider :: It is needed until the caches have expired.
- The signatures in the old zone :: Then the domain is broken at once.
- The NS records in the zone above :: Then the domain is gone.
+ The DS record in the zone above
= Then wait until its TTL has passed, and only then change the name servers.
? Two name servers are entered. ns2 answers REFUSED for the zone. What do the visitors notice?
- Every second visit fails :: Resolvers then ask ns1.
+ Mostly nothing, until ns1 fails
- The domain is gone completely :: One responsible server is enough.
- They see an old version of the site :: ns2 does not supply any data.
= A lame delegation hides behind the healthy server. Test each server individually.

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
+ org
- mail
- example
- berlin
= Read from the right.
? example.com has delegated lab.example.com. Which statement is right?
+ lab belongs to the domain example.com, but not to its zone
- lab belongs to neither
- lab is a TLD
- Both are the same zone
= The zone ends at the delegation.
? What does a .com server know about example.com?
+ Which name servers are responsible for it
- All its hosts
- The address of www.example.com
- Its passwords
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
+ If the name server lies within the zone it is responsible for
- Always
- Never
- Only for IPv6
= Otherwise its address cannot be found.
? You want to entrust another provider with your zone. Where do you change the name servers?
+ At the registrar
- In the A record
- With the root operators
- On each PC
= It passes the NS records to the registry.
? What is a lame delegation?
+ An NS record points to a server that is not responsible for the zone
- A slow server
- A zone without a web server
- A domain with a hyphen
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
+ The glue record still contains the old address
- www has no record
- The TTL is too long
- alpha.test is not delegated
= The parent zone leads to 203.0.113.5.
? Who must correct this?
+ The owner of alpha.test at their registrar
- The root operators
- ns1.hoster.test
- The visitors
= Glue is in the parent zone and is changed through the registrar.
? What is wrong with gamma.test?
+ Glue is missing, so the name server cannot be found
- It has too many name servers
- It is a TLD
- Nothing
= Chicken and egg.
? In which zone do you add dev2.dev.alpha.test?
+ In dev.alpha.test on ns1.hoster.test
- In alpha.test
- In test
- In hoster.test
= dev.alpha.test is delegated.

%% dns-records | Resource Records | More than addresses.
== addresses-and-aliases | A, AAAA, CNAME and PTR | 12
@goals
- Choose the right type
- Avoid CNAME traps
- Read a reverse name
@terms
- Record: entry with name, TTL, class IN, type and data
- CNAME: alias that points to the actual name
- Apex: the name of the zone itself, for example example.com
- PTR: mapping from address to name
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
### Backwards
For 203.0.113.10 the PTR record is called

```
10.113.0.203.in-addr.arpa.   PTR   bakery.test.
```

The octets are reversed because DNS reads from right to left from general to specific, and addresses the other way round. With IPv6, each hexadecimal digit is reversed individually, below `ip6.arpa`.

The PTR zone belongs to whoever owns the **address block**, usually the provider, not to the owner of the domain. It is needed for mail, logs and traceroute.

::zone id=clean name=www.bakery.test type=A | A real zone file. Query names and types, change records and watch the checks.
@example The mail that vanished with the website
A company moves its website to a cloud service whose instructions say: “Create a CNAME for your domain to app.cloud.example.” The administrator does this for company.example itself. The web interface permits it. From that hour on, no mail arrives: the MX record of the same name is hidden behind the CNAME. Using ALIAS instead, both work.
@check
? Why is a CNAME not permitted at the apex of a zone?
+ SOA and NS records already exist there, and a CNAME must stand alone
- The name is too short
- It would be too fast
- CNAMEs are only for subdomains of .com
= Rule 1 leads to rule 2.
? What is the PTR name for 192.0.2.77?
+ 77.2.0.192.in-addr.arpa
- 192.0.2.77.in-addr.arpa
- 77.192.0.2.arpa
- ptr.192.0.2.77
= Octets reversed.
? Who manages the PTR record of your public address?
+ Usually the provider who owns the block
- The registrar of your domain
- The browser
- The root servers
= Unless they have delegated the reverse zone to you.
@practice Query the zone | zone id=clean
Use the query form below the zone file.
? How many answers do you get for www.bakery.test, type A?
+ 2
- 1
- 0
- 3
= The CNAME and the address behind it.
? What does the server answer for mail.bakery.test, type AAAA?
+ NOERROR with 0 answers
- NXDOMAIN
- REFUSED
- The IPv4 address
= The name exists, only not with this type.
?input Which TTL does shop.bakery.test have?
+ 300
= It overrides the $TTL.

== service-records | MX, TXT, SRV, CAA, SOA and NS | 13
@goals
- Explain which services depend on these records
- Interpret serial number and timers of the SOA
- Create a complete zone for a small company
@terms
- MX: mail server with preference, lower is preferred
- SRV: host and port of a service
- TXT: free text, used for SPF, DKIM and proof of ownership
- CAA: which certificate authorities may issue certificates
- SOA: Start of Authority, administrative data of the zone
@theory
### Records for services
| Type | Example | Without it |
|---|---|---|
| MX | `10 mail.bakery.test.` | mail does not arrive |
| TXT | `"v=spf1 mx -all"` | mail lands in spam |
| SRV | `_sip._tcp … 10 60 5060 pbx.bakery.test.` | phones or domain logins do not find the server |
| CAA | `0 issue "ca.example"` | any CA may issue certificates |
| HTTPS | service parameters | connection set-up a little slower |

**MX**: the lowest number is tried first. Equal numbers share the load.

**SRV** contains priority, weight, **port** and target. The name follows the pattern `_service._protocol.domain`.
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
### NS
At least two, in different networks and preferably at different locations. The NS records in the zone and at the registry must match.
@example The mail server that nobody told about
A company adds a second mail server and enters `MX 20 mail2`. The administrator tests on the primary server: right. Two weeks later, the first mail server fails, and half of the senders do not find the second one. The serial number had not been increased. Two of three name servers still delivered the old zone, and whoever happened to ask them only saw one MX.
@check
? Two MX records: “10 a” and “20 b”. Which is used first?
+ a
- b
- Both alternately
- The one with the shorter name
= The lower preference wins.
? You change a record, but the secondary servers keep delivering the old state. What is the most likely cause?
+ The serial number was not increased
- The TTL is too short
- The MX is missing
- The final dot
= They compare the serial number and see no change.
? What does the mail address of the administrator in “hostmaster.firm.test.” in the SOA look like?
+ hostmaster@firm.test
- hostmaster.firm@test
- firm@hostmaster.test
- It is not a mail address
= The first dot replaces the @.
? What does a CAA record regulate?
+ Which certificate authorities may issue certificates for the domain
- Who may send mail
- Who may query the zone
- The encryption of DNS
= CAs must check it before issuing.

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
+ www IN CNAME studio.test.
- www IN CNAME studio.test
- www IN CNAME 203.0.113.20
- www IN A studio.test.
= With a final dot, and an alias points to a name.
? Which records does the bare domain need for the website?
+ @ IN A 203.0.113.20
- @ IN CNAME www.studio.test.
- @ IN PTR 203.0.113.20
- None
= A CNAME is not possible at the apex.
? Which SPF record permits only the server of the MX record?
+ "v=spf1 mx -all"
- "v=spf1 +all"
- "v=spf1 -all" :: Then nobody may send.
- "v=spf1 mx +all" :: Then everyone may.
= mx permits, -all refuses all others.
?input What must you increase after every change to the zone? (one word: ... number)
+ serial
+ serial number
= Otherwise the secondaries do not fetch it.
? The query for mail.studio.test AAAA gives NOERROR with 0 answers. What does it mean?
+ The name exists, but has no IPv6 address
- The name does not exist
- The server is not responsible
- An error in the zone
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
+ The hosts file and the local cache
- The DNS server
- The cable
- The SOA record
= nslookup asks the server directly, ping uses the system’s way.
? A PC has an internal DNS server first and a public one second. The internal one answers NXDOMAIN. What happens?
+ The search is over: the name does not exist
- The second server is asked
- Both answers are compared
- The PC asks the root
= A negative answer is an answer.
? What does the final dot in “files.example.” do?
+ The name is regarded as complete, no suffix is appended
- It accelerates the query
- It is a typing error
- It selects IPv6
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
- The server is authoritative
- The zone is being changed
- The network is unstable
= The remaining time is running down.
? A company needs names from its partner’s internal zone. What do you set up?
+ Conditional forwarding for the partner’s domain
- A CNAME for each name
- The partner’s server as the second DNS server on every PC
- A copy in the hosts files
= Only this domain goes there, everything else as before.
? What does the flag aa mean?
+ The answer comes from a server responsible for the zone
- The answer is encrypted
- The answer is from the cache
- The answer is wrong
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
+ 40 minutes
- 60 minutes
- 20 minutes
- 80 minutes
= The remaining time is passed on.
? You queried a name before creating it. After creating it, NXDOMAIN is still displayed. Why?
+ The negative answer is cached
- The name is invalid
- The zone is locked
- DNS needs 48 hours
= Duration according to the SOA record.
? What actually happens during “DNS propagation”?
+ Old copies in caches expire at different times
- The root servers distribute the change
- All resolvers are informed
- The registry copies the zone to the providers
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
+ By Saturday 12:00 at the latest
- Sunday 11:55
- One week before, otherwise it has no effect
- After the move
= One full old TTL beforehand.
? Why should the old server continue running after the change?
+ Some clients still use the old address for a while
- The registrar requires it
- DNS needs two servers
- It stores the TTL
= Expired copies, and programs that ignore the TTL.
? What speaks against a TTL of 30 seconds for everything?
+ A failure of your DNS immediately affects all users, and there are more queries
- It is technically not possible
- Browsers do not accept it
- Nothing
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
+ mail.example.test. A
+ ftp.example.test. A
- www.example.test. CNAME
- example.test. MX
= Only A records contain addresses. All others follow.
? By when at the latest must the TTL of example.test A be lowered to 300?
+ Wednesday 22:00
- Thursday 21:55
- Thursday 10:00
- Tuesday 22:00 is too late
= 24 hours beforehand.
? Must the TTL of the MX record be changed?
+ No, its content does not change
- Yes, to 300
- Yes, to 0
- It must be deleted
= It continues to point to mail.example.test.
? On Thursday at 22:30, a customer still sees the old address. dig @their-resolver shows a TTL of 41,000. What happened?
+ The TTL was not lowered in time at one point, probably ftp or the apex
- Normal, wait 48 hours
- The browser is defective
- The new server is off
= Such a high remaining time can only come from an old copy.
? When do you raise the TTLs again?
+ When the new server runs reliably and a return is no longer to be expected
- At 22:01
- Before the change
- Never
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
+ By a higher serial number in the SOA
- By the file date
- By the TTL
- By the number of records
= Triggered by NOTIFY or by its own query.
? What happens if a secondary cannot reach the primary for longer than the expire time?
+ It no longer answers for the zone (SERVFAIL)
- It becomes the primary
- It deletes its hard disk
- Nothing
= Its data is regarded as outdated.
? Why should AXFR not be open to everyone?
+ It reveals the entire list of hosts
- It changes the zone
- It deletes the cache
- It needs too much memory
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
### Where do you place the servers?
At least two, in **different networks**, with different providers. Two servers in the same rack are no redundancy. Consider also: do they both depend on the *same* DNS (name of the name server in the same zone), same routing, same firewall?

Large operators use **anycast**: 50 sites announce the same address, BGP leads each user to the nearest one. If a site fails, its route disappears, and the next one takes over. That is how 13 root addresses serve the world. An attack is distributed over all sites.

For most companies a sensible solution is: hidden primary at home, two or more public secondaries with specialised operators.
@example All four in the same house
In October 2021, the services of a very large platform vanished from the Internet for six hours. Its name servers were distributed over the world but withdrew their BGP routes when they lost contact with the data centres. A faulty maintenance command had cut the backbone. All name servers were gone at the same time, and thus even functioning services could not be found. Redundancy is only as good as the most common shared dependency.
@check
? “www IN CNAME garden.test” in the zone garden.test, without a final dot. Where does www point to?
+ garden.test.garden.test.
- garden.test.
- www.garden.test.
- Nowhere, syntax error
= The origin is appended.
? The serial number was set to 2062010100 by mistake. You correct it to 2026050401. What do the secondaries do?
+ They ignore the correction since the number is lower
- They fetch the zone immediately
- They report an error to the registrar
- They delete the zone
= They only fetch higher numbers.
? Two name servers stand in the same rack. What is the risk?
+ A common failure takes the whole domain offline
- They fight over the IP address
- They need the same serial number
- None
= Power, switch, line: everything is shared.

== challenge | Challenge: seven errors in one zone | 14
@text
The zone garden.test does not load properly. The editor shows the problems with line numbers. Repair the file. The addresses are right except for one; the store runs on the same server as the website (203.0.113.10). Mail server is mail.garden.test.
@tool zone id=broken name=garden.test type=MX
@quiz
? Why is “ns1.garden.test” in line 4 wrong?
+ Without a final dot it becomes ns1.garden.test.garden.test.
- An NS record needs an address
- ns1 has no A record
- NS must be in the last line
= Always end complete names with a dot.
? How do you repair the MX records?
+ One MX pointing to mail.garden.test., the ones with an address and a CNAME disappear
- Replace the address by another one
- Replace MX by CNAME
- Increase the preference
= MX → name with an A record.
? www has an A record and a CNAME. What do you do?
+ Delete one of them
- Give both the same TTL
- Add a third record
- Exchange their order
= Both lead to the same address, but only one may exist.
? The editor reports that ns2.garden.test does not exist, although there is a line for it. Why?
+ Its address 198.51.100.530 is invalid, so the record was discarded
- Its name is too long
- The NS record is in the wrong place
- The zone permits only one server
= One error caused a second message: repair the cause first.
? All errors are corrected and the zone is loaded. Secondaries still deliver the old version. What have you forgotten?
+ To increase the serial number
- To change the TTL
- To restart the PC
- The final dot after SOA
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

In addition: mobile devices change sides with a cached answer, VPN users see one or the other, and browsers with encrypted DNS ask *outside*, past your internal server.
### Alternatives
- A **subdomain of its own** for internal names: `int.firm.example`. No duplicates, clear separation. Recommended for new networks.
- Do **not** invent TLDs such as `.local` (reserved for mDNS) or `.corp`. Whoever needs a purely private TLD uses `.internal`, which has been reserved for this since 2024, or `home.arpa` at home. But only with a real domain do you get normal certificates.
@example Everyone sees the campaign except us
Marketing presents the new page `summer.firm.example` to the board. On the large screen: “This page cannot be found.” On all private phones it works. The internal server knows nothing of the new name. Since then, there has been a script that compares both zones daily and reports differences, and in the medium term internal names move to `int.firm.example`.
@check
? A new public name works everywhere except in your own company. What is the cause?
+ The internal zone does not contain it
- The TTL is too long
- The name is blocked by the registrar
- The browser is outdated
= The internal server regards itself as responsible and says NXDOMAIN.
? What is a good naming scheme for internal hosts in a new network?
+ A subdomain of your own registered domain, such as int.firm.example
- firm.local
- firm.corp
- Only IP addresses
= Unique, certificates possible, no conflict with mDNS.
? Why is internally often a private address returned for a public service?
+ To avoid the detour over the firewall’s public address
- Private addresses are faster in themselves
- Because the public name is secret
- Because of the MX record
= Hairpin NAT is thus not needed.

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
+ SRV records of the domain controllers
- MX records
- CAA records
- PTR records of the printer
= They contain host and port of the service.
? A domain PC has 10.1.0.5 and 8.8.8.8 as DNS servers. What do you advise?
+ Replace 8.8.8.8 by a second internal server
- Put 8.8.8.8 in first place
- Add a third public one
- Leave it, more is safer
= Public servers do not know the internal zone.
? What is the reverse zone for 192.168.50.0/24 called?
+ 50.168.192.in-addr.arpa
- 192.168.50.in-addr.arpa
- 0.50.168.192.arpa
- reverse.192.168.50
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
+ 198.51.100.20
- 203.0.113.30
- 10.2.30.10
- Nothing
= It is hosted outside for everyone.
? And for portal.clinic.example?
+ 10.2.30.10
- 203.0.113.30
- 198.51.100.20
- Both
= The direct way inside.
? A doctor takes a laptop home. The portal does not open for a few minutes, then it does. Why?
+ The internal answer 10.2.30.10 is still in the cache
- The portal is closed at night
- The VPN is missing
- The laptop has a virus
= After the TTL expires, the outer answer comes. Choose a short TTL for such names.
? Which reverse zones do you create inside?
+ 2.10.in-addr.arpa
- 113.0.203.in-addr.arpa
- clinic.example.in-addr.arpa
- None
= It covers 10.2.0.0/16. The public one belongs to the provider.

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
+ Transaction ID and source port
- The user’s password
- The MAC address of the resolver
- The TTL
= Both must match, before the genuine answer arrives.
? Why did the attack in 2008 attract so much attention?
+ It could be repeated any number of times with new names
- It destroyed servers
- It only needed one packet
- It affected TCP
= Previously you had to wait for the TTL after each failure.
? Which account must be protected most carefully?
+ The one at the registrar
- That of the printer
- The one for the newsletter
- The guest Wi-Fi
= Whoever changes the name servers controls everything.

== dnssec-and-tunnels | DNSSEC and DNS tunnelling | 13
@goals
- Follow the chain of trust from the root
- State what DNSSEC does and does not do
- Recognise suspicious query patterns
@terms
- DNSSEC: signatures for DNS data
- RRSIG: signature of a record set; DNSKEY: public key of the zone
- DS: fingerprint of the child’s key in the parent zone
- DNS tunnelling: hiding data in DNS queries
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
### What it does and does not do
- It does: *authenticity*. The answer comes from the zone’s owner and is unaltered. Even “does not exist” is signed (NSEC/NSEC3).
- It does not: *secrecy*. Everyone can read along.
- It does not protect the last mile from the resolver to the PC, unless this is encrypted.

Most failures due to DNSSEC are home-made: expired signatures, or changing the DNS operator without removing the old DS first. Then your domain is invisible to about a third of the world. Test: `dig example.org` fails with SERVFAIL, `dig example.org +cd` (checking disabled) works → DNSSEC fault.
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
@example 40,000 questions at night
The resolver’s log shows that one PC in accounting asks 40,000 questions between 2 and 4 a.m., all under `cdn-stat.example`, each with a different 50-character label. That is about one megabyte: enough for the customer list. The firewall had reported nothing; it sees only permitted DNS. Since then, an alert has been triggered for more than 200 different subdomains per host and hour.
@check
? What does DNSSEC protect against?
+ Falsified answers
- Reading along
- Overload
- Expired domains
= Authenticity, not confidentiality.
? A domain gives SERVFAIL on validating resolvers, but works with +cd. What is the cause?
+ A broken DNSSEC chain or expired signature
- The web server is off
- The TTL is too short
- The name does not exist
= Without checking, the data arrives.
? Which pattern suggests DNS tunnelling?
+ Thousands of long random subdomains of one domain from one host
- Many queries for www.example.com from all PCs
- One MX query per hour
- Queries with a falling TTL
= Each query transports a small piece of data.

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
+ The flag is only as good as the sender and the path: the hotel router can set it at will
- ad means advertisement
- The flag only applies to IPv6
- The answer is too fast
= The checking must take place in a location you trust.
? What does answer 5 probably mean?
+ The signature could not be validated: forgery on the way or a DNSSEC fault at the bank
- The bank does not exist
- Your cable is broken
- The bank’s website is down
= The resolver prefers no answer to a wrong one.
? You only receive answer 3 in the hotel. What do you do?
+ Use the company VPN or an encrypted resolver, and not click away certificate warnings
- Enter the login data quickly
- Restart the laptop
- Clear the cache
= Then the hotel’s network is no longer involved.
? How can the bank prevent the genuine zone from being changed?
+ Two factors at the registrar and a registry lock
- Longer TTLs
- More A records
- A CNAME
= DNSSEC does not help if the attacker manages the zone.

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
- Your **provider** still sees the *IP addresses* you connect to, and the server name in the TLS handshake (SNI), unless *Encrypted Client Hello* hides it.

**ODoH** separates further: a *proxy* knows your address but not the question (which is encrypted for the target); the *target* knows the question, but not your address. As long as the two do not cooperate, nobody knows both.
### Encryption is not authenticity
DoT/DoH guarantee: you are talking to *this* resolver, and nobody reads along. Whether the resolver itself has a genuine answer is only shown by **DNSSEC**. Both complement each other.
@example What the café sees
Anna reads her mail in a café. Without encrypted DNS, the operator sees: mail.example, clinic-psychology.example, jobs.example. With DoH, only a connection to a resolver, and then to three IP addresses. Two of them belong to large cloud providers with millions of websites, one to the clinic. Encrypted DNS removes the list with plain names, but not every trace.
@check
? Which method is hardest to distinguish from ordinary web traffic?
+ DoH
- DoT
- DoQ
- Classic DNS
= It uses HTTPS on port 443.
? Who sees your queries with DoT?
+ The operator of the resolver
- Everyone in the café
- Nobody
- The registrar
= The encryption ends there.
? What does encrypted DNS not guarantee?
+ That the answer comes unaltered from the owner of the zone
- That nobody on the path to the resolver reads along
- That you are talking to the desired resolver
- That the café cannot falsify answers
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
+ Whether the second one uses its own encrypted DNS
- The network cable
- The DHCP server
- The MX record
= It asks a public resolver that does not know internal names.
? What is the most reliable measure on managed devices?
+ Policy that sets the company’s resolver
- Hoping for the canary domain
- Blocking port 443
- Deleting the browser cache
= You control the device itself.
? How do you treat DNS logs?
+ As personal data, with a purpose, a short retention period and limited access
- Publish them on the intranet
- Keep them for ten years
- They contain nothing personal
= They reveal what someone was looking for.

== challenge | Challenge: a DNS policy for a school | 11
@text
A school with 600 pupils: computer rooms (managed PCs), 40 teachers’ laptops (managed), private phones in the pupils’ Wi-Fi. Goals: protection from malware and content harmful to minors, internal learning platform `learn.school.example` with an internal address, data protection. Parents are asking what is being recorded.
@quiz
? What applies to the managed PCs?
+ Browser policy: school resolver, own DoH of the browsers off
- Free choice of resolver
- No DNS at all
- Hosts files with all permitted pages
= Otherwise the learning platform and the filter fail.
? Which solution is sensible for private phones?
+ Filtering resolver via DHCP, with DoT/DoH offered; block other resolvers as far as reasonable
- Install a root certificate on the phones
- Block port 443
- Take away the phones’ IPv6 addresses
= You have no control over the devices, only over the network.
? A pupil bypasses the filter with mobile data. What do you say?
+ This cannot be prevented technically; rules and education are part of the concept
- Jam mobile communications :: This is prohibited in nearly every country.
- Tighten the filter
- Record all phones
= A network filter covers the network, nothing more.
? What do you answer the parents about records?
+ Purpose, duration (e.g. 7 days), who has access, and that no evaluation per child takes place without cause
- “That is secret”
- “Everything, for ever”
- “Nothing” although there are logs
= Transparent and truthful.
? What may the content filter by DNS not be able to do?
+ Block individual pages of a site
- Block entire domains
- Refuse malware domains
- Show a notice page for unencrypted sites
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
+ The mail is returned, b is not asked
- b is asked
- a is tried again for five days
- The mail is delivered to both
= 5xx is final.
? What does “MX 0 .” mean?
+ The domain does not accept mail
- The mail server is the root
- Highest priority for all
- An error in the zone
= Null MX.
? After changing the provider, half of the mails are missing without an error message. What do you check?
+ Whether the old MX still exists
- The TTL of the A record
- The certificate of the website
- The PTR of the new server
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
+ The forwarding server is not in the list of the original domain
- The signature becomes invalid
- The TTL has expired
- Forwarding deletes the sender
= DKIM is the more robust method here.
? What is a sensible first DMARC policy?
+ p=none with reports
- p=reject immediately
- No policy, only SPF
- p=delete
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
+ There are two; only one is permitted
- -all is not allowed
- mx must come last
- include is outdated
= Two SPF records lead to an error (permerror). Combine them.
? What is the combined record?
+ "v=spf1 mx include:_spf.sendit.test -all"
- "v=spf1 mx -all include:_spf.sendit.test" :: Everything after all is ignored.
- "v=spf1 +all"
- "v=spf1 -all"
= Both sources, then refuse the rest.
? Even with correct SPF, DMARC still fails. Why?
+ SPF checks bounce@sendit.test, which does not match farm.test
- SPF is not relevant for newsletters
- The PTR is missing
- p=reject forbids newsletters
= The alignment is missing.
? What solves the problem permanently?
+ A DKIM key for farm.test at sendit.test, published under s1._domainkey.farm.test
- Deleting the PTR
- A higher MX preference
- Sending from another address
= Then DKIM passes with a matching domain.
? What is missing in the DMARC record to find such problems earlier?
+ rua=mailto:… for reports
- p=none permanently
- A TTL of 0
- A second DMARC record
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
+ The resolver could not obtain a valid answer
- The name does not exist
- The query was refused
- The client is offline
= The cause is further up, or DNSSEC.
? The name resolves to the right address, but the page does not open. Is it DNS?
+ No, look at the network path or server
- Yes, always
- Yes, the TTL
- Only with IPv6
= DNS has done its job.
? nslookup name → NOERROR, but no address. What does it mean?
+ The name exists, but not with this record type
- The server is off
- The name is misspelled
- DNSSEC failed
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
+ ns3 delivers outdated data
- ns3 is the primary
- ns3 is newer
- Nothing, the numbers are random
= Its transfer has not worked since then.
? Names with very long answers fail, others work. What do you suspect?
+ The firewall blocks TCP 53
- The hosts file
- The MX record
- The TTL
= Large answers change to TCP.
? A page opens after five seconds the first time, then immediately. Typical cause?
+ The first configured DNS server does not answer
- The web server is slow
- The cable is too long
- NXDOMAIN
= The client waits for the timeout before asking the second one.

== challenge | Challenge: four complaints, two of them not DNS | 24
@lab dns-or-not

%% exam | DNS: final assessment
? Which part of the tree does a root server know?
+ The servers responsible for the TLDs
- All domains
- All hosts
- Only .com
= Each level knows the next.
? What is the difference between a domain and a zone?
+ A zone ends where a subdomain has been delegated
- A domain is always larger than a country
- There is none
- Zones have no SOA
= Zones are units of administration.
? Your name server ns1.firm.test gets a new address. What must be changed besides your own zone?
+ The glue record through the registrar
- The root zone
- All PCs
- The MX record
= The parent zone delivers its address.
? Why must no CNAME stand at the apex?
+ Other records already exist there
- It would be too long
- Browsers do not support it
- It needs a PTR
= SOA and NS at least.
? “mail IN CNAME server.firm.test” in the zone firm.test. Where does mail point to?
+ server.firm.test.firm.test.
- server.firm.test.
- mail.firm.test.
- Nowhere
= The final dot is missing.
? How does a secondary detect changes?
+ By a higher serial number
- By the TTL
- By the file size
- By the expire value
= Do not forget to increase it.
? The TTL is 86,400. The address is to change on Friday at 18:00 with minimal delay. When do you lower the TTL?
+ By Thursday 18:00 at the latest
- Friday 17:55
- After the change
- Not at all
= One old TTL in advance.
? An authoritative server for firm.test is asked for example.org. Proper reaction?
+ REFUSED
- It searches for the answer
- NXDOMAIN
- It forwards to the root
= It must not be an open resolver.
? What does DNSSEC guarantee?
+ Authenticity of the data
- Encryption of the query
- Availability of the zone
- Anonymity
= Signatures, no secrecy.
? A domain delivers SERVFAIL, with checking disabled it works. What do you suspect?
+ Expired signatures or a wrong DS record
- A missing MX
- A dead web server
- A spelling mistake
= DNSSEC chain broken.
? Which protocol uses TCP port 853?
+ DNS over TLS
- DNS over HTTPS
- Zone transfer
- mDNS
= DoH uses 443.
? A mail server answers “450 try again later” on MX 10. What does the sender do?
+ Tries the next MX or repeats later
- Returns the mail immediately
- Deletes the mail
- Changes the MX record
= 4xx is temporary.
? What does DMARC require in addition to a passed check by SPF or DKIM?
+ Agreement with the visible sender domain
- A PTR for the domain
- Two MX records
- DNSSEC
= Alignment.
? Everyone outside sees a new public name, only the company itself does not. Cause?
+ The internal zone of the split horizon lacks the name
- The TTL
- The registrar
- The browser cache of all employees
= The internal server considers itself responsible.
? ping by address works, nslookup gives a timeout. What do you check?
+ Whether the configured DNS server is reachable
- The web server
- The spelling
- The gateway
= The network works, the DNS server does not reply.

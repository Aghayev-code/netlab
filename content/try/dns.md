== dns-hierarchy/tree-and-zones 1 | powershell | Climb down the tree
> Resolve-DnsName . -Type NS | Select-Object -First 3 NameHost
> Resolve-DnsName org -Type NS | Select-Object -First 3 NameHost
> Resolve-DnsName wikipedia.org -Type NS | Select-Object NameHost
! Root, top-level domain, domain. Each level knows only who is responsible one step further down.

== dns-hierarchy/delegation-and-roles 1 | powershell | Do both places match?
> Resolve-DnsName example.com -Type NS -Server a.gtld-servers.net -DnsOnly
> Resolve-DnsName example.com -Type NS
! Parent and zone should name the same servers. Differences are among the most common faults after a change of provider.

== dns-message/message-fields 1 | wireshark:dns-mix | The five parts of an answer
> dns.flags.response == 1
= 6
> dns.count.answers == 0 and dns.flags.response == 1
= 2
! Open an answer and read the four counters. Two of them have nothing in the answer section: a name that does not exist and a server that could not find out.

== dns-message/message-fields 2 | wireshark:dns-mix | Who is speaking?
> dns.flags.authoritative == 1
= 0
> dns.flags.recavail == 1
= 6
! No answer comes from the source itself. All six come from a resolver that searches for others.

== dns-message/size-and-tcp 1 | wireshark:dns-long | How much may the answer have?
> dns.rr.udp_payload_size == 1232
= 10
! In each question and each answer there is an OPT record with this number. It is not a record about a name but a remark about the connection itself.

== dns-message/size-and-tcp 2 | wireshark:dns-long | “Please come back by TCP”
> dns.flags.truncated == 1
= 2
> tcp.port == 53 and dns
= 2
! Two answers were too large, but only one of the two questions was repeated over TCP with success. The other one got stuck at a firewall.

== dns-message/size-and-tcp 4 | powershell | Is TCP 53 open?
> Resolve-DnsName google.com -Type TXT -Server 9.9.9.9 -TcpOnly | Measure-Object
> Test-NetConnection 9.9.9.9 -Port 53
! The first command forces TCP. If it fails while the same question without `-TcpOnly` works, something on the way blocks TCP 53.

== dns-records/addresses-and-aliases 1 | powershell | Look up the basic types
> 'A', 'AAAA', 'MX', 'TXT', 'NS' | ForEach-Object { Resolve-DnsName wikipedia.org -Type $_ | Select-Object -First 1 Name, Type, IPAddress, NameHost, NameExchange, Strings }
! One name, five different questions. An empty field only means that this column does not belong to the type.

== dns-records/addresses-and-aliases 2 | wireshark:dns-mix | An alias and its target
> dns.resp.type == 5
= 2
! The answer contains two records: the CNAME to web.hosting.test, and its address. The server delivers both at once and saves a second question.

== dns-records/addresses-and-aliases 3 | powershell | Does this zone have a wildcard?
> Resolve-DnsName "no-$(Get-Random).github.io" -Type A | Select-Object Name, IPAddress
> Resolve-DnsName "no-$(Get-Random).example.com" -Type A
! You invent a name that nobody can have created. If an address comes back nevertheless, there is a wildcard. Otherwise the answer is “DNS name does not exist”.

== dns-records/reverse-records 1 | powershell | Backwards
> Resolve-DnsName 9.9.9.9
> Resolve-DnsName 8.8.8.8
! The PC turns the address round and asks for 9.9.9.9.in-addr.arpa. The answer is a PTR record.

== dns-records/reverse-records 2 | powershell | There and back
> $name = (Resolve-DnsName 9.9.9.9 -Type PTR).NameHost; $name
> (Resolve-DnsName $name -Type A).IPAddress
! First from the address to the name, then from the name back. If 9.9.9.9 is among the addresses, both belong together.

== dns-records/service-records 2 | powershell | What does the site offer the browser?
> (Invoke-RestMethod 'https://dns.google/resolve?name=cloudflare.com&type=HTTPS').Answer | Format-List name, TTL, data
! Look for `alpn`: `h3` means HTTP/3. This question goes to a resolver through a website, because older Windows versions do not know this type yet.

== dns-service-records/soa-and-ns 1 | powershell | Read an SOA record
> Resolve-DnsName wikipedia.org -Type SOA | Format-List PrimaryServer, SerialNumber, TimeToZoneRefresh, DefaultTTL
! The serial number rises with every change. *DefaultTTL* here is the time for which “does not exist” may be remembered.

== dns-resolution/stub-and-search 1 | powershell | Before a question leaves the PC
> Get-Content $env:SystemRoot\System32\drivers\etc\hosts
> Get-DnsClientCache | Select-Object -First 10 Entry, Data, TimeToLive
! First the hosts file, then the memory, and only then the network. An old line in the hosts file can fool you for hours.

== dns-resolution/stub-and-search 2 | wireshark | Which name is really asked for?
Record, and run `ping printer` in PowerShell.
> dns or mdns or llmnr
! You see your short name with an ending, and perhaps several attempts. With a dot at the end (`ping printer.`), the search list is skipped.

== dns-resolution/forwarders-and-dig 1 | wireshark:dns-mix | “Please do all the work for me”
> dns.flags.recdesired == 1
= 12
! Every question asks for recursion. Between resolver and authoritative servers this bit is normally off: there everyone does one step.

== dns-caching/cache-levels 1 | wireshark:dns-mix | Fast, because remembered
> dns.time < 0.001
= 1
> dns.qry.name == "www.example.test"
= 4
! The first question took 21 ms, the second for the same name 0.4 ms. So the resolver’s memory answered.

== dns-caching/cache-levels 2 | powershell | “Does not exist” is remembered too
> Resolve-DnsName no-such-name.example.com -ErrorAction SilentlyContinue
> Get-DnsClientCache | Where-Object Entry -like "no-such-name*" | Format-Table Entry, Status, TimeToLive
! If you create the name now, your PC still says “no” until the time has run out. Clear it with `Clear-DnsClientCache`.

== authoritative-dns/replication 3 | powershell | Do all servers have the same version?
> $z = 'wikipedia.org'; Resolve-DnsName $z -Type NS | Where-Object NameHost | ForEach-Object { "$($_.NameHost)  $((Resolve-DnsName $z -Type SOA -Server $_.NameHost).SerialNumber)" }
! The numbers should be equal. If one stays behind, some of your visitors get old answers.

== authoritative-dns/zone-files-and-placement 1 | powershell | The dot
> Resolve-DnsName www.example.com.example.com -ErrorAction SilentlyContinue
> Resolve-DnsName www.example.com.
! The first name is what results from a forgotten dot in the zone file. If you ever find such a double name, you know the cause.

== authoritative-dns/build-a-zone 4 | powershell | Test someone else’s zone like your own
> Resolve-DnsName wikipedia.org -Type NS -DnsOnly | Where-Object Type -eq 'NS' | ForEach-Object { $s = (Resolve-DnsName $_.NameHost -Type A).IPAddress; "$($_.NameHost)  $((Resolve-DnsName wikipedia.org -Type SOA -Server $s -DnsOnly).SerialNumber)" }
! One line per name server, each asked directly. All serial numbers should be equal.

== internal-dns/split-horizon 1 | powershell | Two answers for one name
> $n = 'www.example.com'; Resolve-DnsName $n | Format-Table IPAddress
> Resolve-DnsName $n -Server 9.9.9.9 | Format-Table IPAddress
! Insert a name of your company. Different addresses inside and outside mean split horizon, wanted or forgotten.

== dns-security/poisoning 2 | wireshark:dns-mix | What an attacker would have to guess
> dns.id == 0x0002
= 2
! ID, source port and name in the answer must match the question. In this artificial file the IDs simply count upwards. A real resolver chooses them at random.

== dnssec/chain-of-trust 1 | powershell | Is this answer signed?
> Resolve-DnsName ietf.org -Type A -DnssecOk | Format-Table Name, Type, Algorithm, Expiration
! The line *RRSIG* is the signature, with an expiry date. Many domains still do without it.

== dnssec/chain-of-trust 2 | powershell | Two keys and one fingerprint
> (Invoke-RestMethod 'https://dns.google/resolve?name=ietf.org&type=DNSKEY').Answer.data
> (Invoke-RestMethod 'https://dns.google/resolve?name=ietf.org&type=DS').Answer.data
! Lines beginning with 257 are key signing keys, 256 are zone signing keys. The second answer comes from the zone org: number, algorithm and fingerprint.

== dnssec/validation-failures 1 | powershell | A domain that is broken on purpose
> (Invoke-RestMethod 'https://dns.google/resolve?name=dnssec-failed.org&type=A') | Select-Object Status, AD, Comment
> (Invoke-RestMethod 'https://dns.google/resolve?name=dnssec-failed.org&type=A&cd=true') | Select-Object Status, Answer
! Status 2 is SERVFAIL. With `cd=true` the check is switched off, and an address appears. This domain exists for tests like this one.

== dns-security/dnssec-and-tunnels 1 | powershell | Long names in your own cache
> Get-DnsClientCache | Select-Object Entry -Unique | Sort-Object { $_.Entry.Length } -Descending | Select-Object -First 10
> Get-DnsClientCache | Group-Object { ($_.Entry -split '\.')[-2..-1] -join '.' } | Sort-Object Count -Descending | Select-Object -First 10 Count, Name
! The longest names, and the domains with the most different entries. Most of it is harmless: advertising and cloud services also use long names. Look for one domain that stands out clearly.

== encrypted-dns/dot-doh-doq 1 | wireshark | Can your questions be read?
Record while you open two or three new websites.
> dns.qry.name
> tcp.port == 853 or udp.port == 853
! If names appear in the first filter, everybody on the way can read along. Empty, although pages open? Then your browser is probably using DoH.

== encrypted-dns/dot-doh-doq 2 | powershell | DNS inside HTTPS
> (Invoke-RestMethod 'https://dns.google/resolve?name=example.com&type=A').Answer
> Get-DnsClientDohServerAddress
! The question went through port 443 like a web page. The second command, on Windows 11, lists the encrypted resolvers the system knows.

== dns-and-mail/mx-selection 1 | wireshark:dns-mix | The smaller number first
> dns.mx.preference == 10
= 1
! The answer lists 20 first and then 10. The order does not matter: a sender tries mx1 with 10 first.

== dns-and-mail/spf-dkim-dmarc 2 | powershell | How is a domain protected?
> (Resolve-DnsName google.com -Type TXT).Strings -match 'spf1'
> (Resolve-DnsName _dmarc.google.com -Type TXT).Strings
! Who may send, and what happens to fakes: *none*, *quarantine* or *reject*. Now check your own domain.

== dns-troubleshooting/rcodes 1 | wireshark:dns-mix | Different codes, different directions
> dns.flags.rcode == 3
= 1
> dns.flags.rcode == 2
= 1
! 3 is NXDOMAIN: check the spelling. 2 is SERVFAIL: check the servers. Make *Reply code* a column, and you see it at a glance.

== dns-troubleshooting/comparing-servers 3 | powershell | Ask three times three servers
> foreach ($s in '9.9.9.9', '1.1.1.1', '8.8.8.8') { 1..3 | ForEach-Object { "$s  $((Resolve-DnsName example.com -Type A -Server $s -DnsOnly | Where-Object IPAddress).IPAddress -join ', ')" } }
! Nine lines instead of one guess. If one server always differs, you have found it. If all change, the site distributes its load.


== dns-troubleshooting/delegation-faults 1 | powershell | Ask above and below
> $up = (Resolve-DnsName org -Type NS | Where-Object Type -eq 'NS')[0].NameHost
> Resolve-DnsName wikipedia.org -Type NS -Server $up -DnsOnly -NoRecursion | Format-Table Name, Type, NameHost, IPAddress
> Resolve-DnsName wikipedia.org -Type NS -DnsOnly | Format-Table Name, Type, NameHost, IPAddress
! The first list comes from a server of the zone org, the second from the zone itself. The names must be the same. Lines with an address are glue.

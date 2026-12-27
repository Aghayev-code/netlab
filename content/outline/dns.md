%% dns-hierarchy | The DNS Tree | A distributed database without a centre.
- Root, TLDs, domains and zones :: Distinguish domain and zone
- Delegation and glue records :: Explain how responsibility is passed on
- Registries, registrars and registrants :: Say who changes what
! Draw the delegation path of three real-looking domains.
%% dns-records | Resource Records | More than addresses.
- A, AAAA, CNAME and PTR :: Choose the right type and avoid CNAME traps
- MX, SRV, TXT and CAA :: Explain the services that depend on them
- SOA and NS :: Interpret serial numbers and timers
! Create a complete zone for a small company, including mail.
%% dns-resolution | Resolution in Depth | Recursion, iteration, forwarding.
- Stub resolver and search domains :: Predict which names are actually queried
- Forwarders and conditional forwarding :: Design resolution for a company with partners
- Following a query with dig :: Reproduce each step of a resolution
! Find out why one name resolves differently on two PCs.
%% dns-caching | Caching and TTL Strategy | The art of forgetting in time.
- Caches at each level :: List all places where an answer may live
- Negative caching :: Explain why a new record is still “missing”
- TTL planning for changes :: Prepare a migration schedule
! Plan a server move so that no user sees the old address for more than five minutes.
%% authoritative-dns | Running Authoritative DNS | Being the source of truth.
- Primary, secondary and zone transfers :: Set up replication
- Zone file syntax :: Find errors such as a missing final dot
- Availability and anycast :: Place servers sensibly
! Repair a zone with seven syntax and logic errors.
%% internal-dns | DNS inside Organisations | Two views of one name.
- Split-horizon DNS :: Give different answers inside and outside
- Active Directory and SRV records :: Explain why logins need DNS
- Reverse lookup zones :: Create zones for private ranges
! Design internal and external views for one domain.
%% dns-security | DNS Security | Trusting an answer.
- Cache poisoning and spoofing :: Explain the attack and today’s defences
- DNSSEC :: Follow the chain of trust from the root
- Tunnelling and exfiltration :: Recognise suspicious query patterns
! Decide which of six answers can be trusted and why.
%% encrypted-dns | Encrypted DNS | Privacy and its side effects.
- DoT, DoH and DoQ :: Compare port, visibility and use
- Consequences for company networks :: Balance privacy and control
- Oblivious approaches :: Explain who still sees what
! Define a DNS policy for a school and explain it to parents.
%% dns-and-mail | DNS for Mail Delivery | Names that prove identity.
- MX selection :: Predict the delivery order
- SPF, DKIM and DMARC :: Explain what each one proves
- Reputation and reverse lookup :: Diagnose rejected mail
! Get a rejected newsletter delivered by correcting DNS only.
%% dns-troubleshooting | DNS Troubleshooting | It is not always DNS, but often.
- Reading RCODEs :: Distinguish NXDOMAIN, SERVFAIL and REFUSED
- Comparing servers :: Find outdated secondaries
- Intermittent faults :: Prove that one of several servers is wrong
! Solve eight tickets, two of which are not DNS at all.

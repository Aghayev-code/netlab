%% security-principles | Principles of Network Security | What is protected, from whom?
== cia-and-risk | Protection goals, threats and risk | 13
@goals
- Assess incidents by protection goal
- Distinguish threat, vulnerability and risk
- Rate risks by probability and impact
@terms
- Confidentiality: only authorised people see it
- Integrity: it is unaltered and complete
- Availability: it is there when needed
- Vulnerability: weakness; threat: someone or something that could exploit it
- Risk: probability × impact
@theory
### Three questions about every asset
| Goal | Violated if | Network example | Measures |
|---|---|---|---|
| **C**onfidentiality | someone reads along | password in an HTTP recording | encryption, segmentation |
| **I**ntegrity | something is changed unnoticed | forged DNS answer | signatures, checksums, change control |
| **A**vailability | it is not usable | full internet line | redundancy, backup, filters |

The goals compete with each other. If everything is locked away, nobody can work. A hospital prefers a slightly less protected monitor to one that asks for a password in an emergency. The order of importance is decided by the *business*, not by the technician.

Ransomware violates all three: it encrypts (A), changes (I), and today usually copies the data beforehand (C).
### Threat, vulnerability, risk
- **Vulnerability**: the door does not lock. (Unpatched VPN gateway.)
- **Threat**: burglars exist. (Groups that scan for this gap.)
- **Risk**: how probable, and how bad would it be?

A gap without a threat is a small risk: a 15-year-old device in a network with no connection. A threat without a gap does not get through.

| | small damage | large damage |
|---|---|---|
| **probable** | reduce soon | **immediately** |
| **improbable** | accept | plan, insure, practise |
### Four ways of dealing with a risk
1. **Reduce**: patch, filter, backup.
2. **Avoid**: switch off the service.
3. **Transfer**: insurance, service provider. (Responsibility remains.)
4. **Accept**: deliberately, in writing, with a date for review.

“We have always done it this way” is not one of the four.
@example The most expensive firewall, in the wrong place
A dental practice spends €8,000 on a next-generation firewall. The backup hangs on the server as a permanently connected USB disk. Six months later, an employee opens an attachment; the server and disk are encrypted. A look at risk = probability × impact would have said: ransomware is probable, losing all patient data is existential, and an offline copy costs €150. The order was wrong, not the budget.
@check
? A forged DNS answer sends customers to another server. Which goal is violated first?
+ Integrity
- Availability :: The answer arrives, only it is wrong.
- Confidentiality :: This may follow as a second step.
- None :: Something was changed unnoticed.
= The information was altered.
? An unpatched device with no network connection, in a locked room. How do you rate the risk?
+ Low: the threat hardly reaches it
- High: every unpatched device comes first :: Risk also needs someone who can get at it.
- Zero: without a network there is no vulnerability :: The vulnerability is there, only hard to reach.
- The same as a gateway on the Internet :: Anyone can reach that one.
= Risk needs both.
? A company decides in writing not to replace an old system for one more year and to review it then. What is that?
+ Accepting a risk
- Avoiding a risk :: Then the system would be switched off.
- Transferring a risk :: Then an insurer or service provider would carry it.
- Negligence in every case :: Not if it is deliberate and has a date.
= Legitimate if it is deliberate and documented.

== defence-zero-trust | Defence in depth and zero trust | 11
@goals
- Explain layers of protection with an example
- Compare perimeter thinking with zero trust
- Apply least privilege to networks
@terms
- Defence in depth: several independent layers
- Perimeter: border between inside and outside
- Least privilege: only the rights that are needed
- Assume breach: planning as if someone were already inside
@theory
### No single wall
Imagine a phishing mail:

| Layer | Stops it if … |
|---|---|
| Mail filter | it recognises the mail |
| User | they become suspicious |
| End device protection | it recognises the program |
| **DNS filter** | the control server is known |
| **Firewall, outgoing** | the connection is not permitted |
| **Segmentation** | the server is not reachable from the PC |
| Rights | the user is not an administrator |
| Monitoring | someone notices it in time |
| Offline backup | everything else has failed |

Each layer has holes. What matters is that the holes do not lie *behind one another*. Two firewalls of the same type with the same rules are not two layers.
### From castle to passport control
**Perimeter**: thick wall outside, trust inside. Weakness: whoever has got in once can go anywhere. And where is “inside” when half of the staff work at home and applications run in the cloud?

**Zero trust**: each access is checked: *who*, with *which device*, to *what*. The network location counts for nothing.

| | Perimeter | Zero trust |
|---|---|---|
| Trust through | location | identity + device state |
| Internal movement | mostly free | per application |
| Introduction | exists | takes years, step by step |

It is not a contradiction: segmentation remains useful, and old machines will never be able to log in with MFA.
### Least privilege in the network
- PCs do not need to talk to other PCs. (Worms do.)
- Servers seldom need to go to the Internet, and if so, to a few destinations.
- Printers must not initiate anything.
- The management of switches is only reachable from the administrators’ network.

Ask of every permission: *Who would notice if it did not exist?*
@example Nine doors, all with the same key
An energy supplier has seven security zones, each with a firewall. Impressive. The administrators use one account for all firewalls, servers and backups. An attacker who steals it from a notebook has crossed all zones within 20 minutes. Independent layers need independent keys. Since then: separate accounts per area, MFA, and the backup in a domain of its own.
@check
? What characterises good defence in depth?
+ Layers that fail independently
- As many firewalls of the same type as possible :: One gap opens all of them.
- One layer that is stronger than all the others :: It must not fail even once.
- A configuration that nobody outside knows :: Secrecy is no layer, it only delays.
= The same fault must not open all of them.
? What does zero trust judge an access by?
+ Identity, device state and target
- The source address within the company network :: The location counts for nothing.
- The number of firewalls on the way to the target :: They say nothing about who is asking.
- The time of day alone :: It can be one sign among others.
= Location is not proof.
? Which traffic can be blocked in most office networks without disadvantage?
+ PC to PC
- PC to DNS server :: Without names, nothing works any more.
- PC to the printer server :: Then nobody can print.
- PC to the gateway :: This is the way to all other networks.
= Worms use it, people hardly ever.

== challenge | Challenge: ten findings, one small budget | 11
@text
A craft business with 25 people receives an audit with ten findings. Budget: €3,000 and three working days this month.

| # | Finding | Effort |
|---|---|---|
| 1 | RDP of the server open to the Internet, no MFA | 2 h, VPN is available |
| 2 | Backup disk permanently connected to the server | €200, 1 h |
| 3 | Guest Wi-Fi in the same network as the office | 4 h |
| 4 | Switches with firmware from 2021, internal only | 1 day |
| 5 | Managing director is a domain administrator | 10 min |
| 6 | No camera in the server room | €600 |
| 7 | VPN gateway: critical gap, exploited worldwide, patch available | 1 h |
| 8 | Website without HTTP security headers | 2 h |
| 9 | Old PC controls a saw, no network connection | €15,000 |
| 10 | No intrusion detection | €9,000 a year |
@quiz
? Which two findings do you tackle today?
+ 1 and 7
- 6 and 8 :: Useful, but neither is attacked every day.
- 9 and 10 :: Together they cost five times the budget.
- 4 and 6 :: The switches can only be reached from inside.
= Reachable from the Internet and actively exploited.
? What comes next, before the end of the week? Choose all that apply.
+ 2
+ 5
+ 3
- 10
= Cheap and highly effective against ransomware and its spread.
? How do you treat finding 9?
+ Accept it in writing, and keep the PC isolated
- Replace the PC and the saw immediately for €15,000 :: Five times the budget for a small risk.
- Connect it to the network so that it gets updates :: There are none for it, and the threat would only arise then.
- Say nothing, as it has always worked so far :: An accepted risk is written down.
= Without a network connection the threat is small.
? How do you explain to the managing director why finding 10 has to wait?
+ An alarm system is of little use while the doors are open
- Intrusion detection is too complicated for a company of 25 people to ever be worthwhile :: With a service provider it can be, just later.
- Intrusion detection does not work with encrypted traffic :: It sees less, but not nothing.
- The budget is meant for hardware only :: Nothing of the kind was said.
= Order by risk, not by price or fashion.
? What is still missing on the list for findings 1 and 7?
+ A check whether someone has already got in
- A faster line for the VPN gateway :: Speed is not the finding.
- A second firewall of the same type in front of the first :: It would have the same holes.
- Nothing, after the patch everything is fine :: A patch does not remove anyone who is already inside.
= An exploited gap that has been open for weeks requires a look at the logs.

%% reconnaissance | Reconnaissance | What a stranger can find out about your network.
== open-sources | What is public anyway | 12
@goals
- List what can be learned without touching a system
- Take stock of your own traces from outside
- Explain the legal limit of every examination
@terms
- Reconnaissance: gathering information before an attack
- Passive: only public sources, the target notices nothing
- Attack surface: everything that can be reached from outside
- Certificate Transparency: public log of all certificates issued
@theory
### Look at your own house from the street
Before someone tries a door, they look at the house. For a network, this requires no intrusion at all:

| Public source | Reveals |
|---|---|
| DNS | mail provider, cloud services (TXT entries), forgotten names |
| Certificate Transparency | every host name that ever got a certificate: `vpn-old`, `test-erp` |
| RIPE and other registries | address ranges, provider, AS number |
| Job advertisements | “experience with FortiGate and VMware” |
| Search engines for devices (Shodan, Censys) | open ports and versions, already scanned by others |
| Data leaks | e-mail addresses with old passwords |

The target notices none of this. So you cannot detect it either. You can only make sure that there is little to find.
### The inventory from outside
Do the same for your **own** company, twice a year:

1. Search the certificate log for your domain, and write down every name.
2. Resolve each name. Does it still point to one of your addresses?
3. Who is responsible for it? If nobody knows, this is the first finding.
4. What answers there, and does it have to be public?

Most surprises are not clever attacks, but **forgotten** systems: the test server of 2019, the camera of the building contractor, a cloud storage belonging to a former colleague.

Hiding version numbers is pleasant but no protection. A patch is protection.
### The limit: permission
Reading public sources is allowed. **Testing** somebody else’s system is not: in most countries, even an unsuccessful attempt can be a criminal offence, no matter how good the intention is.

For every examination in this course the rule is:

- only your **own** devices and containers, or
- **written** permission with addresses, period, methods and a contact who can be reached.

Cloud and hosting providers have rules of their own. At work, “I am the administrator” does not replace the permission of the company.
@example The name that gave it away
A logistics company has a well-maintained firewall. In the certificate log, a student doing a work placement finds `backup-nas.firm.example`, issued four months ago. The name points to an address in the office of a branch, where a colleague had set up port forwarding for working at home. On the device: firmware from 2020 and the complete backup of the accounts. Ten minutes of searching, no packet to the company’s network. Two hours later the forwarding is gone.
@check
? Why does your monitoring not notice passive reconnaissance?
+ No packet reaches your network
- The packets are encrypted :: There are none.
- It happens too slowly for the logs :: This applies to slow scans, which are active.
- The firewall permits DNS :: The query goes to public servers, not to you.
= The sources lie with others.
? In the certificate log you find `test-erp.firm.example`. Nobody knows it. What is the next step?
+ Find out where it points and who runs it
- Delete the entry from the log :: The log cannot be changed, that is its purpose.
- Ignore it, as a test system is unimportant :: Test systems often contain copies of genuine data.
- Order a new certificate for it :: This would extend the life of a system nobody knows.
= Unknown systems are the most frequent finding.
? A friend asks you to “just quickly test” the website of their employer. What is missing?
+ Written permission of the company
- A better scanner than the free one :: The tool does not decide whether it is allowed.
- A VPN, so that nobody sees your address :: Hiding makes it worse, not legal.
- Nothing, as the website is public :: Public to read, not to test.
= Your friend cannot give it, the operator can.
?sort Passive or active?
+ Passive: certificate log; address registry; job advertisement
+ Active: port scan; test of a login page
= Active means: packets reach the target, and you need permission.

== port-scanning | Port scans, and how to see them | 14
@goals
- Interpret open, closed and filtered
- Explain why a scan shows something different from each place
- Set an alarm that also catches slow scans
@terms
- Port scan: testing which ports answer
- Filtered: no answer at all, a filter swallows the packet
- Banner: text with which a service introduces itself, often with its version
- Threshold: number from which an alarm is raised
@theory
### Three answers
A scanner sends a SYN to each port and waits:

| Answer to SYN | Meaning |
|---|---|
| SYN, ACK | **open** |
| RST | closed, host is alive |
| nothing | filtered |

“Closed” is honest: nobody is at home behind this door. “Filtered” says: someone does not want you to know. Both are fine. Only *open* requires a reason.

With UDP it is more difficult: an open port often gives no answer either. So scanners write `open|filtered`.
### The same server, three pictures
::portscan from=internet | Start the scan from all three places. Which service is only visible on the server itself?

- From the **Internet** you see what the firewall permits: what strangers can reach.
- From the **LAN** you see what malware on an office PC can reach. This is usually far more.
- On the **server itself** you see what is running at all. MySQL listens only on 127.0.0.1 here: correct, as only the local application needs it.

So always state the position with every scan result. “Port 445 is filtered” without a place is worthless.
### Seeing a scan
The pattern in the log: **one** source, **many** ports or **many** destinations. A rule for this has two numbers: how many, within what period.

| Scan of 1,000 ports | Within 10 s | Rule “20 ports in 10 s” |
|---|---|---|
| one port every 0.1 s | 101 | alarm |
| one port every second | 11 | nothing |
| one port every minute | 1 | nothing |

The slow one takes 17 hours and remains invisible. A *second* rule over 24 hours finds it. This only works if the logs are stored in one place.

Where you look is even more important:

- On the **Internet side**, scans are background noise: hundreds a day for every public address. An alarm there only makes you tired.
- From **inside**, a scan is an alarm. PCs do not scan. Exceptions, such as your own inventory scanner, are entered by address.
@example 17 hours, three ports
A hospital has a rule “50 ports in one minute”. It is quiet. During an exercise, the testers deliberately scan at one port a minute, from a PC in the cafeteria. Nobody notices. In the evaluation, the same data are viewed over 24 hours: the PC is in first place, with 1,000 ports on one server; second place is a printer with 6. The new rule has a period of 24 hours and a limit of 40. In the following year it raises two alarms: one wrongly configured inventory, and one infected notebook.
@check
? From the Internet a port is “filtered”, from the LAN “open”. What does this mean?
+ The service is running, a filter protects it from outside
- The scan from the Internet was faulty :: Both results are correct at their place.
- The service is switched off at night :: Then it would be closed in the LAN.
- The server answers strangers with RST :: Then it would be “closed”.
= A scan result is only valid for the place from which it was made.
? A log shows: 10.0.4.17 → 10.0.0.1 to 10.0.0.254, port 445, within 9 s. What is this?
+ A scan, probably by malware
- Normal access to shared files :: A PC uses a few servers, not 254 addresses in a row.
- A DNS server that is answering queries :: DNS uses port 53.
- A DHCP server looking for free addresses :: It checks with ping or ARP, not with port 445.
= One source, many destinations, same port.
?input One probe every 2 seconds. How many ports are tested within a period of 60 seconds, counting the first one at second 0?
+ 31
= 60 / 2 + 1.
? Why do you not raise an alarm for every scan from the Internet?
+ There are hundreds a day, and nobody would look any more
- They cannot be seen in the firewall log :: They can, very clearly.
- They are always carried out by authorities :: They come from everywhere.
- They stop after the first refusal :: Most go through all addresses.
= Alarms must be rare enough to be taken seriously.
@practice Scan and alarm | portscan from=internet delay=1 window=10
The rule is “alarm from 20 ports”. Start with the given values.
?input Start the scan in the office LAN. How many ports are open?
+ 4
= 22, 80, 443 and 445: two more than strangers can see.
? Port 3306 is “closed” in the LAN, but “open” on the server itself. Why?
+ MySQL only listens on 127.0.0.1
- The firewall in front of the server blocks it :: Then it would be filtered, and the LAN does not pass through it.
- MySQL uses UDP in the LAN :: It uses TCP.
= The best protection for a service that only the server itself needs.
? One port per second, observed period 10 s: no alarm. Set the period to 60 s. What happens?
+ 61 ports are counted, the alarm is raised
- 11 ports are counted, as before :: The period has grown by a factor of six.
- All 1,000 ports are counted :: For this, the period would have to be 999 s.
= A longer period catches slower scans.

== challenge | Challenge: the view from outside | 11
@text
You examine your own company with written permission, from outside and from an office PC. Public address range: 203.0.113.0/28.

| Host | From the Internet | From an office PC |
|---|---|---|
| `www` .3 | 80, 443 open | 22, 80, 443 open |
| `mail` .4 | 25, 443 open, 110 open | 25, 110, 143, 443 open |
| `vpn` .5 | 443 open | 443, 8443 open (management) |
| .9, unknown | 3389 open | 3389 open |
| `files` 10.0.0.20 | – | 445, 3389 open |
@quiz
? Which finding do you deal with first?
+ 3389 on the unknown host .9
- 443 on the VPN gateway :: This is its purpose.
- 25 on the mail server :: Other mail servers deliver there.
- 445 on the file server :: Worth a look, but it cannot be reached from outside.
= Remote access, open to the world, and nobody knows it.
? Port 110 (POP3) on the mail server is open from outside. What is the problem?
+ Passwords may cross the Internet in clear text
- Port 110 makes the line slower for everyone :: It hardly carries any data.
- Mails can no longer be received on port 25 :: The two are independent.
- POP3 is only permitted in the LAN by the standard :: The standard does not say this.
= Close it, or offer only the encrypted variant.
? Which finding can only be seen from the office PC?
+ The management of the VPN gateway
- The unknown host with remote access :: It is visible from both places.
- The web server with HTTPS :: It is meant for everyone.
- The mail server with POP3 :: It is open from outside as well.
= 8443 belongs only in the administrators’ network.
? The provider of .9 says: “The port is closed, we have tested it.” What do you ask?
+ From where they have tested it
- Which brand of scanner they used :: The place decides, not the tool.
- Whether they have also tested port 80 :: This does not explain the contradiction.
- How long the scan took :: This only matters for the alarm.
= Every result belongs to a place.
? You want to repeat this regularly. What do you record each time? Choose all that apply.
+ The date and the place of the scan
+ What is new compared with last time
+ Who is responsible for each open port
- The colour of the cables
= The difference from last time is the real finding.

%% attack-types | Spoofing and the Man in the Middle | Protocols that believe everything.
== scans-and-spoofing | Spoofing: whoever claims it is believed | 13
@goals
- Name the protocol weakness behind each attack
- Assign a suitable countermeasure
- Tell forged senders apart from genuine ones in a table
@terms
- Spoofing: using a false sender identity
- Binding table: list kept by the switch of which address belongs to which port
- Man-in-the-middle: getting between two partners unnoticed
@theory
### The sender writes the return address
An IP packet contains a source address. Who enters it? The sender. Who checks it on the way? Usually nobody. The same applies to the MAC address, to an ARP reply, and to the name of a Wi-Fi network.

What is a forged address good for?

| Forged | Purpose | Limit |
|---|---|---|
| IP address | the answers hit someone else, see amplification | the attacker does not see the answers, so TCP hardly works |
| ARP reply | traffic passes through the attacker | only within the same subnet |
| DHCP offer | clients receive a false gateway or DNS server | only if it is faster than the genuine one |
| Wi-Fi name | devices join the wrong network | the key or certificate does not fit |
### The weakness: protocols that believe
| Attack | Believes … | Countermeasure |
|---|---|---|
| ARP spoofing | every ARP reply | Dynamic ARP inspection, encryption |
| Rogue DHCP | the first offer | DHCP snooping |
| Rogue RA (IPv6) | every router announcement | RA guard |
| DNS spoofing | the first matching answer | DNSSEC, DoT, random ports |
| IP spoofing | the source address | ingress filter, uRPF |
| MAC flooding | that there are few MAC addresses | port security |
| VLAN hopping | automatic trunks | access ports fixed, unused native VLAN |
| Evil twin | the SSID | check certificates (EAP-TLS) |
| BGP hijack | the neighbour’s announcement | RPKI |

All were invented at a time when participants knew each other. The remedy is always one of two: *the switch checks* or *the partners check cryptographically*.
### How the switch can check
With **DHCP snooping** the switch reads along when addresses are assigned, and writes a list:

```
MAC address          IP address      VLAN  Interface
02:00:5E:00:00:0A    192.168.1.10    1     fa0/5
02:00:5E:00:00:66    192.168.1.66    1     fa0/12
```

If port fa0/12 now claims “192.168.1.1 is at …:66”, this does not match the list. **Dynamic ARP inspection** discards the reply. *IP source guard* does the same with the source addresses of ordinary packets.

Devices with fixed addresses are not in the list. So printers and servers need a manual entry *before* you switch the check on, otherwise you block them yourself.
@example The café and the unencrypted till
In a café, guests and the till are in the same Wi-Fi. A guest runs an ARP-spoofing tool they found on the Internet. The till transmits its daily closing by FTP. It takes 40 seconds until the login for the accounting server is visible on the screen. Three things would each have been sufficient: a separate VLAN for the till, ARP inspection, or SFTP. None of them costs money.
@check
? Why does an attacker with a forged IP address hardly get a TCP connection?
+ The SYN, ACK goes to the forged address
- TCP encrypts the source address in the header :: The header is readable for everyone.
- The first router corrects the address :: Without a filter, routers do not look at it.
- The server asks the DNS for the sender :: It does not do this to set up a connection.
= Without this answer, the attacker does not know which number to acknowledge.
?match Assign the countermeasure.
+ ARP spoofing -> Dynamic ARP inspection
+ Rogue DHCP server -> DHCP snooping
+ Forged DNS data -> DNSSEC
+ Evil twin -> Checking the server certificate
= Check at the switch or cryptographically.
? You switch on ARP inspection, and the printer with a fixed address disappears. Why?
+ It is missing from the list of leased addresses
- It sends its ARP replies encrypted, and the switch cannot read them :: There is no encrypted ARP.
- Its MAC address is used by an attacker :: Possible in theory, but the change was the trigger.
- Printers do not support ARP :: Every IPv4 device uses it.
= It never asked by DHCP. Enter it by hand, or give it a reservation.

== man-in-the-middle | In the middle, unnoticed | 13
@goals
- Follow how a path is redirected
- State what remains visible in spite of TLS
- Recognise the attack on the victim’s PC
@terms
- Man in the middle: everything passes through a third party who can read or change it
- Downgrade: a partner is persuaded to use an older, weaker method
- HSTS: the server tells browsers to use only HTTPS in future
@theory
### Two lies, one path
The attacker tells the PC: “I am the router.” And the router: “I am the PC.” Both update their tables and are satisfied. Nothing fails, everything is perhaps a little slower.

::seq id=mitm | Play it with HTTP, then with HTTPS, and finally with ARP inspection.
### What TLS leaves over
**TLS** makes this largely worthless. The attacker would need a certificate for the server’s name, signed by an authority that the browser trusts.

| Visible in spite of TLS | Hidden |
|---|---|
| IP addresses, time, amount of data | pages, forms, passwords |
| usually the name of the server | the exact address of the page |

So there remain three weak spots:

1. **The user clicks the warning away.** Then the attacker’s certificate is accepted.
2. **The first call goes to http://** and the redirection to HTTPS is suppressed. **HSTS** prevents this from the second visit on.
3. **Programs that do not check**, such as old apps, scripts with `curl -k`, or devices with self-signed certificates.
### How the victim notices
```
C:\> arp -a
  192.168.1.1       02-00-5e-00-00-66     dynamic
  192.168.1.20      02-00-5e-00-00-14     dynamic
  192.168.1.66      02-00-5e-00-00-66     dynamic
```

Two IP addresses with the *same* MAC address: the router and a neighbour. This is the sign. In the switch the entry of a MAC address stays at its port, so you can see immediately where the attacker is plugged in.

Careful with quick conclusions: with VRRP several gateways share a virtual MAC address, and one server can have several addresses. Compare with your documentation.
@example The warning that everyone clicked away
For two years, the intranet of an authority has had an expired certificate. All 300 employees have learned to click on “Continue anyway”. When an attacker sits in the middle in the meeting room, the browser warns again, with almost the same page. Within one morning, 41 people enter their password. The expired certificate would have cost ten minutes. It had trained everyone for two years.
@check
? In `arp -a`, the router and 192.168.1.66 have the same MAC address. What do you do first?
+ Find the port of this MAC address in the switch
- Delete the ARP cache and carry on working :: The forgery returns after a few seconds.
- Restart the router, as its address is broken :: The router is a victim as well.
- Change the password over this connection at once :: The attacker would read along if it is not encrypted.
= There sits the device. Then clarify whether it is an attack.
? What does an attacker in the middle of an intact TLS connection see?
+ Partners and amounts, not the content
- Everything, as the packets pass through their device :: Passing through is not the same as being able to read.
- Only the password, as it is sent first :: It is encrypted like everything else.
- Nothing at all, not even the addresses :: Without readable addresses no router could forward.
= Metadata remains visible.
? What does HSTS protect against?
+ Against a silent fall back to HTTP
- Against forged ARP replies in the LAN :: It acts in the browser, not in the switch.
- Against a stolen private key of the server :: Then the certificate has to be revoked.
- Against passwords that are too short :: This is a different matter.
= The browser remembers: this name only with HTTPS.
? Two IP addresses share one MAC address. Which harmless explanation exists?
+ One device has several addresses
- Two PCs of the same model have the same MAC address :: Each network card gets its own.
- The switch assigns one MAC address per VLAN :: Switches do not assign any.
- DHCP has leased the same address twice :: Then one IP address would have two MAC addresses.
= For example a server with two addresses. Compare before you raise the alarm.
@practice Three times the same attack | seq id=mitm
Play the sequence with the settings named in each question.
? HTTP, inspection off. In which step does the password become readable?
+ In step 3
- In step 1 :: There the PC only receives a forged ARP reply.
- In step 2 :: There the router is deceived.
- In step 5 :: This is the answer of the server.
= Two lies, then the traffic arrives by itself.
? HTTPS, inspection off. What has changed for the attacker?
+ The traffic still passes through, but is unreadable
- The PC rejects the forged ARP replies :: ARP knows nothing about HTTPS.
- The path no longer leads through the attacker :: Watch the arrows.
- The server notices the attack and blocks it :: It sees nothing unusual.
= TLS does not prevent the detour, it makes it worthless.
? Which setting prevents the detour itself?
+ ARP inspection in the switch
- HTTPS on the server :: The detour remains.
- Neither of the two :: Play it with inspection switched on.
= Both together are the right answer in practice.

== challenge | Challenge: read an attack from a capture | 14
@text
The capture comes from a mirror port in the LAN. Gateway: 192.168.1.1, MAC address 02:00:5E:00:00:01. File server: 192.168.1.20. Filters that help: `arp`, `tcp.flags.syn == 1`, `ip.src == 192.168.1.66`, `http`.
@tool capture id=attack
@quiz
? What happens in packet 1?
+ A device claims to be the gateway
- The gateway answers a normal ARP query :: Its MAC address ends in 01, not in 66.
- A DHCP server offers an address :: The protocol column says ARP.
- The file server announces its new address :: 192.168.1.1 is the gateway.
= …:66 instead of …:01.
?input Which IP address does the scanner have?
+ 192.168.1.66
= Source of all the SYN packets.
? Which ports are open on 192.168.1.20? Choose all that apply.
+ 22
+ 80
+ 445
- 443
- 23
= They answer with SYN, ACK.
? What is special about port 3389?
+ There is no answer to the SYN
- It is open and answers with SYN, ACK :: Look for a packet back, there is none.
- It is closed and answers with RST :: 21, 23 and 443 do this.
- It was not tested by the scanner :: Packet 17 is the test.
= Silence means filtered.
? What does packet 18 reveal, and what is the consequence?
+ A password in clear text: change it, switch to HTTPS
- Only that somebody logs in, as the content of a POST is always encrypted :: HTTP encrypts nothing.
- A fault of the web server: it has to be restarted :: It answers correctly with 302.
- The scanner has guessed the password :: The sender is 192.168.1.10, a normal PC.
= Everyone on the path can read it. Combined with packet 1: the path leads through the attacker.
? Which two measures would have stopped steps 1 and 3?
+ Dynamic ARP inspection and TLS
- A longer DHCP lease and Spanning Tree :: Neither of them checks identities.
- A faster switch and QoS for the file server :: The attack does not depend on speed.
- NAT and a proxy at the Internet connection :: The attack takes place within the LAN.
= Detecting the forgery and making reading along pointless.

%% denial-of-service | Denial of Service | When too much arrives.
== attack-types/denial-of-service | Three kinds of overload | 12
@goals
- Distinguish volumetric, protocol and application attacks
- Explain amplification
- Assign defences to the right place
@terms
- DDoS: Distributed Denial of Service, from many sources
- Amplification: small question, large answer to a forged address
- SYN flood: many half-open TCP connections
- Scrubbing: cleaning traffic at a specialised provider
@theory
### Three kinds of overload
| Kind | Exhausts | Measured in | Example |
|---|---|---|---|
| **Volumetric** | the line | Gbit/s | DNS or NTP amplification, UDP flood |
| **Protocol** | state tables | packets/s | SYN flood |
| **Application** | CPU, database | requests/s | thousands of expensive searches |

### Amplification
An attacker sends an open DNS resolver a query of 60 bytes with the **forged source address** of the victim. The resolver sends 3,000 bytes *to the victim*: × 50. With 1 Gbit/s of their own, 50 Gbit/s arrive.

| Service | Factor |
|---|---|
| DNS | up to 50 |
| NTP (monlist) | up to 550 |
| memcached | up to 50,000 |

It only works because some networks let forged senders out. **BCP 38**: every network should only let out packets with *its own* source addresses. If everyone did, this class of attack would be finished. Make sure of it in your network, and do not run open resolvers.
### SYN flood
Each SYN occupies a place in the server’s table for half-open connections. Solution: **SYN cookies**. The server stores nothing, but hides the state in its sequence number; only whoever answers gets a place.
### Where does which defence help?
Your line has 1 Gbit/s. An attack brings 20 Gbit/s. **No device in your building can help**: the line is already full in front of it.

| Kind | Defence |
|---|---|
| Volumetric | at the provider or in the CDN / scrubbing centre |
| Protocol | firewall, load balancer with SYN cookies |
| Application | WAF, rate limits, caching, captchas |

Prepare *beforehand*: contract, telephone number, who switches over? Is the origin address of the server secret, or does everyone know it despite the CDN?
@example The birthday sale
At 20:00, a shop collapses. 40,000 requests per second. DDoS? The source addresses are from the whole country, each requests a few pages, all come from one link: the newsletter with a 70 % discount. The cause is their own success. Similar symptom, different measure: caching and a waiting room, not blocking. Blocking would have thrown out the customers.
@check
? An attack brings 40 Gbit/s to a 1 Gbit/s line. Where must it be stopped?
+ At the provider, in front of the line
- At your own firewall, before the switch :: The line is already full there.
- On the web server, with a rate limit :: Hardly any customer packets arrive there.
- At the switch, with port security :: This limits MAC addresses, not floods from outside.
= The line is full before your device sees anything.
? What makes amplification attacks possible? Choose all that apply.
+ Networks that let forged source addresses out
+ Openly reachable services with large answers
- Encrypted DNS
- Short passwords
= Filtering outgoing traffic (BCP 38) and closing open resolvers.
? What do SYN cookies prevent?
+ That half-open connections fill the memory
- That the line to the provider fills up :: They save memory, not bandwidth.
- That browser cookies are stolen from users :: They only share the name.
- That somebody scans the ports :: An open port still answers.
= No state until the third packet.

== during-an-attack | Before, during and after an attack | 13
@goals
- Calculate whether your own measures can help at all
- Distinguish a full line from a full table
- Prepare the decisions for the emergency
@terms
- Blackholing: the provider discards all traffic to one address
- Anycast: many locations share one address, the load is distributed
- Rate limit: upper limit of requests per sender
@theory
### First question: what is full?
“The website does not respond.” Before you do anything, look at three counters:

| Observation | Exhausted | Your own device can help |
|---|---|---|
| Incoming line at 100 % | the **line** | no |
| Line at 10 %, hundreds of thousands of half-open connections | the **table** | yes: SYN cookies |
| Line at 10 %, CPU or database at 100 % | the **application** | yes: cache, rate limit |
### The calculation for the line
::flood kind=volume own=1000 factor=50 line=1000 | Try your own firewall first, then a filter at the provider.

50,000 Mbit/s want to enter a line of 1,000 Mbit/s. The provider’s router has to discard 98 % of all packets *in front of* your line, blindly, including those of your customers. What your firewall does with the rest no longer matters.

A larger line alone is not a solution either: with 10 Gbit/s, still only 20 % get through, and an attacker can add more cheaper than you can.
### Who does what
1. **Filter at the provider**: discards what is obviously wrong, such as UDP from port 53 or 123 to a pure web server.
2. **Scrubbing or CDN**: the traffic passes through a specialist with many locations (anycast) that has more bandwidth than the attack.
3. **Blackholing**: the attacked address is given up so that the other 200 survive. The attacker has then reached the goal for this one address, so it is the last resort.
4. **Your own side**: SYN cookies, rate limits, cache, switching off expensive functions such as the search.

With a CDN, the genuine address of your server must remain secret, and its firewall may only admit the CDN. Otherwise the attacker simply goes round it.
### The page in the drawer
In an emergency nobody reads contracts. One page is enough, printed, since the network may be down:

- telephone number of the provider and the customer number
- who may decide on redirection or blackholing
- normal values: bandwidth, requests and connections on an ordinary day
- a prepared sentence for customers

And look beyond the noise: attacks are sometimes meant to **distract**. Someone should keep an eye on logins and data leaving the network.
@example The sheet that saved an hour
Two shops are attacked in the same week with about 30 Gbit/s. Shop A searches for the contract, reaches the sales department of the provider and finds out after 70 minutes that redirection has to be ordered in writing. Shop B has a sheet on the wall: number, customer number, password for the telephone, “redirect `shop` only, not `mail`”. After nine minutes, the traffic passes through the scrubbing centre. The technology was the same in both cases.
@check
? The line is at 8 %, but the server holds 400,000 half-open connections. What helps?
+ SYN cookies
- A line with ten times the bandwidth :: The line is almost empty.
- Blackholing at the provider :: This would complete the failure.
- A shorter TTL in the DNS :: The address is not the problem.
= The table is full, not the line.
?input A line of 2,000 Mbit/s is to receive 8,000 Mbit/s. What percentage of the packets gets through?
+ 25
= 2,000 / 8,000.
? What is the price of blackholing?
+ The attacked address is offline
- All addresses of the company are offline :: Only the one given up. The others are saved by it.
- The attack continues to fill the line :: It is discarded before.
- Your firewall has to inspect more packets :: None of them arrive.
= It protects the neighbours, not the victim.
? You use a CDN, but the attack still hits your line. What is the probable cause?
+ The attacker knows the server’s own address
- The CDN does not support HTTPS :: It does, and this would not explain it.
- The cache holds the pages for too long :: Then less would arrive.
- The name has more than one DNS record :: This is normal with a CDN.
= Change the address, and admit only the CDN.
@practice Where does the filter help? | flood kind=volume own=1000 factor=50 line=1000
Start with the given values. Customers send 200 Mbit/s.
?input What percentage of the customer packets gets through without a filter?
+ 2
= 1,000 of 50,200.
? Choose “Your own firewall”. What changes for the customers?
+ Nothing, it remains at 2 %
- Everything gets through again :: Look at the last line of the table.
- Half of it gets through :: The loss occurs before your firewall.
= The server has less to do, but the customers’ packets are already lost.
? Switch to “The connection table”, 5,000 SYN per second. How do you keep new customers connected without cookies?
+ Let entries expire after 10 s
- Let entries expire after 120 s :: Then even more accumulate.
- It is impossible without cookies :: Try a shorter time.
= 5,000 × 10 = 50,000 entries fit. With SYN cookies, however, the rate no longer matters.

== challenge | Challenge: Friday, 18:40 | 11
@text
An online shop for concert tickets with a line of 2 Gbit/s. Sales for a big concert start at 19:00. At 18:40 the shop stops responding. You see:

| Counter | Normal Friday | Now |
|---|---|---|
| Incoming traffic | 180 Mbit/s | 2,000 Mbit/s (full) |
| Of this, UDP from source port 123 | 0 | 94 % |
| Average packet size | 700 bytes | 468 bytes |
| CPU of the web servers | 35 % | 4 % |
| Logins of administrators | 2 | 1, from an unusual country |
@quiz
? Which kind of attack is this?
+ Amplification through NTP servers
- A SYN flood against the web servers :: This would be TCP, and the table would be full.
- Too many genuine customers :: They use HTTPS, not UDP from port 123.
- An attack on the database of the shop :: The servers are bored at 4 %.
= Answers from port 123 that nobody asked for.
? Why is the CPU at only 4 %?
+ Hardly any customers get through the full line
- The web servers have successfully fended off the attack :: Then the shop would respond.
- The measurement is wrong :: It fits the picture perfectly.
- NTP packets are processed by the network card :: They do not explain the missing customers.
= The bottleneck lies in front of the servers.
? Whom do you call first?
+ The provider: filter UDP from port 123
- The manufacturer of the web server software :: It is not involved.
- The operators of all NTP servers :: There are thousands, and sales start in 20 minutes.
- Nobody, first the firewall is replaced by a larger one :: It sits behind the full line.
= A web shop needs no NTP answers from strangers, so the filter does no harm.
? What do you think of the login from an unusual country?
+ Check it now, the noise may be a distraction
- Ignore it until the shop is running again :: This is exactly what an attacker would hope for.
- It is the sender of the NTP packets :: Their addresses are those of the NTP servers.
- It is normal when there is a heavy load :: Load does not create logins.
= One person takes care of the line, another of the login.
?order What do you do in the following week, in a sensible order?
+ Write down the course of events and the times
+ Clarify with the provider how a redirection is triggered
+ Put numbers and decisions on one page
+ Practise it before the next start of sales
= Learn, agree, write down, practise.

%% segmentation | Segmentation | Limiting the damage.
== zones | Zones and trust levels | 12
@goals
- Derive zones from data and users
- Create a zone matrix
- Explain the role of the DMZ
@terms
- Zone: area with the same protection requirement
- DMZ: zone for systems that are reachable from outside
- Zone matrix: table of who may go where
- Lateral movement: spreading from system to system
@theory
### A ship with bulkheads
A flat network is a ship without bulkheads: one leak and it sinks. **Segmentation** does not prevent the leak; it limits how far the water gets.

Do not ask “which departments do we have?” but:

- What **data** is there, and how sensitive?
- Who needs it?
- How **trustworthy** are the devices? (Managed? Up to date? Accessible to strangers?)
- What happens if this zone is lost?

Typical zones: users, servers, **backup**, administration, DMZ, printers and building services, voice, guests.
### The matrix
| from ↓ to → | Internet | DMZ | Servers | Users | Backup |
|---|---|---|---|---|---|
| **Internet** | – | 443 | ✗ | ✗ | ✗ |
| **DMZ** | updates | – | 1 port to the DB | ✗ | ✗ |
| **Servers** | selected | ✗ | – | ✗ | ✗ |
| **Users** | web | 443 | 443, 445 | ✗ | ✗ |
| **Backup** | ✗ | fetches | **fetches** | ✗ | – |

Two things stand out:

1. The **DMZ may hardly go inwards**. If the web server is taken over, the attacker is in the DMZ and not in the office.
2. The backup **fetches** the data (pull). No other zone may initiate a connection *to* it. If the servers *send* data there, whoever has the server also has the backup.
### VLANs are not yet security
A VLAN only separates if a **firewall** or access list controls traffic *between* them. A layer 3 switch with ten VLANs and no rules is one big network with more administration.
@example 14 minutes versus one room
Two companies, the same malware in the same week. Company A, flat network: 14 minutes until the domain controller, 400 PCs, production and the backup were encrypted. Four weeks at a standstill. Company B: PC-to-PC blocked, servers behind a firewall, backup fetches. Seven PCs in one room affected, the malware reached nothing else. They were reinstalled the same afternoon.
@check
? What decides about the zone of a system?
+ Protection requirement and trustworthiness
- The floor it is on
- The brand
- The age of the switch
= The same requirements, the same zone.
? Why should the backup system fetch the data itself?
+ Then no other zone needs access to it
- It is faster
- It saves storage
- Because of DNS
= Whoever has taken over a server does not reach the backup.
? Ten VLANs, routing on the switch, no rules. How is this to be judged?
+ Hardly any protection: all VLANs reach each other
- Very secure
- As secure as ten firewalls
- Not possible
= The rules are what makes it a separation.

== micro-and-ot | Microsegmentation, OT and IoT | 12
@goals
- Assess the benefit and effort of microsegmentation
- Protect devices that cannot be patched
- Name the different priorities of IT and OT
@terms
- Microsegmentation: rules per system instead of per network
- OT: Operational Technology, machines and controllers
- IoT: networked everyday devices
- Data diode: device that only lets data through in one direction
@theory
### Finer than the subnet
Within a VLAN, everyone talks to everyone, past the firewall. **Microsegmentation** controls each server individually: by the host’s own firewall with central management, by the virtual switch (cloud security groups) or tags in the network (e.g. “accounting”, “printer”), independent of the address.

Benefit: a taken-over web server does not reach the neighbouring one. Effort: you must *know* all relationships. Procedure:

1. Weeks of observation: who talks to whom?
2. Turn it into rules, first **only log** violations.
3. Enforce application by application, starting with the most valuable.

Whoever switches it on for everyone on a weekend has a memorable Monday.

A low-cost beginning: block **PC to PC** (private VLAN, client isolation or host firewall). It hits worms hard and hardly anyone notices.
### OT: other priorities
| | IT | OT |
|---|---|---|
| First | confidentiality | **availability, safety of people** |
| Service life | 3–5 years | 15–30 years |
| Patches | monthly | when the plant is at a standstill, perhaps never |
| Reboot | annoying | may destroy a batch |
| Scan | normal | can crash controllers! |

So protect *around* the device:

- own zone, access only through a jump host in an intermediate DMZ
- permit exactly the necessary partners and commands (Modbus read yes, write no)
- monitor passively (mirror port), do not scan actively
- where only reporting takes place: **data diode**
### IoT
Cameras, displays, coffee machines: default passwords, rarely updates, often a permanent connection to a cloud. Own VLAN, only the way out to the required destinations, nothing inwards, no contact between the devices. Ask *before buying*: how long will there be updates? Does it work without a cloud?
@example The thermometer in the aquarium
A casino had an aquarium with a networked thermometer. Attackers came in through it and moved 10 GB of data out, because the device was in the same network as the database. The thermometer could not have been made secure. But it did not need to reach anything other than one address of its manufacturer. One rule.
@check
? What is a sensible first step towards microsegmentation?
+ Observing connections and only logging violations
- Blocking everything on Friday evening
- A new address plan
- Switching off VLANs
= First know, then enforce.
? Why must you not simply scan an OT network with a vulnerability scanner?
+ Sensitive controllers can crash
- Scanners do not support IPv4
- OT has no gaps
- It is too slow
= Availability and safety come first there.
? How do you protect a controller for which there have been no updates for 12 years?
+ Isolate it and permit only the necessary connections
- Install a virus scanner on it
- Put it on the Internet for updates
- Not at all
= Protection around the device.

== challenge | Challenge: one infected PC and the backup | 28
@lab flat-network

%% acl-firewall-policy | ACLs and Firewall Policy | Rules that can be read a year later.
== access-lists | Standard and extended access lists | 13
@goals
- Read and order access lists
- Place them in the right position
- Explain stateless and stateful filtering
@terms
- ACL: Access Control List, ordered list of permissions and denials
- Implicit deny: invisible last line that forbids everything
- Stateless: each packet is judged on its own
- Stateful: replies to permitted connections pass automatically
@theory
### Three laws
1. **From top to bottom, the first match decides.** Nothing after it counts any more.
2. **At the end stands an invisible “deny everything”.**
3. An **empty** list that is applied behaves differently depending on the manufacturer. Test.

```
access-list 110 permit tcp 10.1.0.0 0.0.0.255 host 10.9.0.80 eq 443
access-list 110 deny   ip  10.1.0.0 0.0.0.255 10.9.0.0 0.0.0.255
access-list 110 permit ip  any any
```

If you put line 3 first, the other two are decoration.

::rules id=clean src=10.1.9.4 dst=10.1.5.3 port=443 | Test packets and move lines. Which line decides?
### Standard or extended?
| | Standard | Extended |
|---|---|---|
| Looks at | source only | source, destination, protocol, port |
| Place | close to the **destination** | close to the **source** |

A standard list near the source would forbid *everything* to it. An extended one near the source stops unwanted traffic before it crosses the whole network.
### Stateless or stateful?
A classic ACL has no memory. If you permit “inside → outside port 443”, replies from port 443 to 49152–65535 are *also* needed, otherwise nothing comes back. The makeshift `established` only checks whether the ACK flag is set, and anyone can set that.

A **stateful firewall** remembers permitted connections. Replies pass, everything else does not. Therefore only one rule per direction *in which a connection starts*.

Note: a router with a stateless ACL on *one* direction and a firewall on the other quickly produce puzzling one-way faults.
### Which direction?
*Inbound* and *outbound* are seen from the router: inbound = into the device, before routing. For inter-VLAN rules: “in” on the VLAN interface = traffic *from* this VLAN.
@example The rule that did nothing
“I have blocked Telnet, but it still works!” The list has 60 lines. Line 58: `deny tcp any any eq 23`. Line 12: `permit ip 10.0.0.0 0.255.255.255 any`. All internal hosts already match line 12. The counter of line 58 stands at 0, after six months. A look at the hit counters shows faster than any reading which rules are alive.
@check
? A list only contains “deny tcp any any eq 23”. What happens to web traffic?
+ It is blocked by the implicit deny
- It is permitted
- It is permitted if Telnet is blocked
- It depends on the port speed
= Without a permit, nothing goes through.
? Where do you place an extended list best?
+ Close to the source
- Close to the destination
- On every switch
- On the DNS server
= Unwanted traffic is stopped early.
? Why does a stateful firewall need no rule for replies?
+ It remembers permitted connections
- Replies are always permitted
- Replies use ICMP
- It trusts the ACK flag
= State table.
@practice Test packets | rules id=clean src=10.1.9.4 dst=10.1.5.3 port=443
Work with the rule set.
? Which line decides about 10.1.9.4 → 10.1.5.3, TCP 443?
+ 4
- 5
- 7
- 2
= deny ip 10.1.9.0/24 → 10.1.0.0/16.
? Change the destination to 198.51.100.7. Which line decides now?
+ 5
- 4
- 7
- None
= The destination no longer matches line 4.
? Test 10.1.0.10 → 172.16.0.80, port 22. What happens?
+ Permitted by line 3
- Denied by line 7
- Permitted by line 2
- Permitted by line 5
= Only this one administration PC may do so.

== policy-and-review | Building and reviewing a policy | 13
@goals
- Translate requirements into a minimal rule set
- Find shadowed, redundant and risky rules
- Document rules so that they can be deleted
@terms
- Shadowed rule: never reached, because an earlier one catches everything
- Redundant rule: superfluous, since another does the same
- Hit counter: how often a rule matched
- Recertification: regular confirmation that a rule is still needed
@theory
### From sentence to rule
“The accounting department needs access to the new program.” This cannot be implemented. Ask until you have five details:

**Who** (network, group) → **where** (server) → **with what** (protocol, port) → **why** (ticket, person responsible) → **until when**.

```
# T-4711, K. Berg, review 2027-05
permit tcp 10.3.20.0/24 10.9.0.44 443
```

Typical structure:

1. Protection of the firewall itself (who may manage it?)
2. Blocks with priority (known malicious addresses, quarantine)
3. Permissions, specific → general
4. **Deny any any with log**
### What accumulates over the years
| Finding | Example | Action |
|---|---|---|
| **Shadowed, opposite** | deny after a broader permit | dangerous: someone *believes* it is blocked |
| **Redundant** | /24 permitted, although the /16 already is | delete |
| **Too broad** | `permit ip any any` “temporarily” | narrow down with logs |
| **Dead** | 0 hits in 90 days | ask, disable, then delete |
| **Orphaned** | server no longer exists | delete, before someone gets the address |

::rules id=shadow src=10.2.7.9 dst=198.51.100.7 port=443 | Four of the six lines have no effect. Which one is dangerous, since someone relies on it?
### Reviewing without breaking anything
1. Export and back up.
2. Find dead and duplicate rules by **tool**, not by eye.
3. **Disable** first instead of deleting, with a date.
4. Observe the log for two weeks, including a month-end.
5. Then delete.

Beware of hit counter 0: annual accounts, emergency paths and disaster recovery sites match rarely, but then it matters.

**Recertification**: once a year, everyone responsible receives *their* rules: still needed? No answer → disable.
@example 1,140 rules, 212 needed
After a merger, a firewall has 1,140 rules. An analysis: 310 shadowed or redundant, 420 without a hit in 180 days, 190 refer to servers that no longer exist. After three months in four stages, 212 remain. The most important finding: “deny any → PROD” at position 903 had been shadowed for seven years. Everyone had been convinced that production was protected.
@check
? Which finding is more dangerous?
+ A deny rule that is shadowed by an earlier permit
- A duplicate permit
- A rule without a comment
- A deny any any at the end
= Protection that exists only on paper.
? A rule has had no hits for 90 days. What do you do?
+ Ask the person responsible, disable it, observe, then delete
- Delete immediately
- Leave it for ever
- Move it to the first place
= It could be for the annual accounts.
? Which details belong to each rule? Choose all that apply.
+ Reason or ticket
+ Person responsible
+ Review date
- The colour of the cable
= Otherwise nobody dares to delete it later.

== challenge | Challenge: a rule set that has grown for ten years | 16
@text
19 rules, plus a comment line. Reduce them to the essence **without changing the effect**. The tool compares your version with the original for *every possible packet* and shows a counterexample if something differs. Goal: eight rules or fewer.

Hint: start with the lines reported as superfluous. Then look for pairs that can be combined. The end of every list is an implicit deny.
@tool rules id=grown compare=1 src=10.3.50.8 dst=198.51.100.7 port=443
@quiz
?input What is the smallest number of rules you can reach with the same effect?
+ 7
~ number
= Web 80, web 443, mail 25, admins → DMZ 22, block .50, staff 443, DNS.
? The two rules for 10.3.0.0/17 and 10.3.128.0/17 can be combined to …
+ 10.3.0.0/16
- 10.3.0.0/15
- 10.3.0.0/18
- 10.0.0.0/8
= Two halves make a whole.
? Which rule never worked, although someone probably wanted it?
+ permit tcp 10.3.50.8 any 443
- permit udp 10.3.0.0/16 9.9.9.9 53
- permit tcp any 172.16.0.25 25
- deny ip 10.3.50.0/24 any
= The block for the whole network stands above it.
? What do you do with this rule?
+ Ask: does the host need access? Then move it up, otherwise delete it
- Simply move it up
- Leave it as it is
- Delete the block
= The tool shows the contradiction, a person decides what is right.
? “deny tcp any any 23” is superfluous. Why might someone nevertheless want to keep it?
+ To log or count Telnet attempts separately
- Because it accelerates the firewall
- Because the implicit deny does not apply to TCP
- Because port 23 is open otherwise
= The same effect, but with its own counter. Then a comment belongs with it.

%% vpn | VPN Technologies | Private paths across public networks.
== ipsec | IPsec building blocks | 13
@goals
- Explain IKE, ESP and tunnel mode
- Assign the two phases to their parameters
- Find mismatches in a log
@terms
- IKE: Internet Key Exchange, negotiates the keys, UDP 500/4500
- ESP: Encapsulating Security Payload, encrypts the data, IP protocol 50
- SA: Security Association, agreed parameters of one direction
- Traffic selector: which networks go into the tunnel
- PFS: Perfect Forward Secrecy, new key material for each SA
@theory
### Two tasks, two protocols
::seq id=vpn | Follow the set-up. Then try different pre-shared keys.

**IKEv2** negotiates: who are you? Which algorithms? Which networks? Which keys? **ESP** then transports the data.

| | IKE SA (phase 1) | Child SA (phase 2) |
|---|---|---|
| Protects | the negotiation itself | the user data |
| Parameters | encryption, hash, DH group, authentication, lifetime | encryption, PFS group, **traffic selectors**, lifetime |
| Typical | AES-256-GCM, SHA-384, group 20, 8–24 h | AES-256-GCM, group 20, 1 h |
| Error message | `NO_PROPOSAL_CHOSEN`, `AUTHENTICATION_FAILED` | `NO_PROPOSAL_CHOSEN`, `TS_UNACCEPTABLE` |

Both sides must **match** in algorithms and selectors. Selectors mirror each other: A says 10.1.0.0/24 → 10.2.0.0/24, B says 10.2.0.0/24 → 10.1.0.0/24.
### Tunnel mode
```
new IP header | UDP 4500 (behind NAT) | ESP | [original IP | TCP | data] encrypted | checksum
203.0.113.1 → 198.51.100.1                    10.1.0.10 → 10.2.0.20 (invisible)
```

Overhead 50 to 80 bytes. So MTU inside about **1,400**, or limit the MSS to 1,360. Otherwise the typical fault: ping works, large pages hang.
### Policy-based or route-based?
- **Policy-based**: selectors decide what goes in. Each network pair is a rule.
- **Route-based**: the tunnel is an *interface* with a route or OSPF/BGP. Easier to extend, today’s standard.
### No longer use
DES, 3DES, MD5, SHA-1, DH groups 1, 2, 5; IKEv1 in *aggressive mode* (a pre-shared key can be guessed offline). Pre-shared keys at least 20 random characters, better certificates.
@example The tunnel that dies every hour
A tunnel between two manufacturers works perfectly for an hour, then nothing for minutes, then again. Phase 2 lifetimes: 3,600 s here, 28,800 there. After one hour, one side creates new keys, the other rejects them because PFS is enabled on only one side. The *first* set-up works, because in IKEv2 the first child SA is created without a separate PFS exchange. Align both sides, and it holds.
@check
? Which protocol encrypts the user data?
+ ESP
- IKE
- AH
- GRE
= IKE only negotiates.
? The log says TS_UNACCEPTABLE. What do you compare?
+ The networks (traffic selectors) of both sides
- The pre-shared key
- The time zone
- The MAC addresses
= They must mirror each other.
? The tunnel is up, ping works, large downloads hang. What do you check?
+ MTU and MSS
- The pre-shared key
- The DH group
- The DNS suffix
= ESP overhead.

== vpn-design | TLS VPN, WireGuard, sites and remote access | 13
@goals
- Compare the three technologies
- Design site-to-site and remote access
- Judge split tunnelling
@terms
- WireGuard: lean VPN protocol with fixed cryptography, UDP
- TLS VPN: tunnel through port 443 (OpenVPN, SSTP and others)
- Site-to-site: networks are connected; remote access: individual devices
- Split tunnelling: only company traffic goes into the tunnel
@theory
### Three technologies
| | IPsec/IKEv2 | TLS VPN | WireGuard |
|---|---|---|---|
| Transport | UDP 500/4500, ESP | TCP/UDP 443 or 1194 | UDP, freely selectable |
| Negotiation | extensive | extensive | **none**: fixed algorithms |
| Identity | certificate, PSK, EAP | certificate, password, MFA | public keys |
| Speed | very high (hardware) | medium | very high |
| Passes through hotel firewalls | sometimes | **mostly** (443) | sometimes |
| Changes network without interruption | with MOBIKE | rarely | yes |
| Strength | between manufacturers | gets through everywhere | simple, fast |

WireGuard shows how little is necessary:

```
[Interface]
PrivateKey = …            Address = 10.99.0.2/32
[Peer]
PublicKey = …             Endpoint = vpn.firm.test:51820
AllowedIPs = 10.1.0.0/16  PersistentKeepalive = 25
```

*AllowedIPs* is a routing table and filter in one: what goes in, and what may come out. MFA and user administration are not included; other products add them.

Avoid TCP inside TCP: with packet loss, two repeat mechanisms work against each other.
### Remote access: everything or only part?
**Full tunnel**: all traffic via the company. Control and filters apply, but video conferences take a detour and burden the line.
**Split tunnel**: only 10.0.0.0/8 into the tunnel. Fast, but the device is on the Internet and in the company at the same time.

Compromise: full, but with exceptions for large trusted services (video conferences). For DNS, mind: internal names must go *through the tunnel*.
### Checklist for remote access
MFA; one account per person; rules *behind* the VPN (not “VPN = everything”); address range of its own, not 192.168.1.0/24 (collides with home networks); gateway patched within days; log with an evaluation: two logins from two countries within an hour?
### More than two sites
Full mesh: n × (n−1) / 2 tunnels: 10 sites = 45. *Hub and spoke*: 9 tunnels, but everything via headquarters. Dynamic procedures (DMVPN, SD-WAN) create direct tunnels as required.
@example Access to everything for the coffee machine
The coffee machine supplier wants to read the counter readings. The company sets up a VPN account, as for employees: access to 10.0.0.0/8. A test two years later shows that the account is still active, the password is in the supplier’s ticket system, and it reaches the payroll server. After that: a rule behind the VPN: this account → 10.7.0.31, port 443, working days 8–17, expires after 90 days unless extended.
@check
? A colleague sits in a hotel that only permits TCP 443. Which VPN has the best chances?
+ A TLS VPN on port 443
- WireGuard on UDP 51820
- IPsec with ESP
- GRE
= It looks like ordinary web traffic.
?input How many tunnels does a full mesh between 8 sites need?
+ 28
= 8 × 7 / 2.
? What is the disadvantage of split tunnelling?
+ The device is connected to the Internet, unfiltered, and the company network simultaneously
- Video conferences become slower
- It needs more bandwidth at the company
- It does not support DNS
= Convenience versus control.

== challenge | Challenge: a tunnel with four disagreements | 13
@text
Site A (203.0.113.1, network 10.1.0.0/24) and site B (198.51.100.1, network 10.2.0.0/24):

| | Site A | Site B |
|---|---|---|
| IKE encryption | AES-256-GCM | AES-256-GCM |
| IKE DH group | **20** | **14** |
| Pre-shared key | `kV8…rT2` | `kV8…rT2 ` (space at the end) |
| ESP | AES-256-GCM | AES-256-GCM |
| PFS | group 20 | group 20 |
| Local network | 10.1.0.0/24 | 10.2.0.0/24 |
| Remote network | 10.2.0.0/24 | **10.1.0.0/16** |
| NAT exemption | 10.1.0.0/24 → 10.2.0.0/24 | **missing** |

The faults appear *one after another*, as each hides the next.
@quiz
?order In which order do you meet the faults?
+ NO_PROPOSAL_CHOSEN when negotiating IKE
+ AUTHENTICATION_FAILED
+ TS_UNACCEPTABLE
+ Tunnel is up, but replies from B do not arrive
= IKE, identity, networks, traffic.
? Which fault causes NO_PROPOSAL_CHOSEN?
+ Different DH groups
- The space in the key
- The missing NAT exemption
- PFS
= No common proposal.
? Which DH group do you agree on?
+ 20
- 14, since it is the smaller one
- 2
- None
= Choose the stronger one if both support it.
? How do you correct the remote network on site B?
+ 10.1.0.0/24
- 10.2.0.0/16
- 0.0.0.0/0
- 10.1.0.0/8
= Exactly mirrored.
? The tunnel is up. Packets from A arrive in network B, replies do not reach A. What happens to them?
+ B translates the source to its public address, so they do not match the tunnel
- They are encrypted twice
- They are too large
- A rejects the key
= That is why the NAT exemption is missing there.
? After the repair, small files work, large ones hang. What is still missing?
+ Limiting the MSS to about 1,360
- A new key
- Another DH group
- A second tunnel
= The fifth, invisible difference: MTU.

%% network-access-control | Network Access Control | Who may connect?
== wired-dot1x | 802.1X in wired networks | 12
@goals
- Explain the roles and the port states
- Plan an introduction without lockouts
- Provide for emergencies
@terms
- Supplicant: software on the end device
- Authenticator: the switch
- Authentication server: RADIUS
- Monitor mode: check and log, but let everyone in
- Critical VLAN: network if no RADIUS server answers
@theory
### The socket in the waiting room
A network socket is an open door. Whoever plugs in is inside. **802.1X** keeps the port closed until the device has proved itself.

::seq id=dot1x | Follow a login, then one with rejected credentials.

Before login, the switch only accepts EAPOL frames. After success, it opens the port and possibly assigns a VLAN or an access list sent by RADIUS.
### Introduction in four phases
| Phase | Behaviour | Purpose |
|---|---|---|
| 1 Inventory | – | which devices are there? printers, cameras, telephones, door controllers … |
| 2 **Monitor** | everyone gets in, results logged | who *would* fail? |
| 3 **Low impact** | before login only DHCP, DNS, PXE | first real restriction |
| 4 **Closed** | without login nothing | goal, area by area |

Phase 2 takes weeks and is worth its weight in gold: it shows the forgotten device in the basement *before* it is excluded.
### Emergencies
- **RADIUS dead** → *critical VLAN*: known ports stay open, new ones enter a restricted network. Decide beforehand: is security or availability more important here?
- **New PC without a certificate** → needs a way to get one: an installation VLAN.
- **Certificate expired** during a long holiday → self-service network with device management.
- Several devices on one port: telephone with PC behind it (*multi-domain*).

Time savers when testing: one switch, one team, one Tuesday.
@example The bank branch and the cleaning cupboard
A tester enters a bank branch in a suit, plugs a mini computer into the socket behind the plant and leaves. For three weeks they have access to the internal network by mobile radio. 802.1X was “planned for next year”. In the second test: port stays closed, alarm “unknown MAC address on port 17” in the monitoring. Someone goes and looks behind the plant.
@check
? What does the switch accept on an 802.1X port before login?
+ Only EAPOL frames
- Everything
- Only HTTP
- DHCP and DNS in every case
= The login itself, nothing else.
? What is monitor mode good for?
+ It shows who would fail without excluding anyone
- It records passwords
- It is faster
- It replaces RADIUS
= Find the forgotten devices beforehand.
? The RADIUS servers are down. What should have been defined?
+ Which restricted network ports receive in this case
- That all ports shut down for ever
- A new SSID
- Nothing, that cannot happen
= Critical VLAN.

== posture-and-exceptions | Posture, guests and simple devices | 12
@goals
- Define device classes and their networks
- Assess MAC-based authentication
- Set up guest access
@terms
- Posture assessment: checking the state of the device
- MAB: MAC Authentication Bypass, admission by MAC address
- Profiling: recognising a device by its behaviour
- Quarantine: restricted network for repair
@theory
### Not only who, also in what state
A known laptop without updates for eight months is a risk. **Posture**: is the hard disk encrypted? Protection running? Updates not older than 30 days? If not → *quarantine* network, from which only updates and help are reachable. Important: the user must understand *why* and *what to do*. A page with one sentence and one button saves a call.

This requires software on the device or an interface to device management. It does not work on foreign devices.
### Devices that cannot log in
Printers, cameras, projectors, door controllers often have no 802.1X.

**MAB**: the switch sends the MAC address as user name and password to RADIUS. If it is on the list, it is let in. How secure is that? **Hardly**: the MAC address is on the sticker on the device and can be set on any laptop in seconds. MAB is a *sorting method*, not authentication. Therefore:

- MAB devices only into **their own narrow VLAN**: printers reach the print server, nothing else. Whoever imitates a printer then has the rights of a printer.
- **Profiling**: does it behave like a printer? A “printer” that asks for Windows updates is not one.
- Port security: this MAC only on *this* port.
- When buying new devices: demand 802.1X.
### Guests
- Own network, straight to the Internet, no internal access, clients isolated.
- Login by portal: terms of use, voucher, or a *sponsor* (an employee confirms).
- Limits on duration and bandwidth.
- The portal page needs a valid certificate; it cannot intercept HTTPS pages without a warning. Modern devices recognise portals themselves.
### Classes
| Class | Method | Network |
|---|---|---|
| Managed | EAP-TLS + posture | by role |
| Private phone of staff | portal or own certificate | Internet + a few web applications |
| Simple devices | MAB + profiling | one per kind |
| Guest | portal | Internet |
| Unknown | – | nothing or guest |
@example The printer that copied files
At night, a “printer” transfers 30 GB from the file server. It is a laptop with the printer’s MAC address, plugged in by a former temporary worker in the copier room. MAB had let it in, into the ordinary office VLAN. Two changes: printers get their own VLAN whose only partner is the print server, and the profiling reports if a printer suddenly speaks SMB as a *client*.
@check
? How secure is admission by MAC address?
+ Weak: the address can be read and imitated easily
- As secure as a certificate
- Secure if the list is long
- Secure with WPA3
= Therefore only into a narrow network.
? A laptop has not been updated for months. What does posture assessment do?
+ It gets into a quarantine network with access to updates
- It is deleted
- It gets a new MAC address
- It is let in without a message
= With an understandable explanation for the user.
? Which rights does a device in the printer VLAN need?
+ Contact with the print server, and little else
- Access to all servers
- The Internet and all PCs
- Administrator rights
= Then imitating it is hardly worthwhile.

== challenge | Challenge: access control for one floor | 11
@text
Third floor: 60 sockets. Devices: 38 managed PCs, 34 telephones (PCs are connected behind them), 5 printers (3 of them can do 802.1X), 2 cameras, 1 old time clock, meeting room with 4 sockets for guests. Results of three weeks in monitor mode:

```
802.1X successful:       36 PCs, 31 telephones, 3 printers
802.1X failed:            2 PCs (certificate expired), 3 telephones (old firmware)
no 802.1X, MAC known:     2 printers, 2 cameras
no 802.1X, MAC unknown:   1 × “time clock”, 1 × port 3/41, manufacturer unknown
```
@quiz
? What do you clarify first?
+ What is connected to port 3/41
- The colour of the sockets
- The time clock
- The bandwidth of the cameras
= Unknown and unexplained: go and look.
? What do you do with the 2 PCs and 3 telephones?
+ Renew certificates and firmware before the next phase
- Exclude them, then they will report
- MAB for all five permanently
- Switch off 802.1X on the floor
= That is what monitor mode is for.
? How are the time clock and cameras admitted?
+ MAB, each into its own narrow VLAN, bound to the port
- In the office VLAN
- In the guest VLAN
- By an open port
= Only the partners they need.
? Which port setting do the PCs behind telephones need?
+ Two separate logins: voice and data (multi-domain)
- One login for both
- A trunk without a login
- Port security with one MAC address
= Otherwise the telephone would open the port for any device.
? And the meeting room?
+ Without a valid login, assign the guest VLAN
- Closed for ever
- Office VLAN, since guests are friendly
- Server VLAN
= Employees with a certificate get their usual network, everyone else the Internet.

%% ids-ips | Intrusion Detection and Prevention | Seeing and stopping.
== signatures-anomalies | Signatures, anomalies and rates of error | 13
@goals
- Compare the two methods
- Calculate why rare events cause many false alarms
- Distinguish IDS and IPS
@terms
- IDS: detects and reports; IPS: is in the path and can block
- Signature: pattern of a known attack
- Anomaly: deviation from the usual
- False positive: alarm without an attack; false negative: attack without an alarm
@theory
### Two ways of recognising something
| | Signature | Anomaly |
|---|---|---|
| Question | does it look like something known? | is it different from usual? |
| New attacks | overlooks | can recognise |
| False alarms | few | many |
| Requires | updates | a learning phase without an attacker(!) |
| Example | “this byte sequence is exploit X” | “this PC never sent 5 GB at night” |

A simple signature in the notation of common open tools:

```
alert tcp $EXTERNAL any -> $SERVERS 445 (msg:"SMB from outside"; flow:to_server,established; sid:1000001;)
```
### IDS or IPS?
**IDS** at a mirror port: sees everything, disturbs nothing, stops nothing. **IPS** in the path: stops, but a false alarm blocks *customers*, and if it fails, the question is: *fail open* (traffic passes unchecked) or *fail closed* (nothing passes)?

Usual procedure: first as an IDS, then activate blocking only for rules that have been error-free for weeks.
### The arithmetic of rare events
A system detects 99 % of attacks and reports only 0.1 % of harmless events by mistake. That sounds excellent. Per day: 1,000,000 events, 10 of them attacks.

```
genuine alarms:   10 × 0.99        ≈ 10
false alarms:     999,990 × 0.001  ≈ 1,000
an alarm is real with a probability of 10 / 1,010 ≈ 1 %
```

99 out of 100 alarms are false. After two weeks, nobody looks any more. This is why **tuning** is not an optional extra but the actual work: a small reduction in the false alarm rate achieves more than a better detection rate.
@example The alarm that had already been there
After a break-in at a retail chain, it turned out that the detection system had raised the alarm on the first day, and on the following ones. The message stood between 11,000 others of the same week, marked “medium”. It was not the technology that failed. It had been set in such a way that nobody could hear it.
@check
? Which method can recognise a completely unknown attack?
+ Anomaly detection
- Signature detection
- Neither
- Both equally well
= It has no pattern, but it is noticeable.
?input 500,000 harmless events a day, false alarm rate 0.2 %. How many false alarms per day?
+ 1000
+ 1,000
= 500,000 × 0.002.
? What is the main risk of an IPS in the path?
+ False alarms block legitimate traffic
- It overlooks more than an IDS
- It cannot log
- It needs a mirror port
= Hence activate blocking cautiously.

== placement-tuning | Placement and tuning | 12
@goals
- Choose sensor locations
- Work despite encryption
- Reduce noise without going blind
@terms
- Sensor: measuring point of the system
- JA3/JA4: fingerprint of a TLS client from its handshake
- EDR: Endpoint Detection and Response, sensor on the end device
- Suppression: suppressing certain messages purposefully
@theory
### Where do you look?
| Place | Sees | Does not see |
|---|---|---|
| Outside the firewall | every scan in the world | what gets through |
| **Behind the firewall** | what has been let in | internal traffic |
| **Between zones** (users ↔ servers) | lateral movement | within a zone |
| At the DNS resolver | names of all contacted servers | direct addresses |
| On the end device (EDR) | processes, plain text | devices without software |

Whoever only has *one* sensor should place it between users and servers. Outside, there is only noise.
### Blind through encryption?
Over 90 % of traffic is encrypted. What is still visible:

- **Partners, amounts, times**: 400 MB at 3 a.m. to an unknown address
- **TLS handshake**: server name, certificate (self-signed? created yesterday?), JA3/JA4 fingerprint: “this is not a browser, although it says so”
- **DNS**: new, random-looking names
- **Rhythm**: a contact exactly every 60 seconds

And on the end device, everything is readable anyway. Network and end device complement each other.
### Tuning in five questions
For the ten most frequent messages, ask:

1. Does the attack affect us at all? (Exploit for a product we do not have → switch off.)
2. Is the cause a known, legitimate system? (Vulnerability scanner → exception for *this source and this rule*, not for everything.)
3. Can the threshold be raised? (Failed logins: 5 per minute instead of 1.)
4. Can it be combined? (Scan **and then** login = high.)
5. What do we do if it is real? If nobody knows an answer, the alarm is useless.

Each exception with a reason and an expiry date. And check regularly with a *test attack* whether the important alarms still come.
@example From 4,200 to 35
A city administration’s system reports 4,200 events a day. Analysis: 61 % come from the in-house vulnerability scanner, 22 % are exploits for a web server they do not use, 9 % the monitoring with an old SNMP version. Three exceptions and one deactivated rule family: 340. After combining related messages: 35 a day. In the third week, one of them is genuine. This time someone sees it.
@check
? You only have one sensor. Where do you place it?
+ Between users and servers
- Outside the firewall
- In the guest network
- At the printer
= There, an attacker’s movement becomes visible.
? What can be recognised in encrypted traffic? Choose all that apply.
+ Destination and amount of data
+ Server name in the handshake
+ Regular rhythm of contacts
- The content of the messages
= Metadata says a great deal.
? The in-house scanner causes 60 % of the messages. What is the right exception?
+ Its source address for the rules concerned, with a date
- Switch off all rules
- Its entire subnet for ever
- Reduce the severity of everything
= As narrow as possible.

== challenge | Challenge: tune ten rules | 12
@text
One day’s alerts of a company with 200 PCs, a Linux web server, Windows file servers, scanner 10.0.9.9, monitoring 10.0.9.5:

| # | Message | Count | Sources |
|---|---|---|---|
| 1 | Port scan | 2,900 | 10.0.9.9: 2,898; 10.0.4.71: 2 |
| 2 | IIS exploit attempt on the web server | 840 | Internet |
| 3 | SNMP with community “public” | 1,440 | 10.0.9.5 |
| 4 | Failed logins (≥ 1) | 610 | 180 different PCs |
| 5 | SMB from PC to PC | 260 | 10.0.4.71 |
| 6 | TLS certificate self-signed | 95 | PCs → printer pages |
| 7 | DNS query for a name registered < 7 days ago | 31 | 10.0.4.71: 24; others: 7 |
| 8 | Outgoing 443 every 60 s to the same address | 1,440 | 10.0.4.71 |
| 9 | Software update by a known tool | 200 | all |
| 10 | Login of an administrator at 03:12 | 1 | 10.0.4.71 |
@quiz
?input Which address needs attention immediately?
+ 10.0.4.71
= It appears in 1, 5, 7, 8 and 10.
? Which picture emerges for this host?
+ Taken over: contact with a control server, scanning, spreading, administrator login
- A user with many programs
- The vulnerability scanner
- A defective network card
= Five weak messages together are one strong one.
? What do you do with message 2?
+ Switch the rule off: the web server is Linux, IIS is not used
- Block the Internet
- Increase its severity
- Install IIS
= Not relevant.
? And with message 1?
+ Exception for 10.0.9.9 only; everything else stays high
- Switch off completely
- Leave it as it is
- Exception for 10.0.0.0/8
= Otherwise you would overlook 10.0.4.71.
? What is the right treatment of message 3?
+ Not an exception but a repair: convert the monitoring to SNMPv3
- Suppress for ever
- Change the community to “private”
- Switch off the monitoring
= The alarm is right, even though it is not an attack.
? How do you change message 4?
+ Threshold: many failures per account or per source in a short time
- Switch off
- Report each one immediately by telephone
- Only at night
= Typing errors are normal.

%% device-hardening | Hardening Network Devices | Protect the protectors.
== secure-management | Secure management | 12
@goals
- Set up management access securely
- Explain why management belongs in its own network
- Activate meaningful logging
@terms
- Management plane: access for configuration and monitoring
- Out-of-band: separate path for administration, independent of the production network
- Banner: notice before login
@theory
### The most valuable target in the building
Whoever controls a switch or router sees and diverts all traffic, and hardly anyone looks for malware there. Attackers have specialised in network devices because they have no virus scanner and rarely receive updates.
### Four rules for access
1. **Encrypted only**: SSH instead of Telnet, HTTPS instead of HTTP, SNMPv3 instead of v1/v2c, SCP instead of TFTP.
2. **Personal accounts** through TACACS+/RADIUS, MFA at the jump host.
3. **Only from the management network**:
4. **Automatic logout**, limited number of attempts.

```
hostname ACC-3-01
no ip http server
ip ssh version 2
aaa new-model
aaa authentication login default group tacacs+ local
username emergency secret <long, unique>
access-list 99 permit 10.250.0.0 0.0.0.255
line vty 0 4
 transport input ssh
 access-class 99 in
 exec-timeout 10 0
login block-for 120 attempts 5 within 60
```

`secret` stores a hash, `password` (type 7) can be decoded in a second.
### A network of its own
Management addresses belong in a separate VLAN that ordinary PCs do not reach. For the most important devices, **out-of-band**: a console server with its own mobile connection. In the event of a failure you still get to the device whose failure has just cut you off.
### Logging
Send to a central server: logins (successful **and** failed), configuration changes with the name, interface states, restarts. Correct time by NTP. What is only stored on the device disappears with a restart or by the hand of the attacker.
@example The world’s switches with the same password
In a scan of a company network, 34 switches answer by HTTP with the login `admin/admin`. They are on the third floor of a rented building, and their management addresses can be reached from the guest Wi-Fi. A child with a tablet could switch off the floor. Correction: one template, one evening. The template now runs automatically with every new device before it leaves the storeroom.
@check
? What is wrong with “line vty 0 4 / transport input telnet”?
+ Passwords and commands are transmitted in clear text
- Too few lines
- Telnet is slower
- vty does not exist
= SSH only.
? What does access-class 99 in on the vty lines do?
+ It permits logins only from the addresses in list 99
- It blocks port 99
- It encrypts the session
- It counts logins
= Management only from the management network.
? What does out-of-band management help with?
+ Reaching devices if the production network has failed
- Saving electricity
- Faster web pages
- More VLANs
= An independent path.

== control-plane-baseline | Control plane and baseline | 12
@goals
- Protect routing and switching protocols
- Compare devices with a baseline
- Organise firmware updates
@terms
- Control plane: protocols by which devices make decisions (OSPF, BGP, STP)
- CoPP: Control Plane Policing, limits traffic to the device’s CPU
- Baseline: binding minimum configuration
- Configuration drift: gradual deviation from it
@theory
### Protecting the device’s brain
Data flows through hardware; whatever is addressed *to the device itself* goes to the CPU. A few thousand packets per second suffice to keep it so busy that OSPF neighbours are lost.

- **CoPP**: at most so many ICMP, SSH, SNMP packets per second to the CPU.
- **Routing protocols**: authentication (OSPF with HMAC-SHA, BGP with TCP-AO or MD5), *passive* on user ports, prefix filters and maximum number for BGP.
- **Switching protocols** on user ports: BPDU guard, no trunk negotiation (`switchport nonegotiate`), DHCP snooping, ARP inspection, RA guard, storm control.
- Discovery protocols (CDP/LLDP) reveal model and version: off towards the outside. (Telephones need LLDP inside.)
### Switch off what nobody needs
Web server, old services (finger, small servers), *Smart Install*, unused ports: shut down, into an unused VLAN.
### Baseline
A written list which each device must fulfil. Publicly available templates (CIS benchmarks, manufacturers’ guides) save time. Then compare **automatically**: nightly retrieval of the configuration, comparison with the target, message in case of deviation. This finds the “quick” change on Friday evening and that of the attacker.

Store configurations with version history: *who changed what, when*. And practise restoring one.
### Firmware
1. Inventory: which version runs where?
2. Subscribe to the manufacturers’ security notices, and to the list of *actively exploited* gaps (KEV of CISA).
3. Evaluate: reachable from the Internet? → days. Internal? → next maintenance window.
4. Test device, backup, way back, window.
5. Plan replacement *before* the end of support.
@example The device nobody was responsible for
A company patches servers within a week. The VPN gateway, however, “belongs to the network team”, the network team thinks “the service provider does it”, the service provider “only on request”. Fourteen months without an update, two critical gaps, ransomware. What was missing was not a tool but a line in a table: *device → person responsible*.
@check
? What does control plane policing prevent?
+ Overloading the CPU by traffic addressed to the device
- Overloading of the internet line
- Loops in the switching network
- Wrong passwords
= Limits per type of traffic.
? How do you detect configuration drift?
+ By automatic comparison with the baseline
- By asking users
- By a restart
- By a faster CPU
= Every night, with a message.
? A critical gap is being exploited worldwide and affects your VPN gateway. How fast do you act?
+ Within a very few days, better the same day
- In the next maintenance window in six weeks
- With the next hardware replacement
- Only if someone complains
= Reachable from the Internet.

== challenge | Challenge: bring a switch up to standard | 12
@text
Configuration of an access switch, and beside it the company baseline:

```
hostname Switch
enable password 7 0822455D0A16
username admin password cisco
ip http server
snmp-server community public RW
interface range fa0/1-24
 switchport mode dynamic auto
interface fa0/25
 description uplink
 switchport mode trunk
 switchport trunk native vlan 1
line vty 0 4
 transport input telnet ssh
 no login
logging buffered 4096
```
**Baseline**: SSH only · central login with a local emergency account · secrets as hash · SNMPv3 · no web server · user ports fixed as access with BPDU guard · native VLAN unused · central logging and NTP · management only from 10.250.0.0/24 · unique host name
@quiz
? Which single line is the worst?
+ “no login” on the vty lines
- hostname Switch
- logging buffered 4096
- description uplink
= Anyone gets in without a password.
? What is dangerous about “community public RW”?
+ Anyone can change the configuration by SNMP
- Anyone can only read the name
- It slows down the switch
- Nothing, it is the default
= RW = read-write, with the best-known community in the world.
? How do you correct the user ports?
+ switchport mode access, switchport nonegotiate, spanning-tree bpduguard enable
- switchport mode trunk
- shutdown for all
- no spanning-tree
= Otherwise a PC can negotiate a trunk.
? In which order do you proceed in order not to lock yourself out?
+ Set up and test SSH with a new login in a second session, then remove Telnet and “no login”
- First remove Telnet, then set up SSH
- Delete the configuration and restart
- Change everything in one go without testing
= Always keep the old session open until the new one works.
? How many baseline items are violated?
+ All ten
- Three
- Five
- None
= SSH, login, secrets, SNMP, web, ports, native VLAN, logging/NTP, management network, name.
? What do you do so that the next switch does not arrive in the same way?
+ Create a template that is applied automatically before commissioning
- Remember it
- Buy another brand
- Write a longer list
= Prevention instead of repair.

%% cryptography-for-networks | Cryptography for Network Engineers | Enough to choose correctly.
== building-blocks | Ciphers, hashes, signatures | 13
@goals
- Assign the right tool to each goal
- Explain symmetric and asymmetric procedures
- Name current and outdated methods
@terms
- Symmetric: the same key for encrypting and decrypting
- Asymmetric: key pair, public and private
- Hash: fingerprint of fixed length, not reversible
- AEAD: encryption with integrated integrity check
- Diffie–Hellman: agreeing on a key in public
@theory
### Four tools
| Goal | Tool | Today | No longer |
|---|---|---|---|
| Nobody reads along | symmetric cipher | **AES-GCM**, ChaCha20-Poly1305 | DES, 3DES, RC4 |
| Nothing was changed | hash / MAC | **SHA-256**, SHA-384, HMAC | MD5, SHA-1 |
| Agree on a key | (EC)DH | **X25519**, P-256, groups 19–21 | groups 1, 2, 5 |
| Proof of origin | signature | **ECDSA**, Ed25519, RSA ≥ 2048 | RSA 1024 |
### Why two kinds of encryption?
**Symmetric** is fast (gigabytes per second), but how do you get the key to the other side? **Asymmetric** solves this, but is a thousand times slower. So all practical protocols (TLS, IPsec, SSH) combine:

1. Asymmetric: prove identity and agree on a common key.
2. Symmetric: encrypt all data with it.
### Diffie–Hellman with paint
Both mix a public colour with their *secret* colour and exchange the mixtures. Each adds their secret colour to the mixture received: both have the *same* result. A listener has only the mixtures and cannot separate them.

With **ephemeral** keys (DHE, ECDHE: new for each connection), recordings remain unreadable even if the server key is stolen later: *forward secrecy*.

But DH alone does not say *with whom* you are talking. That is why a signature is added.
### Hash and password
A hash is not encryption: there is no way back. For passwords, fast hashes are *bad* (billions of attempts per second); there, deliberately slow ones are used (Argon2, bcrypt).
### Quantum computers
Could break RSA and ECDH, hardly AES-256. Since data recorded today could be decrypted later, TLS already uses **hybrid** key exchange (X25519 + ML-KEM). For you: keep software up to date and avoid fixed algorithms in devices with a service life of 20 years.
@example Base64 is not encryption
In a configuration, a supplier writes: “Password stored encrypted: `U3VtbWVyMjAyNQ==`”. A copy into any decoder produces `Summer2025`. Base64 is a *notation*, without a key, for everyone. Even “type 7” on routers is only a disguise. The test question is: *Which key is needed to undo it, and who has it?* If the answer is “none”, it is not encryption.
@check
?match Assign the tool.
+ Protect data from reading -> AES-GCM
+ Prove that a file is unchanged -> SHA-256
+ Agree on a key in public -> X25519
+ Prove who sent something -> Ed25519 signature
= Every goal has its tool.
? Why does TLS not encrypt all data asymmetrically?
+ It would be far too slow
- It is insecure
- It is prohibited
- The keys are too short
= Asymmetric only for the start.
? What does forward secrecy achieve?
+ A key stolen later does not open old recordings
- Messages arrive faster
- The receiver is anonymous
- Certificates do not expire
= By ephemeral keys.

== certificates-tls | Certificates, PKI and TLS settings | 14
@goals
- Follow a certificate chain and find the broken link
- Assess a scan report
- Organise renewals
@terms
- CA: Certificate Authority, confirms names
- Chain: server certificate → intermediate → root
- SAN: list of names for which it applies
- Revocation: declaring invalid before expiry (CRL, OCSP)
- Cipher suite: combination of algorithms
@theory
### A chain of signatures
::seq id=tls | Try a certificate for another name and an expired one.

```
Root CA                 in the operating system / browser (self-signed)
 └ signs Intermediate CA         supplied by the SERVER
     └ signs www.firm.test       supplied by the SERVER
```

The browser checks:

1. Is the **name** in the SAN list?
2. Is **today** between “not before” and “not after”?
3. Does each **signature** match, up to a trusted root?
4. **Revoked**?
5. Does the server prove possession of the **private key**?
### Typical faults
| Message | Cause |
|---|---|
| `NAME_MISMATCH` | wrong site, missing name, access by IP |
| `EXPIRED` / `NOT YET VALID` | renewal failed, or the *client’s* clock |
| `UNKNOWN ISSUER` | internal CA not distributed, or **intermediate missing** |
| `SELF SIGNED` | device with factory certificate |
| works in the browser, not in programs | missing intermediate: browsers fetch it themselves, programs do not |

The last case is so common that you should memorise it. Test: `openssl s_client -connect host:443 -servername host` → `verify error:num=20/21`.
### Choosing settings
- **TLS 1.3** and **1.2** on. 1.0 and 1.1, SSL off.
- For 1.2 only ECDHE with AES-GCM or ChaCha20.
- *HSTS*: “only ever with HTTPS”.
- Before switching off old versions: check in the log *who* still uses them. An old payment terminal?
### Validity periods
Public certificates are becoming ever shorter: since March 2026 at most 200 days, from 2027 on 100, from 2029 on 47. Manual renewal is therefore finished. **ACME** (e.g. Let’s Encrypt) automates it. Internally: your own CA with automatic distribution. And always: **monitoring** that queries the certificate over the network and warns 14 days in advance.
@example One certificate, 900 tills
On a Saturday morning, all tills of a chain refuse card payments. The certificate of an internal interface expired at midnight. The colleague who used to renew it by calendar entry has been retired since August. Damage: a six-figure sum. The new process: automatic renewal, monitoring from outside, and a list of all certificates found by a *scan*, not by asking around. It contained 60 that nobody had known about.
@check
? The website works in the browser, but a program reports “unable to get local issuer certificate”. What is missing?
+ The intermediate certificate on the server
- The root certificate on the server
- An A record
- A cookie
= Browsers often help themselves, programs do not.
? A certificate has www.firm.test in the SAN. You open https://10.0.0.5. What happens?
+ Name error, as the address is not on the list
- It works without a warning
- The certificate expires
- TLS is switched off
= The name in the address line is compared.
? What must you clarify before switching off TLS 1.0?
+ Which clients still use it
- The colour of the padlock
- The length of the root key
- The TTL
= Otherwise old devices fail unexpectedly.

== challenge | Challenge: four certificate faults | 13
@text
Output for four servers (today: 2026-05-04):

```
A  intranet.firm.test    subject: intranet.firm.test    issuer: Firm Internal CA
   SAN: intranet.firm.test    valid 2026-01-10 … 2027-01-10
   Company PCs: OK. A service provider’s notebook: UNKNOWN ISSUER

B  shop.firm.test        subject: shop.firm.test        issuer: Public CA R5
   chain sent: 1 certificate
   Browser: OK. Payment provider’s system: “unable to verify the first certificate”

C  mail.firm.test        subject: firm.test             SAN: firm.test, www.firm.test
   valid 2026-04-01 … 2026-06-30       Mail programs: NAME_MISMATCH

D  portal.firm.test      subject: portal.firm.test      SAN: portal.firm.test
   valid 2026-02-01 … 2026-05-02       “renewed on 2026-04-20, file on the server: valid until 2026-07-19”
```
@quiz
?match What is the cause?
+ A -> The internal CA is unknown to foreign devices
+ B -> The server does not send the intermediate certificate
+ C -> The name used is not in the SAN list
+ D -> The service has not reloaded the renewed certificate
= Four messages, four different links of the chain.
? How do you solve A for the service provider?
+ Access through a managed device or publish the service with a public certificate
- Tell them to ignore the warning
- Send them the private key of the CA
- Switch to HTTP
= Never get people used to warnings.
? What do you change for B?
+ Configure the complete chain (server + intermediate)
- Buy a new certificate
- Install the root on the server
- Extend the validity
= The certificate itself is fine.
? What do you do for C?
+ Issue a certificate that contains mail.firm.test
- Rename the mail server in the hosts file
- Set the clock back
- Use a longer key
= Or a wildcard *.firm.test.
? How do you prevent D in future?
+ Reload automatically after renewal and check over the network
- Renew earlier
- Longer validity periods
- A calendar entry
= Check what is delivered, not what lies on the hard disk.

%% incident-response | Responding to Incidents | When it has happened.
== phases | Phases and roles | 12
@goals
- Assign tasks to each phase
- Prepare what cannot be created during an incident
- Know reporting obligations and contacts
@terms
- Incident: event that violates a protection goal
- Containment: limiting the spread
- Eradication: removing the cause
- Indicator of compromise: trace of an attack, for example an address or file hash
@theory
### Six phases
| Phase | Question | Examples in the network |
|---|---|---|
| 1 **Preparation** | what do we need at hand? | contact list on *paper*, network plan offline, quarantine VLAN |
| 2 **Detection** | what is really happening? | alarm, logs, flows |
| 3 **Containment** | how do we stop the spread? | port into quarantine, block control server |
| 4 **Eradication** | how do we get it out? | reinstall, passwords, close the gap |
| 5 **Recovery** | how do we get back? | clean backup, step by step, watch closely |
| 6 **Lessons** | what do we change? | report, measures with a date |

The most frequent error: jumping from 2 to 5. The server is restored and infected again the next night, through the *same* gap with the *same* password.
### Preparation decides
During an incident, you do not have: mail (encrypted), telephone system (runs on a server), the network plan (on the file server), the password safe. So prepare:

- telephone numbers on paper: IT, management, data protection, insurance, police, external help, provider
- a chat group *outside* the company’s systems
- **who may decide** to disconnect the company from the Internet? At 3 a.m. too?
- a network that can be separated: quarantine VLAN exists, block rules prepared
- backups that have been *tested*
### Roles
One person **leads** and does not type. One **documents** with times. Specialists work. One **informs**: management, staff, customers. If four people configure and nobody leads, they undo each other’s work.
### Obligations
Loss of personal data: in the EU, report to the supervisory authority within **72 hours** of becoming aware. Operators of important facilities: additionally within 24 hours (NIS2). Contracts and insurance have deadlines of their own. Clarify this now.
@example The telephone list on the encrypted server
Friday, 23:40: everything encrypted. The emergency plan exists, 42 pages, very good. It is on the file server. The administrator knows two telephone numbers by heart. The first hour is spent finding out the managing director’s private number. Since then, a red folder has been in three places: contacts, network plan, first ten steps. It is replaced every six months.
@check
?order Put the phases in order.
+ Preparation
+ Detection
+ Containment
+ Eradication
+ Recovery
+ Lessons
= The circle closes.
? A server was restored from the backup and is infected again the next day. What was skipped?
+ Eradication: gap and stolen passwords
- Detection
- Documentation
- Preparation of the backup medium
= The cause was still there.
? What must be available outside the company’s IT? Choose all that apply.
+ Contact list
+ Network plan
+ A means of communication
- The canteen menu
= All of it could be encrypted.

== containment-lessons | Containment, evidence and lessons | 12
@goals
- Isolate without destroying evidence
- Decide between quick and quiet containment
- Write a report without blame
@terms
- Volatile data: disappears when switched off (memory, connections)
- Chain of custody: complete record of who had what evidence when
- Blameless review: evaluation without looking for a culprit
@theory
### Do not pull the plug
Switching off destroys the memory: running programs, network connections, sometimes even the *key* of the ransomware. Better: disconnect it from the **network**, leave it **running**.

Possibilities in the network, from precise to coarse:

| Measure | Effect | Reversible |
|---|---|---|
| Port into the **quarantine VLAN** | host isolated, forensics can reach it | yes |
| Disable the Wi-Fi client, block the account | one device or user | yes |
| Block the control server at the firewall and in DNS | cuts the remote control, **also of infected ones not yet found** | yes |
| Block PC to PC, SMB between VLANs | stops spreading | yes |
| Separate a site | protects the others | costs operation |
| Disconnect the Internet | stops outflow | costs everything |

Before blocking, briefly consider: does the attacker notice? If ransomware is currently encrypting: **immediately**. If someone has been moving quietly for weeks: first find out *where everywhere*, then close all doors *at the same time*. Otherwise they change to the second access you do not know.
### Securing evidence
1. Note the time (and the deviation of clocks).
2. Secure logs, NAT and DHCP tables, flows before they are overwritten.
3. Memory, then hard disk copy; calculate hash values.
4. Who handed what to whom? In writing.

Do not log in to the infected PC with an *administrator account*: the attacker is waiting for precisely this password.
### Learning
Within two weeks, one hour, all involved. Questions: What happened when? What helped? What delayed us? Where were we lucky? Three to five measures, each with a *name and date*.

**Without blame**: “Anna clicked on the link” is not a cause. Someone will always click. The cause is: “*One* click was enough to reach the server.” Whoever is punished will hide the next incident for three hours, and those are the hours that count.
@example Six minutes thanks to an honest call
An employee clicks on an attachment, sees a black window flash up and calls at once: “I think I’ve done something stupid.” Port into quarantine after six minutes, control server blocked, search for the same address in the DNS log: two further PCs. End of the incident. At the review, the first item is: thanks to the caller. The year before, someone had been reprimanded for something similar. Nobody had called for a month afterwards.
@check
? An infected PC is discovered. What do you do first?
+ Isolate it from the network and leave it switched on
- Pull the power plug
- Reinstall it
- Log in as an administrator and look around
= Contain and preserve evidence.
? Why do you also block the control server for everyone?
+ Other infected devices not yet known lose their remote control and become visible
- To punish the provider
- To save bandwidth
- Because the first PC could be repaired
= The log of this block shows who else is asking.
? Which sentence belongs in a blameless report?
+ “A PC could reach the backup server directly, so one click was sufficient.”
- “Mr Z. clicked carelessly.”
- “IT failed.”
- “It was bad luck.”
= It describes a condition that can be changed.

== challenge | Challenge: twenty minutes | 26
@lab contain-outbreak

%% exam | Network Security: final assessment
? Data on a server is encrypted by ransomware. Which goal is violated most visibly at first?
+ Availability
- Confidentiality
- Authenticity
- None
= Often confidentiality as well, due to prior copying.
? What makes defence in depth effective?
+ Layers fail independently of each other
- All layers use the same password
- As many devices as possible
- Secrecy of the plan
= No shared weakness.
? A PC sends SYN packets to 254 addresses on port 445. What do you do?
+ Isolate it and investigate: PCs do not scan
- Nothing, it is looking for printers
- Increase its bandwidth
- Restart the switch
= Internal scan.
? An attack fills your internet line completely. Which measure helps?
+ Filtering at the provider or a scrubbing service
- A larger firewall
- A faster switch
- SYN cookies
= Upstream of the line.
? Which connection should a DMZ web server be able to initiate inwards?
+ Only the one needed to its database
- All to the server network
- Remote desktop to PCs
- To the backup
= The DMZ is assumed to be taken over.
? “permit ip any any” is in line 3, “deny tcp any any eq 445” in line 9. What is the effect of line 9?
+ None
- It blocks SMB
- It blocks everything
- It logs only
= Shadowed.
? Two sites have different entries for the remote network in the VPN. Which message appears?
+ TS_UNACCEPTABLE
- AUTHENTICATION_FAILED
- CERTIFICATE_EXPIRED
- NXDOMAIN
= Traffic selectors.
? How do you treat a printer without 802.1X?
+ MAC-based admission into a narrow printer VLAN
- Office VLAN without a check
- Trunk port
- It must be thrown away
= The MAC address is not proof, so few rights.
? A detection system recognises 99 % of attacks with 0.1 % false alarms. Why are most alarms nevertheless false?
+ Harmless events are far more frequent than attacks
- The system is defective
- 0.1 % means one attack
- Attacks are not counted
= Base rate.
? Which line in a switch configuration must go first?
+ line vty: no login
- hostname Switch
- description uplink
- logging buffered
= Access without a password.
? What combination does TLS use?
+ Asymmetric for identity and key agreement, symmetric for data
- Only asymmetric
- Only hash functions
- Symmetric with a fixed key
= Fast and without a prior exchange of keys.
? A program rejects a certificate that every browser accepts. What do you suspect?
+ The intermediate certificate is not supplied
- The browser is insecure
- The clock of the server
- The private key is public
= Browsers obtain it themselves.
? You find a host infected with malware. Why do you not switch it off?
+ Memory and connections would be lost as evidence
- It would then encrypt faster
- The warranty would expire
- It could not be switched on again
= Disconnect it from the network instead.
? Which device needs a patch the fastest?
+ A VPN gateway with an actively exploited gap
- An internal switch with a minor bug
- A printer without a network
- A test PC in the lab
= Reachable from outside and exploited.
? What characterises a useful post-incident review?
+ Causes in the system, measures with names and dates
- Finding the culprit
- As many pages as possible
- Confidential even towards those involved
= Otherwise nothing changes.

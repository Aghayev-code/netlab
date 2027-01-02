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
### How far does someone get?
Do not read the matrix row by row, but follow it like an intruder: from the zone that was taken over to the next one, and from there onwards.
::zonemap plan=plan from=Users | Take over the users, then the DMZ. Then choose the plan in which the servers push their backups.
A tick means: a connection is permitted, perhaps only on one port. For an intruder this is a chance, not a certainty. But without a tick there is no chance at all.
@example 14 minutes versus one room
Two companies, the same malware in the same week. Company A, flat network: 14 minutes until the domain controller, 400 PCs, production and the backup were encrypted. Four weeks at a standstill. Company B: PC-to-PC blocked, servers behind a firewall, backup fetches. Seven PCs in one room affected, the malware reached nothing else. They were reinstalled the same afternoon.
@check
? What decides about the zone of a system?
+ Protection requirement and trustworthiness
- The floor of the building it is on :: Malware does not use the stairs.
- The brand of its operating system :: Two Windows servers can need completely different protection.
- The switch it happens to be plugged into :: VLANs are independent of this.
= The same requirements, the same zone.
? Why should the backup system fetch the data itself?
+ Then no other zone needs access to it
- It is faster than sending the data :: The speed is the same.
- It saves half of the storage space :: The amount of data does not change.
- It makes encryption unnecessary :: Backups should be encrypted as well.
= Whoever has taken over a server does not reach the backup.
? Ten VLANs, routing on the switch, no rules. How is this to be judged?
+ Hardly any protection: all VLANs reach each other
- Very secure, since ten VLANs cannot see each other’s broadcasts :: Broadcasts end, routed packets do not.
- As secure as ten separate firewalls in front of ten networks :: There is not a single rule.
- This is not possible without a router from another manufacturer :: A layer 3 switch does it itself.
= The rules are what makes it a separation.
@practice Follow the intruder | zonemap plan=plan from=Users
Start with the planned matrix.
?input A user PC was taken over. How many other zones are within reach?
+ 2
= DMZ and servers, but not the backup.
? Choose “Servers push their backups”. How does the intruder get from the users to the backup?
+ Through a server
- Directly from the PC :: This cell still has a cross.
- Through the Internet :: It is not a stop on this path.
- Not at all :: Look at the list below the table.
= One tick for a convenient script, and the last rescue is within reach.
? Take over the zone “Admin”. What follows from the result?
+ The administrators’ PC needs the strongest protection
- The administrators need fewer VLANs than the others :: Their number does not matter here.
- The matrix is wrong, as administrators must not reach anything :: Then nobody could manage the systems.
- The backup should also be allowed to reach the administrators :: This would open a further path.
= It reaches everything. So use it for nothing else: no mail, no browsing.

== micro-and-ot | Microsegmentation, OT and IoT | 30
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
- Blocking everything on Friday evening and waiting for complaints on Monday :: Then you learn the relationships from angry people.
- Giving all servers new addresses first :: The rules do not depend on this.
- Switching off all VLANs, as they are no longer needed :: The coarse separation remains useful.
= First know, then enforce.
? Why must you not simply scan an OT network with a vulnerability scanner?
+ Sensitive controllers can crash
- Scanners cannot handle IPv4 addresses :: They were made for them.
- There are no gaps in OT devices :: There are many, often old ones.
- The result would arrive too late :: Time is not the problem.
= Availability and safety come first there.
? How do you protect a controller for which there have been no updates for 12 years?
+ Isolate it and permit only the necessary connections
- Install the latest virus scanner for Windows on it :: It usually runs on a different system and has hardly any memory.
- Connect it to the Internet so that it finds updates by itself :: There are none, but attackers find it.
- Not at all, since nobody knows such old devices any more :: Attack programs for old devices are public.
= Protection around the device.

@lab host-firewall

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
- It is permitted, since only Telnet is mentioned :: What is not permitted is forbidden.
- It is permitted as soon as Telnet has been blocked once :: Lines do not depend on earlier packets.
- It depends on the speed of the port :: Rules do not know speed.
= Without a permit, nothing goes through.
? Where do you place an extended list best?
+ Close to the source
- Close to the destination :: This is the advice for standard lists.
- On every switch along the way :: One place is enough and easier to maintain.
- On the DNS server :: It does not forward packets.
= Unwanted traffic is stopped early.
? Why does a stateful firewall need no rule for replies?
+ It remembers permitted connections
- It lets all packets with an ACK flag pass :: This is the old makeshift solution, and it can be forged.
- It permits everything from outside to high ports :: Then strangers could get in as well.
- It answers itself on behalf of the server :: A proxy does this.
= State table.
@practice Test packets | rules id=clean src=10.1.9.4 dst=10.1.5.3 port=443
Work with the rule set.
? Which line decides about 10.1.9.4 → 10.1.5.3, TCP 443?
+ 4
- 5 :: It would fit, but it stands below.
- 7 :: It only decides if nothing above fits.
- 2 :: Its destination is another server.
= deny ip 10.1.9.0/24 → 10.1.0.0/16.
? Change the destination to 198.51.100.7. Which line decides now?
+ 5
- 4 :: Its destination is only 10.1.0.0/16.
- 7 :: Line 5 fits earlier.
- None :: Line 7 fits every packet, so there is always a match.
= The destination no longer matches line 4.
? Test 10.1.0.10 → 172.16.0.80, port 22. What happens?
+ Permitted by line 3
- Denied by line 7 :: This would happen to any other PC.
- Permitted by line 2 :: This line only permits port 443.
- Permitted by line 5 :: This line only permits port 443 as well.
= Only this one administration PC may do so.
@lab rule-never-hit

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
- A permit that is listed twice, in lines 14 and 60 :: Untidy, but without any effect.
- A permit whose comment has been missing since last year :: Annoying, but it does what it says.
- A deny any any at the end of the list :: This is how it should be.
= Protection that exists only on paper.
? A rule has had no hits for 90 days. What do you do?
+ Ask the person responsible, disable it, observe, then delete
- Delete it immediately, as it is obviously superfluous :: It may be for the annual accounts or an emergency.
- Leave it for ever, as it does no harm in its place :: It grants access that nobody watches over.
- Move it to the first place so that it finally gets hits :: This changes the effect of all others.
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
- 10.3.0.0/15 :: This also includes 10.2.0.0/16.
- 10.3.0.0/18 :: This is only a quarter.
- 10.0.0.0/8 :: This permits far too much.
= Two halves make a whole.
? Which rule never worked, although someone probably wanted it?
+ permit tcp 10.3.50.8 any 443
- permit udp 10.3.0.0/16 9.9.9.9 53 :: It works for everyone outside 10.3.50.0/24.
- permit tcp any 172.16.0.25 25 :: It is the first line for mail.
- deny ip 10.3.50.0/24 any :: It works, and that is precisely the problem.
= The block for the whole network stands above it.
? What do you do with this rule?
+ Ask: does the host need access? Then move it up, otherwise delete it
- Move it up without asking, as somebody obviously wanted it at some time :: Perhaps the block was added later on purpose.
- Leave it as it is, since nothing has happened in ten years :: The contradiction will confuse the next person, too.
- Delete the block for the whole network so that this rule works :: This would open all other hosts in it.
= The tool shows the contradiction, a person decides what is right.
? “deny tcp any any 23” is superfluous. Why might someone nevertheless want to keep it?
+ To log or count Telnet attempts separately
- Because it makes the firewall faster :: One more line makes nothing faster.
- Because the implicit deny does not apply to TCP :: It applies to everything.
- Because port 23 would otherwise be open :: Without a permit it is closed.
= The same effect, but with its own counter. Then a comment belongs with it.

%% firewall-operations | Firewalls in Operation | What the firewall remembers, recognises and writes down.
== stateful-inspection | The memory of the firewall | 14
@goals
- Explain the connection table and its limits
- Recognise an asymmetric path by its symptoms
- Choose between discarding and rejecting
@terms
- Connection table: list of all permitted connections with a timer for each
- Asymmetric path: the way there and the way back are different
- Idle timeout: after this much silence, the entry is deleted
@theory
### Only the first packet asks the rules
::seq id=stateful | Follow a connection with both types of filter. Then let the request take another path.

The first packet of a connection passes through the rule set. If it is permitted, the firewall writes an entry: addresses, ports, protocol, state. All further packets only need the table. This is faster and safer than a rule for the way back.

Two consequences surprise many people:

1. A **new deny rule** does not end connections that already exist. Delete their entries, or wait.
2. After a **restart** the table is empty, and all connections break off. A pair of firewalls therefore synchronises its tables.
### Silence ends the connection
Entries cost memory, so each has a timer. The values depend on the product; typical are:

| Connection | Deleted after silence of |
|---|---|
| TCP, established | 30 to 60 min |
| TCP, only half open | 20 to 30 s |
| UDP | 30 s to 3 min |

Typical fault: a program opens a database connection in the morning and next uses it after lunch. Neither side knows that the firewall has forgotten it. The program hangs, and after a restart everything works. **Keepalives** every few minutes solve this better than an endless timer.
### Two paths, one memory
A stateful firewall has to see **both** directions. With two routers, two providers or two firewalls, this is quickly no longer the case:

- Ping works sometimes, TCP never. The log says “no matching session”, “out of state” or “first packet is not SYN”.
- All rules are correct, and the hit counter of the permit even increases or stays at zero, depending on which half is visible.

Look for the second path with a trace from *both* sides. Do not “solve” it with a broad permit.
### Discard or reject?
| | Discard (drop) | Reject |
|---|---|---|
| Answer | none | RST or ICMP “prohibited” |
| Program | waits until it gives up | reports the error at once |
| Suitable | towards the Internet | inside, towards your own users |

Towards strangers every answer is a gift. Towards colleagues, a quick error saves a telephone call.
@example Every day after lunch
At a dentist’s, the appointment program freezes every day at about 13:30. The manufacturer has replaced the server, the service provider has replaced the switch. Then somebody writes down the times: it only happens on workstations where nobody has clicked for over an hour. The new firewall between practice and server room forgets idle TCP connections after 60 minutes. The program now sends a keepalive every 5 minutes. Cost of the solution: one line. Cost of the search: three weeks.
@check
? You add a rule that forbids SSH. A colleague’s session continues to run. Why?
+ It is still in the connection table
- The rule only applies after 24 hours :: Rules apply at once, to new connections.
- SSH cannot be blocked, as it is encrypted :: The port is visible to everyone.
- The firewall only checks incoming packets :: It checks every new connection.
= Only the first packet asks the rules. Delete the entry.
? The log shows “TCP packet out of state: SYN, ACK”. What do you suspect?
+ The request took another path
- The server has sent a wrong certificate :: The firewall complains about the order, not the content.
- A permit for the port is missing :: Then the SYN would have been denied.
- The line between the two is too slow :: Slowness does not change the order of the states.
= An answer without a question.
? A database connection breaks after every long break. What is the best solution?
+ Keepalives in the program
- Entries that never expire :: Then the table fills up with forgotten connections.
- A rule that permits everything between the two :: The rules are not the problem.
- A faster connection to the server room :: Silence is not caused by bandwidth.
= One small packet every few minutes keeps the entry alive.
? Your users may not use an internal port. Why do you reject instead of discarding?
+ The program reports the error immediately
- Rejecting is safer against attackers :: It reveals more, not less.
- Rejected packets are not recorded in the log :: Both can be logged.
- Discarding only works with UDP :: It works with every protocol.
= Nobody waits for 30 seconds and then calls you.
@practice Question and answer | seq id=stateful
Use both options of the sequence.
? Filter without memory, request through the firewall. Where does it end?
+ The answer is discarded
- The request is discarded :: It is permitted by the rule.
- Everything arrives :: Play it to the end.
= The rule only covers the direction from inside to outside.
? Stateful filter, request by another path. Which packet does the firewall see first?
+ The SYN, ACK of the server
- The SYN of the PC :: It goes past the firewall.
- None at all :: The way back leads through it.
= Therefore there is no entry in the table.
? Stateful, through the firewall: why does the last SYN of the server fail?
+ It starts a connection of its own
- The entry has already expired :: The entry belongs to another connection.
- The server has used up its ports :: It has thousands.
= Who may begin is decided by the rules, not by the table.
@lab one-way-firewall

== application-control | Recognising applications, and where it ends | 13
@goals
- Explain what a firewall recognises beyond the port
- Weigh up opening TLS: benefit, risk, law
- Read a log line to the end
@terms
- Application control: rules by program instead of port
- TLS inspection: the firewall decrypts, checks and encrypts again
- SNI: name of the server, readable at the start of most TLS connections
@theory
### Port 443 says almost nothing
In the past the port told you the program. Today banking, video, remote control and malware all use 443. So modern firewalls look for further characteristics:

| Sign | Example | Limit |
|---|---|---|
| server name (SNI) | `update.vendor.example` | disappears with Encrypted `Client Hello` |
| fingerprint of the handshake | this is not a browser | can be imitated |
| pattern of sizes and times | video call, file transfer | only a guess |
| known addresses | cloud provider | thousands of services share one address |

To recognise a program, the firewall has to let the first packets through. So combine both: “application X, **and only** on port 443”.
### Opening TLS: a deliberate decision
With **TLS inspection**, the firewall ends the connection, checks the content, and builds a second one to the server. For this, it issues certificates of its own, and every client has to trust the company’s CA.

| In favour | Against |
|---|---|
| finds malware in downloads | all content lies open at one point |
| sees data leaving the company | some programs refuse (pinning), and need exceptions |
| rules by page instead of name | costs computing power, often more than half the throughput |

Technically it is the same as a man in the middle, only with consent. So clarify **beforehand**: data protection law, works council, information for the staff. Banking and health are left out. And the firewall must check the genuine certificate strictly, since the user can no longer see it.

Protection on the end device often sees the same without opening anything.
### Reading a log line
```
14:07:31 allow rule=12 TCP 10.1.4.22:50112 -> 198.51.100.7:443 app=ssl    sent=3180  rcvd=74112 end=fin
14:07:40 deny  rule=99 TCP 10.1.4.22:50120 -> 198.51.100.7:25  app=-      sent=60    rcvd=0     end=-
14:09:02 allow rule=12 TCP 10.1.4.22:50131 -> 203.0.113.9:443  app=ssl    sent=180   rcvd=0     end=timeout
```

- Line 1: permitted, data in both directions, closed properly.
- Line 2: denied by the last rule. A PC that wants to send mail directly: wrong setting or malware.
- Line 3: **permitted and still broken.** `rcvd=0` says: nothing came back. So do not search in this rule set, but behind it: the server, the way back, another firewall.

“Allow” in the log only means: *I* was not the problem.
@example The exception that became the rule
A company switches on TLS inspection for everyone on a Monday. By noon the accounting software, the mobile phones and the video conferences fail. Under pressure, somebody enters “no inspection: any”. It stays that way for two years, while the annual report says “TLS inspection: active”. The second attempt goes differently: first one department, a list of exceptions with reasons, a notice to the staff, and a monthly figure: 61 % of the traffic is inspected.
@check
? The log says “allow … sent=180 rcvd=0 end=timeout”. Where do you continue to search?
+ Behind this firewall, and on the way back
- In rule 12, which is too strict :: It has permitted the connection.
- On the PC, which has sent nothing :: 180 bytes have left it.
- Nowhere, as the connection was successful :: No single byte came back.
= Permitted is not the same as answered.
? Why does TLS inspection need its own CA on every client?
+ The firewall presents certificates it has issued itself
- The servers on the Internet demand it :: They know nothing about it.
- Otherwise the connection would not be encrypted :: It is, twice even.
- It makes the connection faster :: It becomes slower.
= Without trust in this CA, every page would show a warning.
? What do you clarify before switching on TLS inspection? Choose all that apply.
+ What data protection law permits
+ Which services have to be excluded
+ How the staff is informed
- Which port the browser uses as its source
= It is a question for the whole company, not only for the firewall.
? Why is the rule “permit application video conference” still combined with a port?
+ The application is only recognised after a few packets
- Applications without a port cannot be encrypted :: The two are unrelated.
- Each application has exactly one port worldwide :: Most of them share 443.
- The log could not otherwise record a time :: It always does.
= Until then, packets would pass on all ports.

== challenge | Challenge: the morning after the change | 12
@text
Yesterday evening a new firewall was put into operation. Three tickets this morning, with the matching log lines:

```
A “The stock program freezes when I come back from the break.”
  09:12 allow rule=8  TCP 10.5.1.20:51000 -> 10.5.9.4:1433 sent=8120 rcvd=99310 end=aged-out (1800 s)
  09:47 deny  rule=99 TCP 10.5.1.20:51000 -> 10.5.9.4:1433 flags=PA reason=no-session

B “The branch cannot open the intranet any more.”
  09:20 deny  rule=99 TCP 10.5.9.80:443 -> 10.20.3.7:50544 flags=SA reason=no-session

C “Our customer portal is offline.”
  09:31 deny  rule=99 TCP 198.51.100.44:60112 -> 203.0.113.10:443 flags=S reason=policy
```
@quiz
?match Assign the cause.
+ A -> The entry expired after 30 minutes of silence
+ B -> The request of the branch takes another path
+ C -> A permit for the portal is missing
= PA without a session, SA without a session, S without a rule.
? What gives away ticket B at first glance?
+ The first packet seen is an answer
- The destination port is unusually high :: This is normal for the way back to a client.
- The source is in the server network :: So it is in every answer of the intranet.
- The line contains the last rule, number 99 :: All three denials do.
= Flags SA: SYN and ACK. Where was the SYN?
? How do you solve ticket A for good?
+ Keepalive in the program, or a longer timer for this rule only
- Permit port 1433 from everywhere, so that no session is necessary :: This opens the database to everyone.
- Tell the staff not to take breaks longer than half an hour :: The technology has to adapt.
- Restart the firewall every night :: This would end all other connections too.
= The old firewall had a timer of 8 hours. Nobody had written this down.
? Which rule do you add for C?
+ permit tcp any 203.0.113.10 443
- permit ip any 203.0.113.10 :: This would open every port of the server.
- permit tcp 198.51.100.44 any 443 :: Customers come from everywhere, not from one address.
- permit tcp 203.0.113.10 any 443 :: This is the opposite direction.
= Everyone, one server, one port.
? What was missing in the plan for the changeover?
+ A list of connections to be tested afterwards
- A faster internet line for the night :: None of the tickets is about speed.
- A second administrator of the same name :: Names do not help.
- The newest firmware for all switches :: They are not involved.
= Ten connections, tested at 22:00, would have found B and C before the staff did.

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
- Asymmetric methods can be broken easily :: They are used for the start.
- The law forbids it :: There is no such law.
- The keys would have to be secret on both sides :: One half is public.
= Asymmetric only for the start.
? What does forward secrecy achieve?
+ A key stolen later does not open old recordings
- Messages arrive before they can be intercepted by anyone :: Recording is always possible.
- The receiver remains unknown to the sender :: Anonymity is something else.
- Certificates no longer have to be renewed :: They expire as before.
= By ephemeral keys.

== keys-in-practice | Keys: agree, use, renew | 14
@goals
- Calculate a key exchange with small numbers
- Assess key lengths and lifetimes
- Recognise typical mistakes in the use of good algorithms
@terms
- Session key: key for one connection, then thrown away
- Nonce: number that is used only once with a key
- HMAC: fingerprint that only someone with the key can calculate
@theory
### Agreeing on a number in front of everyone
Diffie–Hellman with numbers that fit on a sheet of paper: public are p = 23 and g = 5.

1. A chooses 6 in secret and sends 5⁶ mod 23 = **8**.
2. B chooses 15 in secret and sends 5¹⁵ mod 23 = **19**.
3. A calculates 19⁶ mod 23 = **2**, and B calculates 8¹⁵ mod 23 = **2**.

A listener knows 23, 5, 8 and 19, but not the 2. With these small numbers they could try everything. With real sizes, no computer can.

::crypto kind=dh | Choose other secret numbers. Do both sides always get the same result?
### Fingerprints, with and without a key
::crypto kind=hash | Change a single letter. How much of the fingerprint changes?

A hash protects against *accidents*. Against an *attacker* it is not enough: whoever changes the file also calculates a new hash. So you need something the attacker does not have:

| Tool | Who can create it | Who can check it |
|---|---|---|
| Hash | everyone | everyone |
| **HMAC** | only those with the common key | only those with the common key |
| **Signature** | only the owner of the private key | everyone with the public key |
### How long, and for how long?
| Method | Strength comparable to | Assessment |
|---|---|---|
| AES-128 | 128 bits | sufficient |
| RSA 2048 | about 112 bits | still permitted, plan the replacement |
| RSA 3072 | about 128 bits | good, but slow |
| X25519, P-256 | about 128 bits | good and fast |

You cannot compare lengths between methods: 256 bits with elliptic curves correspond to 3072 bits with RSA.

And the shorter a key is used, the less is lost with it. VPN gateways therefore renew their keys every hour, TLS for each connection.
### Good algorithm, wrong use
- **Nonce used twice** with AES-GCM: an attacker can draw conclusions about both messages and even forge new ones.
- **Encrypted, but not checked**: then changes remain unnoticed. AEAD methods such as AES-GCM do both.
- **The same key on 500 devices**: one stolen camera opens all of them.
- **Private key sent by e-mail**: it then lies in two mailboxes and all backups. It should never leave the device on which it was created.
- **Invented yourself**: a cipher is good when thousands have tried in vain to break it.
@example 8,000 doors, one key
A manufacturer delivers door controllers with “AES-256 encryption, military grade”. During a test, someone buys a used device for €30 and reads out the memory: the key is identical in every device ever sold. AES-256 was never broken. It did not have to be. The question for each supplier is therefore not “which algorithm?”, but “who creates the key, where is it stored, and how do I change it?”
@check
? Why does a hash next to a download not protect against an attacker who controls the website?
+ They replace the file and the hash
- A hash can be calculated back into the file :: There is no way back.
- SHA-256 is no longer considered secure :: It is.
- Hashes only work with small files :: The size does not matter.
= Only a signature proves the origin.
? Which has about the same strength as RSA with 3072 bits?
+ X25519 with 256 bits
- RSA with 256 bits :: This can be broken on a PC within minutes.
- AES with 3072 bits :: This does not exist.
- SHA-1 with 160 bits :: It is a hash and outdated.
= Lengths are only comparable within the same method.
? Both partners calculate the HMAC with a common key. What can they *not* prove to a third person?
+ Which of the two has written it
- That the message has been changed :: They notice this at once.
- That they know the key :: The correct value shows this.
- That the value fits the message :: Anyone with the key can recalculate it.
= Both could have created it. A signature can only come from one.
? Where should the private key of a server be created?
+ On the server itself
- At the certificate authority :: Then it knows the secret of your server.
- On the administrator’s PC, and then sent by mail :: Each copy is a risk.
- On a website that offers this for free :: You would give your key to a stranger.
= Only the request with the public key leaves it.
@practice Calculate along | crypto kind=dh
Set the secret numbers to 3 for A and 5 for B.
?input Which number does A send?
+ 10
= 5³ = 125, and 125 mod 23 = 10.
?input Which common number do both get?
+ 19
= 20³ mod 23 and 10⁵ mod 23 give the same.
? Switch to “Hash values”. The two texts differ in one character. How many of the 256 bits are different?
+ About half
- One or two :: Then you could recognise similar texts.
- All of them :: Then the one could be calculated from the other.
= It looks as if both had been rolled with dice.

== challenge | Challenge: five promises | 11
@text
You compare offers for a remote maintenance system. The suppliers write:

| | Promise |
|---|---|
| A | “All passwords are stored encrypted with Base64.” |
| B | “TLS 1.3 with X25519, one key pair per device, created on the device.” |
| C | “AES-256. For your convenience, all devices use the same key.” |
| D | “Our own secret algorithm, which nobody knows.” |
| E | “Each firmware file comes with an MD5 value.” |
@quiz
? Which promise is convincing?
+ B
- A :: There is no key at all.
- C :: The algorithm is good, its use is not.
- D :: Secrecy of the method replaces no examination.
= Examined algorithms, and a key that never leaves its device.
? What is wrong with A?
+ Base64 can be reversed without a key
- Base64 is slower than AES :: Speed is not the point.
- Base64 only works with short passwords :: It works with any data.
- Base64 was replaced by Base128 :: This is not a successor.
= A different notation, nothing more.
? A single device of C is stolen. What is affected?
+ All devices of this supplier
- Only the stolen device :: The key is the same everywhere.
- Nothing, as AES-256 is unbroken :: Nobody needs to break it.
- Only connections on the day of the theft :: The key does not change.
= One key, one leak, all doors.
? What should E offer instead?
+ A signature that the device checks before installing
- SHA-256 values on the same website :: Whoever replaces the file replaces the value too.
- Two MD5 values instead of one :: Twice outdated.
- Firmware files packed with a password :: This does not prove the origin.
= Only the manufacturer can sign, everyone can check.
? Which question do you still ask supplier B?
+ How keys and algorithms are replaced in ten years’ time
- Why they do not use Base64 in addition :: It adds no security.
- Whether the key can be sent to you by mail :: It should never leave the device.
- Whether they can keep the algorithm secret :: Openness is an advantage.
= Devices outlive algorithms. An exchange has to be possible.

%% pki-tls | Certificates, PKI and TLS | Who vouches for whom?
== cryptography-for-networks/certificates-tls | Certificates, PKI and TLS settings | 14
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
- The root certificate on the server :: It has to be on the client.
- An A record for the name :: The connection has already been established.
- A cookie from the last visit :: It has nothing to do with the certificate.
= Browsers often help themselves, programs do not.
? A certificate has www.firm.test in the SAN. You open https://10.0.0.5. What happens?
+ Name error, as the address is not on the list
- It works without a warning, since DNS points to this address :: The browser compares what is in the address line.
- The certificate expires early, as it is used incorrectly :: The date does not change.
- TLS is switched off, and the page opens with HTTP :: There is no automatic fallback.
= The name in the address line is compared.
? What must you clarify before switching off TLS 1.0?
+ Which clients still use it
- Which colour the padlock has :: It is the same for all versions.
- How long the key of the root is :: It does not depend on the version.
- How high the TTL in the DNS is :: The name does not change.
= Otherwise old devices fail unexpectedly.

== trust-and-renewal | Trust, revocation and renewal | 14
@goals
- Predict which check fails with which message
- Decide between a public and your own CA
- Set up renewal so that nobody has to think of it
@terms
- Root store: list of CAs that a system trusts
- ACME: protocol by which a server gets and renews certificates itself
- CAA: DNS record that states which CA may issue for a domain
@theory
### Four questions before the first byte
::certcheck | Create each of the four error messages once. Which one depends on the client, and not on the server?

Two traps that even experienced people fall into:

- `*.firm.test` stands for **exactly one** part of the name. It fits `mail.firm.test`, but neither `firm.test` nor `a.b.firm.test`.
- The **clock** belongs to the check. A device whose battery is empty starts in the year 2000 and considers every certificate “not yet valid”.
### Public CA or your own?
| | Public CA | Your own CA |
|---|---|---|
| Trusted by | all devices | only those on which you install the root |
| Suitable for | websites, mail, guests | internal servers, device certificates, 802.1X |
| Effort | small | root offline, backup, documentation, succession |
| Note | every name appears in a public log | whoever steals the key can imitate any server |

The private key of the root CA belongs on a system without a network connection. Daily work is done by an *intermediate* CA, which can be replaced if something happens.

With a **CAA** record such as `firm.test. CAA 0 issue "letsencrypt.org"` you state which CA may issue for you.
### Revocation is weaker than you think
If a private key is stolen, you have the certificate **revoked**. But do clients ask? Many do not, or they continue if the list cannot be reached. This is why the periods of validity are becoming shorter: a stolen certificate that expires in a few weeks does less harm than one for two years.

So the order after a theft is: new **key** and new certificate, install, then revoke the old one, and find out how it was stolen.
### Renewal without people
1. A program on the server requests a certificate by **ACME** and proves control over the name: by a file on the web server or a DNS record.
2. It renews when two thirds of the period have passed.
3. It **reloads the service**. Without this step, the new file lies on the disk and the old one is delivered.
4. An independent monitor asks *over the network*: how many days are left?

Keep a list of devices that cannot do this: printers, controllers, old management interfaces. For them there is your own CA with a longer validity, or a proxy in front.
@example The clock in the basement
After a power cut, the heating controller no longer reports its values. In the log: “certificate not yet valid”. The technician of the manufacturer wants to replace the server certificate. It is valid, though, and all other devices work. On the controller, the clock says 1 January 2000: the buffer battery is flat, and NTP was blocked when the building network got its own VLAN. One firewall rule for UDP 123, one battery for €2. Nothing was wrong with the certificate.
@check
? A certificate is issued for `*.firm.test`. Which address does it fit?
+ `vpn.firm.test`
- `firm.test` :: The star needs exactly one part in front.
- `eu.vpn.firm.test` :: These are two parts.
- `vpn.firm.example` :: The ending is different.
= One star, one label.
? All clients work, only one reports “not yet valid”. What do you check first?
+ Its date and time
- The certificate on the server :: It works for everyone else.
- The root certificate of the CA :: Then the message would be “unknown issuer”.
- The DNS record of the server :: A wrong name gives a different message.
= One affected client, so look at the client.
?order The private key of a web server was stolen. What is the sensible order?
+ Create a new key and a new certificate
+ Install both and reload the service
+ Have the old certificate revoked
+ Find and close the leak
= A new certificate with the old key would be useless.
? Why does the key of the root CA belong on a system without a network?
+ Whoever has it can imitate every internal server
- It is too long to be transmitted :: It is a small file.
- It is needed every day and must be quickly at hand :: It is needed once every few years.
- The clients would otherwise download it :: They only need the certificate.
= And replacing the root on all devices is the most laborious of all tasks.
@practice Provoke the messages | certcheck
Start with the given values: everything is valid. Reset them before each question.
? Choose the certificate `*.firm.test` and call `firm.test`. What happens?
+ NAME_MISMATCH
- OK :: The star needs a part in front of the dot.
- UNKNOWN ISSUER :: The chain is complete.
- EXPIRED :: The date is not affected.
= So certificates usually contain both: `firm.test` and `*.firm.test`.
? The server does not send the intermediate certificate. Who notices it?
+ The program, but not the browser
- The browser, but not the program :: Try both clients.
- Both of them :: The browser helps itself.
- Neither of them :: Choose “Program, script”.
= That is why “it works in my browser” proves nothing.
? The clock of the client is one year slow. Does a new certificate help?
+ No, it would be even further in the future
- Yes, as a new one is valid for longer :: Its first day is later still.
- Yes, if it comes from another CA :: The CA does not change the clock.
= Correct the clock, and permit NTP.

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
- Tell them to ignore the warning, as you know that the server is genuine :: Next time they will also ignore a genuine attack.
- Send them the private key of your CA so that they can issue it themselves :: With it, they could imitate any of your servers.
- Switch the intranet to HTTP, as then no certificate is necessary :: Then everything can be read on the way.
= Never get people used to warnings.
? What do you change for B?
+ Configure the complete chain (server + intermediate)
- Buy a new certificate from another public CA :: It is genuine and valid.
- Install the root certificate on the web server :: The client has to know it, not the server.
- Extend the validity of the certificate by a year :: The date is not the problem.
= The certificate itself is fine.
? What do you do for C?
+ Issue a certificate that contains mail.firm.test
- Enter the name in the hosts file of the mail server :: The client checks the certificate, not the hosts file.
- Set the clock of the server back by a month :: The name is wrong, not the date.
- Use a key with twice the length :: It does not change the names.
= Or a wildcard *.firm.test.
? How do you prevent D in future?
+ Reload automatically after renewal and check over the network
- Renew two weeks earlier than before, so that there is more time :: The file was renewed in time, but not loaded.
- Buy certificates with a validity of several years :: Public CAs no longer issue them.
- Enter the date in the calendar of a colleague :: Until they are on holiday or retired.
= Check what is delivered, not what lies on the hard disk.

%% vpn | VPN between Sites: IPsec | Private paths across public networks.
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
- IKE :: It only negotiates and renews keys.
- AH :: It protects against changes, but encrypts nothing.
- GRE :: It only packs, without any protection.
= IKE only negotiates.
? The log says TS_UNACCEPTABLE. What do you compare?
+ The networks (traffic selectors) of both sides
- The pre-shared key, character by character :: Then it would say AUTHENTICATION_FAILED.
- The encryption algorithms of phase 1 :: Then it would say NO_PROPOSAL_CHOSEN.
- The MAC addresses of both gateways :: They play no part across the Internet.
= They must mirror each other.
? The tunnel is up, ping works, large downloads hang. What do you check?
+ MTU and MSS
- The pre-shared key :: With a wrong key there would be no tunnel.
- The DH group :: It is agreed before the tunnel is up.
- The DNS suffix :: The download has already started.
= ESP overhead.

== esp-and-faults | Inside the tunnel, and finding its faults | 14
@goals
- Calculate packet sizes and the MSS
- Explain NAT traversal and replay protection
- Search a tunnel fault phase by phase
@terms
- NAT-T: ESP is packed into UDP 4500 so that NAT can handle it
- Replay protection: a packet that arrives a second time is discarded
- DPD: Dead Peer Detection, “are you still there?”
@theory
### What does the packing weigh?
::tunnel mtu=1500 size=1500 | How large may a packet inside be? Then set the line to 1492, as with many DSL connections.

ESP in tunnel mode behind NAT, for a packet of 1,400 bytes:

| Part | Bytes |
|---|---|
| New IP header | 20 |
| UDP 4500 | 8 |
| ESP header and initialisation vector | 8 + 8 |
| Packet, padding, trailer | 1,404 |
| Check value | 16 |
| **Total** | **1,464** |

With a full 1,500 bytes inside, it would be 1,564: too much for the line. So the gateway has to fragment, discard, or **limit the MSS** beforehand, so that the hosts send smaller segments from the start. The last is the best.
### ESP has no ports
PAT distinguishes connections by their ports. ESP is a protocol of its own (number 50) and has none. So the gateways notice during IKE that there is a NAT in between, and change to **UDP 4500**. Small keepalive packets every 20 seconds keep the entry in the NAT table alive.

For the firewall in front of a VPN gateway this means: permit **UDP 500, UDP 4500 and ESP**. If ESP is forgotten, the tunnel is established, and no data gets through.
### Protection against repetition
Each ESP packet has a sequence number. The receiver keeps a window, often 64 packets: what has already arrived or is too old is discarded.

This is why **QoS after encryption** can do damage: voice packets overtake large data packets, which then arrive “too old” and are thrown away. Sign: the counter *replay drops* increases as soon as the line is busy. Solution: larger window, or separate tunnels for each class.
### Phase by phase
| Observation | Phase | Look at |
|---|---|---|
| no answer at all to UDP 500 | before IKE | address, firewall, route |
| `NO_PROPOSAL_CHOSEN` at the beginning | IKE_SA_INIT | algorithms, DH group |
| `AUTHENTICATION_FAILED` | IKE_AUTH | key, certificate, identity |
| `TS_UNACCEPTABLE` | child SA | networks on both sides |
| up, counter *encrypted* rises, *decrypted* stays at 0 | data | ESP blocked, or no way back |
| up, only large packets fail | data | MTU, MSS |

The two counters are the most useful tool of all: they show in which direction nothing arrives.
@example “The tunnel is green”
A branch reports that nothing works. Headquarters answers: “The tunnel is green.” Both are right. At headquarters the counters say: encrypted 41,200, decrypted 0. At the branch: encrypted 38,900, decrypted 0. Both send, neither receives. Since the change of provider there is a small router in front of the branch gateway that permits UDP 500 and nothing else. IKE gets through, ESP does not. With UDP 4500 permitted, data flow within one minute.
@check
? IKE succeeds, but no data arrives on either side. What has the firewall in between probably forgotten?
+ ESP or UDP 4500
- UDP 500 :: Then IKE would not succeed either.
- TCP 443 :: IPsec does not use it.
- ICMP :: Useful, but not needed for data.
= Negotiation and data take different ways.
? Why does a NAT router have difficulty with pure ESP?
+ ESP has no port numbers
- ESP packets have no IP address :: The outer header has two.
- ESP is encrypted, and NAT only accepts clear text :: The outer header is readable.
- ESP always needs a second public address :: NAT-T solves it with one.
= So it is packed into UDP.
? When the line is busy, the counter “replay drops” increases. What is the probable cause?
+ QoS has changed the order of the packets
- An attacker repeats packets whenever the line is busy :: Possible, but the connection with the load points elsewhere.
- The pre-shared key has expired :: Then nothing would work at all.
- The MSS is too small :: This only costs a little efficiency.
= Late packets fall out of the window.
? At A, “encrypted” rises and “decrypted” stays at 0. At B both rise. Where is the fault?
+ On the way from B to A
- On the way from A to B :: B is decrypting, so the packets arrive.
- In the negotiation of the keys :: Data would not flow at all.
- In the network behind B :: B receives answers from there and encrypts them.
= B sends, A receives nothing.
@practice Calculate the tunnel | tunnel mtu=1500 size=1500
Use the table of the tool.
?input MTU 1500. Which MSS fits for IPsec behind NAT?
+ 1398
= 1,438 bytes inside, minus 40 for IP and TCP. In practice you round down, for example to 1,360.
?input A DSL line has an MTU of 1492. How large may a packet in the WireGuard tunnel be?
+ 1432
= 1,492 − 60. The default of WireGuard is 1,420, so that it also fits with IPv6 outside.
? A packet of 1,400 bytes inside, line 1500. Which tunnels can carry it?
+ All three
- Only WireGuard :: Look at the column “Fits”.
- Only IPsec without NAT :: 1,464 bytes fit as well.
- None of them :: There are still more than 30 bytes left.
= An MTU of 1,400 inside is therefore a popular safe value.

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
- The space in the key :: This only shows during authentication.
- The missing NAT exemption :: This only shows when data flow.
- PFS :: It matches on both sides.
= No common proposal.
? Which DH group do you agree on?
+ 20
- 14 :: It is the weaker of the two.
- 2 :: Broken with today’s means.
- None :: Without DH there is no common key.
= Choose the stronger one if both support it.
? How do you correct the remote network on site B?
+ 10.1.0.0/24
- 10.2.0.0/16 :: This is B’s own side.
- 0.0.0.0/0 :: Then all traffic would go into the tunnel.
- 10.1.0.0/8 :: A says /24, so B has to say /24, too.
= Exactly mirrored.
? The tunnel is up. Packets from A arrive in network B, replies do not reach A. What happens to them?
+ B translates the source to its public address, so they do not match the tunnel
- B encrypts them twice, so that A cannot read them with its key any more :: Each packet passes through the tunnel once.
- They are too large for the line and are discarded on the way to A :: This would only affect large packets.
- A rejects the key of B, since it only trusts its own side :: The tunnel is up, so both trust each other.
= That is why the NAT exemption is missing there.
? After the repair, small files work, large ones hang. What is still missing?
+ Limiting the MSS to about 1,360
- A new pre-shared key on both sides :: The tunnel is up.
- A stronger DH group :: It does not change the packet size.
- A second tunnel for large files :: It would have the same limit.
= The fifth, invisible difference: MTU.

%% vpn-remote-access | Remote Access: TLS VPN and WireGuard | One device, somewhere in the world.
== vpn/vpn-design | TLS VPN, WireGuard, sites and remote access | 13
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
- WireGuard on UDP 51820 :: UDP is blocked there.
- IPsec with ESP :: Neither UDP 500 nor ESP gets through.
- GRE :: It is a protocol of its own, without ports.
= It looks like ordinary web traffic.
?input How many tunnels does a full mesh between 8 sites need?
+ 28
= 8 × 7 / 2.
? What is the disadvantage of split tunnelling?
+ The device is connected to the Internet, unfiltered, and the company network simultaneously
- All video conferences have to take the detour through the company and become slower :: This is the disadvantage of the full tunnel.
- The company needs considerably more bandwidth for all its employees :: It needs less.
- Internal names can no longer be resolved by DNS under any circumstances :: They can, if the queries go through the tunnel.
= Convenience versus control.

== wireguard | WireGuard, line by line | 13
@goals
- Write and read a WireGuard configuration
- Explain the two roles of AllowedIPs
- Find faults although the other side remains silent
@terms
- Peer: partner, identified only by its public key
- AllowedIPs: addresses that belong to a peer, for sending and for receiving
- Roaming: changing the network without a new login
@theory
### Two sides, four keys
::seq id=wireguard | First with a known key, then with an unknown one. Finally let the laptop change the network.

Each side creates a key pair and gives **only the public key** to the other:

```
# Gateway                              # Laptop
[Interface]                            [Interface]
PrivateKey = <gateway, secret>         PrivateKey = <laptop, secret>
Address    = 10.99.0.1/24              Address    = 10.99.0.2/32
ListenPort = 51820                     DNS        = 10.1.0.53

[Peer]                                 [Peer]
PublicKey  = <laptop, public>          PublicKey  = <gateway, public>
AllowedIPs = 10.99.0.2/32              AllowedIPs = 10.99.0.0/24, 10.1.0.0/16
                                       Endpoint   = vpn.firm.test:51820
                                       PersistentKeepalive = 25
```

There is no user name, no list of algorithms, no phase 1 and 2. This is why there is so little that can be set incorrectly.
### AllowedIPs is two things at once
- **When sending, a routing table**: “packets to 10.1.0.0/16 belong to this peer”.
- **When receiving, a filter**: “only these sender addresses are accepted from this peer”.

On the gateway, therefore, each laptop gets exactly **one address with /32**. If you write 10.99.0.0/24 for two laptops, the last entry wins, and the first laptop becomes silent.

On the laptop, `0.0.0.0/0, ::/0` means full tunnel. If you forget `::/0`, IPv6 traffic bypasses the tunnel.
### Silence is part of the design
WireGuard does not answer to anything that it does not recognise. Good against scans, tiresome when troubleshooting. Look at `wg show`:

| `wg show` says | Meaning |
|---|---|
| no `latest handshake` | wrong key, wrong endpoint, or UDP blocked |
| handshake 40 s ago, received 0 B | the tunnel works, the way back behind the gateway is missing |
| handshake 3 h ago | nobody has sent anything since: normal |

Behind the gateway two things are often missing: IP forwarding, and a route in the company network back to 10.99.0.0/24.
### What WireGuard leaves to you
It only answers the question “which device?”. It does not know people, second factors, expiry dates or groups. For a few administrators or the link between two sites, this is enough. For 300 employees you need a product that adds login, MFA and distribution of keys, and a process: who removes the key if a laptop is lost, and how fast?
@example Two laptops take turns
Two technicians share a configuration file, “because it was quicker”. When one is travelling, everything works. When both are online, the connection jumps: the gateway remembers only *one* address per key, always that of whoever sent last. Both have a tunnel for a few seconds and then none. In the log there is no error, as from the point of view of the gateway one device is moving very quickly. One key per device, and the haunting is over.
@check
? On the gateway, two laptops are entered with AllowedIPs 10.99.0.0/24 each. What happens?
+ Only the one entered last receives answers
- Both work, as the keys are different :: The gateway must decide to whom it sends a packet.
- The gateway shares the packets evenly :: There is no such distribution.
- Both lose their keys :: The keys are not affected.
= An address can only belong to one peer. Use /32.
? `wg show` lists no handshake at all. What can you rule out?
+ A missing route behind the gateway
- A wrong public key :: This is precisely how it shows.
- A blocked UDP port :: Then the handshake does not arrive.
- A wrong address for the gateway :: Then the packets go elsewhere.
= It only matters once the tunnel is up.
? What is PersistentKeepalive = 25 good for?
+ The entry in the NAT router stays open
- The keys are exchanged every 25 seconds :: They are renewed every two minutes, when there is traffic.
- The tunnel ends after 25 minutes of silence :: It never ends.
- At most 25 devices can log in :: There is no such limit.
= Otherwise nobody could reach the laptop from the office after a minute of silence.
? A laptop has been stolen. What do you do first?
+ Delete its key on the gateway
- Change the port of the gateway :: The laptop’s owner would be locked out, and so would everyone else.
- Wait for the key to expire :: WireGuard keys do not expire by themselves.
- Change the password of the user :: Important too, but WireGuard does not ask for it.
= One block in the configuration, effective immediately.

== challenge | Challenge: three people without access | 12
@text
The WireGuard gateway of a planning office: company network 10.8.0.0/16, tunnel network 10.99.0.0/24. Three reports on the same morning:

```
# on the gateway: wg show
peer: aX3…  (LENA)   endpoint: 198.51.100.20:41000  allowed ips: 10.99.0.11/32  latest handshake: 12 s ago   received 41 KiB, sent 0 B
peer: kP7…  (OMAR)   endpoint: (none)               allowed ips: 10.99.0.12/32
peer: vT2…  (MIA)    endpoint: 203.0.113.77:5100    allowed ips: 10.99.0.13/32  latest handshake: 31 s ago   received 9 MiB, sent 12 MiB
```

LENA was added yesterday; in the company network there is a route for 10.99.0.0/29 to the gateway. OMAR has a new laptop since today. MIA works at home with the network 10.8.0.0/24 and reaches everything except the file server 10.8.0.20.
@quiz
? Why does LENA receive no answers?
+ 10.99.0.11 is outside 10.99.0.0/29
- Her key is unknown to the gateway since yesterday :: Then there would be no handshake.
- Her provider blocks UDP :: 41 KiB have arrived.
- Her AllowedIPs are wrong :: The gateway accepts her packets.
= /29 ends at .7. The route has to cover the whole tunnel network.
? What has been forgotten for OMAR?
+ The public key of the new laptop
- An IP address in the tunnel network :: It is in the list.
- The permission to ping the gateway :: WireGuard does not need it.
- A restart of the gateway :: The configuration applies immediately.
= A new device has a new key. The old entry can be removed.
? Why does MIA reach everything except 10.8.0.20?
+ This address is in her home network for her PC
- The file server blocks all VPN users :: The others would have complained.
- Her tunnel is too slow for files :: 12 MiB have got through.
- Her key is only valid for some addresses :: The gateway lets her send to every destination.
= 10.8.0.0/24 is more specific than 10.8.0.0/16, so the packet stays at home.
? What solves MIA’s problem permanently?
+ Another address range at home
- A second VPN inside the first one :: The address remains ambiguous.
- A longer key for her laptop :: It has nothing to do with the address.
- A shorter keepalive interval :: The tunnel is up.
= Companies should avoid ranges that are common at home. A route for 10.8.0.20/32 into the tunnel helps in the short term.
? OMAR sends you his configuration file with the line PrivateKey by mail, “so that it is quicker”. What do you do?
+ Have him create a new pair and only send the public key
- Enter the key quickly and then delete the mail :: It is still in his mailbox, on the servers and in the backups.
- Enter the private key on the gateway :: Only the public key belongs there.
- Forward it to all technicians as a template :: Then all would have the same key.
= A private key that has been sent is no longer private.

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
- DHCP and DNS, so that the PC can already get an address :: Only in the low-impact phase, if you permit it.
- HTTP to the login page :: This is a portal, not 802.1X.
- Everything for the first minute :: The port is closed from the start.
= The login itself, nothing else.
? What is monitor mode good for?
+ It shows who would fail without excluding anyone
- It records the passwords of all employees for a later comparison :: Passwords are not recorded.
- It makes the login faster :: The process is the same.
- It replaces the RADIUS server :: It needs one.
= Find the forgotten devices beforehand.
? The RADIUS servers are down. What should have been defined?
+ Which restricted network ports receive in this case
- That all ports shut down and only the manufacturer can open them again :: Then the whole company stands still.
- That a new SSID is set up :: This concerns Wi-Fi and also needs RADIUS.
- Nothing, as two servers never fail :: Together they have a path, a power supply and a certificate.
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
- As secure as a certificate, since every MAC address exists only once :: It can be set freely on any laptop.
- Secure, provided the list is long enough :: The length helps the attacker rather.
- Secure in connection with WPA3 :: We are dealing with a cable here.
= Therefore only into a narrow network.
? A laptop has not been updated for months. What does posture assessment do?
+ It gets into a quarantine network with access to updates
- Its hard disk is deleted so that no damage can occur :: It is to be repaired, not destroyed.
- It gets a new MAC address :: This does not install any updates.
- It is let in, and nobody is informed :: Then the check would be superfluous.
= With an understandable explanation for the user.
? Which rights does a device in the printer VLAN need?
+ Contact with the print server, and little else
- Access to all servers, because documents can come from anywhere :: The print server collects them.
- The Internet and all PCs :: Then a false printer would have a free choice.
- Administrator rights in the directory :: A printer manages nothing.
= Then imitating it is hardly worthwhile.
@lab camera-island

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
- Which colour the sockets on this floor have :: They do not tell you who is connected.
- Who set the time clock :: It is known, just not with 802.1X.
- How much bandwidth the cameras need :: This is not urgent.
= Unknown and unexplained: go and look.
? What do you do with the 2 PCs and 3 telephones?
+ Renew certificates and firmware before the next phase
- Exclude them, as then the people affected will report by themselves :: Monitor mode exists in order to avoid precisely this.
- Admit all five by MAC address permanently :: An exception for devices that can do better.
- Switch off 802.1X on the floor :: Because of five devices out of 80?
= That is what monitor mode is for.
? How are the time clock and cameras admitted?
+ MAB, each into its own narrow VLAN, bound to the port
- In the office VLAN, as they are also company property after all :: Then an imitated camera reaches every PC.
- In the guest VLAN :: From there they do not reach their server.
- By an open port without any check :: Then anyone can use this socket.
= Only the partners they need.
? Which port setting do the PCs behind telephones need?
+ Two separate logins: voice and data (multi-domain)
- One login by the telephone, which then also applies to the PC :: Then a telephone opens the door to any device.
- A trunk without a login :: This would be open to everyone.
- Port security with exactly one MAC address :: There are two devices.
= Otherwise the telephone would open the port for any device.
? And the meeting room?
+ Without a valid login, assign the guest VLAN
- Closed for ever, as strangers go in and out there :: Then nobody can work in it.
- Office VLAN, since guests are friendly :: Their laptop may still be infected.
- Server VLAN, for the projector :: It has no business there.
= Employees with a certificate get their usual network, everyone else the Internet.

%% wireless-dns-mail-security | Wi-Fi, DNS and Mail under Attack | Three services through which most attacks begin.
== wireless-threats | Protecting what goes through walls | 13
@goals
- Assess the security methods of Wi-Fi
- Recognise an evil twin and prevent its success
- Separate guests, staff and devices
@terms
- SAE: key exchange of WPA3; recordings cannot be used for guessing
- Evil twin: foreign access point with your network name
- PMF: Protected Management Frames, forged logoffs no longer work
@theory
### The cable ends at the wall, the radio signal does not
Anyone in the car park can record your Wi-Fi. What they can do with it depends on the method:

| Method | What can a listener do? | Assessment |
|---|---|---|
| Open | read everything that is not encrypted by TLS | only with OWE or for guests |
| WEP, WPA with TKIP | break it within minutes | switch off |
| WPA2-Personal | record a login, then guess at home, millions of attempts per second | only with a long passphrase |
| WPA3-Personal | one guess per attempt, and only on site | good |
| WPA2/3-Enterprise | there is no common password | right for companies |

With a common password, one departure is enough: whoever leaves takes it along. *Enterprise* with certificates knows individual people and devices.
### The twin with the same name
A device joins networks whose **name** it knows. The name proves nothing. An attacker sets up an access point called `FIRM-WLAN` with a stronger signal, and sends forged logoff frames so that devices search anew.

What stops it:

- **EAP-TLS, with the server certificate checked**: the device only hands over its proof to the genuine RADIUS server. If this check is switched off, PEAP gives the password hash to any twin.
- **PMF** (obligatory with WPA3): forged logoffs are discarded.
- **Detection**: your own access points report foreign ones that use your name.
- And on the device: delete old open networks. They are the easiest bait.
### Few names, many networks
Every additional SSID costs airtime. Three are enough: staff, guests, devices. RADIUS distributes the staff to further VLANs. In the guest network, **client isolation** belongs switched on, and the way leads straight to the Internet.

Hiding the SSID or filtering MAC addresses stops nobody: both are transmitted in clear text.

How radio, channels and roaming work is dealt with in the module *Wireless Networking*.
@example The password on the reception desk
A law firm has one Wi-Fi for everyone. The password hangs at reception, for the clients. The same network contains the file server. A tester sits down in the café opposite, types the password from a photo on a rating portal, and sees the folder “Divorces 2026”. The repair costs nothing: a second SSID for guests in its own VLAN with client isolation, and for the staff WPA3-Enterprise by means of the existing directory.
@check
? Why is a short password with WPA2-Personal dangerous?
+ A recorded login can be used for guessing at home
- It is transmitted in clear text when logging in :: It is never transmitted.
- The access point displays it to all devices in range of its signal :: It does not.
- It makes the range of the network larger :: The password does not influence the signal.
= Without any contact with your network, at full computing power.
? What prevents an evil twin from getting usable login data?
+ The device checks the certificate of the RADIUS server
- The name of the network is hidden and known only to the staff :: It can be read in every connection.
- Only registered MAC addresses may join :: The twin accepts all.
- The signal of your own access points is set as strong as possible :: The attacker can sit closer.
= The twin does not own the private key.
? An employee leaves the company. With which method is there nothing to change on all other devices?
+ WPA3-Enterprise
- WPA3-Personal :: The common password goes along.
- WPA2-Personal with MAC filter :: The password remains known, and MAC addresses can be imitated.
- A hidden SSID with a password :: The hiding place is known too.
= You block one account.

== dns-and-mail | The name and the letter | 14
@goals
- Use DNS as a protective filter and as a source of evidence
- Explain what SPF, DKIM and DMARC prove, and what they do not
- Stop a fraudulent payment order
@terms
- Phishing: deceptive message that is meant to elicit data or a click
- DNS tunnelling: data hidden in the names that are queried
- DMARC: published instruction on what happens to mail that is not proved genuine
@theory
### The telephone directory as a guard
Almost every attack asks for a name at some point. So your own resolver is a good place to look and to stop:

- **Filter**: known malicious names receive no answer.
- **Log**: who asked for what, when? After an incident this is the quickest way to find further victims.
- **Nothing past it**: the firewall permits port 53 only for the resolver, and blocks known public DoH servers for managed devices.

Conspicuous patterns:

| Query | Suspicion |
|---|---|
| `a9f3c0…7be1.t.example` by the thousand | data leaves in the names (tunnel) |
| `xkqjzv.example`, `pwtrbn.example`, almost all NXDOMAIN | malware is trying out calculated names |
| domain registered yesterday | often phishing |
### Who may write in your name?
SMTP believes every sender. Three DNS records change this:

| | Proves | Gap |
|---|---|---|
| **SPF** | this server may send for the domain | breaks when mail is forwarded |
| **DKIM** | the mail was signed by the domain and not changed | says nothing about the visible sender |
| **DMARC** | one of the two belongs to the *visible* sender; otherwise reject | only protects the exact domain |

Start with `p=none` and read the reports for some weeks: which newsletter service, which ticket system sends in your name? Then `quarantine`, and finally `reject`. The step-by-step set-up is in the module *DNS*.
### What no record can prove
An attacker registers `firm-invoices.example`, with flawless SPF, DKIM and DMARC. Technically everything is genuine, just not *you*. Or they use the real mailbox of a supplier whose password was stolen.

Against this, only technology **and** a rule help:

- phishing-resistant login (passkey): the stolen password alone is worthless
- a marking “external” in the mail program
- **new bank details only after a call to the number already known**, never to the one in the mail
- a button “report”, and thanks for every report, including the wrong ones
@example 38,000 euros and one letter
An invoice arrives, as every month, from the supplier, with the usual logo. Only the account is new, “owing to a change of bank”. Sender: `kaya-metaI.example`, with a capital *i* in place of the *l*. SPF and DKIM: passed. The accountant remembers the rule and dials the number from last year’s contract. “We have not changed our bank.” Loss: a call of two minutes. In the neighbouring town, a company with a better mail filter, but without the rule, paid.
@check
? A PC sends 4,000 queries an hour of the kind `9f2ab…c41.x.example`. What is probably happening?
+ Data is being smuggled out in the names
- The DNS cache of the PC is too large :: Then it would ask less often.
- The browser opens many pages of the same provider at the same time :: It does not invent random names.
- The time server cannot be reached :: NTP does not use such names.
= Long, random and always new: no cache helps, and this is intended.
? A mail passes SPF, DKIM and DMARC. What is proved by this?
+ It comes from the domain that is displayed
- Its content is true and the attachment is harmless :: Nobody has checked this.
- The sender is a known business partner :: The domain may have been registered yesterday.
- The mailbox was not taken over by anyone :: Then it would pass as well.
= Genuine is not the same as trustworthy.
?order How do you introduce DMARC?
+ p=none and collect reports
+ Set up SPF and DKIM for all legitimate senders
+ p=quarantine
+ p=reject
= Whoever starts with reject loses their own newsletters.
? An invoice contains new bank details. What do you do?
+ Call the number you already had
- Reply to the mail and ask for confirmation :: The attacker will gladly confirm.
- Call the number given in the invoice :: It belongs to whoever wrote it.
- Pay, as the mail has passed all technical checks :: They do not check the account.
= A second path that the attacker does not control.
@practice Follow a mail | seq id=smtp
Play the sequence with a listed and an unlisted server.
? Who checks whether the sending server is authorised?
+ The server of the recipient
- The mail program of the sender :: It only hands over the message.
- The DNS server :: It only delivers the records.
= So the protection only works if the other side checks as well.
? The server is not listed. What happens to the message?
+ It is rejected or marked
- It is delivered with the normal priority :: Look at the last step.
- It is sent back to the DNS server :: It does not handle mail.
= Which of the two is decided by your DMARC record.

== challenge | Challenge: one Monday, three reports | 12
@text
Three reports at a company with 80 employees:

```
1  Wi-Fi monitoring:  SSID "FIRM-WLAN" seen on BSSID 02:1a:..:07, not one of ours, signal near the canteen
                      11 clients: deauthentication frames, 320 per minute
2  DNS log:           10.4.2.33  ->  login-firm.example   (registered 1 day ago)   1 query, 08:52
                      10.4.2.33  ->  q7d1...e0.cdn-x.example   2,900 queries since 09:10
3  Accounting:        "Mail from the managing director: please transfer 24,500 euros today, confidential."
                      From: m.director@firm.example   SPF: fail   DKIM: none   DMARC: fail (p=none)
```
@quiz
?match What is behind it?
+ 1 -> Evil twin
+ 2 -> Phishing, then DNS tunnelling
+ 3 -> Forged sender
= Three different entrances, all before ten in the morning.
? What do you deal with first?
+ Isolate 10.4.2.33
- Write a circular about passwords :: Later. Data is leaving right now.
- Rename the company Wi-Fi :: The twin simply takes over the new name.
- Ask the managing director about the transfer :: Important, but nothing has been paid yet.
= Here damage is being done at this very moment.
? Why did the forged mail reach the accountant although all checks failed?
+ The DMARC record only says “none”
- SPF and DKIM do not work with one’s own domain :: They were made for it.
- The mail was encrypted, so nothing could be checked :: The results are stated in the log.
- The accountant has switched off the filter :: The server decides before that.
= “none” means: report, but deliver. It is time for the next stage.
? What makes report 1 harmless for the devices of the company?
+ PMF and a checked server certificate
- A longer name for the network :: It is copied just as quickly.
- More access points near the canteen :: The attacker then simply moves.
- A list of permitted MAC addresses :: The twin does not check any.
= The logoffs bounce off, and nobody hands over a proof.
? How do you find out whether others have fallen for report 2?
+ Search for both names in the DNS log
- Wait until someone reports it :: The first one did not report it either.
- Restart all PCs :: This destroys traces.
- Delete the DNS log so that it becomes clearer :: It is your most important evidence.
= One search, and you have all affected PCs.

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
::alarms events=1000000 attacks=10 noise=0.1 | First improve the detection to 100 %. Then lower the false alarms to 0.01 %. Which of the two helps?
@example The alarm that had already been there
After a break-in at a retail chain, it turned out that the detection system had raised the alarm on the first day, and on the following ones. The message stood between 11,000 others of the same week, marked “medium”. It was not the technology that failed. It had been set in such a way that nobody could hear it.
@check
? Which method can recognise a completely unknown attack?
+ Anomaly detection
- Signature detection :: It needs a known pattern.
- Neither of the two :: Unusual behaviour can be noticed without a pattern.
- Both equally well :: Signatures overlook what is new.
= It has no pattern, but it is noticeable.
?input 500,000 harmless events a day, false alarm rate 0.2 %. How many false alarms per day?
+ 1000
+ 1,000
= 500,000 × 0.002.
? What is the main risk of an IPS in the path?
+ False alarms block legitimate traffic
- It overlooks more attacks than an IDS at a mirror port :: Both use the same detection.
- It cannot write any logs :: It can.
- It needs a mirror port :: This is what an IDS needs.
= Hence activate blocking cautiously.
@practice Turn the knobs | alarms events=1000000 attacks=10 noise=0.1
Start with the given values: about 1 % of the alarms are genuine.
? Set the detection to 100 %. What happens to this 1 %?
+ Practically nothing
- It rises to 100 % :: The false alarms are still there.
- It doubles :: From 9.9 to 10 genuine alarms.
- It falls to zero :: More is detected, not less.
= You already had almost all of the attacks.
?input Back to 99 %. Set the false alarms to 0.01 %. What percentage of the alarms is now genuine? Round to whole numbers.
+ 9
= One tenth of the noise, nine times the value of each alarm.
? What does this mean for your daily work?
+ First reduce the noise, then look for more detection
- First buy a system with a higher detection rate, then hire people for the alarms :: They would read a thousand false alarms a day.
- Ignore all alarms, as they are probably false anyway :: Ten of them are not.
= Each alarm must be worth reading.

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
- Outside the firewall :: There you only see the background noise of the Internet.
- In the guest network :: There is nothing to be stolen there.
- At the busiest printer of the house :: It sees print jobs.
= There, an attacker’s movement becomes visible.
? What can be recognised in encrypted traffic? Choose all that apply.
+ Destination and amount of data
+ Server name in the handshake
+ Regular rhythm of contacts
- The content of the messages
= Metadata says a great deal.
? The in-house scanner causes 60 % of the messages. What is the right exception?
+ Its source address for the rules concerned, with a date
- Switch off all rules for port scans, as they are usually harmless :: Then you would also overlook the infected PC.
- Its entire subnet for ever :: There are other devices in it.
- Reduce the severity of everything to “low” :: Then the important things are lost too.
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
- A user who has installed an unusually large number of programs and updates them all at the same time :: This does not explain a login at 03:12.
- The vulnerability scanner at work, which reaches many systems for its tests :: It has the address 10.0.9.9.
- A defective network card that sends packets to random destinations :: It does not log in as an administrator.
= Five weak messages together are one strong one.
? What do you do with message 2?
+ Switch the rule off: the web server is Linux, IIS is not used
- Block all addresses of the Internet that have ever triggered this message before :: New ones are added every minute.
- Increase its severity, as 840 is a high number :: The number says nothing about the danger.
- Install IIS so that the rule fits :: Please do not.
= Not relevant.
? And with message 1?
+ Exception for 10.0.9.9 only; everything else stays high
- Switch off completely, as 99.9 % come from your own scanner :: The remaining two are the important ones.
- Leave it as it is, and read 2,900 messages a day :: After a week nobody will do this.
- Exception for 10.0.0.0/8 :: This is your whole company.
= Otherwise you would overlook 10.0.4.71.
? What is the right treatment of message 3?
+ Not an exception but a repair: convert the monitoring to SNMPv3
- Suppress the message for ever, since the monitoring is a legitimate system :: The community can still be read along.
- Change the community to “private” :: This is the second-best-known one in the world.
- Switch off the monitoring :: Then you are blind.
= The alarm is right, even though it is not an attack.
? How do you change message 4?
+ Threshold: many failures per account or per source in a short time
- Switch it off, as people mistype their passwords all the time and this is harmless :: Then you overlook guessing attacks.
- Report each one immediately by telephone :: 610 calls a day.
- Only report at night :: Attackers also work during the day.
= Typing errors are normal.

%% device-hardening | Hardening Network Devices | Protect the protectors.
== secure-management | Secure management | 36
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
- Five lines are too few for a company with more than five administrators :: Five at the same time are enough.
- Telnet is slower than SSH :: This is hardly noticeable.
- vty lines do not exist on switches :: They do.
= SSH only.
? What does access-class 99 in on the vty lines do?
+ It permits logins only from the addresses in list 99
- It blocks port 99 for all devices that are connected to the switch :: 99 is the number of the list.
- It encrypts the session with 99 bits :: SSH takes care of this.
- It permits at most 99 logins :: The list contains addresses.
= Management only from the management network.
? What does out-of-band management help with?
+ Reaching devices if the production network has failed
- Saving electricity, as fewer ports are in use at the same time :: It requires additional ones.
- Opening web pages faster :: Users do not use it.
- Creating more than 4,094 VLANs :: This does not change the limit.
= An independent path.

@lab cli-harden-router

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
- Overloading the internet line by the downloads of users :: QoS takes care of this.
- Loops in the switching network :: Spanning Tree prevents these.
- Logins with a wrong password :: These are checked by AAA.
= Limits per type of traffic.
? How do you detect configuration drift?
+ By automatic comparison with the baseline
- By asking users whether anything has changed recently :: They notice only failures.
- By a restart every night :: It loads the same configuration.
- By measuring the CPU load :: A wrong rule costs no computing time.
= Every night, with a message.
? A critical gap is being exploited worldwide and affects your VPN gateway. How fast do you act?
+ Within a very few days, better the same day
- In the next maintenance window, in about six weeks :: By then, everyone who looks for it has found it.
- With the next replacement of the hardware :: This can take years.
- As soon as somebody complains :: Intruders do not complain.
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
- “hostname Switch” in the first line :: Inconvenient, but not dangerous.
- “logging buffered 4096” :: Too little, but not a hole.
- “description uplink” :: A description is even useful.
= Anyone gets in without a password.
? What is dangerous about “community public RW”?
+ Anyone can change the configuration by SNMP
- Anyone can read the host name :: This would be RO, and much more would be readable.
- It slows down the switch considerably :: SNMP hardly causes any load.
- Nothing, as it is the default setting :: This is precisely why everyone knows it.
= RW = read-write, with the best-known community in the world.
? How do you correct the user ports?
+ switchport mode access, switchport nonegotiate, spanning-tree bpduguard enable
- switchport mode trunk, switchport trunk allowed vlan all, no spanning-tree portfast :: Then every PC gets all VLANs.
- shutdown for all 24 ports :: Secure, but nobody can work.
- no spanning-tree on all ports :: One loop, and the floor stands still.
= Otherwise a PC can negotiate a trunk.
? In which order do you proceed in order not to lock yourself out?
+ Set up and test SSH with a new login in a second session, then remove Telnet and “no login”
- First remove Telnet and “no login” from the vty lines, then set up SSH and create the new login in the same session :: If the connection breaks off in between, you are locked out.
- Delete the configuration and restart the switch :: Then you need the console cable.
- Change everything in one go without testing :: One typing error is enough.
= Always keep the old session open until the new one works.
? How many baseline items are violated?
+ All ten
- Three :: Count once more, line by line.
- Five :: Also look at what is missing.
- None :: Start with “no login”.
= SSH, login, secrets, SNMP, web, ports, native VLAN, logging/NTP, management network, name.
? What do you do so that the next switch does not arrive in the same way?
+ Create a template that is applied automatically before commissioning
- Remember the ten points well and check them by heart at each installation :: Until you are on holiday.
- Buy switches of another brand :: They also have default settings.
- Write a longer list :: Nobody reads it during installation.
= Prevention instead of repair.

%% vulnerability-management | Vulnerability Management | Too many gaps, too little time.
== finding-and-rating | Finding gaps and putting them in order | 14
@goals
- Keep an inventory as the basis of everything
- Distinguish severity from urgency
- Assess the limits of a scanner
@terms
- CVE: worldwide number of a known gap
- CVSS: severity from 0 to 10, without regard to your network
- KEV: list of gaps that are demonstrably being exploited
- EPSS: probability that a gap will be exploited within 30 days
@theory
### You cannot patch what you do not know
Before every scan there is a list: device, location, software version, **person responsible**, end of support. It comes from several sources: DHCP, switch tables, management system, purchasing. What appears in the network and not in the list is the first finding.
### What a scanner sees
| | From outside, without login | With login |
|---|---|---|
| Sees | open ports, versions in the banner | all installed packages and settings |
| Errors | many: the banner says 2.4.6, although the gap has long been closed | few |
| Shows | the view of an attacker | the real state |

The reason for the false hits: Linux distributions often close a gap *without* raising the version number (backport). So check before you raise the alarm.

Scan only your own systems, announce it, start with a small group, and leave out OT: controllers may crash.
### Severity is not urgency
A scan of a medium-sized company quickly delivers 5,000 findings. Whoever works through them by CVSS patches an isolated milling machine first. Four questions are better than one number:

1. Is the gap being **exploited** (KEV, high EPSS)?
2. From where can it be **reached**?
3. What **hangs on it**?
4. How **severe** is it (CVSS)?

::vulnrank by=score | Compare both orders. Then connect the milling machine to the Internet.
@example 9.8 in the cellar, 7.5 at the door
A hospital works strictly by CVSS: “first everything above 9”. For three weeks the team updates 140 internal test servers. Number 141 in the list, with a 7.5, is the VPN gateway. The gap has been on the KEV list for 16 days. On day 19, somebody is inside. Since then the first column of the table has been called “exploited and reachable?”, and only the fourth one “score”.
@check
? The scanner reports an old Apache version on a fully updated Linux server. What is probable?
+ The gap was closed without a new version number
- The update has destroyed the web server :: It answers the scanner.
- An attacker has installed the old version again over the weekend :: Possible, but the other explanation is an everyday one.
- The scanner was configured for Windows :: It has recognised Apache.
= Check the package version on the server itself.
? Which finding comes first?
+ CVSS 7.5, on the Internet, listed in KEV
- CVSS 9.8, in a laboratory network without a connection :: Nobody gets there.
- CVSS 8.8, internal, no known exploitation :: Next maintenance window.
- CVSS 5.0, on the Internet, no known exploitation :: It can be planned.
= Reachable by everyone and already in use.
? What does CVSS not know?
+ How your network is built
- How difficult the gap is to exploit :: This is part of the score.
- Whether a login is necessary for it :: This is also taken into account.
- Which protection goals are affected :: Confidentiality, integrity and availability are included.
= You have to add this yourself.
@practice Two orders | vulnrank by=score
Seven findings. Compare both kinds of sorting.
? Sorted by score alone: in which place is the VPN gateway?
+ In fifth place
- In first place :: It is there when sorted by risk.
- In second place :: The test server is there.
- In last place :: The canteen display is there.
= Four less urgent systems would be patched before it.
? Choose the second order and set finding A (milling machine) to “Internet”. What happens?
+ From “plan” to “this week”
- Nothing, as the score remains at 9.8 :: Look at the last column.
- It disappears from the list :: It becomes more urgent.
- It moves to the last place :: The opposite is the case.
= The best patch for this machine is that nobody can reach it.
?input Restore the original. How many findings are to be dealt with “this week”?
+ 2
= Web shop and file server.

== patching | Patching without standing still | 13
@goals
- Carry out an update with a way back
- Bridge the time until the patch
- Measure whether the process works
@terms
- Workaround: temporary measure that makes exploitation more difficult
- Rollback: return to the previous state
- Maintenance window: agreed time for interruptions
@theory
### The same procedure every time
1. **Read** the release notes: what changes besides the gap?
2. **Save** the configuration and the current firmware, in a place outside the device.
3. **Test** on one device that hurts the least.
4. **Compare before and after**: neighbours, routes, interfaces, number of MAC addresses, ten important connections.
5. **Stop criterion**: “if the branch is not back at 23:30, we go back.” Decide this before, not at 23:45.
6. Redundant pairs: first the standby, switch over, then the other.
### If there is no patch yet
Between the announcement and the patch often lie days, and between the patch and the first attack sometimes only hours. You still have possibilities:

| Measure | Example |
|---|---|
| Switch off the function | web interface of the gateway off |
| Limit who can reach it | management only from 10.250.0.0/24 |
| Filter the attack | IPS signature, WAF rule |
| Look more closely | logs of this device, every day |

A workaround has an expiry date. Otherwise it stays, and everyone believes the gap is closed.
### Patched is not the same as clean
If a gap was already being exploited before you closed it, someone may be inside. The patch locks the door behind them. So with every gap on the KEV list ask a second question: **are there traces?** Unknown accounts, changed configuration, connections to foreign addresses. In case of doubt: reinstall the device and change all passwords and keys stored on it.
### Three figures are enough
- **Coverage**: what proportion of the devices in the inventory was scanned?
- **Time to repair** for urgent findings: median in days.
- **Overdue**: number of findings beyond their deadline, by person responsible.

The total number of findings says little: it rises with each new scanner.
@example The gateway that was patched on the same day
A company closes the gap of its gateway four hours after the patch appears. Exemplary. Six weeks later, its data is offered for sale. The evaluation shows: the gap had been exploited for nine days before the announcement. An additional account called `support_tmp` had been created two days before the patch. It was in the configuration for everyone to see, but nobody had compared it with the saved version. Five minutes of comparison would have been enough.
@check
? For an exploited gap there is no patch yet. What is the best immediate measure for a gateway?
+ Switch off the affected function or limit access to it
- Wait, since without a patch nothing at all can be done :: Most gaps lie in one function.
- Change the host name of the device so that it is not found :: Addresses are scanned, not names.
- Install the previous firmware again :: It usually has the same gap and others.
= And note down when the workaround ends.
? You have patched a gateway whose gap was already being exploited. What is still missing?
+ Searching for traces of an intruder
- A second installation of the same patch :: It does not work any better.
- A notice to the customers that all is well :: You do not know this yet.
- Nothing, as the gap is closed :: Whoever is inside no longer needs it.
= Compare accounts, configuration and connections.
? When do you decide at which point an update is broken off?
+ Before the maintenance window begins
- When something goes wrong, depending on the mood of the team :: Then everyone hopes for “five more minutes”.
- The next morning, when all staff are back :: Then they cannot work.
- Never, an update is always finished :: Sometimes the way back is the quickest way.
= A time and a criterion, in writing.
? Which figure says the most about your process?
+ Time until urgent gaps are closed
- Total number of all findings of the scanner :: A better scanner makes it rise.
- Number of scans per month :: Scanning closes no gap.
- Average CVSS score of all devices :: It hides the one that matters.
= It measures what counts in the event of an attack.

== challenge | Challenge: Tuesday, 14:00, two hours | 11
@text
You have two hours today and a maintenance window on Saturday night. The report:

| # | System | CVSS | Situation |
|---|---|---|---|
| 1 | Core switch | 8.6 | management only from the admin network, no known exploitation; restart 12 min |
| 2 | Firewall, web portal for users | 7.2 | on the Internet, in KEV since yesterday; **no patch yet** |
| 3 | Mail server | 9.1 | on the Internet, patch available, no known exploitation; restart 5 min |
| 4 | X-ray device | 9.8 | own VLAN, only reaches one server; no patch any more |
| 5 | 60 office PCs | 7.8 | in KEV; attack by mail attachment; patch available, automatic distribution |
@quiz
? What do you do first?
+ Switch off the web portal of the firewall
- Update the core switch :: 12 minutes of standstill for a gap that hardly anyone reaches.
- Replace the X-ray device :: It is isolated and costs a fortune.
- Wait for the patch for the firewall :: The attacks have already begun.
= Exploited, reachable by everyone, and it takes two minutes.
? What can run alongside without any effort?
+ The distribution to the office PCs
- The update of the core switch :: It interrupts everything else.
- A complete scan of the whole network :: It finds nothing that you could still do today.
- The purchase of a new firewall :: This takes weeks.
= Exploited, a patch exists, one click. Begin with ten PCs, then the rest.
?sort When do the others follow?
+ Today: mail server
+ Saturday night: core switch
+ Accept in writing: X-ray device
= Reachable from outside, inside, isolated.
? What do you check on the firewall in addition?
+ Accounts and configuration against the last saved version
- Whether the web portal still has the right logo :: This is the least of your worries.
- Whether the internet line is fast enough for the patch when it is finally released :: It is small.
- Nothing until the patch is there :: The gap has been exploited since yesterday at the latest.
= Perhaps someone was faster than the announcement.
? What belongs in the written acceptance for the X-ray device? Choose all that apply.
+ Who has decided it
+ Which protection exists around the device
+ When it will be reviewed again
- That the gap does not exist
= An accepted risk is known, limited and dated.

%% zero-trust-sase | Zero Trust and SASE | Trust is decided anew for each access.
== zero-trust-architecture | How a zero trust decision is made | 13
@goals
- Name the parts of the architecture according to NIST SP 800-207
- Predict the decision for an access
- Plan an introduction in small steps
@terms
- Policy decision point: decides on each access
- Policy enforcement point: lets through or blocks, close to the application
- Step-up: demanding a further proof if the risk is higher
@theory
### Two roles: one decides, one opens
The publication NIST SP 800-207 describes it independently of products:

```
person + device  ->  [ enforcement point ]  ->  one application
                            |    ^
                     asks   v    | yes, for this session
                     [ decision point ]  <-  identity, device state, policy, threat data
```

- There is **no general access to “the network”**, only to one application at a time.
- The decision applies **to this session** and can be withdrawn while it is running, for instance when the device loses its protection.
- The connection is encrypted, **even in the office**.
### One access, four facts
::access | Log in with a password only. Does it help to be in the office?

The more valuable the target, the stronger the proof. A canteen menu requires an account; payroll requires a passkey *and* a healthy company device. Between “yes” and “no” there are useful steps: read only in the browser, or prove yourself once more.

Not every second factor is equal. A code can be typed into a forged page, and a push message can be confirmed by mistake. A **passkey** is bound to the name of the genuine site and does not work on a forged one.
### A path of years, in small steps
1. **Identity**: one directory, MFA for everyone, old accounts deleted.
2. **Devices**: which ones are managed, what state are they in?
3. **Applications**: list, rate, put the three most valuable ones behind an enforcement point.
4. **Log** first, then enforce, application by application.
5. Reduce the old VPN with access to everything.

What remains: machines and old applications that know no modern login. For them, segmentation and jump hosts continue to apply. And the decision point itself becomes the most critical system: if it fails, nobody works. So plan it redundantly, and keep an emergency access under lock and key.
@example The stolen password that was worth nothing
An employee types her password into a forged page. In the past, this meant: VPN, file server, everything. This time the attacker logs in from a foreign country with an unknown device. Mail: a further proof is required, and the passkey does not answer to the forged page. Payroll: no. In the log there are 14 refusals within three minutes, which trigger an alarm. The employee changes her password in the lunch break. Nobody has to restore anything.
@check
? What does the decision point decide on?
+ Access to one application for one session
- Access to the whole network for one working day :: This was the old VPN.
- The route of each individual packet :: The routers still do this.
- The password of each user at the beginning of the month :: The directory manages this.
= Small units limit the damage.
? Why does a passkey withstand a forged login page?
+ It is bound to the name of the genuine site
- It is longer than any password that a person could ever type :: The length is not the reason.
- It is sent by text message :: It never leaves the device.
- It changes every 30 seconds :: These are codes from an app, and they can be typed in.
= On the wrong page there is simply no matching key.
? What is a sensible beginning?
+ MFA for everyone and a list of applications
- Switching off all firewalls, as the location no longer counts :: Segmentation remains a second layer.
- Buying a product called “zero trust” :: It knows neither your people nor your applications.
- Converting all applications over one weekend :: Then nobody works on Monday.
= Know who and what, then enforce.
@practice Who gets in? | access
Set the values named in each question.
? Password only, healthy device, mail, in the office. What is the result?
+ Further proof required
- Access, as the person is in the office :: Change the place, the result remains the same.
- No access :: With a stronger login it is possible.
= The office is no proof.
? Passkey, unknown device, mail, at home. What is the result?
+ Browser only, without download
- Full access :: The device is not known.
- No access :: The person is proved.
= Work is possible, but no data remains on the device.
? Payroll, passkey, in the office, but updates are missing on the device. What helps?
+ Installing the updates
- Logging in once more :: The login is already the strongest.
- Going home :: The place changes nothing.
= The message to the user should say precisely this.

== sase-and-edge | SASE: what the term means and what it does not | 12
@goals
- Take the market term apart into its components
- Decide for whom the model is suitable
- Ask a provider the right questions
@terms
- SASE: network and security functions as a service from the cloud; a market term, not a standard
- SWG: Secure Web Gateway, checks web traffic
- CASB: control over the use of cloud applications
- ZTNA: access to individual applications instead of a VPN into the network
@theory
### Why the detour no longer pays off
In the past, applications were in the company’s data centre. So it was right for everyone to come there first, and one large firewall stood at the entrance. Today mail, files and video are in the cloud, and people are everywhere. The path home → company → cloud → company → home costs time and fills the line twice.

**SASE** moves the check to where the user enters the Internet: to the nearest location of a provider.
### A bundle with five parts
| Part | You already know it as |
|---|---|
| SD-WAN | several lines, automatic choice of path |
| FWaaS | firewall, but in the cloud |
| SWG | web filter and TLS inspection |
| CASB | who shares which file with whom in the cloud? |
| ZTNA | enforcement point for individual applications |

There is no standard that says what SASE must contain, and hardly any provider is equally good at all five. Without SD-WAN the rest is often called **SSE**. So do not compare names, but the five rows.
### Suitable or not?
**Suitable**: many small sites, many people on the move, applications mostly in the cloud, no team that could look after firewalls day and night.

**Less suitable**: one factory with machines and servers on site. Traffic between hall 1 and hall 2 has no business in the cloud.

Questions before signing:

1. Where are the **locations**, and what is the latency from our sites? Measure, do not believe.
2. What happens if the **service fails**: does nothing work, or everything unchecked?
3. Who can **read along** when TLS is opened, and in which country?
4. How do we get our **logs** and rules out again if we leave?
5. What remains on site: printers, telephones, machines?
@example Forty shops and one factory
A furniture company has 40 shops with four PCs each and one factory. The plan: “SASE for all”. In the shops it is a success: one small router, no firewall to maintain, applications faster by half. In the factory, the saw sends its data to the server 30 metres away through a location in another country, 48 ms instead of 1. After a week the old firewall is back there. The final state: SASE for the shops, segmentation on site for the factory, one common set of identities.
@check
? What is SASE?
+ A market term for a bundle of cloud services
- A standard of the IETF with a fixed list of functions :: There is no such standard.
- A protocol that replaces IPsec :: Many products even use IPsec for the connection.
- A device that is installed in the data centre :: The idea is precisely to avoid this.
= So ask what is in the bundle.
? What distinguishes ZTNA from a classic VPN?
+ It opens individual applications, not the network
- It works without any encryption :: It encrypts as well.
- It is only possible within the office :: It is meant for everywhere.
- It needs no login, as it recognises the address :: The address counts for nothing.
= Whoever has taken over an account sees one application, and not 400 servers.
? For which company is SASE the least suitable?
+ A factory with machines and servers on site
- A chain of 40 shops with four PCs each, all applications in the cloud :: This is the textbook case.
- A consultancy without an office :: Everyone is on the move, everything is in the cloud.
- An association with ten tiny branches :: Less equipment to look after.
= Local traffic should remain local.
? The provider’s service fails. What should you have clarified beforehand?
+ Whether traffic then stops or passes unchecked
- Which colour the status page has :: It does not help you.
- Whether the sales representative has a mobile phone :: They cannot repair anything.
- How old the company is :: This says nothing about the failure.
= Fail open or fail closed: both may be right, but it must be deliberate.

== challenge | Challenge: a plan for the next year | 11
@text
An engineering office: 120 employees, 70 of them working at home; mail and files in the cloud; an old planning application and the licence server in the office; a test hall with six machines. Today everyone uses a VPN with access to 10.0.0.0/8, password only. There were two stolen passwords last year. Budget: one project per quarter.
@quiz
?order In which order do you plan the four quarters?
+ MFA for everyone, old accounts deleted
+ Inventory of devices and applications
+ Planning application only through an enforcement point
+ Reduce the VPN to what is left
= First what stops the attacks of last year, finally what depends on all the rest.
? What can you do with the VPN today, at no cost?
+ Permit only the two servers behind it, not 10.0.0.0/8
- Hide it on another port so that nobody finds it any more :: Scans cover all ports.
- Switch it off immediately :: 70 people would lose the planning application.
- Give everybody a second account :: This doubles the number of passwords.
= A few firewall rules behind the VPN, and a stolen password is worth far less.
? A provider offers: “Our SASE covers the test hall as well.” What do you answer?
+ The machines stay in their own zone on site
- Agreed, then we can do without a firewall there :: The machines cannot log in anywhere.
- Yes, provided that the machines get a passkey :: They do not know anything like this.
- No, since cloud services are always insecure :: Mail and files are already there.
= Segmentation remains the right tool for devices without an identity.
? What do you have to prepare before the decision point becomes obligatory for everyone?
+ An emergency access, stored safely and tested
- A permanent exception for the management, so that there are no complaints :: They are the favourite target of attackers.
- A second internet line for the test hall :: This has nothing to do with the login.
- A longer password for all employees :: It can be stolen just as easily.
= If the login fails, you still have to be able to repair it.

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
- Detection: the alarm came too late to stop the encryption :: It explains the first infection, not the second.
- Documentation of the times :: Important, but it stops nobody.
- Preparation of the backup medium :: The restore has worked.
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
- Pull the power plug, so that nothing more can happen :: The memory with the traces is lost.
- Reinstall it immediately, so that the employee can continue to work :: Then nobody knows what it was.
- Log in as an administrator and look around :: The attacker is waiting for this password.
= Contain and preserve evidence.
? Why do you also block the control server for everyone?
+ Other infected devices not yet known lose their remote control and become visible
- So that the provider of this server is punished and no longer rents it out to criminals :: A block in your network does not affect them.
- To save bandwidth for the recovery :: Control traffic is tiny.
- Because the first PC could be repaired in the meantime and would then report again :: It is isolated.
= The log of this block shows who else is asking.
? Which sentence belongs in a blameless report?
+ “A PC could reach the backup server directly, so one click was sufficient.”
- “Mr Z. clicked carelessly although there had been a training course in spring.” :: Next time Mr Z. will remain silent.
- “IT failed.” :: This cannot be repaired.
- “It was bad luck.” :: Nothing follows from this.
= It describes a condition that can be changed.

== challenge | Challenge: twenty minutes | 26
@lab contain-outbreak

%% exam | Network Security: final assessment
? Data on a server is encrypted by ransomware. Which goal is violated most visibly at first?
+ Availability
- Confidentiality :: Often too, if data were copied beforehand, but this is not visible.
- Authenticity :: The sender of a message is not in question.
- None, as the data are still there :: Nobody can use them.
= Often confidentiality as well, due to prior copying.
? What makes defence in depth effective?
+ Layers fail independently of each other
- All layers are managed with the same password, so that nothing is forgotten :: Then one theft opens all.
- As many devices as possible stand one behind the other :: The same gap in all of them is one gap.
- The plan is known only to one person :: And if they are ill?
= No shared weakness.
? A PC sends SYN packets to 254 addresses on port 445. What do you do?
+ Isolate it and investigate: PCs do not scan
- Nothing, it is looking for shared printers in its network :: Not on 254 addresses in a row.
- Increase its bandwidth :: Then it would be finished sooner.
- Restart the switch :: The PC continues afterwards.
= Internal scan.
? An attack fills your internet line completely. Which measure helps?
+ Filtering at the provider or a scrubbing service
- A larger firewall with more throughput in front of your servers :: It stands behind the full line.
- SYN cookies on the web server :: They protect the table, not the line.
- A faster switch in the server room :: It is bored at present.
= Upstream of the line.
? Which connection should a DMZ web server be able to initiate inwards?
+ Only the one needed to its database
- All connections to the server network, since it belongs to the company :: The DMZ is considered lost.
- Remote desktop to the PCs of the administrators :: Administration runs in the opposite direction.
- The one to the backup, to store its data there :: The backup fetches the data itself.
= The DMZ is assumed to be taken over.
? “permit ip any any” is in line 3, “deny tcp any any eq 445” in line 9. What is the effect of line 9?
+ None
- It blocks SMB from now on :: Line 3 has already permitted it.
- It blocks everything after it :: It is never reached.
- It writes SMB packets to the log :: Only if a packet reached it.
= Shadowed.
? Two sites have different entries for the remote network in the VPN. Which message appears?
+ TS_UNACCEPTABLE
- AUTHENTICATION_FAILED :: This concerns the key or certificate.
- CERTIFICATE_EXPIRED :: This concerns the date.
- NXDOMAIN :: This is an answer from the DNS.
= Traffic selectors.
? How do you treat a printer without 802.1X?
+ MAC-based admission into a narrow printer VLAN
- Admission into the office VLAN without a check, as it is only a printer :: Whoever imitates it is then in the office.
- A trunk port with all VLANs :: This is the opposite of narrow.
- It must be thrown away :: It is enough to isolate it.
= The MAC address is not proof, so few rights.
? A detection system recognises 99 % of attacks with 0.1 % false alarms. Why are most alarms nevertheless false?
+ Harmless events are far more frequent than attacks
- The system is defective, as 99 % should mean 99 genuine alarms out of 100 :: The detection rate says nothing about this.
- 0.1 % means that there is exactly one attack :: It refers to the harmless events.
- Attacks are not counted in the statistics :: They are, there are only a few.
= Base rate.
? Which line in a switch configuration must go first?
+ line vty: no login
- hostname Switch :: Unattractive, but harmless.
- description uplink :: It even helps others.
- logging buffered 4096 :: Too little, but not a door.
= Access without a password.
? What combination does TLS use?
+ Asymmetric for identity and key agreement, symmetric for data
- Only asymmetric, from the first to the last byte of the connection :: This would be a thousand times slower.
- Only hash functions, as they cannot be reversed by anyone :: Then the receiver could not read anything either.
- Symmetric with a key that is built into the browser :: Then everyone would know it.
= Fast and without a prior exchange of keys.
? A program rejects a certificate that every browser accepts. What do you suspect?
+ The intermediate certificate is not supplied
- The browser is insecure and accepts everything :: It rejects expired certificates just as strictly.
- The clock of the server is wrong :: The clients use their own clock.
- The private key has become public :: No program can see this.
= Browsers obtain it themselves.
? You find a host infected with malware. Why do you not switch it off?
+ Memory and connections would be lost as evidence
- It would then encrypt even faster when it is switched on again :: The speed does not change.
- The warranty of the manufacturer would expire :: It is not affected.
- It could never be switched on again :: Usually it can, but the traces are gone.
= Disconnect it from the network instead.
? Which device needs a patch the fastest?
+ A VPN gateway with an actively exploited gap
- An internal switch with a gap of 9.1, only reachable from the admin network :: In the next maintenance window.
- A printer without a network connection :: Nobody can reach it.
- A test PC in the isolated lab :: It can wait.
= Reachable from outside and exploited.
? What characterises a useful post-incident review?
+ Causes in the system, measures with names and dates
- The name of the culprit, so that it does not happen to them again :: Next time nobody will report anything.
- As many pages as possible :: Nobody reads 80 pages.
- Confidentiality even towards those involved :: They are the ones who should learn from it.
= Otherwise nothing changes.

? From the Internet, port 22 of a server is “filtered”, from the office “open”. What is true?
+ SSH is running, and a filter protects it from outside
- SSH is switched off and is only started when someone calls from the office :: Services do not know where the office is.
- One of the two scans must be wrong :: Both are right at their place.
- The server answers the Internet with RST :: Then it would be “closed”.
= A result belongs to a place.
? In the log of a stateful firewall: “SYN, ACK, no matching session”. What do you look for?
+ A second path that the request has taken
- A missing permit for the destination port of the server :: Then the SYN would have been denied.
- A wrong certificate on the server :: The connection has not got that far yet.
- A name that cannot be resolved :: Then there would be no packet.
= An answer without a question: asymmetric path.
?input An ESP tunnel allows packets of at most 1,438 bytes inside. Which MSS fits (IPv4, no options)?
+ 1398
= 1,438 − 20 − 20.
? On a WireGuard gateway, a peer has AllowedIPs = 10.99.0.5/32. What happens to a packet from this peer with the sender 10.99.0.9 inside?
+ It is discarded
- It is forwarded, as the key is correct :: The key only allows its own address.
- The address is corrected to 10.99.0.5 :: WireGuard does not change packets.
- The gateway asks for a new key :: It remains silent.
= AllowedIPs is also a filter for the sender.
? A certificate for `*.firm.test` is used on `firm.test`. What does the browser report?
+ NAME_MISMATCH
- EXPIRED :: The date is not affected.
- UNKNOWN ISSUER :: The issuer is the same.
- Nothing, the star covers everything :: It stands for exactly one part.
= The star requires a part in front of the dot.
? A mail from a domain similar to your supplier’s passes SPF, DKIM and DMARC, and names a new bank account. What do you do?
+ Call the supplier on the known number
- Pay, as all three technical checks have been passed :: They only prove that the similar domain is genuine.
- Answer the mail and ask :: The attacker answers.
- Delete the mail and say nothing :: The next colleague gets the same one.
= And report it, so that others are warned.
? Which finding do you deal with first?
+ CVSS 7.5, reachable from the Internet, exploited
- CVSS 9.8, isolated machine, never exploited so far :: The score alone is not urgency.
- CVSS 8.8, internal test server :: Next maintenance window.
- CVSS 6.1, office printer :: It can wait.
= Exploited and reachable beats every score.
? An employee in the office logs in with a password only and wants to open payroll. What does a zero trust policy say?
+ The place is no proof, a stronger login is needed
- Access, as the office network is considered trustworthy and is protected by a firewall :: This is perimeter thinking.
- Access, as long as the address comes from the DHCP of the company :: An address is no identity.
- Never access for anyone :: With a passkey and a healthy device it is possible.
= Person, device, target, each time anew.

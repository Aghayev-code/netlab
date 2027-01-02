%% what-is-a-network | What a Network Is | The parts every network has, and why computers are connected at all.
== parts-of-a-network | Hosts, links and rules | 12
@goals
- Name the three ingredients of every network: hosts, media and protocols
- Distinguish an end device from an intermediary device
- Explain what a network gives its users that a single computer cannot
@terms
- Network: two or more devices that can exchange data over a shared set of rules
- Host (end device): a device where data starts or ends, such as a laptop, phone, printer or server
- Intermediary device: a device that passes data along, such as a switch or router
- Medium: what physically carries the signal: copper, glass fibre or radio
- Protocol: an agreed set of rules for format, order and meaning of messages
@theory
### Three ingredients
Imagine two people on opposite sides of a valley who want to talk. They need three things: the **people** themselves, **something that carries the message** (sound, light, a letter) and a **common language**. A computer network needs exactly the same three:

- **Hosts**, the devices that produce and consume data.
- **Media**, the copper, fibre or radio that carries signals between them.
- **Protocols**, the rules that make the signals meaningful to both sides.

Take one away and communication stops. Two laptops in the same room with no cable and no Wi-Fi have no medium. Two laptops joined by a cable but configured with incompatible addresses have a medium, but do not follow the same rules. This matters later: almost every network fault is a fault in one of these three.
### End devices and intermediary devices
Most devices play one of two roles.

| Role | What it does | Examples |
|---|---|---|
| End device (host) | Creates or uses data; has its own address | PC, phone, server, IP camera, printer |
| Intermediary device | Moves other devices’ data along | Switch, router, access point, firewall |

When you open a web page, your laptop and the web server are the only two devices that care about the page. Perhaps fifteen intermediary devices carry it without ever displaying it. The role describes a *function*: a PC can act as a router if you configure it to forward traffic.

::flow net=lan from=A to=B | A small network. Send a message from A to B and step through it: the switch only passes it on.
### Why connect computers?
Networks were expensive to build in the 1970s, so there had to be a good reason. There were several, and they still hold:

1. **Sharing resources.** One printer, one storage system or one Internet line serves everybody.
2. **Sharing information.** A booking made at one desk is visible at every desk.
3. **Communication.** Mail, calls and meetings.
4. **Reliability.** Data can exist in two places; a second server can take over.
5. **Central management.** Updates, accounts and backups are handled once instead of on each machine.

The price is dependence: when the network fails, all of this fails together. That is why network engineering is a profession.
@example A dental practice
A practice has four treatment rooms, a reception PC, an X-ray device and a small server. The X-ray device (host) sends an image through a switch (intermediary) over copper cable (medium) to the server (host), using a file-transfer protocol. The dentist’s PC then fetches the image from the server. No patient image ever *lives* on the switch. If images stop arriving, a technician asks: are both hosts running, is the link up, do both sides speak the same protocol?
@check
? A smart thermostat reports the room temperature to a cloud service. What is the thermostat’s role?
- Intermediary device, because it is small and has no screen :: Size and screen do not matter. What counts is whether data starts or ends there.
- Medium, because it transmits its data by radio :: The radio waves are the medium; the thermostat is a device using them.
+ End device, because the data originates there
- Protocol, because it always follows the same fixed rules :: It follows protocols, but it is a thing and not a rule.
= A host is where data starts or ends. The thermostat produces the measurement, so it is an end device.
? Two PCs are connected with a working cable, both lights are on, but one uses a different, incompatible addressing scheme. Which ingredient is missing?
- A medium between the two :: The cable works and the link lights are on, so the medium is present.
- Hosts that are switched on :: Both PCs are running.
+ Shared rules
- An intermediary device :: Two hosts can be connected directly; no intermediary is required.
= The physical path exists. What fails is agreement on the rules, here the addressing.
?sort Sort each item into its category.
+ Host: File server; IP camera; Smartphone
+ Intermediary device: Router; Switch
+ Medium: Glass fibre; 5 GHz radio
= Hosts create or consume data, intermediary devices pass it on, media carry the signal.

== how-networks-grew | From isolated computers to the Internet | 10
@goals
- Explain what “internetwork” means and how it differs from a single network
- Describe why open, vendor-neutral protocols made the Internet possible
- Tell the Internet apart from the World Wide Web
@terms
- Internetwork: several independent networks joined by routers so that hosts on any of them can communicate
- ARPANET: the research network, started in 1969, from which Internet technology grew
- ISP: Internet service provider, an organisation that connects customers to the Internet
- World Wide Web: an application of linked documents that runs on top of the Internet
@theory
### Islands first
Early networks were islands. Each manufacturer had its own cables, plugs and rules, and a machine from one vendor could rarely talk to a machine from another. That suited the vendors and nobody else.

In 1969 the ARPANET connected four research sites in the United States. It tested a new idea, *packet switching*, in which messages are cut into pieces that share the lines. In the 1970s Vint Cerf and Bob Kahn addressed the next problem: how can **different** networks, built differently, be joined without rebuilding them?
### The idea of an internetwork
Their answer was to leave each network as it is and place a device between them that belongs to both: a gateway, today called a **router**. On top they put one common protocol, IP, that every host understands regardless of the network it sits on.

1. Host A sends a packet to the router of its own network.
2. The router looks at the destination and passes the packet to the next network.
3. This repeats until a router is attached to the destination’s network.

The Internet is exactly this: not one network, but tens of thousands of independent ones (called autonomous systems) that agree on common protocols. Nobody owns the whole.

::flow net=internet from=PC1 to=WEB | Four networks, joined by three routers. Follow one packet across all of them.
### Internet is not the Web
These words are often mixed up, and in a job interview that is noticed.

- The **Internet** is the infrastructure: links, routers and the protocols that deliver packets.
- The **World Wide Web** is one application on top of it, with browsers and servers exchanging pages via HTTP. It was invented by Tim Berners-Lee at CERN in 1989, two decades after the ARPANET.

Mail, video calls, online games and software updates also use the Internet, without being the Web.
@example Why open standards won
In the 1980s a company buying computers from vendor X had to buy its network from X too. The TCP/IP specifications, by contrast, were published as freely available documents (RFCs), and anyone could implement them. An office could suddenly mix devices from ten vendors. Today your phone, your fridge and a mainframe in a bank can exchange packets for that same reason.
@check
? What makes the Internet an *inter*network?
- All computers are attached to one very large cable system :: There are thousands of separate cable systems.
+ Separate networks are joined by routers and share one language
- One organisation operates all of its links and all its devices :: No single organisation does. Each operator runs its own part.
- Every device uses the same type of physical connection to it :: Fibre, copper, radio and satellite are all used. IP hides those differences.
= The Internet joins independent networks with routers. IP is the common layer that lets the networks beneath differ.
? A video call works although the user’s browser cannot open any web page. Which statement is consistent with this?
- The Internet connection is down, because the Web is the Internet :: The call is travelling over exactly this connection.
- Video calls take their own way and do not need the Internet :: They are an application of the Internet like any other.
- The router has to be replaced, since it blocks half of the traffic :: It is forwarding packets, as the call proves.
+ The connection works; the problem concerns the Web alone
= The Web is only one application. If another application communicates, packets are being delivered.
?order Put these steps in the order in which a packet crosses an internetwork.
+ The sending host passes the packet to the router of its own network
+ The router compares the destination with its routing table
+ The packet is forwarded to the next network
+ A router attached to the destination network delivers it to the host
= Every router repeats the same decision until the destination network is directly connected.

== challenge | Challenge: map an unknown network | 8
@text
A colleague hands you this note about a small hotel:

*“Guests’ phones use the two ceiling units. Those are plugged into the grey box with 24 sockets in the basement, together with the reception PC and the booking server. The small black box next to it goes to the provider’s fibre.”*

Work out what each part is before anyone touches it.
@quiz
?match Match each part of the note with its function.
+ Ceiling units -> Wireless access points
+ Grey box with 24 sockets -> Switch
+ Small black box to the provider -> Router
+ Booking server -> End device (host)
= Many equal sockets for local devices indicate a switch. The device at the border to the provider joins two networks, so it is a router.
? Which devices in the note are intermediary devices?
+ Ceiling units
+ Grey box
- Reception PC :: Data begins and ends there, so it is a host.
+ Small black box
- Booking server :: A server is where requests end and answers begin, so it is a host.
= Access points, switch and router pass on traffic of others. The PC and the server are hosts.
? The basement switch fails. Which communication still works?
- Phone to booking server :: Phones reach the server through a ceiling unit and the switch.
- Reception PC to booking server :: Both are plugged into the switch.
- Phone to the Internet :: The path runs from the ceiling unit through the switch to the router.
+ None of these
= Everything meets at the switch. A device that all paths share is a *single point of failure*.
? How many different media does a guest’s phone use on its way to the provider, at minimum?
- One: radio is enough :: Radio only reaches the ceiling unit.
+ Three: radio, copper, fibre
- Two: radio and then the fibre :: The ceiling unit is plugged into the switch with a cable in between.
- None, because Wi-Fi is wireless :: Radio is a medium too.
= Radio to the ceiling unit, copper through the building, fibre to the provider. Media can change at every hop.

%% network-types | Network Types and Scale | From a headset to a global backbone: classify networks by reach, ownership and access.
== by-size | PAN, LAN, MAN and WAN | 12
@goals
- Classify networks by geographic reach and by who owns the infrastructure
- Explain why LANs and WANs use different technology and are paid for differently
- Recognise a WLAN and a campus network as forms of LAN
@terms
- LAN: local area network, a network in a limited area such as a home, floor or building, usually owned by its user
- WAN: wide area network, a network that connects distant sites, normally using a provider’s infrastructure
- MAN: metropolitan area network, a network that spans a city
- PAN: personal area network, a network of devices around one person, for example Bluetooth
- WLAN: wireless LAN, a LAN that uses radio (Wi-Fi)
@theory
### Reach and ownership
Networks are commonly named after the area they cover.

| Type | Typical reach | Example | Who owns the links? |
|---|---|---|---|
| PAN | A few metres | Phone, watch and headset | You |
| LAN | Room to building | Office floor, home | You or your company |
| Campus | Several buildings | University, factory site | The organisation |
| MAN | A city | Municipal fibre ring | City or provider |
| WAN | Country to world | Head office to branches | Provider, you rent it |

The distance itself is less important than its consequence: **ownership**. You can pull a cable through your own building. You cannot dig up a public road. Where the property line is crossed, you rent capacity from a provider, and that is where a LAN becomes a WAN.
### Why the difference matters
In a LAN, bandwidth is cheap: 1 Gbit/s to each desk is normal, and a second cable costs a few euros. In a WAN you pay monthly for each megabit, and the delay grows with distance, because even light in fibre needs about 5 microseconds per kilometre.

That is why engineers place things deliberately: large files near their users, backups at night, and compression across the WAN rather than inside the LAN.
### WLAN is still a LAN
Wi-Fi changes the medium, not the category. A **WLAN** covers a limited area, is owned by its user and is almost always attached to a wired LAN through an access point. A phone in the office Wi-Fi and a PC on the office cable are usually members of the same LAN.

Mobile networks (4G/5G) are different: they use radio as well, but the provider owns them and they span countries, so for a company they are WAN access.
@example A bakery chain
A chain has a head office and eleven shops. In each shop the tills, the scales and a tablet form a **LAN**. The shops reach the head office over connections rented from two providers: a **WAN**. The delivery driver’s phone and hands-free kit form a **PAN**. When tills in shop 4 can still print receipts but no longer see head-office prices, the LAN is fine and the WAN connection is suspect. Classifying the network has just halved the search.
@check
? A company connects its offices in Oslo and Lisbon over a line rented from a provider. What type of network is this?
- LAN :: A LAN covers a limited area on the company’s own infrastructure.
- MAN :: A MAN covers a city, not two countries.
+ WAN
- PAN :: A PAN reaches a few metres around one person.
= Distant sites connected through rented provider infrastructure form a WAN.
? A user’s laptop moves from a desk cable to the office Wi-Fi. What changes?
- It leaves the LAN and joins a WAN :: Wi-Fi covers the same local area. The office still owns it.
+ The medium; it stays in the local network
- It leaves the office network and joins a PAN :: A PAN connects the devices of one person, such as a headset.
- Nothing at all, because Wi-Fi uses the same cable :: From the laptop to the access point there is no cable.
= A WLAN is a LAN over radio. Only the medium has changed.
? Why do companies treat WAN capacity more carefully than LAN capacity?
- WAN links cannot carry files larger than 1 GB :: There is no such limit.
- LANs do not support encryption, whereas WANs do :: Encryption is possible in both.
- WAN links may only be used outside working hours :: They are available day and night.
+ It is rented, smaller and has higher delay
= You pay the provider for WAN capacity, and distance adds delay you cannot remove.

== by-access | Internet, intranet, extranet and cloud | 10
@goals
- Distinguish networks by who is allowed to use them
- Explain what a VPN adds to a public network
- Place “the cloud” correctly in a network diagram
@terms
- Intranet: an organisation’s internal network and services, reachable only by its members
- Extranet: a controlled part of internal services opened to selected partners
- VPN: virtual private network, an encrypted tunnel that carries private traffic across a public network
- Cloud: computing services run in a provider’s data centres and reached over a network
@theory
### The same technology, different doors
Internet, intranet and extranet use identical protocols. The difference is **who may enter**.

- **Internet**: public. Anyone can connect and offer services.
- **Intranet**: internal. Staff portal, phone directory, time tracking.
- **Extranet**: internal services for chosen outsiders. A supplier may see stock levels, but not salaries.

The border is enforced by firewalls and logins, not by a special kind of cable.
### Private traffic over a public road
A rented line between two sites is dependable but expensive. A **VPN** achieves something similar over ordinary Internet access:

1. The VPN gateway at site A encrypts the packet.
2. It puts the result inside a new packet addressed to the gateway at site B.
3. The Internet delivers it like any other packet. Observers see that A and B communicate, but not what.
4. Gateway B unpacks and decrypts it and forwards the original into its LAN.

Encryption protects confidentiality. It does not make the Internet path faster or guarantee its quality.
### Where is the cloud?
In diagrams a cloud symbol means “a network whose inside we do not draw”. As a product, *cloud* means servers, storage or applications in someone else’s data centre. From your network’s point of view, a cloud service is a remote host across a WAN. If the Internet line fails, the cloud application is still running; you simply cannot reach it.
@example A furniture maker and its suppliers
Employees use an intranet page to request holiday. Timber suppliers log in to an extranet portal and see the order forecast. Customers use the public web shop. All three services run on the same two servers, and all three are reached with a normal browser. What separates them is the firewall policy and the login. A home-office employee reaches the intranet through a VPN, because the holiday page is deliberately invisible from the Internet.
@check
?match Match each situation with the right term.
+ Anyone can open the online shop -> Internet
+ Only staff can open the canteen menu -> Intranet
+ Two named suppliers can see stock levels -> Extranet
+ An encrypted tunnel links home office and company -> VPN
= The terms describe the intended audience, or in the case of the VPN a protected path across a public network.
? What does a site-to-site VPN over the Internet *not* provide?
- Confidentiality of the content :: This is precisely what the encryption is for.
- A private path between two private networks :: That is the very idea of it.
+ Guaranteed bandwidth and delay
- Reachability of internal addresses at the other site :: The tunnel carries them.
= A VPN protects content. The packets still take the ordinary Internet path with its varying quality.
? Staff cannot open the cloud-based payroll system, but it works on a phone using mobile data. What is the most sensible first conclusion?
+ The service runs; the path from the office is at fault
- The cloud provider has lost the data of the payroll system :: Then it would fail on the phone, too.
- Payroll has to be reinstalled on every PC in the office :: It runs in the cloud, not on the PCs.
- The cables of the office LAN are too old for the cloud :: The cloud makes no special demands on cables.
= Another path reaches the service, so the service is up. The fault lies between the office and the provider.

== challenge | Challenge: connect a growing company | 9
@text
**Nordlicht Optik** has a head office in Hamburg (40 staff), a workshop 300 m down the same private site and three shops in other cities. Optometrists use tablets. Lens suppliers should be able to see open orders. The owner wants “everything on the Internet, it’s all the same anyway”.
@quiz
?sort Classify each connection.
+ LAN / campus: Head office to workshop on the private site; Tablets to the shop’s till
+ WAN: Head office to a shop in another city; Mobile data fallback for a shop
+ PAN: Optometrist’s tablet to a Bluetooth pen
= The private site belongs to the company, so it can lay its own fibre there. Other cities require provider infrastructure, whether by cable or mobile network.
? Which solution fits the suppliers best?
- Publishing the order list on the public website for everybody :: Competitors could read it.
- Giving suppliers the staff VPN with full internal access :: This grants far more than needed, violating least privilege.
+ An extranet portal showing each of them the open orders
- Sending a printed list of all orders by post once a week :: It is out of date when it arrives.
= An extranet opens exactly one internal service to a chosen group.
? The shops connect to head office over ordinary Internet lines. What makes that acceptable for customer health data?
- A long Wi-Fi password in each shop :: That protects only the radio link inside the shop.
- A faster Internet line for every shop :: Speed does not hide anything.
- Hiding the network name of each shop :: The name has nothing to do with the way over the Internet.
+ An encrypted VPN to the head office
= Without encryption, data crosses other operators’ networks in readable form. A VPN protects it along the whole way between the two gateways.
? Every morning at 9 a 40 GB archive is copied from Hamburg to all shops, and the tills become slow. What is the best first measure?
- Replace the LAN cables in all of the shops :: The LAN has plenty of capacity; the bottleneck is the WAN line.
+ Move the copy to the night, when the line is free
- Give the tills new IP addresses in another range :: They would use the same full line.
- Switch off the VPN during the opening hours :: Then the tills would lose their protection, and the line would stay full.
= Shared WAN capacity is the bottleneck. Moving bulk traffic to quiet hours costs nothing.

%% topologies | Topologies | How devices are arranged, what happens when a link fails, and why diagrams come in two kinds.
== physical-topologies | Bus, ring, star and mesh | 13
@goals
- Describe the main physical topologies and their failure behaviour
- Calculate the number of links in a full mesh
- Explain why the star became standard in LANs
@terms
- Topology: the arrangement of devices and links in a network
- Star: every device connects to one central device
- Full mesh: every device has a direct link to every other device
- Single point of failure: a component whose failure takes down everything that depends on it
- Redundancy: having more than one path or component, so that one may fail
@theory
### Four basic shapes
**Bus.** All devices share a single cable. Cheap, but one break stops everybody, and only one device can send at a time. Early Ethernet looked like this.

**Ring.** Each device connects to two neighbours, and data travels around. One break interrupts a simple ring. Modern rings, common among providers and in industry, react by sending traffic the other way around.

**Star.** Every device has its own cable to a central switch. A broken cable affects one device only. If the centre fails, everything stops.

**Mesh.** Devices have several direct links. In a **full mesh** each pair is connected; in a **partial mesh** only important pairs are.

::topologies | Choose a shape, then click links or the central device to break them. Watch who can still communicate.
### The price of a full mesh
With *n* devices, each needs a link to *n − 1* others. Every link is shared by two devices, so the total is:

`links = n × (n − 1) ÷ 2`

1. Four devices: 4 × 3 ÷ 2 = **6** links.
2. Ten devices: 10 × 9 ÷ 2 = **45** links.
3. Fifty devices: 50 × 49 ÷ 2 = **1225** links.

The number grows roughly with the square. Full meshes are therefore reserved for a few very important nodes, such as core routers.
### Why the star won
A star needs more cable than a bus, but it contains faults. You can add or remove one device without touching the others, and the central switch shows exactly which port has a problem. Its weakness, the centre, is handled with redundancy: two switches at the core, each connected to all the others. Large networks are therefore **hybrids**: stars at the edge, a partial mesh in the core.
@example A school building
Each classroom has one switch, and its PCs form a star around it. The classroom switches all connect to two core switches in the server room, one cable to each. If one core switch fails on exam day, every classroom still has a path through the other. If a pupil damages a cable, one PC is offline. The design accepts small faults and prevents large ones.
@check
?input How many links does a full mesh of 6 routers need?
+ 15
= 6 × 5 ÷ 2 = 15.
? In a star, the cable of one PC is cut. What happens?
- The whole network stops working :: That would be true of a simple bus, or if the central switch failed.
- Half of the PCs lose their connection :: Every PC has its own cable to the centre.
+ Only that PC is cut off
- Traffic automatically takes another cable :: That PC has only one link, so there is no other cable.
= Each device in a star has its own link, so a cable fault stays local.
? Why is a full mesh rare among office PCs?
- A mesh cannot carry ordinary IP traffic :: IP works over any shape.
- A mesh is less reliable than a simple star :: It is the most redundant arrangement.
- A mesh only works with wireless devices :: It can be wired as well.
+ The number of links grows far too fast
= 100 PCs would need 4950 cables and 99 network ports in each PC.

== logical-topologies | Physical and logical views | 11
@goals
- Tell a physical diagram from a logical one and know when to use each
- Explain how a physical star can behave as a logical bus
- Read the most common diagram symbols and labels
@terms
- Physical topology: how cables and devices are really arranged
- Logical topology: how data flows and how the network is divided from the viewpoint of addressing
- Network diagram: a drawing that documents one of these views
@theory
### Two maps of the same city
A street map and an underground map show the same city for different purposes. Networks have two maps too.

| Physical diagram | Logical diagram |
|---|---|
| Rooms, racks, cable types, port numbers | Subnets, VLANs, IP addresses, gateways |
| “Which socket is this PC plugged into?” | “Which router does this PC use?” |
| Needed by whoever pulls cables | Needed by whoever configures and troubleshoots |

They can look very different. Twenty PCs on one switch may belong to three separate logical networks. Conversely, PCs on different floors may share one.
### A star that behaves like a bus
Replace the switch in a star with a **hub**, a device that repeats every signal out of all other ports. The cabling is still a star. But every device receives everything, and only one may send at a time, exactly like on a bus. Physically a star, logically a bus.

::flow net=hub from=A to=B | A sends to B through a hub. Count how many devices receive the frame.

Now compare the same conversation through a switch in the first lesson of this module: after a short learning phase only B receives the data.
### Reading and drawing diagrams
Good diagrams save hours. These habits are widespread:

1. Use common symbols: a box with crossing arrows is a switch, a round one with arrows is a router, a brick wall is a firewall.
2. Label links with interface names on **both** ends (`g0/1`) and speed if relevant.
3. Label networks with address and prefix (`192.168.10.0/24`).
4. Put a date and an author on it. An outdated diagram is worse than none, because people trust it.
@example The missing diagram
A fault report says: “Finance cannot reach the printer.” The logical diagram shows that finance is in 10.1.20.0/24, the printer in 10.1.90.0/24, and that traffic between them passes the router R2. The physical diagram shows that R2 is on the third floor, connected to port 24 of switch SW3. The first map tells the technician *what* to test, the second *where* to go.
@check
? You need to know which wall socket belongs to which switch port. Which document helps?
- The logical diagram of the network :: It shows subnets and gateways, not sockets.
+ The cabling plan
- The routing table of the router :: It contains networks and next hops.
- The list of all IP addresses in use :: An address says nothing about the socket.
= Sockets, ports and cables are physical facts.
? A hub connects five PCs with one cable each. What are the topologies?
- Physically a bus, logically a star :: The cables all meet at the centre, which is a physical star.
- Star in both of the two views :: A hub repeats everything to everyone, so data flow is shared.
- Full mesh in both of the views :: Every PC has only one cable.
+ Physically a star, logically a bus
= The cabling forms a star. The behaviour, one sender at a time and everyone hears it, is that of a bus.
? Which details belong in a *logical* diagram? Choose all that apply.
- Cable colours :: These are physical details.
+ Subnet addresses
- Rack positions :: They belong in the physical plan.
+ Default gateways
= The logical view describes addressing and data flow. Colours and racks are physical details.
@practice Observe hub and switch | flow net=hub from=A to=B
Use the tool above. Press **Send** and step to the end. Then answer using what you saw.
? After A’s ARP request reaches the hub, how many other PCs does the hub repeat it to?
- 1 :: A switch would do this with a known address.
- 2 :: Count the PCs again: four in all.
+ 3
- 0 :: Then nobody would ever receive anything.
= Four PCs are connected. The hub repeats the signal to every port except the one it came from: three.
? What do C and D do with the ping that is meant for B?
- They never receive it, as the hub knows where B is :: With a switch that would be true once addresses are learned. A hub repeats everything.
+ They receive it and ignore it, as the MAC is not theirs
- They answer instead of B, since they are faster :: Only the owner of the address answers.
- They forward it to B, so that it arrives for certain :: End devices do not forward anything.
= On a hub every device receives every frame. The network adapter discards those not addressed to it.

== challenge | Challenge: choose a topology under pressure | 9
@text
You are planning the network of a small television studio:

- 24 workstations, a normal office environment.
- 4 playout servers. If any two of them lose contact with each other during a live show, the show stops.
- A budget that allows two central switches, but not much more.

Use the topology tool to test your ideas.
@tool topologies
@quiz
?input The four playout servers are to be fully meshed among themselves. How many links does that take?
+ 6
= 4 × 3 ÷ 2 = 6. With so few nodes a full mesh is affordable.
? How many arbitrary links between the four fully meshed servers can fail before two of them could be completely cut off from each other?
- 1 :: After one failure each server still has two links.
- 2 :: After two failures every server still has at least one working link, and the others can relay.
+ 3
- 6 :: Then nothing at all would work any more; it goes wrong earlier.
= To isolate one server you must cut all three of its links. With two failures, some path always remains.
? Which arrangement is best for the 24 workstations?
+ A star to an access switch with an uplink to each central switch
- A full mesh, in which every workstation is linked to all the others :: That would take 276 links.
- A bus along the desks, because this saves the greatest amount of cable :: A single break would stop all 24 workstations.
- A ring through all the workstations, closed at the last of the desks :: Switching off workstations would interrupt or degrade the ring.
= The star contains cable faults, and two uplinks remove the central switch as a single point of failure.
? With two central switches, what remains a single point of failure for a workstation?
- Either one of the two central switches :: If one fails, the uplink to the other still works.
- The playout servers of the studio :: The workstation runs without them.
- Nothing, everything exists twice :: Count the cables that lead to one desk.
+ Its cable and its access switch
= Redundancy is added where many depend on a component. One workstation’s cable is a risk that is usually accepted.

%% media | Transmission Media | Copper, fibre and radio: how bits become signals and how to choose the right carrier.
== copper-and-fibre | Copper and fibre | 14
@goals
- Compare twisted-pair copper with single-mode and multimode fibre
- Explain what twisting, shielding and the 100 m limit are about
- Select a cable for a given distance, speed and environment
@terms
- Twisted pair: copper wires twisted in pairs so that interference affects both wires equally and cancels out
- Category (Cat): a performance class of copper cabling, for example Cat 5e, Cat 6, Cat 6A
- Attenuation: the loss of signal strength over distance
- Multimode fibre: glass fibre with a wider core, for hundreds of metres
- Single-mode fibre: glass fibre with a very thin core, for kilometres
@theory
### Bits must become something physical
A cable does not carry ones and zeros. It carries voltage changes, light or radio waves that *stand for* ones and zeros. Every medium weakens signals over distance (**attenuation**) and exposes them to disturbance (**noise**). All limits you will meet, such as “100 metres”, come from these two effects.

::signal bits=1011001 | The same bits as two different electrical signals. Change the bits and compare.
### Twisted-pair copper
The usual LAN cable has eight wires in four twisted pairs, ending in an 8P8C plug (commonly called RJ45). Each pair carries the same signal with opposite polarity. Interference hits both wires alike, and because the receiver looks only at the *difference*, it largely disappears. Twisting keeps both wires equally exposed.

| Category | Typical use | Distance |
|---|---|---|
| Cat 5e | 1 Gbit/s (often 2.5) | 100 m |
| Cat 6 | 1 Gbit/s; 10 Gbit/s | 100 m; about 55 m |
| Cat 6A | 10 Gbit/s | 100 m |
| Cat 8 | 25 and 40 Gbit/s in data centres | 30 m |

The 100 m limit covers the *whole channel*, usually 90 m of fixed cabling plus 10 m of patch cords. Shielded cable helps next to motors or in factories, but only if the shield is properly grounded.
### Optical fibre
Fibre guides light through a glass core thinner than a hair. It is immune to electromagnetic interference, conducts no lightning and spans long distances.

| | Multimode | Single-mode |
|---|---|---|
| Core | 50 or 62.5 µm | about 9 µm |
| Light source | Cheaper lasers (VCSEL) | Precise lasers |
| Typical reach | 300–550 m, depending on speed | 10, 40, 80 km and more |
| Usual jacket | Aqua (OM3/OM4) | Yellow (OS2) |

Fibre links normally use two strands, one per direction, and plug into exchangeable modules such as SFP+. The module, the fibre type and the far end must match.
### How to choose
1. Longer than 100 m, or between buildings? Fibre.
2. Strong interference, or different electrical grounding at both ends? Fibre.
3. To a desk, phone, camera or access point? Copper, because it can also deliver power (PoE).
4. Very high speed inside a rack? Short copper “DAC” cables or fibre.
@example The warehouse gate
A camera is to be mounted at a warehouse gate 160 m from the nearest switch. A technician uses one long Cat 6 cable. In the workshop it works; at the gate the link drops in and out, worse on warm days, because attenuation grows with temperature. The channel is simply too long. Two clean solutions: a fibre run with a small powered switch at the gate, or an intermediate switch within 100 m of both ends.
@check
? Two buildings 400 m apart must be linked at 10 Gbit/s. What do you install?
- Cat 6A copper :: Cat 6A reaches 10 Gbit/s only up to 100 m.
+ Single-mode fibre
- Cat 8 copper, double-shielded :: It is limited to about 30 m.
- A repeater for the Wi-Fi :: It halves the airtime and never reaches 10 Gbit/s.
= Beyond 100 m copper Ethernet is out. Single-mode reaches 400 m easily; OM4 multimode would be at its limit of about 400 m. Fibre also isolates the buildings electrically.
? Why are the wires in a network cable twisted in pairs?
- To make the cable stronger and easier to lay :: That is a matter of the jacket.
- So that four conversations stay secret from each other :: Twisting does not encrypt.
- To shorten the way which the signal has to travel :: Twisting makes the wires slightly longer.
+ So that interference on both wires cancels out
= The receiver measures the difference between the two wires. What hits both equally cancels out.
? A link works on a 5 m patch cord but loses data on a 130 m cable of the same category. What is the main reason?
+ Attenuation: the signal is too weak at the end
- Colour: the longer cable is not the same as the short one :: The colour of the jacket has no effect.
- Addressing: the IP addresses are too far apart :: Addresses have no length in metres.
- Material: copper cannot carry data beyond 50 m :: Up to 100 m is standard.
= Twisted-pair Ethernet is specified for a 100 m channel. Beyond that, attenuation and noise are out of specification.

== radio | Wireless as a medium | 12
@goals
- Explain why radio is a shared medium
- Compare the 2.4, 5 and 6 GHz bands
- List what weakens a wireless signal
@terms
- Frequency band: a range of radio frequencies reserved for a use, for example 5 GHz Wi-Fi
- Channel: a section of a band used by one wireless cell
- Interference: other signals that disturb reception
- dBm: a logarithmic unit of signal power; values closer to zero are stronger
@theory
### Everybody shares the air
A switch gives each device its own cable. Radio gives all devices the *same* air. If two transmit on the same channel at the same time, neither is understood. Devices in a Wi-Fi cell therefore take turns: listen first, wait a random time, then send. Two consequences follow:

- The advertised speed is divided among all active devices, and part of it is spent on coordination.
- One slow, distant device occupies the air longer and slows everyone.
### Bands: reach versus capacity
| Band | Reach through walls | Capacity | Remarks |
|---|---|---|---|
| 2.4 GHz | Best | Lowest | Only three non-overlapping 20 MHz channels: 1, 6, 11. Shared with Bluetooth and microwave ovens |
| 5 GHz | Medium | High | Many channels; some must be vacated when radar is detected |
| 6 GHz | Shortest | Highest | Wi-Fi 6E and newer devices only |

Higher frequencies are weakened more by walls, but offer more room. The usual design is many small cells at 5 and 6 GHz, instead of a single loud one at 2.4 GHz.
### What weakens the signal
1. **Distance.** Doubling the distance in free space costs about 6 dB, a quarter of the power.
2. **Materials.** Drywall costs about 3 dB, brick around 8, reinforced concrete 15 or more; metal and foil-coated glass reflect almost everything.
3. **People and water.** Bodies absorb radio, which is why a full lecture hall behaves differently from an empty one.
4. **Interference.** Neighbouring networks on the same channel.

Signal strength is given in dBm. About −50 dBm is very good, −67 dBm is a common target for voice and video, and below −80 dBm connections become unreliable. Because the scale is logarithmic, −60 is *ten times* stronger than −70.
@example The meeting-room mystery
Video calls in a glass meeting room stutter, although the access point is only eight metres away. A survey shows −78 dBm inside the closed room and −52 dBm in front of the door. The heat-insulating glass has a thin metal coating that reflects radio. More transmission power would not help much, since the laptop’s answers must also get out. An access point *inside* the room solves it.
@check
? Forty students use one access point and each gets only a few Mbit/s, although the box says “1200 Mbit/s”. What is the main reason?
- The cable of the access point is too short :: The length is irrelevant as long as it is under 100 m.
+ All of them share the airtime of one channel
- Each student would need a separate network name :: More names even cost additional airtime.
- Wi-Fi is limited to ten devices by its standard :: There is no such rule.
= Radio is a shared medium. Capacity is divided, and coordination takes its share.
? Which measurement indicates the strongest signal?
- −60 dBm :: Good, but further from zero than the best one.
- −75 dBm :: This is already on the weak side.
+ −45 dBm
- −90 dBm :: Closer to zero is stronger; −90 dBm is barely above noise.
= dBm values are negative here. The closer to zero, the stronger.
?match Match each band with its typical property.
+ 2.4 GHz -> Longest reach, three non-overlapping channels
+ 5 GHz -> Good compromise with many channels
+ 6 GHz -> Highest capacity, shortest reach, new devices only
= With rising frequency, capacity increases and reach decreases.

== challenge | Challenge: cable a vineyard | 9
@text
A vineyard wants to connect the following places to the switch in its main house:

- **A** the office on the same floor, 35 m of cable, one PC and one IP phone that should be powered over the network
- **B** the press house, 600 m away, with large electric motors
- **C** visitors’ phones on the terrace
- **D** a server in the same rack, 2 m, 10 Gbit/s
@quiz
?match Assign the most suitable medium to each place.
+ A: office with IP phone -> Cat 6 copper with PoE
+ B: press house, 600 m -> Single-mode fibre
+ C: visitors on the terrace -> Wi-Fi
+ D: server in the same rack -> Short DAC or Cat 6A patch cable
= Distance and motors rule out copper for B. The phone needs power, which speaks for copper in A. Mobile visitors need radio, and 2 m at 10 Gbit/s is ideal for DAC or Cat 6A.
? Someone suggests joining six 100 m copper sections with plug couplers to reach the press house. Why does this fail?
- Couplers change the IP address of everything behind them :: They are only pieces of metal and plastic.
- Copper cannot be laid outdoors at all, only inside houses :: Outdoor-rated copper exists. Distance is the problem.
- Six cables one after another need six different protocols :: The protocol does not notice how many pieces there are.
+ Couplers do not refresh the signal, and losses add up
= Only an active device such as a switch regenerates signals. Passive couplers add even more loss.
? The terrace access point shows −82 dBm on phones at the far tables. What is the best improvement?
- A longer and more complicated password :: It changes nothing about the signal.
+ A second access point nearby, on another channel
- A second access point on the same channel for more power :: Same-channel cells share airtime and disturb one another.
- A faster switch in the main house of the vineyard :: The weak section is the radio.
= The signal is too weak at the far tables. A closer access point improves both directions, and a different channel avoids contention.
? The fibre link to the press house stays dark. The fibre is single-mode; the module at one end is for multimode. What is the likely cause?
- The PC in the press house does not have an IP address yet :: A dark link is a physical problem that exists before any addressing.
- The motors interfere with the light inside the fibre :: Light in glass is immune to electromagnetic interference.
+ The optical modules do not match each other
- The fibre is too short, it needs at least one kilometre :: Single-mode also works over a few metres.
= Module type, fibre type and both ends must match. Different core sizes and wavelengths lose most of the light.

%% packets | How Data Travels | Why messages are cut into packets, and what is written on the envelope.
== packet-switching | Packets instead of reserved lines | 12
@goals
- Compare circuit switching with packet switching
- Explain why packets of one message may take different paths
- Name what can happen to a packet on the way: delay, loss, reordering
@terms
- Packet: a limited piece of data with its own addressing information
- Circuit switching: reserving a path exclusively for the length of a conversation
- Packet switching: sending independent packets that share the links
- Congestion: more traffic arrives at a link than it can carry
- Best effort: delivery without a guarantee
@theory
### Two ways to share a line
The classic telephone network used **circuit switching**. Dialling reserved a path from end to end. While you were silent, the line was still yours and nobody could use it. Quality was constant, but utilisation poor.

Computers communicate in bursts: a click, a load of data, then a minute of reading. Reserving a line for that is wasteful. **Packet switching** cuts data into pieces of limited size, labels each one with source and destination, and lets the packets of all users share the links.

::packets | Send a message as packets, then break a link while they are travelling.
### What happens to a message
1. The sender splits the message into pieces, typically up to about 1460 bytes of content.
2. Each piece receives a header with source, destination and a number.
3. Each router decides *independently for each packet* where to send it next.
4. The receiver sorts the pieces by number and asks for missing ones.

If a link fails halfway, later packets take another route. No connection has to be set up again. This robustness was one of the reasons for the design.
### Nothing is guaranteed
Because links are shared, a router’s output may be busy. Packets then wait in a queue (**delay**), and when the queue is full, they are discarded (**loss**). Packets that take different paths may also arrive in a different order.

The Internet’s delivery service is therefore called **best effort**: it tries, but promises nothing. Reliability is added by the end devices, for instance by TCP, which you will meet in module 4. This is a deliberate division of labour: a simple network, intelligent ends.
@example A video call during a download
Your video call and a large download share a 20 Mbit/s line. The download’s packets fill the router’s queue, and the call’s packets have to wait behind them. The voice becomes choppy, although the line “still works”. With circuit switching the call would have had its reserved share, but the unused capacity would have been lost to the download when nobody was speaking.
@check
? What is the main advantage of packet switching for computer traffic?
- Every packet is guaranteed to arrive at its destination :: Guarantees are exactly what best-effort delivery lacks.
+ Many users share a link, and idle capacity is not wasted
- Packets never have to wait in the queue of a router :: They do, as soon as more arrives than can leave.
- The path is reserved for the whole of the conversation :: That describes circuit switching.
= Computer traffic comes in bursts. Sharing links packet by packet avoids idle reserved capacity.
? Packets 1, 2, 3 are sent. The receiver gets 1, 3, 2. What explains this?
- The sender has numbered them in the wrong order :: The numbers are right; that is how the mix-up was noticed.
- Packet 2 had no destination address when it left :: Without an address it would not have arrived.
- Nothing, as this cannot happen with packets at all :: It happens every day.
+ Packet 2 took another path or waited longer
= Each packet is forwarded independently, so reordering is possible. The receiver uses the numbers to restore the order.
? A router’s output queue is full. What does it do with the next packet for that link?
+ It discards it
- It sends it back to the sender for storage :: The sender learns nothing, or only that it is missing.
- It stores it on disk until the link is free :: Routers only have a small queue in memory.
- It increases the bandwidth of the link :: The link cannot do more than it can.
= A full queue means loss. End systems detect this and send again, or accept the gap.

== encapsulation-intro | Envelopes inside envelopes | 11
@goals
- Explain header, payload and encapsulation with an everyday analogy
- State why a frame changes at every router while the packet inside survives
- Use the units segment, packet and frame correctly
@terms
- Header: control information placed in front of the data, such as addresses
- Payload: the content that a header describes
- Encapsulation: wrapping data in a header, and the result as the payload of another header
- Frame: the unit sent on one link, for example an Ethernet frame
@theory
### A letter within a letter
You write a letter to a colleague in another branch. You put it in an envelope with **name and department**. The post room puts that into a larger envelope with the **street address** of the branch. The courier adds a **transport label** for tonight’s trip.

At the other end the layers are removed in reverse: courier label, outer envelope, inner envelope, letter. Nobody needed to understand the layers inside. Networks work the same way:

| Layer of wrapping | Contains | Unit |
|---|---|---|
| Transport header | Port numbers: which application | Segment |
| IP header | IP addresses: which host, worldwide | Packet |
| Ethernet header and trailer | MAC addresses: which device on this link | Frame |

::encapsulation model=tcpip | Step through the wrapping on the sending side and the unwrapping at the receiver.
### What changes on the way
At each router the outermost wrapping is removed and a new one is added, because the next link has a different sender and receiver. The packet inside continues with the **same IP addresses** (as long as no address translation is involved).

1. PC to router: frame addressed to the router’s MAC, packet addressed to the server’s IP.
2. Router removes the frame, reads the destination IP and chooses the next link.
3. Router to server: *new* frame addressed to the server’s MAC, *same* packet inside.

The courier label changes at every depot, the street address does not.
### Overhead
Wrapping costs space. A full Ethernet frame on the wire takes 1538 byte-times, of which at most 1460 are TCP content: about 95 %. With tiny messages the ratio is far worse: one keystroke in a remote terminal is 1 byte of content in a frame of at least 64 bytes.
@example Reading a parcel’s label
A support engineer captures traffic on a user’s PC and sees a frame whose destination MAC belongs to the office router, while the destination IP is a server in Singapore. A beginner suspects an error. It is exactly right: the frame only has to reach the first router, the packet has to reach Singapore.
@check
?order Order the wrapping as the sender adds it, starting with the application’s data.
+ Application data
+ Transport header with port numbers
+ IP header with IP addresses
+ Ethernet header with MAC addresses
= Encapsulation goes from the inside out: data, segment, packet, frame.
? A PC sends a packet to a server behind two routers. Which address stays the same all the way (without address translation)?
- The destination MAC address :: It names the next device on each link and changes at each router.
+ The destination IP address
- The source MAC address :: Each router puts its own MAC here.
- None of these addresses :: The packet has to remember where it is going.
= IP addresses identify the end points. MAC addresses only identify the two devices on the current link.
? What is the payload of an Ethernet frame that carries web traffic?
- The MAC addresses :: These are in the frame’s header.
- The text of the page :: The page is further inside, wrapped by TCP and IP headers.
+ The IP packet
- The signal on the cable :: It carries the whole frame, including the header.
= Each layer treats everything it receives from above as payload. For Ethernet, that is the whole IP packet.
@practice Follow the frame across a router | flow net=two-subnets from=PC1 to=SRV1
Send a ping from PC1 to SRV1. Step through it and open the frame details before and after router R1.
? Between PC1 and the router, whose MAC address is the destination of the ping’s frame?
- SRV1’s :: PC1 never learns SRV1’s MAC address. It is in another network.
- SW1’s :: A switch forwards frames, it is not their addressee.
- The broadcast address :: That was used for the ARP request, not for the ping.
+ That of R1
= SRV1 is in another subnet, so the frame is addressed to the default gateway R1.
? What happens to the destination IP address when R1 forwards the ping?
+ It stays 10.0.0.10
- It becomes R1’s address :: Then the packet would end at R1.
- It becomes a broadcast address :: The packet is meant for one host.
- It is removed from the header :: The next router would not know where to send it.
= Routers rebuild the frame, not the packet’s addresses.
? What does change in the IP header at R1?
- The source IP address :: Only address translation would do that.
+ The TTL: one less
- The protocol number :: The content is still a ping.
- Nothing at all in it :: Compare the TTL in the frame details before and after R1.
= Every router decreases the time to live by one. It limits the life of packets that travel in circles.

== challenge | Challenge: explain a strange delivery | 9
@text
A capture was made on two links of the same journey. PC 192.168.1.10 sends to server 10.0.0.10 through router R1.

| | Link 1 (PC side) | Link 2 (server side) |
|---|---|---|
| Source MAC | PC | **X** |
| Destination MAC | **Y** | Server |
| Source IP | 192.168.1.10 | **Z** |
| TTL | 128 | **W** |
@quiz
?match Fill in the unknown values.
+ X -> MAC of R1 (server-side interface)
+ Y -> MAC of R1 (PC-side interface)
+ Z -> 192.168.1.10
+ W -> 127
= The router receives the frame on one interface and builds a new one on the other. IP addresses stay, the TTL drops by one.
? 3000 packets of a file arrive, but packet 1712 is missing. The network is purely best effort. Who notices and repairs this?
- The router that dropped it :: A router forgets a dropped packet immediately.
- The switch next to the server :: It does not look at the numbers.
+ The end devices, by TCP
- Nobody; the file stays damaged :: That would be so only if the application used a transport without repair.
= Reliability is the job of the end systems. The receiver reports the gap and the sender repeats the packet.
? A provider advertises: “Our network is circuit-switched for your voice calls.” What advantage does this describe, and what is its price?
- Higher utilisation, but the delay varies all the time :: That is the profile of packet switching.
- Guaranteed encryption, but it takes longer to set up :: A reserved line is not encrypted.
- Automatic rerouting, but with much more overhead :: A reserved path does not reroute.
+ Constant quality, but silence wastes capacity
= Reserved capacity gives steady quality and is wasted during silence.
? A link fails while a file is transferred over a meshed packet network. What happens ideally?
- The transfer has to restart from the beginning :: Only the missing packets are repeated.
+ Packets take another route, lost ones are repeated
- The network waits until the link has been repaired :: The routers choose another path.
- The receiver hears a busy tone, and the sender hangs up :: This belongs to the telephone network.
= Independent forwarding means that no reserved path has to be set up again. That robustness is a core idea of packet switching.

%% addresses | Names, Addresses and Ports | The identifiers on every packet and what each one is responsible for.
== mac-ip-port | Three addresses, three questions | 13
@goals
- State which question each of MAC address, IP address and port answers
- Explain why both MAC and IP addresses are necessary
- Read all three from a host’s configuration or a connection list
@terms
- MAC address: a 48-bit hardware address of a network adapter, valid on the local link
- IP address: a logical address that identifies a host and the network it is in
- Port number: a 16-bit number identifying an application or service on a host
- Socket: the combination of IP address and port, for example 192.0.2.10:443
@theory
### Three questions
| Identifier | Question | Example | Valid |
|---|---|---|---|
| MAC address | Which adapter on *this link*? | `02:00:5E:00:01:01` | Local network |
| IP address | Which host, and in which network? | `192.168.1.10` | Across networks |
| Port | Which application on that host? | `443` | Inside one host |

Compare a letter to an apartment building: the IP address is street and house number, the port is the flat, and the MAC address is the face the courier looks for at the door.
### Why not just one address?
A MAC address says nothing about **location**. It is assigned to the adapter, usually by the manufacturer, and stays the same in Tokyo and Turin. If routers had to forward by MAC address, every router would need a list of all devices in the world.

An IP address is structured: its front part names the network. Routers only need to know where *networks* are, as the postal service sorts by country and city before looking at the street. The price is that an IP address changes when a device moves to another network.

So both are needed: IP to find the right network across the world, MAC to hand over the frame on the last few metres and on every link in between.
### Ports: one address, many conversations
Your laptop has one IP address, but mail, browser and a call run at the same time. Ports keep them apart. Servers listen on **well-known** ports so that clients know where to knock:

| Port | Service |
|---|---|
| 22 | SSH |
| 53 | DNS |
| 80 / 443 | HTTP / HTTPS |
| 25 | SMTP (mail between servers) |
| 3389 | Remote Desktop |

Clients use a temporary (**ephemeral**) port, a random high number. A conversation is identified by the full set: protocol, source IP, source port, destination IP, destination port.

::terminal net=two-subnets dev=PC1 | Type `ipconfig /all` to see a host’s own addresses, then `ping 192.168.1.20` followed by `arp -a`.
@example Two browser tabs
You open the same news site in two windows. Both connections go from the same laptop to the same server IP and port 443. The answers still end up in the right window, because the laptop uses two different source ports, for example 51514 and 51515. Remove ports from the picture and the laptop would not know which window a packet belongs to.
@check
?match Match each identifier with what it finds.
+ MAC address -> The adapter on the local link
+ IP address -> The host and its network, across routers
+ Port number -> The application on the host
= Each address type answers its own question; a packet carries all three.
? Why can the Internet not simply forward by MAC address?
- MAC addresses are kept secret by the vendors :: They are in every frame.
- MAC addresses are longer than IPv6 addresses :: MAC addresses have 48 bits, IPv6 addresses 128.
+ A MAC does not say where a device is
- Routers do not have any MAC addresses at all :: Every router interface on an Ethernet link has one.
= Without structure, every router would need an entry for each device in the world. IP addresses contain the network part.
? A laptop is taken from the office to a hotel. Which identifiers normally change?
- Its adapter’s built-in MAC address :: It belongs to the adapter, not to the place.
+ Its IP address
- Both of the two addresses :: The built-in one travels along.
- Neither of the two addresses :: The hotel has its own range.
= The IP address belongs to the network the laptop is in. The built-in MAC belongs to the adapter. (Many systems additionally use a random MAC per Wi-Fi network for privacy.)
@practice Read the addresses of a host | terminal net=two-subnets dev=PC1
Use the terminal of PC1. Commands: `ipconfig /all`, `ping`, `arp -a`.
?input What is PC1’s default gateway?
+ 192.168.1.1
= `ipconfig` lists it as “Default Gateway”: the router’s address in PC1’s own network.
? Ping 192.168.1.20 and 10.0.0.10, then run `arp -a`. For which addresses does PC1 have a MAC address?
- 192.168.1.20 and 10.0.0.10 :: 10.0.0.10 is in another network. Look again at the ARP output.
- Only 10.0.0.10 :: It is the one address that cannot appear here.
- All three addresses that occur :: The distant one is missing.
+ 192.168.1.20 and 192.168.1.1
= ARP works only in the local network. For the remote server, PC1 needs the MAC address of its gateway.

== names | Names for humans | 9
@goals
- Explain why names exist next to addresses and who translates them
- Separate name problems from connectivity problems
- Read the parts of a URL
@terms
- Hostname: a readable name for a device
- DNS: Domain Name System, the distributed directory that maps names to addresses
- URL: a complete web address including protocol, host, optional port and path
@theory
### People remember names, packets need numbers
You know `www.example.com`, but routers forward only by IP address. Before the first packet can be sent to a web server, the name has to be translated. This is what the **DNS** does: your computer asks a DNS server “What is the address of this name?” and receives a number.

Names have a second advantage: they stay stable. If a company moves its site to a new server, it changes one DNS entry, and customers notice nothing.
### Reading a URL
`https://shop.example.com:8443/items?id=42`

| Part | Meaning |
|---|---|
| `https` | Protocol, and with it the default port 443 |
| `shop.example.com` | Host name, to be translated by DNS |
| `:8443` | Port, only stated when it differs from the default |
| `/items?id=42` | Path and parameters, of interest only to the web server |

The name and the port become part of the network communication; the path is a matter between the browser and the server.
### Name fault or network fault?
When “the Internet does not work”, one test separates two worlds:

1. Reach the target by **IP address** (`ping 198.51.100.7`).
2. Reach the target by **name** (`ping www.example.test`).

If 1 works and 2 fails, packets are travelling fine and only the name service is faulty. If both fail, look at connectivity first. A second or two for this test can save an hour of looking in the wrong place.

::terminal net=internet dev=PC1 | Try `ping 198.51.100.7`, `ping www.example.test` and `nslookup www.example.test`.
@example Moving a web shop
A shop moves to a new provider on a Sunday. The IP address changes from 192.0.2.10 to 198.51.100.7. The administrator updates one DNS record. Some customers still see the old server for an hour, because their DNS servers remember (cache) the previous answer for a time that the shop itself had set. A careful administrator lowers this time a day *before* the move.
@check
? `ping 198.51.100.7` succeeds, `ping www.example.test` reports “could not find host”. Where is the fault?
- In the network cable :: Packets do reach the target.
+ In the DNS
- In the web server software :: The ping by address already answered; the web service has not been tested.
- In the default gateway :: A remote address was reached, so the gateway works.
= Packets are delivered, only the translation from name to address fails.
? Which port does a browser use for `https://learn.example.org/start`?
- 80 :: This is the default for http without the s.
- 53 :: This is DNS.
+ 443
- 8443 :: Only if the URL says so.
= Without an explicit port the default of the protocol applies: 443 for https.
? What is the benefit of names when a server moves to a new address?
+ Only the DNS record changes, not the name
- The server keeps its old MAC address as well :: This has nothing to do with the name.
- Routers forward by name from then on :: Routers never forward by name.
- The port number adapts automatically :: The port stays what it was.
= A name is a stable label; the address behind it can change.
@practice Resolve and reach | terminal net=internet dev=PC1
Use `nslookup`, `ping` and `curl` on PC1.
?input Which IP address does www.example.test have?
+ 198.51.100.7
= `nslookup www.example.test` returns the A record held by the DNS server.
?input Which DNS server does PC1 ask?
+ 198.51.100.53
= nslookup prints the server first; `ipconfig /all` shows it as well.
? What does `nslookup nothing.example.test` report?
- “Request timed out”: no answer from the server :: The server answers, and quickly.
- The address of the default gateway instead :: It never steps in for a name.
+ “Non-existent domain”: no such name
- An empty line in the place of the address :: The answer is explicit.
= The DNS server is reachable and gives a clear negative answer. A timeout would be a different problem.

== challenge | Challenge: two desks, one address | 14
@lab ip-conflict

%% numbers | Numbers Networks Use | Binary and hexadecimal, just enough to be fluent for everything that follows.
== binary | Binary without fear | 14
@goals
- Convert any number from 0 to 255 to binary and back
- Explain why one byte has 256 values
- Recognise the nine patterns that matter in network masks
@terms
- Bit: one binary digit, 0 or 1
- Byte (octet): a group of eight bits
- Place value: what a digit is worth because of its position
- Most significant bit: the leftmost bit, worth the most
@theory
### Counting with two digits
Decimal numbers use ten digits, and each position is worth ten times the one to its right. In binary there are two digits, and each position is worth **twice** the one to its right. For eight bits the values are:

| Bit | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th |
|---|---|---|---|---|---|---|---|---|
| Value | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

A binary number is a shopping list: a 1 means “take this value”, a 0 means “leave it”. `11000000` is 128 + 64 = 192.

::bits value=192 | Click the bits. Try to build 168, then 10, then 255.
### From decimal to binary
Go from left to right and ask each time: *does this value still fit?* Example: 172.

1. 128 fits: write 1, 44 remain.
2. 64 does not fit: 0.
3. 32 fits: 1, 12 remain.
4. 16 does not fit: 0.
5. 8 fits: 1, 4 remain.
6. 4 fits: 1, 0 remain.
7. 2 and 1: 0 and 0.

Result: `10101100`. To check, add up: 128 + 32 + 8 + 4 = 172.
### Why this matters in networking
An IPv4 address is a 32-bit number. For our eyes it is split into four bytes in decimal: `192.168.1.10`. All eight bits set give 255, so no part can be larger than that, and with zero there are 256 possible values: 2⁸.

Network masks consist of ones followed by zeros. A mask byte can therefore take only nine values:

| Ones | Binary | Decimal |
|---|---|---|
| 0 | 00000000 | 0 |
| 1 | 10000000 | 128 |
| 2 | 11000000 | 192 |
| 3 | 11100000 | 224 |
| 4 | 11110000 | 240 |
| 5 | 11111000 | 248 |
| 6 | 11111100 | 252 |
| 7 | 11111110 | 254 |
| 8 | 11111111 | 255 |

If you ever see 255.255.255.100 as a mask, you know at once that it is a mistake.
@example Bits as switches
An old network card has eight tiny switches to set its number. The manual says “Set to 37”. The technician thinks 32 + 4 + 1 and flips the third, sixth and eighth switch: `00100101`. The device that reads the switches does the same addition in reverse. Nothing about binary is more complicated than that.
@check
?input Convert 200 to binary (8 bits).
+ 11001000
= 128 + 64 + 8 = 200, so bits 1, 2 and 5 are set.
?input Convert 01001101 to decimal.
+ 77
= 64 + 8 + 4 + 1 = 77.
? Which number cannot be a byte of a network mask?
- 240 :: 11110000, four ones and then zeros.
- 252 :: 11111100 is valid.
- 128 :: 10000000 is valid.
+ 208
= 208 is 11010000. The ones are not contiguous.
@practice Build numbers from bits | bits value=0 pass=0.75
Use the switches of the tool, or work on paper and check yourself with it.
?input Which decimal number is 10101000?
+ 168
= 128 + 32 + 8 = 168, the second byte of many private addresses.
?input How many bits are set in the binary form of 224?
+ 3
= 224 = 128 + 64 + 32 = 11100000.
?input Which decimal value do you get by inverting all bits of 192?
+ 63
= 11000000 becomes 00111111 = 63. Equivalent: 255 − 192. You will need this for wildcard masks.
?input Write 10 as an 8-bit binary number.
+ 00001010
= 8 + 2 = 10.

== hexadecimal | Hexadecimal and MAC addresses | 11
@goals
- Convert between binary, hexadecimal and decimal for one byte
- Read a MAC address and find its vendor part
- Explain why hexadecimal is used at all
@terms
- Hexadecimal: number system with base 16, digits 0–9 and A–F
- Nibble: four bits, exactly one hexadecimal digit
- OUI: organisationally unique identifier, the first three bytes of a MAC address, assigned to a vendor
@theory
### A shorthand for bits
Long binary numbers are error-prone for people. Decimal is compact, but hides the bits. **Hexadecimal** has both advantages: one digit corresponds to exactly four bits.

| Hex | Binary | Dec | Hex | Binary | Dec |
|---|---|---|---|---|---|
| 0 | 0000 | 0 | 8 | 1000 | 8 |
| 1 | 0001 | 1 | 9 | 1001 | 9 |
| 2 | 0010 | 2 | A | 1010 | 10 |
| 3 | 0011 | 3 | B | 1011 | 11 |
| 4 | 0100 | 4 | C | 1100 | 12 |
| 5 | 0101 | 5 | D | 1101 | 13 |
| 6 | 0110 | 6 | E | 1110 | 14 |
| 7 | 0111 | 7 | F | 1111 | 15 |

A byte is therefore always two hex digits, from `00` to `FF`. The prefix `0x` only marks the notation: `0x10` is sixteen, not ten.
### Converting a byte
From binary: split into two nibbles and translate each. `10101100` → `1010` `1100` → `AC`.

From hex to decimal: first digit × 16 + second digit. `AC` → 10 × 16 + 12 = 172.

::bits value=172 | The tool shows binary, decimal and hexadecimal side by side.
### Reading a MAC address
A MAC address has 48 bits, so 12 hex digits: `3C:5A:B4:12:9F:07`. Notations differ, the content does not: `3C-5A-B4-12-9F-07` on Windows, `3c5a.b412.9f07` on Cisco devices.

- The first three bytes are the **OUI**, which identifies the vendor.
- The last three are assigned by the vendor.
- `FF:FF:FF:FF:FF:FF` is the **broadcast** address: every device on the link listens.
- If the second hex digit is 2, 6, A or E, the address was assigned locally by software, not by a vendor. Phones use such random addresses for privacy, and this platform’s simulated devices use them too.
@example Finding the unknown device
The switch lists an unknown device with the MAC `00:1B:63:…` on port 14. A look into the public OUI registry shows the vendor of the adapter. The administrator now knows to look for a device of that brand in the room behind port 14. The hint is helpful but not proof, since MAC addresses can be changed in software.
@check
?input Convert the binary number 11110001 to hexadecimal.
+ F1
= 1111 = F and 0001 = 1.
?input What is the decimal value of the hexadecimal number 1F?
+ 31
= 1 × 16 + 15 = 31.
? How many bits does a MAC address have, and how many hex digits is that?
- 32 bits, 8 digits :: 32 bits is an IPv4 address.
+ 48 bits, 12 digits
- 128 bits, 32 digits :: That is an IPv6 address.
- 48 bits, 6 digits :: One hex digit covers four bits, so 48 bits need 12.
= 6 bytes × 8 = 48 bits; each hex digit stands for four bits.
? Which address is delivered to all devices on the link?
- 00:00:00:00:00:00 :: All zeros means “not known yet”.
- 02:00:5E:00:01:01 :: A locally assigned address of one device.
+ FF:FF:FF:FF:FF:FF
- 01:01:01:01:01:01 :: The last bit of the first byte makes it a group address, not one for everybody.
= All 48 bits set to one is the Ethernet broadcast address.

== challenge | Challenge: decode the label | 9
@text
A technician photographed a device label under bad light. Some fields are only readable in one notation. Reconstruct the rest without a calculator; the bit tool is available for checking.

`IP (hex): C0 A8 0A 1E` · `Mask, last byte (binary): 11100000` · `MAC: 0A:00:27:00:00:15`
@tool bits value=0
@quiz
?input What is the IP address in dotted decimal notation?
+ 192.168.10.30
= C0 = 192, A8 = 168, 0A = 10, 1E = 30.
?input What is the last mask byte in decimal?
+ 224
= 11100000 = 128 + 64 + 32 = 224.
? What does the second hex digit A of the MAC address `0A:00:27:…` tell you?
- The device is a broadcast target for everybody :: That would be all ones.
- The vendor code is missing, so the MAC is invalid :: The address is valid; nobody has bought the code.
- The device supports only IPv6 and no IPv4 :: A MAC address knows nothing of IP.
+ It was assigned locally, for example by software
= In 0A = 00001010 the second lowest bit of the first byte is set: a locally administered address, as used by virtual adapters.
?input A counter in the device shows 0x64 errors. How many is that in decimal?
+ 100
= 6 × 16 + 4 = 100.
?order Sort these values from smallest to largest.
+ Binary 00001111
+ Hex 10
+ Decimal 17
+ Binary 00010010
+ Hex 1F
= 15, 16, 17, 18, 31.

%% performance | Speed, Delay and Quality | Why a “fast” line can feel slow, and how to do the arithmetic.
== bandwidth | Bandwidth, throughput and units | 13
@goals
- Convert between bits and bytes and between the usual prefixes
- Calculate how long a transfer takes at best
- Distinguish bandwidth, throughput and goodput
@terms
- Bandwidth: the maximum data rate of a link, in bits per second
- Throughput: the data rate actually achieved
- Goodput: throughput of useful content only, without headers and repetitions
- Bottleneck: the slowest section of a path, which limits the whole
@theory
### Bits are not bytes
Network speeds are given in **bits** per second (lower-case b), file sizes in **bytes** (upper-case B). One byte has eight bits. A 100 Mbit/s line therefore carries at most 12.5 MB per second, not 100.

| Prefix | Network rates | Example |
|---|---|---|
| kilo (k) | 1 000 | 64 kbit/s: one classic voice call |
| mega (M) | 1 000 000 | 100 Mbit/s: a home line |
| giga (G) | 1 000 000 000 | 1 Gbit/s: an office port |
| tera (T) | 10¹² | A provider’s backbone |

Network rates always use powers of 1000. Operating systems sometimes count file sizes in powers of 1024 (KiB, MiB), a frequent cause of small deviations.
### How long does a transfer take?
`time = size in bits ÷ bandwidth in bits per second`

Example: a 750 MB file over 50 Mbit/s.

1. 750 MB × 8 = 6000 Mbit.
2. 6000 Mbit ÷ 50 Mbit/s = 120 s.

Two minutes is the ideal. Reality is slower because of headers, acknowledgements and other users. Subtracting 5–10 % is a good rule of thumb on an otherwise idle line.

::transfer size=750 rate=50 rtt=20 | Change size, rate and delay. Watch which one dominates for small and for large transfers.
### Three terms that are often mixed up
- **Bandwidth** is the width of the pipe: what the link could do.
- **Throughput** is the measured flow: what you get right now.
- **Goodput** is the part of it that is your file.

On a path across several links, the narrowest one decides. With a 10 Gbit/s server, a 1 Gbit/s LAN and a 40 Mbit/s Internet line, a download runs at 40 Mbit/s at best. A faster server changes nothing. Always find the **bottleneck** before you spend money.
### One download, three numbers
The same download looks different in every program. Windows counts in steps of 1024 but writes “MB” all the same; correctly this unit is called **MiB** (1 048 576 bytes). Providers count bits in steps of 1000.

::unitcheck mb=250 seconds=22 line=100 | Enter a download of your own: size, time and the rate in your contract.

A file downloaded with `curl` in our test: 22 068 596 bytes in 14.72 s. This is 1.50 MB/s, or 1.43 MiB/s, or 12.0 Mbit/s. All three are right. Only a comparison of the same units means anything.

@example The disappointed customer
A customer has ordered 200 Mbit/s and complains that downloads “only show 23”. The browser displays 23 MB/s, which is 184 Mbit/s. With headers and some other traffic, the line is delivering what was ordered. Knowing the units ended the complaint in one sentence.
@check
?input A line has 80 Mbit/s. How many megabytes per second is that at most?
~ number only
+ 10
= 80 ÷ 8 = 10 MB/s.
?input How many seconds does a 250 MB file take at least over 100 Mbit/s?
~ seconds
+ 20
= 250 × 8 = 2000 Mbit; 2000 ÷ 100 = 20 s.
? Server 10 Gbit/s, office LAN 1 Gbit/s, Internet line 100 Mbit/s. An employee in the office downloads from the server over the Internet. Which upgrade helps?
- The server’s network card :: It is already 100 times faster than the bottleneck.
+ The Internet line
- The office LAN with its switches :: It has ten times the capacity of the Internet line.
- All of them equally, step by step :: Only the narrowest section counts.
= The slowest section determines the rate. Improving any other section has no effect.

== latency | Latency, jitter and loss | 13
@goals
- Name the four components of delay
- Explain why more bandwidth does not reduce the delay of a long path
- Relate latency, jitter and loss to the needs of applications
@terms
- Latency: the time a packet needs from sender to receiver
- RTT: round-trip time, there and back, as shown by ping
- Propagation delay: travel time of the signal, determined by distance
- Jitter: variation of the delay between packets
- Packet loss: the share of packets that never arrive
@theory
### Where the time goes
Delay has four parts:

1. **Propagation**: distance ÷ speed of the signal. In fibre about 200 000 km/s, so 5 ms per 1000 km.
2. **Serialisation**: putting the bits onto the line. 1500 bytes take 12 ms at 1 Mbit/s, but only 0.012 ms at 1 Gbit/s.
3. **Processing**: the decision in each device, usually microseconds.
4. **Queuing**: waiting behind other packets. Zero on an idle network, hundreds of milliseconds on a congested one.

Buying more bandwidth improves parts 2 and 4. Part 1 is physics: from Frankfurt to Sydney (about 16 500 km directly) a signal in fibre needs at least 80 ms one way, 165 ms there and back, no matter what the line costs.
### Why latency hurts small transfers
Opening a web page involves many short exchanges: DNS, TCP handshake, TLS handshake, then the request. Each costs at least one round trip. At an RTT of 200 ms, four round trips are 0.8 s before the first byte of the page arrives, even at 10 Gbit/s.

So for a **large file** bandwidth dominates, for **many small exchanges** latency does. The calculator in the previous lesson shows this: set the size to 0.1 MB and vary the RTT.
### Jitter and loss
If voice packets are sent every 20 ms but arrive after 15, 40 and 22 ms, the delay varies: **jitter**. The receiver collects packets in a small buffer and plays them evenly, at the price of extra delay.

| Application | Bandwidth | Latency | Jitter | Loss |
|---|---|---|---|---|
| File download | Important | Hardly | No | Repaired by TCP, but slows down |
| Video on demand | Important | Hardly (buffer) | No | Repaired |
| Voice call | Low (about 100 kbit/s) | Under 150 ms one way | Under 30 ms | Under 1 % |
| Online game | Low | Very important | Important | Important |
@example Satellite Internet on a ship
A ship uses a geostationary satellite at an altitude of 35 786 km. A question goes up and down, the answer too: four times the distance, about 480 ms in total, plus processing. Films play perfectly after a short start, because the player buffers. Phone calls are tiring, because people talk over each other. Low-orbit satellites at some 550 km solve this not with more bandwidth but with less distance.
@check
? A 1 Gbit/s line from Europe to Australia is upgraded to 10 Gbit/s. It was hardly used before. How does the ping time change?
- It drops to about a tenth :: The signal does not travel faster.
- It doubles with the rate :: There is no reason for that.
+ Hardly at all
- It becomes almost zero :: The distance remains.
= On an idle long line, distance determines the delay. Bandwidth does not make light faster.
? Voice calls sound choppy although only 5 % of the bandwidth is used and the average delay is 40 ms. What should be measured next?
+ Jitter and packet loss
- The free space on the hard disk :: Voice is not stored.
- The bandwidth once again :: It is obviously sufficient.
- The length of the user name :: It does not influence the packets.
= Average delay and bandwidth are fine. Choppy sound points to variation or loss.
?input A signal travels through 3000 km of fibre at 200 000 km/s. How long does it take one way, in milliseconds?
~ ms
+ 15
= 3000 ÷ 200 000 = 0.015 s = 15 ms.
@practice Which one dominates? | transfer size=0.1 rate=100 rtt=200
Use the calculator. It assumes four round trips before the content starts, plus the pure transfer time.
? Size 0.1 MB, rate 100 Mbit/s, RTT 200 ms. You may improve one value. What shortens the total most?
- Doubling the rate to 200 Mbit/s :: This saves only 4 ms. Try it.
- Raising the rate to ten times the value :: This saves about 7 ms of more than 800.
+ Halving the RTT
- Nothing at all changes the total :: Move both sliders and watch.
= The four round trips take 800 ms, the transfer only 8 ms. Halving the RTT saves 400 ms.
? Now size 2000 MB, rate 100 Mbit/s, RTT 200 ms. What shortens the total most?
- Halving the RTT :: This saves 0.4 s of about 160 s.
- Setting the RTT to 0 :: Even that saves less than one second.
- Both of them equally :: Try the two one after the other.
+ Doubling the rate
= Transferring 16 000 Mbit takes 160 s. With 200 Mbit/s it is 80 s.
? What follows for a web shop whose customers live on another continent?
+ Serve content close to the customers
- Buy a server with a faster network card :: It does not shorten the distance.
- Use larger images with more detail :: That makes it slower still.
- Extend the DNS name by the country :: A name has no influence on the delay.
= Distance is the bottleneck. Content delivery networks reduce the RTT by moving copies closer.

== challenge | Challenge: “the network is slow” | 10
@text
Four departments complain on the same day. You have these measurements from the office (Internet line 50 Mbit/s):

| Dept. | Complaint | RTT to target | Jitter | Loss | Line usage |
|---|---|---|---|---|---|
| Design | Upload of 3 GB takes ages | 18 ms | 2 ms | 0 % | 96 % |
| Sales | Calls to customers are choppy | 25 ms | 85 ms | 3 % | 96 % |
| Travel | Booking site in Asia feels sluggish | 290 ms | 4 ms | 0 % | 96 % |
| Archive | Copy between two local servers is slow | 0.3 ms | 0 ms | 0 % | – |
@tool transfer size=3000 rate=50 rtt=18
@quiz
?input How many seconds does Design’s upload (3 GB = 3000 MB) take at best if it has the whole 50 Mbit/s?
~ seconds
+ 480
= 3000 × 8 = 24 000 Mbit; ÷ 50 = 480 s, eight minutes.
? What most likely causes the trouble in Sales?
- The telephones of the customers are far too old :: Then only some customers would be affected.
+ Design’s upload fills the queue, and voice has to wait
- The distance to the customers is much too great :: 25 ms RTT is excellent.
- Voice needs more than the 50 Mbit/s of the line :: One call needs about 0.1 Mbit/s.
= High utilisation with jitter and loss is the pattern of a full queue. Prioritising voice or limiting the upload helps.
? What would noticeably help Travel?
- Doubling the bandwidth of the office line :: The RTT of 290 ms comes from distance.
- New network cables throughout the office :: The LAN contributes well under 1 ms.
- A different browser on all the computers :: It would have to cover the same distance.
+ A server of the site closer to the office
= Distance dominates here. The delay remains even on an empty line.
? The archive servers reach 94 Mbit/s although both have 1 Gbit/s cards. What do you suspect first?
- The Internet line is overloaded :: Local traffic does not use it.
- The delay varies too much :: Jitter was measured as 0 ms.
+ One section runs at 100 Mbit/s
- The servers stand too close together :: There is no minimum distance.
= Throughput just under 100 Mbit/s is the signature of a Fast Ethernet section. A faulty wire pair makes gigabit links fall back to 100.

%% communication | Communication Patterns and Standards | Who talks to whom, in which direction, and who writes the rules.
== patterns | Client–server, peer-to-peer and delivery modes | 13
@goals
- Compare client–server with peer-to-peer
- Distinguish unicast, broadcast and multicast
- Explain half duplex and full duplex
@terms
- Client: the side that starts a request
- Server: the side that waits for requests and answers them
- Peer-to-peer: each participant is both client and server
- Unicast / broadcast / multicast: to one / to all on the network / to a subscribed group
- Full duplex: both sides can send at the same time
@theory
### Who starts?
In the **client–server** model the server waits and the client asks. The browser is a client, the web server a server. The terms describe roles in one conversation, not types of computer: a web server becomes a client the moment it queries a database.

In **peer-to-peer** networks each participant offers and uses services. That saves central infrastructure and scales with the number of users, but nobody is responsible for access rights, backup or availability.

| | Client–server | Peer-to-peer |
|---|---|---|
| Administration | Central | On each device |
| Accounts and rights | One place | Everywhere separately |
| Failure of one node | Severe if it is the server | Usually harmless |
| Typical use | Companies, web, mail | File sharing, small ad-hoc groups |
### One, all or some
::delivery | Choose a delivery mode and see which devices the sender reaches and how many copies it has to send.

- **Unicast**: one sender, one receiver. By far the most traffic.
- **Broadcast**: to every device in the local network. Needed when the receiver’s address is unknown, for example to find a DHCP server. Routers do not forward broadcasts, otherwise every search would flood the Internet.
- **Multicast**: to all that have joined a group. The sender sends *one* copy, and the network duplicates it only where paths split. Used for IPTV and by routing protocols.

IPv6 has no broadcast at all; it uses multicast instead.
### Taking turns or talking at once
- **Simplex**: one direction only, such as a broadcast radio station.
- **Half duplex**: both directions, but only one at a time, such as walkie-talkies, hubs and Wi-Fi.
- **Full duplex**: both directions at the same time, such as a telephone call or a link to a switch.

If one end of a link works in full duplex and the other in half duplex, the link comes up but performs terribly under load, because one side keeps interrupting the other. This *duplex mismatch* is a classic. Leaving both ends on automatic negotiation avoids it.
@example Software update in a computer room
Thirty PCs need the same 6 GB image. By unicast the server sends 180 GB. By multicast it sends 6 GB once, and the switch duplicates the stream for those ports that joined the group. On the same gigabit link, that is the difference between about 25 minutes and less than one minute of pure transfer time.
@check
? A web server fetches data from a database server to answer your browser. Which role does the web server play?
- Only server, since it is called a web server :: The name describes its main job, not every conversation.
+ Server for the browser, client for the database
- Only client, because it is the one that asks :: It answers the browser.
- Peer, because it talks in both directions :: Peers have equal rights within one conversation.
= Roles apply per conversation. Whoever starts the request is the client.
? A PC that has just started looks for a DHCP server whose address it does not know. Which delivery mode does it use?
- Unicast :: For that it would need to know the address.
- Multicast :: DHCP for IPv4 has no group for this.
- None at first :: If it waited, nobody would ever call.
+ Broadcast
= Everyone in the local network receives a broadcast, so the server hears it without its address being known.
?match Match technology and duplex mode.
+ PC on a modern switch -> Full duplex
+ Devices on a hub or in Wi-Fi -> Half duplex
+ Radio station to listeners -> Simplex
= A dedicated link to a switch allows both directions at once. Shared media require taking turns.

== standards | Protocols and who defines them | 11
@goals
- List what a protocol has to specify
- Assign important standards to their organisations
- Explain what an RFC is
@terms
- Standard: a published specification that independent vendors can implement
- IETF: Internet Engineering Task Force, which develops Internet protocols
- RFC: Request for Comments, the document series in which Internet standards are published
- IEEE 802: the committee behind Ethernet (802.3) and Wi-Fi (802.11)
@theory
### What a protocol specifies
A phone call has unwritten rules: the person called speaks first, you identify yourself, you say goodbye. Computers need this in writing. A protocol defines:

1. **Syntax**: the structure of messages. Which field comes first, how long is it?
2. **Semantics**: what the fields mean and how to react.
3. **Timing**: who may send when, how long to wait, how often to repeat.

If one implementation interprets a single field differently, both programs are “correct” in their own eyes and still do not understand each other.
### Who writes the rules
| Organisation | Responsible for | Examples |
|---|---|---|
| IETF | Internet protocols | IP, TCP, HTTP, DNS (as RFCs) |
| IEEE | Local networks | 802.3 Ethernet, 802.11 Wi-Fi, 802.1Q VLAN |
| ISO | General standards | The OSI reference model |
| ITU-T | Telecommunications | Fibre and DSL standards |
| TIA / ISO/IEC | Cabling | Pin assignment T568A/B, categories |
| IANA / ICANN | Numbers and names | IP address blocks, port numbers, top-level domains |

The Wi-Fi Alliance and similar groups test products and award logos; the technical standard itself is IEEE 802.11.
### RFCs: standards you can read
An **RFC** is freely available and has a permanent number. Once published it is never changed; corrections appear as a new RFC that “updates” or “obsoletes” the old one. When you see that RFC 9293 (2022) obsoletes RFC 793 (1981), you know that TCP’s specification was consolidated after 41 years.

Not every RFC is a standard. Some are informational, and a few are April Fools’ jokes, such as RFC 1149, “IP over Avian Carriers”: packets by pigeon.
@example Two vendors, one fault
A new phone system and an existing switch do not agree on power delivery. Each vendor blames the other. The administrator compares the data sheets: the phone requires IEEE 802.3at (up to 30 W from the port), the switch offers only 802.3af (15.4 W). No defect, just two different standards. Without published standards this argument could not have been settled.
@check
?match Assign each standard to its organisation.
+ Wi-Fi (802.11) -> IEEE
+ TCP (RFC 9293) -> IETF
+ OSI reference model -> ISO
+ Port number assignments -> IANA
= IEEE defines local network technology, the IETF Internet protocols, ISO the OSI model, and IANA administers numbers.
? A protocol says: “If no answer arrives within one second, repeat up to five times.” Which aspect does this specify?
- Syntax :: This would be the structure of the message.
- Semantics :: This would be the meaning of a field.
+ Timing
- Cabling :: A protocol of this kind knows nothing of cables.
= Waiting times, order and repetitions belong to timing.
? You find an error in a published RFC. How is it corrected?
- The text is changed quietly under the same number :: Published RFCs are immutable.
+ A new RFC updates or replaces the old one
- The RFC is deleted, and its number is given to another :: Numbers are never used twice.
- Every vendor corrects it in the way that suits it :: Then the devices would no longer understand each other.
= The number stays tied to its text forever. Changes appear as new documents that refer to it.

== challenge | Challenge: plan the information flows of a clinic | 9
@text
A clinic asks for advice on five communication needs. Decide on the pattern for each, and be ready to defend your choice.

1. Patient records, with strict access rights and nightly backup
2. A live lecture shown on 60 screens in the same building
3. A new infusion pump that must find its server without configuration
4. Two doctors exchanging holiday photos in the break room
5. An old monitoring device whose link shows many errors under load
@tool delivery
@quiz
?match Choose the best pattern for each need.
+ 1 Patient records -> Client–server
+ 2 Lecture on 60 screens -> Multicast
+ 3 Pump looks for its server -> Broadcast in the local network
+ 4 Holiday photos -> Peer-to-peer
= Rights and backup call for a central server. One stream for many receivers calls for multicast. Unknown addresses call for a broadcast.
? The lecture stream needs 8 Mbit/s. How much does the server send for 60 screens by unicast, and how much by multicast?
- 8 Mbit/s and 480 Mbit/s :: It is the other way around.
- 480 Mbit/s in both cases :: Multicast leaves the server only once.
+ 480 Mbit/s and 8 Mbit/s
- 60 Mbit/s and 8 Mbit/s :: 60 copies of 8 Mbit/s each are more.
= Unicast needs one copy per receiver: 60 × 8. Multicast leaves the server once.
? The pump works in the ward, but not when its server is moved behind a router. Why?
+ Routers do not forward the broadcast of the pump
- Routers change the MAC address of the pump for ever :: They only put their own into the next frame.
- The pump has turned into a peer and no longer asks :: It asks in the same way as before.
- Routers encrypt every broadcast that comes in :: They discard it.
= Broadcasts end at the router. The pump then needs a configured address or a relay function.
? The monitoring device is fixed to “100 Mbit/s, full duplex”; the switch port uses automatic negotiation and ends up in half duplex. What is this called and what is the remedy?
- Broadcast storm; restart the switch :: There is no loop here.
+ Duplex mismatch; set both ends to automatic
- Attenuation; use a shorter cable for the device :: The signal is strong enough for 100 Mbit/s.
- NXDOMAIN; correct the DNS entry of the device :: Names have nothing to do with the cable.
= If one side does not negotiate, the other can detect the speed but not the duplex mode, and falls back to half duplex.

%% first-network | Your First Working Network | Configure real settings, test them systematically and build a LAN on your own.
== host-configuration | What a host needs to know | 13
@goals
- Explain the four settings of an IP host
- Decide whether two hosts are in the same network, for the common /24 case
- Read the output of ipconfig, ip addr and ifconfig
@terms
- Subnet mask: marks which part of an IP address names the network
- Prefix length: the same information as a number of bits, for example /24
- Default gateway: the router to which a host sends everything for other networks
- DHCP: a service that hands out these settings automatically
@theory
### Four settings
| Setting | Example | What for? | Symptom if wrong |
|---|---|---|---|
| IP address | 192.168.1.10 | Identity | Conflict, or no communication |
| Subnet mask | 255.255.255.0 (/24) | What is local? | Some neighbours unreachable |
| Default gateway | 192.168.1.1 | Way out | Local works, remote does not |
| DNS server | 192.168.1.1 | Names | Addresses work, names do not |

The last column is worth remembering: with only this table you can already diagnose many real faults.
### Local or remote?
The **mask** divides an address into a network part and a host part. With 255.255.255.0 the first three numbers are the network, the last one is the host:

- 192.168.1.10 and 192.168.1.200 → same network `192.168.1`. The host delivers directly.
- 192.168.1.10 and 192.168.2.10 → different networks. The host sends to its gateway.

A host makes this decision for *every* packet. Other prefix lengths follow the same principle; module 7 is entirely about them.

In every network two addresses are reserved: the first (`192.168.1.0`) names the network itself, the last (`192.168.1.255`) is the broadcast address. A /24 thus has 254 usable addresses.

::subnet cidr=192.168.1.10/24 | Change the address or the prefix and see what belongs to the same network.
### By hand or automatically
Settings can be entered manually (**static**) or received from a **DHCP** server. Servers, printers and routers usually get fixed addresses, because others need to find them. For everything else DHCP is less work and less error-prone.

Commands to display the configuration:

| System | Command |
|---|---|
| Windows | `ipconfig`, `ipconfig /all` |
| Linux | `ip addr`, `ip route` (older: `ifconfig`) |
| macOS | `ifconfig`, `networksetup` |

::terminal net=two-subnets dev=SRV1 | This server runs Linux. Try `ip addr` and `ip route`.
@example The copied configuration
A trainee sets up a new till by copying the settings of the neighbouring one, *all* of them. Now two tills have the same address, and both fail intermittently. Mask, gateway and DNS server may, even must, be the same in a network. The address has to be unique.
@check
? A PC has 192.168.5.20, mask 255.255.255.0. To which address does it send packets directly, without its gateway?
- 192.168.6.20 :: The third number differs, so it is another network.
- 10.0.0.5 :: Not one of the first three numbers matches.
- 192.168.50.20 :: 5 and 50 are different networks.
+ 192.168.5.130
= With /24 the first three numbers must match.
? A PC reaches all local devices, but nothing outside. Names and addresses outside fail alike. Which setting do you check first?
- The DNS server :: Addresses outside fail too, so this is not about names.
+ The gateway
- The MAC address :: Without it, local traffic would fail as well.
- The host name :: It is not needed for sending packets.
= Everything for other networks goes via the gateway. If it is missing or wrong, only local traffic works.
?input How many usable host addresses does a /24 network have?
+ 254
= 256 addresses minus network address and broadcast address.

== testing | Ping, and thinking in steps | 13
@goals
- Use ping to test from near to far
- Interpret “timed out” and “destination host unreachable”
- Explain what a successful ping proves and what it does not
@terms
- ping: a tool that sends ICMP echo requests and waits for replies
- Loopback: the address 127.0.0.1, with which a host reaches itself
- TTL: time to live, a counter that is decreased at each router
@theory
### Ping asks “are you there?”
`ping` sends a small message to another host and measures the time until the answer. The output tells you more than yes or no:

```
Reply from 198.51.100.7: bytes=32 time=24ms TTL=61
```

- **time**: round-trip time. The simulated terminal here leaves it out, because it does not model time.
- **TTL**: starts at a common value (64, 128 or 255) and drops by one per router. 61 suggests a start value of 64 and three routers on the way back.
### From near to far
Do not test at random. Move outwards step by step; the first step that fails shows where to look.

1. `ping 127.0.0.1`: does the host’s own network software work?
2. Ping its **own address**: is the address configured?
3. Ping a **neighbour** in the same network: cable, switch, mask.
4. Ping the **default gateway**: is the router reachable?
5. Ping a **remote address**: routing beyond the gateway.
6. Ping a **name**: DNS.

::terminal net=internet dev=PC1 | Carry out all six steps. Gateway: 192.168.1.1, remote: 198.51.100.7, name: www.example.test.
### Reading failures
| Message | Meaning |
|---|---|
| Request timed out | No answer. Target off, a firewall is silent, or the way *back* is missing |
| Destination host unreachable, from your **own** address | Nobody answered in the local network (ARP failed) |
| Destination net unreachable, from a **router** | This router knows no route to the target |
| Could not find host | The name could not be resolved; no ping was sent |

Be careful with the last line on Windows. It counts **every** reply as received, including “Destination host unreachable”. “Lost = 0 (0% loss)” is therefore no proof of success: read the lines above it.

And two limits: a successful ping proves that packets travel there and back, **not** that the web server or mail service works. A failed ping does not prove that the host is off, because many firewalls block ICMP deliberately.
@example “Ping works, but the website doesn’t”
A user cannot open the ordering system. The technician pings the server: replies, 2 ms. “Network is fine,” he says, and he is right as far as that goes. The service itself had crashed. The next test, `curl http://…` or a look at whether port 80 answers, would have shown it immediately. Test each step with the tool suited to it.
@check
?order Order the tests from near to far.
+ ping 127.0.0.1
+ ping the host’s own address
+ ping a neighbour in the same network
+ ping the default gateway
+ ping a remote IP address
+ ping a remote name
= Each step adds one component. The first failure marks the place to look.
? Your PC (10.1.1.5) reports: “Reply from 10.1.1.5: Destination host unreachable” for a local target. What does this mean?
- The target actively refuses to answer the ping :: The message comes from your own address, not from the target.
- A router on the Internet has no route to the target :: Then the message would come from that router’s address.
- The DNS server of the network has just failed :: No name was used.
+ Your own PC got no answer to its ARP request
= The sender of the message matters. Your own address means the search in the local network was unsuccessful.
? What does a successful ping to a web server prove?
- The web page can be opened as well :: The web service might be stopped nevertheless.
- The connection to it is encrypted :: A ping says nothing about that.
+ IP packets get there and back
- The DNS server works correctly, too :: Only if you pinged by name.
= Ping tests reachability at the IP level, not the application.
@practice Test like a technician | terminal net=internet dev=PC1
Use PC1’s terminal with `ping`, `tracert` and `curl`.
?input Ping 198.51.100.7. Which TTL value do the replies show?
+ 61
= The server starts at 64, and three routers each subtract one on the way back.
?input How many routers are between PC1 and 198.51.100.7? Use tracert.
+ 3
= tracert lists three routers and, as the fourth line, the target itself.
? Ping 192.168.1.77, an unused address in PC1’s own network. What do you see?
- “Request timed out”, after four attempts :: Then the ping itself would have left the PC.
+ “Destination host unreachable”, from PC1 itself
- “Destination net unreachable”, from a router :: The address is local, so no router is asked.
- Four replies with a TTL of 128 from this address :: Nobody has the address.
= Nobody answers the ARP request, so PC1 cannot even send the ping and reports this itself.
? Ping 172.20.0.1. Who reports the problem, and what does it mean?
- PC1: its cable has been disconnected :: The message comes from another address.
- 172.20.0.1: the host refuses the request :: The packet never got there.
- Nobody: the request simply times out :: Read the first address in the answer.
+ 192.168.1.1: it has no route there
= The gateway accepts the packet but finds no matching route, and says so.

== challenge | Challenge: build your first LAN | 15
@lab first-lan

%% standards-and-documents | Standards and Documents | Who decides, and how to look a rule up instead of guessing.
== who-decides | Which question belongs where | 13
@goals
- Choose the right source for a technical question
- Tell a standard from a certificate and a vendor feature
- Write a requirement that two vendors can both fulfil
@terms
- Open standard: published rules that every vendor may implement
- Proprietary: belonging to one vendor and working only with its devices
- Interoperability: devices of different vendors work together
@theory
### Six places for an answer
You already know who writes which rules. In everyday work the question is the other way round: you have a problem and need the **one** place that settles it. The layer usually gives it away. Cable and plug: TIA. Ethernet and Wi-Fi: IEEE. From IP upwards: IETF.

::whodecides case=1 | Eight questions from everyday work. Choose the place where the answer is written.

Two answers are never found in a standard: how a command is spelled on your switch (that is in the **manual**) and whether you are allowed to do something (that is decided by the **law** and the owner of the network).
### Standard, logo, house rule
Three things look alike on a data sheet, yet promise different things:

| On the data sheet | What it is | What you can rely on |
|---|---|---|
| “IEEE 802.11ax” | A standard | The rules can be read and apply to everybody |
| “Wi-Fi CERTIFIED 6” | A tested product | A laboratory has tried it out with other devices |
| “SmartLink Turbo” | A feature of the vendor | Only works between its own devices, if at all |

Proprietary features are not bad. Some were so good that they became the basis of a standard. But they bind you: whoever builds on them has to buy the next device from the same vendor.

There is often an open twin. Cisco devices introduce themselves to their neighbours with CDP; the open counterpart is called LLDP (IEEE 802.1AB) and is understood by almost everybody.
### Requirements that can be checked
“Must support PoE” is a wish. Almost anything fulfils it, even the device that later fails to power the camera. Name the **standard, the value and the test**:

- Weak: “The switch must support PoE.”
- Strong: “IEEE 802.3at on 24 ports, at least 370 W in total. Acceptance: 12 cameras at the same time for one hour.”

Such a sentence protects both sides. The supplier knows what to deliver, and you know how to check it.
@example Two switches that do not see each other
A company adds a switch of another brand. In the overview map of the network it does not appear, although it forwards data perfectly. The technician looks up two manuals: the old switches announce themselves with CDP only, the new one with LLDP only. Neither is defective. LLDP can be switched on at the old ones, and the map is complete. The data sheets had said so from the beginning.
@check
? Two vendors argue about how long the VLAN tag in an Ethernet frame is. Where is this settled?
- In an RFC of the IETF :: The IETF begins with IP.
- In the list of numbers at IANA :: It assigns values, not frame formats.
+ In a standard of the IEEE
- In the manual of the larger vendor :: A manual binds only its own devices.
= Everything in the Ethernet frame is the business of the IEEE, here 802.1Q.
? What does the logo of the Wi-Fi Alliance on a box prove?
+ The product was tested with others
- The vendor wrote the standard itself :: The IEEE writes it.
- The advertised speed is reached at home :: It depends on distance and neighbours.
- The device may be used in every country :: Radio rules differ from country to country.
= A certificate says: it was tried out. The rules themselves are in IEEE 802.11.
? Which requirement can be checked on delivery?
- “The access points must be fast and modern.” :: Everybody understands something else by this.
- “The access points must be of the best quality.” :: No measuring device shows quality.
- “The access points must fit our network.” :: What fits is exactly what has to be written down.
+ “IEEE 802.11ax, powered by 802.3at”
= Standard and value can be compared with the data sheet and tested.

== read-an-rfc | Reading an RFC and a manual | 16
@goals
- See from the head of an RFC whether it still counts
- Distinguish MUST, SHOULD and MAY
- Find the section for a claim within a few minutes
@terms
- Obsoletes: this document replaces an older one completely
- Updates: this document changes parts of an older one, which remains valid
- Errata: list of reported errors in an RFC, kept separately
- Internet-Draft: a proposal that expires after six months
@theory
### First the head, then the text
The first ten lines of an RFC decide whether you should go on reading at all. Three of them count:

1. **Obsoleted by**: if this is there, stop and open the successor.
2. **Category**: Standards Track, Best Current Practice, Informational or Experimental.
3. **Updated by**: the document is valid, but you have to read the supplement as well.

An old text file does not know that it has been replaced, because it never changes. So open the page `rfc-editor.org/info/rfc793` instead of the bare text: there the successors and the errata are listed.

::rfccard doc=1 | Six documents. Judge each of them by its head alone.
### Capital letters have a meaning
RFC 2119 defines a few words exactly. They only have this special meaning when written in **capitals** (RFC 8174):

| Word | Meaning | If a device does not do it |
|---|---|---|
| MUST | Absolute requirement | It violates the standard |
| MUST NOT | Absolute prohibition | Doing it is the violation |
| SHOULD | Do it, unless you have a good reason | Ask for the reason |
| MAY | Truly optional | Nothing wrong; the other side must cope with it |

This is how a dispute ends. RFC 1122, section 3.2.2.6, says: *“Every host MUST implement an ICMP Echo server function that receives Echo Requests and sends corresponding Echo Replies.”* So every host has to be **able** to answer a ping. That a firewall in front of it discards pings is a decision of the owner, and the RFC does not prevent it.
### Searching instead of reading
Nobody reads 98 pages in order to find one number. Proceed like this:

1. Turn the claim into a question with one word to look for: “Which blocks are *private*?”
2. Find the document: search engine with “RFC” and the topic, or the page of the RFC Editor.
3. Check the head: still valid?
4. Open the contents, then search the text with **Ctrl+F**.
5. Quote number **and section**: “RFC 1918, section 3”. Then everybody can check it in a minute.

With a **manual** the same applies, with two additions: model and software version must match yours exactly, and the *release notes* tell you what has changed or is known to be faulty. An answer from a forum or an AI assistant is a good hint as to where to look. The proof is the original text.
@example “172.31.5.9 is a public address”
A colleague wants to block the address 172.31.5.9 as “an attacker from the Internet”. You are not sure. Search: “RFC private addresses” leads to RFC 1918. Head: Best Current Practice, not replaced. Ctrl+F “172”: *172.16.0.0 – 172.31.255.255 (172.16/12 prefix)*, section 3. So it is an address from a private network, perhaps your own. Three minutes, one line of proof, and nobody has to be right because of their position.
@check
? The page of an RFC says “Obsoleted by: RFC 9293”. What do you do?
- Read both and take the average of the rules :: The old one no longer counts.
+ Read only RFC 9293
- Read the old one, as it was there first :: Age is no advantage here.
- Wait until the old one is deleted :: RFCs are never deleted.
= “Obsoleted” means completely replaced. With “Updated by” you would need both.
?match What does each word demand of a device?
+ MUST -> No way around it
+ SHOULD -> Deviate only with a good reason
+ MAY -> Free choice
= The words are defined in RFC 2119 and apply in capitals.
? A forum gives you a command for your switch. What makes the answer reliable?
- Many readers have marked it as helpful :: They may own other models.
- It was written by somebody with many posts :: Diligence is not proof.
- It sounds logical and is well explained :: Wrong answers often do, too.
+ The manual for your version confirms it
= The forum shows where to look. Model and version in the manual decide.
@practice Judge six documents | rfccard doc=2
Go through all six documents of the tool first.
? RFC 5737 is “Informational”. Why do careful authors stick to it all the same?
- Because violations are punished by the IETF :: It has no police.
+ Its addresses belong to nobody
- Because other addresses do not work in text :: They do, and that is the danger.
- Because it is newer than RFC 1918 :: They settle different questions.
= Whoever copies an example with 203.0.113.5 does not hit a real computer.
? Somebody wants to buy devices that implement an Internet-Draft. What do you answer?
- Good: drafts are the newest standards :: They are not standards at all.
- Forbidden: drafts are secret :: Anybody can read them.
- No matter: it will become an RFC anyway :: Most of them never do.
+ Careful: it may change or expire
= Trying it out is fine. But do not build a network for ten years on it.

== challenge | Challenge: settle three arguments | 12
@text
In the break room, three arguments are going on. Each side is loud, nobody has looked it up. Here are the original texts.

**A. “Every device has to accept packets of 1500 bytes.”** RFC 791, section 3.1: *“All hosts must be prepared to accept datagrams of up to 576 octets (whether they arrive whole or in fragments).”*

**B. “172.40.1.1 is private, it begins with 172.”** RFC 1918, section 3: *“172.16.0.0 - 172.31.255.255 (172.16/12 prefix)”*

**C. “The new switch is defective: our cameras stay dark.”** Data sheet of the camera: *“Power: IEEE 802.3at, 22 W”*. Data sheet of the switch: *“PoE: IEEE 802.3af, 15.4 W per port”*.
@quiz
?input A: How many bytes must every IPv4 host be able to accept at least?
+ 576
= 1500 is the usual limit of an Ethernet frame, not a duty of the host.
? B: What is true about 172.40.1.1?
- It is private, like everything with 172 :: The block ends at 172.31.
- It is reserved for examples in books :: Those are 192.0.2, 198.51.100 and 203.0.113.
+ It is a public address
- It is invalid, as 40 is not a power of two :: Every number from 0 to 255 is allowed.
= 40 lies outside 16 to 31. Whoever uses it internally takes it away from somebody else.
? C: What is the verdict?
+ Both devices are fine, but do not match
- The switch is defective and is to be exchanged :: It delivers what its data sheet says.
- The cameras are defective, they draw too much :: 22 W are stated openly.
- The cables are too thin for so much power :: There is no evidence of that here.
= 22 W do not fit into 15.4 W. The order should have said “802.3at”.
? How do you pass on the result of B so that nobody has to believe you?
- “I have a certificate, trust me on this.” :: Then they would have to believe you again.
- “It is written somewhere on the Internet.” :: Nobody can check that.
- “Everybody knows that, look it up yourself.” :: This ends the talk, not the argument.
+ “See RFC 1918, section 3.”
= Number and section: one minute to check it.

%% your-lab | Your Lab | A place to practise where nothing can go wrong, and the limits that apply outside it.
== three-places | Simulator, capture, own computer | 15
@goals
- Choose the right place for every exercise
- Install Wireshark and check that it sees your network
- Change a setting so that you can always return
@terms
- Lab: an environment in which mistakes have no consequences
- Packet capture: a file with recorded packets, also called pcap
- Npcap: the driver with which Wireshark records under Windows
@theory
### Three places, three strengths
Networking is learned with the fingers. For this you have three places, and each can do something the others cannot:

| Place | Good for | Limit |
|---|---|---|
| Simulator | Building, breaking, repairing; routers and switches you do not own | A model: no real timing, no real software |
| Prepared capture | Seeing exactly the packets the lesson is about, with invented passwords | You cannot ask further questions |
| Own computer | The real thing: your provider, your Wi-Fi, your faults | What you break stays broken until you repair it |

::safelab case=1 | Eight plans. Where does each of them belong?

Good learners move to and fro: understand it in the simulator, recognise it in the capture, find it again on their own computer.
### Setting up the tools
You need two things: a **terminal** and **Wireshark**. The terminal is already there (*PowerShell* on Windows, *Terminal* on macOS and Linux). Download Wireshark only from `wireshark.org` or from the package manager of your system.

| System | So that recording works |
|---|---|
| Windows | Accept **Npcap** during the installation |
| macOS | Also install **ChmodBPF** from the same package |
| Linux | Add yourself to the group `wireshark`, then sign in again |

The test takes ten seconds: start Wireshark. Next to one of the interfaces a small curve moves. Double-click it, open any website, and lines run across the screen. No curves at all? Then the driver or the permission from the table is missing. Do not start the whole program as administrator because of this.
### First the way back
Professionals make a note of the way back **before** every change. Three steps, always the same:

1. **Record** the present state: `ipconfig /all` into a text file, or a photo.
2. **Change one thing**, and only one.
3. **Test, and undo** if it has not helped.

If you have lost your way on your own computer, this almost always helps: set the address back to “obtain automatically”, switch the adapter off and on, test again. And do not practise in the minutes before an important video call.
@example An evening in the home lab
Nora wants to understand why a wrong gateway “breaks the Internet”. First she tries it in the simulator: local pings work, distant ones do not. Then on her laptop: she saves `ipconfig /all` as `before.txt`, sets the gateway to an unused address, and opens a website. In Wireshark she sees the ARP question “Who has 192.168.1.77?” again and again, and no answer. She sets it back to automatic and compares with `before.txt`. Twenty minutes, and she will recognise this picture for the rest of her life.
@check
?match Which place suits the exercise best?
+ Cause a loop between three switches -> Simulator
+ Look at an unencrypted login -> Prepared capture
+ Find out which DNS server you use -> Own computer
= Destructive things into the simulator, other people’s secrets out of an invented file, your own settings at home.
? Wireshark starts on Windows but shows no interface. What is probably missing?
- A faster network card :: Any card will do.
- The licence of the program :: Wireshark is free.
+ The driver Npcap
- The connection to the Internet :: The interface would be visible without it, too.
= Without the driver, Wireshark can open files but not record.
? You want to try out another DNS server. What comes first?
- Restarting the computer :: This records nothing.
+ Noting the present value
- Changing address and gateway as well :: Then you no longer know what had an effect.
- Removing the old driver :: It has nothing to do with it.
= Record, change one thing, test, undo.

== may-i | What you may record | 14
@goals
- Ask the two questions before every capture and every scan
- Know what a capture reveals about people
- Pass on a capture without passing on secrets
@terms
- Permission: written consent of the owner, with purpose, scope and time
- Metadata: who talks to whom, when and how much, without the content
- Snaplen: how many bytes of each packet are recorded
@theory
### Two questions before you start
1. **Whose network is it?** Your home network: yours. The company, the school, the café: not yours, even if you have the password.
2. **Whose data will I see?** Your flatmates use your home network, too. They should know about it.

If one of the two answers is “somebody else”, you need permission, and best of all in writing: purpose, which part of the network, from when to when, who sees the file, when it is deleted. In most countries secretly recording other people’s communication is a criminal offence, and unasked port scans can be, too. The details differ from country to country; this lesson is no legal advice. In case of doubt, ask and do not record.

Even a technician with permission looks only at what the fault requires. Somebody who solves a printer problem does not need to know which websites the colleague visits.
### What is in the file
“Everything is encrypted anyway” is only half the truth. This is what a capture of ten minutes of normal work typically shows:

| Visible | Example | Why sensitive |
|---|---|---|
| Names looked up | `dns`: clinic, bank, job portal | Says a lot about a person |
| Names in the TLS greeting | `tls.handshake.extensions_server_name` | The same, even with HTTPS |
| Who, when, how much | *Statistics › Conversations* | Habits, working hours |
| Unencrypted protocols | HTTP, FTP, old printers and cameras | Passwords in plain text |

What you do **not** see in HTTPS: the content of the page, the form, the password.
### Less is better
The best protection is not to have the data in the first place:

- **Record only what you need.** A capture filter such as `host 192.168.1.20 and port 9100` is set *before* recording; everything else never gets into the file.
- **Only the headers.** With a snaplen of 96 bytes the addresses and ports remain, and almost all content is missing.
- **Pass on only the relevant part**: filter, then *File › Export Specified Packets › Displayed*.
- **Never into a public forum.** And delete the file when the fault is solved.

The reward for so much care: a small file is also easier to read.
@example The helpful capture
A user asks for help in a forum: “The printer does not print, here is my capture.” Someone answers two hours later: “By the way, the file also contains the login to your router, it goes over HTTP. And I now know your bank.” The fault itself was visible in six packets. With the filter `ip.addr == 192.168.1.20` and *Export Specified Packets*, these six would have been the whole file.
@check
? You know the password of the school Wi-Fi. May you record the traffic there?
- Certainly, the password is the permission :: It permits using, not listening.
+ Only with the school’s consent
- Certainly, if nobody notices it :: Then it would be secret as well.
- Certainly, as long as the lesson is on :: The time of day changes nothing.
= Network and data belong to others. Ask first, and get it in writing.
? Somebody visits a bank over HTTPS. What does a capture still show?
- The balance of the account :: It is encrypted.
- The password that was typed :: It is encrypted, too.
+ The name of the bank
- Nothing that could be read :: Names and addresses are visible.
= The DNS question and the TLS greeting usually name the destination.
?order Put the steps for a clean capture in order.
+ Obtain permission
+ Set a capture filter
+ Record while the fault occurs
+ Export only the relevant packets
+ Delete the file after the solution
= Each step makes the file smaller and the trouble, too.
@practice Where does it belong? | safelab case=5
Go through all eight plans of the tool, then decide these two cases.
? Your neighbour asks you to find out why her Wi-Fi is slow. What is the minimum before you record?
- Her password is enough :: It opens the door, but says nothing about recording.
- Nothing, she has asked for help :: Her family uses the network, too.
- A certificate as a network technician :: Knowledge does not replace consent.
+ Explain it, and agree on the scope
= Say what you will see, how long you will record and when you will delete it. Often a measurement without a capture will do.
? Support asks for “a capture of the problem” with your printer. What do you send?
- The file of the whole working day :: It contains everything you have done.
+ Only the packets of the printer
- A screenshot of the packet list :: Support cannot open any packet in it.
- Nothing, that is always forbidden :: It is your own network and your own fault.
= Filter for its address and export the displayed packets.

== challenge | Challenge: repair the practice network | 18
@lab practice-network

%% exam | Networking Fundamentals: final assessment
? A phone uses the office Wi-Fi to open a file on the local server. Which chain describes the path?
- Phone – router – Internet – server :: Local traffic does not leave the building.
- Phone – server, directly by radio :: The server is wired; the access point translates between the two media.
+ Phone – access point – switch – server
- Phone – firewall – access point – Internet – server :: The access point comes first, since the phone only has radio.
= The access point bridges radio and cable; the switch passes the frame to the server.
?input A full mesh connects 8 core routers. How many links are needed?
+ 28
= 8 × 7 ÷ 2 = 28.
? Which statements about a broadcast are correct? Choose all that apply.
- It only reaches devices that joined a group :: That is multicast.
+ Every device in the local network receives it
+ Routers do not forward it by default
- It is the usual way to deliver web pages :: They go to one receiver, by unicast.
= A broadcast goes to all devices in the broadcast domain and ends at the router.
? A frame leaves a PC for a server in another network. Which destination addresses does it carry?
- MAC of the server, IP of the server :: The PC cannot know the MAC address of a device in another network.
- MAC of the gateway, IP of the gateway :: Then the packet would end at the router.
- MAC for everybody, IP of the server :: Broadcast is only used for the ARP question before.
+ MAC of the gateway, IP of the server
= The frame goes to the next hop, the packet to the final destination.
?input How many seconds does a 1.5 GB (1500 MB) file take at least over 40 Mbit/s?
~ seconds
+ 300
= 1500 × 8 = 12 000 Mbit; ÷ 40 = 300 s.
?input Write the decimal number 212 in binary (8 bits).
+ 11010100
= 128 + 64 + 16 + 4 = 212.
? Two buildings on a private site are 250 m apart, with a transformer station in between. What do you lay?
+ Fibre
- Cat 6A, because it is shielded :: The distance alone exceeds the 100 m limit.
- Two Cat 6 cables in parallel :: Two cables do not reach further than one.
- Coaxial cable with bus topology :: This technology has been out of use for decades.
= The distance and the interference both rule out copper.
? `ping 10.0.0.10` succeeds, `ping files.company.test` fails, and `curl http://10.0.0.10` shows a page. What do you repair?
- The web server :: It has just delivered a page.
+ The DNS record
- The default gateway :: The address is reached.
- The network cable :: Without it, nothing would work.
= Everything by address works. Only the translation of the name fails.
? What happens to IP and MAC addresses when a laptop moves from the home network to an office network?
- Both stay the same, as they belong to the laptop :: The IP address belongs to the network.
- The router assigns a new MAC, and the IP stays :: It is the other way around.
+ It gets a new IP; the built-in MAC stays
- Both are deleted until the laptop is back at home :: Without addresses it could not work in the office.
= IP addresses express location, MAC addresses identify the adapter.
?sort Assign each statement to the right term.
+ Bandwidth: The line can carry 1 Gbit/s
+ Throughput: The download currently runs at 620 Mbit/s
+ Latency: The answer takes 38 ms
+ Jitter: The delay varies between 20 and 90 ms
= Capacity, actual rate, delay and the variation of the delay are four different measurements.
? Why does packet switching need numbers in the packets?
- So that routers can sort packets alphabetically :: Routers do not sort at all.
- Because each number stands for a reserved line :: Reserved lines belong to circuit switching.
- So that the provider can count its users :: The numbers begin anew with each connection.
+ They can get lost or change their order
= The receiver restores order and notices gaps by means of the numbers.
? PC-A: 10.5.5.10/24, gateway 10.5.5.1. PC-B: 10.5.6.10/24, gateway 10.5.6.1. Both are plugged into the same switch, without a router. Can A ping B?
- Yes, because the switch connects the two :: The switch would carry the frames, but the hosts do not address each other directly.
- Yes, but only in the direction from A to B :: The answer would have to find its way, too.
+ No, each takes the other for remote
- No, because the switch blocks foreign addresses :: A switch does not look at IP addresses.
= Physically connected is not enough. By the mask, the other host is in a different network, and the gateway does not exist.

? You need to know whether a device must answer a ping. Where is this written?
- In IEEE 802.3, as the ping crosses a cable :: The IEEE describes the frame, not what is in it.
+ In an RFC of the IETF
- In the list of port numbers at IANA :: A ping has no port.
- In the certificate of the Wi-Fi Alliance :: It is about radio.
= ICMP belongs to the Internet protocols: RFC 1122, section 3.2.2.6.
? The head of a document says “Obsoleted by”. What does this mean?
+ Another one counts now
- It may be read only by members :: RFCs are free for everybody.
- It has small errors but is valid :: Those are listed as errata.
- It is a draft of the next version :: A draft is called Internet-Draft.
= Follow the number, and read the successor.
? A friend wants to practise recording traffic. Which suggestion is right?
- The Wi-Fi of the library, as it is public :: Public does not mean that the visitors have agreed.
- The network at work, in the lunch break :: It belongs to the employer at noon as well.
- The neighbour’s Wi-Fi, as it has no password :: An open door is no invitation.
+ The own computer at home
= Own network, own data. For everything else, permission comes first.

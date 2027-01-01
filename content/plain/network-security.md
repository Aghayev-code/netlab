== security-principles/cia-and-risk
Security means: nobody reads along, nobody changes anything, and it is there when you need it. || Your medical file: only the doctor reads it, nobody alters it, and it is at hand in an emergency.
A gap alone is not yet a risk. It needs someone who uses it, and damage that arises. || A broken window on the tenth floor worries you less than one on the ground floor beside the till.
You can reduce, avoid, pass on or knowingly accept a risk. || Bicycle: buy a good lock, go on foot, insure it, or say, “It’s old anyway.”
== security-principles/defence-zero-trust
Several layers, each of which may fail, protect better than one perfect one. || Coat, umbrella and a good roof. If one lets you down, you still do not get soaked.
Do not trust anyone just because they are inside. Check each time. || In a good hospital not everyone in a white coat may open the medicine cabinet.
Everyone gets only what they need for their work. || The gardener has the key to the shed and not to the safe.
== attack-types/scans-and-spoofing
Attackers first look round. Often this is the only early sign. || The burglar walks through the street three times and looks at the letter boxes.
Many old protocols believe everything. So the check must be added in the switch or by encryption. || In the past people opened the door to anyone who said “post!”. Today there is a peephole.
The attacker sits in the middle and passes everything on. Encryption makes this useless. || Someone opens your letters, reads them and closes them again. With a secret script he sees only signs.
== attack-types/denial-of-service
One can fill the line, the memory or the program. Each needs a different defence. || Block the street, occupy all the seats, or keep the cook busy with special requests.
A small question with a forged sender brings a huge answer to the victim. || Someone orders catalogues from fifty companies to your address.
Do not reserve a place for every half-finished greeting, but only for the real guest. || The restaurant no longer holds a table for every call; you get it when you are standing there.
If the line itself is full, only the provider can help. || If the street in front of your house is blocked, a better front door is no use.
== denial-of-service/during-an-attack
First find out what is full: the line, the table or the kitchen. Each needs different help. || The restaurant is not serving. Is the street blocked, are all tables taken, or can the cook not keep up?
If the road to you is jammed, a doorman at your door does not help. || The bouncer can turn away as many as he likes. Your guests are stuck in the traffic jam three streets away.
The big help comes from those who have more space than the attacker. || When a flood comes, it is the dam upstream that helps, not the bucket in the cellar.
Agree beforehand who is called and who decides. In an emergency there is no time for this. || The number of the fire brigade is on the wall, and not in a folder in the burning room.

== attack-types/man-in-the-middle
The attacker tells each of the two that they are the other. Both are satisfied, and everything passes through one hand. || A child carries notes between two classmates, and reads every one of them on the way.
Encryption puts the letter into a locked box. The messenger still sees to whom it goes and how heavy it is. || The postman knows that you receive mail from the bank, but not how much money you have.
If two names have the same address in your table, one of them may be lying. || Two contacts in your phone have the same number, although they are not related. You would wonder, too.

== reconnaissance/open-sources
A stranger finds out a lot without touching anything of yours. || Anyone who passes sees from the street whether the letter box is full and the blinds have been down for weeks.
Look for your forgotten things before others find them. || Once a year you walk round the house and find the cellar window that nobody has closed since summer.
Looking is allowed, rattling at the door is not. Unless the owner has agreed in writing. || You may look at the neighbour’s bicycle lock. You may not try out whether it opens.
== reconnaissance/port-scanning
A door can be open, locked, or not even noticeable. || You ring the bell: someone opens, someone shouts “not here!”, or nothing happens at all.
What you see depends on where you stand. || From the street you see the shop window. From the yard you see the back door, which is open.
Someone who tries every handle quickly stands out. Someone who tries one a day only stands out if you keep a diary. || The caretaker does not notice one stranger a day. In the visitors’ book, it is the same name thirty times.

== segmentation/zones
Divide the network so that one break-in does not reach everything. || Ships have closed-off chambers. One hole, and only one chamber fills up.
Write down in a table who may go where. Everything else is forbidden. || In the school there is a list: who may enter the lab, the kitchen, the roof.
VLANs without rules in between are only order, not protection. || Painting lines on the floor of the hall stops nobody.
Do not ask only “who may go where?”, but “if this one falls, who falls next?” || Dominoes: the question is not how many pieces stand there, but where the gap is big enough.

== segmentation/micro-and-ot
Even inside a zone not everyone has to talk to everyone. || In the open-plan office there are lockers too, not only a lock on the door.
In factories people and running machines come first. Attackers must be kept out by the surroundings. || You do not switch off a heart-lung machine to install an update. You guard the room.
Smart devices belong in their own network and may go only where they must. || The dog may go into the garden, not into the kitchen, and not alone into the street.
== acl-firewall-policy/access-lists
From top to bottom, the first match counts, and at the end everything is forbidden. || You read the house rules only up to the line that applies to you.
A simple list looks only at who it is, an extended one also at where to and what for. || “No children” or “no children in the sauna after 8 p.m.”: the second is more exact.
A list without a memory must also allow the answers. A firewall remembers who asked. || The forgetful doorman stops the pizza you ordered, because he no longer remembers your call.
In and out are always seen from the router, not from the PC. || On stage “left” is the actor’s left, not the audience’s. If you mix that up, everyone runs in the wrong direction.
== acl-firewall-policy/policy-and-review
Ask until you know: who, where to, which service, why and until when. || “I need some money” – how much, for what, and when do I get it back?
Over the years rules pile up that nobody needs, or that contradict each other. || In the cellar there are three keys of which nobody knows which door they open. Throw them away? Nobody dares.
Do not delete at once. First switch off, wait, and only then remove. || Put the clothes you no longer wear in a box. If you do not miss them in a year, away with them.
== firewall-operations/stateful-inspection
Only the first packet has to explain itself. After that, the firewall knows the conversation. || The doorman asks you once. If you come back from the car with your coat, he waves you through.
If nobody says anything for a long time, the firewall forgets the conversation. || You put the phone down on the table and go for a meal. When you return, the other person has hung up.
If the question goes out by one door and the answer comes in by another, the doorman knows nothing about it. || The parcel is ordered by the father and delivered to the neighbour, who sends it back: “We did not order anything.”
To strangers you say nothing. To colleagues you say “no”, so that they do not wait. || You do not pick up when an unknown number calls. But you tell your friend straight away that you have no time today.
== firewall-operations/application-control
Today almost everything comes through the same door. So one has to look at who comes, not only at the door. || The same delivery uniform is worn by the postman, the pizza courier and the burglar.
Opening encrypted traffic is like opening letters: useful against danger, and only permitted if everyone knows about it. || In some companies every parcel is opened at the gate. This is stated in the contract, and private mail goes to your home.
The word “permitted” in the log does not mean that it worked. || The letter was accepted at the post office. Whether anyone has read it is another question.

== cryptography-for-networks/keys-in-practice
Two people agree on a secret although everyone is listening, because each keeps one part to themselves. || Two cooks exchange their spice mixtures, and each adds their own secret spice. Both dishes taste the same, and the waiter does not know the recipe.
A fingerprint shows that something was changed. Only with a secret or a signature does it also show by whom it comes. || A torn seal shows that the letter was opened. The stamp in the wax shows whose it was.
Longer is only better within the same method. And what is changed often does not have to last for long. || A short key for a good lock beats a long key for a bad one. In hotels the card changes with every guest.
Most break-ins do not happen because the lock is bad, but because the key is under the mat. || The best safe is of no use if the number is on a note on the monitor.

== vpn/ipsec
One part negotiates keys and rules, the other carries the encrypted data. || First you agree on the code and the messenger, and after that the letters go back and forth.
The whole packet, address included, is packed into a new one. || You put the addressed letter into a neutral envelope to the branch. There it is unpacked and delivered.
Either rules decide what goes into the tunnel, or the tunnel is simply a way in the routing table. || Either a list says who takes the ferry, or the ferry is just part of the road.
Old methods have been broken. Do not use them any more, not even “temporarily”. || A lock whose key everyone can buy at the kiosk is only decoration.
== vpn/vpn-design
Several techniques, one aim. Choose by where it is used and what your devices can do. || Bolt, chain or padlock: all of them lock, but not every one fits on every door.
Either everything goes through the company, or only what belongs to it. || You drive every shopping trip via the office, or only when you need something from the office.
VPN means “you are in”, not “you may do everything”. It needs a second proof and rules behind it. || With the ticket you get into the museum, but not into the store room.
With many sites, connecting everyone to everyone becomes too much. A centre helps. || Ten friends do not all visit each other every day. They meet in one place.
== network-access-control/wired-dot1x
The socket stays dead until the device proves who it is. || A lift that starts only when you hold your card to it.
Introduce it slowly: count, watch, warn, and only then block. || A new speed limit: first the sign, then the display with the sad face, and only later the fines.
Decide beforehand what happens if the login server fails. || If the card reader breaks: do the doors stay open or shut? In a hospital the answer is different from that in a bank.
== network-access-control/posture-and-exceptions
Ask not only who comes, but also in what condition. || The driver has a licence, but the car has no brakes. It still may not go on the motorway.
Devices that cannot log in get only the few ways they need. || The delivery robot has no identity card. So it may use only the corridor to the kitchen.
Guests go only to the Internet and not into the house. || Visitors get coffee in the lobby and not a key.
Several classes of devices, each with its own rules. With this you cover almost everything. || At the airport: crew, passengers, cleaners, visitors. Four queues, four rules.
== wireless-dns-mail-security/wireless-threats
A cable you can lock away. A radio signal can be heard by everyone who stands nearby. || A conversation in your living room stays there. If you shout it across the yard, the whole house listens.
A name is not a proof. Your device must check who is really on the other side. || Two taxis with the same sign stand at the airport. Only one of them has the licence on the dashboard.
Guests, staff and devices each get their own door, and behind it only what they need. || In the theatre, the audience, the actors and the deliveries use three different entrances.
== wireless-dns-mail-security/dns-and-mail
Before someone goes somewhere, they ask for the way. So at the information desk you notice who wants to go to a bad place. || The porter of a hotel hears every destination that guests give to the taxi driver.
You publish a list: who may write in my name, and what should be done with the rest? || The school tells the parents: “Only Ms Aliyeva collects the children. Anyone else: please call us.”
Genuine paper does not make the content true. For money, ask by a second path. || Someone rings at your grandmother’s door with a genuine uniform. She calls the office before she opens.

== ids-ips/signatures-anomalies
One recognises known patterns, the other notices that something is different from usual. || The wanted poster shows known thieves. The attentive neighbour notices that the light is on at 3 a.m.
Watching disturbs nobody but stops nothing. Intervening stops things, and sometimes the wrong ones. || A camera or a guard: the camera never throws out a real customer.
If attacks are very rare, most alarms are false, even with a good system. || A test for a very rare illness: of a hundred positive results, ninety-nine people are healthy.
== ids-ips/placement-tuning
Place the sensor where it sees something useful: behind the firewall, between zones. || A camera belongs at the entrance and in front of the safe, not on the street with a thousand people passing.
Even encrypted traffic shows who, when, how much and how regularly. || You do not hear what the neighbours say, but you do see that a van comes every night at three.
Go through the most frequent alarms: does it concern us, is it genuine, can we act on it? || If the car alarm goes off for every cat, you adjust it and do not sell the car.
== device-hardening/secure-management
Whoever controls the switch controls everything. So protect it particularly well. || Not the shop but the key cabinet is the most valuable thing in the house.
Encrypted, with your own name, only from certain places, and never with the factory password. || The safe: your own code, only the manager, only in the back room, and not 0000.
Management gets its own network, separate from the users. || The staff entrance is not beside the till.
Record who changed what, on another device. || The till roll is kept by the owner and not by the cashier.
== device-hardening/control-plane-baseline
Limit how much may come to the device itself, so that its brain stays free. || The boss has an office hour. If everybody could come in at any time, no decision would ever be made.
Switch off everything you do not use. || You close the windows in rooms that nobody uses.
Write down how a safe device looks, and compare every night. || The pilot’s checklist: not from memory but line by line.
Know which versions run where, and patch what is being attacked right now first. || If there are burglars in the district who use a certain window, you repair that one first.
== cryptography-for-networks/building-blocks
Four tools: hide, notice changes, prove who it is, and agree on a key. || Envelope, seal, signature, and a secret agreement.
One kind is fast but needs a shared key. The other solves this but is slow. So you use both. || You send the small key by courier and then the large crate by ordinary lorry.
Both mix a secret into something public and get the same result, although nobody else can work it out. || Two people mix paints: everyone sees the mixtures, but nobody can separate them again.
A hash goes only in one direction. For passwords it should be slow on purpose. || From minced meat nobody makes a cow again.
Future computers could open today’s locks. So new and old methods are already being combined. || You use a new lock in addition to the old one, because you do not know which will hold longer.
== cryptography-for-networks/certificates-tls
A certificate is confirmed by another one, up to a root that your computer already trusts. || Your friend vouches for the craftsman, and you have known your friend for years.
The message tells you the fault: wrong name, expired, unknown issuer, missing link. || Passport: wrong person, expired, unknown country, or a page torn out.
Only new versions, good methods, and always HTTPS. || You throw out the old locks, even though a visitor with the old key may complain.
Certificates are valid for ever shorter times. So renewal has to happen automatically. || If the milk keeps only two days, you order a subscription instead of thinking of it each time.
== pki-tls/trust-and-renewal
The browser asks four things: who vouches for you, do I know them, is it still valid, and is this your name? || At the airport: a genuine passport, from a country that is recognised, not expired, and with the name on the ticket.
For strangers you need an identity card that everyone knows. At home your own list is enough. || The state issues the passport. The sports club prints its own card, which is only valid at the club.
Withdrawing something only helps if others ask. So it is better if it expires soon by itself. || A stolen day ticket is worthless tomorrow. A stolen annual ticket has to be blocked at every gate.
What is needed every few weeks must not depend on anyone’s memory. || The water bill is paid by standing order. Nobody sets an alarm for it any more.
== vpn/esp-and-faults
Packing needs space. If the letter was already as big as the envelope, it no longer fits. || You put a parcel into a second box for safety, and suddenly it is too big for the locker.
The router at home sorts by numbers on the packet. If there are none, it does not know whom it is for. || In the cloakroom every coat gets a number. A coat without a number does not find its owner.
What has already arrived once is not accepted a second time. And what comes much too late is not either. || A concert ticket is torn at the entrance. Nobody gets in with the same one again.
Ask in order: does anyone answer, do we speak the same language, do we trust each other, and does the goods traffic flow? || Two companies: first the phone call, then the contract, then the signature, and only then the lorries.
== vpn-remote-access/wireguard
Each has a lock and a key. You only give away the lock. || You hand out open padlocks to your friends. Anyone can close a box with them, but only you can open it.
One list says both: what do I send to you, and what do I believe coming from you? || The secretary’s office only passes on letters for Ms Kaya to Ms Kaya, and from her only accepts letters with her name on them.
If someone unknown knocks, nobody answers. So you do not know whether anyone is at home. || The house without a name plate: no bell, no light. Only those who know the knock get in.
WireGuard knows devices, not people. You have to take care of the people yourself. || A car key starts the car for anyone who holds it. Who may drive is up to you.

== vulnerability-management/finding-and-rating
First you need a list of what you own. || Whoever does not know how many windows the house has does not notice the one that is open.
A look from outside is quick, but it is often mistaken. With a key you see what it is really like. || From the street the roof looks old. In the attic you see that it was sealed last year.
How bad something is and how quickly you must act are two questions. || A tree stump in the garden is rotten through and through, but the loose step at the front door comes first.
== vulnerability-management/patching
Before you repair, take a photo, and know how to put everything back. || Before taking the washing machine apart, you photograph the hoses. And you start in the morning, not on Sunday evening.
Until the spare part arrives, you can at least close the door to the room. || The pane is broken and the glazier comes on Thursday. Until then there is a board in front of it.
If the lock was broken for days, a new lock is not enough. First look whether someone is in the house. || You change the lock and lock the burglar in the cellar.
Measure how quickly you repair, not how many faults you have found. || The fire brigade counts the minutes until arrival, not the number of smoke detectors in town.
== zero-trust-sase/zero-trust-architecture
One looks at the papers and decides, another stands at the door and opens. || At a big concert, the office checks the list of names. The person at the barrier only hears “yes” or “no”.
The more valuable the room, the more you have to show. || For the reading room of the library your name is enough. For the old manuscripts you need an identity card, gloves and an appointment.
You do not rebuild the house in one weekend, but one room after another, while you live in it. || Renovating while living there: first the bathroom, then the kitchen. And there is always one place where you can cook.
== zero-trust-sase/sase-and-edge
If the goods are no longer in the warehouse, nobody should have to drive past it first. || You order a book from a shop round the corner, but it first has to be stamped at the head office in another town.
It is a gift basket: the name is on the ribbon, but you have to look at what is inside. || Two hampers are called “Breakfast Deluxe”. In one there is coffee, in the other three kinds of jam.
Those who are often on the move need something different from those who stay at home. || A travel agency is practical for frequent flyers. To go to the bakery next door, you do not need one.

== incident-response/phases
Prepare, detect, contain, remove, restore, learn. In this order. || Fire: know the exits, notice the smoke, close the door, put it out, clean up, and then buy an extinguisher.
In an emergency mail and phone may be dead. So have the important things on paper. || If your phone is stolen, you no longer have the number to block it. Write it down beforehand.
One leads, one writes, some work, one informs. || In the operating theatre not everybody reaches for the scalpel.
There are legal deadlines, often counted in hours. Know them beforehand. || After an accident you have to ring the insurance within a few days and not when you find the time.
== incident-response/containment-lessons
Do not switch off, but disconnect from the network. Otherwise traces disappear. || You close off the room with the evidence and do not mop the floor.
Secure first what disappears fastest, and note everything. || Photograph the footprints in the snow before the sun comes out. The broken window can wait.
Afterwards talk calmly about what helped, and decide on a few measures with names and dates. || After the lost match you do not look for the guilty player but train the corner kicks.

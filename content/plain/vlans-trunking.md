== vlan-concepts/broadcast-domains-by-config
VLANs make several switches out of one, just by settings. || A sliding wall turns one large hall into two rooms, without any building work.
Between VLANs there is no direct way, even if the devices are plugged in side by side. || Two TV channels run over the same aerial. Watching one, you see nothing of the other.
Each VLAN has a number. Some are reserved, and number 1 should not be used for people. || Bus lines have numbers. Line 1 has always existed, and everyone gets on it by mistake.
== vlan-concepts/grouping
Group by who may do what. The place in the building is less important. || In a hospital, visitors, staff and patients have different rules, whichever floor they are on.
Group by function, but do not let a VLAN stretch over all buildings. || Each school has its own staff room. Nobody would build one for all the schools of the town.
Two groups with the same rules can be one. A group with many exceptions should be two. || If two drawers hold the same things, one is enough. If everything lies in one, you need a second.
== access-ports/assigning-ports
Create the VLAN, set the port to access, assign it. The order is not important, but all three are needed. || Write the name on the coat hook, put the hook on the wall, hang the coat on it.
The PC knows nothing about its VLAN. The port decides. || The passenger does not have to know which track it is. The train stands where the points send it.
With one command you see which port belongs to which VLAN. Trunks are not in this list. || The seating plan at the entrance shows who sits where. The waiters are not on it.
Switch off unused ports and put them into a VLAN that leads nowhere. || You lock the empty hotel rooms, even if nobody has asked for them.
== access-ports/voice-and-dynamic
Phone and PC share one socket but live in two different VLANs. || Two flatmates use the same front door, but each has their own room.
The VLAN can depend on who logs in and not on where the socket is. || The hotel card opens your room, no matter which lift you take.
If the login server fails, nobody gets in. Plan for that before it happens. || An electronic lock is great until the battery is empty. Where is the ordinary key?
== dot1q/tag-structure
On a shared cable each frame gets a small label with its VLAN number. || In the shared laundry, each family has a coloured ribbon on its things.
The label exists only on the way between switches. The PC never sees it. || The cloakroom puts a number on your coat. When you get it back, the number is taken off.
There are about 4000 numbers. That is enough for a company but not for a large provider. || Four-digit door codes are enough for one house, but not for the whole country.
The label makes the frame four bytes longer. Very old devices in between may not like that. || With the extra tag the letter is a millimetre too thick for the old letter box.
== dot1q/native-vlan
A frame without a label on a trunk belongs to the native VLAN. || A child without a coloured cap on the school trip belongs to group A. That was agreed beforehand.
If both ends have a different agreement, two VLANs get mixed up without any error message. || One teacher thinks “no cap” means group A, the other group B. In the evening the child stands at the wrong bus.
Use an empty number at both ends or label everything. || Best of all, every child wears a cap. Then nobody has to guess.
== trunks/configuring-trunks
For a trunk set four things: mode, native VLAN, allowed list, and no negotiation. || Before the ferry leaves: which harbour, which gate, who is allowed on board, and no discussions at the ramp.
Without the word “add” the list is replaced and not extended. All others are gone. || “Buy milk” instead of “buy milk as well”: your partner comes home with nothing but milk.
Ports that want to become a trunk by themselves can be fooled by an attacker. || A door that opens to everyone who says “I am a colleague” opens a bit too easily.
Both ends together decide what the cable becomes. So set both, and do not let them guess. || Two people at a narrow door, both saying “after you”: nobody goes through.
Both ends must have the same settings. Always look at both side by side. || On a seesaw it is no use to look only at one side.
== trunks/pruning
A trunk should carry only the VLANs that are needed on the other side. || The bus does not go to a village where nobody lives any more.
A switch in the middle needs the VLAN too, even if it has no port in it. || Those who only change trains at a station need a platform there as well.
Lists can be adjusted automatically, but fixed ones from a template are easier to understand. || A shopping list on the fridge is less clever than an app, but everyone in the family can read it.
== inter-vlan-router/subinterfaces
One cable to the router is enough. For each VLAN the router has a virtual door with its own address. || A shop with one entrance and three counters, each with its own sign.
Switch port, router door and PC settings must fit together. One mistake, and that VLAN stands still. || Lock, key and door: if one of the three is wrong, you stay outside.
As soon as the router knows all VLANs, it connects them all. Rules must forbid what you do not want. || New doors between the rooms are practical. Remember to lock the one to the medicine cabinet.
== inter-vlan-router/walk-and-bottleneck
On the way from one VLAN to another, the labels and MAC addresses change, but the IP addresses stay. || When you change trains you get a new seat, but your name on the ticket stays.
Everything goes to the router and back over the same cable. So the cable is used twice. || To get from the kitchen to the next room you go out through the front door and in again.
For a small office this is ideal. For large file transfers between VLANs it is too tight. || A single-lane bridge is enough for the village, but not for the lorries of a factory.
== svi-routing/svis-and-routed-ports
The router now sits inside the switch and has a door to each VLAN. || Instead of going out through the front door, there are now doors between the rooms.
The virtual interface is up only if the VLAN exists, it is switched on, and at least one port is active. || A shop is open only if it has a room, the lights are on and at least one employee is there.
A port to another router needs no VLAN. It gets its own address. || A direct line between two offices needs no switchboard.
== svi-routing/migrating-gateways
If the new device takes over the old gateway address, the PCs notice nothing. || The doctor’s practice has a new doctor, but the phone number is the same. The patients ring as before.
Prepare everything beforehand, switch over quickly in one go, and have the way back ready. || On moving day the boxes are packed, the lorry is there, and you still have the old key.
DHCP helper, rules and the routes back are often forgotten. || After moving you have the furniture, but the post still goes to the old flat.
== vlan-design/numbers-and-names
Choose numbers from which you can read the network. Then you need to look up less. || Hotel room 312 is on the third floor. Nobody has to ask at the desk.
Leave gaps between the numbers, so that something can be added in the middle later. || In a card index you leave empty cards between the letters.
Name a VLAN after its task and not after a person or a place. Switches look only at the number. || On the jar you write “sugar” and not “from grandma”, otherwise nobody else finds it.
== vlan-design/reach-and-matrix
Keep a VLAN within one building, if nothing speaks against it. Then a fault stays there as well. || Every ship has several watertight compartments. A leak fills one of them and not the whole ship.
First write down who may talk to whom. Only then configure. || Before a wedding, you make a seating plan. Nobody moves tables while the guests come in.
The same table gives you the trunks, the rules and the list of tests. || A shopping list that is also the recipe and the checklist for packing.

== vlan-protocols/vtp
VTP distributes the VLAN list to all switches by itself. || One person changes the shared calendar, and it is changed for the whole family.
The list with the higher number wins, even if it is wrong. So an old switch can delete everything. || An old phone syncs with the cloud, and suddenly all your new contacts are gone.
Switch it off, or use version 3, where only one device may write. || Give the right to edit the calendar to one person. The others may read.
== vlan-protocols/mvrp-automation
With MVRP each port reports which VLANs it needs. No list is sent. || At the bus stop you press the button if you want to get on. Otherwise the bus drives past.
Today you write the target into a file, and a program sets all the switches accordingly. || One recipe and a kitchen team: each plate looks the same, and you change the recipe only once.
== private-vlans/protected-ports
Guests are in the same network but cannot see each other. Each reaches only the gateway. || Hotel rooms on one corridor: everyone uses the same reception, but nobody walks through the room next door.
This works only inside one switch. Between two switches it needs a better function. || Within your own house you can forbid the children to visit each other’s rooms. In the neighbour’s house you cannot.
Via the gateway, guests could still reach each other. A rule there must forbid it. || You may not pass notes in class, but someone asks the teacher to pass one on. The teacher has to say no.
== private-vlans/private-vlan-roles
Three roles: talks to all, talks only to the gateway, or talks within its own group. || At a trade fair: the information desk talks to everybody, each stand only to visitors, and colleagues at one stand to each other.
A provider can put many customers into one network and still keep them apart. || A block of garages: one shared driveway, but each door has its own lock.
Not all devices can do this, and it makes troubleshooting harder. || A house with secret doors is clever, but the plumber gets lost in it.
== vlan-security/vlan-hopping
The attacker pretends to be a switch and gets all VLANs. Fixed access ports prevent it. || Someone in a delivery uniform is let into the store room. An appointment list would have stopped them.
With two labels on one frame, an attacker can throw something into a foreign VLAN. An unused native VLAN prevents it. || An envelope inside an envelope: the first office removes the outer one and unknowingly sends the inner one on.
Most real leaks are simpler: no rules at the router, or a server with one foot in each VLAN. || The burglar did not pick the lock. The back door was open.
== vlan-security/hardening-and-rules
Go through a fixed list: ports, trunks, services, unused sockets. || Before the holiday: windows shut, stove off, tap closed, key with the neighbour.
The gateway needs rules for who may do what. First the exceptions, then the ban, then the rest. || “Guests may use the bathroom, not the bedroom, and otherwise do as they like.”
Simple lists forget who has asked. So they can block the answer to a permitted question. || You may phone out, but the doorman turns away the person you invited, because they are not on the list.
== vlan-build/build-in-steps
One step, one test, then the next step. So you always know where the fault must be. || When you build a tower of bricks, you check every row with the spirit level and not only the roof.
A switch needs three things: the list of VLANs, the way up, and the sockets. || A post office needs the list of districts, the lorry and the counters.
Start at the far end and set a timer that undoes everything if you lose contact. || You paint the floor from the far corner towards the door, and not the other way round.
== vlan-build/vlan-on-linux
A server can also read the labels itself and then live in several networks over one cable. || A caretaker with several keys comes through one front door and can enter several flats.
Switch and server must agree whether there is a label or not. Otherwise both are right and nothing works. || One of them speaks by sign language, and the other has closed their eyes.
The work is done only when someone else can manage without you. || A good babysitter’s note: where the nappies are, when bedtime is, whom to call.

== vlan-troubleshooting/trunk-mismatches
Ask first: all VLANs or only one? That halves the search. || Is the whole house dark or only the kitchen? Then you know whether to look at the main switch or at one fuse.
For one VLAN four things must be right: port, existence, every trunk, and the gateway. || For the parcel to arrive, the sender, the depot, every lorry and the letter box must play along.
Each command shows one part: trunk, VLAN list, port, learned addresses. || The doctor has a thermometer, a stethoscope and an X-ray. Each answers a different question.
== vlan-troubleshooting/layer-two-path-method
Follow the MAC address from switch to switch. Where it is missing, the fault is just before. || Footprints in the snow: where they stop, something happened.
Begin in the middle. So each look rules out half of the way. || To find the page in a dictionary you open it in the middle and not at A.
Compare both ends of the suspicious link line by line. || Two almost identical pictures: find the difference. It goes faster if they lie side by side.
After the repair test all VLANs, not only the one that was broken. || After the plumber has gone, you turn on every tap and not only the new one.

== vlan-troubleshooting/six-faults
The lamp is on in all six cases. So do not look at the cable, but at the settings. || The car starts and still does not move: you need not check the battery, but the gear.
“Allowed” and “exists” are two different things. Both are needed. || You have a ticket for the train, but the train does not stop here. Or it stops, and you have no ticket.
Always ask the question that rules out most of what remains. || In the game “Who am I?” you first ask “Am I a person?” and not “Am I Napoleon?”.

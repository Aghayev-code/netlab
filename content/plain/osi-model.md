== why-layers/layered-thinking
Sending data is one huge problem. It is cut into seven small ones, and each layer solves only its own. || A film crew: one does the light, one the sound, one the costumes. Nobody has to be able to do everything.
Service is what a layer does, interface is how you ask for it, protocol is how it talks to its partner. || In a restaurant: the meal is the service, the menu is the interface, and the kitchen’s own recipe is the protocol.
In reality data goes down on one side and up on the other. In thought, each layer talks directly to its twin. || Two bosses write to each other through their secretaries. The paper goes by many hands, but the bosses feel they are talking to each other.
You can replace one layer without touching the others, and you can search for faults layer by layer. || You change the tyres of your car without rebuilding the engine.
== why-layers/osi-overview
Seven layers, from the cable at the bottom to the user’s wish at the top. Each has its own question. || From the ground up: road, traffic rules, map, delivery service, appointment, language, and finally what you wanted to say.
Nobody runs “OSI” on a computer. It is a common way of talking about networks. || The food pyramid is not a meal. But it helps a doctor and a patient talk about food.
The lower four layers bring data to the right place. The upper three are about what it means. || The post brings the letter to your table. Understanding it is your job.
== physical/signals
Layer 1 fixes plugs, voltages, meaning of the signal and timing. It does not know what the bits mean. || A piano tuner makes sure that every key sounds right. Which song is played does not matter to them.
With a long row of equal bits the receiver loses count. So the signal is coded in a way that it changes often enough. || Try to count seconds in a completely quiet, dark room. With a ticking clock it is easy.
With more signal levels, each step carries more than one bit. But the levels are closer together and easier to mix up. || With hand signs from zero to five fingers you say more per sign than with yes and no, but from far away 3 looks like 4.
== physical/physical-faults
No link at all is easy to find. A link that half works costs far more time. || A dead torch gets new batteries. One that flickers now and then annoys you for weeks.
The counters of a port show errors that you cannot see from outside. They must be compared over time. || The mileage and warning lights in a car tell more than the driver’s “it sounds a bit strange”.
Look first, then swap one thing at a time, then measure. || If the television has no picture, you check the plug before you take off the back cover.
== data-link/framing
Layer 2 puts bits into parcels: beginning, receiver, sender, content, check. || Alettertextwithoutspacesishardtoread. Frames are the spaces, the capital letters and the full stops.
The receiver notices damage and throws the frame away without a word. Repairing is someone else’s job. || The fruit seller throws a rotten apple away. They do not write to the tree.
The upper half says which protocol is inside. The lower half handles addresses and who may speak. || In an office the post room sorts by department, while the doorman decides who may come in now.
== data-link/l2-technologies
On each stretch the packet travels in a different kind of frame, but it stays the same packet. || Your parcel goes by bicycle, lorry, ship and van. The parcel never changes, only the vehicle.
Ethernet frames have no expiry date. If there is a circle, they go round for ever and multiply. || A rumour in a small town without anyone saying “stop”: it comes back to you again and again, louder each time.
Layer 2 faults have typical pictures: wrong VLAN, a loop, a double MAC address, wrong duplex. || A doctor recognises chickenpox by the spots. With practice you recognise a loop by the flickering lights.
== network-layer/logical-addressing
Layer 3 gives every host an address that is valid everywhere and finds a way to it. || An address on a letter works from any country, and at each sorting centre someone knows the next step.
Because addresses are grouped, a router needs one line for a whole group instead of millions of single ones. || The postal worker in Tokyo does not need to know your street. “Europe: that plane” is enough.
Routing is drawing the map. Forwarding is following it, very fast, for each packet. || The timetable is made once a year. The bus driver simply drives by it every day.
== network-layer/l3-functions
Every packet has a counter. Each router takes one away, and at zero the packet is thrown out. || A bus ticket with ten stamps: every stop uses one. When it is full, you have to get off, even if you were going in circles.
If a packet is too big for the next stretch, it is cut, or the sender is told to send smaller ones. || The wardrobe does not fit through the door. Either you take it apart, or the shop delivers it in smaller boxes.
ICMP is the network’s messenger: it says why something did not arrive. || The card from the postman: “You were not at home” is not a letter, but it is useful.
== transport/transport-tasks
Layer 4 hands the data to the right program on the computer. || The letter has reached the office block. Now it still has to go to the right desk.
It can cut and number data, repeat what is missing, and slow down. Not every program wants all of this. || At a car wash you choose: only the basic wash, or also wax and drying. More takes longer.
One brake protects the receiver, the other protects the road in between. || You pour slowly because the glass is small. And you drive slowly because the street is full. Two different reasons.
== transport/tcp-udp
TCP makes sure everything arrives in order. UDP just sends and does not look back. || TCP is handing someone a key and waiting for “got it”. UDP is throwing leaflets from a balcony.
Ask what is worse: a gap or a delay? For files a gap, for a live call a delay. || A missing page ruins a contract. In a live football match, nobody wants to see a goal ten seconds late just because it is complete.
QUIC uses UDP but adds its own safety, and one lost piece no longer stops all the others. || At the supermarket with several tills, one customer looking for change does not hold up everyone.
== session/session-concept
A connection is the line; a session is the conversation. The line may break and the conversation still goes on. || The call drops in the tunnel. You ring again and say, “So, where were we?”
Layer 5 opens and closes conversations, settles who may speak, and sets points from which to continue. || When reading a long novel you use a bookmark. After a break you do not begin at page 1.
Today no single protocol does this alone. Cookies, TLS and applications have taken over the tasks. || Hardly anyone employs a lamplighter now. The lamps still go on, only something else does it.
== session/session-faults
If nothing is being said, you cannot tell a quiet partner from a dead one. So programs send small signs of life. || On the phone it goes silent. After a while you ask, “Are you still there?”
Whoever has the session number is treated as you. So it must be protected like a password. || The cloakroom ticket: the attendant gives the coat to whoever shows it, no matter whose coat it is.
Random logouts and hangs after a break point to the session, not to the cable. || If the film stops exactly after every two hours of inactivity, the TV is not broken. It has a sleep timer.
== presentation/encoding
The same byte can mean different things. Both sides must agree on how to read it. || “7/4” is the 7th of April or the 4th of July, depending on who reads it.
Unicode gives every character a number. UTF-8 is the way these numbers are written as bytes. || Every book in the library has a number. How you write the number on the label is a second decision.
Data needs a common form, such as JSON, and can be packed smaller for the journey. || Flat-pack furniture: everyone uses the same instructions, and packed flat it fits in the car.
== presentation/encryption-layer
Encrypted data is the same message in a form that only the right person can turn back. || A diary in secret writing. The thoughts are all there, but your little brother sees only scribbles.
TLS does three things: nobody can read it, nobody can change it, and you know who you are talking to. || A sealed envelope, handed over by someone who has shown you their identity card.
TLS does not fit into exactly one layer. In practice it sits between TCP and the application. || Is a tomato a fruit or a vegetable? The argument is nice, but the salad works either way.
== application-layer/app-protocols
Layer 7 is not the browser. It is the language the browser speaks with the server. || The telephone is not the conversation. Two people with different phones can still speak English.
An HTTP conversation is simple text: a request with a wish, an answer with a number and the content. || At the counter: “One coffee, please.” – “Here you are”, or “Sorry, we have none.”
For each purpose there is a protocol with its usual port. A few you should know by heart. || Emergency numbers: you do not look them up when you need them.
== application-layer/layer7-devices
A layer 4 device sees only address and port. A layer 7 device understands the request itself. || One doorman checks only that you have a ticket. The other reads it and says, “Row 12, left staircase.”
To look into encrypted traffic, a device must be the one that decrypts it. || Customs can only check the suitcase if you open it, or if they hold the key.
A successful ping does not mean that the application works. Test what the user really does. || The shop has light and an open door, but the till is broken. From the street everything looks fine.
== encapsulation/down-the-stack
On the way down each layer adds its own header, so the data becomes larger step by step. || A present gets paper, then a ribbon, then a box, then a shipping label. Each step makes it a little bigger.
Each header says what comes next inside. So the receiver knows how to open it. || On the nesting dolls it says on each one: “inside: the medium one”. Nobody has to guess.
Of 1500 bytes, 40 are needed for the headers of IP and TCP. 1460 are left for your data. || The lift carries 500 kg. If the trolley weighs 40, only 460 kg of goods fit on it.
== encapsulation/up-the-stack
Each device unpacks only as far as it must. A switch looks at the outside, the server looks at everything. || The courier reads the label, the doorman the department, and only you open the box.
On the way up everyone checks: undamaged, for me, for which program? Whatever fails is thrown away. || At a festival: first the ticket, then the bag, then the wristband. Anyone who fails at one gate does not reach the next.
One message can be spread over many packets, and one packet can contain several messages. || One long story in several postcards, or three short greetings on a single one.
== osi-troubleshooting/methods
You can search from the bottom, from the top, or begin in the middle and halve the problem. || Looking for a name in the phone book you do not start at A. You open it in the middle.
For each layer there is one short test. Together they form a checklist. || A pilot goes through a list before take-off, every time, although they know the plane.
First describe, then collect facts, then suspect, then test. And change only one thing. || A detective does not arrest the first person in the room. They ask questions first.
== osi-troubleshooting/one-fault
Three people search in different directions and arrive at the same spot. The direction only decides how long it takes. || You have lost your key on the way home. You can search from the door, from the bus stop, or from the middle. The key lies where it lies.
After every test ask: what do I know for certain now, and what do I only believe? || Nobody opens the door. Perhaps they are out, perhaps asleep, perhaps the bell is broken. You only know that nobody has opened.
Choose the question to which your suspects give different answers. || Two twins, one of them has a scar. You ask to see the arm, not the birthday.

== osi-troubleshooting/symptom-reading
Who is affected tells you where to look: one person, one room, or everyone. || One flat dark: its fuse. The whole house dark: the main line. The whole street dark: the power company.
Compare a broken device with one that works. The difference is usually the cause. || Two identical cakes, one collapsed. What did you do differently? That is the question to ask.
Be careful with first impressions: what happened at the same time is not always the cause. || You washed the car and then it rained. You did not cause the rain.
Whoever takes over needs facts: who, since when, what was tested and what came out. || At the change of shift the nurse says, “Bed 4, fever since six, tablet at seven”, and not “not feeling well”.

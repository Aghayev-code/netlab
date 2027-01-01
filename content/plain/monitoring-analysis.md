== monitoring-strategy/user-metrics
Measure what the user feels and not only what is easy to measure. || The oven shows 200 degrees, but the guest wants to know whether the pizza is good.
Four values for each service: how long, how much, how many errors, how full. || In a café: waiting time, number of guests, wrong orders, free tables.
The average hides bad cases. Look at what the unluckiest few experience. || Head in the oven, feet in the freezer: on average the temperature is pleasant.
First find out what is normal, then set the limit. || A pulse of 50 is normal for an athlete and an alarm for others.
== monitoring-strategy/alert-fatigue
Too many alarms, and nobody looks any more. Then the real one is missed too. || The boy cried “wolf!” too often. When it really came, no one ran.
Wake people only if someone must act now. Otherwise a ticket or a display is enough. || Smoke detector, note on the fridge, or an entry in the calendar: not everything needs the siren.
If the router is off, one message is enough and not one for every device behind it. || In a power cut you do not ring the electricity company for each lamp.
Each alarm should say what it means and what to do first. || On the fire extinguisher it says how to use it, not only “fire extinguisher”.
Clean up once a month. And have someone watch the watcher. || Who checks whether the battery in the smoke detector is still working?
== snmp/mib-oid
Every value has a long number as its address. A list translates it into names. || On the shelf it says 5.0.0.2.1; the library catalogue tells you that it is cookery books.
You can ask for one value or for a whole branch. || “What does the milk cost?” or “Read me the whole price list.”
A dozen values are enough for the beginning, but use the large counters. || In the car you look at speed, fuel and warning lights and not at all three hundred sensors.
== snmp/polling-traps-v3
A counter only shows the total. Speed is the difference between two readings. || The mileage alone does not say how fast you are driving. Twice, with a clock, it does.
Ask regularly, and also let yourself be told. The two complement each other. || You ring Grandma every Sunday, and she rings if something happens.
Old versions send their password openly. Use version 3. || The password on a postcard, or in a sealed letter.
== syslog-logging/severity-correlation
Each line has a time, an importance from 0 to 7 and a text. Small numbers are worse. || In the hospital, category 1 is treated at once and category 5 waits.
Choose from which level you store something. Not too much, not too little. || You keep the tax documents for years, but not every till receipt for chewing gum.
Send logs to another computer. If the device dies, they are still there. || The aircraft’s black box is built to survive the crash.
Look for the first strange message, not for the loudest. || In the domino row you look for the first stone and not for the biggest one.
== syslog-logging/retention
Long enough to find old break-ins, short enough to protect privacy. || The camera in the shop keeps the pictures for a few days and not for a lifetime.
Whoever could be guilty must not be able to change the log. || The chess clock stands between the players and not in the pocket of one of them.
Split lines into fields. Then you can search and count instead of just reading. || A shopping list in columns, amount, item, shop, is easier to use than a long sentence.
Some things do not belong in logs at all, above all passwords. || In the visitors’ book you write the name and not the PIN of their bank card.
Before buying more storage ask who ever reads these lines. || Before renting a second garage, look at what is in the first one.
== flow-monitoring/netflow-sampling
Flow data is like a phone bill: who with whom, when, how long, how much, but not what. || From the bill you see that someone rang Aunt Rosa for two hours. What they said, you do not see.
Several formats do similar things. Your device decides which one it is. || Kilometres or miles: both measure the way. You just need to know which.
If you look only at every thousandth packet, you see large things exactly and small ones hardly. || In a survey of 1,000 people the big parties come out right. The village club does not appear.
It answers questions about the past and helps when planning. || On the electricity bill you see when consumption was high and which contract suits you.
== flow-monitoring/anomalies
Even without the content the pattern shows a lot. || Someone rings at every door in the street for two seconds: that is not a visit.
Three numbers for each host: how many partners, how much out and in, and since when. || Someone who normally receives letters suddenly sends off parcels by the hundred.
Many strange things have a simple explanation. Ask first. || The man on the roof at night may be a burglar or the chimney sweep with an emergency.
Flow data raises a question. Other logs give the answer. || The scales say “more”. Only the diary says “birthday party”.
== streaming-telemetry/models-dashboards
The device sends by itself, every few seconds, instead of being asked. || A newspaper subscription instead of going to the kiosk every morning.
A model describes exactly what each value is called and means. So programs understand each other. || If everyone calls the ingredient “flour, type 405, grams”, the recipe works everywhere.
Values are stored as time series. Too many labels blow up the memory. || If you put a separate folder on the shelf for every single receipt, you soon need a second flat.
A good picture answers one question. || The traffic light shows one thing, and nobody needs to interpret it.
== streaming-telemetry/migration-bursts
A five-minute value hides short jams completely. || On average the lake is one metre deep. The cow drowned all the same.
Bursts arise when many answer at once or a fast line meets a slow one. || After the final whistle everybody goes to the same exit at the same time.
Start with the lines where every second counts. The rest may stay as it is. || You put the new camera at the entrance first and not in the broom cupboard.
== synthetic-monitoring/active-tests
Do not wait until somebody complains. Let a program try it out every minute. || Before opening, the baker tries the till, the oven and the door himself.
The deeper a test looks, the more faults it finds. || Knocking shows that somebody is at home. Only a conversation shows whether they are well.
Test often, but do not panic at the first failure. || If a friend does not pick up once, you try again. After the third time you drive there.
== synthetic-monitoring/blind-spots
Test from inside and from outside. The difference shows you where to look. || The light in the shop is on, but the shutter is down: you only notice that from the street.
A test always takes the same way. Real people take a thousand others. || The inspector always orders the soup. That the fish is bad, only the guests find out.
Measuring devices make mistakes, too. And a silent one is not a healthy one. || The clock on the wall shows ten past ten, and has done so since last Tuesday.
== dashboards-alerts/percentiles
The mean hides the unlucky ones. Look at the slowest five in a hundred. || Nine people get a whole cake and one gets nothing. On average, everybody was full.
Never average percentiles. Collect the counts and calculate anew. || Two classes each report their best five percent. From that alone you cannot tell the best of the whole school.
You ask the collected numbers questions in a small language. || “How many kilometres did I drive per day in March?” The logbook can answer, if you ask it properly.
== dashboards-alerts/alert-rules
Agree on how much may go wrong. This is your budget. || Pocket money for a month: if it is gone on the third, you know that something is going wrong.
Ring only if the budget is burning quickly. || A dripping tap can wait for Monday. A burst pipe cannot.
A rule says what, for how long, and whom to call. And you try it out before you need it. || Smoke detectors have a test button, and sensible people press it.

== capture-methods/taps-spans
You can record on the computer, in the switch or on the cable. Each way sees something different. || Listen at the door, ask the doorman, or plant a microphone in the room.
A mirror port can overflow. Then packets are missing that were really there. || Someone writes down two people talking at once and leaves out words. The words were spoken nevertheless.
On the computer itself some things look wrong that are right on the cable. || In the mirror your parting is on the wrong side.
First the question, then the place. One recording rarely answers everything. || To see who eats the biscuits, you put the camera in the kitchen and not in the garden.
== capture-methods/filters-privacy
One filter decides what is stored, the other only what you see. || What you do not photograph is lost. What you put in another album is only out of sight.
Let it record in a circle and stop when the fault happens. || The dashcam always keeps the last few minutes and saves them in an accident.
Recording other people’s traffic without permission can be a crime. Clear it up first. || Just because the letter is lying open, you may not read it.
== wireshark-skills/display-filters
Filters are small sentences: field, comparison, value. Combine them with “and” and “or”. || “All red apples under two euros”: that is how you search in the shop, too.
Some filters lead straight to faults, such as repetitions or resets. || With a magnet you find the needle in the haystack without touching every stalk.
Take care with “not equal”. For fields that occur twice it can mean something else. || “Not all the children are here” and “none of the children are here” sound similar.
You need not know the name. Click on the field and let Wireshark build the filter. || You point at the cake and say “that one, please”. You do not have to know its name.
== wireshark-skills/streams-stats
First get an overview, and only then look at single packets. || You look at the map before you walk into the first street.
Follow a stream, and you read the conversation as a dialogue. || From a pile of mixed letters you pick out the ones between two people and put them in order.
The right columns show gaps in time and numbers at a glance. || In the bank statement, date and amount are in columns. Nobody wants to read that as a novel.
Save a profile for each task: filters, columns, colours. || Tool boxes: one for the bicycle, one for the kitchen.
For large files and repeated tasks the command line is quicker. || One dish you wash by hand; for a hundred there is a machine.
== tcp-analysis/symptoms
Wireshark marks what stands out. Each mark is a hint and not a verdict. || The teacher’s red underlining says “look here”, not yet what grade it is.
The place of recording shows on which side the loss was. || If the parcel was damaged at the depot, it was not your postman.
A reset can have several senders and reasons. Look at who sent it and when. || Someone hangs up: at once, in the middle of it, or after a long silence. Three stories.
If there is never an answer to a SYN, record on the other side as well. || You do not know whether your letter arrived. Ask the receiver, not the letter box.
== tcp-analysis/windows-response
One of three brakes: the receiver, the network, or the sender itself. || Slow cyclist: headwind, traffic in front, or simply tired legs.
Without the beginning of the connection the window size cannot be read correctly. || If you missed the first minutes of the film, you do not know what the scale on the map means.
In the picture steep means fast, flat means pause, and a step back means repetition. || The profile of a hike shows at a glance where you rested.
Three times: network, server, transfer. Then you know whom to ring. || Order, kitchen, delivery: if the kitchen took an hour, do not scold the driver.
== tcp-analysis/three-slow
In the picture, three lines show who is waiting for whom. || Three people carry boxes. Just watch for a minute and you see who is standing around.
For each culprit there is a number that proves it. || Muddy shoes, crumbs on the jumper, chocolate on the fingers: everyone has left a trace.
Improve what is slowing things down. Everything else costs money and changes nothing. || A wider road does not help if there is only one person at the petrol pump.

== protocol-analysis/dns-http-tls
For DNS look at the time, at missing answers and at error codes. || At directory enquiries: long wait, no answer, or “no such name”.
For HTTP look for slow answers, errors and long chains of redirects. || “Go to counter 3.” – “No, to 5.” – “No, to 2.” Each sentence costs you time.
TLS hides the content, but name, version and size remain visible. || You see that a letter comes from the hospital and is thick. You do not read it.
With your own browser you can decrypt for a test. Handle the keys like passwords. || You may of course open your own diary. Just do not leave the key lying around.
== protocol-analysis/smb-voice
File access consists of many small questions. Count the round trips. || Moving house with a teaspoon: each trip is short, but there are thousands.
Voice packets carry numbers and times. So you see gaps and irregularities exactly. || If pages of a book are numbered, you notice at once that page 37 is missing.
Every call has two directions. Look at the one with the complaint. || “I can’t hear you” – but they hear you well. So one half is broken.
== security-analysis/scans-beacons
Many errors are not yet an attack. The pattern tells them apart. || Someone tries the wrong key at one door ten times: tired. The same key at ten doors: a thief.
Malware reports home at regular intervals. Regularity at night is suspicious. || A person rings at different times. A machine rings every 60 seconds, even at 4 a.m.
DNS is allowed everywhere, so attackers hide data in it. || Messages hidden in the crossword of an ordinary newspaper.
An address on a bad list is a reason to ask and not proof. || Someone lives in the same block of flats as a thief. That makes them no thief.
== security-analysis/evidence
Secure what disappears first: memory, tables, then files. || Ice cream goes into the freezer first when unpacking, the tins can wait.
Calculate a fingerprint of every file, so that everyone can see nothing was changed. || The sealed bag with a signature across the flap.
Separate what you found, what you think of it, and what you do not know. || “There is water on the floor” – “probably the washing machine” – “I haven’t looked behind it.”
Look for the same traces on all the other computers. || If one child has head lice, you check the whole class.
Know when your job ends. Report, do not take revenge. || You ring the police and do not climb through the thief’s window.

== host-observability/counters-processes
A packet that reaches the server still has a long way to go inside it. || The parcel has arrived at the company. Gate, post room, secretary: it can still get lost at each of them.
If a program does not collect its data, the system throws it away and counts it. || The letter box is full. The postman makes a mark in his book and throws the rest away.
One command shows which program a connection belongs to, and how it is doing. || On a family telephone bill with names beside the numbers, nobody can claim that it was the cat.
== host-observability/ebpf
You give the system a tiny observer that is checked before it may watch. || The caterer’s helper is allowed into the kitchen, but only after a check, and only to count plates.
One line is enough to ask the system which connection, which reason, or which program. || Instead of filming the whole day, you ask the doorman to make a mark each time somebody comes with a dog.
Begin with the cheapest tool that can answer your question. || You do not order an X-ray in order to find out whether somebody has a fever.

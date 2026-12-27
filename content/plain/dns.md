== dns-hierarchy/tree-and-zones
A name is read from right to left: from the general to the particular. || “Germany, Berlin, Garden Street, number 5”: DNS thinks in this order and writes it down the other way round.
A domain is everything under a name. A zone is the part that one person looks after. || The whole garden belongs to the family, but Grandpa alone looks after the vegetable bed.
DNS works because nobody has to know everything. Each knows only who is responsible further down. || The headteacher does not know every pupil’s homework but knows which teacher to ask.
== dns-hierarchy/delegation-and-roles
The parent and the zone itself must name the same servers. || The town’s website and the sign on your shop should show the same phone number.
If the name server lies in its own zone, its address must be given along with it. || “Ask Tom where Tom lives” does not help. Someone has to tell you the address.
Registry, registrar and DNS operator are three roles. Often two of them are the same company. || Land registry, estate agent and caretaker: three jobs around one house.
== dns-records/addresses-and-aliases
A and AAAA lead to addresses, CNAME to another name. || One entry in your phone book is a number, the other says “see Smith”.
A CNAME says “my real name is …”. It may not stand beside other entries. || Under the stage name it says only “see real name”. The address is found there.
A PTR record leads from the address back to the name. || Caller ID: the number rings, and your phone shows the name.
== dns-records/service-records
Some records do not lead to a page but say who is responsible for mail or other services. || On the company’s sign: “Deliveries: gate 3, applications: Ms Lind.”
The SOA record holds the zone’s version number and times. Others see from it whether something has changed. || On a timetable it says “valid from 1 May, edition 7”.
A zone needs at least two name servers, in different places. || Two people have the key, and they do not both go on the same holiday.
== dns-resolution/stub-and-search
Before asking outside, the computer looks in its memory and in its own list. || You are looking for your glasses: first on your nose, then on the table, and only then do you ask the others.
To short names the computer adds endings and tries them one after another. || You call “Anna!” in the family and it is clear who is meant. In town you need the surname.
The second DNS server is asked only if the first is silent, not if it says no. || If Dad says no, you do not ask Mum. Only if Dad is not at home.
== dns-resolution/forwarders-and-dig
The client wants a finished answer. The resolver works its way from one to the next. || You tell the travel agent “to Rome, please”. They ring the airline, the hotel and the taxi.
Many company servers do not search themselves but pass questions on to another. || The branch doctor does not carry out the blood test but sends it to the laboratory.
With dig you see each step and can ask each server directly. || You follow your parcel online instead of just waiting at the door.
== dns-caching/cache-levels
Answers are remembered in many places: browser, computer, router, resolver. || The news of the party is on the phone, on the fridge and in Dad’s head. If the time changes, all three must be told.
“Does not exist” is remembered as well. So test only after creating the name. || You asked too early, and since then everyone at the information desk has kept saying, “There is no such person.”
An old answer is gone after one TTL at the latest, provided all servers already have the new one. || The milk is good until the date on it. After that, everyone buys a fresh one.
== dns-caching/ttl-planning
Short times for things that change, long ones for things that stay. || You check the weather daily, but the way to school only once.
Before a move shorten the time early enough, then change, then lengthen it again. || Before moving house, you ask friends to ring before each visit for a while.
Keep the way back open until everything really runs. || You give back the key to the old flat only when the new one has heating.
== authoritative-dns/replication
Changes are made on one server. The others notice from the version number and fetch the new edition. || The editor changes the recipe and prints “edition 8”. The branches see it and order the new one.
Only your own servers may fetch the entire list. For others it would be a map of your network. || The list of all employees with their room numbers does not hang outside at the entrance.
Ask all servers for the version number. If they differ, one has been left behind. || All the clocks in the station should show the same. If one is five minutes slow, somebody misses the train.
== authoritative-dns/zone-files-and-placement
A missing dot at the end adds the domain once more. It is the most famous mistake in DNS. || You write “Berlin, Berlin, Germany, Germany” on the letter because the form adds the town itself.
There are other classic mistakes, such as wrong times or numbers. A checking program finds them. || A spelling checker does not make you a writer, but it finds the double letters.
Put the servers in different places with different providers. || Not both house keys on the same ring.
== internal-dns/split-horizon
Inside and outside the same name gets a different answer. || “Where is the exit?” Someone in the building is sent to the staff door, a customer to the main door.
You can use two servers or one that looks at who is asking. || Two menus or one waiter who knows who is a regular.
Every public name must be maintained inside as well. Otherwise your own people cannot find it. || In the staff phone book the number of the public hotline was forgotten. Only customers can call it.
Better a separate name for internal things. Then there is no confusion. || Instead of two streets with the same name, you call one “Upper” and the other “Lower”.
== internal-dns/ad-and-reverse
Windows domains find everything through DNS. With the wrong DNS server nobody can log in. || Without the phone list the new employee does not even find the boss who should let them in.
Reverse zones turn addresses into names. That is useful in logs and for mail. || In the visitors’ book it says “Ms Weber” and not only “visitor 4711”.
== dns-security/poisoning
An attacker answers faster than the real server, and the wrong answer is remembered. || Someone in the queue answers your question before the official can. You believe it and tell everybody.
Random numbers in the question make guessing almost impossible. || Only whoever names the right password from your letter gets the parcel.
Those who can change the network, the router or the registration do not have to guess anything. || Why pick the lock when you can simply swap the sign on the door?
== dns-security/dnssec-and-tunnels
With DNSSEC answers are signed. A chain of signatures leads up to the root. || A document with a stamp, the stamp confirmed by the town, the town by the state.
It proves that the answer is genuine. It does not hide it. || A sealed glass jar: nobody can swap the content, but everybody can see it.
Attackers can smuggle data out in long, strange names. Unusual names in large numbers are a sign. || A prisoner sends an unusual number of postcards with odd first letters.
== encrypted-dns/dot-doh-doq
Normal DNS questions can be read by everyone on the way. New methods put them in an envelope. || Asking for the doctor aloud across the street, or whispering it to the receptionist.
The resolver still sees everything. You only choose whom you trust. || You no longer tell the neighbour but the taxi driver where you are going. They know it now.
Encryption protects the way, DNSSEC protects the truth of the answer. || A sealed envelope proves that nobody read it, not that the content is true.
== encrypted-dns/company-consequences
If the browser asks its own resolver, it does not find internal names and bypasses filters. || An employee no longer asks the company’s reception but someone in the street where meeting room 3 is.
Set devices centrally, offer your own encrypted resolver, and let the browser know. || If you want the children to drink water at home, put a full jug on the table.
DNS logs show who was interested in what. Handle them carefully and with clear rules. || The librarian knows what you borrow. They do not hang the list on the wall.
== dns-and-mail/mx-selection
The sender asks for the mail servers and tries the smallest number first. || “Ring doorbell 1; if nobody opens, ring number 2.”
Equal numbers share the work, a larger one is only a reserve. || Two counters are open, the third opens only if both are closed.
A badly looked-after reserve does more harm than good, since senders wait and try again anyway. || A back door that nobody checks is used mainly by burglars.
An MX must be a real name with an address, not an alias or a number. || On the envelope belongs the address, not “see the note on the fridge”.
== dns-and-mail/spf-dkim-dmarc
Anyone can write any sender. Three records show who may send, whether it was changed, and what to do with fakes. || Guest list, seal on the invitation, and the instruction to the doorman about what to do with party crashers.
First only watch, then sort out, then reject. Otherwise you block your own newsletter. || The new doorman first only takes notes for a week before he starts turning people away.
The sending address also needs a good reputation, a proper name and encryption. || A clean shirt, a real name and no debts: only then does the landlord give you the flat.
== dns-troubleshooting/rcodes
Five possible answers point in five directions. Read the word before you search. || “Engaged”, “no such number”, “not available”, “refused”, “connected”: each means a different next step.
Test number, name and service separately. Then you know whether DNS is at fault at all. || Does the lamp work in another socket? Then it is not the bulb.
Ask another resolver, then the responsible server, then the one above it. || If two colleagues say different things, ask the boss, and if necessary the boss’s boss.
== dns-troubleshooting/comparing-servers
If it fails every third time, probably one of three servers has old data. || Of three employees at the information desk, one gives the wrong platform. It depends on whom you get.
“Sometimes” has a pattern. Look at how often, where and when. || The car starts badly only when it is cold and wet. This is already half the diagnosis.
Ask each server directly several times and write it down. Do not trust the browser. || Do not ask the family whether the shop is open. Ring every branch yourself.

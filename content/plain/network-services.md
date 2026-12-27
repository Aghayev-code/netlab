== web-services/http-exchange
A web page is fetched with a few lines of text: what I want, from which site, and the answer with a number. || At the counter: “Menu for Monday, please.” – “Here.” Short, clear, always the same order.
Reading must change nothing, ordering does. Doing something twice can therefore mean two orders. || Reading the menu twice costs nothing. Calling “one pizza” twice brings two.
The first digit of the code tells who has to act: 4 means you, 5 means the server. || The parcel comes back: “address incomplete” is your fault, “depot on fire” is not.
curl shows what a browser hides: headers, codes and times. || With a glass teapot you see what happens inside, not only that tea comes out.
== web-services/versions-and-hosts
Newer versions fetch many things at the same time and do not wait for a single lost piece. || Earlier one waiter carried one plate at a time. Now he carries a tray, and later there are several waiters.
Many websites share one address. The name in the request says which is meant. || Ten companies in one building: at reception you say whom you want to visit.
A certificate is valid only for the names written in it. A star covers one level only. || A ticket for “row 5, any seat” is not valid for the balcony.
== mail-services/smtp-dialogue
Mail servers talk to each other in short sentences and answer with numbers. || A polite phone call: “Good morning, this is …, I have a letter for Anna.” – “Go ahead.”
The envelope decides on the delivery; what you see in the mail program is only the letterhead. || A letter can say “Dear Peter” and still be addressed to Paul.
4 means “try again later”, 5 means “no, never”. || “Closed for lunch” and “closed down” are both closed, but only with one do you come back.
A server must not send foreign mail for everybody, otherwise spammers use it. || The company’s post room does not frank private letters for people from the street.
== mail-services/mailboxes-and-queues
Three tasks, three ports: between servers, from you to your server, and reading. || Back door for deliveries, front door for customers, letter box for post.
What cannot be delivered waits and is tried again. A long queue points to a problem. || On a rainy day the undelivered parcels pile up at the depot. If they reach the ceiling, someone should ask why.
The rejection message says exactly why. Read it before you resend. || “Letter too heavy, postage missing.” Sending it again unchanged achieves nothing.
== file-services/protocols
SMB and NFS let you use files on a server as if they were on your own disk. || A shared cupboard in the hall: you open it as though it stood in your room.
FTP, SFTP and FTPS transfer files. SFTP is the simplest and safe one. || Three ways of sending a document: postcard, sealed letter, or sealed letter with three extra forms.
== file-services/wan-performance
Opening a file means many small questions. Over a long distance the waiting adds up. || You bake with a friend by letter: “How much flour?” – two days – “And sugar?” – two days.
Bring the program to the file, or a copy of the file to the user. || Either you travel to the library, or you borrow the book. Asking for each page by phone is hopeless.
== time-services/ntp
Every clock runs slightly wrong. NTP compares it with better ones and corrects it. || Your kitchen clock gains a minute a month. So now and then you compare it with the radio.
It subtracts the travel time of the question and the answer. || You ring someone for the time and know that the connection takes a second. So you add it.
Ask several sources. With only one you do not notice if it is wrong. || One witness can be mistaken. With four, you notice who does not fit.
== time-services/wrong-time
If the clock is wrong, logins and certificates fail, though everything else is right. || Your ticket is genuine, but the inspector’s calendar says yesterday.
Some devices need the right time to get the time. Give them a simple first way. || The key to the box is in the box. So keep a second one outside.
Write the time zone into logs. In autumn one hour exists twice. || “Let’s meet at two” – on the night the clocks change, one of you stands there alone.
For mobile radio and stock exchanges even milliseconds are too rough. They have their own method. || For cooking eggs, a kitchen timer will do. At the Olympic Games it will not.
== directory-services/ldap-kerberos
A directory is a tree of people, groups and devices that programs can ask. || The company’s phone book, sorted by departments, but one that also knows who may do what.
You prove yourself once and then get tickets for each service. Your password does not travel around. || At the fair you show your identity card once and get a wristband. After that the wristband is enough.
It works only with the right time, the right DNS and the right names. || The wristband is valid today, at this entrance, for this name. If one is wrong, you stay outside.
== directory-services/radius-tacacs
Three questions: who are you, what may you do, and what did you do? || Hotel: identity card at check-in, room key for your floor, bill at the end.
Give rights to groups and not to individual people. || The bus driver’s cap fits whoever drives today. You do not have to sew a new one for each person.
If the login server is down, you need a local emergency account in a safe place. || The spare key hangs in the little glass box: break only in an emergency.
== remote-access/ssh-in-depth
On the first visit you check the server’s fingerprint. If it changes later, be careful. || You know your friend’s voice. If a stranger answers their phone, you ask before you tell secrets.
A key pair is safer than a password. The private half never leaves your device. || You give everyone your open padlock, but only you have the key to it.
All go through one well-guarded computer to the inner servers. || The castle has a single bridge, and there is a guard on it.
A tunnel carries another program’s traffic safely through SSH. || A pneumatic tube through the wall: what you put in here comes out in the other room.
== remote-access/desktops-and-zero-trust
A remote desktop that is open to the Internet is attacked within minutes. Never do it. || A shop window with the key in the lock does not stay undiscovered for long.
Put something in front of it: a VPN, a gateway, or a service that checks every access. || You do not let visitors straight into the office. There is a reception, a gate or an escort.
Always ask for a second proof, use personal accounts, and keep a record. || Card and PIN: whoever finds the card in the street gets no money.
== load-balancing/layers-and-algorithms
One kind sees only addresses, the other also reads the request and can decide by content. || One usher looks only at the ticket colour, the other asks which film you want to see.
In turn, by strength, or to the one with the least work: these are the ways to distribute. || At the checkout you go to the next till, to the fastest cashier or to the shortest queue.
Behind it the server sees only the load balancer. The real sender must be passed on separately. || If your assistant collects all phone calls, he has to write down who rang.
== load-balancing/persistence-health-global
A user must stay with the same server if that one alone remembers the shopping basket. Better: a shared memory. || If only one waiter knows your order, you must not change tables. With a written slip it does not matter.
Ask regularly whether the server really works and not only whether it is on. || “Are you awake?” – “Yes.” – “What is seven times eight?” Only the second question shows it.
Before maintenance let the old guests finish and admit no new ones. || Half an hour before closing time the restaurant accepts no new guests, but nobody has to leave their plate.
Users all over the world are sent to a nearby site, by name or by routing. || The hotline sends you to an office in your own country.
== proxy-cdn/proxies
A forward proxy stands on the user’s side, a reverse proxy on the server’s side. || Your lawyer speaks for you, the other side’s lawyer for them. Both are lawyers.
The browser knows the proxy, or it does not notice it. The honest way is easier to handle. || You hand the letter to the secretary yourself, or someone secretly takes it out of the box.
To look into encrypted pages, the proxy must open them. This needs trust, rules and exceptions. || Airport staff may open your suitcase, but not your medical letters.
== proxy-cdn/caching-and-cdn
The server writes on each answer whether and how long it may be kept. || On the yoghurt it says how long it keeps. The fridge does not decide that.
If a personal page is stored for all, a stranger sees your data. || The doctor hangs your findings on the notice board, because “everyone asks for them anyway”.
A CDN keeps copies near the users. So distance hardly matters. || The newspaper is printed in many cities instead of being flown out from the capital every morning.
== voice-video/sip-rtp-codecs
Two talks: one arranges the call, the other carries the voice, directly between the phones. || A matchmaker arranges the meeting. Then the two talk to each other alone.
The voice needs 64 kbit/s, but with all the wrapping it becomes 80 to 100. || The chocolate weighs 100 g, but with tin foil, box and bag you carry 140.
== voice-video/quality
Three things disturb a call: delay, uneven delay and gaps. || Bad conversation: they answer late, they stammer, or they swallow words.
Many small delays add up: preparing, sending, waiting, buffering. || The pizza is baked in five minutes. It still arrives after forty.
Who has the problem, and when? All at midday means the line; one person on Wi-Fi means the radio. || If all guests complain, it is the kitchen. If only one does, look at their plate.
Voice may go first, but only within limits. || The ambulance may drive ahead. If everyone puts a blue light on the roof, nobody gets through.
== service-operations/dependencies-slo
Services hang on each other. Draw it, then you see what everything depends on. || Without electricity no pump, without the pump no water, without water no coffee.
“Stable” cannot be measured. “99.9 % within half a second” can. || “I’ll be there soon” and “I’ll be there at 18:10” are two different promises.
A small amount of failure is allowed. As long as some of it is left, you may dare something new. || Pocket money: as long as there is some left, you may buy ice cream. After that you wait for the next month.
== service-operations/migration-retirement
Before moving find out who uses the service, from logs and over a whole month. || Before closing the road, you count who drives on it, and not only on a Sunday.
Before switching off for good, disconnect it for two weeks and wait to see who complains. || Put the old toy in the cellar first. If nobody asks for it by Christmas, it can go.
Tell people what is happening, when, and whom they can ask. || “Water off tomorrow from 9 to 11” on the door saves thirty phone calls.

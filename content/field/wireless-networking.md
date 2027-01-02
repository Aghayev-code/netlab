%% wifi-air | Wireshark: read the air | 30 | wireshark | wifi
A capture in *monitor mode* shows the Wi-Fi management frames: three networks, and an attack. Here it is ready for you, since many network cards cannot record this.
@steps
1. Open the file. Packets 1 to 3 are beacons. The access points introduce themselves about ten times a second.
2. In packet 1 open *IEEE 802.11 Wireless Management › Tagged parameters*: *SSID*, *DS Parameter set* (channel) and *RSN Information*.
3. In the RSN information find *Auth Key Management*. It tells you whether WPA2 or WPA3 is used.
4. Do the same with packets 2 and 3. One has no RSN information, the other no name.
5. Filter for `wlan.fc.type_subtype == 0x0c`. Count the frames and read the *Reason code*.
6. To whom do they go, and in which interval?
@plain Access points constantly call out their name, channel and rules. Anyone may listen, and in older networks anyone may also imitate their voice. || Market criers: each calls the name of their stall. If someone imitates the voice and calls “we are closed!”, the customers leave.
@quiz
? Which network is open, that is, without encryption?
+ Guest
- Office :: It has RSN information with SAE.
- The one without a name :: It uses WPA2.
- None of them :: Look at the privacy bit.
= It has no RSN information, and the privacy bit is off.
?input On which channel is the network without a name?
+ 11
= Hiding the name does not hide the network.
?input How many deauthentication frames does the client receive?
+ 12
= In less than a tenth of a second. An access point needs one.
? What helps against forged deauthentication frames?
- A hidden network name :: The attacker sees the address anyway.
- A longer password :: No password is needed for this attack.
+ Protected management frames
- A filter for MAC addresses :: The forged frame carries the right one.
= Mandatory in WPA3. Then the client recognises that the frame did not come from its access point.

%% survey-your-wifi | Command line: survey your own Wi-Fi | 30 | terminal
Walk through your home or office and measure instead of guessing.
@steps
1. Windows: `netsh wlan show interfaces`. macOS: hold Option and click the Wi-Fi symbol. Linux: `iw dev wlan0 link` or `nmcli dev wifi`.
2. Note band, channel, radio type, receive rate and signal. Windows shows the signal in percent, the others in dBm.
3. Measure in five places: next to the access point, desk, kitchen, the farthest corner, behind a thick wall.
4. Which channels do your neighbours use? `netsh wlan show networks mode=bssid` or `nmcli dev wifi list`.
5. Draw a floor plan with the values.
6. Decide: move the access point, change the channel or add a second one?
@plain A good Wi-Fi is measured on foot, not by the bars in the corner of the screen. || You test the heating by going into every room, not only by touching the boiler.
@proof Your table from step 3: one line for each place, with the signal in dBm or percent.
* Five places with a value ~~ ((-\d\d ?dBm|\d ?%)[\s\S]*?){5}
* A difference between near and far ~~ (-[34]\d ?dBm|[89]\d ?%|100 ?%)[\s\S]*(-[6-9]\d ?dBm|\b[1-7]\d ?%)
@quiz
?order Sort the signals from strong to weak.
+ -42 dBm
+ -60 dBm
+ -70 dBm
+ -85 dBm
= The closer to zero, the stronger.
? Signal -45 dBm, but pages load slowly. Six neighbours use the same 2.4 GHz channel. What helps?
- More transmission power :: The signal is good. The air is crowded.
+ Moving to 5 or 6 GHz
- A longer password :: This changes nothing about the time on the air.
- A new Ethernet cable :: The cable is not what is full.
= Everyone on one channel has to take turns.
? Why should you use only channels 1, 6 and 11 at 2.4 GHz?
- The others are forbidden :: They are permitted, only unwise.
- They are the fastest :: All are equally fast.
- Only these support WPA3 :: It works on all of them.
+ They do not overlap
= With a width of 20 MHz. A partly overlapping channel disturbs more than a shared one.

%% iperf-wifi | iperf3: rate on the label and rate in reality | 30 | iperf3, terminal
You need a second computer connected by cable to the same router. You have none? Use a public server from the list at `iperf.fr/iperf-servers.php` in steps 2 to 5, with its port: `iperf3 -c <server> -p <port>`. Then your Internet line limits the result as well, so compare the places with each other and not with the link rate.
@steps
1. On the computer with the cable: `iperf3 -s`.
2. On the laptop next to the access point: note the link rate (*Receive rate*), then `iperf3 -c <address> -t 20`.
3. Go to the farthest room and measure again.
4. Measure both directions; the second one with `-R`.
5. Test telephone quality: `iperf3 -c <address> -u -b 5M`. Read *Jitter* and *Lost/Total*.
6. Start a large download on a second Wi-Fi device and repeat step 2.
7. Calculate measured rate divided by link rate for each place.

Example: link rate 866 Mbit/s, measured 520 Mbit/s next to the access point, 48 Mbit/s two rooms away.
@plain The link rate is how fast a single sentence is spoken. What gets through also depends on pauses, repetitions and how many want to speak. || The motorway allows 130, but in dense traffic you are glad of 70.
@proof The last lines of the measurements from steps 2 to 5.
* Two results at the receiver ~~ bits/sec.* receiver$[\s\S]*bits/sec.* receiver$
* A measurement in the other direction ~~ ^Reverse mode, remote host \S+ is sending
* Jitter and loss of the UDP test ~~ bits/sec [\d.]+ ms \d+/\d+ \(
@quiz
? 520 of 866 Mbit/s next to the access point. Is this normal?
+ Yes, that is a good value
- No, 860 must be reached :: No Wi-Fi achieves this.
- No, the access point is broken :: Half to two thirds is normal.
- Yes, as iperf3 halves the value :: It shows what has arrived.
= Wi-Fi needs time for waiting, confirmations and management.
? With a second device downloading, your rate falls by half. Why?
- The access point gives each one a cable :: The air has no cables.
- The laptop saves energy :: It is working at full speed.
+ Both share the airtime
- iperf3 notices other devices :: It only measures.
= The air is a shared medium, like a hub.
? Calls stutter, though the test shows 48 Mbit/s. Which value explains it?
- The link rate :: It is high enough for hundreds of calls.
+ Jitter or lost packets
- The channel number :: It says nothing about the quality.
- The length of the password :: It plays no part in a call.
= Both are shown by the UDP test. A call needs little bandwidth, but regular packets.

%% join-two-devices | Wireshark: two devices, one passphrase | 30 | wireshark | join
Two laptops join the network STUDIO. One of them works, the other reports “cannot connect”. The frames were generated by a script, with real encryption and the passphrase Green-Lamp-58.
@steps
1. Open the file and filter for `wlan.fc.type == 0`. Name the steps of the first laptop: question, answer, authentication, association.
2. Filter for `eapol`. Write the message numbers of both laptops next to each other (addresses ending in a1 and b2).
3. Look at the last management frame of the second laptop. Who sends it, and with which reason?
4. Filter for `wlan.fc.protected == 1` and open one. What can still be read, and what cannot?
5. *Edit › Preferences › Protocols › IEEE 802.11 › Decryption keys*: new key of the type *wpa-pwd*, value `Green-Lamp-58:STUDIO`.
6. Filter for `dns or icmp`. The same frames now show their content.
7. Delete the key again. Then explain why message 1 and 2 of a laptop must be in the capture for this.
@plain You see who knocks, who is let in, and who is sent away. Only with the password do you also hear the conversation inside. || From the stairwell you can see every visitor at the door. What is said in the living room you only hear with a key.
@quiz
?input How many times does the second laptop receive message 1?
+ 3
= The access point repeats it, because it cannot use message 2.
?input Which reason code ends its attempt?
+ 15
= 15 means `4-way handshake timeout`. So behind it there is usually a wrong passphrase.
?input After decrypting: which address does intra.studio.test have?
+ 10.52.0.5
= Only someone with the passphrase and the first messages can read this.
? The second laptop stays at message 2. What does this prove?
- The signal is too weak at this place :: All frames were confirmed at once.
+ Both use different passphrases
- The DHCP server has no address left :: It would only be asked after this.
- The access point is overloaded :: It answers within milliseconds.
= The checksum in message 2 does not match the access point’s own calculation.

%% walk-and-gap | Wireshark: the gap in the call | 35 | wireshark | walk
A phone walks from AP1 (address ending in 17:11) to AP2 (17:12) during a call. The user says: “It drops out for a moment every time.” The frames come from a script with realistic times.
@steps
1. Open a data frame and right-click: *802.11 radio information › Signal strength* and *Data rate*, *Apply as Column* each.
2. Filter for `wlan.fc.type == 2`. How do signal and rate change while the phone is at AP1?
3. Mark the repetitions: `wlan.fc.retry == 1`. From which signal do they become frequent?
4. Filter for `wlan.fc.type_subtype == 4`. On how many channels does the phone search, and how long does it take?
5. Look for the change itself: `wlan.fc.type_subtype == 11 or wlan.fc.type_subtype == 2 or eapol`.
6. Right-click the last data frame via AP1 and choose *Set/Unset Time Reference*. Read the time of the first encrypted data frame via AP2.
7. Divide the gap into searching and logging in. Which one do you shorten first, and with which of the three helpers?
@plain The phone holds on until almost nothing gets through. Only then does it start looking for something better. And while it looks, nobody hears it. || You only look for a new flat when water is already dripping through the ceiling, and until then you live in a hotel.
@quiz
?input On how many channels does the phone ask?
+ 12
= Roughly 60 ms each. With a neighbour list (802.11k), two or three would be enough.
?input How strong is the last data frame via AP1 (in dBm)?
+ -78
= Calls need −67. The phone should have left long ago.
?input How many frames had to be repeated on the way?
+ 7
= All of them at −72 dBm or weaker.
? The gap lasts about 0.78 seconds. What takes up most of it?
- The four messages of the login :: They take about 11 ms.
- A new address from the DHCP server :: The address remains the same.
+ The search on the channels
- The distance to the new access point :: Radio waves do not need even one microsecond.
= Over 90 %. That is why you begin with the neighbour list and the cell size.

%% two-rejected-laptops | Wireshark: who has said no? | 35 | wireshark | eap
Recorded with a real FreeRADIUS server between the access point (192.168.1.4) and the server (192.168.1.20). Three devices log in to the company network; only one is admitted.
@steps
1. Filter for `radius.code == 2 or radius.code == 3`. Who is admitted, and who is rejected?
2. Filter for `radius.User_Name`. Which three names log in?
3. In the first request, look for *Called-Station-Id* and *Calling-Station-Id*. What does the server know about place and device?
4. Filter for `tls.handshake.certificate`. In which direction does each certificate go?
5. Filter for `tls.alert_message`. Who is the sender, and what are they complaining about?
6. The third laptop is rejected without an alert. Open its certificate and compare *validity* with the date of the capture (1 January 2027).
7. Write one sentence per case for the help desk: what is wrong, and on which side is the repair?
@plain Both end with “rejected”. But once the laptop did not trust the server, and once the server did not trust the laptop. || A deal falls through: once you do not trust the seller, once the seller does not accept your expired card.
@quiz
?input Which number does the alert carry?
+ 48
= *Unknown CA*: the laptop does not know who has signed the server certificate.
?input Which name is in the server’s certificate?
+ radius.firm.test
= Exactly this name belongs in the Wi-Fi profile of the laptops.
?input In which packet does the expired certificate travel?
+ 29
= Valid until 1 December 2026. One packet later the rejection follows.
? For “anna”, the CA is missing on the laptop. Which repair is right?
- Switching off the certificate check :: Then any stranger may collect the password.
- Resetting the password of anna :: It was not even asked for.
+ Distributing the CA with the profile
- Restarting the RADIUS server :: It admits others at the same time.
= The check did exactly what it is there for.

%% docker-wifi-login | Docker: a RADIUS server and five laptops | 45 | docker, terminal
A real FreeRADIUS server and a program that behaves like a laptop on the company Wi-Fi. No radio is needed for this: the login is the same.
@steps
1. `docker run -it --rm --name wifi ubuntu:24.04 bash`, and inside `apt-get update && apt-get install -y freeradius eapoltest openssl`.
2. A user: `sed -i '1i anna Cleartext-Password := "Blue-Kettle-9"' /etc/freeradius/3.0/mods-config/files/authorize`. Then start: `freeradius -X > /tmp/radius.log 2>&1 &`.
3. `tail -1 /tmp/radius.log` must say *Ready to process requests*.
4. The first laptop knows the server certificate: `cd /tmp; printf 'network={\n ssid="CORP"\n key_mgmt=WPA-EAP\n eap=PEAP\n identity="anna"\n password="Blue-Kettle-9"\n phase2="auth=MSCHAPV2"\n ca_cert="/etc/ssl/certs/ssl-cert-snakeoil.pem"\n}\n' > good.conf`.
5. `eapol_test -c good.conf -s testing123 -t 5 | tail -1`. You see *SUCCESS*.
6. Laptop two has a typing error: `sed 's/Kettle-9/Kettle-8/' good.conf > typo.conf`. Test it in the same way, then `grep incorrect /tmp/radius.log | head -1`.
7. Laptop three trusts another CA: `openssl req -x509 -newkey rsa:2048 -nodes -keyout /dev/null -out other.pem -days 30 -subj "/CN=Somebody else"`, `sed 's#ca_cert=.*#ca_cert="other.pem"#' good.conf > strange.conf`. Test it and look for *CERT-ERROR* instead of the last line.
8. Laptop four expects another name: `sed 's/^}/domain_match="radius.firm.test"\n}/' good.conf > name.conf`. Laptop five checks nothing: `sed '/ca_cert/d' good.conf > blind.conf`. Test both.
9. `grep -i alert /tmp/radius.log`: what does the server learn about laptops three and four? Then `exit`.
@plain The dangerous laptop is the one that reports “success” without having asked anything. || A child who opens the door to everyone who rings is friendly, and everything works, until the wrong person rings.
@proof The output of steps 5 to 8.
* The first laptop is let in ~~ ^SUCCESS$
* The typing error ~~ MS-CHAP2-Response is incorrect
* The unknown CA ~~ CERT-ERROR .*(self-signed|self signed|unable to get)
* The wrong name ~~ CERT-ERROR .*Domain mismatch
@quiz
? Laptop five (“blind”) reports SUCCESS. Why is it nevertheless the worst one?
- It sends the password unencrypted :: It is in the tunnel, like the others.
+ It logs in to any server at all
- It uses an outdated encryption :: It is the same as in the good one.
- It overloads the RADIUS server :: One login is like another.
= Including one that a stranger has set up in the car park.
?match Assign the message to the laptop.
+ MS-CHAP2-Response is incorrect -> Typing error in the password
+ self-signed certificate -> Trusts another CA
+ Domain mismatch -> Expects another server name
= The first stands in the server log, the other two on the laptop.
? Which entry should every company profile have, besides the CA?
- The IP address of the access point :: The laptop does not need it.
- The shared secret testing123 :: It belongs between access point and server.
- The password of the administrator :: It never belongs in a profile.
+ The name of the RADIUS server
= With a public CA, everyone can get a certificate. Only the name makes the difference.

%% python-two-roofs | Python: will the link between two roofs hold? | 30 | python
You plan a bridge over 1.2 km. In the middle stands a tree 6 m high, the antennas are at 9 m. Calculate before you climb.
@steps
1. Create *link.py* and write the inputs: `from math import log10, sqrt`, `km, ghz, tx, gain, cable = 1.2, 5.5, 14, 16, 1`.
2. Radiated power: `eirp = tx + gain - cable`. Compare with the permitted 30 dBm.
3. Path loss: `loss = 20*log10(km) + 20*log10(ghz*1000) + 32.44`. Arriving: `signal = eirp - loss + gain - cable`.
4. Reserve for three rates: `for name, need in {"lowest": -88, "150 Mbit/s": -74, "300 Mbit/s": -65}.items(): print(name, round(signal - need, 1))`.
5. Fresnel radius at the tree, in metres: `d1, d2 = km/2, km/2`, `r = 17.32 * sqrt(d1*d2 / (ghz*km))`, `print(round(r, 1), round(0.6*r, 1))`.
6. Compare the second number with the free space of 3 m above the tree.
7. Now with `km = 2.4`. What changes, and what do you recommend?

Example at 1.2 km: radiated 29 dBm, arriving −64.8 dBm, radius 4.0 m.
@plain Ten lines of calculation replace a day on the roof. They do not replace measuring at the end. || Before you buy the sofa, you measure the stairwell. Nevertheless you only know for sure when it stands in the living room.
@proof The output of your program for 1.2 km and for 2.4 km.
* The reserves at 1.2 km ~~ ^300 Mbit/s 0\.2$
* The reserves at 2.4 km ~~ ^300 Mbit/s -5\.9$
* The Fresnel radius at 2.4 km ~~ ^5\.7 3\.4$
@quiz
?input At 1.2 km: how many metres must be free at the tree (60 %)?
+ 2.4
= 3 m are free. It is sufficient until the tree has grown by half a metre.
? At 1.2 km, 9.2 dB of reserve remain for 150 Mbit/s. How do you judge this?
- More than enough for any weather :: Ice and a slightly turned antenna quickly cost 10 dB.
+ Tight: 15 to 20 dB are better
- It will not work on any day :: On a clear day it will.
- The reserve has no meaning here :: It is the reason for calculating.
= Larger dishes help on both ends, but then turn the transmitter down.
? Twice the distance: what happens to the signal?
- It becomes 3 dB weaker :: That would be half the power.
- It becomes half as many dBm :: dBm cannot be halved like this.
- It remains the same with dishes :: The path loss does not depend on them.
+ It becomes 6 dB weaker
= And the free space must also grow: 3.4 m instead of 2.4 m.

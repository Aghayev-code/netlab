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
- Office
- The one without a name
- None
= It has no RSN information, and the privacy bit is off.
?input On which channel is the network without a name?
+ 11
= Hiding the name does not hide the network.
?input How many deauthentication frames does the client receive?
+ 12
= In less than a tenth of a second. An access point needs one.
? What helps against forged deauthentication frames?
+ Protected Management Frames, mandatory in WPA3
- A hidden SSID
- A longer password
- A filter for MAC addresses
= Then the client recognises that the frame did not come from its access point.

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
@quiz
?order Sort the signals from strong to weak.
+ -42 dBm
+ -60 dBm
+ -70 dBm
+ -85 dBm
= The closer to zero, the stronger.
? Signal -45 dBm, but pages load slowly. Six neighbours use the same 2.4 GHz channel. What helps?
+ Moving to 5 or 6 GHz
- More transmission power :: The signal is good. The air is crowded.
- A longer password
- A new Ethernet cable
= Everyone on one channel has to take turns.
? Why should you use only channels 1, 6 and 11 at 2.4 GHz?
+ With a width of 20 MHz they do not overlap
- The others are forbidden
- They are the fastest
- Only these support WPA3
= A partly overlapping channel disturbs more than a shared one.

%% iperf-wifi | iperf3: rate on the label and rate in reality | 30 | iperf3, terminal
You need a second computer connected by cable to the same router.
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
@quiz
? 520 of 866 Mbit/s next to the access point. Is this normal?
+ Yes, about half to two thirds is a good value
- No, 860 must be reached
- No, the access point is broken
- Yes, because iperf3 measures only one direction at a time and halves it
= Wi-Fi needs time for waiting, confirmations and management.
? With a second device downloading, your rate falls by half. Why?
+ Both share the airtime of the same channel
- The access point gives each device its own cable
- The laptop saves energy
- iperf3 recognises other devices
= The air is a shared medium, like a hub.
? Calls stutter, though the test shows 48 Mbit/s. Which value explains it?
+ High jitter or lost packets in the UDP test
- The link rate
- The channel number
- The length of the password
= A call needs little bandwidth, but regular packets.

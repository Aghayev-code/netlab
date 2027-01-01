== rf-fundamentals/waves-and-decibels 2 | powershell | Calculate with decibels
> [math]::Round(10 * [math]::Log10(100), 1)
> [math]::Pow(10, -70 / 10)
= 20
= 1E-07
! 100 mW are 20 dBm. A signal of −70 dBm has 0.0000001 mW, and Wi-Fi still works well with it.

== rf-fundamentals/snr-link-budget 2 | powershell | Signal minus noise
> $signal = -69.5; $noise = -94; "SNR $($signal - $noise) dB"
> netsh wlan show interfaces | Select-String 'Signal|Rssi|Channel|Radio'
! Windows often shows the signal in percent. Rule of thumb: dBm = percent ÷ 2 − 100, so 60 percent is about −70 dBm.

== propagation/obstacles 1 | powershell | Measure your own walls
> while ($true) { "$(Get-Date -Format HH:mm:ss)  $((netsh wlan show interfaces | Select-String 'Signal') -replace '\s+', ' ')"; Start-Sleep 2 }
! Walk slowly through the flat with the laptop. Two walls away, note the difference. Then compare with the table above. Stop with Ctrl+C.

== antennas/patterns-polarisation 2 | powershell | How much may the transmitter still give?
> $limit = 30; 3, 14, 24 | ForEach-Object { "$_ dBi: transmitter at most $($limit - $_) dBm" }
= 3 dBi: transmitter at most 27 dBm
= 14 dBi: transmitter at most 16 dBm
= 24 dBi: transmitter at most 6 dBm
! The limit applies to what leaves the antenna. Whoever mounts a larger antenna must turn the transmitter down. At the receiving end, though, the gain is a gift.

== propagation/antennas-fresnel 1 | powershell | How thick is the cigar?
> foreach ($km in 0.14, 1, 5) { $r = 8.657 * [math]::Sqrt($km / 5.5); "$km km: radius $([math]::Round($r, 1)) m, free at least $([math]::Round($r * 0.6, 1)) m" }
= 0.14 km: radius 1.4 m, free at least 0.8 m
= 1 km: radius 3.7 m, free at least 2.2 m
= 5 km: radius 8.3 m, free at least 5 m
! In the middle of the path, at 5.5 GHz. Replace 5.5 by 60: why do short bridges between houses like this band so much?

== propagation/antennas-fresnel 3 | powershell | Two kilometres, calculated in two lines
> $km = 2; $loss = 20 * [math]::Log10($km) + 20 * [math]::Log10(5500) + 32.44
> $rx = 10 + 23 + 23 - 2 - $loss; "path $([math]::Round($loss)) dB, arrives $([math]::Round($rx)) dBm, reserve $([math]::Round($rx + 75)) dB"
= path 113 dB, arrives -59 dBm, reserve 16 dB
! Transmitter 10 dBm, two dishes of 23 dBi, 2 dB for cables. The receiver needs −75 dBm here. What remains of the reserve at 4 km?

== wifi-standards/generations 2 | powershell | Which generation do you use?
> netsh wlan show interfaces | Select-String 'Radio type|Receive rate|Transmit rate|Band'
> netsh wlan show drivers | Select-String 'Radio types|802.11'
! ax is Wi-Fi 6, ac Wi-Fi 5, n Wi-Fi 4. If the driver can do more than the connection uses, the access point sets the limit.

== wifi-standards/ax-be-clients 2 | powershell | How often does a width fit into 6 GHz?
> foreach ($w in 20, 40, 80, 160, 320) { "$w MHz: $([math]::Floor(480 / $w)) channels" }
= 20 MHz: 24 channels
= 40 MHz: 12 channels
= 80 MHz: 6 channels
= 160 MHz: 3 channels
= 320 MHz: 1 channels
! In Europe, 480 MHz are available. The figure from the advert needs the last line: one channel for the entire building.

== wifi-standards/ax-be-clients 3 | powershell | What can your laptop do?
> netsh wlan show drivers | Select-String 'Radio types|Band|Authentication|WPA3'
> Get-NetAdapter -Physical | Format-Table Name, InterfaceDescription, LinkSpeed
! Is *6 GHz* missing? Then you will not see such a network, no matter how expensive the access point is. Ask for this list before you buy.

== channels/bands-and-width 1 | powershell | Occupied channels
> netsh wlan show networks mode=bssid | Select-String 'Channel' | Group-Object { ($_ -split ':')[1].Trim() } | Sort-Object Count -Descending | Format-Table Count, Name
! At 2.4 GHz, everything outside 1, 6 and 11 disturbs two neighbours at once. Choose the one with the fewest strong networks.

== channels/bands-and-width 1 | wireshark:wifi | The channel is in the beacon
> wlan.ds.current_channel == 1 or wlan.ds.current_channel == 6 or wlan.ds.current_channel == 11
= 13
! Three networks, neatly on the three channels that do not overlap. Open *Tagged parameters › DS Parameter set*.

== wifi-frames/frame-types 1 | wireshark:join | Count the smallest frames
> wlan.fc.type == 1
= 26
! 26 of 54 frames are only “received”. That is the price of the air. Compare it with `wlan.fc.type == 2`: 16 carry data.

== wifi-frames/frame-types 2 | wireshark:join | From the client towards the cable
> wlan.fc.tods == 1 and wlan.fc.type == 2
= 8
! Open one of them: *Receiver address* is the access point, *Destination address* somebody else. The access point only passes it on.

== wifi-frames/frame-types 3 | wireshark:walk | What nobody confirmed
> wlan.fc.retry == 1
= 7
! The phone moves away, the confirmations fail to arrive, and it repeats. Look at the signal in *802.11 radio information* next to it.

== wifi-frames/beacons-probes 2 | wireshark:walk | “Is anybody there?”
> wlan.fc.type_subtype == 4
= 12
! Twelve questions on twelve channels. Each costs time, and during this time no voice packet gets through.

== wifi-operation/joining 2 | powershell | Where does joining fail?
> Get-WinEvent -LogName 'Microsoft-Windows-WLAN-AutoConfig/Operational' -MaxEvents 30 | Format-Table TimeCreated, Id, Message -Wrap
> netsh wlan show wlanreport
! The log names every step with a time and a reason. The second command, run as administrator, writes a report with a diagram of the last three days.

== wifi-operation/joining 3 | wireshark:wifi | Hidden, and yet visible
> wlan.fc.type_subtype == 8 and wlan.bssid == 02:00:5e:00:06:03
= 4
! The name is missing, but address, channel and security are there. The network is not hidden, it has only taken off its sign.

== wifi-operation/roaming 1 | powershell | Catch your PC roaming
> $old = ''; while ($true) { $b = (netsh wlan show interfaces | Select-String 'BSSID').ToString().Trim(); if ($b -ne $old) { "$(Get-Date -Format HH:mm:ss) $b"; $old = $b }; Start-Sleep 1 }
! Walk from one access point to the next. Each new line is a change. Does it come early enough, or does the laptop hold on to the old one?

== wifi-operation/roaming 2 | wireshark:walk | The moment of changing
> wlan.fc.type_subtype == 2 or wlan.fc.type_subtype == 11
= 3
! Two authentication frames, one reassociation request. Open the last one: *Current AP* is the address of the access point that the phone is leaving.

== medium-access/csma-ca 2 | powershell | Why 300 is never 300
> foreach ($r in 6, 54, 300, 1200) { $t = 12000 / $r + 100; "$r Mbit/s: $([math]::Round(12000 / $t, 1)) Mbit/s remain" }
= 6 Mbit/s: 5.7 Mbit/s remain
= 54 Mbit/s: 37.2 Mbit/s remain
= 300 Mbit/s: 85.7 Mbit/s remain
= 1200 Mbit/s: 109.1 Mbit/s remain
! With 100 microseconds of fixed costs per packet, 300 becomes 86. That is why Wi-Fi sends many packets together in one go.

== medium-access/fairness 1 | powershell | One slow client
> $fast = 12000 / 300 + 100; $slow = 12000 / 6 + 100
> "three fast: $([math]::Round(12000 / (3 * $fast), 1)) each; with one slow: $([math]::Round(12000 / (3 * $fast + $slow), 1)) each"
= three fast: 28.6 each; with one slow: 4.8 each
! One device with 6 Mbit/s reduces everyone from 28.6 to 4.8 Mbit/s. Equal turns are not equal time.

== wifi-security/wpa-handshakes 1 | wireshark:join | Who knows the passphrase?
> wlan_rsna_eapol.keydes.msgnr == 3
= 1
! Two devices try, only one reaches message 3. The other one stays at messages 1 and 2, three times, and is then thrown out.

== wifi-security/wpa-handshakes 1 | powershell | Which protection are you using?
> netsh wlan show interfaces | Select-String 'Authentication|Cipher'
> netsh wlan show networks | Select-String 'SSID|Authentication'
! WPA3 or WPA2 with CCMP or GCMP is fine. *Open* or *WEP* is not. Do your neighbours, or your own guest network, still use it?

== wifi-security/sae-owe-pmf 3 | wireshark:wifi | An attack without any password
> wlan.fc.type_subtype == 12
= 12
! Twelve deauthentication frames throw a client out. They were not encrypted, so anyone can send them. With WPA3, protected management frames prevent this.

== wifi-security/sae-owe-pmf 4 | wireshark:wifi | Which network is open?
> wlan.fc.type_subtype == 8 and wlan.fixed.capabilities.privacy == 0
= 4
! The network *Guest*. The privacy bit is missing in its beacon, and there is no RSN information either.

== wifi-security/sae-owe-pmf 1 | wireshark:join | Is this network still WPA2?
> wlan.rsn.akms.type == 2
= 8
! Type 2 is WPA2 with a passphrase, type 8 would be SAE. One line in the beacon tells you whether somebody can guess offline.

== wifi-security/enterprise-and-rogues 2 | powershell | Does your PC check the certificate?
> netsh wlan show profiles
> netsh wlan export profile folder=. ; Select-String -Path .\*.xml -Pattern 'ServerValidation|ServerNames|TrustedRootCA'
! For a company network these lines should be present and filled in. Delete the exported files afterwards.

== wifi-security/enterprise-and-rogues 3 | wireshark:eap | Who has said no?
> tls.alert_message.desc == 48
= 1
! *Unknown CA*, and the sender is the laptop, packed by the access point into a RADIUS request. So the server was not the one who refused.

== wifi-troubleshooting/isolate 2 | powershell | Air or something behind it?
> $gw = @(Get-NetRoute 0.0.0.0/0 | Sort-Object RouteMetric)[0].NextHop
> ping -n 30 $gw
> ping -n 30 9.9.9.9
! If the first is even (1 to 5 ms), the air is fine, and the fault lies further on. If it already jumps, stay with the Wi-Fi.

== wifi-design/coverage-capacity 3 | powershell | How many access points?
> $seats = 200; $devices = $seats * 1.5 * 0.4; $demand = $devices * 2
> "$devices active devices, $demand Mbit/s, $([math]::Ceiling($demand / 80)) access points with 80 Mbit/s each"
= 120 active devices, 240 Mbit/s, 3 access points with 80 Mbit/s each
! Change the numbers for your own room. The estimate of 80 Mbit/s usable per radio is the most uncertain value. Calculate carefully.

== wifi-architecture/management-models 3 | powershell | Does the name for the controller exist?
> Resolve-DnsName CISCO-CAPWAP-CONTROLLER -Type A -ErrorAction SilentlyContinue
> Get-DnsClientGlobalSetting | Format-List SuffixSearchList
! Cisco access points ask for this name in their own domain. No answer means that they need another way, such as DHCP option 43.

== wifi-architecture/mesh-and-bridges 1 | powershell | Half per hop
> $rate = 400; 0..3 | ForEach-Object { "$_ hops: $($rate / [math]::Pow(2, $_)) Mbit/s" }
= 0 hops: 400 Mbit/s
= 1 hops: 200 Mbit/s
= 2 hops: 100 Mbit/s
= 3 hops: 50 Mbit/s
! This applies if all hops share one radio channel. With a separate radio for the connection between the access points, the loss is much smaller.

== other-wireless/short-range 2 | powershell | Find a quiet place for the sensors
> 15, 18, 25 | ForEach-Object { $f = 2405 + 5 * ($_ - 11); $w = 1, 6, 11 | Where-Object { [math]::Abs(2407 + 5 * $_ - $f) -lt 11 }; "Zigbee $_ = $f MHz, under Wi-Fi: $(if ($w) { $w } else { 'none' })" }
= Zigbee 15 = 2425 MHz, under Wi-Fi: none
= Zigbee 18 = 2440 MHz, under Wi-Fi: 6
= Zigbee 25 = 2475 MHz, under Wi-Fi: none
! Insert the channel of your own gateway. If your neighbours do not keep to 1, 6 and 11, replace these numbers as well.

== other-wireless/long-range 1 | powershell | How often may a sensor speak?
> $airtime = @{ SF7 = 72; SF10 = 453; SF12 = 1810 }
> 'SF7', 'SF10', 'SF12' | ForEach-Object { "$_`: $([math]::Floor(36000 / $airtime[$_])) messages per hour" }
= SF7: 500 messages per hour
= SF10: 79 messages per hour
= SF12: 19 messages per hour
! Milliseconds on the air for 20 bytes. One per cent of an hour is 36,000 ms.

== other-wireless/long-range 2 | powershell | Are you behind the operator’s NAT?
> $ip = '100.72.14.9'; $b = ([ipaddress]$ip).GetAddressBytes(); "$ip is CGNAT: $($b[0] -eq 100 -and ($b[1] -band 192) -eq 64)"
= 100.72.14.9 is CGNAT: True
! Read the WAN address in the status page of your mobile router and insert it. True means: nobody outside can reach you directly.

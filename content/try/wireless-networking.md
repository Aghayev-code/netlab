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

== wifi-standards/generations 2 | powershell | Which generation do you use?
> netsh wlan show interfaces | Select-String 'Radio type|Receive rate|Transmit rate|Band'
> netsh wlan show drivers | Select-String 'Radio types|802.11'
! ax is Wi-Fi 6, ac Wi-Fi 5, n Wi-Fi 4. If the driver can do more than the connection uses, the access point sets the limit.

== channels/bands-and-width 1 | powershell | Occupied channels
> netsh wlan show networks mode=bssid | Select-String 'Channel' | Group-Object { ($_ -split ':')[1].Trim() } | Sort-Object Count -Descending | Format-Table Count, Name
! At 2.4 GHz, everything outside 1, 6 and 11 disturbs two neighbours at once. Choose the one with the fewest strong networks.

== channels/bands-and-width 1 | wireshark:wifi | The channel is in the beacon
> wlan.ds.current_channel == 1 or wlan.ds.current_channel == 6 or wlan.ds.current_channel == 11
= 13
! Three networks, neatly on the three channels that do not overlap. Open *Tagged parameters › DS Parameter set*.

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

== wifi-security/wpa-handshakes 1 | powershell | Which protection are you using?
> netsh wlan show interfaces | Select-String 'Authentication|Cipher'
> netsh wlan show networks | Select-String 'SSID|Authentication'
! WPA3 or WPA2 with CCMP or GCMP is fine. *Open* or *WEP* is not. Do your neighbours, or your own guest network, still use it?

== wifi-security/wpa-handshakes 3 | wireshark:wifi | An attack without any password
> wlan.fc.type_subtype == 12
= 12
! Twelve deauthentication frames throw a client out. They were not encrypted, so anyone can send them. With WPA3, protected management frames prevent this.

== wifi-security/wpa-handshakes 4 | wireshark:wifi | Which network is open?
> wlan.fc.type_subtype == 8 and wlan.fixed.capabilities.privacy == 0
= 4
! The network *Guest*. The privacy bit is missing in its beacon, and there is no RSN information either.

== wifi-security/enterprise-and-rogues 2 | powershell | Does your PC check the certificate?
> netsh wlan show profiles
> netsh wlan export profile folder=. ; Select-String -Path .\*.xml -Pattern 'ServerValidation|ServerNames|TrustedRootCA'
! For a company network these lines should be present and filled in. Delete the exported files afterwards.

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

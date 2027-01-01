== ethernet-evolution/shared-to-switched 2 | powershell | No more queue
> Get-NetAdapter -Physical | Format-Table Name, LinkSpeed, FullDuplex
! *FullDuplex: True* is the result of the two inventions: an own cable to a switch, and separate pairs for both directions.

== ethernet-evolution/standard-names 1 | powershell | Which standards can your card do?
> Get-NetAdapterAdvancedProperty -DisplayName '*Speed*Duplex*' | Format-List Name, DisplayValue, ValidDisplayValues
! The list of possible values shows the standards from 10BASE-T upwards. Leave it on *Auto Negotiation*. The property name depends on driver and language.

== frame-anatomy/frame-formats 2 | wireshark:ethernet-mix | Type or length?
> eth.type == 0x0800
= 5
> eth.type == 0x0806
= 4
> eth.type == 0x88cc
= 1
! The value says who gets the content: IPv4, ARP or LLDP. All are above 1536. Smaller values would be a length.

== frame-anatomy/frame-formats 3 | wireshark:ethernet-mix | Padding in short frames
> frame.len == 60
= 4
! An ARP message needs only 42 bytes. Open one: at the end of Ethernet II you find *Padding*, zeros up to the minimum size.

== frame-anatomy/wire-efficiency 3 | powershell | Maximum frame rate
> [math]::Floor(1e9 / ((64 + 20) * 8))
> [math]::Floor(1e9 / ((1518 + 20) * 8))
= 1488095
= 81274
! 1.49 million small or 81 thousand large frames per second fill the same gigabit line. That is why data sheets state packets per second.

== mac-addresses/oui-and-bits 2 | powershell | Read the two special bits
> $b = [Convert]::ToInt32('5A', 16)
> "group: $($b -band 1)  local: $(($b -band 2) / 2)"
= group: 0  local: 1
! 5A is the first byte. Group 0 means one receiver, local 1 means: assigned by software. Try 01, 02, 33 and the first byte of your own card.

== mac-addresses/oui-and-bits 1 | wireshark:ethernet-mix | Real or freely chosen address?
> eth.src.lg == 1
= 11
! Every sender in this artificial file uses a locally administered address, so no manufacturer belongs to it. In a recording of your own, `eth.src.lg == 0` shows the others, with the manufacturer’s name in place of the first half.

== mac-addresses/random-and-virtual 1 | powershell | Real or invented?
> Get-NetAdapter | Format-Table Name, MacAddress, PermanentAddress, Virtual
! If both addresses differ, the system has changed the visible one. Phones do this for each Wi-Fi network.

== ethernet-multicast/group-addresses 2 | wireshark:ethernet-mix | The IP address inside the MAC address
> eth.dst[0:3] == 01:00:5e or eth.dst[0:2] == 33:33
= 2
! 224.0.0.251 became 01:00:5e:00:00:fb, and ff02::2 became 33:33:00:00:00:02. The end of the IP address is copied.

== ethernet-multicast/igmp-snooping 1 | powershell | Which groups has your PC joined?
> netsh interface ipv4 show joins
! 224.0.0.1 is always there, 224.0.0.251 stands for mDNS and 239.255.255.250 for device search. Your card accepts frames for all of them.

== ethernet-multicast/igmp-snooping 3 | wireshark | How noisy is your network?
Record for one minute without doing anything.
> eth.dst.ig == 1
! Read the percentage in the status bar at the bottom. While you do nothing, it may well be above 50 percent. What counts is the number per second.

== ethernet-multicast/querier 1 | wireshark:igmp-joins | Version 2 or version 3?
> ip.dst == 224.0.0.22
= 1
> igmp
= 11
! Packet 5 is the only report of version 3: it names a group *and* the source it wants. All others belong to version 2.

== ethernet-multicast/querier 2 | wireshark:igmp-joins | Who wins the election?
> ip.dst == 224.0.0.1
= 3
> ip.dst == 224.0.0.1 && ip.src == 10.4.0.2
= 1
! Both candidates ask at first. After packet 2 only 10.4.0.1 asks, 125 seconds later.

== autonegotiation/duplex-mismatch 2 | powershell | Does your card count errors?
> Get-NetAdapterStatistics | Format-List Name, ReceivedPacketErrors, ReceivedDiscardedPackets, OutboundPacketErrors
! Your PC is one of the two ends. Received errors correspond to CRC errors on a switch port. On a healthy link they stay at zero.

== power-over-ethernet/power-on-the-cable 3 | powershell | Calculate the heat
> foreach ($w in 15, 30, 60) { $i = $w / 50; "$w W: $([math]::Round($i * $i * 12.5, 2)) W" }
= 15 W: 1.12 W
= 30 W: 4.5 W
= 60 W: 18 W
! Twice the power, four times the heat. That is why class 5 and above uses all four pairs: with 60 W each pair then carries only half the current.

== power-over-ethernet/budget-and-faults 1 | powershell | Add up a floor
> $sum = 30 * 7 + 8 * 30 + 4 * 15.4
> "$sum W, with reserve $([math]::Round($sum * 1.2)) W"
= 511.6 W, with reserve 614 W
! Replace the numbers with those of your own floor: 30 phones, 8 access points and 4 cameras, each with the value of its class.

== autonegotiation/negotiation 1 | powershell | What was agreed?
> Get-NetAdapter -Physical | Format-Table Name, LinkSpeed, FullDuplex, MediaConnectionState
! The best value that both ends offered. If it is lower than expected, one end or the cable could not do more.

== ethernet-errors/corruption 1 | powershell | Count, wait, count again
> $a = Get-NetAdapterStatistics; Start-Sleep 60; $b = Get-NetAdapterStatistics
> for ($i = 0; $i -lt @($a).Count; $i++) { "$(@($a)[$i].Name): $(@($b)[$i].ReceivedPacketErrors - @($a)[$i].ReceivedPacketErrors) new errors" }
! Only the growth counts, not the total. Zero after a minute of traffic is what you want to see.

== ethernet-errors/congestion-baseline 3 | powershell | Save a baseline
> Get-NetAdapterStatistics | Select-Object @{n='Time';e={Get-Date}}, Name, ReceivedBytes, SentBytes | Export-Csv baseline.csv -Append -NoTypeInformation
! Run it at the same time every day, or let the Task Scheduler do it. After a week you know what normal means.

== ethernet-errors/congestion-baseline 3 | powershell | How many errors in a million?
> $frames = 70835112 - 61220381; $errors = 49316 - 1204
> [math]::Round($errors / $frames * 1e6)
= 5004
! Two readings, two differences, one division. 5,004 in a million is five thousand times more than the guideline allows.

== jumbo-mtu/mtu-basics 1 | powershell | Which MTU do you use?
> Get-NetIPInterface -AddressFamily IPv4 | Format-Table InterfaceAlias, NlMtu, ConnectionState
! 1500 is normal. A VPN adapter often shows 1280 to 1420, because the tunnel needs room for its own header.

== jumbo-mtu/mtu-faults 2 | powershell | Find the largest packet
> ping -f -l 1472 9.9.9.9
> ping -f -l 1473 9.9.9.9
! 1472 + 28 bytes of headers = 1500 fits, one byte more does not. If 1472 already fails, reduce it until it works: result plus 28 is the MTU of your path.

== ethernet-design/acceptance 2 | wireshark:ethernet-mix | Ask the switch where you are
> lldp
= 1
! The neighbour introduces itself with its name, SW-FLOOR2, and port Gi1/0/14. Compare this with the label on the socket. Both should say the same.

== high-speed-ethernet/fec 2 | powershell | Does enough light arrive?
> $sent = -5; $lossPerKm = 0.35; $km = 10; $plugs = 4 * 0.5; $needed = -14.4
> $arrives = $sent - $lossPerKm * $km - $plugs
> "$arrives dBm arrive, reserve $([math]::Round($arrives - $needed, 1)) dB"
= -10.5 dBm arrive, reserve 3.9 dB
! At least 3 dB should be left for ageing and dirt. Replace the numbers by those from your module’s data sheet.

== carrier-ethernet/service-types 3 | powershell | Check the contract
> 1..60 | ForEach-Object { Test-Connection 9.9.9.9 -Count 1 -Quiet; Start-Sleep 1 } | Group-Object | Format-Table Name, Count
! Use the address at the far end of your line instead. One *False* in sixty is a loss of 1.7 percent, far more than most contracts allow. One minute is a hint, a month is a proof.

== carrier-ethernet/qinq-oam 1 | wireshark:trunk | Two tags, one frame
> vlan.id == 1 and vlan.id == 20
= 1
! Open both tags. A provider does the same on purpose: outside the number of the customer, inside the customer’s own VLAN.

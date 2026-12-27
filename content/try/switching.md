== switch-internals/buffers-microbursts 1 | powershell | Averages lie
> $v = @(100) * 1 + @(2) * 99
> "average $(($v | Measure-Object -Average).Average) %, peak $(($v | Measure-Object -Maximum).Maximum) %"
= average 2.98 %, peak 100 %
! One second at full load in a hundred quiet ones gives an average of about 3 percent. The graph looks empty, and packets were lost nevertheless.

== mac-table-operations/ageing-static 1 | powershell | How long does your PC remember?
> Get-NetIPInterface -AddressFamily IPv4 | Format-Table InterfaceAlias, BaseReachableTime, ReachableTime
! The values are in milliseconds: roughly 15 to 45 seconds. A switch keeps its entries for 300 seconds. Both forget on purpose.

== mac-table-operations/overflow-and-tracing 2 | powershell | From IP address to MAC address
> ping -n 1 192.168.1.20
> (Get-NetNeighbor -IPAddress 192.168.1.20).LinkLayerAddress
! Use a device from your own network. With this result you go to the switch: `show mac address-table address …` names the port.

== loops-storms/storm-anatomy 1 | wireshark | Would you recognise a storm?
Record 30 seconds of normal traffic.
> eth.dst == ff:ff:ff:ff:ff:ff
> arp
! Open **Statistics › I/O Graphs**. Normal is a few per second. In a storm the same frame comes thousands of times, with identical content.

== loops-storms/emergency-control 1 | powershell | A simple storm detector
> $s = (Get-NetAdapterStatistics | Measure-Object ReceivedBroadcastPackets -Sum).Sum; Start-Sleep 10
> (((Get-NetAdapterStatistics | Measure-Object ReceivedBroadcastPackets -Sum).Sum) - $s) / 10
! Broadcasts per second. Under 10 is quiet. Several hundred without a reason: look for the cable that was plugged in last.

== stp-fundamentals/root-election 3 | wireshark:root-change | Who is root?
> stp.root.prio == 24576 or stp.root.hw == 02:00:5e:00:03:01
= 8
> stp.root.hw == 02:00:5e:00:03:99
= 8
! The first eight messages name one root, the next eight another. The new one has the smaller priority, 4096, and wins without being asked.

== stp-fundamentals/roles-costs-states 1 | wireshark:root-change | The cost of the way
> stp.root.cost == 4
= 8
> stp.root.cost == 19
= 8
! 4 is a gigabit link, 19 one with 100 Mbit/s. After the change, the way to the root leads over a slow line. The users notice that.

== rstp-mst/rstp 1 | wireshark:root-change | How old is this Spanning Tree?
> stp.version == 0
= 16
! Version 0 is the old standard, 2 would be RSTP and 3 MST. Here every message is old, so a change takes up to 50 seconds.

== stp-protection/bpdu-root-loop-guard 1 | wireshark | Does your socket speak STP?
Record for ten seconds on a cable, not on Wi-Fi.
> stp
! A message every two seconds means that a managed switch is behind the socket. The access port should have BPDU guard, so that nobody can answer.

== stp-protection/root-placement 3 | wireshark:root-change | Notice a change at once
> stp.flags.tc == 1
= 5
! *Topology change* is set in five messages after the takeover. In a quiet network this flag appears hardly ever. It is worth an alarm.

== link-aggregation/lacp-and-hashing 3 | powershell | 4 × 1 is not 4
> 50001..50008 | ForEach-Object { "port $_ -> link $($_ % 4 + 1)" }
= port 50001 -> link 2
= port 50002 -> link 3
= port 50003 -> link 4
= port 50004 -> link 1
= port 50005 -> link 2
= port 50006 -> link 3
= port 50007 -> link 4
= port 50008 -> link 1
! A very simple hash: each connection gets *one* link. A single download therefore never becomes faster than one cable.

== port-security/port-security-modes 4 | powershell | Why a MAC address is not proof
> Get-NetAdapterAdvancedProperty -RegistryKeyword NetworkAddress | Format-Table Name, DisplayName, DisplayValue
! If your driver offers this field, any administrator can enter another address there. You need not do it, it is enough to have seen it.

== port-security/snooping-dai-dot1x 1 | wireshark:two-servers | What snooping would have stopped
> dhcp.option.dhcp == 2
= 2
! Two offers from two servers. With snooping, the one from the user port would never have left the switch.

== switch-management/stacking-mirroring 2 | wireshark:hub-or-switch | What a mirror port shows
> eth.dst != ff:ff:ff:ff:ff:ff and !(eth.addr == 02:00:5e:00:00:0d)
= 9
! These frames do not concern the recording PC. On a normal switch port you never see them, on a mirror port or a hub you do.

== switch-management/firmware-lifecycle 2 | powershell | Has the configuration changed?
> Get-FileHash backup-monday.txt, backup-tuesday.txt
> Compare-Object (Get-Content backup-monday.txt) (Get-Content backup-tuesday.txt)
! Different hash values: something was changed. The second command shows the lines, `<=` only on Monday, `=>` only on Tuesday.

== switching-design/failure-analysis 3 | powershell | Calculate redundancy
> $a = 0.995; [math]::Round((1 - (1 - $a) * (1 - $a)) * 100, 4)
> [math]::Round($a * $a * 100, 3)
= 99.9975
= 99.002
! Two uplinks side by side: 99.9975 percent. Two switches one behind the other: 99.002 percent. The same devices, only arranged differently.

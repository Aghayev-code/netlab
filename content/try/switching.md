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

== stp-fundamentals/calculate-tree 2 | powershell | Add up the ways of S3
> $way = [ordered]@{ 'direct' = 19; 'via S4' = 4 + 4 + 4 }
> $way.GetEnumerator() | Sort-Object Value | ForEach-Object { "$($_.Name) costs $($_.Value)" }
= via S4 costs 12
= direct costs 19
! The first line wins. This is all that a switch does: add, compare, take the smallest.

== rstp-mst/rstp 1 | wireshark:root-change | How old is this Spanning Tree?
> stp.version == 0
= 16
! Version 0 is the old standard, 2 would be RSTP and 3 MST. Here every message is old, so a change takes up to 50 seconds.

== rstp-mst/mst-regions 1 | powershell | Who is not in the region?
> $c = 'SW1,CAMPUS,3,6DA4', 'SW2,CAMPUS,3,6DA4', 'SW3,CAMPUS,3,91C0'
> $c | Group-Object { $_.Split(',', 2)[1] } | Sort-Object Count | ForEach-Object { "$($_.Count) x $($_.Name)" }
= 1 x CAMPUS,3,91C0
= 2 x CAMPUS,3,6DA4
! Collect name, revision and digest from all switches, and the odd one out is in the first line. With 40 switches this is quicker than any eye.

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

== link-aggregation/lacp-and-hashing 3 | wireshark:lacp-talk | From alone to together
> lacp.actor.state.defaulted == 1
= 5
> lacp.actor.state.distributing == 1
= 7
! Five times one side speaks to nobody. In the last seven messages data is flowing. In between lie 50 milliseconds.

== port-security/port-security-modes 4 | powershell | Why a MAC address is not proof
> Get-NetAdapterAdvancedProperty -RegistryKeyword NetworkAddress | Format-Table Name, DisplayName, DisplayValue
! If your driver offers this field, any administrator can enter another address there. You need not do it, it is enough to have seen it.

== port-security/violations-recovery 1 | powershell | Which reasons, and how often?
> $log = 'Fa0/9 psecure-violation', 'Fa0/4 bpduguard', 'Fa0/9 psecure-violation', 'Fa0/9 psecure-violation'
> $log | Group-Object | Sort-Object Count -Descending | ForEach-Object { "$($_.Count) x $($_.Name)" }
= 3 x Fa0/9 psecure-violation
= 1 x Fa0/4 bpduguard
! One port three times with the same reason: that is not chance but a habit of the people who work there.

== port-security/snooping-dai-dot1x 1 | wireshark:two-servers | What snooping would have stopped
> dhcp.option.dhcp == 2
= 2
! Two offers from two servers. With snooping, the one from the user port would never have left the switch.

== access-layer-protection/protection-chain 1 | powershell | Be the switch for a moment
> $table = @{ '10.1.10.11' = '02-00-5E-00-00-11'; '10.1.10.1' = '02-00-5E-00-00-01' }
> $claims = '10.1.10.11 02-00-5E-00-00-11', '10.1.10.1 02-00-5E-00-00-66', '10.1.10.9 02-00-5E-00-00-09'
> $claims | ForEach-Object { $ip, $mac = $_ -split ' '; "$ip $(if ($table[$ip] -eq $mac) { 'pass' } else { 'drop' })" }
= 10.1.10.11 pass
= 10.1.10.1 drop
= 10.1.10.9 drop
! The second one is an attacker, the third one an honest printer that nobody has entered. To the table both look the same.

== switch-management/stacking-mirroring 2 | wireshark:hub-or-switch | What a mirror port shows
> eth.dst != ff:ff:ff:ff:ff:ff and !(eth.addr == 02:00:5e:00:00:0d)
= 9
! These frames do not concern the recording PC. On a normal switch port you never see them, on a mirror port or a hub you do.

== switch-management/firmware-lifecycle 2 | powershell | Has the configuration changed?
> Get-FileHash backup-monday.txt, backup-tuesday.txt
> Compare-Object (Get-Content backup-monday.txt) (Get-Content backup-tuesday.txt)
! Different hash values: something was changed. The second command shows the lines, `<=` only on Monday, `=>` only on Tuesday.

== switch-configuration/first-hour 3 | powershell | Is only the safe door open?
> Test-NetConnection 192.168.1.2 -Port 22 | Select-Object TcpTestSucceeded
> Test-NetConnection 192.168.1.2 -Port 23 | Select-Object TcpTestSucceeded
! Use the address of your own switch or router. Port 22 is SSH, port 23 is Telnet. The goal for a switch is *True* and *False*.

== switch-configuration/port-documentation 3 | powershell | Plan against reality
> $plan = 'Fa0/1 desk', 'Fa0/2 printer', 'Fa0/3 free'
> $real = 'Fa0/1 desk', 'Fa0/2 printer', 'Fa0/3 connected'
> Compare-Object $plan $real | Sort-Object SideIndicator | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" }
= <= Fa0/3 free
= => Fa0/3 connected
! Two lines instead of 48: only what differs. `<=` stands in the plan, `=>` on the switch.

== switching-design/failure-analysis 3 | powershell | Calculate redundancy
> $a = 0.995; [math]::Round((1 - (1 - $a) * (1 - $a)) * 100, 4)
> [math]::Round($a * $a * 100, 3)
= 99.9975
= 99.002
! Two uplinks side by side: 99.9975 percent. Two switches one behind the other: 99.002 percent. The same devices, only arranged differently.


== switching-troubleshooting/blocked-ports 1 | powershell | Sort 48 ports in one line
> $s = 'Fa0/1 connected', 'Fa0/2 notconnect', 'Fa0/3 err-disabled', 'Fa0/4 connected', 'Fa0/5 disabled'
> $s | Where-Object { $_ -notmatch ' connected' }
= Fa0/2 notconnect
= Fa0/3 err-disabled
= Fa0/5 disabled
! Three dead ports, three different reasons: no signal, a protective function, a person. Paste the output of your own switch into the list.

== switching-troubleshooting/flapping-bundles 1 | powershell | One address or many?
> $log = 'Host 0200.5e00.0a01 Gi0/1 Gi0/7', 'Host 0200.5e00.0a02 Gi0/1 Gi0/7', 'Host 0200.5e00.0a01 Gi0/7 Gi0/1', 'Host 0200.5e00.0a03 Gi0/1 Gi0/7'
> $n = @($log | ForEach-Object { $_.Split(' ')[1] } | Sort-Object -Unique).Count
> "$($log.Count) messages, $n addresses"
= 4 messages, 3 addresses
! Many addresses between the same two ports: think of a loop. One address alone would rather be a copied MAC address.

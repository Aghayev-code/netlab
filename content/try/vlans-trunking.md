== vlan-concepts/broadcast-domains-by-config 2 | wireshark:trunk | Separation is complete
> vlan.id == 10 and arp
= 2
> vlan.id == 20 and arp
= 2
! Each ARP question stays in its own VLAN, although both use the same cable. Nobody in VLAN 20 hears who is looking for whom in VLAN 10.

== vlan-concepts/broadcast-domains-by-config 1 | powershell | Which part of the switch are you in?
> Get-NetIPConfiguration
> Get-NetNeighbor -AddressFamily IPv4 | Where-Object State -in Reachable, Stale
! Your address reveals the VLAN, provided the plan is well made: 10.0.**20**.33 is probably VLAN 20. The neighbours are all from the same one.

== access-ports/assigning-ports 2 | wireshark | The PC knows nothing about it
Record a few seconds on your cable.
> vlan
! The result is normally empty, even in a company with fifty VLANs. The switch removes the tag before the frame reaches you.

== access-ports/assigning-ports 1 | powershell | A new socket: right VLAN?
> ipconfig /release; ipconfig /renew
> (Get-NetIPAddress -AddressFamily IPv4 | Where-Object PrefixOrigin -eq Dhcp).IPAddress
! The new address must come from the range of the intended VLAN. An old range means: the port was not changed, or the wrong one.

== access-ports/voice-and-dynamic 1 | wireshark | Which voice VLAN does the switch offer?
On a socket for telephones in your own network, record for a minute.
> lldp or cdp
! Look for *Network Policy* (LLDP-MED) or *VoIP VLAN Reply* (CDP). This is how a phone learns its VLAN. If nothing appears, neither protocol is active there.

== dot1q/tag-structure 1 | wireshark:trunk | Look into the tag
> frame.number == 3
= 1
! Open *802.1Q Virtual LAN*: priority, DEI and ID 10. The type of the frame is now 0x8100, and the real type 0x0800 comes after the tag.

== dot1q/tag-structure 4 | wireshark:trunk | Four bytes more
> icmp and vlan and frame.len == 78
= 8
> icmp and not vlan
= 2
! The same ping: 78 bytes with a tag, 74 without. Exactly these four bytes are too much for some old devices.

== dot1q/tag-structure 3 | powershell | Twelve bits
> [math]::Pow(2, 12) - 2
> '0x{0:X}' -f 20
= 4094
= 0x14
! 4,094 usable numbers, since 0 and 4095 are reserved. VLAN 20 stands in the tag as 0x014.

== dot1q/native-vlan 1 | wireshark:trunk | Frames without a mark
> not vlan
= 2
! Two packets from 10.0.99.x. The receiving switch puts them into *its* native VLAN. If that has another number there, they land in the wrong network.

== trunks/configuring-trunks 3 | wireshark | Does your port offer a trunk?
Record for one minute on a socket of your own switch.
> dtp
! A packet every 30 seconds means that a Cisco port is negotiating. On a socket for users that does not belong there: `switchport nonegotiate`.

== trunks/pruning 1 | wireshark:trunk | Which VLANs really use this trunk?
> vlan.id != 10 and vlan.id != 20
= 0
! Zero: besides 10 and 20, no other VLAN has traffic of its own here. Only what is used here must be on the allowed list. The rest only costs bandwidth.

== inter-vlan-router/subinterfaces 1 | wireshark:trunk | One router, two gateways
> arp.opcode == 2
= 2
! 10.0.10.1 and 10.0.20.1 answer with the same MAC address: one cable, one card, two subinterfaces.

== inter-vlan-router/walk-and-bottleneck 1 | wireshark:trunk | In and out again on one cable
> icmp.seq == 9
= 2
! The same ping twice, first with tag 20, then with tag 10. TTL 64 became 63: a router was in between. The load on the cable is double.

== svi-routing/migrating-gateways 1 | powershell | Did the gateway really move?
> $gw = @(Get-NetRoute 0.0.0.0/0)[0].NextHop; ping -n 1 $gw | Out-Null
> Get-NetNeighbor -IPAddress $gw | Format-Table IPAddress, LinkLayerAddress
! Note the MAC address before and after the change. Same IP address, new MAC address: the move succeeded, and the PC noticed nothing.

== private-vlans/protected-ports 1 | powershell | Are guests isolated from each other?
> 1..20 | ForEach-Object { ping -n 1 -w 200 "192.168.50.$_" | Out-Null }
> Get-NetNeighbor -AddressFamily IPv4 | Where-Object LinkLayerAddress -notin '00-00-00-00-00-00', 'FF-FF-FF-FF-FF-FF'
! In your own guest network, with its real range. Only the gateway should be left in the list. Do not do this in other people’s networks.

== vlan-security/vlan-hopping 2 | wireshark:trunk | Two tags in one frame
> frame.number == 15
= 1
! Open both 802.1Q layers: outside 1, inside 20. The first switch removes the outer tag, the second reads the inner one.

== vlan-security/hardening-and-rules 2 | powershell | Test the rules between VLANs
> foreach ($t in '10.0.10.15:445', '10.0.30.5:443', '10.0.99.1:22') { $h, $p = $t.Split(':'); Test-NetConnection $h -Port $p -WarningAction SilentlyContinue | Select-Object RemoteAddress, RemotePort, TcpTestSucceeded }
! Enter your own targets and write beside each what should come out. A test with an expected result is a proof, one without is only an observation.

== vlan-troubleshooting/trunk-mismatches 1 | powershell | All VLANs or only one?
> '10.0.10.1', '10.0.20.1', '10.0.30.1' | ForEach-Object { "$_  $(Test-Connection $_ -Count 1 -Quiet)" }
! Use your own gateways. Only one *False* points to a missing VLAN on a trunk, all *False* to the cable or the switch.

== vlan-troubleshooting/layer-two-path-method 4 | powershell | Afterwards: save the good state
> Get-NetNeighbor -AddressFamily IPv4 | Export-Csv good-state.csv -NoTypeInformation
! Next time you compare instead of guessing.

== vlan-protocols/vtp 2 | powershell | The higher number wins
> $switches = @{ name = 'core'; rev = 12; vlans = 40 }, @{ name = 'old lab switch'; rev = 57; vlans = 2 }
> $w = $switches | Sort-Object { $_.rev } | Select-Object -Last 1; "$($w.name) wins: $($w.vlans) VLANs remain everywhere"
= old lab switch wins: 2 VLANs remain everywhere
! The protocol compares only the revision, not the common sense. That is the whole accident in two lines.

== vlan-protocols/mvrp-automation 2 | powershell | One list, many switches
> $vlans = [ordered]@{ 10 = 'staff'; 20 = 'guest'; 30 = 'printer' }
> foreach ($v in $vlans.GetEnumerator()) { "vlan $($v.Key)"; " name $($v.Value)" }
= vlan 10
=  name staff
= vlan 20
=  name guest
= vlan 30
=  name printer
! The commands come out of the list and are the same for every switch. No typing errors, and the list can be checked before anything is changed.


== vlan-design/reach-and-matrix 3 | powershell | From the matrix to the list of tests
> $m = "from,to,ok`nSTAFF,SERVERS,yes`nGUESTS,SERVERS,no`nPHONES,SERVERS,yes" | ConvertFrom-Csv
> $m | ForEach-Object { "$($_.from) to $($_.to): must " + @{ yes = 'work'; no = 'fail' }[$_.ok] }
= STAFF to SERVERS: must work
= GUESTS to SERVERS: must fail
= PHONES to SERVERS: must work
! Every field becomes a test, and the “no” is tested as well. Keep the table in a file, and you can repeat the tests after each change.

== vlan-build/vlan-on-linux 2 | wireshark:trunk | Tagged or untagged?
> vlan
= 13
> not vlan
= 2
! On a trunk you see both kinds. The two frames without a tag belong to the native VLAN. A server without a VLAN interface would be one of them.

== vlan-troubleshooting/six-faults 1 | wireshark:leaking-trunk | Only one VLAN without a label
> vlan.id == 10
= 10
> vlan.id == 99
= 4
> not vlan
= 4
! VLAN 10 is tagged in both directions. In VLAN 99, only the questions carry a tag, and the answers do not: the two ends disagree about the native VLAN.

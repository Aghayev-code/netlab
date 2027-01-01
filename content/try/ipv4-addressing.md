== address-structure/bits-and-octets 1 | powershell | See an address as the computer does
> ('192.168.10.77'.Split('.') | ForEach-Object { [Convert]::ToString([int]$_, 2).PadLeft(8, '0') }) -join '.'
= 11000000.10101000.00001010.01001101
! 32 digits, four groups. Insert your own address and draw a line after the bits of your prefix.

== address-structure/mask-notations 3 | powershell | From prefix to mask
> $p = 26; ([ipaddress]"$([math]::Pow(2, 32) - [math]::Pow(2, 32 - $p))").IPAddressToString
> $p = 26; [math]::Pow(2, 32 - $p) - 2
= 255.255.255.192
= 62
! The first line gives the mask, the second the usable addresses. Change 26 to 20 and say the result before you press Enter.

== classful-history/cidr 2 | powershell | What did aggregation save?
> (Get-NetRoute -AddressFamily IPv4).Count
> Get-NetRoute -DestinationPrefix 0.0.0.0/0
! Your PC reaches billions of addresses with a handful of lines. The line 0.0.0.0/0 is the greatest summary there is.

== private-public/rfc1918-registries 1 | powershell | Private inside, public outside
> (Get-NetIPAddress -AddressFamily IPv4 | Where-Object PrefixOrigin -ne WellKnown).IPAddress
> (Resolve-DnsName myip.opendns.com -Server resolver1.opendns.com).IPAddress
! The first address comes from one of the three private ranges, the second is what the world sees. Your router translates between the two.

== private-public/overlap 1 | powershell | Does your VPN collide with your home?
> Get-NetRoute -AddressFamily IPv4 | Group-Object DestinationPrefix | Where-Object Count -gt 1 | Format-Table Name, Count
! Run it with the VPN connected. If your home network, such as 192.168.1.0/24, appears twice, two places are using the same addresses.

== special-ranges/loopback-linklocal-multicast 1 | powershell | A conversation with yourself
> ping 127.0.0.1
> ping 127.45.6.7
! Both answer, even without a cable. The entire block 127.0.0.0/8 is your own PC and never appears on the network.

== special-ranges/bogons 1 | powershell | Test an address
> function Test-Private($a) { $a -match '^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)' }
> Test-Private 172.31.0.9; Test-Private 172.32.0.9
= True
= False
! 172.16 to 172.31 is private, 172.32 no longer is. This border is a popular mistake, in firewalls as well.

== unicast-broadcast/broadcast-types 1 | wireshark:wrong-mask | Two broadcast addresses
> udp.port == 5005
= 2
! One PC sends to .127, the other to .255. Both mean “everybody in my network”, but they do not agree on how large the network is.

== unicast-broadcast/anycast 1 | powershell | One address, many places
> Test-NetConnection 9.9.9.9 -TraceRoute
> Resolve-DnsName id.server.on.quad9.net -Type TXT -Server 9.9.9.9
! The same address exists in many cities, and you reach the nearest one. If the second query is answered, it names the location. A friend in another country will see a different one.

== address-assignment/assignment-methods 1 | powershell | Who gave you the address?
> Get-NetIPAddress -AddressFamily IPv4 | Format-Table IPAddress, PrefixOrigin, ValidLifetime
! *Dhcp* with a running time is borrowed, *Manual* without an end is fixed.

== address-assignment/conflict-detection 1 | wireshark | Asking before using
Start recording on Wi-Fi or cable, then run `ipconfig /renew`, or switch the adapter off and on.
> arp.src.proto_ipv4 == 0.0.0.0 or arp.isgratuitous
! *Who has … ? Tell 0.0.0.0* is the polite question: “Is anybody already using this?” Silence is the answer you want.

== ip-on-interfaces/interface-types 3 | powershell | How many addresses does one card have?
> Get-NetIPAddress | Group-Object InterfaceAlias | Format-Table Name, Count
! More than one per card is normal, above all with IPv6. One adapter, several identities.

== header-in-practice/dscp-ttl 1 | wireshark:fragments | The mark for voice
> ip.dsfield.dscp == 46
= 6
! Six packets, exactly 20 ms apart, marked with 46. The network may now let them overtake the others.

== header-in-practice/dscp-ttl 2 | powershell | Guess the operating system from the TTL
> ping -n 2 127.0.0.1
> ping -n 2 @(Get-NetRoute 0.0.0.0/0)[0].NextHop
! 128 is typical for Windows, 64 for Linux and most routers, 255 for some network devices. The difference to the start value is the number of routers.

== header-in-practice/fragmentation-options 1 | wireshark:fragments | One packet in three parts
> ip.id == 0x3001
= 3
! All three carry the same ID, 0x3001. *More fragments* is set in the first two and missing in the last one.

== ipv4-troubleshooting/mask-gateway-faults 1 | wireshark:wrong-mask | A wrong mask, seen on the cable
> arp.dst.proto_ipv4 == 192.168.50.140
= 4
> icmp and ip.src == 192.168.50.70
= 3
! The PC .71 shouts four times for a host in another subnet. Its neighbour .70 with the right mask sends its ping to the gateway and gets answers.

== ipv4-troubleshooting/mask-gateway-faults 3 | powershell | The fixed order
> Get-NetIPConfiguration
> Get-NetNeighbor -IPAddress @(Get-NetRoute 0.0.0.0/0)[0].NextHop
! Address, mask, gateway, then the gateway’s MAC address. If the last state is *Unreachable* or *Incomplete*, the fault lies between you and the router.

== ipv4-troubleshooting/duplicates-proxyarp 1 | wireshark:scan | One address, two cards
> arp.src.proto_ipv4 == 192.168.1.1 or icmp
= 7
! In the first ping, 192.168.1.1 answers from one MAC address. In the ARP replies, and in the ping after them, it uses another. That can be a conflict or, as here, an attack.

== host-configuration/windows-address 1 | powershell | Your four values on one page
> Get-NetIPAddress -AddressFamily IPv4 | Format-Table InterfaceAlias, IPAddress, PrefixLength, PrefixOrigin, AddressState
> Get-DnsClientServerAddress -AddressFamily IPv4
! *Dhcp* or *Manual*: now you know whether somebody has set your address by hand. *Preferred* means that Windows uses it.

== host-configuration/windows-address 3 | powershell | Save the way back
> ipconfig /all | Out-File "$env:TEMP\before.txt"
> Compare-Object (Get-Content "$env:TEMP\before.txt") (ipconfig /all)
> Remove-Item "$env:TEMP\before.txt"
! No output in the second line means: nothing has changed. That is exactly how you check after a test whether everything is as it was before.

== host-configuration/linux-address 1 | powershell | Linux without a second computer
> wsl ip -br addr
> wsl ip route
! If the Windows subsystem for Linux is installed, you see its card with an address of its own, and Windows as the gateway. Otherwise read the output in the lesson line by line.

== neighbour-and-duplicate/arp-entry-life 1 | powershell | States of your neighbours
> Get-NetNeighbor -AddressFamily IPv4 | Group-Object State | Format-Table Name, Count
> Get-NetNeighbor -AddressFamily IPv4 -State Reachable, Stale
! Run the second line twice, with a ping to your router in between. Its entry changes from *Stale* to *Reachable*.

== neighbour-and-duplicate/arp-entry-life 2 | wireshark:two-claims | Who speaks for .50?
> arp.src.proto_ipv4 == 10.1.5.50
= 7
> arp.duplicate-address-detected
= 2
! Seven messages claim to come from 10.1.5.50. Wireshark marks two of them: the MAC address behind it is no longer the same.

== ipv4-troubleshooting/two-gateways 1 | powershell | How many ways out do you have?
> Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Format-Table InterfaceAlias, NextHop, RouteMetric, InterfaceMetric
! Connect cable and Wi-Fi at the same time and run it again. Two lines appear. The one with the lowest sum is used.

== ipv4-troubleshooting/two-gateways 3 | powershell | Ask for the way
> Find-NetRoute -RemoteIPAddress 9.9.9.9 | Select-Object InterfaceAlias, IPAddress, NextHop
> Find-NetRoute -RemoteIPAddress 127.0.0.1 | Select-Object InterfaceAlias, IPAddress, NextHop
! No packet is sent. Windows only looks into its table and says through which card, with which source address and to which neighbour it would go.

== address-planning/hierarchical-plan 4 | powershell | Write the register with a script
> $sites = [ordered]@{ BAK = 81; GAN = 82; SUM = 83 }; $use = [ordered]@{ 10 = 'PCs'; 20 = 'phones'; 99 = 'mgmt' }
> foreach ($s in $sites.Keys) { foreach ($u in $use.GetEnumerator()) { "$s,$($u.Key),10.$($sites[$s]).$($u.Key).0/24,$($u.Value)" } }
= BAK,10,10.81.10.0/24,PCs
= BAK,20,10.81.20.0/24,phones
= BAK,99,10.81.99.0/24,mgmt
= GAN,10,10.82.10.0/24,PCs
= GAN,20,10.82.20.0/24,phones
= GAN,99,10.82.99.0/24,mgmt
= SUM,10,10.83.10.0/24,PCs
= SUM,20,10.83.20.0/24,phones
= SUM,99,10.83.99.0/24,mgmt
! Nine lines, without one typing mistake. A plan that follows a rule can be written by a script.

== address-planning/hierarchical-plan 1 | powershell | Let the plan calculate the address
> function Get-Subnet($site, $vlan) { "10.$site.$vlan.0/24  gateway 10.$site.$vlan.1" }
> Get-Subnet 14 20; Get-Subnet 15 20
= 10.14.20.0/24  gateway 10.14.20.1
= 10.15.20.0/24  gateway 10.15.20.1
! Site in the second octet, VLAN in the third. Whoever knows the rule needs no list, and a new site is planned in a second.

== address-planning/ipam 3 | powershell | Plan and reality
> $plan = '10.1.20.11', '10.1.20.12', '10.1.20.13'; $seen = '10.1.20.11', '10.1.20.13', '10.1.20.77'
> Compare-Object $plan $seen | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" }
= => 10.1.20.77
= <= 10.1.20.12
! `=>` was seen but nobody entered it, `<=` is entered but silent. With `Get-NetNeighbor`, you obtain the real list of your own subnet.

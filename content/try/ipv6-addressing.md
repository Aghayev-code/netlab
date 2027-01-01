== why-ipv6/adoption 2 | powershell | Do you have IPv6?
> Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, PrefixOrigin, InterfaceAlias
> Test-NetConnection -ComputerName 2620:fe::9
! An address beginning with 2 or 3 is public. If you only see fe80, IPv6 is ready but nobody offers a prefix. The second command tests the way out.

== ipv6-notation/hextets-and-double-colon 2 | powershell | Let the PC shorten it
> ([ipaddress]'2001:0db8:0000:0000:0000:00ff:fe00:0010').IPAddressToString
= 2001:db8::ff:fe00:10
! Shorten it by hand first, then compare. Leading zeros go away, and the longest group of zeros becomes `::`.

== ipv6-notation/canonical-form 1 | powershell | Same address, two spellings
> [ipaddress]'2001:DB8::1' -eq [ipaddress]'2001:db8:0:0::0001'
> '2001:DB8::1' -eq '2001:db8:0:0::0001'
= True
= False
! As addresses they are equal, as text they are not. This is why searching logs for IPv6 addresses often finds nothing.

== ipv6-types/unicast-types 4 | powershell | Several addresses at once
> Get-NetIPAddress -AddressFamily IPv6 | Sort-Object SuffixOrigin | Format-Table IPAddress, SuffixOrigin, PreferredLifetime
! *Random* is the temporary address for going out, *Link* the stable one, and fe80 the one for the local link. Three on one card is normal.

== ipv6-types/multicast-anycast 2 | wireshark:ipv6-join | A question to a tiny group
> ipv6.dst == ff02::1:ff00:10
= 2
! The group address ends with the last six digits of the address in question. Hardly any other device listens to it, so nobody is disturbed.

== ipv6-header/eight-fields 1 | wireshark:ipv6-join | Eight fields, always 40 bytes
> icmpv6.type == 128
= 3
! Open *Internet Protocol Version 6* and count the fields. There is no checksum and no fragment field. *Next Header* 58 means ICMPv6.

== icmpv6/three-jobs 2 | wireshark:ipv6-join | Error or information?
> icmpv6.type < 128
= 0
> icmpv6.type >= 133 and icmpv6.type <= 136
= 6
! Not a single error, and six messages that are needed before the first ping can run.

== icmpv6/error-messages 3 | powershell | No way out, or nobody there?
> Get-NetRoute -AddressFamily IPv6 -DestinationPrefix ::/0
> ping -6 2001:db8::1
! If the first command finds no route, Windows does not send the ping at all: *transmit failed. General failure.* With a route, you get a timeout or the answer of a router, since 2001:db8::/32 exists only in textbooks.

== neighbor-discovery/ns-na-dad 2 | wireshark:ipv6-join | Checking before using
> ipv6.src == ::
= 2
! Two questions without a sender: first for the link-local, then for the global address. Nobody answers, so the PC may use both.

== neighbor-discovery/ns-na-dad 3 | powershell | The neighbour cache
> Get-NetNeighbor -AddressFamily IPv6 | Where-Object State -ne Permanent | Format-Table IPAddress, LinkLayerAddress, State
! It replaces the ARP table. Your router is there with its fe80 address.

== neighbor-discovery/router-advertisements 1 | wireshark:ipv6-join | The router introduces itself
> icmpv6.type == 134
= 1
! Prefix, router lifetime, MTU 1492: everything a PC needs is in this one packet. It answers the question in packet 2.

== slaac-dhcpv6/slaac-privacy 2 | powershell | Fixed or changing ending?
> Get-NetIPv6Protocol | Format-List UseTemporaryAddresses, RandomizeIdentifiers
! *Enabled* means: outside you appear with an ending that changes regularly. Websites cannot recognise the device by it.

== slaac-dhcpv6/dhcpv6-modes 1 | wireshark:ipv6-join | Which model does this network use?
> icmpv6.nd.ra.flag.m == 0 and icmpv6.nd.ra.flag.o == 0
= 1
! Both flags are off, and the prefix has the *Autonomous* flag: pure SLAAC. With *Managed* set, the PC would ask a DHCPv6 server.

== slaac-dhcpv6/dns-and-lifetimes 2 | powershell | How long do your addresses live?
> Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, AddressState, PreferredLifetime, ValidLifetime
! Run the command twice with a minute in between. If the time jumps back up, an advertisement has arrived meanwhile.

== ipv6-hosts/many-addresses 2 | powershell | Which address does your PC choose?
> Test-NetConnection -ComputerName 2620:fe::9 -Port 443 | Select-Object SourceAddress
> Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, SuffixOrigin, AddressState
! Find the source address in the second list. If *Random* stands beside it, your PC goes out with a temporary address.

== ipv6-hosts/windows-and-linux 1 | powershell | The complete state in four lines
> Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, PrefixOrigin, SuffixOrigin, AddressState
> Get-NetRoute -DestinationPrefix ::/0 | Format-Table NextHop, InterfaceAlias
> Get-NetNeighbor -AddressFamily IPv6 -State Reachable, Stale
> Get-DnsClientServerAddress -AddressFamily IPv6 | Format-Table InterfaceAlias, ServerAddresses
! Save the output now, while everything works. On the day of the fault you will want to compare.

== ipv6-subnetting/why-64-and-48 2 | powershell | Count the subnets
> [math]::Pow(2, 64 - 48)
> 0..3 | ForEach-Object { '2001:db8:50:{0:x}::/64' -f ($_ * 16) }
= 65536
= 2001:db8:50:0::/64
= 2001:db8:50:10::/64
= 2001:db8:50:20::/64
= 2001:db8:50:30::/64
! 65,536 networks in one /48. The second line numbers them in steps of 16, so that each building gets its own hex digit.

== ipv6-routing/static-and-dynamic 2 | powershell | The next hop is link-local
> Get-NetRoute -DestinationPrefix ::/0 | Format-Table NextHop, InterfaceAlias, RouteMetric
! The default route points to an fe80 address. The same address may exist on every link. That is why the interface always belongs to it.

== transition/dual-stack 1 | powershell | Which one is chosen?
> Resolve-DnsName google.com | Format-Table Name, Type, IPAddress
> (Test-NetConnection google.com -Port 443).RemoteAddress
> netsh interface ipv6 show prefixpolicies
! The name has both kinds of address. The second command shows which one your PC prefers, the third shows the rules behind it.

== ipv6-security-ops/firewalling-icmpv6 2 | powershell | These rules must stay
> Get-NetFirewallRule -Enabled True -Direction Inbound | Get-NetFirewallPortFilter | Where-Object Protocol -in "ICMPv6", "58" | Format-Table InstanceID, IcmpType
! Protocol 58 is ICMPv6. Without types 133 to 136, no neighbour is found, and without type 2, large packets disappear.

== ipv6-security-ops/first-hop-security 2 | powershell | How many routers does your PC believe?
> Get-NetRoute -DestinationPrefix ::/0 | Format-Table NextHop, InterfaceAlias, RouteMetric
> Get-NetNeighbor -AddressFamily IPv6 | Where-Object IPAddress -like fe80* | Format-Table IPAddress, LinkLayerAddress
! One router per interface is normal. If a second one appears, look up its MAC address in the second list.

== ipv6-deployment/order-of-steps 1 | powershell | Is the switch already on?
> Get-NetIPAddress -AddressFamily IPv6 | Where-Object PrefixOrigin -eq RouterAdvertisement
> Get-NetRoute -DestinationPrefix ::/0
! If both commands show something, your PC prefers IPv6 from now on. If both are empty, IPv6 is not yet serious here.

== ipv6-deployment/pilot-and-way-back 2 | powershell | Does a name already invite over IPv6?
> Resolve-DnsName -Name example.com -Type AAAA | Format-Table Name, TTL, IPAddress
> curl.exe -6 -I https://example.com
! Only when the first command finds an address does anybody come over IPv6. TTL is the time for which others remember the answer.

== ipv6-security-ops/dual-stack-faults 1 | powershell | Separate the two worlds
> ping -4 google.com
> ping -6 google.com
! One works, the other does not? Then you know which half to search. Browsers hide such faults, because they quietly switch over.

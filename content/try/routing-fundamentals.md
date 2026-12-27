== router-internals/three-planes 2 | powershell | The short list for fast decisions
> Get-NetRoute -AddressFamily IPv4 -PolicyStore ActiveStore | Format-Table DestinationPrefix, NextHop
> Get-NetRoute -AddressFamily IPv4 -PolicyStore PersistentStore
! Your PC also separates what applies now from what is stored for the next start. If the second is empty, nothing was entered by hand.

== routing-table-depth/reading-entries 1 | powershell | Read one line completely
> Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Format-List DestinationPrefix, NextHop, InterfaceAlias, RouteMetric, InterfaceMetric, Protocol
! Where to, over whom, through which door, how expensive, and from whom the entry comes. A router line says exactly the same.

== routing-table-depth/reading-entries 3 | powershell | Two ways out: which one wins?
> Get-NetRoute 0.0.0.0/0 | Select-Object InterfaceAlias, NextHop, @{n='Total';e={$_.RouteMetric + $_.InterfaceMetric}} | Sort-Object Total
! With cable and Wi-Fi at the same time you see two lines. The smallest total wins, normally the cable.

== longest-match/matching-binary 1 | powershell | Which entry matches?
> Find-NetRoute -RemoteIPAddress 127.0.0.1 | Format-Table DestinationPrefix, NextHop
> Find-NetRoute -RemoteIPAddress 8.8.8.8 | Format-Table DestinationPrefix, NextHop
! For the first a very exact entry matches, for the second only 0.0.0.0/0. Your PC uses the same rule as a backbone router.

== longest-match/traffic-steering 1 | powershell | Send one destination elsewhere
Start PowerShell as administrator. The route disappears at the next start.
> $gw = @(Get-NetRoute 0.0.0.0/0)[0]
> New-NetRoute -DestinationPrefix 9.9.9.9/32 -NextHop $gw.NextHop -InterfaceIndex $gw.ifIndex -PolicyStore ActiveStore
> Find-NetRoute -RemoteIPAddress 9.9.9.9 | Format-Table DestinationPrefix, NextHop
> Remove-NetRoute -DestinationPrefix 9.9.9.9/32 -Confirm:$false
! For this one address, the /32 now wins over the default route. Nothing changes for the others. The last line tidies up.

== longest-match/traffic-steering 2 | powershell | Does your VPN use the trick?
> Get-NetRoute -DestinationPrefix 0.0.0.0/1, 128.0.0.0/1 -ErrorAction SilentlyContinue | Format-Table DestinationPrefix, InterfaceAlias
! Run it with the VPN connected. Two halves are more exact than the whole, so the old default route may even stay in place.

== static-routing/floating-and-null 3 | powershell | Record a switchover
> while ($true) { "$(Get-Date -Format HH:mm:ss.f) $(Test-Connection 9.9.9.9 -Count 1 -Quiet)"; Start-Sleep -Milliseconds 500 }
! Start it, then pull the main line. Count the seconds with *False*: that is your real failover time. Stop with Ctrl+C.

== default-routing/tracking 2 | powershell | Asking instead of believing
> $t = '9.9.9.9', '1.1.1.1', '8.8.8.8'
> $ok = @($t | Where-Object { Test-Connection $_ -Count 2 -Quiet }).Count; "$ok of 3 answer: $(if ($ok -ge 2) { 'line up' } else { 'line down' })"
! Two of three must answer. So a single failed target does not trigger a false alarm. A router’s tracking works in the same way.

== packet-walk/address-changes 1 | wireshark:two-networks | What changes, what remains
> icmp.seq == 1
= 4
! Four packets are one single ping, recorded in both networks. Make a small table: MAC source, MAC destination, IP source, IP destination, TTL. Only the IP columns stay the same.

== packet-walk/address-changes 3 | wireshark:inside-outside | With NAT the IP address changes too
> http.request.uri == "/10"
= 2
! The same request, inside with 192.168.1.10 and outside with 203.0.113.5. You recognise it by its content, no longer by its sender.

== packet-walk/asymmetry-and-ecmp 1 | wireshark:two-networks | Count the way back
> ip.src == 10.0.2.20
= 6
! The reply starts with TTL 128 and arrives with 127, the request started with 64. There and back are independent packets, with their own counters and possibly their own ways.

== first-hop-redundancy/vrrp-hsrp 1 | powershell | A real or a virtual gateway?
> $gw = @(Get-NetRoute 0.0.0.0/0)[0].NextHop; ping -n 1 $gw | Out-Null
> (Get-NetNeighbor -IPAddress $gw).LinkLayerAddress
! If the address begins with 00-00-5E-00-01 it is VRRP, with 00-00-0C-07-AC it is HSRP. In both cases, two routers share this address.

== first-hop-redundancy/vrrp-hsrp 2 | wireshark | Listen to the gateways talking
Record for half a minute in a company network, with permission.
> vrrp or hsrp
! Every one to three seconds the active router says “I am here”. If it stays silent three times, the other one takes over. At home the result is empty.

== routing-loops/loops-and-holes 1 | wireshark:two-networks | A loop, recorded
> ip.dst == 10.9.9.9
= 8
! The same ping passes seven times in two milliseconds, and each time the TTL is one lower. The MAC addresses swap places with every step. The eighth hit is the error report, which quotes the lost packet.

== routing-loops/loop-patterns 1 | powershell | Look for repetitions
> $r = (Test-NetConnection 10.9.9.9 -TraceRoute -WarningAction SilentlyContinue).TraceRoute
> $r | Group-Object | Where-Object Count -gt 1 | Format-Table Name, Count
! 0.0.0.0 stands for “no answer” and may appear often. A real address that comes several times proves a loop.

== routing-design/choose-and-document 2 | powershell | Record the routes with a date
> Get-NetRoute -AddressFamily IPv4 | Export-Csv "routes-$(Get-Date -Format yyyy-MM-dd).csv" -NoTypeInformation
! Two of these files and `Compare-Object` answer the question “what has changed?” in a second.

== policy-routing/pbr 1 | powershell | Source decides, not destination
> function Get-Way($src) { if ($src -like '10.0.50.*') { 'line 2 (guests)' } else { 'line 1 (normal table)' } }
> Get-Way 10.0.50.31; Get-Way 10.0.10.31
= line 2 (guests)
= line 1 (normal table)
! Both want to reach the same server and take different ways. No entry in the ordinary routing table could say that.

== policy-routing/vrf 2 | powershell | Which way does the test take?
> Get-NetIPAddress -AddressFamily IPv4 | Format-Table InterfaceAlias, IPAddress
> ping -S 192.168.1.10 9.9.9.9
! Insert one of your own addresses after `-S`. On a router with VRFs, you say the same thing with `ping vrf NAME`. Without it, you test the wrong table.

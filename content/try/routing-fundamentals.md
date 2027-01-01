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

== static-routing/next-hop-forms 2 | powershell | How many lines does it take?
Every router in the chain now has a network of its own. Each of them must know all the others.
> foreach ($n in 2, 3, 5, 10) { "$n routers: $($n * ($n - 1)) routes" }
= 2 routers: 2 routes
= 3 routers: 6 routes
= 5 routers: 20 routes
= 10 routers: 90 routes
! Twice as many routers need about four times as many lines. That is why routing protocols exist.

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

== policy-routing/policy-linux 1 | powershell | An empty table passes the question on
> $tables = @{ guests = 'line 2'; main = 'line 1' }
> function Get-Way { foreach ($t in 'guests', 'main') { if ($tables[$t]) { return "$($tables[$t]) (table $t)" } } }
> Get-Way; $tables.guests = ''; Get-Way
= line 2 (table guests)
= line 1 (table main)
! Exactly as in the kernel: after the failure, the guests are suddenly on the company line. Whether you want this is a decision that you have to make.

== vrf/route-leaking 2 | powershell | Who sees whom?
> $export = @{ A = 1; B = 2; SHARED = 99 }; $import = @{ A = 1, 99; B = 2, 99; SHARED = 99, 1, 2 }
> foreach ($v in 'A', 'B', 'SHARED') { "$v sees: $(@('A', 'B', 'SHARED' | Where-Object { $import[$v] -contains $export[$_] }) -join ', ')" }
= A sees: A, SHARED
= B sees: B, SHARED
= SHARED sees: A, B, SHARED
! Add the number 2 to the import list of A and run it again. That is how quickly a wall falls.

== routing-troubleshooting/no-route 1 | wireshark:two-networks | Somebody is speaking to you
> icmp.type == 11
= 1
! One single packet, but it contains everything: the sender is the router at which the journey ended, and inside it quotes the lost packet.

== routing-troubleshooting/no-route 3 | powershell | Let the system search
> Test-NetConnection 9.9.9.9 -DiagnoseRouting | Format-List SelectedSourceAddress, OutgoingInterfaceAlias, SelectedNetRoute
! Your PC names the line that it has chosen, the door and the sender address. You need not search in the table yourself.

== routing-troubleshooting/wrong-route 1 | powershell | Look for leftovers
> Get-NetRoute -AddressFamily IPv4 | Where-Object { $_.DestinationPrefix -like '*/32' -and $_.NextHop -ne '0.0.0.0' } | Format-Table DestinationPrefix, NextHop, Protocol
! On most computers the result is empty. Each line is an exception for one single address. Can you explain it?

== routing-troubleshooting/no-way-back 3 | wireshark:two-ways | An answer that nobody hears
> tcp.port == 51600 and tcp.flags.ack == 1
= 4
! The server answers four times, and the client never confirms. So the SYN-ACK is lost on the way back, and the server is innocent.

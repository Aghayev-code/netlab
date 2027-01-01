== dynamic-concepts/why-dynamic 1 | powershell | Where do your routes come from?
> Get-NetRoute -AddressFamily IPv4 | Group-Object Protocol
! *Local* the PC knows by itself, *NetMgmt* was entered, *Dhcp* handed over. A router has more sources here: OSPF, BGP and so on.

== dynamic-concepts/convergence 1 | powershell | How long is the interruption?
> $down = $null; while ($true) { if (Test-Connection 10.0.2.20 -Count 1 -Quiet) { if ($down) { "back after $([math]::Round(((Get-Date) - $down).TotalSeconds, 1)) s"; $down = $null } } elseif (-not $down) { $down = Get-Date; "lost at $down" }; Start-Sleep -Milliseconds 300 }
! Use a host behind your lab routers and switch off a link. The time contains all four phases: detect, tell, calculate, install.

== rip/spreading-distances 2 | powershell | Watch it count to infinity
> $a = 1; $b = 2; while ($a -lt 16) { $a = $b + 1; $b = [math]::Min($a + 1, 16); "A: $([math]::Min($a, 16))  B: $b" }
= A: 3  B: 4
= A: 5  B: 6
= A: 7  B: 8
= A: 9  B: 10
= A: 11  B: 12
= A: 13  B: 14
= A: 15  B: 16
= A: 16  B: 16
! Each router trusts the other’s old information. Without split horizon this takes many exchanges, every 30 seconds one more.

== eigrp/metric-and-successors 1 | powershell | Calculate the metric
> $bw = 100000; $delay = 5100
> 256 * ([math]::Floor(10000000 / $bw) + $delay / 10)
= 156160
! The slowest link is 100 Mbit/s, all delays together are 5,100 microseconds. The result must match the value in `show ip route`.

== ospf-basics/hello-and-adjacency 1 | wireshark:ospf-hello | From stranger to partner
> ospf.hello.active_neighbor
= 8
! In these packets a router lists whom it has already heard. If you find your own name in there, the greeting has worked in both directions.

== ospf-basics/hello-and-adjacency 2 | wireshark:ospf-hello | Who does not fit?
> ospf.hello.hello_interval == 10
= 8
> ospf.hello.hello_interval != 10
= 8
! Two routers greet every 10 seconds, one every 5. With different values they never become neighbours, and no error message appears.

== ospf-basics/spf-and-cost 3 | powershell | Cost, old and new
> foreach ($m in 10, 100, 1000, 10000) { "$m Mbit/s: default $([math]::Max(1, [math]::Floor(100 / $m)))  with reference 100000: $(100000 / $m)" }
= 10 Mbit/s: default 10  with reference 100000: 10000
= 100 Mbit/s: default 1  with reference 100000: 1000
= 1000 Mbit/s: default 1  with reference 100000: 100
= 10000 Mbit/s: default 1  with reference 100000: 10
! With the old reference, everything from 100 Mbit/s costs 1. OSPF then regards a fast and a very fast line as equal.

== ospf-areas/areas-and-abrs 2 | wireshark:ospf-hello | Which area is it?
> ospf.area_id == 0.0.0.0
= 16
! All 16 hellos belong to area 0. If the area IDs on both sides differed, they would ignore each other.

== ospf-troubleshooting/stuck-states 3 | powershell | Test the MTU between two routers
> foreach ($s in 1400, 1472, 1473) { "$s  $((ping -f -l $s -n 1 10.0.2.20) -match 'TTL=' | Measure-Object | Select-Object -ExpandProperty Count)" }
! 1 means that this size gets through. Hellos are small and always pass. The database description fills the packet, which is why the state stops at *ExStart*.

== ospf-troubleshooting/dr-and-segments 1 | wireshark:ospf-hello | Who is the speaker?
> ospf.hello.designated_router
= 16
> ospf.hello.router_priority
= 16
! Open *OSPF Hello Packet*. Designated router, backup and priority are in it. 0 as priority means: “do not elect me”.

== bgp-basics/as-and-policy 3 | powershell | Which networks do you cross?
> $ip = @(Resolve-DnsName example.com -Type A)[0].IPAddress
> (Invoke-RestMethod "https://stat.ripe.net/data/network-info/data.json?resource=$ip").data
! The answer names the prefix and the AS that announces it. The site belongs to RIPE, the European registry for addresses.

== bgp-basics/sessions-and-prefixes 3 | powershell | How does the world see a prefix?
> (Invoke-RestMethod 'https://stat.ripe.net/data/routing-status/data.json?resource=193.0.0.0/21').data.visibility.v4
! Number of observing routers, and how many of them see the prefix. If few see yours, you have a problem that you do not notice from inside.

== bgp-path-selection/leaks-hijacks-rpki 2 | powershell | Check a signature
> (Invoke-RestMethod 'https://stat.ripe.net/data/rpki-validation/data.json?resource=3333&prefix=193.0.0.0/21').data.status
! *valid*: this AS may announce the prefix. Change 3333 to another number, and the answer is *invalid_asn*.

== redistribution/tagging-and-choice 2 | powershell | Compare before and after
> Get-Content routes-before.txt | Where-Object { $_ -match '^O E2' } | Measure-Object -Line
> Compare-Object (Get-Content routes-before.txt) (Get-Content routes-after.txt)
! Save `show ip route` twice as text. External routes that suddenly come from the other side are the first sign of a loop.

== isis/levels-and-net 3 | powershell | From IP address to NET
> $ip = '10.0.0.7'
> $d = -join ($ip.Split('.') | ForEach-Object { $_.PadLeft(3, '0') })
> "49.0001.$($d.Substring(0, 4)).$($d.Substring(4, 4)).$($d.Substring(8, 4)).00"
= 49.0001.0100.0000.0007.00
! Fill each octet up to three digits, then cut the twelve digits into three groups of four. So every router gets a unique name out of its loopback address.

== isis/levels-and-net 2 | wireshark | Really no IP
Record on your own lab link between two IS-IS routers.
> isis
> isis.hello
! Look between Ethernet and IS-IS: there is no IP header. Without such a lab, the result is empty, since home networks do not use this protocol.

== ospf-neighbours/neighbour-states 2 | wireshark:ospf-hello | Which packet type is it?
> ospf.msg == 1
= 16
> ospf.msg > 1
= 0
! All 16 packets are hellos. In this capture nobody gets as far as the table of contents, which would be type 2: the timers do not match.

== ospf-networks/dr-election 1 | powershell | How much does a DR save?
> foreach ($n in 2, 4, 6, 10, 20) { "$n routers: $($n * ($n - 1) / 2) pairs, with DR $(2 * ($n - 2) + 1)" }
= 2 routers: 1 pairs, with DR 1
= 4 routers: 6 pairs, with DR 5
= 6 routers: 15 pairs, with DR 9
= 10 routers: 45 pairs, with DR 17
= 20 routers: 190 pairs, with DR 37
! With two routers there is nothing to save. This is why a cable between two routers is set to point-to-point.

== ospf-configuration/single-area 2 | powershell | Which addresses does a wildcard mask catch?
> $net = [int[]]'10.0.12.0'.Split('.'); $wild = [int[]]'0.0.0.3'.Split('.')
> foreach ($ip in '10.0.12.1', '10.0.12.2', '10.0.12.5') { $b = [int[]]$ip.Split('.'); "$ip  $(-not (0..3 | Where-Object { ($b[$_] -bor $wild[$_]) -ne ($net[$_] -bor $wild[$_]) }))" }
= 10.0.12.1  True
= 10.0.12.2  True
= 10.0.12.5  False
! The router does the same with the address of each interface. `True` means: this interface takes part in OSPF.


== bgp-basics/next-hop-and-reflectors 3 | powershell | How many sessions?
> foreach ($n in 5, 10, 50) { "$n routers: full mesh $($n * ($n - 1) / 2), two reflectors $(2 * ($n - 2) + 1)" }
= 5 routers: full mesh 10, two reflectors 7
= 10 routers: full mesh 45, two reflectors 17
= 50 routers: full mesh 1225, two reflectors 97
! The same formula as for the DR in OSPF: two speakers who know each other, and everyone else talks to both.

== bgp-security/prefix-filters 1 | powershell | Does the length pass the filter?
> foreach ($p in '203.0.113.0/24', '203.0.113.128/25', '0.0.0.0/0') { $len = [int]$p.Split('/')[1]; "$p  $($len -ge 8 -and $len -le 24)" }
= 203.0.113.0/24  True
= 203.0.113.128/25  False
= 0.0.0.0/0  False
! This is the line `WORLD` from the lesson: `ge 8 le 24`. A default route from a stranger does not pass either.


== bgp-path-selection/attributes-in-order 1 | powershell | Who wins at which step?
> $paths = [pscustomobject]@{ Name = 'A'; LocPrf = 100; AS = '64501 64510' }, [pscustomobject]@{ Name = 'B'; LocPrf = 200; AS = '64502 64505 64507 64510' }
> ($paths | Sort-Object @{ e = 'LocPrf'; Descending = $true }, @{ e = { $_.AS.Split(' ').Count } })[0].Name
= B
! Sorting works like BGP: first by local preference, and only if this is equal by path length. Set both LocPrf values to 100, and A comes first.


== fast-convergence/bfd-and-timers 2 | powershell | Which setting stays below one second?
> foreach ($s in @(50, 3), @(300, 3), @(500, 4)) { "$($s[0]) ms x $($s[1]) = $($s[0] * $s[1]) ms" }
= 50 ms x 3 = 150 ms
= 300 ms x 3 = 900 ms
= 500 ms x 4 = 2000 ms
! Detection alone. Announcing, calculating and installing come on top of this, so 900 ms is already tight for a target of one second.

== multicast-routing/from-igmp-to-trees 1 | powershell | Which groups has your PC joined?
> netsh interface ipv4 show joins
! 224.0.0.1 is “all hosts” and always present. 224.0.0.251 and 239.255.255.250 come from the search for printers and media devices. With a multicast player running, its group appears here.

== multicast-routing/rpf-and-faults 3 | wireshark | Which streams die at the first router?
> ip.dst == 224.0.0.0/4 && ip.ttl == 1
> ip.dst == 239.0.0.0/8
! Addresses 224.0.0.x always stay in the subnet, this is intended. For your own streams from 239.0.0.0/8, however, the TTL must be larger than the number of routers on the way.

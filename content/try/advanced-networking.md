== qos/classification-queuing 2 | wireshark:fragments | Who may go first?
> ip.dsfield.dscp == 46
= 6
> ip.dsfield.dscp == 0
= 8
! Only the voice packets are marked. The pings travel in the ordinary class. If a queue forms, the switch reads exactly this field.

== qos/classification-queuing 5 | powershell | How many calls fit?
> $line = 10e6; [math]::Floor($line / 3 / 80000)
= 41
! A third of 10 Mbit/s is enough for 41 calls of 80 kbit/s. If more are allowed in, all of them become bad.

== qos/classification-queuing 3 | powershell | Does Windows mark anything?
> Get-NetQosPolicy
> New-NetQosPolicy -Name 'NETLAB test' -IPDstPortMatchCondition 5005 -DSCPAction 46 -PolicyStore ActiveStore
> Remove-NetQosPolicy -Name 'NETLAB test' -PolicyStore ActiveStore -Confirm:$false
! As administrator. Whether the mark survives is decided by the switch at the trust boundary. You can check it with Wireshark on the other side.

== qos/shaping-policing 2 | powershell | How long does the bucket last?
> $bucket = 2MB * 8; $in = 1e9; $out = 200e6
> "$([math]::Round($bucket / ($in - $out) * 1000, 1)) ms"
= 21 ms
! A buffer of 2 MB is full after 21 ms if gigabit comes in and only 200 Mbit/s may go out. After that, the provider discards blindly.

== qos/designing-classes 2 | powershell | Calculate the voice class
> $calls = 30; $bytes = 160 + 12 + 8 + 20
> "$($bytes * 8 * 50 / 1000) kbit/s per call, $($calls * $bytes * 8 * 50 / 1e6) Mbit/s for $calls calls"
= 80 kbit/s per call, 2.4 Mbit/s for 30 calls
! Insert your own number of simultaneous calls. With G.729, only 20 bytes of voice are left instead of 160: a call then needs 24 kbit/s.

== qos-shaping/aqm-and-path 1 | powershell | Measure your own bufferbloat
> $r = Test-Connection 9.9.9.9 -Count 10; 'Empty: {0:n0} ms' -f ($r | Measure-Object -Average -Property ($r[0].PSObject.Properties.Name -match '^(Latency|ResponseTime)$')[0]).Average
! Now start a large upload, for example to your cloud drive, and repeat the command. Under 30 ms more is very good; more than 200 ms more means that calls will suffer during every upload.

== mpls/labels-lsp 4 | powershell | Take a label apart
> $v = 0x0012D140
> "label $($v -shr 12)  class $(($v -shr 9) -band 7)  bottom $(($v -shr 8) -band 1)  ttl $($v -band 255)"
= label 301  class 0  bottom 1  ttl 64
! 32 bits: label 301, bottom of the stack, TTL 64. Now you can read an MPLS header with nothing but arithmetic.

== mpls-vpn/segment-routing 2 | powershell | Read a list of segments
> $names = @{ 16001 = 'PE1'; 16003 = 'P3'; 16004 = 'PE4' }
> 0x03E83000, 0x03E84100 | ForEach-Object { $l = $_ -shr 12; "$l $($names[$l]) last=$(($_ -shr 8) -band 1)" }
= 16003 P3 last=0
= 16004 PE4 last=1
! Each number is one label entry of 32 bits, without the TTL. The upper 20 bits are the label, and bit 8 says whether it is the last one. First to P3, then to PE4.

== sd-wan/overlay-selection 2 | powershell | Which line is better right now?
> $lines = @{ n = 'mpls'; loss = 0; ms = 40 }, @{ n = 'fibre'; loss = 0.2; ms = 18 }, @{ n = 'lte'; loss = 2.5; ms = 55 }
> ($lines | Where-Object { $_.loss -lt 1 -and $_.ms -lt 150 } | Sort-Object { $_.ms } | Select-Object -First 1).n
= fibre
! First sort out who breaks the limits, then take the fastest. An SD-WAN device decides like this several times a minute.

== sd-wan/migration-mpls 1 | powershell | Do the sums honestly
> $mpls = 600 * 36; $sdwan = (80 + 60) * 36 + 1500 + 45 * 36
> "MPLS $mpls, SD-WAN $sdwan, saving $($mpls - $sdwan) in three years"
= MPLS 21600, SD-WAN 8160, saving 13440 in three years
! 80 for fibre, 60 for the second line, 45 for licences a month, 1,500 for device and installation. Enter your own offers.

== vxlan-evpn/vxlan 2 | wireshark:overlay | Ethernet in UDP
> vxlan
= 7
> vxlan.vni == 10200
= 1
! Open packet 7: Ethernet, IP, UDP, VXLAN, and then once more Ethernet, IP, UDP. A complete frame travels as the content of another one.

== vxlan-evpn/vxlan 3 | powershell | Which MTU does the underlay need?
> $inner = 1500; $inner + 14 + 8 + 8 + 20
> 14 + 20 + 8 + 8
= 1550
= 50
! 1,550 for the IP MTU of the network below, and 50 bytes in front of each inner frame. With one VLAN tag more, add 4.

== datacenter-fabrics/clos-ecmp 3 | powershell | Distribute connections
> 1..1000 | ForEach-Object { "10.0.0.5:$(50000 + $_)>10.0.9.9:443".GetHashCode() -band 3 } | Group-Object | Sort-Object Name | Format-Table Name, Count
! Roughly 250 each, but never exactly. The values change with every new session, because PowerShell 7 uses a random starting value. One connection always stays on one path.

== datacenter-fabrics/sizing 1 | powershell | Leaves, spines, ratio
> $servers = 400; $leaf = 48; $up = 4 * 100; $down = 48 * 25
> "leaves $([math]::Ceiling($servers * 2 / $leaf)), oversubscription $($down / $up) : 1"
= leaves 17, oversubscription 3 : 1
! Each server on two leaves: 17, so in practice 18, because leaves come in pairs. 3 to 1 is a common value.

== cloud-networking/vpc 3 | powershell | “The instance does not answer”
> $h = '203.0.113.10'
> Test-NetConnection $h -Port 443 | Format-List RemoteAddress, TcpTestSucceeded
! Insert your own instance. Timeout points to route, security group or ACL. An immediate refusal means that the packet arrived and no program is listening.

== cloud-networking/hybrid 3 | powershell | Check for overlaps before you click
> function Span($c) { $n, $p = $c.Split('/'); $b = ([ipaddress]$n).GetAddressBytes(); [array]::Reverse($b); $s = [BitConverter]::ToUInt32($b, 0); $s; $s + [math]::Pow(2, 32 - $p) - 1 }
> $office = Span '10.0.0.0/16'; $cloud = Span '10.0.128.0/20'; ($office[0] -le $cloud[1]) -and ($cloud[0] -le $office[1])
= True
! *True* means conflict: neither peering nor VPN will work properly. Ten seconds now, or a renumbering later.

== cloud-networking/hybrid 4 | powershell | DNS across both worlds
> Get-DnsClientNrptPolicy
> Resolve-DnsName db.internal.example -Server 10.0.0.2
! The first command shows which names your PC sends to which DNS server. The second asks the cloud resolver directly. Use your own values.

== cloud-networking/reachability 1 | powershell | Six subnets from one block
> $plan = [ordered]@{ 'public-a' = '10.60.0.0/24'; 'public-b' = '10.60.1.0/24'; 'app-a' = '10.60.10.0/23'; 'app-b' = '10.60.12.0/23'; 'db-a' = '10.60.20.0/24'; 'db-b' = '10.60.21.0/24' }
> $plan.Keys | ForEach-Object { $p = [int]$plan[$_].Split('/')[1]; '{0,-9} {1,-14} {2} usable' -f $_, $plan[$_], ([math]::Pow(2, 32 - $p) - 5) }
= public-a  10.60.0.0/24   251 usable
= public-b  10.60.1.0/24   251 usable
= app-a     10.60.10.0/23  507 usable
= app-b     10.60.12.0/23  507 usable
= db-a      10.60.20.0/24  251 usable
= db-b      10.60.21.0/24  251 usable
! AWS and Azure reserve five addresses in each subnet. Change the plan for your own example and keep gaps for later.

== cloud-networking/reachability 4 | powershell | Filter a flow log
> $log = '203.0.113.50 10.60.0.15 443 ACCEPT', '10.60.0.15 10.60.10.27 8080 REJECT', '10.60.0.15 10.60.12.40 8080 REJECT'
> $log | ForEach-Object { $s, $d, $p, $a = $_.Split(' '); [pscustomobject]@{ Source = $s; Port = $p; Action = $a } } | Where-Object Action -eq 'REJECT' | Group-Object Source, Port | ForEach-Object { "$($_.Count)x $($_.Name)" }
= 2x 10.60.0.15, 8080
! Group instead of reading line by line: one source, one port, twice. That is one cause and not two.

== cloud-connectivity/hubs-endpoints 3 | powershell | What does the traffic cost?
> $gb = 20000; $internet = 0.08; $nat = 0.045
> "Internet: $($gb * $internet) EUR, through NAT as well: $($gb * ($internet + $nat)) EUR"
= Internet: 1600 EUR, through NAT as well: 2500 EUR
! Insert the current prices of your provider. The order of magnitude shows at once whether the design has to be changed.

== sdn/planes 2 | powershell | A flow table in four lines
> $flows = @{ prio = 100; dst = '10.0.0.3'; port = 80; act = 'output:2' }, @{ prio = 10; dst = '10.0.0.3'; port = 0; act = 'drop' }
> function Decide($d, $p) { ($flows | Where-Object { $_.dst -eq $d -and ($_.port -eq 0 -or $_.port -eq $p) } | Sort-Object { -$_.prio } | Select-Object -First 1).act }
> Decide 10.0.0.3 80; Decide 10.0.0.3 22
= output:2
= drop
! Port 80 goes out of port 2, everything else to this host is dropped. A real switch does it the same way, only a billion times a second.

== sdn/controller-failure 3 | powershell | Who has the majority?
> foreach ($n in 2, 3, 4, 5) { $m = [math]::Floor($n / 2) + 1; "$n controllers: majority $m, may fail: $($n - $m)" }
= 2 controllers: majority 2, may fail: 0
= 3 controllers: majority 2, may fail: 1
= 4 controllers: majority 3, may fail: 1
= 5 controllers: majority 3, may fail: 2
! Two tolerate no failure at all, and four no more than three. That is why there are three or five.

== network-automation/data-apis 1 | powershell | From text to data
> $v = '{"vlans":[{"id":10,"name":"staff"},{"id":20,"name":"guest"}]}' | ConvertFrom-Json
> $v.vlans | Where-Object id -gt 10 | ForEach-Object name
= guest
! JSON becomes objects with fields. You ask for *name*, without counting columns or cutting text.

== network-automation/data-apis 2 | powershell | REST in one minute
> Invoke-RestMethod https://jsonplaceholder.typicode.com/users/1 | Select-Object id, name, email
> Invoke-RestMethod https://jsonplaceholder.typicode.com/posts -Method Post -ContentType 'application/json' -Body (@{ title = 'VLAN 20' } | ConvertTo-Json)
! GET reads, POST creates. The site is a free practice API with invented data, and nothing is really stored. Network controllers work in the same way.

== network-automation/data-apis 5 | powershell | Begin with reading
> $hosts = '192.168.1.1', '192.168.1.2'
> $hosts | ForEach-Object { [pscustomobject]@{ Host = $_; Ping = Test-Connection $_ -Count 1 -Quiet; SSH = (Test-NetConnection $_ -Port 22 -WarningAction SilentlyContinue).TcpTestSucceeded } } | Export-Csv inventory.csv -NoTypeInformation
! An inventory without any risk. Replace the list by `Get-Content hosts.txt`, and it works for 200 devices.

== network-automation/yang-netconf 1 | powershell | Why text is a bad source
> $old = 'Gi1/0/1 connected 10 a-full a-1000'; $new = 'Gi1/0/1 up 10 1000 full'
> $old, $new | ForEach-Object { "speed: $($_.Split(' ')[4])" }
> ('{"name":"Gi1/0/1","speed":1000}' | ConvertFrom-Json).speed
= speed: a-1000
= speed: full
= 1000
! The script always takes the fifth column. After the update it reads nonsense without any error message. The field with a name still fits.

== automation-practice/python-practice 1 | powershell | The same plan in PowerShell
> $want = @{ 10 = 'staff'; 20 = 'voice'; 40 = 'cameras' }; $have = @{ 10 = 'staff'; 20 = 'telephones'; 30 = 'lab' }
> $want.Keys | Sort-Object | Where-Object { $have[$_] -ne $want[$_] } | ForEach-Object { "vlan $_; name $($want[$_])" }
> "not in the plan: $($have.Keys | Where-Object { -not $want.ContainsKey($_) })"
= vlan 20; name voice
= vlan 40; name cameras
= not in the plan: 30
! This is the result for acc-03. Nothing has been changed, you have only compared two lists.

== automation-practice/ansible-practice 2 | powershell | Fill a template
> $t = "hostname NAME`ninterface gi1/0/1`n switchport access vlan USERS"
> @{ name = 'acc-01'; vlan = 110 }, @{ name = 'acc-02'; vlan = 120 } | ForEach-Object { $t.Replace('NAME', $_.name).Replace('USERS', $_.vlan) }
= hostname acc-01
= interface gi1/0/1
=  switchport access vlan 110
= hostname acc-02
= interface gi1/0/1
=  switchport access vlan 120
! One text, two results. Add a third device: only one more line of data is needed.

== network-automation/source-of-truth 4 | powershell | Find drift
> $target = 'vlan 10', 'vlan 20', 'ntp server 10.0.0.1'; $actual = 'vlan 10', 'vlan 30', 'ntp server 10.0.0.1'
> Compare-Object $target $actual | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" }
= => vlan 30
= <= vlan 20
! `=>` stands only on the device, `<=` only in the plan. Now a human has to decide which side is right.

== linux-networking/namespaces 1 | powershell | A namespace in WSL
> wsl --list --verbose
> wsl -u root -- ip netns add web
> wsl -u root -- ip netns exec web ip -br addr
> wsl -u root -- ip netns del web
! In the namespace there is only `lo`, and it is switched off. If `wsl` is missing: `wsl --install` in a PowerShell with administrator rights, then restart.

== linux-networking/bridge-nat 1 | powershell | Does this computer forward?
> Get-NetIPInterface -AddressFamily IPv4 | Format-Table InterfaceAlias, Forwarding, NlMtu
> wsl -- cat /proc/sys/net/ipv4/ip_forward
! Windows has the same switch as Linux, per interface. *Disabled* and 0 are the normal case: a PC is not a router. With Docker running, you find 1 on Linux.

== container-networking/docker-practice 3 | powershell | Which ranges does Docker use?
> docker network ls -q | ForEach-Object { docker network inspect $_ --format '{{.Name}} {{range .IPAM.Config}}{{.Subnet}}{{end}}' }
> Find-NetRoute -RemoteIPAddress 172.20.4.17 | Select-Object InterfaceAlias, NextHop
! Compare the first list with the address plan of your company. The second command shows where your PC would send a packet for this address.

== kubernetes-networking/policies-ingress 1 | powershell | A service without endpoints
> kubectl create deployment api --image=nginx
> kubectl expose deployment api --port 80 --target-port 8080
> kubectl get endpoints api
> kubectl set selector service api app=typo; kubectl get endpoints api
> kubectl delete service,deployment api
! You need a practice cluster, for example the one in Docker Desktop. First there is an endpoint with the wrong port (nginx listens on 80): refused. With the wrong selector the list is empty.

== network-change/planning 2 | powershell | When do I have to turn back?
> $end = [datetime]'2026-05-08 02:00'; $back = 45; $test = 30
> ($end - (New-TimeSpan -Minutes ($back + $test))).ToString('HH:mm')
= 00:45
! Write this time in large figures on the plan. Whoever decides only when they are tired decides to go on.

== network-change/execution 1 | powershell | Before and after on your own PC
> $before = Get-NetRoute -AddressFamily IPv4 | ForEach-Object { "$($_.DestinationPrefix) $($_.NextHop)" }
> Write-Host 'Now connect or disconnect your VPN, then press Enter'; $null = Read-Host
> $after = Get-NetRoute -AddressFamily IPv4 | ForEach-Object { "$($_.DestinationPrefix) $($_.NextHop)" }; Compare-Object $before $after
! Only the differences appear: `=>` is new, `<=` has disappeared. An empty result means that nothing has changed.

== container-networking/bridges-namespaces 1 | powershell | Virtual switches on your PC
> Get-NetAdapter -IncludeHidden | Where-Object InterfaceDescription -match 'Hyper-V|vEthernet|VirtualBox|VMware' | Format-Table Name, InterfaceDescription, Status
> docker network ls
! After installing Docker Desktop, WSL or VirtualBox, you find additional cards here. The second command shows the networks of the containers.

== container-networking/bridges-namespaces 3 | powershell | Which ports has Docker published?
> docker ps --format 'table {{.Names}}\t{{.Ports}}'
> Get-NetTCPConnection -State Listen | Where-Object LocalPort -eq 8080
! *0.0.0.0:8080* is open to the network, *127.0.0.1:8080* only to you. For practice, the second one is enough.

== resilience-capstone/availability 2 | powershell | In series
> $a = 0.999 * 0.995 * 0.999
> "$([math]::Round($a * 100, 2)) %, $([math]::Round((1 - $a) * 8760)) hours a year"
= 99.3 %, 61 hours a year
! Three good parts in a row, and yet more than two days of failure per year. The chain is weaker than its weakest link.

== resilience-capstone/availability 3 | powershell | In parallel
> $a = 1 - [math]::Pow(1 - 0.995, 2)
> "$([math]::Round($a * 100, 4)) %, $([math]::Round((1 - $a) * 8760 * 60)) minutes a year"
= 99.9975 %, 13 minutes a year
! From 44 hours to 13 minutes, but only if both lines do not share the same trench.

== resilience-capstone/failure-domains 3 | powershell | Evaluate a game day
> $log = 'True', 'True', 'False', 'False', 'False', 'True'; $step = 0.5
> "interruption: $(@($log | Where-Object { $_ -eq 'False' }).Count * $step) s"
= interruption: 1.5 s
! Take the log from the switchover test in the routing module. Write your expectation down first: only the difference teaches you something.

== resilience-capstone/dossier 2 | powershell | An alarm for the reserve
> $expected = @{ R1 = 2; B1 = 2; B2 = 2; B3 = 2; R2 = 2 }; $now = @{ R1 = 2; B1 = 2; B2 = 1; B3 = 1; R2 = 2 }
> $expected.Keys | Sort-Object | Where-Object { $now[$_] -lt $expected[$_] } | ForEach-Object { "$_ has $($now[$_]) of $($expected[$_]) neighbours" }
= B2 has 1 of 2 neighbours
= B3 has 1 of 2 neighbours
! Both report the same line: B2–B3 is dead. All sites can still be reached, and that is exactly why you need this alarm.

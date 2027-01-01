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

== network-automation/source-of-truth 4 | powershell | Find drift
> $target = 'vlan 10', 'vlan 20', 'ntp server 10.0.0.1'; $actual = 'vlan 10', 'vlan 30', 'ntp server 10.0.0.1'
> Compare-Object $target $actual | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" }
= => vlan 30
= <= vlan 20
! `=>` stands only on the device, `<=` only in the plan. Now a human has to decide which side is right.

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

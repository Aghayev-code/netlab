== method/problem-definition 1 | powershell | Replace “slow” by a number
> 1..5 | ForEach-Object { [math]::Round((Measure-Command { Invoke-WebRequest https://example.com -UseBasicParsing }).TotalMilliseconds) }
! Five values in milliseconds. Now you can say “normally 200, since this morning 4,000”. With that, others can work.

== method/problem-definition 3 | wireshark:three-answers | Observation or interpretation?
> tcp.stream == 1
= 2
> tcp.stream == 2
= 4
! “The server is down” would be wrong for the first one: it answered with RST, so it is running. For the second one you may only say: no answer has arrived.

== method/hypotheses-change 3 | powershell | Save the initial state
> Get-NetIPConfiguration -Detailed | Out-File before.txt
> Get-NetIPConfiguration -Detailed | Out-File after.txt; Compare-Object (Get-Content before.txt) (Get-Content after.txt)
! The first line before your change, the second one after it. The difference shows what you really changed.

== documentation-baseline/know-before 3 | powershell | Who lives in this network?
> Get-NetIPConfiguration | Format-List InterfaceAlias, IPv4Address, IPv4DefaultGateway, DNSServer
> Get-NetNeighbor -AddressFamily IPv4 | Where-Object State -in 'Reachable','Stale' | Sort-Object IPAddress | Format-Table IPAddress, LinkLayerAddress
! Two commands and you already have the first box of your diagram: your network, its gateway, and the neighbours that have spoken to you.

== documentation-baseline/baseline-values 2 | powershell | 55 % at three in the morning
> $past = 4, 6, 3, 7, 5, 2, 6, 5, 4, 8; $now = 55
> $m = ($past | Measure-Object -Average).Average; $max = ($past | Measure-Object -Maximum).Maximum
> "usual $m, highest $max, today $now : $([math]::Round($now / $m, 1)) times the usual value"
= usual 5, highest 8, today 55 : 11 times the usual value
! An alarm at 80 % would remain silent here. Compared with the last ten nights, the value is striking.

== documentation-baseline/baseline-values 3 | powershell | What is new since the baseline?
> $then = '10.40.0.0/16 via 10.255.0.2', '10.50.0.0/16 via 10.255.0.6'
> $today = '10.40.0.0/16 via 10.255.0.2', '10.40.0.0/24 via 10.255.0.9', '10.50.0.0/16 via 10.255.0.6'
> Compare-Object $then $today | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" }
= => 10.40.0.0/24 via 10.255.0.9
! The arrow to the right means: only present today. Replace both lists by `Get-Content` of two saved files.

== tools-connectivity/ping-options 1 | powershell | A long ping with time stamps
> ping -t 9.9.9.9 | ForEach-Object { "$(Get-Date -Format HH:mm:ss)  $_" } | Tee-Object pinglog.txt
! Leave it running over lunch. Then look for gaps: `Select-String -Path pinglog.txt -NotMatch 'TTL='`. Stop with Ctrl+C.

== tools-connectivity/ping-options 3 | powershell | Ping green, service dead
> Test-NetConnection example.com -Port 81 -WarningAction SilentlyContinue | Format-List PingSucceeded, TcpTestSucceeded
! The host lives, but nobody opens on port 81. Both values together say more than each one alone.

== tools-connectivity/ping-patterns 1 | powershell | How many pings are enough?
> foreach ($n in 4, 20, 100, 500) { "$n pings: $([math]::Round([math]::Pow(0.97, $n) * 100, 1)) % see no loss" }
= 4 pings: 88.5 % see no loss
= 20 pings: 54.4 % see no loss
= 100 pings: 4.8 % see no loss
= 500 pings: 0 % see no loss
! For a line that loses 3 %. Change 0.97 to 0.999: how many do you need for a loss of one in a thousand?

== tools-connectivity/ping-patterns 2 | powershell | Mean, median and the bad five percent
> $ms = @(14) * 60 + @(16) * 32 + @(560) * 8 | Sort-Object
> "mean $(($ms | Measure-Object -Average).Average)"
> "median $($ms[49])   95 % $($ms[94])"
= mean 58.32
= median 14   95 % 560
! A mean of 58 ms, although no packet ever needed 58 ms. With real values: `$ms = (Test-Connection 9.9.9.9 -Count 100).ResponseTime | Sort-Object`.

== tools-connectivity/path-and-ports 1 | powershell | Loss, station by station
> pathping -n -q 20 9.9.9.9
! It takes about a minute. Loss at one station that disappears behind it is harmless. Only loss that continues to the end counts.

== tools-path/port-tests 2 | powershell | Name, connection, TLS, first byte
> curl.exe -s -o NUL -w "name %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first byte %{time_starttransfer}  status %{http_code}\n" https://example.com/
! Five answers from one line, without a capture. The largest jump between two values is where the time goes. Repeat it three times.

== tools-path/port-tests 1 | wireshark:four-tickets | Refused or silent?
> tcp.flags.reset == 1
= 3
> tcp.flags.syn == 1 and tcp.flags.ack == 0 and tcp.dstport == 443
= 4
! Three clear refusals from port 8443: the host is there, the service is not. And four attempts at port 443 without a single answer: filtered.

== tools-host/windows-tools 1 | powershell | Sixty seconds, one script
> Get-NetAdapter | Where-Object Status -eq Up | Format-Table Name, LinkSpeed
> Get-NetIPConfiguration
> Test-NetConnection 9.9.9.9 | Format-List PingSucceeded
> Resolve-DnsName example.com -Type A
! Save it as quickcheck.ps1. The first empty or red result is where you begin.

== tools-host/windows-tools 4 | powershell | Public or private?
> Get-NetConnectionProfile | Format-Table Name, NetworkCategory, IPv4Connectivity
! *Public* blocks shares and ping. At home, an administrator can change it: `Set-NetConnectionProfile -Name "…" -NetworkCategory Private`.

== tools-host/linux-and-local 1 | powershell | Is it only this PC?
> Select-String -Path $env:SystemRoot\System32\drivers\etc\hosts -Pattern '^\s*\d'
> netsh winhttp show proxy
> Get-NetFirewallRule -Direction Outbound -Action Block -Enabled True | Format-Table DisplayName
! Hosts file, proxy, blocking rules: three local causes that nobody suspects. In most cases, all three are empty.

== tools-host/linux-and-local 2 | wireshark:wrong-mask | The mask trap, recorded
> arp and frame.time_relative > 4
= 4
! Four questions, one per second, no answer. The PC looks for a remote host in its own LAN. The user says: “Only *some* servers do not work.”

== tools-linux/linux-set 1 | powershell | Who is only listening to itself?
> Get-NetTCPConnection -State Listen | Sort-Object LocalPort | Select-Object LocalAddress, LocalPort, @{ n = 'Program'; e = { (Get-Process -Id $_.OwningProcess).ProcessName } } -Unique
! The Windows counterpart of `ss -tlnp`. Lines with 127.0.0.1 cannot be reached from outside, whatever the firewall says.

== tools-linux/logs-and-capture 1 | powershell | The same question to two servers
> foreach ($s in '1.1.1.1', '9.9.9.9') { "$s : $((Resolve-DnsName example.com -Type A -Server $s).IPAddress -join ', ')" }
! Inside a company, put head office and branch here instead. Different answers mean: one of them has old data.

== tools-linux/logs-and-capture 3 | wireshark:four-tickets | The filter before the recording
> ip.addr == 192.168.1.14
= 16
> ip.addr == 192.168.1.14 and tcp.port == 443
= 4
! With `host 192.168.1.14` as capture filter, 16 of 42 packets would have been written, and not one of anybody else.

== layer1-2-cases/intermittent-links 2 | powershell | Look for the rhythm
> Get-WinEvent -FilterHashtable @{LogName='System'; StartTime=(Get-Date).AddDays(-7)} | Where-Object Message -match 'network link|disconnected' | Group-Object { $_.TimeCreated.Hour } | Sort-Object { [int]$_.Name } | Format-Table Name, Count
! Failures by hour. An accumulation at 12 or at 17 points to people, machines or the sun. An even distribution points to a part.

== layer1-2-cases/intermittent-links 1 | wireshark:poll-and-log | A port that flaps
> syslog.msg contains "UPDOWN"
= 3
! Down, up, down in 31 seconds, always Gi1/0/9. The switch wrote it down while everybody was looking elsewhere.

== layer1-2-cases/vlan-loop-cases 2 | wireshark:root-change | Trouble at layer 2 leaves traces
> stp.flags.tc == 1
= 5
! Topology changes in the middle of the working day are a warning sign. Look at which port they came in.

== layer3-cases/one-way 1 | wireshark:two-networks | Which journey failed?
> icmp.type == 8 and ip.dst == 10.9.9.9
= 8
> icmp.type == 0
= 6
! For 10.0.2.20 there are replies, for 10.9.9.9 there are only requests and, at the end, an error report. So the way there is broken, not the way back.

== layer3-cases/one-way 3 | powershell | Before and after
> Get-NetRoute -AddressFamily IPv4 | Format-Table DestinationPrefix, NextHop -AutoSize | Out-File routes-good.txt
> Compare-Object (Get-Content routes-good.txt) (Get-NetRoute -AddressFamily IPv4 | Format-Table DestinationPrefix, NextHop -AutoSize | Out-String -Stream)
! Run the first line today, while everything works. The second one is for the day when it no longer does.

== layer3-cases/mtu-cases 1 | wireshark:stuck-upload | Small works, large hangs
> frame.len > 1500
= 8
> icmp
= 4
! No large packet is ever acknowledged, all pings are answered. This contrast is the signature of an MTU fault.

== layer3-cases/mtu-cases 2 | powershell | Find the limit automatically
> $lo = 1200; $hi = 1472; while ($lo -lt $hi) { $m = [math]::Ceiling(($lo + $hi) / 2); if ((ping -f -l $m -n 1 9.9.9.9) -match 'TTL=') { $lo = $m } else { $hi = $m - 1 } }; "MTU of the path: $($lo + 28)"
! It halves the range each time and needs about nine pings. 1500 is normal, 1492 is typical for PPPoE, and less points to a tunnel.

== service-cases/internet-is-down 1 | powershell | Three tests, one minute
> $gw = @(Get-NetRoute 0.0.0.0/0 | Sort-Object RouteMetric)[0].NextHop
> "gateway $(Test-Connection $gw -Count 1 -Quiet)  internet $(Test-Connection 9.9.9.9 -Count 1 -Quiet)  dns $([bool](Resolve-DnsName example.com -Type A -ErrorAction SilentlyContinue))"
! One line for the telephone hotline. True-True-False means DNS, True-False-False the line, three times False your own PC or the LAN.

== service-cases/hidden-dependencies 1 | powershell | Is it the clock?
> w32tm /stripchart /computer:time.windows.com /samples:1 /dataonly
> Get-Service w32time, Dnscache, Netlogon | Format-Table Name, Status
! More than 300 seconds of deviation, and every login in a domain fails with misleading messages. This check takes five seconds.

== performance-cases/four-causes 2 | powershell | What is possible at most?
> $window = 64KB; $rtt = 0.040; [math]::Round($window * 8 / $rtt / 1e6, 1)
= 13.1
! 13.1 Mbit/s (with 64 KB = 65,536 bytes), regardless of the line. If you measure this value, nothing is broken: the window is the limit.

== performance-cases/four-causes 3 | wireshark:three-answers | Network, server, transfer
> tcp.stream == 0 and (tcp.flags.syn == 1 or tls.app_data)
= 5
! SYN to SYN-ACK: 30 ms, the network. Request (packet 8) to answer (packet 10): 42 ms, thus 12 ms for the server. Here nobody is slow.

== performance-cases/iperf-bufferbloat 2 | powershell | Fast and yet sluggish
> ping -n 20 9.9.9.9
! Once in peace and once while a large file is uploading. If the average rises from 15 to over 200 ms, your router has a queue that is too long.

== wireless-vpn-cases/remote-diagnosis 4 | powershell | The script for a double click
> $o = "$env:TEMP\netlab-report.txt"
> & { Get-Date; ipconfig /all; Get-NetRoute -AddressFamily IPv4; netsh wlan show interfaces; Test-NetConnection 9.9.9.9 } *>&1 | Out-File $o; Invoke-Item $o
! The user only has to send the file. It contains addresses and device names, so say what is in it beforehand.

== wireless-vpn-cases/vpn-nothing-works 1 | powershell | Three checks behind the green icon
> Find-NetRoute -RemoteIPAddress 10.1.0.20 | Format-Table InterfaceAlias, NextHop
> Test-NetConnection 10.1.0.20 -Port 443
> Resolve-DnsName intranet.firm.test
! Route, access, name. Replace the values by those of your company. The order saves you the quarrel about whose fault it is.

== intermittent-faults/time-lines 2 | powershell | Put UTC on the same line
> $log = @(@{ t = '09:19'; z = 1; e = 'first call' }, @{ t = '08:03'; z = 0; e = 'neighbours lost' }, @{ t = '09:02'; z = 1; e = 'CHG-420' })
> $log | ForEach-Object { "$(([datetime]$_.t).AddHours(1 - $_.z).ToString('HH:mm')) $($_.e)" } | Sort-Object
= 09:02 CHG-420
= 09:03 neighbours lost
= 09:19 first call
! z is the distance of each clock from UTC. Without this correction, the effect would stand an hour before its cause.

== intermittent-faults/ring-and-compare 1 | powershell | How far does the ring reach back?
> $files = 20; $mb = 100; foreach ($mbit in 1, 20, 200) { "$mbit Mbit/s: $([math]::Round($files * $mb * 8 / $mbit / 60, 1)) minutes" }
= 1 Mbit/s: 266.7 minutes
= 20 Mbit/s: 13.3 minutes
= 200 Mbit/s: 1.3 minutes
! For whole packets. If you keep only the first 96 bytes, multiply by about seven.

== intermittent-faults/ring-and-compare 3 | wireshark:two-days | Two days in one file
> dns.flags.response == 0 and ip.dst == 192.168.1.5
= 4
> dns.flags.response == 1 and ip.src == 192.168.1.5
= 2
> tcp.analysis.retransmission
= 2
! Four questions to the first name server and only two answers. One repeated packet, on the other hand, exists on both days, so it is not the difference.

== documentation-escalation/tickets 2 | powershell | Evidence for the ticket
> Get-NetIPConfiguration | Out-String | Set-Clipboard
! Then paste it into the ticket with Ctrl+V. Text can be searched and copied, a photo of the screen cannot.

== full-scenarios/multiple-faults 3 | powershell | Prove that everything works again
> $list = @('intranet.firm.test', 443), @('mail.firm.test', 587), @('files.firm.test', 445)
> $list | ForEach-Object { "$($_[0])  $((Test-NetConnection $_[0] -Port $_[1] -WarningAction SilentlyContinue).TcpTestSucceeded)" }
! Prepare the list with your own services now, not during the fault. Only when everything says *True* do you write “fixed”.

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

== tools-connectivity/ping-options 1 | powershell | A long ping with time stamps
> ping -t 9.9.9.9 | ForEach-Object { "$(Get-Date -Format HH:mm:ss)  $_" } | Tee-Object pinglog.txt
! Leave it running over lunch. Then look for gaps: `Select-String -Path pinglog.txt -NotMatch 'TTL='`. Stop with Ctrl+C.

== tools-connectivity/ping-options 3 | powershell | Ping green, service dead
> Test-NetConnection example.com -Port 81 -WarningAction SilentlyContinue | Format-List PingSucceeded, TcpTestSucceeded
! The host lives, but nobody opens on port 81. Both values together say more than each one alone.

== tools-connectivity/path-and-ports 1 | powershell | Loss, station by station
> pathping -n -q 20 9.9.9.9
! It takes about a minute. Loss at one station that disappears behind it is harmless. Only loss that continues to the end counts.

== tools-host/windows-tools 1 | powershell | Sixty seconds, one script
> Get-NetAdapter | Where-Object Status -eq Up | Format-Table Name, LinkSpeed
> Get-NetIPConfiguration
> Test-NetConnection 9.9.9.9 | Format-List PingSucceeded
> Resolve-DnsName example.com -Type A
! Save it as quickcheck.ps1. The first empty or red result is where you begin.

== tools-host/windows-tools 4 | powershell | Public or private?
> Get-NetConnectionProfile | Format-Table Name, NetworkCategory, IPv4Connectivity
! *Public* blocks shares and ping. At home, an administrator can change it: `Set-NetConnectionProfile -Name "…" -NetworkCategory Private`.

== tools-host/linux-and-local 2 | powershell | Is it only this PC?
> Select-String -Path $env:SystemRoot\System32\drivers\etc\hosts -Pattern '^\s*\d'
> netsh winhttp show proxy
> Get-NetFirewallRule -Direction Outbound -Action Block -Enabled True | Format-Table DisplayName
! Hosts file, proxy, blocking rules: three local causes that nobody suspects. In most cases, all three are empty.

== tools-host/linux-and-local 3 | wireshark:wrong-mask | The mask trap, recorded
> arp and frame.time_relative > 4
= 4
! Four questions, one per second, no answer. The PC looks for a remote host in its own LAN. The user says: “Only *some* servers do not work.”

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

== documentation-escalation/tickets 2 | powershell | Evidence for the ticket
> Get-NetIPConfiguration | Out-String | Set-Clipboard
! Then paste it into the ticket with Ctrl+V. Text can be searched and copied, a photo of the screen cannot.

== full-scenarios/multiple-faults 3 | powershell | Prove that everything works again
> $list = @('intranet.firm.test', 443), @('mail.firm.test', 587), @('files.firm.test', 445)
> $list | ForEach-Object { "$($_[0])  $((Test-NetConnection $_[0] -Port $_[1] -WarningAction SilentlyContinue).TcpTestSucceeded)" }
! Prepare the list with your own services now, not during the fault. Only when everything says *True* do you write “fixed”.

== monitoring-strategy/user-metrics 3 | powershell | Average deceives
> $v = @(50) * 9 + 5000; $s = $v | Sort-Object
> "average $(($v | Measure-Object -Average).Average)  median $($s[4])  worst $($s[-1])"
= average 545  median 50  worst 5000
! 545, 50, 5000: three numbers for the same ten requests. Whoever reports only the first one hides both the good news and the bad.

== monitoring-strategy/user-metrics 1 | powershell | Measure what the user feels
> 1..10 | ForEach-Object { $t = (Measure-Command { Invoke-WebRequest https://example.com -UseBasicParsing }).TotalMilliseconds; "$(Get-Date -Format HH:mm:ss),$([math]::Round($t))"; Start-Sleep 3 } | Tee-Object response.csv
! A tiny monitoring system of your own. The file opens in any spreadsheet. More useful than a graph of the processor load.

== monitoring-strategy/alert-fatigue 3 | powershell | Alarm only after three failures
> $f = 0; while ($true) { if (Test-Connection 9.9.9.9 -Count 1 -Quiet) { $f = 0 } else { $f++ }; if ($f -eq 3) { "$(Get-Date) ALARM: three failures in a row" }; Start-Sleep 10 }
! One lost packet stays silent. `-eq 3` instead of `-ge 3` ensures that the alarm comes only once.

== snmp/mib-oid 2 | wireshark:poll-and-log | Question and answer with numbers
> snmp.data == 0
= 3
> snmp.data == 2
= 3
! 1.3.6.1.2.1.31.1.1.1.6.14 is *ifHCInOctets* of interface 14. The answer returns exactly one number.

== snmp/polling-traps-v3 1 | powershell | From counter to load
> $r1 = 1000000; $r2 = 38500000; $s = 60
> $bps = ($r2 - $r1) * 8 / $s; "$($bps / 1e6) Mbit/s, $($bps / 1e9 * 100) % of a gigabit link"
= 5 Mbit/s, 0.5 % of a gigabit link
! The two readings are from the capture *poll-and-log*. One reading alone says nothing.

== snmp/polling-traps-v3 3 | wireshark:poll-and-log | The password on the postcard
> snmp.community == "public"
= 6
! All six SNMP packets carry it in plain text. Whoever records one of them can query the device too.

== syslog-logging/severity-correlation 1 | wireshark:poll-and-log | Take a line apart
> syslog.level == 3
= 3
> syslog.level == 5
= 1
! 3 is *error* (port down), 5 is *notice* (configuration changed). Facility 23 is local7. 23 × 8 + 3 = 187: that is the number at the beginning.

== syslog-logging/severity-correlation 4 | powershell | Find the first message
> $t = (Get-Date).AddHours(-2)
> Get-WinEvent -FilterHashtable @{LogName='System','Application'; Level=1,2,3; StartTime=$t} -ErrorAction SilentlyContinue | Sort-Object TimeCreated | Select-Object -First 10 TimeCreated, ProviderName, Message
! Sorted by time, oldest first. The cause is usually at the top, the noise below it.

== syslog-logging/retention 3 | powershell | Lines become fields
> $l = '09:02:14 core1 LINK-3-UPDOWN Gi1/0/24 down'
> $f = $l.Split(' '); [pscustomobject]@{ time = $f[0]; host = $f[1]; event = $f[2]; port = $f[3]; state = $f[4] } | ConvertTo-Json -Compress
= {"time":"09:02:14","host":"core1","event":"LINK-3-UPDOWN","port":"Gi1/0/24","state":"down"}
! Now you can ask: how often did which port go down? With pure text, that would be laborious.

== flow-monitoring/netflow-sampling 1 | wireshark:inside-outside | The itemised phone bill
Open **Statistics › Conversations › TCP**.
> tcp
= 24
! Who with whom, how many packets, how many bytes, how long. A flow record contains exactly these columns, only without the packets.

== flow-monitoring/anomalies 2 | powershell | Three numbers for your PC
> $c = Get-NetTCPConnection -State Established | Where-Object RemoteAddress -notmatch '^(127\.|::1)'
> "partners: $(@($c.RemoteAddress | Sort-Object -Unique).Count)"
> Get-NetAdapterStatistics | ForEach-Object { "$($_.Name): out/in = $([math]::Round($_.SentBytes / [math]::Max(1, $_.ReceivedBytes), 2))" }
! 20 to 80 partners and a ratio clearly below 1 are normal for a workstation. A ratio of 5 means: a lot is leaving this PC.

== flow-monitoring/anomalies 1 | wireshark:scan | A scan as a pattern
> ip.src == 192.168.1.77 and tcp
= 18
! One source, one target, many ports, hardly any content. In **Statistics › Conversations**, fifteen conversations of one to three packets each appear.

== streaming-telemetry/migration-bursts 1 | powershell | What five minutes hide
> $busy = 0.4; $period = 300
> "$([math]::Round($busy / $period * 100, 2)) % on average, 100 % during the burst"
= 0.13 % on average, 100 % during the burst
! In this small example, the graph would show practically nothing. Measure every second if losses occur without load.

== capture-methods/taps-spans 3 | wireshark | Harmless oddities
Record on your own PC while a page is loading.
> frame.len > 1514
> tcp.checksum.status == 0
! Giant packets that never existed on the cable, and perhaps wrong checksums: your network card only does this work later. The second filter needs the checksum test in the TCP settings.

== capture-methods/filters-privacy 1 | wireshark:five-stacks | Two filter languages
> ip.addr == 198.51.100.25 and tcp.port == 80
= 10
! This is a display filter. As a *capture* filter the same thing is written `host 198.51.100.25 and tcp port 80`. Whoever mixes them up gets an error message.

== capture-methods/filters-privacy 2 | powershell | Record at night
> & 'C:\Program Files\Wireshark\dumpcap.exe' -D
> & 'C:\Program Files\Wireshark\dumpcap.exe' -i 1 -b filesize:100000 -b files:50 -w night.pcapng
! The first command lists the interfaces. The second writes at most 50 files of 100 MB and then overwrites the oldest one.

== wireshark-skills/display-filters 2 | wireshark:stuck-upload | A filter that finds faults
> tcp.analysis.flags
= 5
> tcp.analysis.retransmission
= 5
! With an unknown file, always start with the first one. It shows everything that struck Wireshark about TCP.

== wireshark-skills/display-filters 3 | wireshark:first-look | The trap with “not equal”
> ip.addr != 192.168.1.10
= 0
> !(ip.addr == 192.168.1.10)
= 2
> ip.src != 192.168.1.10
= 7
! The first two mean “none of the two addresses”, in all newer versions. The third keeps the packets *to* .10. Compare the three counts.

== wireshark-skills/streams-stats 5 | powershell | tshark in PowerShell
> $t = 'C:\Program Files\Wireshark\tshark.exe'
> & $t -r netlab-scan.pcap -Y 'tcp.flags.syn==1 && tcp.flags.ack==1' -T fields -e tcp.srcport
! With the file from the security module, this prints the open ports: 22, 80, 3389. One line instead of fifty clicks.

== wireshark-skills/streams-stats 2 | wireshark:mail | Follow the conversation
Right-click on any packet › **Follow › TCP Stream**.
> tcp.stream eq 0
= 36
! 36 packets become a page of text, the server in one colour, the client in the other. Set *Show data as* to ASCII.

== tcp-analysis/symptoms 3 | wireshark:scan | Read a reset
> tcp.flags.reset == 1 and ip.src == 192.168.1.20
= 10
> tcp.flags.reset == 1 and ip.src == 192.168.1.77
= 3
! From the server: “port closed.” From the scanner, right after the SYN-ACK: “thanks, I only wanted to know.” Same flag, two stories.

== tcp-analysis/symptoms 4 | wireshark:three-answers | Doubling pauses
> ip.dst == 203.0.113.9
= 4
! Set **View › Time Display Format › Seconds Since Previous Displayed Packet**: 1, 2, 4. TCP becomes more and more patient, and the user less and less.

== tcp-analysis/windows-response 4 | wireshark:three-answers | Three times, one culprit?
> tcp.stream == 0 and tcp.len > 0
= 4
! Round trip 30 ms, answer to the request 42 ms, transfer 0. So the network accounts for most of it, not the server.

== protocol-analysis/dns-http-tls 1 | wireshark:dns-mix | Slow, missing, wrong
> dns.time > 0.2
= 1
> dns.flags.rcode != 0
= 2
! Only one answer is slow (1.84 s), two report an error. With these two filters, you begin every DNS analysis.

== protocol-analysis/dns-http-tls 4 | powershell | Decrypt your own browser
Only for your own test. Close all browser windows beforehand.
> $env:SSLKEYLOGFILE = "$HOME\keys.log"; Start-Process firefox
> Remove-Item "$HOME\keys.log"
! In Wireshark: *Preferences › Protocols › TLS › (Pre)-Master-Secret log filename*. Now `http2` shows the content. Run the last line when you have finished.

== protocol-analysis/smb-voice 2 | wireshark:fragments | Listen to the rhythm
> udp.dstport == 20000
= 6
! Six packets, 20 ms apart. Right-click › **Decode As › RTP** also shows sequence number and time stamp. A gap in the numbers is lost speech.

== security-analysis/scans-beacons 2 | powershell | Find the regularity
> $t = 0, 60.2, 119.9, 180.1, 240.3, 299.8
> $d = for ($i = 1; $i -lt $t.Count; $i++) { [math]::Round($t[$i] - $t[$i - 1], 1) }; "$d  spread $([math]::Round((($d | Measure-Object -Maximum).Maximum - ($d | Measure-Object -Minimum).Minimum), 1)) s"
= 60.2 59.7 60.2 60.2 59.5  spread 0.7 s
! Always about 60 seconds, with a tiny spread. People are not that punctual, programs are. Good ones as well: check before you raise the alarm.

== security-analysis/evidence 2 | powershell | A fingerprint for the file
> Get-FileHash netlab-scan.pcap -Algorithm SHA256 | Format-List Hash, Path
! Write the value into the record at once. If it is still the same in a month, nobody has changed the file.

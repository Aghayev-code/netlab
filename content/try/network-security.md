== security-principles/cia-and-risk 1 | wireshark:mail | Confidentiality, violated
> smtp.data.fragment or imf
= 1
! Subject, sender and the beginning of the document are readable for everybody on the path. The server even offered encryption, but nobody used it.

== security-principles/defence-zero-trust 1 | powershell | Which layers are active on your PC?
> Get-MpComputerStatus | Format-List AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated
> Get-NetFirewallProfile | Format-Table Name, Enabled
> Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 3
! Virus protection, firewall, updates: three layers in three commands. If one is off, the others have to hold.

== security-principles/defence-zero-trust 3 | powershell | Are you working as an administrator?
> ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
> Get-LocalGroupMember Administrators
! *False* is right for everyday work. The second list should be short, and you should know every name in it.

== attack-types/scans-and-spoofing 1 | wireshark:scan | What a scan looks like
> tcp.flags.syn == 1 and tcp.flags.ack == 0
= 15
> tcp.flags.syn == 1 and tcp.flags.ack == 1
= 3
! Fifteen questions to fifteen doors within a twentieth of a second. Three are open: 22, 80 and 3389. No human clicks like that.

== attack-types/scans-and-spoofing 2 | wireshark:scan | The protocol that believes everything
> arp.opcode == 2 and eth.src == 02:00:5e:00:00:4d
= 3
! Three replies without a question, one every two seconds, so that the wrong entry stays fresh. The victim’s ARP table believes it.

== attack-types/scans-and-spoofing 3 | powershell | Is your gateway genuine?
> Get-NetNeighbor -AddressFamily IPv4 | Where-Object LinkLayerAddress -notin '00-00-00-00-00-00', 'FF-FF-FF-FF-FF-FF' | Where-Object IPAddress -notmatch '^(22[4-9]|23\d)\.' | Group-Object LinkLayerAddress | Where-Object Count -gt 1 | Format-List Name, Group
! Empty is good. If the gateway and another host share one MAC address, someone could be sitting in between. Routers with several addresses are a harmless explanation.

== attack-types/denial-of-service 2 | powershell | The lever of amplification
> [math]::Round(3000 / 60)
> "$(100e6 * 50 / 1e9) Gbit/s"
= 50
= 5 Gbit/s
! 60 bytes become 3,000, factor 50. An attacker with 100 Mbit/s fills a line of 5 Gbit/s. That is why open resolvers are dangerous for others.

== attack-types/denial-of-service 3 | powershell | Half-open connections
> Get-NetTCPConnection | Group-Object State
> (Get-NetTCPConnection -State SynReceived -ErrorAction SilentlyContinue | Measure-Object).Count
! On a server, *SynReceived* is normally close to zero. Hundreds from changing addresses are the picture of a SYN flood.

== denial-of-service/during-an-attack 2 | powershell | How much gets through?
> foreach ($line in 1000, 10000, 100000) { '{0,6} Mbit/s line: {1:P0}' -f $line, [math]::Min(1, $line / 50200) }
! An attack of 50,000 Mbit/s plus 200 Mbit/s from customers. Ten times the line brings about 20 %, and only a hundred times is enough. So the filter has to sit in front of the line.

== attack-types/man-in-the-middle 3 | powershell | Does anyone share the router’s address?
> Get-NetNeighbor -AddressFamily IPv4 -State Reachable, Stale | Group-Object LinkLayerAddress | Where-Object Count -gt 1
! No output is the normal case. If a group appears that contains your gateway, compare the MAC address with the sticker on the router before you think of an attack.

== reconnaissance/open-sources 2 | powershell | What does your own domain reveal?
> Resolve-DnsName example.com -Type MX
> Resolve-DnsName example.com -Type TXT
! Replace example.com by your own domain. MX names the mail provider, TXT often reveals which cloud services are in use. These are public data, and your query goes to a resolver, not to the company.

== reconnaissance/port-scanning 2 | powershell | Which services listen only locally?
> Get-NetTCPConnection -State Listen | Sort-Object LocalPort | Select-Object LocalAddress, LocalPort
! 127.0.0.1 and ::1 can only be reached from your own PC. 0.0.0.0 and :: listen on all interfaces; there only the firewall decides who gets through.

== segmentation/zones 2 | powershell | Test the matrix, cell by cell
> $m = @{ '10.0.30.5' = 443; '10.0.40.9' = 445; '10.0.50.2' = 3389 }
> $m.GetEnumerator() | ForEach-Object { "$($_.Key):$($_.Value)  $((Test-NetConnection $_.Key -Port $_.Value -WarningAction SilentlyContinue).TcpTestSucceeded)" }
! Insert your own zones and compare with the table. Each *True* where a cross should be is a finding.

== segmentation/micro-and-ot 1 | powershell | Block one port on one PC
As administrator, on a test PC.
> New-NetFirewallRule -DisplayName 'NETLAB test' -Direction Inbound -Protocol TCP -LocalPort 445 -RemoteAddress LocalSubnet -Action Block
> Get-NetFirewallRule -DisplayName 'NETLAB test' | Format-List Enabled, Direction, Action
> Remove-NetFirewallRule -DisplayName 'NETLAB test'
! This is microsegmentation on a small scale: the neighbours in the same VLAN no longer reach the file share. The last line restores everything.

== acl-firewall-policy/access-lists 1 | powershell | First match decides
> $rules = @(@{ net = '^10\.0\.5\.'; act = 'deny' }, @{ net = '^10\.'; act = 'permit' }, @{ net = '.'; act = 'deny' })
> foreach ($ip in '10.0.5.9', '10.0.7.9', '192.168.1.1') { "$ip  $(($rules | Where-Object { $ip -match $_.net } | Select-Object -First 1).act)" }
= 10.0.5.9  deny
= 10.0.7.9  permit
= 192.168.1.1  deny
! Swap the first two rules and run it again. The deny for 10.0.5 is then never reached.

== acl-firewall-policy/access-lists 3 | wireshark:three-answers | Permit, reject, drop
> tcp.dstport == 443 and ip.dst == 198.51.100.25 and tcp.flags.syn == 1
= 1
> tcp.flags.reset == 1
= 1
> tcp.analysis.retransmission
= 3
! Permitted, refused with RST, dropped in silence. From the client’s side you can thus tell what a firewall is doing.

== acl-firewall-policy/policy-and-review 3 | powershell | Review your own rules
> Get-NetFirewallRule -Direction Inbound -Action Allow -Enabled True | Where-Object { -not $_.Group } | Format-Table DisplayName, Profile, Owner
! Rules without a group often come from programs or people. Is the game from three years ago still on the list? Disable first, delete later.

== firewall-operations/stateful-inspection 2 | powershell | How long does your PC wait before it asks?
> Get-NetTCPSetting -SettingName Internet | Format-List *KeepAlive*
> Get-NetTCPConnection -State Established | Sort-Object CreationTime | Select-Object -First 5 CreationTime, RemoteAddress, RemotePort
! The second line shows your oldest connections. Many firewalls forget a connection after an hour of silence. If a program is to survive this, it has to send something itself.

== firewall-operations/application-control 1 | wireshark | Who is hiding behind port 443?
Record for a minute while a few programs are open.
> tls.handshake.extensions_server_name
! Right-click on *Server Name* and choose *Apply as Column*. Every program on your PC reveals with whom it speaks, although the content is encrypted. This is what a firewall sees without TLS inspection.

== vpn/ipsec 1 | wireshark | Recognise a VPN from outside
Record while you connect your VPN.
> isakmp or esp
> udp.port == 500 or udp.port == 4500 or udp.port == 1194 or udp.port == 51820
! You see who talks to whom, but no content. The ports reveal the technology: IPsec, OpenVPN or WireGuard.

== vpn/vpn-design 2 | powershell | Full or split tunnel?
> Find-NetRoute -RemoteIPAddress 9.9.9.9 | Format-Table InterfaceAlias, NextHop
> Find-NetRoute -RemoteIPAddress 10.1.0.20 | Format-Table InterfaceAlias, NextHop
! With the VPN connected. If both use the VPN adapter, it is a full tunnel. If only the second one does, it is a split tunnel.

== network-access-control/wired-dot1x 1 | wireshark | Does the socket ask who you are?
Plug in the cable while the recording is running.
> eapol
! *Request, Identity* comes from the switch: 802.1X is active. If nothing appears, the socket trusts everybody.

== ids-ips/signatures-anomalies 1 | powershell | A small signature
> $log = 'GET /index.html', 'GET /../../etc/passwd', 'GET /menu?day=mon'
> $log | Where-Object { $_ -match '\.\./' }
= GET /../../etc/passwd
! One pattern, one hit. A slightly different spelling, such as `%2e%2e/`, would get through. That is the weakness of every signature.

== ids-ips/signatures-anomalies 3 | powershell | The arithmetic of rare events
> $real = 10 * 0.99; $wrong = 999990 * 0.001
> "$([math]::Round($real / ($real + $wrong) * 100, 1)) % of the alarms are real"
= 1 % of the alarms are real
! One alarm in a hundred. The system is excellent and the operator still has 99 false ones. Hence tuning.

== ids-ips/placement-tuning 2 | wireshark:five-stacks | Visible in spite of encryption
> tls.handshake.extensions_server_name
= 1
! The name mail.example.test stands in the `Client Hello`. In addition you know address, time and amount. An IDS makes quite a lot of that.

== device-hardening/secure-management 2 | powershell | Which management ports are open?
> foreach ($p in 22, 23, 80, 161, 443) { "$p  $((Test-NetConnection 192.168.1.1 -Port $p -WarningAction SilentlyContinue).TcpTestSucceeded)" }
! With your own router. 23 and 80 should be *False*. SNMP on 161 is UDP and is not covered by this TCP test: absence here proves nothing.

== device-hardening/secure-management 4 | powershell | Who failed to log in?
As administrator.
> Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Group-Object { $_.Properties[5].Value } | Sort-Object Count -Descending
! 4625 means a failed login. One name with a steady rhythm is usually an old saved password, many names in a row are an attack.

== device-hardening/control-plane-baseline 3 | powershell | Compare with the baseline
> $target = 'ssh', 'ntp', 'syslog'; $actual = 'ssh', 'telnet', 'ntp'
> Compare-Object $target $actual | Format-Table InputObject, SideIndicator
! `=>` is too much (telnet), `<=` is missing (syslog). Exactly this comparison should run every night for every device.

== cryptography-for-networks/building-blocks 4 | powershell | One letter changes everything
> foreach ($t in 'netlab', 'netlaB') { $h = [Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($t)); "$t  $(-join ($h[0..7] | ForEach-Object { '{0:x2}' -f $_ }))" }
= netlab  21a0462aef66d8ba
= netlaB  2be0a2007ae44e5a
! Nothing about the two results is similar. And no way leads from the result back to the word, except for guessing.

== cryptography-for-networks/keys-in-practice 1 | powershell | Diffie–Hellman on your own PC
> [bigint]::ModPow(5, 6, 23); [bigint]::ModPow(5, 15, 23)
= 8
= 19
> [bigint]::ModPow(19, 6, 23); [bigint]::ModPow(8, 15, 23)
= 2
= 2
! The first two numbers are sent, the last two are the same and were never sent. Try it with larger numbers: ModPow calculates with thousands of digits as well.

== cryptography-for-networks/certificates-tls 1 | powershell | Follow the chain
> $c = [Net.Sockets.TcpClient]::new('www.wikipedia.org', 443); $s = [Net.Security.SslStream]::new($c.GetStream()); $s.AuthenticateAsClient('www.wikipedia.org')
> $x = [Security.Cryptography.X509Certificates.X509Chain]::new(); [void]$x.Build($s.RemoteCertificate); $x.ChainElements.Certificate | Format-List Subject, Issuer, NotAfter; $c.Close()
! The issuer of each certificate is the subject of the next, up to a root that issued itself. Your PC already knew this last one.

== incident-response/containment-lessons 2 | powershell | Secure what disappears first
> $d = Get-Date -Format yyyyMMdd-HHmmss
> Get-NetTCPConnection | Export-Csv "tcp-$d.csv" -NoTypeInformation; Get-NetNeighbor | Export-Csv "arp-$d.csv" -NoTypeInformation; Get-Process | Export-Csv "proc-$d.csv" -NoTypeInformation
> Get-FileHash *-$d.csv
! Connections, neighbours and processes are gone after a restart. Write the hash values into the record. Save to a USB stick, not to the affected disk.

== pki-tls/trust-and-renewal 4 | powershell | How many days are left?
> $c = [Net.Sockets.TcpClient]::new('www.wikipedia.org', 443); $s = [Net.Security.SslStream]::new($c.GetStream()); $s.AuthenticateAsClient('www.wikipedia.org')
> ([datetime]$s.RemoteCertificate.GetExpirationDateString() - (Get-Date)).Days; $c.Close()
! Run daily for your own servers, this is already a monitoring system. It asks over the network, so it sees what visitors see, not what lies on the disk.

== vpn/esp-and-faults 1 | powershell | How large may a packet in your tunnel be?
> Get-NetIPInterface -AddressFamily IPv4 | Format-Table InterfaceAlias, NlMtu, ConnectionState
> ping -f -l 1372 9.9.9.9
! 1372 plus 28 bytes of headers are 1400. With the VPN connected, increase the number until “needs to be fragmented” appears. The VPN adapter usually has a smaller MTU than the network card.

== vpn-remote-access/wireguard 3 | wireshark | What does WireGuard look like from outside?
Record while you switch on a WireGuard tunnel of your own.
> wg
> wg.type == 1
! Type 1 is the initiation, type 2 the response. After these two packets you only see type 4, data. If type 1 repeats every five seconds without type 2, the gateway does not know your key or does not receive anything.

== wireless-dns-mail-security/wireless-threats 2 | powershell | Which old Wi-Fi networks does your PC still trust?
> netsh wlan show profiles
> netsh wlan show profile name="NAME" | Select-String 'Authentication', 'Connection mode'
! Replace NAME by an entry from the list. Every old hotel network with *Open* and *Connect automatically* is an invitation to a twin. Remove it with `netsh wlan delete profile name="NAME"`.

== wireless-dns-mail-security/dns-and-mail 2 | powershell | What does a domain say about forged mail?
> Resolve-DnsName example.com -Type TXT | Where-Object Strings -match 'v=spf1' | Select-Object -Expand Strings
> Resolve-DnsName _dmarc.example.com -Type TXT | Select-Object -Expand Strings
! Insert your own domain. *p=none* means: forged mail is delivered. *p=reject* means: it is turned away. If the second command finds nothing, anyone can write in this name.

== vulnerability-management/patching 1 | powershell | How old are the updates on your PC?
> Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5 HotFixID, Description, InstalledOn
> (New-TimeSpan -Start (Get-HotFix | Sort-Object InstalledOn | Select-Object -Last 1).InstalledOn).Days
! The second number is the days since the last update. More than 40 means that at least one monthly patch day was missed.

== zero-trust-sase/zero-trust-architecture 2 | powershell | Would your PC pass a device check?
> Get-MpComputerStatus | Format-List AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureAge
> Get-NetFirewallProfile | Format-Table Name, Enabled
! A decision point asks the same questions, only automatically and with every access. Signatures older than a few days or a switched-off profile would mean: read only in the browser.

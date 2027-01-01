== web-services/http-exchange 1 | wireshark:first-look | Request and answer as text
> http.request
= 1
> http.response
= 1
! Right-click › **Follow › HTTP Stream**. Method, path, host above, status and content type below. That is a complete exchange.

== web-services/http-exchange 3 | powershell | Collect status codes
> foreach ($u in 'https://www.wikipedia.org/', 'https://www.wikipedia.org/no-such-page') { try { "$((Invoke-WebRequest $u -UseBasicParsing).StatusCode)  $u" } catch { "$([int]$_.Exception.Response.StatusCode)  $u" } }
! 200 and 404. A number beginning with 4 is the client’s problem, one with 5 the server’s.

== web-services/http-exchange 4 | powershell | curl is already there
> curl.exe -I https://example.com
> curl.exe -s -o NUL -w "dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  first byte %{time_starttransfer}`n" https://example.com
! Write `curl.exe` with the ending: in Windows PowerShell, plain `curl` is something else. The second line splits the waiting time into its parts.

== web-services/versions-and-hosts 4 | powershell | For which names is a certificate valid?
> $c = [Net.Sockets.TcpClient]::new('www.wikipedia.org', 443); $s = [Net.Security.SslStream]::new($c.GetStream()); $s.AuthenticateAsClient('www.wikipedia.org')
> $s.RemoteCertificate.Subject; $s.RemoteCertificate.GetExpirationDateString(); $s.SslProtocol; $c.Close()
! Subject, expiry date and TLS version. Try your own server too. If the name does not match, the third command already reports an error.

== mail-services/smtp-dialogue 1 | wireshark:mail | Listen to two mail programs
> smtp
= 15
! Read the *Info* column from top to bottom. S is the server, C the client. You could have this conversation by hand.

== mail-services/smtp-dialogue 2 | wireshark:mail | Envelope and letter
> smtp.req.command == "MAIL" or smtp.req.command == "RCPT"
= 3
> imf
= 1
! The envelope says scanner@, the letter says director@. The reader sees only the second one. That is how forged senders work.

== mail-services/smtp-dialogue 4 | wireshark:mail | The refusal
> smtp.response.code >= 500
= 1
! *550 Relaying denied*: this server does not deliver to foreign domains for strangers. Good so, otherwise spammers would use it.

== mail-services/mailboxes-and-queues 1 | powershell | Which mail port is open?
> foreach ($p in 465, 587, 993) { Test-NetConnection smtp.gmail.com -Port $p -WarningAction SilentlyContinue | Select-Object RemotePort, TcpTestSucceeded }
! 465 and 587 accept mail from programs. 993 is IMAP and runs on another name: imap.gmail.com. Server name and port belong together.

== file-services/protocols 1 | powershell | Who is connected to which share?
> Get-SmbConnection | Format-Table ServerName, ShareName, UserName, Dialect
> Get-SmbShare
! *Dialect* should be 3.x. The second list shows what your own PC offers to others. The names ending in $ are administrative shares.

== file-services/protocols 2 | wireshark | FTP in the clear
Record while you open ftp in your own test setup, never with a real password.
> ftp.request.command == "USER" or ftp.request.command == "PASS"
! Name and password are readable letter by letter. After you have seen this once, you will use SFTP.

== file-services/wan-performance 1 | powershell | Not the bandwidth
> $trips = 200
> "LAN: $($trips * 0.5 / 1000) s   branch: $($trips * 40 / 1000) s"
= LAN: 0.1 s   branch: 8 s
! 200 small questions at 0.5 ms or 40 ms round trip. Opening the document takes 8 seconds in the branch, even if its line is ten times faster.

== time-services/ntp 2 | powershell | How wrong is your clock?
> w32tm /stripchart /computer:time.windows.com /samples:5 /dataonly
> w32tm /query /status
! The first shows the deviation in seconds. A few hundredths are fine. The second names your source and its stratum.

== time-services/ntp 2 | wireshark | Four time stamps
Record while the command above is running.
> ntp
! Open the answer: *Reference*, *Origin*, *Receive* and *Transmit*. From these and its own clock, the PC calculates the offset.

== time-services/wrong-time 3 | powershell | Write times correctly
> Get-Date -Format o
> (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
! Both are unambiguous: the first with an offset, the second in UTC. “14:22” is not.

== directory-services/kerberos-tickets 3 | powershell | Look at your tickets
On a PC in a Windows domain.
> klist
> nltest /dsgetdc:$env:USERDNSDOMAIN
! One ticket named *krbtgt*, and one for each service used. The second command shows which domain controller answered. Without a domain, both stay empty.

== directory-services/radius-tacacs 2 | powershell | Rights through groups
> whoami /groups /fo csv | ConvertFrom-Csv | Select-Object -First 10
! You have hardly any rights as a person, but many as a member. If you change department, somebody changes your groups and not a hundred devices.

== remote-access/ssh-in-depth 2 | powershell | Create a key pair
> ssh-keygen -t ed25519 -f $HOME\.ssh\netlab_test
> Get-Content $HOME\.ssh\netlab_test.pub
! Only the .pub file may be passed on. The other one never leaves your PC and gets a passphrase.

== remote-access/desktops-and-zero-trust 1 | powershell | Is remote desktop open on your PC?
> Get-NetTCPConnection -State Listen -LocalPort 3389 -ErrorAction SilentlyContinue
> (Get-ItemProperty 'HKLM:\System\CurrentControlSet\Control\Terminal Server').fDenyTSConnections
! 1 means switched off. If you need it: only behind a VPN and never as a port forwarding on the router.

== load-balancing/layers-and-algorithms 2 | powershell | Play load balancer
> $servers = 'web1', 'web2', 'web3'
> 1..7 | ForEach-Object { "request $_ -> $($servers[($_ - 1) % 3])" }
= request 1 -> web1
= request 2 -> web2
= request 3 -> web3
= request 4 -> web1
= request 5 -> web2
= request 6 -> web3
= request 7 -> web1
! Round robin in one line. Now think: what happens if request 4 takes ten minutes and the others only a second?

== load-balancing/persistence-health-global 2 | powershell | A health check with substance
> $r = Invoke-WebRequest https://example.com -UseBasicParsing -TimeoutSec 5
> ($r.StatusCode -eq 200) -and ($r.Content -match 'Example Domain')
! Not only “does the port answer?”, but “does the right text come?”. An error page with code 200 would be noticed here.

== proxy-cdn/proxies 1 | powershell | Is there a proxy in between?
> netsh winhttp show proxy
> Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' | Select-Object ProxyEnable, ProxyServer, AutoConfigURL
! System services use the first setting, browsers the second. If they differ, you know why the browser works and an update does not.

== proxy-cdn/caching-and-cdn 1 | powershell | What may be kept?
> (Invoke-WebRequest https://www.wikipedia.org -UseBasicParsing).Headers | Format-Table -AutoSize
! Look for *Cache-Control*, *Age* and headers with *cache* in the name. *hit* means that the answer came from a memory close to you.

== voice-video/sip-rtp-codecs 2 | wireshark:fragments | One voice packet, measured
> udp.length == 180
= 6
! 172 bytes of content, 214 on the cable, 50 times a second: about 86 kbit/s for 64 kbit/s of voice. The packaging makes the difference.

== voice-video/quality 1 | powershell | Measure delay and jitter
> $t = ping -n 20 9.9.9.9 | Select-String '=(\d+)ms' | ForEach-Object { [int]$_.Matches[0].Groups[1].Value }
> $d = for ($i = 1; $i -lt $t.Count; $i++) { [math]::Abs($t[$i] - $t[$i - 1]) }
> "delay $(($t | Measure-Object -Average).Average) ms, jitter $([math]::Round(($d | Measure-Object -Average).Average, 1)) ms, lost $(20 - $t.Count)"
! Under 150 ms, 20 ms and 0 lost: good for calls. Repeat it while something large is uploading.

== service-operations/dependencies-slo 3 | powershell | Calculate the error budget
> foreach ($s in 99, 99.9, 99.95, 99.99) { "$s %: $([math]::Round(30 * 24 * 60 * (1 - $s / 100), 1)) minutes in 30 days" }
= 99 %: 432 minutes in 30 days
= 99.9 %: 43.2 minutes in 30 days
= 99.95 %: 21.6 minutes in 30 days
= 99.99 %: 4.3 minutes in 30 days
! With 99.99 percent you have 4 minutes. That is not enough even to read the alarm and log in. Such a promise needs automation.

== http-versions/three-generations 2 | powershell | Calculate the waiting time
> $rtt = 140; $files = 48
> "1.1: $((3 + [math]::Ceiling($files / 6)) * $rtt) ms   2: $(4 * $rtt) ms   3: $(3 * $rtt) ms"
= 1.1: 1540 ms   2: 560 ms   3: 420 ms
! Three round trips for connection, TLS and page, then eight rounds of six files or one round for all. Now enter 8 ms, the office: 88, 32 and 24 ms.

== http-versions/version-in-operation 4 | powershell | Which version is really used?
> curl.exe -s -o NUL -w "version %{http_version}  tcp %{time_connect}  tls %{time_appconnect}  total %{time_total}`n" https://www.cloudflare.com/
> (curl.exe -sI https://www.cloudflare.com/) -match 'alt-svc'
! The second line shows the offer of HTTP/3. If it contains *h3*, your browser will use UDP 443 from the second visit on.

== tls-services/chain-to-the-client 3 | powershell | Who signed this certificate?
> $c = [Net.Sockets.TcpClient]::new('www.wikipedia.org', 443); $s = [Net.Security.SslStream]::new($c.GetStream()); $s.AuthenticateAsClient('www.wikipedia.org')
> $h = [Security.Cryptography.X509Certificates.X509Chain]::new(); $h.Build([Security.Cryptography.X509Certificates.X509Certificate2]$s.RemoteCertificate)
> $h.ChainElements | ForEach-Object { $_.Certificate.Subject }; $c.Close()
! Three lines: server, intermediate, root. But careful: Windows fetches a missing intermediate one itself. So a mistake on your server does not show here.

== tls-services/renew-and-watch 3 | powershell | How many days are left?
> foreach ($n in 'www.wikipedia.org', 'github.com', 'example.com') { $c = [Net.Sockets.TcpClient]::new($n, 443); $s = [Net.Security.SslStream]::new($c.GetStream()); $s.AuthenticateAsClient($n); "$n  $([int](([datetime]$s.RemoteCertificate.GetExpirationDateString()) - (Get-Date)).TotalDays) days"; $c.Close() }
! Enter your own names, including the VPN gateway and the mail server. Below 21 days somebody should receive a message.

== directory-services/kerberos-tickets 4 | wireshark:tickets | Three refusals, three meanings
> kerberos.msg_type == 30
= 3
> kerberos.error_code == 7
= 1
> kerberos.error_code == 24
= 1
! 25 is only the demand for a proof. 7 means that the name asked for does not exist: somebody used an address. 24 is a wrong password.

== aaa-services/radius-on-the-wire 1 | wireshark:aaa | Accepted, with a VLAN
> radius.code == 1
= 5
> radius.code == 2
= 1
! Open the Access-Accept and its *Attribute Value Pairs*. The three tunnel attributes put the port into VLAN 30.

== aaa-services/radius-on-the-wire 3 | wireshark:aaa | Questions without an answer
> ip.src == 192.168.1.3 and radius
= 3
> ip.dst == 192.168.1.3
= 0
! Three times the same question, one second apart, and never an answer. All questions of the other switch are answered. So the server is running.

== remote-access/ssh-paths 3 | powershell | What would ssh do?
> ssh -G -J anna@jump.firm.test anna@10.1.0.20 | Select-String '^(user|hostname|port|proxyjump) '
! `-G` connects to nothing. It only shows the settings that would apply, including those from your file `config`. Good for finding typing errors.

== remote-desktops/one-application 1 | powershell | What does this PC offer to others?
> Get-NetTCPConnection -State Listen | Where-Object LocalAddress -in '0.0.0.0', '::' | Sort-Object LocalPort -Unique | Select-Object LocalPort, @{ n = 'Program'; e = { (Get-Process -Id $_.OwningProcess).ProcessName } }
! Everything in this list can be reached by whoever gets into your network. With access per application, nobody gets this far.

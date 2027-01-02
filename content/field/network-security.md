%% scan-and-spoof | Wireshark: recognise a scan and an ARP attack | 30 | wireshark | scan
The firewall was silent, yet something was going on in the office network. You are the investigator.
@steps
1. Open the file and filter for `tcp.flags.syn == 1 and tcp.flags.ack == 0`. Who asks whom, how many ports, in what time?
2. Which ports answered? Filter for `tcp.flags.syn == 1 and tcp.flags.ack == 1`.
3. Which refused (`tcp.flags.reset == 1`), and which said nothing? Compare the lists.
4. Clear the filter and go to second 7. Look at the ARP packets: is there a question before these answers?
5. Compare the MAC address of 192.168.1.1 before and after. The real one is visible in packet 35 (*Ethernet II › Source*).
6. Filter for `arp.duplicate-address-detected`: Wireshark warns by itself.
7. Look at the MAC address of the scanner in packet 1. Compare.
@plain First someone tries all the door handles, then they pose as the doorman. || A burglar goes round the house testing the windows, and next day stands at the door in a caretaker’s jacket: “Give me the post, I’ll take it with me.”
@quiz
?sort Sort the ports by their answer.
+ Open: 22; 80; 3389
+ Closed (RST): 21; 443; 8080
+ No answer: 135; 445
= No answer means: a firewall discards these packets.
?input Which IP address does the scanner have?
+ 192.168.1.77
= It asked for the target by ARP in packet 1.
?input From which MAC address does the forged ARP reply for 192.168.1.1 come?
+ 02:00:5e:00:00:4d
+ 02-00-5e-00-00-4d
= The same card as the scanner.
? What is the aim of the second part?
+ The victim shall send its traffic for the gateway to the attacker
- To switch the gateway off
- To find more open ports
- To give the victim a new IP address
= Dynamic ARP Inspection on the switch prevents this.

%% nmap-own-host | Nmap: look at your own computer from outside | 30 | nmap, python
Scan only your own devices, or those whose owner has agreed in writing. In many countries anything else is a crime.
@steps
1. Which hosts are at home? `nmap -sn 192.168.1.0/24`. Use your own network.
2. Scan your own computer: `nmap 127.0.0.1`. Note open ports.
3. Start a web server: `python -m http.server 8000 --bind 127.0.0.1`. Repeat the scan with `-p 8000`.
4. Ask for the version: `nmap -sV -p 8000 127.0.0.1`.
5. Stop the server and scan again. What does the state say now?
6. The official practice target: `nmap scanme.nmap.org`. Once is enough; its owners ask for no more than a few scans a day and allow nothing but scans.
7. For each open port on your own devices: do you know the program, and do you need it?
@plain A port scan asks at each door: is anyone in? You should know the answers for your own house before others do. || In the evening you go round your own house and check which windows are open.
@proof The output of steps 3, 4 and 5.
* Port 8000 is open ~~ ^8000/tcp open
* Nmap recognises the program ~~ ^8000/tcp open http SimpleHTTPServer
* After stopping, the port is closed ~~ ^8000/tcp closed
@quiz
?match What does the state mean?
+ open -> A program accepts connections
+ closed -> The host answers, but no program listens
+ filtered -> No usable answer, usually a firewall
= “Closed” is an answer, “filtered” is silence.
? `nmap 127.0.0.1` shows port 5432 open, a scan from a second PC does not. Why?
+ The service listens only on the loopback address, or the firewall protects it
- The second scan was too fast
- Ports are different for each PC
- Nmap cannot find databases
= Only the view from outside shows what others can reach.
? What does `-sV` do in addition?
+ It talks to the open service to find out product and version
- It hides the scan
- It tests all 65,535 ports
- It fixes weak points
= With the version, known weaknesses can be looked up. That goes for both sides.

%% certificate-check | Browser: read a certificate and the security headers | 25 | browser, terminal
@steps
1. Open an HTTPS page, click the symbol to the left of the address and show the certificate.
2. Note *Issued to*, *Issued by*, validity and the list *Subject Alternative Name*.
3. Follow the chain to the root certificate. Where does your computer know this one from?
4. Open `https://expired.badssl.com` and `https://wrong.host.badssl.com`. These pages exist for such tests. Read the messages exactly and do not continue.
5. F12 › **Network** › first line › **Headers**: look for *strict-transport-security* and *content-security-policy*.
6. Command line on Linux and macOS: `curl -vI https://example.com`. Find the TLS version and the validity. The `curl.exe` of Windows does not show them; ask PowerShell instead:
```
$c = [Net.Sockets.TcpClient]::new('example.com', 443)
$s = [Net.Security.SslStream]::new($c.GetStream())
$s.AuthenticateAsClient('example.com')
$s.SslProtocol
$s.RemoteCertificate.GetExpirationDateString()
```
@plain A certificate says who confirms this name and until when. It does not say whether the site is honest. || An identity card shows that someone really has this name. It does not tell you whether you should lend them money.
@proof The output of step 6, and of `curl.exe -I https://expired.badssl.com` (without `.exe` on Linux and macOS).
* The version of TLS ~~ (SSL connection using TLSv1\.[23]|^Tls1[23]$)
* The end of the validity ~~ (expire date: \S|^\d{1,4}[./-]\d{1,2}[./-]\d{1,4} \d)
* The expired certificate is refused ~~ (certificate has expired|CERT_EXPIRED)
@quiz
? A phishing page has a valid certificate and a lock. Is that possible?
+ Yes, the certificate only confirms the domain name
- No, authorities check every shop
- Only if the browser is out of date
- Only with HTTP
= Always read the domain name itself.
? A certificate for www.example.test is used on mail.example.test. Which error appears?
+ The name does not match
- The certificate has expired
- The issuer is unknown
- None, because the domain is the same :: Only a wildcard or a further entry would cover mail.
= The name must be in the Subject Alternative Name list.
? What does strict-transport-security do?
+ The browser uses only HTTPS for this site from now on
- It encrypts the cookies
- It checks passwords
- It renews the certificate
= So nobody can lead the first request to plain HTTP later on.

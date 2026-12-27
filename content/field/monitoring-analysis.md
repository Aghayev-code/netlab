%% poll-and-log | Wireshark: calculate the load from SNMP | 25 | wireshark | poll-and-log
A monitoring system asks a switch once a minute. In between, the switch reports events by itself. From three numbers you calculate the load of a line.
@steps
1. Open the file and filter for `snmp`. Open packet 1: version, *community*, and the object identifier it asks for.
2. In the answers (2, 4, 10) open *variable-bindings* and note the counter values and times.
3. The object `1.3.6.1.2.1.31.1.1.1.6.14` is *ifHCInOctets* of interface 14: bytes received since the start.
4. Calculate: (second value − first value) × 8 ÷ 60 seconds.
5. Filter for `syslog`. Which interface has a problem, and how often does it change its state?
6. Which of the messages has a different severity? Who caused it?
@plain A counter alone says little. Only the difference between two readings shows the consumption. || The electricity meter shows 38,500. Only when you compare it with last month do you know what you have used.
@quiz
?input What is the average load between the first two answers in Mbit/s?
+ 5
= 37,500,000 bytes × 8 ÷ 60 s = 5,000,000 bit/s.
?input Which interface keeps changing its state?
+ Gi1/0/9
= Down, up, down within 31 seconds: usually a cable, a plug or a device that restarts.
? What is wrong from a security point of view?
+ SNMPv2c with the community “public”, readable in plain text
- Polling once a minute is too often
- Syslog should use TCP port 80
- Counters must not be read
= SNMPv3 with authentication and encryption is the answer.
?input Which user configured the switch at 95 seconds?
+ admin
= It is in the message: “Configured from console by admin on vty0”. A name shared by many would tell you little.

%% docker-monitoring | Docker: monitor your first target | 45 | docker, browser
Uptime Kuma is a small open-source monitoring system with a web page.
@steps
1. Start it: `docker run -d --name kuma -p 127.0.0.1:3001:3001 louislam/uptime-kuma:1`.
2. Open `http://localhost:3001` and create the local administrator account.
3. Start something to watch: `docker run -d --name web nginx:alpine`, and connect both: `docker network create mon`, `docker network connect mon kuma`, `docker network connect mon web`.
4. In Kuma: **Add New Monitor**, type *HTTP(s)*, URL `http://web`, interval 20 seconds.
5. A second monitor: type *Ping*, target `web`.
6. `docker stop web`. How long does it take until Kuma reports it? What does the log say?
7. `docker start web`. Read duration and availability.
8. A third monitor, *TCP Port*, target `web`, port 81. Why does it fail while the others are green?
9. Clean up: `docker rm -f kuma web`, `docker network rm mon`.
@plain Monitoring asks regularly “are you there?”, so that you know it before the customers do. || A night watchman goes round every 20 minutes. If a window is open, he notices it by the next round at the latest.
@quiz
? You check every 60 seconds and alarm after three failures. When does the alarm come at the latest?
+ After about three minutes
- After 60 seconds
- After 20 seconds
- At once
= The fault may begin just after a check: up to 60 seconds, then two more checks.
? Ping is green, HTTP is red. What does it mean?
+ The host is alive, the web service is not
- The network is broken
- The monitoring is broken
- The host has been switched off
= That is why you monitor the service and not only the host.
? Why is an alarm after a single failure often a bad idea?
+ Single lost packets cause false alarms, and people stop reading them
- It costs too much electricity
- The first failure is always wrong
- The system cannot store it
= Alarm fatigue is a real danger.

%% wireshark-baseline | Wireshark: a baseline of your own network | 30 | wireshark
@steps
1. Record your own connection for ten minutes while you work normally.
2. **Statistics › I/O Graphs**: set the unit to *Bits/s*. Where are the peaks?
3. **Statistics › Conversations › IPv4**, sorted by bytes: which are the three largest?
4. **Statistics › Protocol Hierarchy**: share of TCP, UDP and QUIC.
5. Filter for `tcp.analysis.retransmission`. Divide the number by all TCP packets.
6. Write everything in a table with date and time. This is your baseline.
7. Repeat it while a video is running, and compare.
@plain Without knowing what is normal, you cannot say that something is wrong. || A doctor asks for your usual blood pressure. 140 is alarming for one person and an improvement for another.
@quiz
? 40 of 20,000 TCP packets are retransmissions. How do you judge that?
+ 0.2 percent, inconspicuous
- 2 percent, critical
- 20 percent, the line is broken
- It cannot be calculated
= 40 ÷ 20,000 = 0.002.
? Which statistic answers “who is using up the line?”
+ Conversations or Endpoints, sorted by bytes
- Protocol Hierarchy :: It shows which protocols, not who.
- Flow Graph
- Expert Information
= From there a right-click leads to the fitting filter.
? When is a baseline useful?
+ If it was recorded on a normal day and is renewed regularly
- If it was recorded during the fault
- If it contains only one second
- Only in networks with more than 1000 devices
= Afterwards you compare like with like, for example Monday 9 a.m. with Monday 9 a.m.

%% python-percentiles | Python: why the average deceives | 30 | python, terminal
You build a small monitoring probe of your own. It opens a TCP connection 30 times and calculates average, median and 95th percentile.
@steps
1. Save this as `probe.py`:

```
import socket, statistics, sys, time

host, port = sys.argv[1], int(sys.argv[2])
times, failed = [], 0
for _ in range(30):
    start = time.perf_counter()
    try:
        with socket.create_connection((host, port), timeout=2):
            times.append((time.perf_counter() - start) * 1000)
    except OSError:
        failed += 1
    time.sleep(0.2)
if times:
    times.sort()
    p95 = times[int(len(times) * 0.95)]
    print(f"average {statistics.mean(times):.1f} ms, median {statistics.median(times):.1f} ms, p95 {p95:.1f} ms")
print(f"{failed} of 30 failed")
```

2. Run it: `python probe.py example.com 443`, on Linux and macOS with `python3`. It takes under ten seconds.
3. Write down the three values and the number of failures.
4. Run it again while a large download or an upload is running. Which of the three values changes most?
5. Test a port on which nothing listens: `python probe.py localhost 9`. What does the last line say?
6. Decide on a limit for an alarm, using your normal values. Write one sentence saying why you chose it.
@plain The probe asks the same question 30 times, because a single answer can be luck. || You do not judge a bakery by one roll. After thirty mornings you know what it is usually like and how bad a bad day is.
@quiz
? Of 30 attempts, 27 take 20 ms and 3 take 900 ms. What does the median show?
+ 20 ms, the typical case
- 108 ms :: That is the average, a value that nobody experienced.
- 900 ms
- 460 ms
= The middle value of the sorted list is one of the 27 fast ones.
? Which value shows best that some users are suffering?
+ The 95th percentile
- The median
- The smallest value
- The number of attempts
= Here it is 900 ms. The median hides the three slow attempts.
? What does this probe measure?
+ Roughly the way there and back, plus the time for the name lookup
- The speed of the line in Mbit/s
- Whether the web page has the right content :: The TCP connection opens before any page is requested.
- The load of the server’s processor
= For the content you need an HTTP check in addition.

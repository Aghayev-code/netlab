%% monitoring-strategy | Monitoring Strategy | Measure what matters.
== user-metrics | What users notice, and what is normal | 13
@goals
- Derive measurements from what users experience
- Record a baseline before setting limits
- Choose meaningful thresholds
@terms
- SLI: Service Level Indicator, measured value that reflects the service quality
- SLO: Service Level Objective, target for this value
- Baseline: recorded normal course
- Percentile: value below which a given share of measurements lies
@theory
### Starting from the wrong end
Many monitoring systems begin with what is easy to measure: CPU, memory, interface load. After a year there are 9,000 values, and still the *user* reports the failure first. Begin at the other end: **What does someone who wants to work notice?**

| User says | Measured value |
|---|---|
| “I can’t get in” | Share of successful logins, tested every minute |
| “It’s slow” | Response time of the page, 95th percentile |
| “The call is choppy” | Loss, jitter, round-trip time to the call service |
| “No Internet” | DNS answer + download of a small page, *from the user’s network* |

These are **symptom** measurements. The technical ones (load, errors, temperature) are **cause** measurements: indispensable for searching, but bad for waking someone.
### Four values for every service
1. **Latency**: how long does it take? (failed requests separately)
2. **Traffic**: how much is requested?
3. **Errors**: which share fails?
4. **Saturation**: how full is the scarcest resource?
### Average deceives
Ten requests: nine take 50 ms, one takes 5 s. Average 545 ms: a value that *nobody* experienced. The **median** (50 ms) shows the typical case, the **95th percentile** (5 s) the bad one. With 20 requests per page view, almost every user hits the worst 5 %.
### Baseline first, then the threshold
Is 70 % load bad? On a backup line at 2:00: normal. On an internet line on Tuesday at 10:00 that otherwise shows 30 %: conspicuous. Collect at least **two to four weeks**, including the end of the month. Then:

- **Fixed** limits for physical boundaries: pool 90 % full, disk 85 %, optical power below −22 dBm
- **Deviation from normal** for things with a daily rhythm
- With a **duration**: “> 90 % for 10 minutes”, not at every spike
- **Trend**: “full in 14 days” is more useful than “85 % full”
@example All green
A shop is unreachable for customers for 50 minutes. In the monitoring room, everything is green: servers up, CPU normal, lines empty. *Too* empty, but nobody had a measured value for that. The cause was an expired certificate. Since then, a small program buys an article in the shop every minute from outside. This one test has since found four faults which 9,000 values had not shown.
@check
? Which measurement best reflects “the site is slow”?
+ 95th percentile of the response time, measured from the users’ network
- CPU of the web server
- Average load of the internet line
- Number of switches online
= What users experience, including the bad cases.
? Nine requests take 100 ms, one takes 4 s. Which statement is right?
+ The average of about 490 ms describes none of these requests
- The median is 490 ms
- All users wait for 490 ms
- The 95th percentile is 100 ms
= (900 + 4,000) / 10. Median 100 ms.
? What do you need before you can set a sensible threshold for a value with a daily rhythm?
+ A baseline over several weeks
- A faster switch
- An alarm on every change
- Nothing, 80 % always fits
= “Unusual” requires “usual”.

== alert-fatigue | Alarms that someone acts on | 12
@goals
- Separate alarm, ticket and graph
- Avoid cascades by dependencies
- Keep a list of alarms clean
@terms
- Alert fatigue: people stop reacting because most alarms are meaningless
- Dependency: a device behind a failed device is not reported separately
- Runbook: short instructions for one particular alarm
@theory
### The 400th mail
If 400 alarm mails arrive per day, people create a mail rule. Afterwards, the one real alarm is in the folder too. It is not laziness: whoever is woken for nothing 30 times will not hurry the 31st time. Every meaningless alarm makes the meaningful ones worse.
### Three outlets
| Outlet | Condition | Example |
|---|---|---|
| **Call / wake** | users affected *now*, and a human has to act *now* | shop login fails |
| **Ticket** | must be dealt with in the next few days | one of two power supplies dead; certificate expires in 21 days |
| **Graph / log** | only useful when searching | CPU 85 % for 3 minutes |

Test question for each alarm: **“What do I do when it arrives at 3 a.m.?”** If the answer is “look, and go back to sleep”, it is not an alarm.
### Damming the flood
- **Dependencies**: if the router of a branch fails, *one* message, not 45 for everything behind it.
- **Duration**: only after three failed measurements in a row.
- **Hysteresis**: alarm at 90 %, all-clear only below 80 %. Otherwise it flutters.
- **Grouping**: 12 access points on the same switch = one message.
- **Maintenance windows**: planned work does not wake anyone, but ends automatically.
### Every alarm carries a runbook
> **WAN-GRAZ down.** Impact: 40 people without ERP. Check: 1. Does the LTE backup work? (link) 2. Provider’s status page. 3. Provider hotline …, line number … Escalate after 30 min: …
### Hygiene
Once a month, look at the ten most frequent alarms: fix the cause, change the limit, or delete. And who monitors the **monitoring**? A second, simple system, elsewhere, which expects a sign of life every few minutes. Silence must be an alarm.
@example From 3,100 to 19
A team counts for one month: 3,100 alarms. For 61 % nobody did anything, 30 % were consequences of other faults. They delete, group, and introduce “3 measurements in a row”. The next month: 19 alarms, every single one read, two of them real failures that they noticed *before* the users. It was four afternoons of work and not a single new tool.
@check
? An alarm arrives several times a week, and each time the answer is “look and ignore”. What do you do?
+ Remove it as an alarm, or keep it as a graph only
- Send it to more people
- Make it louder
- Nothing, it does not hurt
= An alarm without action trains people to ignore alarms.
? The router of a branch fails, 45 devices behind it report “down”. What helps?
+ Dependencies between the monitored objects
- A higher polling rate
- A longer mail text
- 45 runbooks
= One cause, one message.
? One of two power supplies in the core switch is dead, everything is working. Which outlet?
+ Ticket
- Wake someone at night
- Only a graph
- Nothing
= Not urgent, but must not be forgotten either.

== challenge | Challenge: monitoring for five services | 12
@text
A company with 300 employees: **web shop** (60 % of turnover), **ERP** (internal), **telephony** (VoIP), **Internet access**, **backup** (nightly). Two people in IT, on-call duty by telephone. So far: ping to 80 devices, mail on every failure, 250 mails a day.
@quiz
? Which measurement do you set up first?
+ An external test that logs in to the shop every minute and puts an article in the basket
- CPU of the shop server
- Ping to the shop server from the LAN
- Temperature of the server room
= Biggest damage, view of the customer.
? What do you measure for telephony?
+ Loss, jitter and delay on the voice path, and registered telephones
- Only the CPU of the telephone system
- The number of calls per year
- Ping to each telephone every second
= What makes a conversation bad.
? How do you monitor the backup?
+ Alarm if no successful completion was reported by 6:00, plus regular restore tests
- Alarm when it starts
- Ping to the backup server
- Not at all, there is a log
= Absence of success is the fault; and a backup is only one once restored.
? For which events do you wake somebody at night? Choose two.
+ The shop cannot be used from outside for 3 minutes
+ Both internet lines have failed while the shop is hosted in-house
- One access point in the warehouse is offline
- A certificate expires in 30 days
= Impact now, action now.
? The 250 mails a day: what is the first step?
+ Sort by frequency and decide for each of the top ones: fix, adjust or delete
- Buy a new system
- Divide the mails between the two
- Set up a mail rule
= A new system with the old limits produces the same mails.

%% snmp | SNMP | Asking devices how they are.
== mib-oid | Manager, agent, MIB and OID | 12
@goals
- Explain the roles in SNMP
- Look up a value in the tree
- Choose the right interface counters
@terms
- Agent: program on the device that answers questions
- Manager: monitoring system that asks
- OID: Object Identifier, numerical path to a value
- MIB: Management Information Base, translation of the numbers into names and types
@theory
### A tree of numbers
Every value on a device has an address made of numbers:

```
1.3.6.1.2.1.1.3.0          sysUpTime         how long has it been running?
1.3.6.1.2.1.1.5.0          sysName           name
1.3.6.1.2.1.2.2.1.8.3      ifOperStatus.3    status of interface 3 (1 = up)
1.3.6.1.2.1.31.1.1.1.6.3   ifHCInOctets.3    bytes received on interface 3
1.3.6.1.4.1.9.…            enterprises.9     manufacturer-specific part (9 = Cisco)
```

The beginning `1.3.6.1.2.1` (*mib-2*) is the same for all manufacturers. Below `1.3.6.1.4.1`, everyone has their own branch. The final number is the *instance*: `.0` for single values, the index for tables.

A **MIB file** contains names, types and descriptions. Without it, everything works as well, but you only see numbers.
### Asking
```
snmpget  -v3 … sw1 IF-MIB::ifOperStatus.3
IF-MIB::ifOperStatus.3 = INTEGER: up(1)

snmpwalk -v3 … sw1 IF-MIB::ifName
IF-MIB::ifName.1 = STRING: Gi1/0/1
IF-MIB::ifName.2 = STRING: Gi1/0/2 …
```

*Get* fetches one value, *GetNext* the following one, *GetBulk* many at once. *Walk* is a series of them. Transport: **UDP 161**.
### Which ones do you need?
| OID | Purpose |
|---|---|
| ifHCInOctets / ifHCOutOctets | load (64 bits!) |
| ifInErrors, ifOutDiscards | faults, full queues |
| ifOperStatus, ifAdminStatus | broken or switched off? |
| ifHighSpeed | speed in Mbit/s |
| ifAlias | your description text |
| sysUpTime | restart detected |

Trap: the **index** may change after a restart or when installing a module. Then the graph “Uplink” suddenly shows a different port. Store by *ifName* and have the assignment persist (`snmp ifmib ifindex persist`).
@example Admin or oper?
A system reports 600 “interfaces down”. All of them are empty sockets. The condition was `ifOperStatus = down`. Better: `ifAdminStatus = up` **and** `ifOperStatus = down` **and** the description begins with “UPLINK” or “SRV”. Three messages remain, all real. Since then, empty ports are switched off, for security as well.
@check
? What is the task of the MIB?
+ It translates OIDs into names, types and descriptions
- It stores the measured values
- It encrypts SNMP
- It is a program on the switch
= The dictionary for the tree.
? Which two values together show “should be running but is not”? Choose two.
+ ifAdminStatus = up
+ ifOperStatus = down
- sysName
- ifHCInOctets = 0
= Admin is the intention, oper is the reality.
? What does the last part of ifOperStatus.3 mean?
+ The index of the interface
- The version of SNMP
- The status “down”
- The number of queries
= The instance in the table.

== polling-traps-v3 | Polling, traps and SNMPv3 | 13
@goals
- Calculate rates from counters
- Decide between polling and traps
- Configure SNMPv3 with authentication and encryption
@terms
- Trap: message from the device without confirmation
- Inform: trap with confirmation
- Community string: password of v1/v2c, transmitted in clear text
- authPriv: security level with authentication and encryption
@theory
### Counters only count
`ifHCInOctets` is not a speed but a kilometre counter. You need *two* readings:

```
rate = (reading2 − reading1) × 8 / seconds
load = rate / line speed
```

A 32-bit counter ends at 4,294,967,295 and starts again at 0 (**wrap**). At 1 Gbit/s this happens after 34 seconds! When polling every 5 minutes, several wraps go unnoticed. Therefore: 64-bit counters (*HC*).
::counter first=4294000000 second=36532704 seconds=60 speed=100 | A 32-bit counter has wrapped. Change the values, the interval and the counter size.

A *smaller* value can also mean: the device was restarted. `sysUpTime` tells you which.
### Asking or being told?
| | Polling | Trap |
|---|---|---|
| Who starts? | manager, every 1–5 min | device, immediately |
| Good for | curves, load, trends | events: port down, power supply |
| Weakness | does not see what happens in between | UDP 162, may be **lost**; a dead device sends nothing |

Use both: traps for speed, polling for certainty. *Inform* repeats until the manager confirms.
### SNMPv3 or not at all
v2c sends the community in clear text; “public” is known to everyone. With a *write* community, an attacker can download and change the configuration.

| Level | Protection |
|---|---|
| noAuthNoPriv | user name only |
| authNoPriv | signed (SHA) |
| **authPriv** | signed and encrypted (AES) |

```
snmp-server view MON iso included
snmp-server group MONITOR v3 priv read MON access 55
snmp-server user nms MONITOR v3 auth sha <…> priv aes 128 <…>
access-list 55 permit 10.90.0.10
no snmp-server community public
```

Read-only, only from the monitoring system, only in the management network. If old devices can do nothing but v2c: at least an ACL, an unusual string, never write access.
@example 12 % on a full line
A 1 Gbit/s uplink is supposed to be 12 % loaded, but users complain. The system was polling the 32-bit counter every 5 minutes. At real 900 Mbit/s it wraps about eight times per interval, and only the remainder is visible. After changing to `ifHCInOctets`, the graph jumps from 12 to 91 %. The line had been full for months, and the budget for a larger one had been refused with reference to the graph.
@check
?input Two readings, 60 s apart: 1,000,000 and 76,000,000 octets. What is the rate in Mbit/s?
+ 10
= 75,000,000 × 8 / 60 = 10,000,000 bit/s.
? A port goes down for 20 seconds, polling every 5 minutes. What shows it reliably and immediately?
+ A trap or inform
- The next poll of ifOperStatus
- The MIB
- The community string
= Between two polls, polling is blind.
? Which SNMP configuration is recommended?
+ v3 with authPriv, read-only, limited to the monitoring system by an ACL
- v2c with “public” and write access
- v1 because it is faster
- v3 with noAuthNoPriv
= Signed, encrypted, restricted.
@practice Calculate with a wrap | counter first=4290000000 second=20032704 seconds=300 speed=1000 bits=32
The two readings come from a 1 Gbit/s port.
? How many octets were transferred, assuming one wrap?
+ 25,000,000
- 4,269,967,296
- 20,032,704
- −4,269,967,296
= 4,294,967,296 − 4,290,000,000 + 20,032,704.
? Why does the tool nevertheless warn against this result?
+ At 1 Gbit/s the 32-bit counter can wrap several times in 300 seconds
- The line is too slow
- The readings are too large
- 64-bit counters do not exist
= After 34 s at full load.
? Switch the counter to 64 bits. After what time would it wrap at full load?
+ More than 4,000 years
- 34 seconds
- 5 minutes
- 68 seconds
= 2⁶⁴ × 8 / 10⁹ seconds.

== challenge | Challenge: load from raw counters | 14
@text
`ifSpeed` 100 Mbit/s, 32-bit counter `ifInOctets`, polled every 60 seconds. `sysUpTime` rose evenly up to 10:03.

```
10:00   4,010,000,000
10:01   4,160,000,000
10:02      15,032,704
10:03     165,032,704
10:04       2,400,000      sysUpTime: 41 seconds
```

Use the tool to check your calculations.
@tool counter first=4010000000 second=4160000000 seconds=60 speed=100
@quiz
?input What was the rate from 10:00 to 10:01, in Mbit/s?
+ 20
= 150,000,000 × 8 / 60.
? What happened between 10:01 and 10:02?
+ The counter wrapped once; the rate was 20 Mbit/s
- The device was restarted
- 4.1 billion octets were transferred backwards
- The line failed
= 4,294,967,296 − 4,160,000,000 + 15,032,704 = 150,000,000.
?input What was the load from 10:02 to 10:03, in percent of 100 Mbit/s?
+ 20
= 150,000,000 octets again.
? What happened between 10:03 and 10:04?
+ The device was restarted, the value of this interval must be discarded
- The counter wrapped again
- The load rose to over 500 Mbit/s
- Nothing
= sysUpTime 41 s. With a “wrap”, 551 Mbit/s would result, more than the line can do.
? How many seconds does this counter need at least for one wrap at full 100 Mbit/s (rounded)?
+ 344
- 34
- 3,440
- 60
= 2³² × 8 / 10⁸ = 343.6 s. Polling every 60 s is safe here, every 10 minutes would not be.
? The line is upgraded to 10 Gbit/s. What do you change?
+ Use ifHCInOctets with 64 bits
- Poll every 60 s, as before with 32 bits :: 3.4 s until the wrap.
- Switch to traps for the load
- Nothing
= Otherwise the values are worthless.

%% syslog-logging | Syslog and Central Logging | The network’s diary.
== severity-correlation | Severity, facility and correlation | 13
@goals
- Read a syslog line
- Set a sensible level for each destination
- Put events of several devices in order
@terms
- Severity: importance from 0 (emergency) to 7 (debug)
- Facility: which part of the system is reporting
- Correlation: linking related messages from different sources
@theory
### Anatomy of a line
```
<187>May  5 2026 09:02:14.331 UTC: %LINK-3-UPDOWN: Interface Gi1/0/24, changed state to down
 │    │                             │    │ │
 │    time, ideally with ms and UTC │    │ short name
 │                                  │    severity 3
 priority = facility × 8 + severity │
 187 = 23 × 8 + 3 (local7, error)   source
```

| No. | Name | Example |
|---|---|---|
| 0 | emergency | system unusable |
| 1 | alert | act immediately |
| 2 | critical | temperature |
| 3 | error | interface down |
| 4 | warning | configuration unsaved, limit exceeded |
| 5 | notice | user logged in, neighbour change |
| 6 | informational | ACL hit |
| 7 | debug | every packet |

`logging trap notifications` sends 5 **and everything more important** (0–5).
### Which level where?
- **Central server**: 6 (informational) for security devices, 5 for the others
- **Buffer in the device**: 6, large enough (for the case that the network is down)
- **Console**: 2–3. Otherwise a flood of messages blocks the CPU, just when you are typing.
- **Debug**: only purposefully, briefly, never permanently
### Central, because the device may be dead
Local logs are lost at a restart, and an attacker deletes them first. Send: UDP 514 (simple, lossy), TCP 514/601, or **TLS 6514**. Collect with rsyslog, syslog-ng, Loki, Elastic, Splunk, Graylog …
### Correlating
Requirement: **synchronised clocks** and one time zone. Then:

1. Find the **first** abnormal message, not the loudest one.
2. Sort by *cause → effect*: link → neighbour → route → service.
3. Look for what *should* be there but is missing.

```
09:02:14.331 core1  LINK-3-UPDOWN Gi1/0/24 down        ← cause
09:02:14.402 core1  OSPF-5-ADJCHG nbr 10.0.0.2 Down: Interface down
09:02:15.120 core2  OSPF-5-ADJCHG nbr 10.0.0.1 Down: Dead timer / interface
09:02:21.900 fw1    tunnel to Graz: peer unreachable
09:02:48.000 monitor  ERP Graz: timeout                ← reported to you
```

You receive the last line. The first one is what you are looking for.
@example Four minutes that did not exist
Two firewalls blame each other: according to the logs, each switched over *before* the other one. Impossible. One clock was 4:07 minutes slow, NTP had been blocked by an ACL for months. Corrected by the offset, the sequence was obvious within a minute: a defective optical module. The NTP rule was the measure from the review.
@check
? A message has severity 3. The device sends `logging trap 5`. Is it sent?
+ Yes, 3 is more important than 5
- No, only 5 is sent
- No, only 5 to 7 are sent
- Only by SNMP
= The level and everything more important, i.e. smaller.
? Why is debug on the console dangerous?
+ The flood can overload the device
- It deletes the configuration
- It is illegal
- It sends passwords by e-mail
= Slow serial console, high CPU load.
? Messages from five devices are to be put in order. What is the prerequisite?
+ Synchronised clocks and a common time zone
- The same manufacturer
- The same severity
- SNMPv3
= Otherwise effect comes before cause.

== retention | Retention, integrity and structure | 12
@goals
- Set a retention period with a reason
- Protect logs against changes
- Search structured data efficiently
@terms
- Retention: how long data is kept
- Integrity: proof that nothing was changed
- Parsing: splitting a line into fields
- SIEM: Security Information and Event Management, evaluates logs for security
@theory
### How long?
There is a pull in both directions. **Longer**: break-ins are often noticed only after weeks or months. **Shorter**: logs contain personal data (who, when, where), and that may only be stored for as long as a *purpose* requires.

| Kind | Orientation |
|---|---|
| Debug, details | days |
| Operation (link, neighbours) | 30–90 days |
| Logins, firewall, VPN | 90 days–1 year |
| Changes to systems | 1 year or more |
| Specific legal requirements | whatever they say |

These are common values, not legal advice: the rules of the country, the industry (payment cards, health) and the company decide. Write down purpose, period, who may look, and automatic deletion.
### Nobody may rewrite history
- **Send immediately** to a system on which the network administrators have *no* delete rights
- **Write once** storage or append-only
- **Hash chain**: each block contains the hash of the previous one; a subsequent change breaks all that follow
- Access to the logs is itself logged
### Lines become fields
Searching in text: slow and error-prone. Better to split on arrival:

```
{ "time":"2026-05-05T09:02:14.331Z", "host":"core1", "severity":3,
  "event":"link_down", "interface":"Gi1/0/24" }
```

Then questions become simple: *link_down per interface in the last 30 days, sorted by count* → the flapping port.
### Do not log
Passwords, session cookies, full contents of messages. A classic: a user types the password into the *user name* field, and it is in the log. Therefore restrict access even to “harmless” logs.
### Volume
A firewall writes 500 lines per second × 300 bytes = 13 GB per day. Before buying more storage: which lines has nobody ever queried? Permitted internal DNS queries are often half of everything.
@example The tenth week
In March a company notices an intruder. Question: since when? The firewall logs go back 14 days, and at the oldest entry the intruder is already there. The *VPN* logs were kept for 180 days for a different reason: first login from abroad on 9 January. Only with this date was it clear which backup was still clean. The restore from 8 January worked.
@check
? Why should logs be sent to a central system immediately?
+ They survive the failure of the device and cannot be deleted by an attacker there
- The device works faster without a clock
- Only this is legal
- It saves bandwidth
= Both reasons are good enough on their own.
? What determines the retention period?
+ Purpose, legal requirements and the time in which incidents are usually discovered
- Only the size of the hard disk
- For ever, to be on the safe side
- The severity alone
= Justified and documented.
? What must not end up in logs?
+ Passwords and session cookies
- Interface names
- Time stamps
- Severity
= Whoever can read the log could otherwise log in.

== challenge | Challenge: an outage from six diaries | 13
@text
Extract from the central log. All devices are synchronised by NTP, except one. It is known that **fw1**’s clock is exactly 2 minutes **fast**.

```
14:05:03 dist2   %LINK-3-UPDOWN: Te1/1 (to core1) changed state to down
14:05:03 core1   %SYS-5-RESTART: System restarted          (sent at 14:08:41 with the start time)
14:04:58 ups-b   Battery test failed. Output OFF
14:07:02 fw1     HA: peer fw2 lost, taking over as active
14:05:04 dist1   %LINK-3-UPDOWN: Te1/1 (to core1) changed state to down
14:05:05 dist1   %OSPF-5-ADJCHG: Nbr 10.0.0.1 Down
14:05:06 core2   %VRRP-6-STATE: Vlan10 Backup → Master
14:05:07 dist1   route to 0.0.0.0/0 now via core2
14:12:30 nms     Alarm: core1 not reachable (since 14:05)
```
@quiz
? Which event is the cause?
+ The battery test of UPS B with a switched-off output
- The restart of core1
- The takeover by fw1
- The OSPF loss on dist1
= 14:04:58, before everything else.
? At what time did fw1 really take over (hh:mm:ss)?
+ 14:05:02
- 14:07:02
- 14:09:02
- 14:03:02
= Two minutes fast: subtract. So fw2 also hung on UPS B.
? What do core1 and fw2 obviously have in common?
+ Both are supplied only by UPS B
- The same software
- The same VLAN
- Both are defective
= Both fail within seconds after its output switched off.
? How long was the default route missing on dist1, roughly?
+ 2 to 3 seconds
- 3 minutes 38 seconds
- 7 minutes
- Not determinable even approximately
= 14:05:04 to 14:05:07: the redundancy worked.
? What did not work well?
+ The alarm came 7 minutes after the failure
- OSPF
- VRRP
- The switchover of the firewall
= 14:05 → 14:12:30. And: only redundancy prevented a total outage.
? Which measure prevents recurrence?
+ Connect each device’s two power supplies to different UPSs
- Set fw1’s clock :: Useful, but not the cause.
- Update core1
- Switch off VRRP
= The single point of failure was the power supply.

%% flow-monitoring | Flow Monitoring | Who talks to whom, and how much?
== netflow-sampling | NetFlow, IPFIX and sFlow | 13
@goals
- Explain what a flow record contains
- Compare exact and sampled methods
- Answer typical questions with flow data
@terms
- Flow: packets with the same addresses, ports, protocol (and interface)
- Exporter: device that creates flow records
- Collector: system that receives and evaluates them
- Sampling: only every n-th packet is examined
@theory
### The itemised phone bill
SNMP says: “The line is 95 % full.” A capture says every word. In between is **flow**: like a phone bill. Who with whom, when, how long, how much. *Not* what was said.

```
start 02:14:03  duration 1,410 s   10.1.20.31:51022 → 198.51.100.77:443  TCP
packets 9,870,000   bytes 14.1 GB   flags S A P F   in Gi0/1  out Gi0/0
```

One record in one direction. The other direction is a second one. In IPFIX there are also bidirectional ones.
### Three families
| | NetFlow v5/v9 | IPFIX | sFlow |
|---|---|---|---|
| Origin | Cisco | standard (RFC 7011) | industry standard |
| Method | flow cache in the device, exact or sampled | the same, with free fields | **1 of n packets**, sent immediately |
| Memory in the device | yes | yes | hardly any |
| Typical | routers, firewalls | many | switches |

When is a record exported? At the end of the connection (FIN/RST), after inactivity (15 s), or for long ones at intervals (*active timeout*, 60 s–30 min). With 30 minutes, a large download only appears in the graph half an hour later, as a mountain at one point. Therefore: 60 seconds.
### Sampling: inaccurate and yet right
With 1:1,000, one packet represents a thousand. For **large** flows this is very precise, small ones are often completely missing. Rule of thumb for the error (95 %):

```
error ≈ 196 % / √(number of samples)       10,000 samples → 2 %     100 samples → 20 %
```

- “Who is filling the line?” → sampling is fine.
- “Did this PC contact that server *once*?” → only exact flows.
### Questions flow data answers
Top talkers · applications by port · conversations between sites · “what was going on last night?” · planning of lines · which rules does the firewall need?
@example Who called whom?
An administrator suspects streaming on a slow line. Top talkers of the last 24 hours: number 1 with 38 % is not a person but the *telephone system*: it sends its recordings to a cloud store every quarter of an hour, during the day. Moved to the night, the line runs freely. No packet content was needed, no colleague had been suspected without reason.
@check
? What is not contained in flow data?
+ The content of the communication
- The addresses
- The number of bytes
- The start time
= Metadata only. But even these are personal data.
? You want to know whether a certain PC ever contacted a certain server. Which source do you need?
+ Exact, unsampled flows (or firewall logs)
- sFlow with 1:4,096
- SNMP counters
- The ARP table of the server
= Sampling misses small connections.
? A line is loaded, and you want to know by whom. What is sufficient?
+ Sampled flows
- A complete recording for one week
- Traps
- Ping
= Large ones are represented reliably.

== anomalies | Detecting anomalies with flows | 12
@goals
- Recognise patterns of scans and exfiltration
- Use ratios and counts instead of contents
- Judge a finding against the baseline
@terms
- Fan-out: number of different targets of one host
- Exfiltration: data flowing out without permission
- Beaconing: regular small contacts with the same target
@theory
### Patterns without contents
| Pattern in the flows | Could be |
|---|---|
| One source, **many targets**, one port, 1–3 packets each | network scan |
| One source, one target, **many ports** | port scan |
| Many sources, one target, small packets | DDoS |
| Workstation → outside: 10× more **sent** than received | exfiltration, cloud backup |
| The same target **every 60 s**, always the same size | beacon, or a harmless update check |
| PC ↔ PC on 445/3389 | lateral movement |
| DNS to foreign servers, a lot of volume on 53 | tunnel |
| Internal host sends mail on port 25 | infected host |
### Three numbers per host
1. **Fan-out** per 5 minutes. A PC has 20–80 targets. 3,000 → look.
2. **Ratio** out/in. Workstations usually receive 5–20 times more than they send.
3. **New** targets: never seen in the network in the last 30 days.
### Harmless explanations
The monitoring system “scans” everything, by profession. A printer server has a high fan-out. Video calls send as much as they receive. A cloud backup looks like exfiltration. So: maintain a list of known roles, and *ask* before you isolate someone.
### The way to a judgement
Flow says *that*, and *how much*. Then: DNS log (which name?), firewall log (which user?), end device (which program?). And only if all that is not enough: a capture. This order saves work and protects privacy.
@example 03:10, 60 GB
A workstation in development sends 60 GB to a storage provider at night. Alarm. DNS: a well-known cloud. User: on holiday. Program: a synchronisation tool that the person had set up so as to be able to work from home. No attack, but a clear breach of rules: customer data in a private account. The same method, a different result, and good that nobody had written “hacker attack” in the subject line.
@check
? One host contacts 2,400 addresses on port 445 within two minutes, 1–2 packets each. What is this?
+ A scan, possibly a worm
- A backup
- A video conference
- Normal use of a file server
= Large fan-out, tiny flows.
? A PC sends 14 GB and receives 60 MB. Why is this conspicuous?
+ Workstations normally receive much more than they send
- 14 GB is technically impossible
- 60 MB is too little for DNS
- It is not conspicuous
= Ratio 230:1.
? What do you do before isolating a conspicuous host?
+ Compare with known roles, DNS, user and program
- Immediately report it to the press
- Delete the flow data
- Restart the switch
= Except in the case of clear, ongoing damage.

== challenge | Challenge: what filled the line at 2:14? | 12
@text
Internet line 200 Mbit/s, load normally 5 % at night, last night 02:14–02:52 at 98 %. Users in the night shift reported failures of the till system. Flow data for this period (exact, total 55.9 GB):

```
source          target              port   flows   bytes out   bytes in   first seen
10.4.9.12       198.51.100.77        443      1     51.2 GB     0.3 GB    target new
10.4.9.12       198.51.100.77         53     36      0.0 GB     0.0 GB    –
10.4.7.0/24     203.0.113.10         443    410      0.4 GB     1.9 GB    known (till cloud)
10.4.1.5        192.0.2.123          123     38      0.0 GB     0.0 GB    known (NTP)
10.4.2.31       198.51.100.9         443     12      0.1 GB     2.0 GB    known (updates)
```

Inventory: 10.4.9.12 = video recorder of the cameras, network “building services”. The manufacturer’s cloud is *not* 198.51.100.77.
@quiz
?input What average rate results from 51.2 GB (10⁹) in 38 minutes, in Mbit/s (rounded to whole numbers)?
+ 180
+ 179
= 51.2 × 8 × 1,000 / 2,280 ≈ 179.6.
? Why did the till system suffer?
+ It shares the line, whose outgoing direction was full
- The till cloud was attacked
- DNS failed
- The tills were scanned
= 1.9 GB of its own traffic would not have been a problem.
? What is suspicious about the recorder? Choose two.
+ The target has never been seen before
+ It sends a large amount to an address that is not its manufacturer’s cloud
- It uses port 443
- It has a private address
= New target + large volume out + role does not fit.
? What do you do first?
+ Block the connection of 10.4.9.12 to the outside and secure logs, leaving the device switched on
- Switch the recorder off and reset it to factory settings
- Delete the flows
- Double the line
= Stop the outflow, preserve evidence.
? Which design measure would have prevented this? Choose two.
+ Building services may only reach explicitly permitted targets
+ Alarm when an internal host sends more than a few GB to a new target
- More bandwidth
- Shorter DHCP leases
= Least privilege and detection.

%% streaming-telemetry | Streaming Telemetry | From polling to pushing.
== models-dashboards | Models, encodings and dashboards | 13
@goals
- Explain how streaming telemetry differs from SNMP
- Classify YANG, gNMI and OpenConfig
- Build a dashboard that answers a question
@terms
- YANG: language that describes the structure of configuration and state data
- gNMI: protocol for subscribing to and changing such data (gRPC, HTTP/2, TLS)
- Time-series database: store for values with a time stamp and labels
- Cardinality: number of different label combinations
@theory
### Subscribe instead of asking
With SNMP, the manager asks 500 devices every 5 minutes for 200 values, one after the other. With **streaming telemetry**, it tells the device *once*: “Send me these values every 5 seconds, and that one immediately on every change.”

```
gnmic -a sw1:57400 subscribe
   --path /interfaces/interface[name=eth1]/state/counters --stream-mode sample --sample-interval 5s
   --path /interfaces/interface/state/oper-status          --stream-mode on-change
```

| | SNMP | Streaming |
|---|---|---|
| Start | manager asks | device sends |
| Interval | 1–5 minutes | 1–10 seconds, or on change |
| Transport | UDP | TCP + TLS |
| Structure | OID numbers | **YANG** paths with names |
| Load on the device | rises with every manager | low per value |
### Models
**YANG** describes: “An interface has a name, a counters container with in-octets: 64 bits.” From this, documentation, checks and code are generated. **OpenConfig** = models across manufacturers; in addition, each has its own (*native*), usually more complete. The same model is also used by NETCONF and RESTCONF for configuring.
### Storing
`in_octets{device="sw1", if="eth1"} 81726312 @ 14:05:05`. Database: Prometheus, InfluxDB, VictoriaMetrics. Watch the **cardinality**: every combination of labels is its own curve. A label “client IP” turns 500 curves into 5 million.

Raw data for 14 days, 5-minute averages for a year. When compressing, always keep the **maximum** as well, not only the average.
### A good panel
Each panel answers *one question*, which is its title: “Is the internet line sufficient?” Arrange from top to bottom: service OK? → which part? → details. Zero at the bottom of the axis, unit, limit as a line. 40 panels on one page answer nothing.
@example Wallpaper
On the large screen in the operations room, 60 graphs glow. In a failure, someone asks: “Where do I see whether Graz works?” Nobody knows. The new first page has six fields: one per site, green or red, the reason underneath. Everything else is one click deeper. It looks less impressive and is used.
@check
? What is the main difference between streaming telemetry and SNMP polling?
+ The device sends subscribed values by itself, at intervals or on change
- It uses UDP
- It needs no network
- It only transmits text
= Subscribe once.
? What does YANG describe?
+ The structure and types of configuration and state data
- The colour of a dashboard
- The encryption of SNMP
- A database
= A data model.
? You add the client IP as a label to a metric. What happens?
+ The number of time series explodes
- The accuracy of the clock improves
- Nothing
- The data becomes smaller
= Cardinality.

== migration-bursts | Microbursts and migration from SNMP | 12
@goals
- Explain what averages conceal
- Decide what to replace first
- Run both systems in parallel
@terms
- Microburst: very short overload, often milliseconds
- Output drop: packet discarded because the queue was full
- Aggregation: combining many values into one
@theory
### Five minutes hide everything
A line at 100 % for 0.4 seconds, then quiet again. In this time, the queue overflows and packets are lost. In the 5-minute graph: 17 %.
::load id=burst window=300 | Change the interval. From which point do the bursts become visible?

Calculate: 0.4 s of 100 % in 300 s contributes 0.13 percentage points. Nobody sees that. But a phone call hears it.

If the graph is calm and yet packets are being dropped, believe the **drop counter**: `ifOutDiscards`, `show interfaces | include drops`. It counts every single one, no matter how short the burst.
### Where do bursts come from?
- Ten servers answer *one* question at the same time (*incast*)
- 10 Gbit/s in, 1 Gbit/s out: the device in between has to buffer
- Backups and snapshots starting on the full minute
- Video key frames

Remedies: distribute start times, larger buffers in the right place, QoS so that voice does not wait, limit the sender (*shaping*), a faster port.
### Which to replace first?
SNMP is not dead. Many devices can do nothing else, and for “temperature every 5 minutes” it is sufficient. Order for the change:

1. **Uplinks and drop counters** in the core: greatest benefit from seconds
2. **On-change** for link, BGP and OSPF states
3. Optical levels, queues
4. Access switches, UPS, printers: *stay* with SNMP

Run both **in parallel** for a few weeks and compare. If the curves deviate, one of the two calculations is wrong, and better to find that out before the old system goes.
@example 17 % and yet choppy
For months, calls at a site break up for fractions of a second. Line: 17 % on average, therefore “not the network”. A look at the switch: 48,000 output drops per hour. Telemetry every second shows peaks exactly every 25 seconds: a database synchronises with 10 Gbit/s behind a 1 Gbit/s port. The sender was limited to 600 Mbit/s. Synchronising takes 0.3 seconds longer, calls are clean.
@check
? A line is at 100 % for 3 s and at 10 % for the remaining 297 s. What does the 5-minute average show?
+ About 11 %
- 100 %
- 55 %
- 3 %
= (300 + 2,970) / 300 = 10.9 %.
? Which SNMP value reveals microbursts even with slow polling?
+ Output discards
- sysUpTime
- ifOperStatus
- ifAlias
= The counter does not forget.
? What do you migrate to streaming first?
+ Uplinks and drop counters in the core
- The printers
- The UPS in the cellar
- Everything on one weekend
= Where seconds matter.

== challenge | Challenge: detect a microburst | 14
@text
The call centre complains about dropouts “every now and then”. The monitoring system polls every 5 minutes. Use the tool with the line “Short bursts” and switch between the intervals.
@tool load id=burst window=300
@quiz
?input Read the highest value with averages over 5 minutes, in percent (rounded to whole numbers).
+ 17
+ 18
= One single point, completely harmless.
? What is the highest value with averages over 1 second?
+ About 50 %
- 100 %
- 17 %
- About 5 %
= Even one second conceals half of it, since the burst lasts only 0.4 s.
? At which interval do you see the real 100 %?
+ 100 ms
- 1 second
- 10 seconds
- 1 minute
= The interval must be shorter than the event.
?input At what distance do the bursts recur, in seconds?
+ 25
= At 0:12, 0:37, 1:02 …
? What does this regularity indicate?
+ A job with a fixed schedule, not random user traffic
- A defective cable
- A broadcast storm
- A DDoS attack
= Machines are punctual.
? How do you prove this without a new monitoring system?
+ Poll the output discards of the port before and after, and capture briefly on the port
- Increase the 5-minute average to 1 hour
- Restart the switch
- Ask the users to count
= The counter proves loss, the capture shows the sender.

%% capture-methods | Capturing Packets | In the right place at the right time.
== taps-spans | Mirror ports, TAPs and host captures | 13
@goals
- Choose a capture method without distorting the result
- Know the limits of a mirror port
- Choose the capture point according to the question
@terms
- SPAN / mirror port: the switch copies traffic to a port
- TAP: device in the cable that copies all signals
- Promiscuous mode: network card also accepts frames for others
@theory
### Three ways
| | Advantage | Weakness |
|---|---|---|
| **On the host** (tcpdump, dumpcap, pktmon) | immediate, sees what the program sees | loads the host; sees packets *before* the network card processes them |
| **Mirror port** | no interruption, any port | copies are dropped if overloaded; errors are filtered; times imprecise |
| **TAP** | complete, incl. damaged frames, precise times | must be plugged in (interruption), costs money |

Why not simply plug your laptop into the switch? A switch only sends frames to the port of the recipient. You would see broadcasts and your own traffic.
### Overflow in the mirror
A port with 1 Gbit/s in *both* directions generates up to **2 Gbit/s** of copies. The mirror port can do 1 Gbit/s. The rest is dropped silently, and you will search for “losses” which do not exist. Therefore: mirror only one direction, or use a faster port.

```
monitor session 1 source interface Gi1/0/5 rx
monitor session 1 destination interface Te1/1/1
```

*RSPAN* carries the copy in a VLAN to another switch, *ERSPAN* over IP (GRE).
### Deceptions of a host capture
- **Checksum wrong** on all outgoing packets: the network card calculates it later (*offload*). Harmless.
- **Packets with 9,000 or 60,000 bytes** despite an MTU of 1,500: the card splits and combines (*TSO/LRO*).
- **No retransmissions visible at the sender?** They are visible, but whether the first one was lost on the way only the *other side* shows.
### Where?
Question first, then place. “Does the request arrive at the server?” → at the server. “Does the firewall discard it?” → **before and after** the firewall, simultaneously. “Where is time lost?” → at the client *and* at the server; the difference is the network.
@example Loss that did not exist
In a mirror capture, 3 % of the packets are missing. “Our backbone loses packets!” But the servers have acknowledged *all* of the missing ones. An acknowledged packet cannot have been lost. The mirror port was overloaded. Rule: **“ACKed segment that wasn’t captured” is a fault of the recording, not of the network.**
@check
? You connect a laptop to a free switch port and start Wireshark. What do you see of the traffic between two other hosts?
+ Practically nothing apart from broadcasts and multicasts
- Everything
- Only the TCP handshakes
- Only encrypted packets
= The switch forwards selectively.
? In a host capture, all outgoing packets have wrong checksums. What is the reason?
+ The network card only calculates them after the capture point
- The cable is defective
- An attack
- The router is changing them
= Checksum offload.
? Does a firewall discard packets? Where do you capture?
+ Before and after the firewall at the same time
- Only at the client
- Only at the server
- On the Internet
= In before but not after = proof.

== filters-privacy | Capture filters, ring buffers and permission | 12
@goals
- Write capture filters (BPF)
- Set up long recordings with a ring buffer
- Capture lawfully and with restraint
@terms
- BPF: Berkeley Packet Filter, language of capture filters
- Ring buffer: fixed number of files, the oldest is overwritten
- Snaplen: how many bytes of each packet are stored
@theory
### Two filter languages
**Capture filters** decide what is *stored* (BPF). What you do not store is lost. **Display filters** only hide. They look different:

| Purpose | Capture (BPF) | Display (Wireshark) |
|---|---|---|
| Host | `host 10.1.0.5` | `ip.addr == 10.1.0.5` |
| Port | `tcp port 443` | `tcp.port == 443` |
| Network | `net 10.1.0.0/16` | `ip.addr == 10.1.0.0/16` |
| Not my SSH | `not port 22` | `!(tcp.port == 22)` |
| SYN only | `tcp[tcpflags] & tcp-syn != 0` | `tcp.flags.syn == 1` |

Rule: capture **generously** (one host completely, including ARP, DNS and ICMP), display narrowly. Whoever only stores `tcp port 443` never sees that DNS was the cause.
### The fault comes at 3 a.m.
```
tcpdump -ni eth0 -s 128 -C 100 -W 50 -w /var/cap/ring.pcap host 10.1.0.5
```

`-C 100` = 100 MB per file, `-W 50` = 50 files, then overwrite: never more than 5 GB. `-s 128` stores only the first 128 bytes: headers complete, contents hardly at all. That saves space **and** protects privacy. When the fault occurs, stop within the time covered by the ring. (Calculate: 5 GB at 20 Mbit/s ≈ 33 minutes!)
### May I do this?
A capture may contain passwords, mails, health data. In most countries, intercepting *other people’s* communications without permission is a criminal offence, even for administrators.

- **Purpose** and **order** in writing (ticket), as restricted as possible: host, port, time
- Observe company rules; involve data protection and the employees’ representatives where required
- Store encrypted, limit access, **delete** after completion
- Before passing on to a manufacturer: shorten, anonymise (`editcap -s 96`, TraceWrangler)
- At home and in the laboratory: your own devices

This is an orientation, not legal advice. When in doubt: ask *first*.
@example The attachment
An engineer sends the manufacturer a 2 GB capture “for analysis”. It contains the unencrypted mail traffic of the personnel department. The network fault was harmless, the data protection incident was not: report to the authority, notification of those affected. With `-s 96` and a host filter, the file would have been 20 MB in size and contained the same information about the fault.
@check
? What is the effect of a capture filter that is too narrow?
+ Packets that are needed later were never stored
- The packets are only hidden
- The recording becomes larger
- None
= Not recoverable.
? Which options limit a permanent recording to 5 GB?
+ -C 100 -W 50
- -s 128
- -n
- -i eth0
= 50 files of 100 MB.
? What do you need before capturing other people’s traffic at work?
+ A purpose, a mandate and compliance with the rules
- Only the administrator password
- Nothing, the network belongs to the company
- A faster laptop
= Technical possibility is not permission.

== challenge | Challenge: five hypotheses, five capture points | 12
@text
Path: **PC** – SW1 – **FW** – R1 – Internet – R2 – LB – **SRV1/SRV2**. You may capture at: (1) PC, (2) FW inside, (3) FW outside, (4) LB inside, (5) SRV1. For each hypothesis, choose the smallest set of points which can *prove* or *refute* it.
@quiz
?match Assign the capture points.
+ The firewall discards the SYN-ACK -> FW inside and FW outside simultaneously
+ The PC sends its DNS queries to the wrong server -> PC alone
+ SRV1 receives no requests from the load balancer -> LB inside and SRV1 simultaneously
+ The server thinks for a long time before answering -> SRV1 alone
+ The Internet between the sites loses packets -> FW outside and LB inside simultaneously
= “Something disappears in X” always needs both sides of X.
? A mirror port with 1 Gbit/s is to copy a port with 800 Mbit/s in and 700 Mbit/s out. What happens?
+ About a third of the copies are lost
- Everything fits
- The original connection becomes slower
- The switch refuses
= 1,500 Mbit/s into 1,000.
? The fault occurs once a night. How do you set up the recording?
+ Ring buffer with a sufficient time window, stopped automatically by the alarm
- One file without a limit
- Someone sits next to it
- Only ICMP
= The disk does not fill up, and the moment is included.
? You need headers and times, not contents. Which option do you set?
+ A short snaplen, for example 128 bytes
- Promiscuous mode off
- A longer MTU
- A display filter
= Less data, less risk.
?input A ring of 40 files of 250 MB (10⁶ bytes); traffic 80 Mbit/s. How many minutes does it cover (rounded to whole numbers)?
+ 17
+ 16
= 10,000 MB / 10 MB/s = 1,000 s ≈ 16.7 min.

%% wireshark-skills | Working with Wireshark | From flood to finding.
== display-filters | Display filters in depth | 13
@goals
- Combine conditions precisely
- Avoid the pitfalls with != and addresses
- Find a filter you do not know
@terms
- Field: named part of a packet, for example `tcp.dstport`
- Operator: comparison such as ==, >, contains
@theory
### Building blocks
```
dns                                   protocol present
ip.addr == 192.168.1.20               sender OR recipient
tcp.dstport == 443                    only the destination
frame.len > 1000                      comparison
http.host contains "shop"             part of a text
tcp.flags.syn == 1 and tcp.flags.ack == 0      connection attempts
(dns or arp) and not ip.addr == 192.168.1.1    parentheses
tcp.stream == 4                       one conversation
```
::capture id=morning | Try the filters. This capture was built from real bytes and can also be opened in Wireshark.
### Filters that find faults
| Filter | Shows |
|---|---|
| `tcp.analysis.retransmission` | repeated segments |
| `tcp.analysis.zero_window` | receiver full |
| `tcp.flags.reset == 1` | aborted, rejected |
| `dns.flags.rcode == 3` | name does not exist |
| `http.response.code >= 400` | web errors |
| `icmp.type == 3` | “unreachable” |
| `tls.handshake.type == 1` | Client Hello with the server name |
### Pitfalls
- `ip.addr != 10.0.0.5`: `ip.addr` stands for *two* fields. Older versions of Wireshark understood “at least one of the two is different”, which is almost always true. Since version 4 it means “neither”. Unambiguous everywhere: `!(ip.addr == 10.0.0.5)`.
- `tcp.port == 80 or 443` is wrong. Correct: `tcp.port == 80 or tcp.port == 443`, or in Wireshark `tcp.port in {80, 443}`.
- `http` does not show the ACKs belonging to it. For the entire conversation: follow the stream.
### Finding a filter without knowing it
Click on the field in the packet → the name appears in the status bar at the bottom. Right-click → *Apply as Filter → Selected*. This way, you learn the names by the way.
@example Three filters, one diagnosis
“The PC does strange things in the morning.” 40,000 packets. `dns.flags.rcode == 3`: 300 queries for `wpad` and an old server name. `tcp.flags.syn == 1 and tcp.flags.ack == 0`: 60 attempts to 10.9.9.9, always three in a row, never an answer. `ip.addr == 10.9.9.9`: the old print server. A login script was still looking for it, 20 seconds per attempt. Four minutes from the file to the cause.
@check
? Which filter shows only connection attempts, not the answers?
+ tcp.flags.syn == 1 and tcp.flags.ack == 0
- tcp.flags.syn == 1
- tcp.flags.ack == 1
- tcp
= The SYN-ACK also carries SYN.
? How do you unambiguously exclude a host?
+ !(ip.addr == 10.0.0.5)
- ip.addr == not 10.0.0.5
- host != 10.0.0.5
- ip.src != 10.0.0.5 only
= Independent of the version.
? You see a field and want to filter by it but do not know its name. What do you do?
+ Click on it: the name is in the status bar, or “Apply as Filter”
- Guess
- Restart Wireshark
- Export the packet to a table
= The fastest reference there is.
@practice Filter precisely | capture id=morning
Apply filters and read off the number of packets.
? How many packets does `dns or arp` show?
+ 11
- 7
- 4
- 72
= 7 DNS and 4 ARP.
? Which host sent the only RST?
+ 192.168.1.20
- 192.168.1.10
- 203.0.113.99
- 192.168.1.1
= tcp.flags.reset == 1.
? Which name does `dns.flags.rcode == 3` reveal?
+ wpad.example.test
- portal.example.test
- api.example.test
- printer.example.test
= No such name.

== streams-stats | Following streams, statistics and profiles | 12
@goals
- Get an overview of an unknown capture in two minutes
- Follow a stream
- Set up a view for each task
@terms
- Stream: all packets of one connection
- Expert Information: Wireshark’s list of conspicuous events
- Profile: saved combination of columns, colours and filters
@theory
### The first two minutes
Do not start at packet 1. Get an overview:

1. **Statistics → Capture File Properties**: how long, how many, any losses?
2. **Protocol Hierarchy**: what is there at all? 30 % of an unknown protocol?
3. **Conversations** (sort by bytes, then by duration): who is talking?
4. **Analyze → Expert Information**: retransmissions, resets, warnings, with counts
5. **I/O Graph**: when does something happen? where is a gap?

Only then: a filter on *one* conversation, and there from the first packet.
### Follow
Right-click → *Follow → TCP Stream* shows the contents as a dialogue, both sides in different colours, and sets the filter `tcp.stream eq n`. With TLS, you only see gibberish. With HTTP, everything. Even passwords.
### Columns are the best tool
The standard view has “Time” since the start. More helpful:

- **Delta displayed** (time since the previously *displayed* packet): waiting times catch your eye
- `tcp.stream`
- `tcp.time_delta`: time within this connection
- `http.host`, `dns.qry.name`, SNI: names instead of addresses

Sort by delta in descending order: the longest pause is at the top.
### Profiles
One profile per task, switch at the bottom right: “DNS” with columns name, response code, time; “TCP” with stream, sequence, window; “VoIP” … Colours: red for retransmissions and resets, the rest rather calm. You can take the profile folder with you to other computers.
### Command line
```
tshark -r file.pcapng -q -z conv,tcp                conversations as a table
tshark -r file.pcapng -Y "dns.time > 0.5" -T fields -e dns.qry.name -e dns.time
```

Good for large files and repeated tasks.
@example The gap
A program starts slowly: 21 s. 9,000 packets in this time. Sort by *delta*: three gaps of 7 seconds each. Before each one, an identical packet: a query for a licence server which no longer exists. Whoever scrolls through 9,000 lines sees activity everywhere. Whoever sorts by pauses sees *inactivity*, and that was the fault.
@check
? What do you look at first in an unknown capture?
+ Properties, protocol hierarchy and conversations
- Packet 1 and then the next ones in order
- The colours
- The contents of the first HTTP request
= Overview before detail.
? How do you find the longest waiting time quickly?
+ Sort by the time difference to the previous displayed packet
- Sort by packet size
- Filter for arp
- Count the packets
= Delta column.
? What does “Follow TCP Stream” show with HTTPS?
+ Unreadable, encrypted data
- The password in clear text
- Nothing, the menu item is missing
- Only the DNS query
= Without the session keys, no contents.

== challenge | Challenge: ten questions about a capture file | 20
@text
Load the practice file into the analyser, or download it and open it in Wireshark: both work. The scenario: *“This morning everything was strange.”* The PC is 192.168.1.10. Use filters, conversations and *follow stream*. Later you can open your own recordings here in the same way; they do not leave your browser.
@tool import sample=morning
@quiz
? Why does the first name resolution take over a second?
+ The first DNS server 192.168.1.5 does not answer, only the second one does
- The name does not exist
- The web server is slow
- ARP fails
= Packet 3 without an answer, a new attempt to 192.168.1.1 after one second.
? Which IP address does portal.example.test have?
+ 198.51.100.20
- 203.0.113.40
- 192.168.1.1
- 203.0.113.99
= Packet 7.
?input How many packets carry the mark “TCP Dup ACK”?
+ 3
= tcp.analysis.duplicate_ack; the third triggers the fast retransmission.
?input What is the number of the packet with the fast retransmission?
+ 25
= tcp.analysis.fast_retransmission
? Which server name does the PC give in the TLS Client Hello?
+ api.example.test
- portal.example.test
- wpad.example.test
- None, it is encrypted
= The SNI is readable in clear text.
? What happens when connecting to 192.168.1.20 on port 445?
+ The host refuses: RST
- A firewall silently discards
- The connection works
- The name is not found
= Answer after 0.4 ms: reachable, but no service.
? What happens with 203.0.113.99:8443?
+ Three SYNs, never an answer
- An immediate RST
- An ICMP message
- A TLS error
= Packets 53 to 55: filtered or not reachable.
? Which password was transmitted in clear text?
+ Copier-114
- admin
- printer
- Summer-2025
= Follow the stream to 192.168.1.30: POST /login over HTTP.
?input Which MTU does the router 203.0.113.1 report?
+ 1400
= icmp: fragmentation needed.
? How does the PC react to it?
+ It sends the data again in two smaller segments
- It gives up
- It sends the same packet again
- It increases the MTU
= Packets 61 and 62: 1,360 and 100 bytes. Path MTU discovery works.

%% tcp-analysis | TCP Analysis | Reading a conversation’s health.
== symptoms | Retransmissions, duplicates and resets | 13
@goals
- Assign symptoms to causes
- Judge the number instead of the mere existence
- Read resets by sender and time
@terms
- Fast retransmission: repetition after three duplicate ACKs
- RTO: retransmission timeout, repetition after waiting
- Out-of-order: packet arrives after a later one
- RST: immediate termination
@theory
### What the marks mean
| Mark | Happened | Cost |
|---|---|---|
| *Previous segment not captured* | a gap: lost, or late, or missed by the recording | – |
| *Dup ACK* | receiver: “I am still waiting for byte X” | little |
| *Fast retransmission* | sender reacts to 3 dup ACKs | about 1 RTT |
| *Retransmission* (after RTO) | nothing came back at all | 200 ms to seconds, throughput collapses |
| *Out-of-order* | different paths | little |
| *Spurious retransmission* | had already arrived | hint of a delay |

A few repetitions are **normal**: TCP deliberately accelerates until something is lost. Under 0.1 % is unremarkable, above 1 % noticeable, above 3 % bad. Calculate the ratio, instead of being frightened by red lines.
### Where was it lost?
Captured **at the sender**: you see the original *and* the repetition → loss lies behind you. Captured **at the receiver**: you see the gap, then the repetition → loss before you. If you see original and repetition at the receiver, the *ACK* was lost or late.
### Reading a reset
| Pattern | Meaning |
|---|---|
| SYN → RST at once | port closed |
| SYN → RST, but TTL differs from the server’s other packets | a device *in between* refuses |
| Data flows, then RST from the server | program crashed or terminated |
| After exactly 300 or 3,600 s of silence: RST or nothing | firewall or load balancer has forgotten the connection |
| Client sends RST after all data | browser saves the friendly goodbye; harmless |

Remedy for idle connections: *keepalive* shorter than the timeout of the firewall.
### SYN without an answer
1 s, then 2, then 4 … between the attempts: nothing comes back. Capture on the other side decides whether it arrives there.
@example 3,600 seconds
Database connections “break off at random”. In the captures, RST always comes after a pause of exactly 3,600 seconds, and the TTL of the RST is 63 instead of 57. So not from the server, but from the firewall one hop away: its table forgets idle connections after an hour. Keepalive every 10 minutes: solved. Two teams had previously exchanged database drivers.
@check
? Three duplicate ACKs are followed immediately by the missing segment. What is this called?
+ Fast retransmission
- RTO
- Handshake
- Zero window
= Without waiting for the timer.
? A reset has a clearly different TTL from the other packets of the server. What do you suspect?
+ A device in the path sent it
- The server has two power supplies
- A DNS fault
- An MTU problem
= A different distance, therefore a different sender.
? 40 retransmissions in 100,000 packets. How do you judge this?
+ Unremarkable, 0.04 %
- A serious fault
- The line must be replaced
- An attack
= Ratio, not absolute number.

== windows-response | Window, throughput and response time | 13
@goals
- Recognise receiver, network and sender limits
- Read a sequence graph
- Separate network time from server time
@terms
- Receive window: how much the receiver can still accept
- Congestion window: how much the sender believes the network can take
- Zero window: receiver is full
- Bytes in flight: sent but not yet confirmed
@theory
### Who is slowing down?
A sender is slowed by exactly one of three:

| Limit | In the capture |
|---|---|
| **Receiver** | bytes in flight = receive window; *Window full*, *Zero window* |
| **Network** | bytes in flight well below the window, rise and drop after losses (saw teeth) |
| **Sender** | pauses, although window and network have room: the program delivers nothing |

*Zero window* means: the program on the receiving side does not fetch the data. Overloaded PC, slow hard disk, a paused video. The network is innocent.
### Window and scaling
The field has 16 bits, max. 65,535. In the handshake, both sides agree on a factor (*window scale*). If the handshake is **missing** in the recording, Wireshark does not know the factor and shows windows that are far too small. So always start recording *before* the connection.
### The sequence graph
*Statistics → TCP Stream Graphs → Time Sequence*:

```
 bytes │            ╱  steep and even: good
       │         ╱
       │     ───       horizontal: pause – who is it waiting for?
       │   ╱
       │ ╱              small step back: retransmission
       └────────────── time
```

The gradient is the throughput.
### Response time: three numbers
1. **iRTT**: SYN → ACK of the handshake = pure network
2. **Time to first byte** from the request
3. **Transfer**: first to last byte

`server time ≈ time to first byte − iRTT`. This works if the capture is at the client. The ACK of the request before the answer is additional evidence that it *arrived*.
@example Zero window
“The network is too slow for our CAD files.” The capture on the workstation shows: every 2 seconds *Zero window* **from the workstation**. A virus scanner was checking each block before the program could accept it. An exception for this directory made loading four times as fast. The new 10-gigabit network that was already being tendered was not needed.
@check
? The receiver repeatedly reports “Zero window”. Where is the bottleneck?
+ In the program or computer of the receiver
- In the network
- In the sender
- In DNS
= Its buffer is not being emptied.
? Handshake 20 ms, first byte of the answer 1,520 ms after the request. How large is the server time, roughly?
+ 1.5 s
- 20 ms
- 1,540 ms of network time
- Cannot be estimated
= 1,520 − 20.
? Wireshark shows a window of 500 bytes, and yet it is running fast. What is likely?
+ The handshake is missing in the recording, therefore the scaling factor is unknown
- The network is defective
- The server is lying
- TCP does not use the window
= Start recording before the connection.
@practice Losses in a real file | capture id=morning filter="tcp.stream==0"
The filter shows the connection to the portal.
? How long did the repair of the lost segment take, from the gap (packet 19) to the repetition (25)?
+ About 23 ms
- About 1 s
- About 0.3 ms
- About 200 ms
= One round trip: fast retransmission.
? Which acknowledgement number do the duplicate ACKs repeat?
+ 2128
- 3576
- 171
- 7920
= The first byte of the missing segment.
? What does ACK 7920 in packet 26 mean?
+ With the one repeated segment, everything up to there is complete
- 7,920 packets were lost
- The window is 7,920
- The connection is ending
= Segments 21 and 23 had been buffered.

== challenge | Challenge: “network or server?” | 15
@text
The ERP team: “Reports take three seconds, the network is too slow.” The network team: “It’s your server.” You receive a single capture, recorded on the user’s PC 192.168.1.10. Settle it.
@tool capture id=slow
@quiz
?input How long is the network round trip according to the handshake, in ms?
+ 30
= Packets 1 and 2.
? When was it proven that the request had arrived at the server?
+ With packet 5, 30 ms after the request
- With packet 6
- Never
- With packet 1
= The ACK from the server.
? How long did the server then take until the first data?
+ About 2.87 s
- About 30 ms
- About 0.3 s
- About 1 s
= From packet 5 (0.06 s) to packet 6 (2.93 s).
? The network team finds a lost packet in the file. How much did it contribute to the waiting time?
+ About 1 %, one round trip
- All of it
- Half
- Nothing at all, the packet was not lost
= 30 ms of 3 s.
? What do you write in the ticket?
+ The network delivers in 30 ms; 2.87 of 2.96 s are processing time on the server. File attached, packets 4 to 6.
- The network is OK.
- The server is bad.
- Both are a little to blame.
= Numbers, packet numbers, no verdict on people.
? The network team would also like to do something. Which statement about faster lines is right?
+ They would shorten the report by a few milliseconds at most
- They would halve the time
- They would solve the problem
- They would make it slower
= Only 90 of 2,960 ms are network time.

%% protocol-analysis | Analysing Application Protocols | DNS, HTTP, TLS and SMB on the wire.
== dns-http-tls | DNS, HTTP and TLS in captures | 13
@goals
- Find slow and failed requests
- Obtain information from encrypted traffic
- Read a TLS failure
@terms
- `dns.time`: time between query and answer
- SNI: Server Name Indication in the Client Hello
- ALPN: agreement on HTTP/1.1 or HTTP/2
- JA3/JA4: fingerprint of a TLS client
@theory
### DNS
| Look for | Filter |
|---|---|
| slow answers | `dns.time > 0.2` |
| no answer | `dns.flags.response == 0 and !dns.response_in` |
| errors | `dns.flags.rcode != 0` |

One lost query costs 1–5 seconds, depending on the operating system. This is the most common cause of “it hangs at the beginning, then it is fast”.
### HTTP
`http.time > 1` shows slow answers, `http.response.code >= 400` errors. Watch out for **redirect chains**: 301 → 302 → 301, each costs a round trip, with a new host name additionally DNS + TCP + TLS.

Today, however, almost everything is encrypted.
### What TLS nevertheless reveals
| Visible | Benefit |
|---|---|
| **SNI** in the Client Hello | which name (except with ECH) |
| Version, cipher suite | outdated? |
| Certificate (up to TLS 1.2) | expired, wrong name |
| Sizes and times | request and answer can be recognised |
| Fingerprint JA3/JA4 | browser or malware? |

**How far does it get?** The last message is decisive:

- Client Hello, then nothing → filtered by a device in the path
- Client Hello → RST → the server or a proxy refuses this name
- *Alert: handshake failure* → no common cipher suite or version
- *Alert: unknown CA* **from the client** → client does not trust the certificate
- *Alert: certificate expired* → self-explanatory

In TLS 1.3, alerts after the Server Hello are encrypted; then only the size and direction help.
### With permission: decrypting
Your own browser writes down the session keys with `SSLKEYLOGFILE=/tmp/keys`; Wireshark reads them. For your own tests, that is the correct way, no man-in-the-middle needed. Then *delete* the key file.
@example Only at the partner’s
“Our application cannot establish a connection with the partner.” Capture: Client Hello offers TLS 1.0 and 1.1, answer: *Alert: protocol version*. The partner had switched off old versions on Monday. The application was using a library from 2014. No firewall rule in the world would have solved that, but three had already been requested.
@check
? Which information about an HTTPS connection is usually readable without a key?
+ The server name in the Client Hello
- The password
- The page address with parameters
- The cookies
= SNI, plus sizes and times.
? The client sends “Alert: unknown CA”. What is the matter?
+ The client does not trust the issuer of the server certificate
- The server does not know the client
- DNS fails
- The cipher suite is missing
= The sender of the alert matters.
? You want to analyse your own HTTPS test traffic in Wireshark in readable form. What do you use?
+ Session keys from the browser through SSLKEYLOGFILE
- A longer snaplen
- The private key of the public website
- Telnet
= Works with TLS 1.3 as well.

== smb-voice | File services and voice streams | 12
@goals
- Recognise why file access is slow over distance
- Calculate jitter and loss from RTP
- Interpret the direction of a voice fault
@terms
- SMB: Server Message Block, Windows file sharing (TCP 445)
- RTP: Real-time Transport Protocol, transports voice and video
- Jitter: fluctuation of the arrival intervals
- MOS: Mean Opinion Score, voice quality from 1 to 5
@theory
### SMB: many small questions
Opening a file: open, read attributes, check rights, read, close … 30 to several hundred round trips. In the LAN with 0.3 ms: unnoticeable. Over a VPN with 40 ms:

```
150 round trips × 0.3 ms = 45 ms          150 × 40 ms = 6 s
```

The line is empty and it is nevertheless slow. Filter `smb2.time > 0.1` for slow answers of the server, and *count* the requests. Remedies: work where the data is (remote desktop), synchronise, web-based storage. More bandwidth does not help.
### RTP: every 20 ms a packet
A voice packet (G.711) carries 20 ms: 50 packets per second, 160 bytes of voice. UDP: what is lost stays lost. RTP headers contain a **sequence number** (loss!) and a **time stamp** (jitter!).

Wireshark: *Telephony → RTP → RTP Streams → Analyze*.

| Value | Good | Bad |
|---|---|---|
| Loss | < 1 % | > 3 % |
| Jitter | < 20–30 ms | > 50 ms |
| Delay, one way | < 150 ms | > 250 ms |

**Calculate jitter**: arrival intervals 20, 20, 35, 5, 20 ms → deviations 0, 0, 15, 15, 0. RFC 3550 smooths this: `J = J + (|D| − J) / 16`. The jitter buffer in the telephone evens out fluctuations, at the price of delay. What arrives later than the buffer allows is lost as well.
### Direction
A call has **two** RTP streams. “I hear them badly” = the stream *towards me*. “I hear nothing at all” (*one-way audio*): one of the streams does not arrive, classically because of NAT: the telephone writes its private address into the SIP message. In the capture, you see where the stream is sent: to 192.168.x.x across the Internet? There you are.

Is the priority marking still there? Check the DSCP field: 46 (EF) for voice. If it is 0 on arrival, someone has reset it on the way.
@example Only in one direction
“Customers hear us choppily, we hear them well.” The RTP analysis at the telephone system: incoming 0.0 % loss, outgoing stream clean *when leaving*. At the internet router, outside: 4 % missing. So between the two: the router’s upload queue. Upload was full of camera recordings. Voice prioritised, done. The first question “in which direction?” had already excluded the download, the provider’s network and the headsets.
@check
? A program opens a file with 200 round trips. How long does this take at 50 ms RTT?
+ 10 s
- 50 ms
- 1 s
- 200 ms
= 200 × 0.05 s, with any bandwidth.
? What reveals the loss in an RTP stream?
+ Gaps in the sequence numbers
- TCP retransmissions
- The TTL
- The MAC address
= UDP does not repeat anything.
? The other party hears you badly, you hear them well. Which stream do you examine?
+ The one from you to them, at several points along the path
- The one coming to you
- The DNS queries
- The SIP registration only
= Each direction has its own stream.

== challenge | Challenge: why does the page need eight seconds? | 16
@text
“The shop takes eight seconds to load. In the afternoon it’s the same.” Capture from the click to the finished page. Distribute the eight seconds among their causes, using evidence only.
@tool capture id=page
@quiz
? When does the PC send its first TCP packet?
+ After about 4.0 s
- Immediately
- After 0.4 s
- After 7.7 s
= Packet 5.
? What happened during this time?
+ Two queries to the DNS server 192.168.1.5 remained unanswered, only then did the PC ask 192.168.1.1
- The web server did not answer
- The TLS handshake was slow
- Packets were retransmitted by TCP
= 0 s, 2 s, then the second server at 4 s: answer in 18 ms.
? How large is the network round trip to the shop server, according to the handshake?
+ 25 ms
- 4 s
- 250 ms
- 2 ms
= Packets 5 and 6.
? The first answer of the shop is a 301. What does it cost here?
+ Roughly 30 ms, since the connection is reused
- 2 s
- Nothing at all
- 3.7 s
= One round trip: unattractive, but not the problem.
? Which request causes the second long wait?
+ GET /v1/prices?all=1 to api.example.test
- GET /style.css
- GET /en/
- The DNS query for cdn.example.test
= 4.25 s → 7.98 s.
? Is it the network or the server in this case?
+ The server: the request was confirmed after 32 ms, the answer came 3.7 s later
- The network: 3.7 s RTT
- The PC
- DNS
= Packets 30, 31, 32.
?order Order the measures by benefit.
+ Repair or remove the failed DNS server (−4.0 s)
+ Speed up or cache the price query (−3.7 s)
+ Link directly to /en/ instead of redirecting (−0.03 s)
= Together, less than half a second remains.
? Would double the bandwidth help?
+ No, the largest transfer takes milliseconds
- Yes, it halves the time
- Yes, for DNS
- Only in the afternoon
= A few kilobytes in total.

%% security-analysis | Security Analysis of Traffic | Looking for what should not be there.
== scans-beacons | Scans, brute force and beacons | 13
@goals
- Distinguish an attack from a misconfiguration
- Find regular beacons
- Use indicators with caution
@terms
- Beacon: regular sign of life of malware to its control server
- C2: Command and Control, the attacker’s control server
- Jitter (in beacons): intentional random deviation
- IoC: Indicator of Compromise, trace such as an address, name or hash
@theory
### Attack or clumsiness?
| | Attack | Misconfiguration |
|---|---|---|
| Failed logins | many *different* names, or one password for many | *one* name, the same interval: an old password in a script |
| Many targets | consecutive addresses, one port | a fixed list, e.g. old servers |
| Time | also at night, fast | since the last change |
| Source | workstation, unknown device | service account, server |

After a password change, a phone with the old password in the mail program looks exactly like brute force. Look at user, interval and source first.
### Finding beacons
Malware reports to its control server: “Here I am, anything to do?” Characteristics:

- **same target**, **similar interval** (60 s ± a little), **same size**
- small, for hours, also when nobody is at the computer
- often to young or random-looking names

```
interval:  60.1  59.3  60.5  60.3  59.1 s      average 60, spread < 1 s   → machine
interval:   3    41    7     260   12 s        → human
```

People are irregular, machines are not. Clever malware scatters by ±30 % or hides in large clouds. Then the *duration* is conspicuous: twelve hours, every day, one target.

Harmless beacons: NTP, update checks, telemetry, monitoring, chat programs. So maintain a list of the known ones.
### DNS as a hiding place
- **Tunnel**: many long, random subdomains of *one* domain, TXT queries
- **DGA**: many NXDOMAIN for senseless names; malware searches through generated domains
### Handle indicators with care
An IP address on a “bad list” may belong to a cloud where 10,000 others also live. An indicator is a *question*, not a verdict. Conversely, no hit proves nothing.
@example Sunday, 4:00 a.m.
Flows show: one PC in the accounting department, every 300 ± 4 s, 212 bytes to the same address, since Friday 17:40, throughout the weekend. DNS: a name registered 6 days ago. On Friday at 17:38 an attachment had been opened. The PC was isolated on Sunday at noon. On Monday, the laboratory found the loader of a ransomware. It had not yet fetched its second stage.
@check
? 500 failed logins of the same service account every 30 s, since yesterday’s password change. What is likely?
+ A service with an old stored password
- Password spraying
- A port scan
- A beacon
= One name, constant interval, matching change.
? Which pattern indicates a beacon?
+ Small connections of the same size to the same target every 60 s, around the clock
- Large downloads at irregular times
- A single connection to a news page
- A DHCP request in the morning
= Regularity.
? A destination address is on a warning list. What do you conclude?
+ A reason to look more closely, not proof
- The host is certainly infected
- The list is worthless
- The address must be entered in DNS
= Shared addresses and outdated lists are frequent.

== evidence | Preserving and describing evidence | 12
@goals
- Secure traces in the right order
- Document so that others can verify it
- Separate finding, assumption and recommendation
@terms
- Order of volatility: secure the most fleeting first
- Chain of custody: complete proof of who had what and when
- Hash: fingerprint of a file, proves it is unchanged
@theory
### The most fleeting first
1. Main memory, running connections, processes
2. ARP, routing and NAT tables, DNS cache
3. Captures and flows
4. Logs on the device
5. Hard disk
6. Central logs, backups

So: **do not switch off**. Isolate (quarantine VLAN), leave running, call the responsible people. A restart destroys levels 1 to 3.
### Every file with a fingerprint
```
sha256sum host23_2026-05-05.pcapng  >  host23_2026-05-05.sha256
```

Note: who recorded it, where, with what, from when to when (UTC), clock offset, where it is stored, who received a copy. Work only on **copies**. If the matter goes to court or to the insurance company, a file without this proof is worth little.
### Describing
Three separate sections:

> **Finding**: 192.168.1.23 established 6 connections to 203.0.113.66:443 between 14:00:20 and 14:05:20 UTC, at intervals of 59.3–60.5 s (packets 15, 29, 43, 57, 86, 140).
>
> **Assessment**: The regularity and the name `cdn-7f3a91.invalid` suggest a beacon. Confidence: high. Alternative: unknown update program; not yet ruled out on the device.
>
> **Recommendation**: Isolate, secure memory, search all hosts for the name.

Whoever writes “PC 23 has been hacked” mixes all three. If the assessment later turns out to be wrong, the entire report is no longer credible.
### Searching the others
One host has been found. The most important question is: **Who else?** Query flows, DNS and firewall logs for *all* hosts with the characteristics found: address, name, interval, size, fingerprint. Also look back in time.
### Limits of your role
Report to the responsible person *immediately*; do not log in to the attacker’s server, do not “hack back”, do not confront the user as a culprit. Whether police and authorities must be informed is decided by management and lawyers. There are often deadlines, e.g. 72 hours for personal data in the EU.
@example Reinstalled and blind
A technician finds malware, reinstalls the PC within 40 minutes and closes the ticket: “cleaned”. A week later: five other PCs. Now the questions come: how did it get in? Which control server? What did it copy? All the answers had been on the first PC. Speed was good, but the order was wrong: isolate – secure – search – clean.
@check
? An infected PC is discovered. What do you do first?
+ Isolate it from the network and leave it running
- Switch it off immediately
- Reinstall it
- Call the user a culprit
= Memory and connections would be lost.
? What is the purpose of a hash value on a capture file?
+ To prove later that it is unchanged
- To encrypt it
- To make it smaller
- To speed up the search
= Fingerprint.
? Which sentence is a finding, not an assessment?
+ Six connections to 203.0.113.66 at intervals of 59–61 s
- The PC has been hacked
- The user is to blame
- It is certainly malware from abroad
= Measurable and verifiable.

== challenge | Challenge: a suspicious host | 18
@text
The antivirus program reports nothing, but the helpdesk says that 192.168.1.23 is “sluggish”. You receive flows, a log extract and a capture of five and a half minutes.

```
Flows, last 24 h, host 192.168.1.23
203.0.113.66:443     1,398 flows    0.9 MB out    1.5 MB in     first: yesterday 14:02
203.0.113.80:443         4 flows    1.3 GB out    0.1 MB in     first: today 02:10
192.168.1.0/24:445     254 flows    each 1–4 packets             today 03:00, repeated hourly

Mail log   yesterday 13:58   delivered to user of .23   attachment "invoice_0881.zip"
Proxy log  –                 no entries for 203.0.113.66
```
@tool capture id=beacon
@quiz
? At what interval does the host contact 203.0.113.66?
+ About every 60 s
- About every 5 s
- Irregularly
- Once
= Filter ip.dst == 203.0.113.66 and tcp.flags.syn == 1 and tcp.flags.ack == 0. 1,398 flows in just under 24 hours fit this.
? Which name does the host resolve for this?
+ cdn-7f3a91.invalid
- www.example.test
- 203.0.113.80
- wpad.example.test
= Also visible in the SNI.
?input How many different internal hosts does it contact on port 445 in the capture?
+ 6
= .11, .12, .20, .21, .22, .30
? Which of them accepted the connection?
+ 192.168.1.20
- 192.168.1.11
- 192.168.1.22
- None
= SYN-ACK. The others refuse, .22 is silent. .20 must be examined as well.
? What does the connection to 203.0.113.80 look like?
+ Much more is sent than received: probable outflow of data
- A download of an update
- A name resolution
- A failed connection
= 35 KB out against 1 KB in the capture, 1.3 GB in the flows.
? Which event is probably the entry point?
+ The attachment four minutes before the first beacon
- The visit to www.example.test
- The scan at 3:00
- The antivirus program
= 13:58 → 14:02.
?order Put the next steps in order.
+ Isolate .23, leaving it running, and report
+ Secure memory, capture and logs with hashes
+ Search all hosts for the address, name and interval
+ Reinstall affected hosts and change passwords
= Isolate – secure – search – clean.
? Which sentence belongs in the “finding” section?
+ .23 sent 1.3 GB to 203.0.113.80 between 02:10 and now, in four connections
- .23 was hacked by professionals
- The user acted carelessly
- All data has been stolen
= What has been sent must still be clarified on the device.

%% exam | Monitoring and Analysis: final assessment
? Which measurement is best suited for waking someone at night?
+ Customers cannot log in to the shop for 3 minutes
- CPU at 85 %
- One of two power supplies failed
- An access point restarted
= Users affected now, action needed now.
? Ten answers: nine at 40 ms, one at 3,000 ms. What is the median?
+ 40 ms
- 336 ms
- 3,000 ms
- 1,520 ms
= The average (336 ms) describes nobody.
?input Counter: 200,000,000 octets, 40 s later 700,000,000. Rate in Mbit/s?
+ 100
= 500,000,000 × 8 / 40.
? Why are 32-bit counters unusable on a 10 Gbit/s port when polling every minute?
+ They wrap after 3.4 seconds at full load
- They only count packets
- They are encrypted
- They require SNMPv3
= 2³² × 8 / 10¹⁰.
? What is the advantage of a trap over polling?
+ An event is reported immediately
- It is never lost
- It provides curves
- It also works if the device is dead
= It complements polling, does not replace it.
? A device is configured with `logging trap warnings` (4). Which message is not sent?
+ Severity 6
- Severity 0
- Severity 3
- Severity 4
= Only 0 to 4.
? What do you need in order to put logs from several devices into one sequence?
+ Synchronised clocks
- The same manufacturer
- Debug level
- sFlow
= NTP.
? “Who filled the line last night?” Which source answers this best?
+ Flow data
- SNMP interface counters
- The ARP table
- Traps
= Who, with whom, how much.
? Calls drop out, the 5-minute graph shows 15 %. Which value do you check?
+ Output discards of the port
- sysName
- The number of VLANs
- The MIB version
= Microbursts leave traces there.
? Two directions of 700 Mbit/s each are mirrored to a 1 Gbit/s port. What follows?
+ Copies are lost, the capture shows seeming losses
- The original traffic is slowed down
- Nothing, it fits
- The switch combines the packets
= 1.4 into 1.0.
? What distinguishes a capture filter from a display filter?
+ What it excludes is never stored
- It is written in the same language
- It can be changed afterwards
- It only works with TCP
= BPF, decided in advance.
? Which filter shows the names from TLS connections?
+ tls.handshake.type == 1
- http.request
- dns.flags.rcode == 3
- tcp.flags.fin == 1
= Client Hello with SNI.
? The receiver reports a window of 0. Who is slowing down?
+ The receiving computer
- The network
- The sender’s program
- The DNS server
= It is not collecting its data.
? Request at 0.030 s, ACK at 0.055 s, first data at 4.1 s. Where does the time go?
+ On the server
- In the network
- In the client
- In the handshake
= The request arrived after 25 ms.
? Six connections of the same size to the same address, 60 s apart, at night. What do you do first?
+ Compare with known services, and if unexplained isolate the host and secure traces
- Switch the host off
- Delete the logs
- Ignore it, it is encrypted
= Possible beacon.

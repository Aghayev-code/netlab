# Writing content

A module becomes playable when `content/modules/<module-id>.md` exists; until then `content/outline/<module-id>.md` is shown. Mistakes such as a question without an answer or an unknown lab stop the server at start-up and fail the tests.

## Module file

    %% slug | Submodule title | One-line summary
    == slug | Lesson title | minutes
    @goals
    - Something the learner can do afterwards
    @terms
    - Term: definition
    @theory
    ### Section heading
    Text. ::figure lines place a tool, see below.
    @example Title of a real situation
    Text
    @check
    (questions)
    @practice Title | tool option=value pass=0.75
    (short instruction, then questions answered with the tool)
    @lab lab-id

    == challenge | Challenge: title | minutes
    @text
    Scenario
    @tool tool option=value
    @quiz
    (questions)

    %% exam | Module: final assessment
    (questions)

Each submodule needs at least two lessons and ends with a challenge (a quiz or a `@lab`). A lesson needs goals, terms, two theory sections and a check. Text supports paragraphs, lists, tables, code blocks, `**bold**`, `*italic*` and `` `code` ``.

**Moving a lesson to another submodule:** keep its old address by writing the slug with its first submodule, for example
`== tcp-connection/three-way-handshake | …` inside `%% tcp-segment`. Ids are what learners’ results hang on; never rename them.
Learners keep what they have: a lesson that was open stays open, a completed one stays completed even when it gets a new exercise
(`stage_opens`).

**Questions:** the rules of `tests/quality.test.ts` apply to every module listed there. The right answer may be the longest one in at most 35 % of
the single-answer questions, always choosing the longest must not pass more than two checks, and at least 60 % of the wrong answers
say why they are wrong. Azerbaijani uses one word for one thing; the same file holds the list.

## Questions

    ? Prompt                        one + for single choice, several for multiple choice
    + Correct option
    - Wrong option :: why it is wrong
    = Explanation shown after submission

    ?match Prompt      + left -> right
    ?order Prompt      + first, + second …
    ?sort Prompt       + Group: item; item
    ?input Prompt      + accepted answer (repeat for alternatives), ~ placeholder

## Tools in text

    ::flow net=two-subnets from=PC1 to=SRV1 | Caption

| Tool | Options |
|---|---|
| `flow` | `net`, `from`, `to`, `ttl`, `op=http`, `table=<switch>` |
| `terminal` | `net`, `dev` |
| `seq` | `id` = arp, handshake, reliability, udp, dhcp, dns, nat, http, vlan, igmp, autoneg, ndp, slaac, ospf, bgp, tls, wpa, dot1x, relay, vpn, smtp, quic, hol, tcpend |
| `capture` | `id` = web, lan, lease, trouble, ipv6, slow, attack, morning, page, beacon; `filter="…"` without spaces |
| `import` | `sample` = morning, page, beacon |
| `zone` | `id` = clean, broken, empty; `name`, `type` |
| `rules` | `id` = clean, shadow, grown; `compare=1`, `proto`, `src`, `dst`, `port` |
| `cwnd` | `line` (Mbit/s), `rtt` (ms), `buffer` = 10, 50, 100, 300 (percent of what fits into the line), `algo` = reno, cubic, `event` = none, loss, timeout |
| `sliding` | `line` (Mbit/s), `rtt` (ms), `buffer` = 16, 64, 256, 1024, 4096 (KB), `read` (Mbit/s) |
| `spf` | `graph` = triangle, five; `from`, `mode` = flood, spf |
| `rip` | `graph` = chain, ring; `split=on`, `fail=on` |
| `dr` | `off=R4,…` routers that are switched off at the start |
| `bestpath` | `case` = lp, length, med, ibgp, hop |
| `rpki` | `roa`, `max`, `prefix`, `origin` |
| `outage` | `detect` = link, hello, bfd; `dead`, `interval`, `prefixes`, `spare=on` |
| `portscan` | `from` = internet, office, self; `firewall=off`, `delay`, `window` |
| `flood` | `kind` = volume, syn; `own`, `factor`, `line`, `shield` = none, firewall, provider |
| `zonemap` | `plan` = plan, push, flat; `from` = Users, DMZ … |
| `certcheck` | – |
| `crypto` | `kind` = hash, dh |
| `tunnel` | `mtu`, `size` |
| `alarms` | `events`, `attacks`, `noise` |
| `vulnrank` | `by` = score, risk |
| `access` | – |
| `krbvisit` | `skew` = 0, 3, 7; `by` = ip; `key` = old; `dns` = off |
| `radiusx` | `first` = ok, down, secret; `second` = ok, down, none; `user` = wrong; `local` = off |
| `chainbuild` | `sends` = full, leaf, wrong; `knows` = inter; `root` = off |
| `poolcheck` | `third` = good, fast, dead; `check` = none, tcp, http; `algo` = rr, least |
| `sshpaths` | `kind` = J, L, R, D |
| `frametime` | `rate` = 6/24/54/150/600/1200; `bytes` = 1500/200; `frames` = 1/8/32; `ask` = on |
| `fouraddr` | `way` = up/down/mesh |
| `portmodes` | `a`, `b` = access, trunk, fixed, auto, desirable |
| `tagjourney` | `fault` = none, port, database, allowed, native |
| `trunkmatrix` | |
| `natsides` | `case` = surf, clash, stranger, publish, list, hairpin, hairfix |
| `natpunch` | `a` and `b` as mapping-filter: same or each, then any, host or port, for example `a=same-port b=each-port` |
| `leaseline` | `lease` in minutes (60, 480, 1440, 11520), `down` and `len` in percent of the lease |
| `relaypath` | `fault`: none, norelay, helper, scope, full, back |
| `logbeside` | |
| `blockruler` | `cidr` |
| `wronganswer` | `level` = 1–3 |
| `planfault` | `plan` = 1–5 |
| `threeways` | `fault` = link, neighbour, ping, port, cert, page |
| `evidence` | `case` = 1–8 |
| `statetable` | `mode` = stateful, stateless; `step` = 0–7 |
| `framepath` | `device` = hub, switch, router |
| `cablepins` | `cable` = good, cross, open, split, long |
| `climodes` | none |
| `whodecides` | `case` = 1–8 |
| `rfccard` | `doc` = 1–6 |
| `safelab` | `case` = 1–8 |
| `unitcheck` | `mb` = 10–1000; `seconds` = 1–120; `line` = 16/50/100/250/1000 |
| `latencymix` | `slow` = 0–20 (percent); `page` = 1/5/20/50 |
| `watchgap` | `every` = 10/30/60/300; `fails` = 1–3; `lasts` = 20/60/120/240/400 |
| `slobudget` | `target` = 99/99.5/99.9/99.99; `errors` from the list |
| `probepoints` | `fault` = none/dead/cert/database/basket/oldname/line/script |
| `threeslow` | `id` = loss/reader/server (recorded data in `shared/transfer-samples.ts`) |
| `hostdrops` | `case` = 1–4 |
| `casefile` | `case` = 1–10 (order of `CASES` in `shared/casetools.ts`) |
| `incidentline` | `all`, `fix` = on |
| `pingpattern` | `pattern` = calm/buffer/wifi/cycle/loss; `n` = 4/100/500 |
| `mtrtwo` | `spot` = none/handover/last/back; `limit` = off |
| `normalband` | `day` = normal/night/drop; `how` = 80/70/band |
| `ringbuffer` | `files`, `mb`, `mbps`, `late` from the lists; `headers` = on |
| `corridorwalk` | `power` = 8–20 (steps of 3); `gap` = 20/30/45; `k`, `r` = on |
| `sixband` | `region` = eu/us; `width` = 20–320 |
| `eapcheck` | `method` = peap/tls; `ca` = none/public/own; `name` = on; `server` = real/selfsigned/bought |
| `spectrum` | `on` = neighbour,microwave,camera,bluetooth; `view` = wifi/all |
| `floorplan` | `place` = corridor/rooms; `power` = 8–20; `channels` = same/two/five; `wall` = 4/10/25; `view` = best/second/rivals |
| `loraair` | `sf` = 7–12; `data` = 10/20/50 |
| `httprounds` | `files` = 0–90; `rtt` = 10–300; `known` = on |
| `dnsmsg` | `id` = query, answer, nx, referral, cut |
| `digtree` | `glue` = old, none; `serves` = off; `second` = on |
| `trustchain` | `ds` = wrong, none; `sig` = expired, none; `forged` = on; `check` = off |
| `bigdns` | `size` = 90, 714, 1650, 3200; `edns` = 0, 1232, 4096; `tcp`, `frag` = off |
| `serialcheck` | `have`, `next` = serial numbers |
| `lpmview` | `ip` = destination address |
| `walkfill` | `nat` = on, `dir` = reply |
| `gateshare` | `dec` = 0, 5, 10, 30, 60; `preempt` = off |
| `vrfbox` | `on` = split, leak, nat (several with commas) |
| `floatroute` | `main` = ospf, `distance` = 1, 10, 100, 200 |
| `bothends` | `case` = A–F |
| `stpmap` | `map` = campus, triangle, mixed; `first` = name of the switch with priority 4096 |
| `maclearn` | `from`, `to` = A, B, C, D, all |
| `laghash` | `traffic` = office, streams, single; `hash` = mac, ip, port; `links` = 1–4 |
| `lacppair` | `a`, `b` = active, passive, on, off; `wrong` = on |
| `mstregion` | `fault` = rev, map |
| `guardchain` | `on` = trust, snoop, arp, src, manual (several with commas) |
| `hostview` | `ip` = 10.1.5.20, 10.1.5.200, 10.1.6.20; `prefix` = 16, 22, 24, 25; `gw` = 10.1.5.1, 10.1.5.2, none; `proxy` = on |
| `configlife` | `system` = linux, windows, router |
| `planmap` | `plan` = requests, hierarchy; `nets` = 3–15 |
| `fragments` | `data` = bytes; `mtu` = 576, 1280, 1400, 1500 |
| `framewire` | `payload` = bytes; `tag` = yes; `rate` = 100, 1000, 10000 |
| `poebudget` | `budget phones cameras aps`; `lldp` = on; `first` = ap |
| `poeloss` | `class` = 1–4; `metres` = 10, 30, 50, 70, 100 |
| `snooptree` | `snooping`, `querier` = off; `minute` = 0–10 |
| `readings` | `port` = 1–6 |
| `raflags` | `flags` = a, m, o joined with `+`; `dns` = ra; `device` = android |
| `srcselect` | `have` = ll, ula, gua, tmp, old joined with `+`; `to` = 0–3 |
| `eyeballs` | `v6`, `v4` = ms or broken; `he` = off; `servers` = 1, 4, 8 |
| `lifetimes` | `pref`, `valid` = 300, 1800, 14400, 86400, 604800, 2592000 |
| `cloudpath` | `route` = igw, nat, none; `acl` = out; `service` = all, local, off |
| `restapi` | `method`, `path` |
| `kubepath` | `label`, `target` |
| `availability` | `double` = numbers of the doubled parts, `common` |
| `mtree` | `tree` = unicast, shared, source; `receivers=R4,R5` |
| `bytes` | `id` = syn, query, error, reset; `names=off` hides the meanings for reading exercises |
| `flowtable` | none |
| `qos` | `line`, `load=voice,video,web,backup`, `buffer`, `mode` = fifo, priority, llq |
| `fabric` | `servers`, `dual`, `speed`, `leaf`, `up`, `upspeed`, `spine` |
| `load`, `counter` | `id` = burst, busy, backup, `window` · `first second seconds speed bits` |
| `link`, `airtime`, `channels` | `band d tx gtx grx env walls width` · `rates frames mode` · `ch width` |
| `split`, `vlsm`, `drill`, `ipv6`, `wildcard` | see `web/src/figures/` |
| `subnet`, `bits`, `signal`, `transfer` | `cidr` · `value` · `bits` · `size rate rtt` |
| `osi`, `encapsulation`, `header` | `mode=compare` · `model=osi/tcpip` · `name` |
| `topologies`, `packets`, `delivery` | none |

`header` accepts ethernet, dot1q, ipv4, ipv6, tcp, udp, mpls and vxlan. Networks are defined in `shared/presets.ts`.

## Labs

Add the lab to one of the `content/labs*.ts` files, a reference solution to `tests/solutions.ts` and at least one plausible wrong solution to `tests/lab-negative.test.ts`. The tests insist that every lab is unsolved at the start, solved by its reference solution, and that no step of that solution is superfluous. `@lab <id>` puts the lab into a lesson; a lesson or challenge holds one.

- `cli: true` hides the settings of routers and switches, so they are configured in the terminal. Write the reference with `type('R1', 'conf t', …)`.
- A task may have `options` (check `choice`) or `input`, the label of a field for a typed answer (check `answer`, compared like typed questions).
- `config` looks for a line in the running configuration, `saved` asks whether it would survive a restart, `https` opens a page and checks the certificate.
- `typed(topology, device, …lines)` in `content/labs4.ts` prepares a device whose running configuration differs from the saved one.

## Plain words

`content/plain/<module-id>.md` holds one line for every `###` theory section, in the same order. `@example` sections have none.

    == submodule-slug/lesson-slug
    The idea in simple words. || An example from everyday life.

A missing lesson or a different number of lines stops the server at start-up.

## Exercises inside the lessons

`content/try/<module-id>.md` holds short exercises. The number is the position of the `###` section in the lesson (`@example` sections do not count).

    == submodule/lesson 2 | wireshark:capture-id | Title
    Optional sentence about what to do first
    > display filter
    = 6
    ! What to look at and what it means

    == submodule/lesson 3 | powershell | Title
    > command
    = printed line (only if the result is the same on every computer)
    ! What to look at and what it means

- `= 6` after a filter is the number of packets left over in the capture. Without a capture there is no number.
- Write for Windows PowerShell 5.1: no `&&`, `??` or `? :`. Names of new commands go into the list in `tests/try.test.ts`.
- What an exercise changes, it must also undo.
- `tests/try.test.ts` compares counts with `tshark` and printed lines with `pwsh`, if these programs are installed.

## Labs with real tools

`content/field/<module-id>.md`. The lab is done on the learner's own computer; the questions check what was found.

    %% slug | Title | minutes | tools, separated by commas | capture id (optional)
    Introduction
    @steps
    1. Numbered steps
    @plain Simple words || Everyday example
    @proof What to paste (or: @record What to record)
    * What is checked ~~ regular expression
    * What must not be there ~~ !regular expression
    @compare
    (Markdown: our own configuration to compare with, optional)
    @quiz
    (questions)

Evidence: `@proof` checks pasted text on the server, which keeps only that it was accepted. `@record` counts packets in the browser; its rules are `* label ~~ smallest number ~~ display filter`, and 0 means that there must be none. Expressions see one space instead of several and ignore case; `^` and `$` are line ends. They must accept every language of the operating system where possible. Each lab needs a sample of real output in `tests/proof-samples.txt`; `tests/proof.test.ts` checks that it passes, that the text of the lab itself does not, and that the expression stays fast. Images in labs need an exact version.

Tools and download pages are in `shared/realtools.ts`, capture files are generated in `shared/field-captures.ts`. `tests/field.test.ts` opens each capture with `tshark` (skipped if it is not installed) and compares every typed answer with what it reads, so a new typed question needs an entry in `TYPED`.

## Outline file

    %% slug | Submodule title | Summary
    - Lesson title :: What the learner can do afterwards
    ! Practical exercise

## Translating

    npx tsx scripts/i18n.ts status
    npx tsx scripts/i18n.ts list <area>
    npx tsx scripts/i18n.ts add <area> <file>

An area is `ui`, `tools`, `labs`, `course` (module titles) or a module id. `list` numbers the texts that have no translation; `add` takes a file with one `number<TAB>translation` per line for that list. A lone `=` keeps the English text. `add` rejects a line whose markers, code, numbers or `::` parts differ from the source.

- Finish a whole module at a time. `tests/i18n.test.ts` fails when a module that has a dictionary is incomplete, so after changing an English lesson its translation has to follow.
- Commands, their output, protocol fields and names of menu entries in real programs stay English.
- Texts the helper does not find (single lower-case words, names built at run time) go into `web/src/i18n/az/extra.json` by hand.

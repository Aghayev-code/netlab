# Architecture

One TypeScript code base: a Fastify API, a React client, and shared code that runs in both. The shared part is the reason for one language: the simulator that animates a ping in the browser is the same one the server uses to grade a lab.

| Concern | Location |
|---|---|
| Curriculum order | `content/curriculum.ts` |
| Lessons, questions | `content/modules/*.md` |
| Plans of unpublished modules, if any | `content/outline/*.md` |
| Labs | `content/labs.ts`, `content/labs2.ts` |
| Pass marks | `content/policy.ts` |
| Parsing and validation of content | `content/load.ts` |
| Progression engine | `shared/progress.ts` |
| Assessment engine | `shared/questions.ts` |
| Lab engine | `shared/labs.ts` |
| Network simulator, terminal | `shared/sim/` |
| Accounts, storage, API | `server/` |
| Interface | `web/src/` |
| Translations | `content/az/*.json` (course), `web/src/i18n/az/*.json` (interface, tools, labs) |

## Languages

English is the source; the English text is also the key of its translation, and a missing translation shows the English text. Structure, question ids, correct answers and progress are the same in every language.

- **Course.** `loadCourse(dir, 'az')` translates a module file line by line (`content/translate.ts`) and then parses it as usual. Question ids are adopted from the English course, so an answer or a passed step counts in both languages. The client names its language in the `x-lang` header. A module without a dictionary is marked `english`, and the interface says so.
- **Interface.** Components are written in English. `web/src/i18n/jsx-runtime.ts` replaces React's JSX runtime and looks texts and labels up just before they reach the page; `shared/i18n.ts` also matches patterns such as `Packet {0}`. Code, terminal output and input are never translated.

The language is kept in the browser; the first visit follows the browser's language. Changing it reloads the page.

## Progression

The course is one ordered list of **stages** (lesson, challenge, final assessment). A stage is an ordered list of **steps** (theory, check, practice, lab, challenge, exam). Only one fact is stored: which steps a learner has passed. Everything else is derived:

- The **reach** of a learner is the last stage in which a step has been passed. Everything up to it is open, and the next stage opens when the stage at the reach is complete. A beginner therefore goes through the course in order.
- A step is available if every earlier step of its stage is passed.
- Module, submodule and dashboard status are summaries of stage states.

No lesson is named in the engine. Content can be inserted or reordered without a migration. If something new is inserted before the reach, it is open at once and counts as not yet done, but it locks nothing behind it. A new step in a finished lesson makes this lesson incomplete again, so add new material as new lessons. Stage and step ids are part of stored progress, so do not rename slugs after publication.

## Assessment

The browser never receives correct answers. It gets shuffled options with opaque ids; the server grades and returns explanations. The shuffle and the exam's question draw depend on learner, step and attempt number, so each retry differs, yet the server can rebuild exactly what was shown. A submission carries its attempt number, which stops the same attempt being submitted twice.

## Labs with real tools

These labs (`content/field/`) are outside the stage list: they are open from the start and never lock or unlock a lesson. A passed lab is stored like any other step, as `field/<module>/<slug>#field`. The server cannot see the learner's computer, so it checks only the answers. Captures are built by code and served from `/api/captures/<id>.pcap` to signed-in users.

## Labs

A lab consists of a start topology, permitted equipment, locked devices, and tasks with declarative checks (`ping`, `http`, `resolve`, `leased`, `vlan`, `ran` …). The server rebuilds the learner's network and runs the checks in a fresh simulation, so a result cannot be claimed by the client. One exception: "command was run" checks trust the command log sent by the browser.

## Simulator

An event-driven model of the network. Every operation returns a trace, which drives the animation, the log and the frame details.

| Layer | Modelled |
|---|---|
| 1–2 | links, hubs, switches with VLANs, trunks (allowed list, native VLAN), port isolation, DHCP snooping, access points with SSID and key, Spanning Tree with root, costs and blocked ports |
| 3 | IPv4, ARP, TTL, ICMP errors, MTU and fragmentation, static routes with administrative distance and `null0`, sub-interfaces, OSPF with costs, areas as a neighbour condition, passive interfaces and default origination, VRRP with tracking |
| 4–7 | TCP connection set-up, NAT (overload and static, with ports), stateful firewall rules, DHCP with relay, pools and reservations, DNS, HTTP, SSH as a port |

Spanning Tree, OSPF and VRRP live in `shared/sim/control.ts`. They are computed as results: there are no hello packets and no timers, so a change takes effect at once.

Not modelled: timing and bandwidth, convergence, DHCPv6 and dynamic routing for IPv6, link aggregation, layer 3 switches, BGP, radio strength, VPN tunnels, logins on devices. The protocol sequences are separate scripted walk-throughs with selectable faults.

## Other engines

| File | Purpose |
|---|---|
| `shared/pcap.ts` | reads pcap and pcapng, dissects packets, finds TCP problems, follows streams, writes pcap |
| `shared/samples.ts` | practice captures built as real bytes; compared with `tshark` during development |
| `shared/captures.ts` | older teaching captures and the display filter language |
| `shared/qos.ts` | packet-level queue simulation |
| `shared/zone.ts`, `acl.ts`, `flowtable.ts` | parsers and checkers for zone files, firewall rules, flow rules |
| `shared/radio.ts`, `metrics.ts`, `fabric.ts`, `ip6.ts`, `drill.ts` | calculators |

Capture files opened by a learner stay in the browser; no server route accepts them.

## Database

PostgreSQL in production; PGlite, the same engine compiled to WebAssembly, for development and tests.

| Table | Content |
|---|---|
| `users`, `sessions` | scrypt password hashes; session tokens stored as hashes only |
| `attempts` | every graded submission: answers, score, result |
| `step_passes` | the input of the progression engine |
| `workspaces` | saved lab and sandbox networks |

Migrations run at start-up (`server/db.ts`).

## Security

HttpOnly, SameSite=Strict cookies, an origin check on every change, strict input schemas, a Content Security Policy without inline scripts, and rate limits for sign-in and submissions. Administrator rights come only from the `ADMIN_EMAIL` setting, never from the database or a request; every `/api/admin/` route checks them on the server, and resetting a password needs the administrator’s own password. The limits are held in memory, so they count per server process; use a shared store before running several instances.

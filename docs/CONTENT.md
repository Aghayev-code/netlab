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
| `seq` | `id` = arp, handshake, reliability, udp, dhcp, dns, nat, http, vlan, igmp, autoneg, ndp, slaac, ospf, bgp, tls, wpa, dot1x, relay, vpn, smtp |
| `capture` | `id` = web, lan, lease, trouble, ipv6, slow, attack, morning, page, beacon; `filter="…"` without spaces |
| `import` | `sample` = morning, page, beacon |
| `zone` | `id` = clean, broken, empty; `name`, `type` |
| `rules` | `id` = clean, shadow, grown; `compare=1`, `proto`, `src`, `dst`, `port` |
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

Add the lab to `content/labs2.ts` and a reference solution to `tests/solutions.ts`. The tests insist that every lab is unsolved at the start and solved by its reference solution.

## Plain words

`content/plain/<module-id>.md` holds one line for every `###` theory section, in the same order. `@example` sections have none.

    == submodule-slug/lesson-slug
    The idea in simple words. || An example from everyday life.

A missing lesson or a different number of lines stops the server at start-up.

## Labs with real tools

`content/field/<module-id>.md`. The lab is done on the learner's own computer; the questions check what was found.

    %% slug | Title | minutes | tools, separated by commas | capture id (optional)
    Introduction
    @steps
    1. Numbered steps
    @plain Simple words || Everyday example
    @quiz
    (questions)

Tools and download pages are in `shared/realtools.ts`, capture files are generated in `shared/field-captures.ts`. `tests/field.test.ts` opens each capture with `tshark` (skipped if it is not installed) and compares every typed answer with what it reads, so a new typed question needs an entry in `TYPED`.

## Outline file

    %% slug | Submodule title | Summary
    - Lesson title :: What the learner can do afterwards
    ! Practical exercise

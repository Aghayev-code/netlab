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
| `seq` | `id` = arp, handshake, reliability, udp, dhcp, dns, nat, http, vlan |
| `capture` | `id` = web, lan, lease, trouble |
| `subnet`, `bits`, `signal`, `transfer` | `cidr` · `value` · `bits` · `size rate rtt` |
| `osi`, `encapsulation`, `header` | `mode=compare` · `model=osi/tcpip` · `name` |
| `topologies`, `packets`, `delivery` | none |

Networks are defined in `shared/presets.ts`.

## Labs

Add the lab to `content/labs.ts` and a reference solution to `tests/solutions.ts`. The tests insist that every lab is unsolved at the start and solved by its reference solution.

## Outline file

    %% slug | Submodule title | Summary
    - Lesson title :: What the learner can do afterwards
    ! Practical exercise

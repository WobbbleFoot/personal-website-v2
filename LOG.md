# LOG: decisions & events

**Append-only. Written by Master only. Every other agent can read it but not write it** (enforced by
`.claude/hooks/log-guard.sh`). Newest entries at the bottom: `tail -40 LOG.md`.
Past rows are never edited. To change one, append a new row with type `AMEND` that points at
the old ID.

### Legend
| Type | Use it for |
|---|---|
| `DECISION` | a choice that constrains future work (stack, design, scope, process) |
| `OWNER` | something the owner decided or asked for, quoted or close to it |
| `EVENT` | something that happened (phase start, agent setup, incident) |
| `MERGE` | lead branch merged into `main` (give the short sha) |
| `DEPLOY` | production push / preview of note |
| `GATE` | phase exit gate passed or failed |
| `BLOCKER` | work stopped. Who's blocked, on what |
| `AMEND` | corrects or reverses an earlier row (cite the ID) |

**Who:** `owner` · `master` · `ui` · `dev` · `research` · `chat` · `planner` (pre-agent setup)
**Phase:** `P0`–`P6`, or `--` for none

### Row format
`| ID | Date (UTC) | Type | Phase | Who | What | Why / ref |`
- **ID** is `L-0001` and up, never reused.
- **What** is ≤ 15 words, and **Why / ref** is ≤ 20 words or a link (`docs/research/…`, commit sha,
  task id). Longer reasoning goes in a linked doc, never in this file.

---

| ID | Date (UTC) | Type | Phase | Who | What | Why / ref |
|---|---|---|---|---|---|---|
| L-0001 | 2026-12-02 | EVENT | P0 | planner | Project planned; repo WobbbleFoot/personal-website-v2 created (public) | owner asked for public repo |
| L-0002 | 2026-12-02 | OWNER | -- | owner | Agents: Master, UI Lead, Dev Lead, Research Lead, Chat; owner sets them up in Herdr | see docs/agents/OPERATING-MODEL.md |
| L-0003 | 2026-12-02 | OWNER | -- | owner | Leads read/write but act as managers of worker subagents | write model in OPERATING-MODEL.md |
| L-0004 | 2026-12-02 | DECISION | -- | planner | Git: workers → `ui/*`,`dev/*` → `lead/ui`,`lead/dev` → `main` (Master only) | parallel writers without collisions |
| L-0005 | 2026-12-02 | OWNER | -- | owner | Comms: Claude SendMessage + Herdr; leads/chat message only Master | enforced by comms-guard.sh |
| L-0006 | 2026-12-02 | OWNER | -- | owner | Models: leads Opus 5.5 high, UI Lead Fable 5.2 high, Chat Opus high, workers Opus 5.5 medium | cost vs quality |
| L-0007 | 2026-12-02 | OWNER | -- | owner | unslop for Master, UI Lead, Research, Chat only; project copy `unslop-site` | original can't be preloaded |
| L-0008 | 2026-12-02 | OWNER | -- | owner | Master appends LOG.md; read-only for every other agent | single source of decisions and events |
| L-0009 | 2026-12-02 | DECISION | -- | planner | LOG.md replaces DECISIONS.md | one log, owner's request L-0008 |
| L-0010 | 2026-12-02 | OWNER | -- | owner | Stack: Astro + TypeScript + in-house Canvas 2D ASCII renderer | snappy, static, smallest JS |
| L-0011 | 2026-12-02 | OWNER | -- | owner | Hosting: Cloudflare Pages; no analytics | fast CDN, previews, privacy |
| L-0012 | 2026-12-02 | OWNER | -- | owner | Sections: Home, Projects (case studies), About/Now, Writing, Playground; contact = links | -- |
| L-0013 | 2026-12-02 | OWNER | -- | owner | No "my stack" section anywhere | owner preference |
| L-0014 | 2026-12-02 | OWNER | -- | owner | Nav: multi-page, persistent terminal shell, View Transitions | smooth, deep-linkable |
| L-0015 | 2026-12-02 | OWNER | -- | owner | Identity: handle WobbbleFoot only, no real name | -- |
| L-0016 | 2026-12-02 | OWNER | -- | owner | Fandom (Bocchi/Ryo, monke, music) only as hidden easter eggs | clean front door |
| L-0017 | 2026-12-02 | OWNER | -- | owner | Loader ≤1s, ASCII bar to 100% → home; once/session; skippable | personality without hang time |
| L-0018 | 2026-12-02 | OWNER | -- | owner | Palette: amber with purple highlights on dark ground | -- |
| L-0019 | 2026-12-02 | OWNER | -- | owner | Type: pixel display font + readable mono body | pixel look like textmode.art |
| L-0020 | 2026-12-02 | OWNER | -- | owner | Sound: opt-in, off by default (WebAudio) | -- |
| L-0021 | 2026-12-02 | OWNER | -- | owner | Launch projects: Project Hercules (Athena), Askretes, RANDAO-VDF | -- |
| L-0022 | 2026-12-02 | OWNER | -- | owner | Writing ships empty; owner can add a post any time | post flow in docs/BLOG.md |
| L-0023 | 2026-12-02 | OWNER | -- | owner | Inspiration sites: ideas only, never copy ertdfgcvb or others | originality |
| L-0024 | 2026-12-02 | OWNER | P0 | owner | Approved initial commit + push of planning files to main | needed before worktrees |
| L-0025 | 2026-12-02 | OWNER | P6 | owner | Launch on *.pages.dev; custom domain later | -- |
| L-0026 | 2026-12-02 | OWNER | P6 | owner | Leave v1 site and repo untouched at launch | -- |
| L-0027 | 2026-12-02 | OWNER | -- | owner | Research Lead works its standing backlog when idle | findings without asking |
| L-0028 | 2026-12-02 | OWNER | -- | owner | Master pushes main freely P0–P5; owner's go required from launch on | speed pre-launch, safety post-launch |
| L-0029 | 2026-12-02 | EVENT | P0 | planner | Initial commit pushed; branches lead/ui, lead/dev created | P0-1 |
| L-0030 | 2026-12-02 | OWNER | -- | owner | Master gets Matt Pocock's grill-me skill; drops using-git-worktrees to stay at 7 | grill-me + grilling copied to .claude/skills (MIT) |
| L-0031 | 2026-12-02 | DECISION | P0 | planner | Own Herdr session `pw2`; message names prefixed `pw-` (pw-master …) | Hercules uses default session and its own `master` |
| L-0032 | 2026-12-02 | OWNER | -- | owner | Master + all leads start each session in plan mode; owner approves each plan, then auto | plan before acting |
| L-0033 | 2026-12-02 | EVENT | P0 | planner | Fixed log-guard false positives (reads like `tail LOG.md 2>/dev/null` allowed) and comms wording | review of setup |

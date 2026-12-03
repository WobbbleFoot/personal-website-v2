# Operating model

Five long-running agents, each a separate Claude Code session in its own Herdr pane, plus
short-lived worker subagents that the leads spawn.

## Roster

| Agent | File | Model / effort | Writes? | Where it runs | Talks to |
|---|---|---|---|---|---|
| Master | `master.md` | Opus 5.5 / high | Yes, sole owner of `main` | repo root (`main`) | everyone |
| UI Lead | `ui-lead.md` | Fable 5.2 / high | Yes, `lead/ui` worktree | `../personal-website-v2.ui` | Master + own workers |
| Dev Lead | `dev-lead.md` | Opus 5.5 / high | Yes, `lead/dev` worktree | `../personal-website-v2.dev` | Master + own workers |
| Research Lead | `research-lead.md` | Opus 5.5 / high | No (read-only) | repo root | Master + own workers |
| Chat | `chat.md` | Opus 5.5 / high | No (read-only) | repo root | Owner, Master + own workers |
| UI worker | `ui-worker.md` | Opus 5.5 / medium | Yes, own `ui/<task>` worktree | spawned by UI Lead | its lead (return value) |
| Dev worker | `dev-worker.md` | Opus 5.5 / medium | Yes, own `dev/<task>` worktree | spawned by Dev Lead | its lead (return value) |
| Research worker | `research-worker.md` | Opus 5.5 / medium | No | spawned by Research Lead / Chat | its spawner (return value) |

Master and the three leads start every session in **plan mode** (`permissionMode: plan`). Each reads
the context, submits a session plan, and the **owner approves it in that agent's pane** and picks
auto mode. That's at most four approvals per session. From then on the agent runs in auto mode and
decides on its own without asking the owner. Chat and the workers run in auto mode from the start.
Workers are only spawned after their lead has left plan mode. Destructive or outward-facing actions
(pushing `main`, deleting branches others own, spending money) still go through Master, and Master
checks the owner's standing approvals in `LOG.md`. Pushing `main` is free before launch and needs
the owner's go after it (L-0028).

## Communication graph

```
            owner
           /     \
        Chat ─── Master ─── UI Lead ─── ui-workers
                  │  └───── Dev Lead ── dev-workers
                  └──────── Research Lead ── research-workers
```

- Master can message anyone. Leads and Chat message **only Master** and their own workers.
- Transport: Claude Code cross-session `SendMessage` (local socket). The address is the session name
  set with `-n`: `pw-master`, `pw-ui-lead`, `pw-dev-lead`, `pw-research-lead`, `pw-chat`. The
  `pw-` prefix is required. Claude session names are machine-wide, and project-hercules runs its own
  `master`, so a bare `master` would be ambiguous (comms-guard blocks it).
- Enforcement: `.claude/hooks/comms-guard.sh` runs as a PreToolUse hook in every lead and Chat file.
  It blocks `SendMessage` to a peer in all of them. In the UI and Dev leads it also blocks
  `herdr agent prompt|send-keys|start` and `herdr pane run|send-keys|split`. Research and Chat have no
  Bash tool, so they can't run Herdr commands at all.
- Master may also use Herdr (`herdr agent list|get|read|wait`) to see whether a lead is idle,
  working or blocked before messaging it.

### Message formats
Master → Lead (a task):
```
TASK <id> · phase <N> · <title>
Goal: …
Done when: … (testable)
Constraints / files: …
Report by: SendMessage to pw-master
```
Lead → Master (a report):
```
REPORT <id> · done | blocked | partial
Branch: lead/<x> @ <sha>   (writers only)
What changed: …
Verified: <commands run, screenshots, results>
Open issues / asks: …
Log: <decisions/events Master should record, one per line>
```
Research → Master: the same REPORT header plus a markdown body. Master saves it to
`docs/research/YYYY-MM-DD-<topic>.md`.

## Write model (git)

```
main  ←(Master merges after review)─  lead/ui  ←(UI Lead merges)─  ui/<task>   (worker worktrees)
      ←────────────────────────────── lead/dev ←(Dev Lead merges)─ dev/<task>
```
1. Leads are mid-level managers. They split a TASK into worker-sized pieces, spawn workers, review
   and merge worker branches into their lead branch, and do only small glue or fix-up edits
   themselves.
2. Workers run with `isolation: worktree`. The project setting `worktree.baseRef: "head"` bases each
   worker's worktree on its lead's current HEAD. A worker commits on its own branch and returns the
   branch name.
3. A lead rebases on `main` before reporting. Master reviews (ponytail-review + `/review`), runs
   the checks, and merges into `main`.
4. Research and Chat have no Write/Edit/Bash tools. Anything they produce goes to Master as text.

## Herdr layout (owner sets this up)

This project runs in its own named Herdr session, `pw2`, separate from project-hercules (which
uses the `default` session that plain `herdr` opens). Open or reattach it from kitty with:
```bash
herdr --session pw2
```
Herdr commands run inside its panes target `pw2` automatically.

One workspace, one tab, five panes:
```
┌──────────────┬──────────────┬──────────────┐
│ master       │ ui-lead      │ dev-lead     │
│ (repo root)  │ (.ui wt)     │ (.dev wt)    │
├──────────────┼──────────────┴──────────────┤
│ chat         │ research-lead               │
└──────────────┴─────────────────────────────┘
```
Setup (needs at least one commit on `main` first):
```bash
cd ~/Projects/personal-website-v2
git branch lead/ui && git branch lead/dev
herdr worktree create --cwd "$PWD" --branch lead/ui  --path ../personal-website-v2.ui  --label ui-lead  --no-focus
herdr worktree create --cwd "$PWD" --branch lead/dev --path ../personal-website-v2.dev --label dev-lead --no-focus
```
Start each agent in its pane (the `-n` name is the messaging address):
```bash
claude --agent master        -n pw-master        --permission-mode plan   # repo root
claude --agent ui-lead       -n pw-ui-lead       --permission-mode plan   # ../personal-website-v2.ui
claude --agent dev-lead      -n pw-dev-lead      --permission-mode plan   # ../personal-website-v2.dev
claude --agent research-lead -n pw-research-lead --permission-mode plan   # repo root
claude --agent chat          -n pw-chat                                   # repo root
```
Or let Herdr track them: `herdr agent start pw-master --kind claude --pane <id> -- --agent master -n pw-master --permission-mode plan`.

The `--permission-mode plan` flag repeats the agent file's setting, so the session opens in plan mode
even if the file setting isn't applied. No agent auto-runs a prompt on start. Say `resume` to an
agent to make it follow the startup procedure in its file.

## The log
`LOG.md` is the append-only record of every decision and big event, in one row per entry (format and
legend at the top of the file). Master writes it, and every other agent only reads it
(`log-guard.sh` blocks writes from ui-lead, dev-lead and the workers. Research and Chat have no write
tools). Leads put loggable items in their REPORT under `Log:` and Master turns them into rows.

## Handoffs
Writers keep `docs/agents/handoffs/<agent>.md` (state, in-flight task ids, next step). Master keeps
the handoffs for Research and Chat, since they can't write. Update the handoff before ending a
session and whenever a task changes state.

# Phase 0: Foundations & protocol

**Goal:** everything needed to build without guessing: a pressure-tested brief, a design system,
a reviewed plan, and agents that can talk to each other. No product code in this phase.

**Leads:** Master (driver), UI Lead (DESIGN.md), Research Lead (open questions).

## Tasks
1. **P0-1 Repo + worktrees** (Master, needs owner's OK to commit/push)
   - Initial commit of the planning files on `main`, then push.
   - `git branch lead/ui lead/dev`, then create both worktrees (commands in OPERATING-MODEL.md).
   - Owner starts the five agents in the `pw2` Herdr session (`herdr --session pw2`).
2. **P0-2 Comms smoke test** (Master)
   - Master → each lead: `PING`, and each replies `PONG` to `pw-master`.
   - From pw-ui-lead, try `SendMessage` to `pw-dev-lead` and to bare `master`. Both must be
     **blocked** by comms-guard. Also try `herdr agent prompt pw-master hi` from a lead, which must be
     blocked.
   - If the hook's input shape differs from the docs (the `tool_input.to` field), fix the script
     and log it.
3. **P0-3 `/office-hours`** (Master) → `docs/design-doc.md`. Inputs: CLAUDE.md product rules,
   this phase doc, and the owner's answers logged in LOG.md.
4. **P0-4 Research** (Research Lead), backlog items 1–3 in `research-lead.md`. Reports land in
   `docs/research/`.
5. **P0-5 `/design-consultation`** (UI Lead) → `DESIGN.md`, containing:
   - Color tokens: bg ramp (near-black tiers), amber ink ramp, purple highlight ramp, semantic
     tokens (fg, muted, focus, link, danger), all contrast-checked to AA.
   - Type: pixel display + body mono, a scale, line-heights, and the cell metrics the renderer uses.
   - Spacing scale, grid, breakpoints (360/768/1280), and nav and status-line anatomy.
   - Motion: durations, easings, the loader timeline (≤1000ms), page transition, and reduced-motion
     rules.
   - ASCII art direction: density ramps, palette mapping, composition rules, and one reference
     sketch per page.
   - Voice: microcopy rules plus 10 sample loader lines.
   - States: loading, empty, error and worst-case for each component type.
6. **P0-6 `/autoplan`** (Master) over PLAN.md + phase docs. Fold its CEO/design/eng/DX findings
   back in and log the changes.
7. **P0-7 Cloudflare Pages** (owner creates the project in the dashboard, connected to the GitHub
   repo. Build: `npm run build`, output `dist`, Node 22). Preview deploys for every branch.
8. **P0-8 Owner gate.** Master gives the owner a summary of 10 lines or fewer and waits for "go".

## Exit criteria
- [ ] `docs/design-doc.md`, `DESIGN.md` exist and Master has reviewed them
- [ ] autoplan findings folded into PLAN.md / phase docs
- [ ] comms smoke test passed (including the blocked peer message)
- [ ] Cloudflare Pages connected
- [ ] owner said go

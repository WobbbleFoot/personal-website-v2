# personal-website-v2: shared rules for every agent

WobbbleFoot's personal site, v2. A dark, retro 2000s indie site driven by ASCII art, with restrained
cyberpunk. Amber on near-black, with purple highlights. This file is the law for every agent in this
repo. Role-specific rules live in `.claude/agents/<role>.md`.

## Read order
1. `PLAN.md`: phases, milestones, task list. This is the source of truth for "what's next".
2. `docs/phases/phase-N-*.md` for the phase in progress.
3. `DESIGN.md`: the design system. All UI follows it. If it's missing, Phase 0 hasn't finished,
   so don't write UI.
4. `LOG.md`: why things are the way they are. Don't relitigate a logged decision. Raise it
   with Master.
5. `docs/agents/OPERATING-MODEL.md`: who talks to whom, who writes where.

## Product rules (from the owner, 2026-12-02)
- Sections: Home, Projects (case-study pages), About/Now, Writing, Playground. Contact is links only.
- No "my stack" / tech-skills section anywhere.
- Identity is the handle **WobbbleFoot** only. No real name on the site.
- Launch projects: Project Hercules (Athena), Askretes, RANDAO-VDF.
- Fandom (Bocchi the Rock / Ryo, monke, music, MonkeyType) appears only as hidden easter eggs.
- Loader: "signal acquisition" theme in our own words. It runs at most **1.0s**, shows an ASCII
  progress bar to 100%, then opens home. It plays once per browser session, any key or click skips
  it, deep links skip it, and under reduced motion it is instant.
- Writing ships with a styled empty state. The owner must be able to add a post at any time by
  dropping one Markdown file (see `docs/BLOG.md`).
- Sound is opt-in, off by default, synthesized with WebAudio. No audio files.
- No analytics. No cookies. No contact form.
- Inspiration sites (ertdfgcvb.xyz, play.ertdfgcvb.xyz, ascii.rest, textmode.art): **take ideas only,
  never copy** code, programs, text, layouts or artwork. Every ASCII program on this site is
  original. ascii.rest's license is unverified, so read none of its source for reuse.

## Engineering rules
- Stack: Astro (static output) + TypeScript (strict) + a small in-house ASCII renderer on Canvas 2D
  (`src/lib/ascii/`). No UI framework runtime unless an island truly needs one (justify it in
  your REPORT, and Master logs it).
- Hosting: Cloudflare Pages. Each branch gets a preview deploy. `main` is production.
- Budgets (CI fails past them): per-route JS ≤ 35 KB gz (home incl. renderer ≤ 50 KB gz),
  LCP < 1.2s (4G mid-tier mobile), CLS 0, INP < 100ms, Lighthouse perf ≥ 95 and a11y = 100.
- Animation: one rAF loop shared by all ASCII canvases. Pause when hidden or offscreen. Honor
  `prefers-reduced-motion` (show a static frame, never a blank one). DPR-aware, frame-capped.
- Fonts: self-hosted, subset woff2, preloaded. A pixel display font (CC0, e.g. UrsaFont) plus a
  readable mono for body text. Final picks are in DESIGN.md.
- Logic gets tests (Vitest). Each user flow gets a Playwright smoke test. Verify in a real browser
  before calling anything done.
- Accessibility: WCAG 2.2 AA. Decorative ASCII is `aria-hidden`, and every canvas has a text
  equivalent.

## LOG.md (owner rule, 2026-12-02)
`LOG.md` is the project's single append-only record of every decision and big event.
- **Only Master writes it.** For every other agent it is read-only, enforced by
  `.claude/hooks/log-guard.sh`. Anything that belongs in the log goes in your REPORT to Master.
- Read `tail -40 LOG.md` at the start of any task. A logged decision stands until Master appends an
  `AMEND`.
- Master rejects any merge whose diff touches `LOG.md`.

## Git rules
- Branches: `main` (Master only) ← `lead/ui`, `lead/dev` (lead worktrees) ← `ui/<task>`,
  `dev/<task>` (worker worktrees). Research and Chat never write.
- Local commits and merges on agent branches are part of this workflow and need no extra approval.
- Pushing feature/lead branches (preview deploys) is allowed for Master. Pushing `main` deploys
  production. **Before launch (Phases 0–5)** Master may push `main` whenever all checks are green.
  **After launch (Phase 6 onward)** every push to `main` needs the owner's go.
- No force-push to `main`. No rewriting shared history.
- Never credit Claude in commits, PRs, package.json, README or LICENSE.
- Conventional commits: `feat(ascii): …`, `fix(loader): …`, `docs(plan): …`.

## Writing rules
Anything a human reads (site copy, docs, reports to Master, commit messages) passes the
`unslop-site` skill (`.claude/skills/unslop-site/SKILL.md`) for agents that hold it. Keep reports
short and say what failed.

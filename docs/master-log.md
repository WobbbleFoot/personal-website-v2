# Master log

Master's record of the project: where it stands, what is decided, who is doing what, and what
is waiting on the owner. Status and Open questions are rewritten in place. The Log at the bottom
is append-only.

## Status
- **Phase:** 1 open since 2026-12-16, when the owner started both leads.
- **Master:** watching both logs for entries and requests; prepares the font and accent
  checkpoint when UI Lead's log says it is ready.
- **UI Lead:** Phase 1, spec and prototype. Brief: `docs/briefs/ui-lead.md`.
- **Dev Lead:** Phase 1, scaffold. Brief: `docs/briefs/dev-lead.md`.
- **Gate, visual work in `src/`:** CLOSED. Opens when the owner has chosen the font and accent
  at the checkpoint.
- **Gate, Phase 2:** CLOSED.
- **Deploy target:** a new GitHub repo `WobbbleFoot/personal-website-v2`, served at
  `https://wobbblefoot.github.io/personal-website-v2/`. So `site` is
  `https://wobbblefoot.github.io` and `base` is `/personal-website-v2`. The repo exists (public,
  created 2026-12-16) and is the `origin` remote. `main` was first pushed on 2026-12-16 and
  Pages is set to build from GitHub Actions. Nothing deploys until Dev Lead's workflow is
  pushed. Master pushes `main` freely (P10).

## Open questions for the owner
None.

## Answers from the owner
- **Q1, 2026-12-16.** Where does this deploy? Options: the existing `wobbblefoot.github.io` repo
  at the root URL; a new repo with a project URL; a new repo with a custom domain. Answer: a new
  repo with a project URL, named `personal-website-v2`.
- **Q2, 2026-12-16.** Should the new repo be public or private? Answer: public. The owner
  then said to create it; Master ran `gh repo create personal-website-v2 --public` and added it
  as `origin` without pushing.
- **2026-12-16.** Claude must never appear as a co-author or contributor on GitHub. Every commit
  carries the owner as its only author (`CLAUDE.md`, Git).

## Closed decisions
Settled with the owner in the project brief of 2026-12-16. To change one, a lead logs a request
and Master takes it to the owner.

### Product and design (D)
- **D1. Stack.** Astro 6, static output, Node 22, deployed to GitHub Pages by GitHub Actions.
  Astro APIs are checked against the current docs, not memory.
- **D2. Grid.** A strict character grid. One monospace family for everything. Widths in `ch`,
  heights in whole line-heights, so every character sits in exactly one cell and box-drawing
  borders connect cleanly. The layout shrinks in whole-character steps. Images and other media
  are padded to land back on the grid.
- **D3. Colour.** Near-black and off-white plus exactly one accent, used sparingly. Dark and
  light themes that follow the system setting, a manual toggle, and no flash of the wrong theme
  on load.
- **D4. Navigation.** A plain box-drawn nav bar. No keyboard shortcuts, command palette or fake
  terminal prompt.
- **D5. Motion.** Page transitions, small text effects (typewriter reveal, blinking cursor,
  scramble on hover), scroll reveals, and an animated hero.
- **D6. Hero.** "WobbbleFoot" as a large ASCII wordmark that assembles on load and reacts to the
  cursor.

### Technical constraints (T)
- **T1. Page transitions** use native cross-document view transitions in CSS, plus Astro
  prefetch. No client router. Browsers without support simply navigate.
- **T2. Animated ASCII** renders into a single `pre` (replace `textContent` once per frame) or a
  canvas, never one element per character. The first frame is server-rendered, so the page is
  complete without JavaScript and nothing shifts on load. It pauses when off screen. Decorative
  ASCII is `aria-hidden` and sits beside real headings and text.
- **T3. Animate only `transform` and `opacity`.** Elements may leave the grid mid-animation but
  must rest on it.
- **T4. Reduced motion.** Everything honours `prefers-reduced-motion`.
- **T5. CSS first.** Prefer CSS over JavaScript for effects. Verify browser support before
  relying on a newer CSS feature and provide a fallback.
- **T6. Fonts** are self-hosted through Astro's Fonts API: woff2, subset, with a metric-matched
  fallback. No third-party requests of any kind.
- **T7. Budgets.** No UI framework runtime. Under 10 KB of gzipped JavaScript on the home page,
  zero layout shift, Lighthouse mobile performance and accessibility at 95 or above.
- **T8. Prior art.** Study the-monospace-web and WebTUI for technique, but write our own CSS.
  Neither is a dependency.

### Scope of the first pass (S)
- **S1.** Repo setup: Astro project, CI deploy workflow, `CLAUDE.md`, the `docs/` structure.
- **S2.** The grid design system as CSS tokens and components: typography, boxes and borders,
  nav bar, links, buttons, lists, tables, code blocks, dividers, theme toggle.
- **S3.** A `/styleguide` page showing every component, with a toggleable grid overlay to prove
  alignment.
- **S4.** A finished home page with the wordmark hero and all four motion types working.
- **S5.** About, projects, blog and contact as on-grid stub pages reachable from the nav, plus a
  blog content collection with one sample post so prose styling is proven.
- **Out of scope:** real content, any page beyond these, analytics, comments, a contact form.

### Done when
- `astro check` and `astro build` pass, and the deploy workflow succeeds.
- Screenshots at 360, 768 and 1440 px wide, in both themes, show every character and border on
  the grid overlay.
- The Lighthouse and JavaScript budgets in T7 are met, with the numbers recorded in this log.
- The site is fully readable with JavaScript disabled and with reduced motion on.
- All three logs are current enough to resume from cold.

### Sequence
- **Phase 0 (Master):** docs structure, `CLAUDE.md`, both briefs. Done.
- **Phase 1 (parallel):** UI Lead writes the spec and prototype. Dev Lead scaffolds Astro, CI,
  the layout shell, theming and the content collection.
- **Checkpoint:** Master brings the owner the font and accent choices as multiple-choice
  questions. Nothing visual is built in `src/` until the owner answers.
- **Phase 2:** Dev Lead implements the design system, styleguide and home page from the spec.
  UI Lead reviews against the spec and logs discrepancies.
- **Phase 3:** Master verifies against Done when and reports.

### Process (P), decided by Master on 2026-12-16
- **P1. Fresh start.** The owner deleted the earlier GitHub repo and asked for a build from
  scratch. `main` has a new history with no earlier commits. The earlier local branches are kept
  under `archive/` and are never read, merged or pushed. The dead `origin` remote was removed.
- **P2. Global new-project protocol.** `/office-hours` is skipped: the owner's brief is the
  design doc and its decisions are closed. UI Lead runs `/design-consultation` while writing the
  spec. Master runs `/autoplan` over the briefs and spec at the checkpoint, before Phase 2.
- **P3. One record.** This log is the plan and the decision log. There is no separate `PLAN.md`
  or `DECISIONS.md`.
- **P4. `DESIGN.md`** at the root is a pointer to `docs/design/spec.md`, so design skills find
  the system.
- **P5. Shared working tree.** All three sessions commit on `main` in one working tree, each
  committing its own paths by name (`CLAUDE.md`, Git).
- **P6. Phase 1 boundary in `src/`.** Structure, theming mechanism and placeholder text only,
  in system monospace. Fonts, accent, components and motion wait for the checkpoint.
- **P7. Tooling.** npm. Node 22 pinned in `.nvmrc`, `engines` and CI; CI is the reference since
  this machine runs Node 24.
- **P8. Astro version.** The docs now carry an Astro 7 upgrade guide. D1 says Astro 6, so the
  project pins 6.x.
- **P9. Verification.** Dev Lead writes the screenshot, JavaScript-size and Lighthouse scripts.
  Master runs them in Phase 3 and records the numbers here.
- **P10. Pushing (owner, 2026-12-16).** Master may push `main` freely, without asking each
  time. Master is the only session that pushes, pushes `main` only, and checks each batch for
  credit trailers and non-noreply emails first. Force-pushes and other changes on GitHub still
  need the owner's go.
- **P11. Commit email (owner, 2026-12-16).** The repo is public, so commits carry the owner's
  GitHub noreply address, set in this repo's local git config. Every session inherits it;
  leave it as it is.

## Log

### 2026-12-16 · Phase 0
- Owner supplied the project brief, then said the earlier `personal-website-v2` GitHub repo is
  deleted and this is a fresh project from scratch. Confirmed the repo no longer resolves.
- Reset `main` to an empty history; moved `main`, `lead/dev` and `lead/ui` from the earlier
  attempt to `archive/old-main`, `archive/old-lead-dev`, `archive/old-lead-ui`; removed `origin`.
- Read the current Astro docs for the facts the Dev Lead brief relies on. Findings are in that
  brief, with what could not be confirmed.
- Wrote `CLAUDE.md`, `DESIGN.md`, both briefs and both log templates.
- Owner reviewed the Phase 0 plan and raised no objection to P2, P3 and P4.
- `/build-check` ran nothing: the repo declares no checks. Once the scaffold exists, Master adds
  a `gstack:verify:` line to `CLAUDE.md`.
- Owner said to create the repo, then to push and enable Pages. Before pushing, found the
  commits carried the owner's personal email. Asked; the owner chose the GitHub noreply address.
  Set it in the repo's local git config, re-stamped the five unpushed commits (content
  unchanged, new hashes), pushed `main`, and set the Pages source to GitHub Actions.
- Gave the owner a start prompt for each lead. The owner started both; Phase 1 is open.
- Asked Q1 and Q2. Q1 answered (see Answers); Q2 left open. The owner also restated that Claude
  is never credited on GitHub; checked that the first commit has no such trailer.

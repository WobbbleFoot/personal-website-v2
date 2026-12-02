# PLAN: personal-website-v2

Owner: WobbbleFoot · Orchestrator: Master · Last updated: 2026-12-02 (planner)

## Goal
A personal site that feels like tuning into a private late-night transmission. It's dark, amber
and ASCII-alive, and it stays fast and easy to get around. Visitors find the projects, the person
and the contact links within two clicks, and they find a few secrets if they poke around.

## Success criteria (checked at launch)
- Every page is reachable in ≤ 2 clicks from home, and navigation never shows a blank or a spinner.
- Lighthouse (mobile) perf ≥ 95, a11y = 100, best practices = 100, SEO ≥ 95 on every route.
- LCP < 1.2s, CLS 0, INP < 100ms. JS ≤ 50 KB gz on home and ≤ 35 KB gz elsewhere.
- Loader ≤ 1.0s, once per session, skippable, never on deep links.
- WCAG 2.2 AA. Full keyboard navigation. Reduced motion shows static art.
- The owner can publish a post by adding one `.md` file and pushing.

## Stack
Astro (static) · TypeScript strict · in-house Canvas 2D ASCII renderer · Vitest · Playwright ·
size-limit · Lighthouse CI · Cloudflare Pages. Reasons are in `LOG.md`.

## Target file structure (created in Phase 1, not before)
```
personal-website-v2/
├── CLAUDE.md  PLAN.md  LOG.md  DESIGN.md  README.md
├── .claude/
│   ├── agents/            master, ui-lead, dev-lead, research-lead, chat, *-worker
│   ├── hooks/comms-guard.sh
│   ├── skills/unslop-site/
│   └── settings.json
├── docs/
│   ├── design-doc.md      ← /office-hours output (Phase 0)
│   ├── BLOG.md            how to publish a post
│   ├── phases/            phase-0 … phase-6
│   ├── agents/            OPERATING-MODEL.md, handoffs/
│   └── research/          dated research reports
├── public/
│   ├── fonts/             subset woff2 (pixel display + body mono) + LICENSE files
│   ├── _headers  _redirects
│   └── favicon.svg  og/   (generated ASCII OG images)
├── src/
│   ├── pages/
│   │   ├── index.astro            home
│   │   ├── projects/index.astro   projects/[slug].astro
│   │   ├── writing/index.astro    writing/[slug].astro   rss.xml.ts
│   │   ├── about.astro            (about + now + contact links)
│   │   ├── play/index.astro       play/[program].astro
│   │   └── 404.astro
│   ├── layouts/           Shell.astro (persistent nav + status line), Page.astro, Post.astro
│   ├── components/        Nav, StatusLine, AsciiCanvas, ProjectCard, PostList, EmptyState, SoundToggle…
│   ├── loader/            boot.ts (inline, tiny) + boot.css: the signal loader
│   ├── lib/
│   │   ├── ascii/         grid.ts, buffer.ts, loop.ts, render-canvas.ts, ramps.ts, program.ts, a11y.ts
│   │   ├── programs/      home-horizon.ts, playground programs, secret programs
│   │   ├── audio/         webaudio bleeps (lazy, opt-in)
│   │   └── eggs/          konami.ts, console.ts
│   ├── content/
│   │   ├── config.ts      zod schemas
│   │   ├── projects/      hercules.md, askretes.md, randao-vdf.md
│   │   └── writing/       (empty at launch)
│   └── styles/            tokens.css (from DESIGN.md), base.css, prose.css
├── scripts/new-post.mjs
├── tests/                 unit/ (vitest), e2e/ (playwright)
└── astro.config.mjs  tsconfig.json  package.json  .size-limit.json  lighthouserc.json
```

## Phases
| # | Phase | Lead(s) | Exit gate |
|---|---|---|---|
| 0 | Foundations & protocol | Master, UI, Research | design-doc + DESIGN.md + autoplan done, comms tested, owner OK |
| 1 | Skeleton, shell & ASCII engine | Dev (UI on tokens) | routes, persistent shell, renderer, CI, preview deploy green |
| 2 | Signal loader & Home | UI + Dev | loader ≤1s per spec, home scene, budgets green |
| 3 | Content sections | Dev + UI | projects ×3, about/now, writing empty state + post flow, 404 |
| 4 | Playground & personality | UI + Dev, Research | ≥4 original programs, easter eggs, opt-in sound |
| 5 | Polish, perf, a11y | all | design-review, break-ui, a11y audit, budgets, cross-device |
| 6 | Launch | Master | SEO/OG/RSS, prod deploy on *.pages.dev, owner OK |

Details are in `docs/phases/phase-N-*.md`.

## Task list
Status: `todo` · `doing` · `review` · `done` · `blocked`

| ID | Task | Owner | Status | Branch |
|---|---|---|---|---|
| P0-1 | Initial commit + lead branches + worktrees + Herdr layout | planner/owner | doing (commit, push, branches done; worktrees + Herdr: owner) | main |
| P0-2 | Comms smoke test (SendMessage + hook block + herdr status) | Master | todo | – |
| P0-3 | /office-hours → `docs/design-doc.md` | Master | todo | main |
| P0-4 | Research: font pin + license, renderer perf, VT+canvas gotchas | Research | todo | – |
| P0-5 | /design-consultation → `DESIGN.md` | UI | todo | lead/ui |
| P0-6 | /autoplan over PLAN + phase docs; fold findings in | Master | todo | main |
| P0-7 | Cloudflare Pages project connected to repo | owner/Master | todo | – |
| P0-8 | Owner reviews plan summary → go for Phase 1 | owner | todo | – |

Later phases get their task rows when Master opens the phase.

## Backlog (not scheduled)
- Custom domain (launch is on `*.pages.dev`; add a domain any time).
- Optional light "paper" theme.
- Guestbook / webring badge (2000s indie flavour). Needs a backend, so it was rejected for launch.
- Port selected v1 assets (monke SVG) as ASCII conversions.

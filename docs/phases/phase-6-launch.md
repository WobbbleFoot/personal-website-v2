# Phase 6: Launch

**Goal:** ship it to production and make it findable.

**Lead:** Master (Dev Lead for SEO plumbing, UI Lead for OG art).

## Work
- SEO: titles and descriptions per route, canonical URLs, sitemap, robots.txt, and structured data
  (Person with the handle only, plus a CreativeWork per project).
- OG images: generated at build time as ASCII-styled PNGs (one per project and per post).
- RSS linked in `<head>`.
- Domain: launch on `*.pages.dev`. A custom domain is backlog (L-0025).
- v1: leave it untouched (L-0026). No redirect, no archive, no link required.
- Final gate: Master runs the full check suite on `main`, gives the owner a summary, and gets their
  "ship". Then push `main` → production. From here on, every push to `main` needs the owner's go
  (L-0028). The owner types `/ship` if they want the gstack ship flow.
- Post-launch: Research Lead starts a monthly "what could be better" report.

## Exit criteria
- [ ] Production URL live, every route 200, Lighthouse thresholds met on production
- [ ] Owner confirmed

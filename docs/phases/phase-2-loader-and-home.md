# Phase 2: Signal loader & Home

**Goal:** first impression. A one-second "signal acquired" boot, then a home page that says who
this is and where to go, framed by an original ASCII scene.

**Leads:** UI Lead (driver: look, copy, art). Dev Lead (boot wiring, budgets).

## Loader spec (fixed by the owner, see LOG.md)
- Total ≤ **1000ms** including fade-out. An ASCII progress bar fills to 100%, then home is revealed.
- Plays once per browser session (`sessionStorage`). Any key, click or tap skips it to 100%.
- Never on deep links (only `/` with no session flag). Under reduced motion: no animation, straight
  to home.
- Implemented as a tiny inline script + CSS in the HTML (no framework, no network wait), so it can
  never be "waiting on load". The page underneath is already rendered.
- Copy: our own take on tuning in or establishing a link. One random quip per boot from the set in
  DESIGN.md, which may include a rare hidden fandom line.
- Accessible: `role="status"` with one short announcement, and focus lands on main content after.
- No layout shift when it hands off. Home's hero is already in place underneath.

## Home
- Hero: handle, a one-line "who/what", and the current "now" line pulled from About/Now.
- An original ASCII scene in the ascii.rest-quality bar (sparse ramp, horizon composition, slow
  motion). It reacts gently to the pointer and is static under reduced motion.
- Three clear doors: Projects, Writing, Play. About is in the nav. Contact links are in the footer.
- Status line is live.

## Dev Lead
- `src/loader/boot.ts` + `boot.css`: inline at build time, hashed for the CSP, Playwright tests
  for first visit, repeat visit, deep link, skip, and reduced motion.
- Home scene program registered with the renderer, plus a budget check (home ≤ 50 KB gz JS).

## Exit criteria
- [ ] Loader timing measured ≤ 1000ms (Playwright trace)
- [ ] All five loader scenarios pass e2e
- [ ] Home LCP < 1.2s on a mid-tier mobile profile, CLS 0
- [ ] `/design-review` run by UI Lead, findings fixed

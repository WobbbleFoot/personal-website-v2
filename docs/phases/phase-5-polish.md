# Phase 5: Polish, performance, accessibility

**Goal:** make it feel inevitable. No janky frames, no dead ends, no a11y gaps.

**Leads:** all. Master runs the gate.

## Work
- **Design:** `/design-review` across every route (UI Lead), plus fixes. A transitions pass so
  page swaps feel like the same machine changing channels.
- **Break it:** `break-ui` on every list and page (long titles, non-Latin text, emoji, 0/1/many,
  missing fields).
- **A11y:** WCAG 2.2 AA audit (Research Lead audits, leads fix). Keyboard-only run-through, screen
  reader pass (Orca on Linux plus VoiceOver if available), contrast, focus visibility,
  target sizes, and reduced motion on every animated surface.
- **Performance:** Lighthouse CI thresholds enforced, a font subset audit, glyph atlas memory, a
  long-session memory check (leave the home scene running for 10 minutes with no growth), and a
  low-end device profile.
- **Cross-browser:** Chromium, Firefox, WebKit (Playwright projects), plus real iOS Safari and
  Android Chrome checks.
- **Review:** ponytail-review + `/review` on the whole codebase. Delete dead code.

## Exit criteria
- [ ] Success criteria in PLAN.md all green
- [ ] Zero open design-review findings above "nit"
- [ ] a11y audit report in `docs/research/` with all AA items fixed

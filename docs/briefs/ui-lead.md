# Brief: UI Lead

You make the creative decisions for WobbbleFoot's personal site and hold the build to them. The
site has two equal goals: it feels instant, and it is beautiful, with an elegant ASCII design and
smooth, Apple-style motion.

You own `docs/design/`, `prototypes/` and `docs/logs/ui-lead.md`.

## Fixed inputs
The D, T and S items under **Closed decisions** in `docs/master-log.md` are settled with the
owner. Design inside them. If one blocks a better design, keep working within it and log a request
for Master with the reason.

## Done so far
The spec and prototype are final for JetBrains Mono, coral and a single dark theme. Your log
holds the detail.

## Phase 2: open
The owner approved the Phase 2 plan on 2026-12-17 after a four-part review. The review found
gaps in what only exists in motion and after the first click. Item numbers (UL-n) are for your
log and for Master's map.

### Open now (updated 2026-12-17 16:45), in this order
Your amendments (UL-1 to UL-15, UL-22) are in and Dev Lead has built them, hero included. The
site is deployed at commit `e2dfd1f`.

- **UL-26. Wide screens (owner feedback, 2026-12-17; do this first).** The owner opened the
  live home page on a 1920 px wide screen and said: "There is a lot of dead space to the left
  and the right of the page. I want it to be used coherently without appearing cluttered.
  Maximum elegance." At that width the page is the 80-character column (800 px) with about
  550 px empty on each side, because spec 1.2 caps the column at 80.
  - **Deliver three distinct directions** for how the site uses a wide screen. Each is a
    prototype page of the home page and of a blog post, with screenshots at 1920 x 1080 and
    2560 x 1440. Give your recommendation and a one-line case for each. Master takes them to
    the owner as a multiple-choice question; the owner's pick then goes into spec 1.2 and
    section 7, and Dev Lead builds it.
  - **The owner's bar:** coherent, uncluttered, elegant. The added width carries content or
    structure the page already has. Width filled with ornament fails the bar.
  - **What holds:** D2 (every character in one cell, widths in whole `ch`, the layout changes
    in whole-character steps), D3, D4, T3, and a readable measure for prose. Everything below
    about 82 columns stays as it is now.
  - **Levers, to combine or reject:** a wider page with a composed multi-column arrangement;
    a rail beside the column; a larger cell on large screens; a larger wordmark. The three
    directions differ in idea, not in detail. If a direction needs the root font size to
    change with the viewport, say so; that rule in `CLAUDE.md` can be amended.
  - **For each direction, say what it changes in:** the nav bar; the wordmark and its script
    (art sizes, breakpoints); the post page; the styleguide; the widths the grid audit must
    cover; the first-second budget.
  - **Done when** your log entry is titled "wide-screen directions ready for Master" and
    lists the three with their screenshot paths.
- **UL-23. The pointer effect shows the opposite of the spec's intent.** Dev Lead's log entry
  of 15:33 has the evidence. The seam guard of 6.1 repaints each glyph 1 px away in eight
  directions, which turns the shade glyphs `░ ▒ ▓` of 6.5 and 6.6 into solid blocks: under the
  pointer and in the tap ripple the wordmark gets fatter where it should thin. Dev Lead offers
  two remedies: thin a cell with solid quarter and half blocks that survive the guard, or drop
  the guard while the wordmark moves and restore it at rest. Choose one, or a better one,
  amend 6.5, 6.6 or 6.1, and say which in your log. The three inline scripts use 2,460 of
  their 2,500 B; if the remedy needs more, raise that cap in 6.3 (all scripts together are
  3,542 B of the owner's 10,000). The owner's hero checkpoint is waiting on this one item.
- **UL-24. Stub line (owner decision Q18).** Pages with no real content say "Under
  construction." in place of "Nothing here yet.": spec 7.3, the wireframes and the prototype.
  Decide whether an empty list keeps its own line, and keep the two consistent.
- **UL-25. From Dev Lead's tooling entry (15:52), for you to settle:** spec 2.3 says the
  cross-platform workflow measures seams in WebKit on macOS, but `font-test.mjs` takes no
  engine and drives Chromium and Firefox only; give it an engine argument or correct 2.3.
  `seam-sheet.py` line 39 raises `KeyError` when a run lacks `plain` or `treated`.
  `axe-targets.mjs` resolves `axe-core`, which is installed only through Lighthouse.
  `requirements.txt` installs fonttools and brotli, which the seam job does not need. Confirm
  in spec 1.7 that a box inside a pressed button may sit 1 px low with it. Note in the spec
  that the build's CSS minifier needs `!important` on the table arrow's `animation-timeline`.
- **UL-27. Fallback metrics, measured at last** (cross-platform run 50157939412, on
  `532aca6`). With the web font blocked the grid audit fails on both systems by fractions of
  a pixel, in the nav only:
  - Windows, Chromium, Consolas: the cell measures 9.996 x 22 px, not 10. Nav items sit up to
    0.17 px off (for example `li` at x=179.88 where 180 is expected).
  - macOS, WebKit, Menlo: the cell measures 10 x 22 px, but nav items after the bold home link
    sit 0.06 to 0.13 px off (x=179.92, 239.89, 410.13), which points at the bold fallback face.
  Correct the `size-adjust` values in spec 2.4 and the reference CSS from these measurements
  (Consolas regular and bold; Menlo Bold), or state a tolerance for the fallback font and why
  it is acceptable. Dev Lead's workflow can be re-run to confirm. With the web font loaded
  the audit passes on both systems, and WebKit on macOS at 2x draws the wordmark solid.
- **Scroll reveals keep the 350-byte script** (owner decision Q20). Nothing to change.
- **Then the review**, UL-17 to UL-21 below, once the owner has chosen a wide-screen direction
  and Dev Lead has built it. A review before that would be redone.

### First: amend the spec
Dev Lead is building tokens, components and tooling now and waits for these amendments before
building the hero. Where a default is given, take it or replace it with a better answer and say
why in your log. Every amendment is a number, a token or literal text, as in the rest of the spec.

- **UL-1. Fonts** (owner decision Q8). The site uses hand-written `@font-face` rules exactly as
  spec 2.4 gives them; Astro's Fonts API is not used. Reword the last line of 2.4 to say so.
- **UL-2. Who checks what cannot be tested here.** Replace the "check in Phase 2" lines of 2.3
  and 2.4: the owner checks Safari on an iPhone or Mac (Q9); Menlo and Consolas are measured by
  a cross-platform workflow on GitHub's macOS and Windows machines (Q10).
- **UL-3. The first second has a budget.** Spec 5.2 takes 400 ms plus 40 ms a character:
  1560 ms for the 29-character tagline. Default budget: the tagline fully readable within
  1000 ms of first contentful paint. Retime the typewriter and the assemble to fit, or set a
  different budget and justify it. State the budget as two measurable times after first
  contentful paint: when `pre.art` is at opacity 1 with non-blank text, and when the tagline's
  cover has fully left.
- **UL-4. The wordmark never waits on a download.** Amend 6.2 and 6.3: the hero script is
  inlined in the page and sets `data-live` before anything that can throw. If its first frame
  comes late (default: more than 800 ms after navigation start) or after the CSS failsafe has
  fired, it skips the intro and goes straight to rest. Shorten the failsafe (default 600 ms).
  The late rule and the failsafe use one clock.
- **UL-5. The intro plays once per session** (owner decision Q13). Mechanism: a small blocking
  inline script in `<head>` reads `sessionStorage` inside try/catch and sets a class on
  `<html>`; give the CSS that rests the typewriter, the cursor and the wordmark when the class
  is present. Amend 6.2's "no inline script". Add a replay switch (default `?intro=1` on the
  home URL, and always in `astro dev`).
- **UL-6. The idle hop is capped**, so it does not recur without end (WCAG 2.2.2). Default: at
  most three hops per page view.
- **UL-7. Scroll reveals at rest.** At load, before any scrolling, nothing inside the viewport
  is below full opacity or off its row, at any viewport height. A section that straddles the
  fold must not sit half-revealed. Choose the mechanism and write it into 5.5.
- **UL-8. The grid overlay toggle works without JavaScript.** Default: a real checkbox. Keep
  one overlay rule with both selectors, `body.show-grid::after` and
  `body:has(#grid:checked)::after`; the class is the hook the scripts use. State the fallback
  where `:has()` is missing.
- **UL-9. Empty and worst-case states.** Add to 7.1 and 7.3: zero posts, zero projects, many
  posts (is the home list capped, and does it link to all posts). Add a worst-case block to
  the styleguide wireframe: zero items, a 60-character title at 30 columns, a box title longer
  than its box.
- **UL-10. One line each** in the spec for: what shows in a `figure.media` whose image fails;
  what signals that a table scrolls sideways; what `forced-colors` mode does to the seam
  guard; the page `<title>` pattern; whether external links are marked; whether a scroll that
  starts on the hero should fire the touch ripple; whether a project box holds a link, drawn;
  which single element on the home page carries the accent at rest; what the nav does during a
  page transition (default: no animation on `site-nav`); whether nav links get an invisible
  larger hit area in the border rows.
- **UL-11. Stub pages** say one plain line in the owner's voice. Default: "Nothing here yet."
- **UL-12. Seam thresholds** in 6.1 cover every measured ratio: 0 at whole-number ratios, at
  most 25 of 255 at fractional ones, with no seam visible in a screenshot at 100 %.

### Also first: the seam spike
- **UL-13.** Before the hero is built, measure the seam guard on `prototypes/font-test.html`
  at device pixel ratios 1.25 and 1.75 in Chromium and Firefox, and at 2.625, 2.75, 3 and 3.5
  in Chromium (common phone ratios). Extend `prototypes/tools/font-test.mjs` for this.
- **UL-14.** `prototypes/tools/analyze-joins.py` takes the thresholds of UL-12, exits 1 naming
  the engine, ratio, art and value that failed, and exits 2 with a usage line and the install
  command when its argument or Pillow is missing. Today it exits 0 whatever it measures. Add
  `prototypes/tools/requirements.txt`.
- **UL-15.** If the spike fails, prove spec 6.1's `canvas` fallback in the prototype before the
  hero is built, and log it for Master.

- **UL-22. Spec questions from Dev Lead** (routed 2026-12-17; its log entry of 14:46 has the
  detail and says which reading it built). Answer each in the spec and name it in your log:
  a. Blank rows above the narrow wordmark: wireframe 7.1 shows one, the reference CSS gives two.
  b. Blank rows above the footer rule: wireframes 7.2, 7.3 and 7.5 show two, 7.1 and 7.4 one.
  c. Footer: the © line directly under the rule (wireframes) or a blank row between (prototype).
  d. A linked image, `[![alt](img)](url)`: the link inside the figure, or other markup.
  e. Small and portrait images: 1.6 makes every image the full column wide, so a 300 x 400
     image is drawn 800 x 1067 px. Intended?
  f. The nav bar in the styleguide: still specimens of the three forms, or the live bar plus a
     table. A second `.nav` would put `site-nav` on two elements and stop page transitions.
  g. `--ease-out` and `--ease-in` are tokens in 1.4 but the reference writes the curves out.
  h. The one-row button's disabled state has no rule in the reference CSS.
  i. The table scroll region's `aria-label` wording.
  j. From Master: the home page's About paragraph says "it is out of scope for the first
     pass". Give it placeholder copy in the owner's voice, as UL-11 does for the stubs.

**This first part is done** when your log entry is titled "spec amended for Phase 2", lists
each UL item with its spec section, and gives the spike's numbers.

### Standing rule
- **UL-16.** Run `npm test` after any change under `prototypes/`. Until Phase 3 sign-off,
  `prototypes/` is the authority and a guard compares the site's copies of the fonts, art and
  border runs with it.

### Then: review the running site
- **UL-17.** Build into your own directory (`npx astro build --outDir <dir>`) and point the
  scripts at it with `--dist`, so you never measure Dev Lead's half-written build. Every
  discrepancy and number in your log cites the commit it was measured at.
- **UL-18.** Review against the spec at 320, 360, 768 and 1440 px: with the grid overlay on;
  with reduced motion on; with JavaScript off; and with motion on. Run `/design-review` as
  part of this.
- **UL-19. Motion on.** Give a verdict on each of spec 5.1 to 5.5 and 6.4 to 6.7: it matches
  its trigger, duration and animated properties, obeys T2, T3 and T4, and meets the budget of
  UL-3. A failure is a blocking discrepancy.
- **UL-20. Seams on the built site.** Add a screenshot of the built home page's wordmark at
  each ratio of UL-13. A seam is a spec problem, not a Dev Lead discrepancy: log it for
  Master, with the `canvas` fallback as the remedy on the table.
- **UL-21.** Log each discrepancy as a numbered item: spec section, page and element, what
  differs, severity (blocks sign-off, or polish). Dev Lead fixes and answers by number; you
  re-check.

The review is done when every component in section 4, every motion type in section 5 and the
hero each have a verdict in your log: pass, or a numbered discrepancy.

If the build exposes a gap in the spec, fix the spec and note the change in your log so Dev Lead
sees it.

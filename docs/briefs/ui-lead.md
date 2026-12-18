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

### Open now (updated 2026-12-17 21:50), in this order
UL-33 is done (your entry of 21:41). The owner has seen the band (Q35 to Q38). The phone form
and the wording are approved; the layout on bigger screens and the credit line change.

- **UL-34. The band, as the owner wants it (owner, 2026-12-17 21:47).**
  - **Layout (Q35).** Shown the quote either side of her face and the quote under her, the
    owner chose neither and said: "The image to the left of the screen the quote to the
    right of the screen for bigger screens and the image above and the quote below for
    smaller screens". So on bigger screens she stands at the left of the page and the quote
    at the right; on smaller screens she is above and the quote below, as your phone layout
    already is. Yours to decide: the width where "bigger" begins, her size in each layout,
    how high the quote sits beside her, and what the band stands on. Your 750 px layout had
    them the other way round (quote left, her right).
  - **Phone eyes (Q36): "Yes, good now".** The small form is approved as drawn.
  - **Wording (Q37):** v1's, as in your screenshots: "I chose to program not because it was
    easy, but because I thought it was easy." signed "— Me".
  - **Credit (Q38): "Just credit the artist".** The footer line names the artist's mark and
    nothing else: no character, no series. Write the line; `README.md` now reads "after a
    picture by the artist who signs "vb.o"". The screen-reader text for her may still say
    what she is, in plain words; keep the series' and character's names out of it too
    unless you see a reason, and say which you did.
  - **Write it straight into spec 6.9 and 7.1 and `proto.css`**, with screenshots at 360,
    1440 and 1920 px. The owner is not asked again before the build: Dev Lead builds from
    your entry and the owner judges it live. Dev Lead has already been released on
    everything that does not depend on the bigger-screen layout (the art, the layers, the
    colours, the phone layout, the guards), so tell it in your entry exactly which rules
    of 6.9 and 7.1 changed.
  - **Done when** your log entry is titled "character band final in the spec".
- **The review**, UL-17 to UL-21 below, once Dev Lead's log says the wide layout is built
  (DL-34). Add 1920 and 2560 px to UL-18's widths. The review also covers the pointer and
  tap effect as built from 6.5 and 6.6 (DL-35); `prototypes/pointer-test.html` can be held
  against it. Master messages you when the build is deployed.
- **Your findings 1 and 2 of 19:00** (few frames for the double-size assemble in Firefox;
  soft horizontal edges at the 15 x 33 px cell) go to the owner as two points to look at
  once part B is live. If the assemble stutters there, measure the 2 px stroke in full and
  bring it back as a spec change.
- **Scroll reveals keep the 350-byte script** (owner decision Q20). Nothing to change.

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

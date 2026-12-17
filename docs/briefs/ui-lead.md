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

### Open now (updated 2026-12-17 19:00), in this order
UL-23, UL-24, UL-25 and UL-27 are settled in the spec (your entry of 16:45) and routed to Dev
Lead as DL-31 to DL-33. The live site has not changed since commit `e2dfd1f`.

- **UL-28. Wide screens: the owner picked C, Wide (Q25).** On a post, code, tables and images
  stand in the right column, as you prototyped (Q26). The owner judged from your prototype and
  the 1920 px screenshots, so the build must match `prototypes/wide/c-home.html` and
  `c-post.html`, including the 15 x 33 px cell from 2240 px.
  - **Write it into the spec** (1.2, 4.3, 6.1, 6.3, section 7 and wherever else it lands) and
    move the C block of `prototypes/wide/wide.css` into `proto.css`. As in the rest of the
    spec, every amendment is a number, a token or literal text: the breakpoints; the widths
    the grid audit must cover; the third wordmark and its hop frame, and which file is the
    original the guards compare against; the hero script's changes, literal where 6.3 is
    literal; the pointer radius in the third form; the first-second budget at 1920 and
    2560 px.
  - **The inline-script cap.** 6.3 now says 3,000 B for UL-23. Say whether that also holds
    C's third hop frame, or give the number that does.
  - **Close what your entry of 16:35 left unverified, where this machine can:** the C pages
    in Firefox; the seam test of 6.1 on `wordmark-xl` and at the 15 x 33 px cell, at the
    fractional ratios of UL-13; what the contents block does while a post scrolls; a post
    with no code, table or image, and one with several in a row. Give section 7 a rule for
    each of those two posts. Name what stays unverified (WebKit); Master re-runs the
    cross-platform workflow once it is built.
  - The A and B pages have done their job. Keep them as evidence or remove them, your call.
  - **Done when** your log entry is titled "wide-screen layout in the spec", lists the
    sections changed, and `npm test` passes.
- **UL-30. The pointer and tap effect: the owner wants it subtler (Q27).** The quarter-block
  effect of 6.5 went live at `fa15223`. Asked on the live site whether to keep or adjust it,
  the owner answered: "Make it subtler". They gave no more detail; how is yours to decide
  (the area under the pointer, how much of a letter is taken away, the reach and length of
  the ring on a tap, how fast it closes). On a phone a tap at present thins the whole
  wordmark at once. Amend 6.5 and 6.6 with numbers Dev Lead can set in its named constants,
  and say in your log what changed from what to what. It goes back to the owner once built.
- **UL-29. Two spec questions from Dev Lead's entry of 18:47.** Answer both in the spec, in
  the same entry as UL-28 if it is still open:
  - Spec 5.7 counts its budget from first contentful paint. WebKit does not always report
    one (missing in 11 of 18 loads of the cross-platform run). Motion mode then counts from
    the start of the page's first animation, which Dev Lead measured 11 to 164 ms before the
    paint and never after it. Confirm that stand-in in 5.7, or give another.
  - Spec 2.4 lets a box sit within 0.25 px of its column on a fallback font. Say whether the
    same 0.25 px holds for a box's width; the audit checks widths from DL-34.
  The pointer and tap effect is built as 6.5 says (DL-31, 2,516 of 3,000 B);
  `prototypes/pointer-test.html` can be held against it in the review.
- **Then the review**, UL-17 to UL-21 below, once Dev Lead's log says the wide layout is
  built (DL-34). Add 1920 and 2560 px to UL-18's widths. The review also covers the pointer
  and tap effect as built from 6.5 (DL-31).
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

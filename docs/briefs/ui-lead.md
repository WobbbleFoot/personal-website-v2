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

### Open now (updated 2026-12-17 19:53), in this order
UL-28, UL-29 and UL-30 are done (your entry of 19:00, commits `9de9f59` and `aa08489`) and
routed to Dev Lead as DL-34 and DL-35.

- **UL-31. The owner's picture (owner request, 2026-12-17 19:36; do this first).** The owner
  gave Master a picture and said: "I want you to integrate this image seemlessly in the
  website design. make it into ascii art if you can but it must be instantly recognizable.
  I want you to integrate this picture elegantly and to the best possible way into the
  design of the website no matter what. failure is unacceptable but the result should also
  be immaculate else it is failed."
  - **Owner, 19:50, added:** "I want only the character in the picture integrated, not the
    whole picture itself. Yall must do this flawlessly". So: the figure alone, cut from its
    black rectangle. No frame of the picture, no picture-shaped block, no empty left half,
    no artist's mark. The figure's outline is the art's outline and the page shows through
    around it.
  - **The picture:** `~/Downloads/bocchi.png`, 3840 x 2160, outside the repo. A flat vector
    portrait on black. The figure fills the right half: long pink hair with a pale
    highlight along its edge, a strand flying off to the left, two hair clips (pale blue,
    yellow), a shaded upper face with thin blue vertical lines over it, two wide blank
    white eyes with heavy black rims and slanted brows, a pale lower face, a pink tracksuit
    with a white stripe. Bottom left is the mark of the artist who drew it, "vb.o".
  - **Do not commit the original.** It is another artist's signed work of a character
    someone else owns, and this repo is public. What goes into the repo is what you make
    from it. Leave the artist's mark out of the art; say in your log whether and where the
    site should credit the artist, for Master to put to the owner.
  - **The owner's bar, all of it:** ASCII art if it can be done; recognised at once;
    elegant; a part of the design and not an object pasted onto it; immaculate.
  - **Yours to decide:** where it lives and what it is there for; its size in the 30 to
    34-column page, the 80-column page and the 146-column sheet; the glyphs; whether and
    how it moves; its colour.
  - **What holds:** D2 (every glyph in one cell); T2 (one `pre`, `aria-hidden`, real text
    beside it, first frame in the HTML); T3 and T4; T7 (the home page's first second in 5.7
    and zero layout shift stand, and the art's weight in the HTML is a number in your log);
    the seam guard of 6.1 for block art; the font subset (a glyph outside it means a
    rebuilt font, which is a guarded file, so name every new glyph for Dev Lead).
  - **Colour, D3:** near-black, off-white and one accent, coral, used sparingly; your own
    3.3 keeps the cursor as the home page's only accent at rest. The picture is pink. If
    the best result needs coral over a large area, or a tone the palette does not have,
    prototype it within D3 and beyond it, show both, and say which you would take. Master
    puts a change to D3 to the owner; do not assume it.
  - **Recognition is tested, not claimed.** Show the art at the size the site draws it to
    viewers who have not seen the source (fresh subagents given only a screenshot count)
    and write down what each says it sees. Do it for the phone size too. Lay each form
    beside the source in a screenshot. If a size cannot be made recognisable in glyphs, say
    so with the evidence and give the best alternative for that size.
  - **Deliver** your one recommended integration, as prototype pages with screenshots at
    360, 1440 and 1920 px, with the spec amendments written but marked as waiting for the
    owner. Add an alternative only where you are truly torn. Master shows the owner before
    anything is built.
  - **Done when** your log entry is titled "owner's picture ready for Master" and lists the
    screenshots, the recognition results and what Dev Lead would have to build.
- **UL-32. The wordmark: the gap between F and o (owner, 2026-12-17 19:51, on the live
  site at 1920 px).** The owner kept the wide layout (Q28) and the subtler pointer effect
  (Q29) as built, and said of the double-size wordmark: "The gap between F and o in
  WobbbleFoot big text is a little too wide, reduce it. rest is good, keep as built".
  In the art the F's arm runs right and the first o of "Foot" starts after it, so under the
  arm there is a hole wider than the gap between any other two letters.
  - Yours to decide: how much, and how (move the o under the arm, shorten the arm, both),
    and whether the 73-column and the narrow form take the same correction so the three
    stay one drawing. The owner spoke of the big one.
  - What it touches: the sheet is 146 columns because the double-size wordmark is 146. If
    the wordmark gets narrower, say what the sheet does (stays 146 with the wordmark
    shorter, or the letters respaced to keep 146). The hop frames and their columns (6.7),
    the art files, which are guarded, and the seam and recognition evidence follow.
  - It is small and the owner is looking at the live page now: do it ahead of, or beside,
    UL-31 (a subagent can take it), as long as the picture is not held up.
  - **Done when** the art files and spec 6.1 carry it, `npm test` passes, and your log
    entry says what moved by how many columns, with a before and after screenshot at
    1920 px.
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

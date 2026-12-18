# Brief: Dev Lead

You build WobbbleFoot's personal site. It has two equal goals: it feels instant, and it is
beautiful. You own the first and you implement the second exactly as UI Lead specifies it.

You own `src/`, `public/`, `scripts/`, `.github/`, root config (including `.gitattributes`) and
`docs/logs/dev-lead.md`.

## Fixed inputs
The D, T and S items under **Closed decisions** in `docs/master-log.md` are settled with the
owner. Build inside them. If one cannot be met, keep working and log a request for Master with
the evidence. Check the current Astro docs (Astro 7) before using any Astro API (D1).

`docs/design/spec.md` is the authority for everything visual and `prototypes/proto.css` is its
reference implementation. When the spec is silent or ambiguous, log a spec question under
Requests for Master, take the reading closest to the prototype, and name that choice in your
log so UI Lead can confirm or correct it.

## Done so far
Phase 1 scaffold, the Astro 7.5.2 upgrade, the dark-only change and the three measurement
scripts are done, verified and deployed. Your log holds the detail.

## Phase 2: open
The owner approved this plan on 2026-12-17 after a four-part review. Item numbers (DL-n) are
for your log and for Master's map.

### Open now (updated 2026-12-17 22:58), in this order
DL-34 to DL-38 are done, logged, verified by Master and live. Nothing is open for you now.
UI Lead answers your three points on spec 6.9 and 5.7 (UL-36) and starts its review; its
numbered discrepancies come next.

- **DL-34. Wide screens: build direction C (owner decisions Q25 and Q26).** The spec is the
  authority now; the table at its top maps UL-28 to its sections, and `prototypes/proto.css`
  (last part, "1.2 Wide screens") with `prototypes/wide/c-home.html`, `c-post.html` and the
  three `c-post-*.html` pages is the reference. From 1500 px (`93.75rem`, not the 1480 px of
  the first prototype) a sheet of 146 columns under a double-size wordmark; home sections
  two by two; on a post, prose in the left column and the contents, code, tables and images
  in the right; from 2240 px a cell of 15 x 33 px. Below 1500 px nothing may change.
  - **Part A, the layout:** spec 1.1, 1.2, 4.3, 4.13 (the contents block), 7.1 to 7.5.
    Request 1 of UI Lead's entry lists what moved since the first prototype: `cols` on
    `main`, `.across`, `article.flow`, `h2 ~ h2` clearing, `<nav class="toc flow">`, the
    `@supports` around `round()`.
  - **Part A, tooling (request 3):** the audit covers 1499, 1500, 1920, 2239, 2240 and
    2560 px with the four sheet checks of spec 1.7 and checks widths; the fallback limits of
    2.4 (a width within 0.25 px or 0.2 %, all three limits half again as large at the 15 px
    cell); the deploy workflow's grid job gains 1920 and 2560 px; both seam jobs of the
    cross-platform workflow gain `node prototypes/tools/font-test.mjs prototypes <dir>
    --wide` before `analyze-joins.py`.
  - **Part B, the third wordmark (request 2):** spec 6.1 to 6.7. Art from
    `prototypes/art/wordmark-xl.txt` and `wordmark-xl-hop.txt`; the source guard's list
    gains both and the build guard expects three `pre.art` on the home page; the hero
    script's first statements as 6.3 writes them; distances in columns, doubled in the third
    form; the inline-script cap stays 3,000 B (UI Lead's scratch copy measured 2,602 B);
    motion mode measures 5.7 at 1920 x 1080 and 2560 x 1440.
  - **Log part A as soon as it passes `npm run gate` and the audit at the new widths**, so
    Master can deploy it for the owner to look at, then go on to part B. If A and B are
    quicker built together, one entry is fine. In your log, list the changed defaults and
    flags so Master can correct `CLAUDE.md`.
  - UI Lead's finding 1, for you to watch while building part B: in headless Firefox the
    double-size assemble gets few frames (8 to 12 in 700 ms at 2560 px) because the seam
    guard's eight shadows cover 1,606 cells. It still ends on time. Log what you measure.
- **DL-35. Pointer and tap effect, subtler (owner decision Q27, UL-30).** The numbers are in
  spec 6.5 and 6.6 since commit `aa08489`, each beside the constant it replaces; UI Lead's
  log entry of 19:00 has the table. Pointer: radius 4 columns (was 7); one quarter taken
  from an energy of 0.25, two from 0.60, never three (`KEEP = [15, 11, 9]`); half-life
  120 ms (was 220). Tap: the ring grows to 8 columns (was 24) over 400 ms (was 600), 2
  columns wide either side (was 3), with energy 0.5 on its centre line (new). In the
  double-size form the three distances double. It is a change of constants: put it in with
  whichever DL-34 commit comes next, and do not hold part A back for it.
- **DL-37. `npm run check:browser` failed in two of Master's three runs on `e7865f2`, each
  time on a different line** (clean export, Chromium 160, machine load average about 14
  while both leads were also running browsers):
  - run 1: "FAIL 1920 px tap: the cell under the finger never changed, so the ring did not
    start where the tap was" (the same line passed in runs 2 and 3: 123 cells, furthest
    178.0 px);
  - run 2: all pass;
  - run 3: "FAIL 1440 px idle: 4 hops in the time for 6, expected exactly 3 (15 writes)".
  Say for each whether the site or the check is wrong, with evidence. A fourth hop would
  break the cap of spec 6.7, so rule that out in the script itself, not only in the check.
  If it is the check under load, make it hold under load. The build is live; nothing else
  failed (gate, twelve-width audit in Chromium and Firefox, font-blocked audit, motion
  mode).
- **DL-38. The wordmark's F and o (owner, 2026-12-17).** The owner finds the gap between
  F and o in the double-size wordmark a little too wide. UI Lead corrects the art and spec
  6.1 (UL-32) and announced at 19:55 what is coming, about ten minutes ahead of its commit:
  - "oot" moves 2 pixels left under the F's arm and the F's middle bar loses 1 pixel, in
    the one pixel map both bold forms are made from. The double-size wordmark becomes 142
    columns (was 146), the 73-column form 71; the narrow form changes by 1 column and stays
    32 wide. The sheet stays 146, so the wordmark ends 4 columns short of its right edge.
  - Six files change in `prototypes/art`: `wordmark-wide`, `wordmark-wide-hop`,
    `wordmark-narrow`, `wordmark-narrow-hop`, `wordmark-xl`, `wordmark-xl-hop`. The b's do
    not move, so the hop columns of 6.7 stand.
  - **`npm test` and the gate are red in the shared tree from UI Lead's write until you
    copy the art into `src/art`.** That is expected. The source guard's own test expects a
    first row of 73 spaces in the wide form and will need 71.
  - Build it as soon as UI Lead's commit is in; Master pushes UI Lead's commit and yours
    together, never the first alone. Check anything that assumed the old widths (the art's
    `--w`, the hero script's widths, the audit's sheet checks, the styleguide) and log it.
- **DL-36. The owner's character: build her now (owner decisions Q31 to Q38).** A section of
  her own on the home page, directly under the tagline and above About: the character in
  block art, a quote, and a credit in the footer. Spec 6.9 and 7.1 (commit `b8751ca`) and
  the six points for you in UI Lead's log entry of 21:41.
  - **Start now with what is settled:** the 27 art files from `prototypes/art/` and the
    guards over them; nine one-colour layers in one box, her eight colours as tokens used
    nowhere else (D3 has that one exception); the three sizes; the small form as drawn (the
    owner approved its eyes); the layout for small screens, her above and the quote below;
    the quote "I chose to program not because it was easy, but because I thought it was
    easy." signed "— Me"; no script, no image, no motion, no new glyph. The build guard
    counts 3 `pre.art` on the home page and must count what the spec now gives (UI Lead
    says 30).
  - **The layout from 750 px up, final (owner, 22:00): she stands at the right and the
    quote at the left, so she faces the quote.** The owner first asked for her at the left
    (UL-34, commit `cd0560f`) and reversed it: "Oops, I want the direction reversed so the
    image faces the quote. Do this with no mistakes go go go". She is not mirrored and the
    art does not change. Take the three media blocks of 6.9 (46.875rem, 93.75rem, the
    39-row block) from UI Lead's entry "character band: she faces the quote" (UL-35); do
    not commit the layout with her at the left, and do not guess the blocks.
  - **Settled in `cd0560f`:** the credit line, `Drawing after a picture by the artist who
    signs "vb.o".`, naming the artist only; the aria-label, "Block drawing of a girl with
    long pink hair, wide-eyed and mortified."
  - **No mistakes:** before you log, run the full set (gate, the twelve-width audit,
    `check:browser`, motion mode, Lighthouse) and look at the page at 360, 1440 and 1920 px
    yourself.
  - Also: `__pycache__/` into `.gitignore` (a Python tool's cache got into a local commit
    of UI Lead's and was amended out).
  - Log: the home page's gzipped HTML before and after, the first second (5.7) and
    Lighthouse with her in the page, layout shift, and the audit at all twelve widths.
- **UI Lead's numbered discrepancies**, as they are logged after DL-34.
- **Hero tuning: none.** At the checkpoint on 2026-12-17 the owner kept the assemble, the
  typing speed and the hop as built (Q21 to Q23).

### Order of work
- **DL-1.** Start with the spikes (DL-3, DL-4) and the tooling lane (DL-8 to DL-19). They need
  nothing from UI Lead. `scripts/` and `.github/` are disjoint from `src/`, so the tooling lane
  can run in parallel subagents with the site lane; `package.json` is the one shared file.
- **DL-2.** Site lane order: tokens, fonts, components, one stub page, home with the hero, the
  early Lighthouse run (DL-27), then the remaining pages. Build the hero only after UI Lead's
  log says "spec amended for Phase 2": the intro timing, the inline script and the session
  rule are changing in spec sections 5 and 6.
- **Fail rule.** A spike that fails: stop that item, log the evidence as a request for Master,
  and continue with work that does not depend on it.

### Spikes, each logged with its result
- **DL-3. Markdown at build time**, on Astro 7's own Markdown processor (it takes mdast and
  hast plugins):
  - images become `<figure class="media" style="--ar: ...">` (spec 1.6) with no `figure` left
    inside a `p`; tables get the scroll wrapper (spec 4.7);
  - code blocks: highlighting on, three token groups, no inline hex colours, `data-title` on
    `pre` (spec 4.8);
  - fixtures that must work: a plain image, an EXIF-rotated JPEG, an SVG, an image inside a
    link, inside a list item, and inline among text. At plugin time Astro has not filled in
    width and height yet, so the plugin reads the file itself;
  - these fail the build with the Markdown file, the image path and the edit to make: an image
    whose size cannot be read, a remote image (also against T6), missing alt text;
  - the fixtures stay as unit tests in `npm test`.
- **DL-4. Art survives the build.** Every `pre.art` in the built HTML has exactly the text of
  its art file, including the blank first row and trailing spaces. The HTML parser drops a
  newline straight after `<pre>`, and Astro 7 drops whitespace between elements.

### Fonts (owner decision Q8, T6 as amended)
- **DL-5.** Hand-written `@font-face` rules, exactly as spec 2.4 and the top of
  `prototypes/proto.css`: the web font and the four `WF Fallback` families. Astro's Fonts API
  is not used. Copy the two woff2 files from `prototypes/fonts/` unchanged, with
  `OFL-JetBrainsMono.txt` beside them. Preload the upright file only; the preload `href` must
  be the same URL the `@font-face` rule uses, under the base path.

### Site
- **DL-6.** Implement the spec: tokens, then components, then pages (S2 to S6): `/styleguide`
  with every component and state and a worst-case block; the home page with the wordmark hero
  and all four motion types; about, projects, blog and contact as styled stubs; prose proven
  by the sample post; an on-grid 404 page.
- **DL-7.** Where the scaffold differs from the spec, as UI Lead listed (spec section in
  brackets): font size on `body`, root stays 16 px (1.1); `runs.css` copied as it is (1.5);
  three nav forms (4.3); the styleguide leaves `src/lib/nav.ts` and is reachable by URL only
  (4.3); `ul.posts` with a blank row between posts (7.1); the skip link in row 0, clipped until
  focused (4.12); centred table cells turned back to left (4.7); the seam guard on `.art`
  (6.1); stub pages carry the spec's one plain line.
- **DL-7a.** `noindex` is a per-page prop on the base layout, off by default. The four stubs,
  the sample post, the styleguide and the 404 page set it. The home page stays indexable.
- **DL-7b.** In templates, a wanted space between two inline elements is written `{' '}`.

### Hero
- **DL-20.** Two parts: a pure core (state and time in, text frame out) and a thin shell that
  owns the element, the clock and the events. The script is inlined in the page, sets
  `data-live` before any code that can throw, and follows the spec's late-script and failsafe
  rule on one clock. The session rule, the replay switch and the hop cap come from the spec.
- **DL-21.** The tunable numbers are named constants at the top: assemble duration, glyph set,
  pointer radius, half-life, hop interval, hop cap. The script emits `performance.mark`
  entries `hero:live` and `hero:rest`.
- **DL-22.** Implementation notes: do the cell loop in the frame callback from the last
  pointer position; cache the wordmark's rectangle; measure the cell size, do not assume
  10 x 22 px; give `.art` `contain: layout paint`.
- **DL-23.** `npm test` asserts on the core: the frame at and after the end time equals the
  resting text exactly; zero energy gives the resting text; every frame has the line count and
  line lengths of the resting text; hop frames equal the art files in the spec's columns; the
  hop cap; the late-script branch.
- **DL-24.** A browser check counts `textContent` writes and asserts the loop stops when the
  hero is off screen and when the tab is hidden.
- **DL-25.** Exactly one rendered element carries `view-transition-name: site-nav`, whatever
  the nav form. A Chromium check asserts that navigating between two pages produces a view
  transition that finishes.

### Owner checkpoint
- **DL-26.** When the home page with the hero and one styled stub page are in and DL-27
  passes, say so under Requests for Master: "hero ready for the owner". Master deploys it and
  asks the owner about assemble speed, typing speed, the pointer effect and the hop. Keep
  building components and the remaining pages meanwhile; hero tuning lands when the owner
  answers.
- **DL-27.** Run `npm run lighthouse` as soon as the hero is in and log the numbers. A median
  below 95 is re-run once with `--runs 5`; if it is still below 95, or there is any layout
  shift, fix that before building further pages.

### Tooling: guards
- **DL-8. One gate command.** `npm run gate` runs check, tests, build, size and guard. The
  deploy workflow calls it. Tell Master when it exists so `CLAUDE.md` can call it too.
- **DL-9. Source guard, in `npm test`.** The site's source copies equal `prototypes/`: both
  woff2 files and `favicon.svg` by sha256; `wordmark-wide.txt`, `wordmark-narrow.txt`,
  `wordmark-wide-hop.txt`, `wordmark-narrow-hop.txt`, `404.txt` and `runs.css` by exact text
  (one trailing newline ignored). On failure it names the file and the expected and actual
  value, and ends with the one safe repair: copy from `prototypes/` into the site. It says
  never to edit `prototypes/` to pass. Add `.gitattributes`: `*.txt eol=lf`, `*.woff2 binary`.
- **DL-10. Build guard, `npm run guard`, after the build.** It parses HTML with `parse5` (a
  dev dependency) and compares parsed values, never raw markup. It fails when:
  - `dist/` does not hold exactly two woff2 files with the two sha256 values of
    `prototypes/fonts/`, or the OFL text with its sha256 (log the path you chose);
  - `dist/index.html` does not have exactly two `pre.art`, or `dist/404.html` exactly one, or
    any one's `textContent` differs from its art file, or `dist/404.html` is missing;
  - a `figure.media` has `--ar` different from its `img` width over height, or an `img` in an
    article sits outside a `figure.media`;
  - the preload `href` differs from the `@font-face` URL in the built CSS, or either does not
    resolve to a file in `dist/`;
  - any `src`, `link href`, `url()` or `@import` in `dist/**/*.html` or CSS points off-origin
    (`<a href>` is exempt).
  It prints one line per failed check with the `dist/` path, the expected and actual value and
  a likely cause. Exit 2 when `dist/` is missing, exit 1 on a mismatch. It does not look for
  hop frames in the bundle or run strings in the built CSS: the source guard, the grid audit
  and the motion review cover those.

### Tooling: measurement scripts
- **DL-11. All scripts** take `--dist <dir>`, reject unknown flags with exit 2, exit with their
  own code when they could not measure (distinct from a failed check), and keep the first
  browser launch error as the stated cause.
- **DL-12. `npm run shots`** flags: `--browser`, `--motion`, `--route`, `--width`, `--dist`,
  `--out`. Widths: 320, 360, 390, 412, 768 and 1440 px; a box off the grid at any of them
  fails. The PASS line prints the engine. Exemptions are exactly those of spec 1.7, including
  `.skip-link:not(:focus)`. It turns the overlay on through `body.show-grid` on every route,
  and once the site draws its own overlay it fails if it has to draw one itself.
- **DL-13. Font-blocked mode.** A `shots` mode aborts the woff2 requests; the same grid audit
  must pass on the fallback font.
- **DL-14. Motion mode.** The intro budget (from the spec) is asserted from data: the computed
  timing of the CSS animations (`document.getAnimations()`) and the `hero:live` and
  `hero:rest` marks, against first contentful paint. It runs throttled and unthrottled and
  prints whether the intro played or was skipped by the late-script rule. On failure it prints
  the element, the measured and budgeted value. A filmstrip at 0, 250, 500, 1000 and 1500 ms
  at 360 and 1440 px is saved as evidence for people, not as the pass signal.
- **DL-15. At-rest check with motion on.** Viewport-sized captures with real scrolling, at two
  viewport heights: once every animation reports finished, the grid audit passes and nothing
  inside the viewport is below full opacity.
- **DL-16. `npm run size`** also fails when the home page's script total minus the prefetch
  script is over 3,000 B gzipped (2,500 B until UL-23; spec 6.3).
- **DL-17. `npm run check:live -- <url>`.** The build stamps its commit SHA into the site. The
  check waits up to two minutes for that SHA, then asserts: every route 200; a two-segment
  unknown path returns 404 with the site's page, its stylesheet and font load, and its home
  link resolves under the base path. On failure it says the deploy completed and names the
  recovery: re-run the last green deploy run first, then revert and push.

### Tooling: CI
- **DL-18. Deploy workflow.** It calls `npm run gate`. A job installs Playwright Chromium and
  runs the grid audit, without screenshots, at 320, 360, 768 and 1440 px, and blocks the
  deploy on any box off the grid (owner decision Q14). `pages: write` and `id-token: write`
  go to the deploy job only; the build job gets `contents: read`. `prototypes/**` leaves
  `paths-ignore` until the source guard is retired.
- **DL-19. Cross-platform workflow** (owner decision Q10). Manually triggered, never blocks a
  deploy, `contents: read` only. On `macos-latest` (WebKit) and `windows-latest` (Chromium at
  device pixel ratios 1, 1.25 and 1.5) it runs the grid audit, the seam analysis and a
  font-blocked run that measures the Menlo and Consolas fallbacks, and uploads the
  screenshots. Check that UI Lead's tools run on Windows. It must run before `prototypes/`
  is archived.

### Working with the other sessions
- **DL-28.** You build into `dist/`. UI Lead and Master build into their own directory, so
  nobody measures a half-written build. Every number in your log cites the commit it was
  measured at.
- **DL-29.** UI Lead reviews the running site and logs numbered discrepancies in
  `docs/logs/ui-lead.md`. Fix each one and answer it by number in your log. A wordmark seam is
  a spec problem, not yours: UI Lead takes it to Master.

### Phase 2 is done when
`npm run gate` passes; `npm run shots` passes in Chromium and Firefox at all six widths, in
font-blocked mode and in motion mode; `npm run lighthouse` meets T7; the site reads completely
with JavaScript off and with reduced motion on; your log shows the hero script's gzipped size
and DL-24's result; and every discrepancy UI Lead marked as blocking is closed.

## Later, when Master says so
- **At Phase 3 sign-off:** remove the source guard, and in the same change repoint the build
  guard to compare `dist/` with `src/` and drop its exact counts. From then `src/` is the
  authority and `prototypes/` is archived evidence. The places to repoint, from your own note:
  `FONTS_FROM` and `ART_FROM` in `scripts/guard.mjs`, the counts in
  `scripts/lib/build-guard.mjs`, and the fixtures of `scripts/guard.test.mjs` and
  `scripts/check-live.test.mjs`.
- **Content pass, not Phase 2:** a guard that fails on any character outside the font's
  401-character subset, naming the file and the character.

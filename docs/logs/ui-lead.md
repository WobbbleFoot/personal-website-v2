# UI Lead log

Append one entry at the end of every work block, newest last. Write it for a fresh session with
no memory of this one: it must be able to resume from the last entry alone.

Entry template:

```
## YYYY-MM-DD HH:MM · Phase N · one-line summary
**Done:** what changed, with file paths and commit hashes.
**State:** what is finished, what is half-done, and how to see it (file to open, command to run).
**Decisions:** each choice made and the reason, with the evidence (screenshot path, measurement).
**Next:** the first concrete step for the next session.
**Requests for Master:** changes needed in files you do not own, and questions for the owner.
Write "none" when there are none.
```

---

## 2026-12-16 22:25 · Phase 1 · spec and prototype written; checkpoint ready for Master
**Done:**
- `docs/design/spec.md`: all seven sections, plus the four answers Dev Lead asked for (code
  colours 4.8, theme toggle 4.10, favicon 4.11, 404 wireframe 7.5).
- `prototypes/index.html`, `prototypes/font-test.html`, `prototypes/proto.css`,
  `prototypes/runs.css`: static, open from disk, no script. Fonts in `prototypes/fonts/` with
  their licence texts; wordmark, 404 art and favicon in `prototypes/art/`.
- `prototypes/tools/`: `build-fonts.py` (subset), `gen-runs.py`, `gen-wordmark.py`,
  `contrast.py`, `font-test.mjs`, `font-test-webkit.py`, `analyze-joins.py`, `shots.mjs`.
- 32 evidence files in `docs/design/screenshots/`.
- Commit: see `git log -- docs/design prototypes` (one commit, made right after this entry).

**State:** Phase 1 deliverables are complete. To see the design, open `prototypes/index.html`;
the "Prototype controls" box switches accent, font and grid overlay, and the nav toggle flips the
theme. Not prototyped, by choice (the brief makes motion sketches optional): the hero script
(assemble, cursor reaction, idle hop). The resting frame, typewriter, cursor, scramble, scroll
reveal and page-transition CSS are in the prototype.

To re-run the evidence (Playwright and a fonttools venv are not in the repo; mine were in a
scratch directory): `node prototypes/tools/shots.mjs prototypes docs/design/screenshots`,
`node prototypes/tools/font-test.mjs prototypes docs/design/screenshots`,
`python3 prototypes/tools/font-test-webkit.py prototypes docs/design/screenshots`, then
`python3 prototypes/tools/analyze-joins.py docs/design/screenshots`. The `.mjs` tools must be
run from a directory where `playwright` resolves.

**CHECKPOINT FOR MASTER: font.** All three are SIL OFL 1.1 and have all 128 box-drawing and all
32 block characters. Join test in Chromium 160, Firefox 162 and WebKitGTK 2.54.5: no line is cut
in any of them (`docs/design/screenshots/font-test.results.txt`, spec 2.3).
1. **Recommended: Inconsolata**, 17.5px, cell 8 x 24px. Cleanest joins of the 14 fonts rendered (29 inspected),
   43 columns on a 360px phone, one 21 KB file, and not the face every developer site uses.
   Cost: no true italic (the browser slants it).
   Screenshots: `docs/design/screenshots/font.inconsolata.1440.dark.png`,
   `docs/design/screenshots/font.inconsolata.360.light.png`.
2. **Runner-up: JetBrains Mono**, 16.667px, cell 10 x 22px. Familiar and safe, real italic.
   Cost: 34 columns on a phone, faint seams in solid block art in 4 of 7 test runs, 35 KB in
   two files. Screenshots: `docs/design/screenshots/font.jetbrains-mono.1440.dark.png`,
   `docs/design/screenshots/font.jetbrains-mono.360.light.png`.
3. **Runner-up: Intel One Mono**, 16.287px, cell 10 x 22px. Friendliest and most legible, clean
   joins, real italic. Cost: 34 columns on a phone, the licence makes us rename the subset
   ("One Mono WF"), no arrow characters, 41 KB in two files.
   Screenshots: `docs/design/screenshots/font.one-mono.1440.dark.png`,
   `docs/design/screenshots/font.one-mono.360.light.png`.

**CHECKPOINT FOR MASTER: accent.** Values are light theme / dark theme. All pass WCAG 2.2 AA
for text on both backgrounds (spec 3.3).
1. **Amber** `#8f5200` / `#f2a93b` (5.60:1 / 9.67:1). Warm phosphor on near-black; the calmest
   and the most at home with terminal type. The spec is written with this one.
   Screenshots: `docs/design/screenshots/accent.amber.dark.png`, `accent.amber.light.png`.
2. **Cobalt** `#1d4fd0` / `#7ea6ff` (6.13:1 / 8.08:1). Reads as "link" at once; the clearest
   and the least distinctive.
   Screenshots: `docs/design/screenshots/accent.cobalt.dark.png`, `accent.cobalt.light.png`.
3. **Coral** `#b8321f` / `#ff7f6e` (5.38:1 / 7.83:1). The liveliest, closest to the playful
   name; a little loud in light theme.
   Screenshots: `docs/design/screenshots/accent.coral.dark.png`, `accent.coral.light.png`.
My recommendation if the owner wants one: amber.

**Decisions:**
- **Cell 8 x 24px.** Whole device pixels at 100, 125, 150, 175 and 200 % scaling; a 10px cell is
  not at 125 and 175 %. Evidence: `tools/shots.mjs` audit, 149 boxes and 0 off grid at 360, 768
  and 1440px, both themes, Chromium and Firefox.
- **Inconsolata at a custom width.** The font is rescaled to 1120 units per em and its width
  axis pinned at 89.2857, so one character is exactly 8px at 17.5px. Measured 8.000px in all
  three engines.
- **Borders are glyphs, not CSS borders** (the brief left this open). Long runs of box-drawing
  characters as generated content, clipped by `overflow`. Both prior-art projects use CSS
  borders; ours match the type. Spec 1.5. A seam where a clipped run met a corner was fixed
  with a 2px overlap; zoomed check in `accent.amber.light.png`.
- **Font size on `body`, not the root.** On the root it changed `1rem` and made rows 26.25px.
- **Tables have horizontal rules only**, so there are no junctions in content of unknown size.
- **Code blocks wrap** instead of scrolling; nothing scrolls sideways by default.
- **Typewriter (T3):** a page-coloured cover steps off the text with `transform`; the text is
  laid out from the first paint. Checked over time: 8px per 40ms step.
- **Wordmark:** half-block pixel art, 73 x 6 wide and 32 x 9 narrow, from pixel maps in
  `tools/gen-wordmark.py`. The three b's hop at idle.
- **`/design-consultation`** ran as input only (P2). I did not ask its interactive questions,
  took product context from the owner's brief, and wrote nothing to `DESIGN.md`. I skipped its
  outside-voice and AI-mockup steps: they send the brief to outside services and the second
  costs money, and nobody asked for that. Its direction summary is spec section 0.

**Not verified:**
- Safari on macOS and iOS. WebKitGTK was the WebKit tested; Apple's text rasteriser was not.
- The Menlo and Consolas fallback numbers (fonts not on this machine). DejaVu Sans Mono and
  Liberation Mono were measured: same cell, page height and baseline as the web font.
- Device pixel ratios 1.25 and 1.75, and 3. Tested: 1, 1.5, 2.
- Playwright's own WebKit would not start on Arch (it wants Ubuntu's libicu74 and libxml2), so
  `font-test-webkit.py` drives the installed WebKitGTK instead, at 1x only.

**Next:** wait for the owner's font and accent picks from Master. Then put them into the spec
as final values: if a runner-up font wins, apply spec 2.6 and remove the other fonts from
`prototypes/`; if another accent wins, change `--accent` in spec 1.4, 3.2 and 3.5. Then Phase 2
review when Status opens it, starting with Safari and the two unmeasured fallbacks.

**Requests for Master:**
1. **Owner:** pick the font and the accent (above).
2. **Dev Lead, things the spec asks for that the scaffold does not do yet:** set the font on
   `body`, not the root (spec 1.1); Markdown images need a `figure.media` wrapper with `--ar`
   and Markdown tables a scroll wrapper, both at build time (1.6, 4.7); the theme toggle should
   drop its stored value when the choice equals the system setting, and show `[x] dark` (4.10);
   the head script should add class `js` to `<html>` (6.2); copy the woff2 unchanged and ship
   the OFL text beside it (2.2).
3. **Dev Lead:** the screenshot script should include the grid audit from `tools/shots.mjs`
   (spec 1.7).
4. **`CLAUDE.md` grid rules:** consider adding "the font is set on `body`; the root stays at
   16px". It cost me a wrong row height before I found it.

## 2026-12-16 23:30 · Phase 1 · THE SPEC IS FINAL: JetBrains Mono, coral, dark only
**Done:** the "Open now: make the spec final" task, items 1 to 6.
- `docs/design/spec.md` rewritten for one font, one accent, one theme. No runner-up, light value
  or toggle is left in it.
- `prototypes/`: rebuilt for the same. Removed the Inconsolata and Intel One Mono files and
  licences, the accent and font switches and the theme flip. Added the skip link, the post
  list and the seam guard.
- `prototypes/tools/`: `build-fonts.py` (JetBrains Mono only), `font-test.mjs`,
  `font-test-webkit.py`, `analyze-joins.py` (now also measures block art), `shots.mjs` (dark
  only, plus the skip link), `contrast.py`; new `seam-sheet.py` and `axe-targets.mjs`.
- `docs/design/screenshots/`: every old file removed, 52 new ones.
- Commit: made right after this entry; see `git log -- docs/design prototypes`.

**State:** final. Master can run `/autoplan` and open Phase 2. To see it, open
`prototypes/index.html`; `prototypes/font-test.html` is the join and seam test.

**Item 1, the cell.** 10 x 22 px, measured exactly in Chromium, Firefox and WebKit.
- The font file's em is redefined from 1000 to 960 units, so the font size is a plain 16px
  (`--fs: 1rem`, `--lh: 1.375rem`) and not 16.667px. With the upstream em WebKit measured a
  9.994px cell. **The two woff2 files in `prototypes/fonts/` must ship unchanged** (spec 2.2).
- Columns: 30 at 320px, 34 at 360px, 74 at 768px, 80 at 1440px. Breakpoints 22.5rem, 32.5rem,
  46.875rem (spec 1.2).
- Wordmark: wide form (73 columns) from 750px; narrow form (32 columns) below; under 360px the
  narrow form borrows the two gutter columns and spans a 320px screen exactly (spec 6.1).
- Favicon: unchanged, and now closer to the page, since a wordmark pixel is 10 x 11 px.

**Item 2, dark only.** One palette, `color-scheme: dark`, no toggle, no stored preference. The
nav bar is the home link on the left and the four links on the right: 3 rows from 50 columns,
5 rows from 34, 7 rows under 34 (spec 4.3).

**Item 3, seams: solved, with proof.** Technique: eight 1px `text-shadow` copies on `.art`
(spec 6.1). Lightest pixel inside the art, 0 = solid, 255 = a gap, worst of block, both
wordmarks and the 404 digits:
- untreated: 255 (Chromium 1.5x), 183 (Firefox 1.5x), 183 and 102 (WebKit zoom 1.5 and 2);
  0 at 1x and 2x in Chromium and Firefox.
- treated: **0 in all nine runs** (Chromium, Firefox, WebKit at 1, 1.5, 2).
- Proof: `docs/design/screenshots/seam-proof.png`, numbers in
  `docs/design/screenshots/font-test.results.txt`.
- I first chose four shadows; the picture showed a one-pixel notch on the outline where rows
  meet at 1.5x, which the interior measurement does not cover. Eight shadows removed it.

**Item 4.** Grid audit: 144 boxes, 0 off grid at 320, 360, 768, 1440px (Chromium) and 360,
1440px (Firefox). Contrast on `#0e0e0d`: text 15.61:1, dim 7.20:1, faint 3.68:1, coral
`#ff7f6e` 7.83:1. Box-drawing joins: no line cut in any of nine runs.

**Item 5, touch targets** (spec 4.11). No target is made taller than its 22px row. They pass on
spacing: targets never sit in rows that touch, and a target is at least 3 cells wide. That is
why the wrapped nav has a blank row between its two link rows and posts are a row apart.
axe-core 4.14.1 on the prototype at four widths: 26 targets, 0 `target-size` failures, 0 other
violations (`docs/design/screenshots/axe.results.txt`). Control: without the blank row it
fails on `about` and `contact`, spacing 22 against 24.

**Item 6, skip link** (spec 4.12). Not moved with `transform`. Absolutely placed in row 0 (the
blank `body` padding row), clipped to 1px until focused. The audit exempts it only while it is
not focused, like `.vh`; focused it is audited and is on the grid (measured).

**Dev Lead's table question** (spec 4.7): inline `text-align` is fine; keep Astro 7's processor.
Centre is turned back to left by one CSS rule, because centred text lands half a cell off.

**Not verified:**
- **WebKit at 1.5x and 2x is emulated.** The WebKit on this machine (WebKitGTK 2.54.5) only
  runs at a device pixel ratio of 1. Its 1.5 and 2 runs use CSS zoom, which gives the same
  glyph sizes and pixel geometry but is not a real ratio. Chromium and Firefox runs are real.
  Playwright's WebKit, which can do real ratios, does not start here: it needs Ubuntu's
  libicu74 and libxml2, and running it with downloaded copies was refused by this session's
  permission check, so I did not.
- Safari on macOS and iOS, on any ratio.
- Menlo and Consolas fallback numbers (not installed). DejaVu and Liberation measured: same
  cell, page height and baseline.
- The eight-shadow guard at 1.25x and 1.75x. The four-shadow version left faint traces there
  (at most 25 of 255, one pixel at 67).
- Lighthouse itself on the prototype; I ran axe-core, its engine for this audit.
- The hero script and the `scripting` media query (spec 6.2) are specified, not prototyped.

**Next:** Phase 2 review when Status opens it. Start with the items under "Not verified" that
the running site can settle: Safari, Menlo and Consolas, and Lighthouse's own `target-size`.

**Requests for Master:**
1. **Dev Lead, changes since my last entry.** Withdrawn: the `js` class on `<html>` and the
   theme toggle behaviour. New: ship the two woff2 files byte for byte, never an npm or
   provider copy (2.2); font size on `body` only; three nav forms with the 7-row one under 34
   columns (4.3); `ul.posts` with a blank row between posts (7.1); the skip link CSS (4.12);
   the audit exemptions listed in 1.7; the table centre rule (4.7). Still needed: the Markdown
   image wrapper with `--ar` and the table scroll wrapper.
2. **`CLAUDE.md` grid rules:** the cell is 10 x 22 px; the font size is set on `body` and the
   root stays at 16px.
3. **Owner or Master, optional:** a look at the wordmark on a real iPhone or Mac in Safari, and
   on a Windows laptop at 125 %, would close the two gaps I cannot test here.

## 2026-12-17 15:10 · Phase 2 · spec amended for Phase 2
**Done:** UL-1 to UL-15 and UL-22 (a to j). Commit: made right after this entry; see
`git log -- docs/design prototypes`.
- `docs/design/spec.md`: amended in place, 2,380 lines. A table at the top maps every UL item
  to its section. There is no generator any more: the spec is edited directly.
- `prototypes/proto.css`, `prototypes/index.html`: carry every amendment. New page
  `prototypes/intro-test.html`; new art `prototypes/art/sample-portrait.svg`. Fonts, wordmark
  art, `404.txt`, `favicon.svg` and `runs.css` are untouched (the guarded files).
- `prototypes/tools/`: `font-test.mjs` (all ratios, `--forced-colors`), `analyze-joins.py`
  (limits, exit codes), `seam-sheet.py` (100 % crops), `shots.mjs` and `axe-targets.mjs` (exit 1
  on failure), new `intro-test.mjs`, `rest-test.mjs`, `requirements.txt`.
- `docs/design/screenshots/`: 70 files, all regenerated today except the WebKit ones.
- `npm test` after the last prototype change: 176 of 176 pass (UL-16).

**State:** the first part of the brief is done. The hero gate can open. To see it: open
`prototypes/index.html`; run any tool in `prototypes/tools/` from the repo root.

**Each UL item and its spec section**
- **UL-1** fonts by hand, no Fonts API: 2.4.
- **UL-2** who checks: the owner checks Safari (2.3, 6.1); the cross-platform workflow measures
  Menlo and Consolas (2.4) and runs the join and seam test on macOS and Windows (2.3).
- **UL-3** budget: 5.7; typewriter 5.2 and 5.3; assemble 6.4.
- **UL-4** inline hero script, failsafe, late rule: 6.2, 6.3.
- **UL-5** once per session, replay switch: 5.6.
- **UL-6** hop cap: 6.7.
- **UL-7** scroll reveals: 5.5.
- **UL-8** overlay checkbox: 1.7, 4.5.
- **UL-9** empty and worst case: 7.1, 7.2, 7.3; long box title 4.2; long code title 4.8.
- **UL-10** the ten lines: failed image 1.6; table arrow 4.7; forced colours 3.4; `<title>`
  section 7; external links 4.4; ripple on tap only 6.6; project box link 4.2; one accent on
  the home page 3.3; nav in a page transition 5.1; nav hit area 4.11.
- **UL-11** "Nothing here yet.": 7.3.
- **UL-12** seam limits: 6.1.
- **UL-13 to UL-15** spike: below. Results in 6.1 and 2.3.
- **UL-22** a 6.1 and 7.1; b and c 1.3 and section 7; d and e 1.6; f 4.3; g 1.4; h 4.5; i 4.7;
  j 7.1.

**The seam spike (UL-13 to UL-15): passes. The canvas fallback is not needed.**
Lightest pixel inside the art, 0 = solid, 255 = a full gap, worst of the block, both wordmarks
and the 404 digits. Chromium 160, Firefox 162.

| Run | Untreated | With the seam guard | Limit |
|---|---|---|---|
| Chromium 1x, 2x, 3x | 0 | 0 | 0 |
| Chromium 1.25x | 255 | 0 | 25 |
| Chromium 1.5x | 131 | 0 | 25 |
| Chromium 1.75x | 192 | 0 | 25 |
| Chromium 2.625x | 207 | 0 | 25 |
| Chromium 2.75x | 191 | 0 | 25 |
| Chromium 3.5x | 130 | 0 | 25 |
| Firefox 1x, 2x | 0 | 0 | 0 |
| Firefox 1.25x | 231 | 0 | 25 |
| Firefox 1.5x | 91 | 0 | 25 |
| Firefox 1.75x | 134 | 0 | 25 |

- 22 runs in all are inside the limits, every treated value 0: the 14 above, 5 in Chromium
  with forced colours on, and the 3 WebKitGTK runs of 2026-12-16 measured again.
- I looked at 100 % crops at 1.25x, 1.75x, 2.625x and 3.5x: hairlines in the untreated
  wordmark, none in the treated one. Picture: `docs/design/screenshots/seam-proof.png`.
  Numbers: `font-test.results.txt`.
- **The first run failed at Chromium 2.625x (155 on treated art). That was my tool, not a
  seam.** `analyze-joins.py` shrank the shape it measures on the right and bottom only, so
  where the art's box starts on half a device pixel it counted the art's own soft outer edge.
  It now shrinks all four sides and reads 0 there. The same flaw had inflated the
  **untreated** numbers in the first edition of the spec (255 and 183 at 1.5x are now 131 and
  91); the treated numbers were 0 then and are 0 now. Spec 6.1 says so.
- Box-drawing joins at the new ratios: no line cut. Worst is 50 of 255 in Chromium at 1.25x,
  one device pixel at one join; the tool's limit is 64 (2.3).
- UL-14: `analyze-joins.py` exits 0 inside the limits, 1 naming engine, ratio, art and value, 2
  with the usage line and install command when the argument, Pillow or the input is missing.
  All three checked by running them.

**Decisions**
- **UL-3, default budget taken: tagline readable within 1000ms of first paint.** Typewriter:
  one character every 1/30 s with no delay, 967ms for 29 characters (was 1560ms). 1/30 s is
  two frames at 60 Hz, so the pace is even. Assemble: 700ms, frame 0 at the first paint, no
  wait for the font (was 1100ms after up to 300ms). Three measurable times in 5.7: wordmark
  visible 100ms, wordmark at rest 800ms, tagline 1000ms. Measured: tagline 946 to 961ms after
  first paint in Chromium and Firefox, also with a slow stylesheet and a 4x slower CPU.
- **UL-4, failsafe default taken (600ms); the late default replaced.** The brief's "more than
  800ms after navigation start" is not adopted. An inline script runs just before first paint,
  so that number measures the network: on a phone connection first paint is itself later than
  800ms and the intro would never play there. Instead late means "the failsafe has fired",
  read from the failsafe animation's own clock (`getAnimations()`), so there is one clock and
  one number. Measured: script 300ms late still plays; 900ms late rests; script absent, the
  wordmark shows at 600 to 605ms.
- **UL-4, the hero script must be a classic inline script**, not a module: a module is
  deferred even when inline. Its first statements are literal code in 6.3. `data-live` now
  holds the path taken (`intro`, `late`, `session`, `reduced`), which is how a test can tell
  whether the intro played.
- **UL-5 as given.** Class `no-intro` on the root, key `wf-intro`, replay `?intro=1`, head
  script left out in `astro dev`. Measured in both engines.
- **UL-6, default taken:** three hops per page view.
- **UL-7: reveals are started by a 350-byte script and run as a CSS animation.** A rule tied
  to scroll position cannot meet UL-7: a section at the fold would rest half revealed. The
  CSS-only way to start a timed animation on scroll, `animation-trigger`, is Chrome 146 only.
  Sections in the viewport at load are never touched; only sections wholly below it are hidden.
  Measured at six viewport sizes in both engines: nothing in the viewport rests hidden.
- **UL-8, default taken**, written as one rule with `:is()`: a plain selector list would be
  dropped whole where `:has()` is unknown, class included. Where `:has()` is missing the
  checkbox is hidden.
- **UL-10, the accent:** the cursor block is the only accent on the home page at rest. For
  that, links that stand alone (post titles, `All posts →`, a box's link row) are now text
  colour with an underline; coral stays with links inside sentences. New in 4.4.
- **UL-10, table arrow:** a dim `→` in the head row while there is more to the right, from a
  scroll timeline, with no arrow where those are unsupported.
- **UL-10, forced colours:** they remove `text-shadow` (checked in both engines), so `.art`
  opts out and takes `CanvasText`. Measured 0 at five ratios with forced colours on.
- **UL-10, nav hit area:** 44px tall for coarse pointers, invisible. Measured in Chromium.
- **UL-22 e, images: changed, not only answered.** An image is now never wider than its own
  pixels and never taller than 30 rows. The figure needs a second property, `--w`.
- **UL-22 j:** About is "Hello. This is where my projects and notes will live. More soon."
  I also changed the Contact line, which had the same problem: "Ways to reach me are coming
  soon."
- Dev Lead's readings confirmed as built: b (one row above the footer), c (no row inside it),
  d (link inside the figure), f (no second nav), h, i. For a, two rows is right and the
  wireframe was wrong. For g, the reference now uses the tokens.
- The reference stylesheet lacked the reduced-motion page transition rule that spec 5.1 gave;
  Dev Lead found it (`babafd2`). It is in the reference now.

**Not verified**
- **Nothing new was run in WebKit or Safari**: the intro clock, the session rule, scroll
  reveals, the table arrow, the image rule, the nav page transition. The WebKit seam numbers
  are the 2026-12-16 screenshots measured again, at 1, 1.5 and 2 only.
- The assemble itself and the 800ms "wordmark at rest" budget: Dev Lead builds it.
- Phone ratios (2.625 to 3.5) in Firefox; the brief asked for Chromium only.
- The nav hit area and scroll reveals on a real phone. The reveal relies on the browser's
  viewport for `IntersectionObserver` while a phone's address bar hides and shows.
- My tools on Windows. I removed what I could see would break there (file URLs, text
  encoding) and did not run them there.
- Menlo, Consolas, Safari: as before, now with named checkers (UL-2).

**Next:** wait for Dev Lead's hero build. Then UL-17: read Dev Lead's last log entry for the
commit, run `npx astro build --outDir <a directory of my own>`, and start the review at 320px
with the grid overlay. Setup for a fresh session: `python -m venv <dir>` and
`pip install -r prototypes/tools/requirements.txt`; the Node tools run from the repo root.

**Requests for Master:**
1. **Open the hero gate for Dev Lead.** What changed for the build, beyond the hero: diff
   `prototypes/proto.css` (overlay rule, `.check`, `.solo` and post links, box title ellipsis,
   table arrow, image rule, forced colours, first-frame rule, nav in page transitions,
   typewriter timing, `.no-intro`, reveal classes in place of `view()`, nav hit area, disabled
   one-row button). Markup and build: `--w` on every figure; code titles cut at 24 characters;
   home page copy; post list capped at 3 with `All posts →`; projects capped at 4; an empty
   section left out; the `<title>` pattern; the three inline scripts, literal in 5.5, 5.6, 6.3.
2. **Dev Lead brief, numbers that now come from the spec:** DL-14's budget is the table in
   5.7; DL-16's 2.5 KB now covers three scripts (the other two are 176 and 350 bytes, so
   about 1.9 KB is left for the hero; if that is too little, this is the number to change);
   DL-10 could check `--w` beside `--ar`.
3. **T5, for your information:** scroll reveals need a small script now. If you or the owner
   want CSS only, the alternative is no scroll reveals outside Chrome 146.
4. **WebKit:** could the cross-platform workflow (DL-19) also run Dev Lead's motion and
   at-rest checks in WebKit on macOS? And two more points for the owner's Safari check: the
   intro plays once and not again on coming back to the home page; sections below the fold
   rise in on scrolling.
5. **`README.md` or `CLAUDE.md`:** nothing needed from this entry.

## 2026-12-17 16:35 · Phase 2 · wide-screen directions ready for Master
**Done:** UL-26. Three directions for screens wider than the 80-column sheet, each as a
prototype of the home page and of a blog post. Nothing in `docs/design/spec.md`, `proto.css`,
`index.html` or the guarded files changed. Commit: made right after this entry; see
`git log -- prototypes/wide`.
- `prototypes/wide/`: `a-home.html`, `a-post.html`, `b-home.html`, `b-post.html`, `c-home.html`,
  `c-post.html`, and `index.html`, which links them. The six pages share one markup (the site's)
  and differ in `data-dir` on the root, which picks a block of `prototypes/wide/wide.css`.
  Sources in `prototypes/wide/src/`; new art `prototypes/wide/art/wordmark-xl.txt` and its hop
  frame (146 x 11, direction C only).
- `prototypes/tools/`: `gen-wide.mjs` (builds the pages), `gen-wordmark-xl.py` (the double-size
  wordmark, from the pixel map of `gen-wordmark.py`, which is untouched), `wide-shots.mjs`
  (screenshots and grid audit).
- `docs/design/screenshots/wide/`: 30 files.
- `npm test` after the last change: 198 of 198 pass (UL-16).

**State:** ready for the owner's choice. To see a direction, open `prototypes/wide/index.html`
in a window at least 1920px wide; add `?grid` to a page's address for the overlay. To rebuild
and re-measure: `node prototypes/tools/gen-wide.mjs`, then
`node prototypes/tools/wide-shots.mjs docs/design/screenshots/wide`.

**The three directions.** Screenshots are the viewport as a reader first sees it, in
`docs/design/screenshots/wide/`. `<n>` is 1920 (1920 x 1080) or 2560 (2560 x 1440). Each also
has a `.grid.png` with the overlay, and each post a `.full.png` of the whole page.

| | A. Magnify | B. Rail | C. Wide (recommended) |
|---|---|---|---|
| Idea | the same sheet, with a larger cell | the phone header stands beside the column | a sheet as wide as a double-size wordmark |
| Home | `wide.a.home.<n>.png` | `wide.b.home.<n>.png` | `wide.c.home.<n>.png` |
| Post | `wide.a.post.<n>.png` | `wide.b.post.<n>.png` | `wide.c.post.<n>.png` |
| Starts at | 1600px | 1200px | 1480px |
| At 1920px | 80 columns, cell 15 x 33: 1200px, 62% | 118 columns, cell 10 x 22: 1180px, 61% | 146 columns, cell 10 x 22: 1460px, 76% |
| At 2560px | 80 columns, cell 20 x 44: 1600px, 62% | 118 columns, cell 15 x 33: 1770px, 69% | 146 columns, cell 15 x 33: 2190px, 86% |
| Text size at 1920 / 2560 | 24px / 32px | 16px / 24px | 16px / 24px |
| Home page at 1920 x 1080 | 48 rows of 33px: 1.5 screens | 33 rows: one screen | 39 rows: one screen |
| Changes at 1440px | no | yes | no |

- **A. Magnify.** One line: nothing moves and nothing is added; the sheet comes closer.
  The 80-column sheet stays and the cell grows to 15 x 33px from 1600px and 20 x 44px from
  2400px. It is two media queries on `--fs` and `--lh`. What it costs: text is 1.5 and 2 times
  the size a reader expects on a desk screen; a 1080px screen shows 32 rows, so the home page
  no longer fits one screen; 360px each side is still empty at 1920px.
- **B. Rail.** One line: the column never changes; the 34-column header and the narrow
  wordmark, which the site already has for phones, stand beside it and stay while it scrolls.
  From 1200px: a rail of 34, a gap of 4, the column of 80. On a post the rail holds the nav
  and the post's contents. No new art and no new component form. What it costs: the largest
  screens get the smallest wordmark, where D6 asks for a large one; it fills least; on a long
  page the rail is empty below its last line; 1440px changes, so the 1440px evidence of
  "Done when" would be this layout.
- **C. Wide.** One line: the name is the one loud thing on the page, and the sheet is exactly
  as wide as the name: 146 = 73 x 2 = 72 + 2 + 72, a double-size wordmark over two columns of
  the prose measure. From 1480px. Home: nav and wordmark span the sheet; About and Projects
  sit side by side, then Writing and Contact, in reading order. Post: prose keeps the left
  column; the contents, code, tables and images stand in the right one, each starting on the
  row where it comes in the text. What it costs: a third wordmark in the page and the script;
  a post with no code or images leaves its right half empty below the contents.

**Recommendation: C.** It answers the owner's sentence most directly: the width carries the
name and the four sections the page already has, nothing is added, and 1440px and below stay
as they are. Its width is not a taste call; it falls out of the wordmark and the measure. Text
stays at reading size up to 2240px. A is the cheapest and B the quietest, and both leave about
38% of a 1920px screen empty.

**What each direction changes**

| | A. Magnify | B. Rail | C. Wide |
|---|---|---|---|
| Nav bar (4.3) | unchanged, drawn larger | from 1200px the 34-column form (5 rows) in the rail, sticky; no new form | the 50-and-up form at 146 columns; no new form |
| Wordmark art (6.1) | unchanged | the narrow form from 1200px; the wide form only from 750 to 1199px | new third form `wordmark-xl`, 146 x 11, full blocks only, with a hop frame; shown from 1480px |
| Hero script (6.3) | unchanged | the test that picks the `pre` gains an upper bound (wide from 46.875rem to under 75rem) | three `pre`s and a second query (92.5rem); a third hop constant; the pointer radius doubles in that form |
| Post page (7.4) | unchanged | new contents block, built from the post's headings, in the rail under the nav; hidden below 1200px | the same contents block at the top right; `pre.code`, table and `figure.media` float into the right column; `hr` keeps to 72 |
| Stub and 404 pages | unchanged | nav in the rail, page in the column | nav at 146; content in the left column |
| Styleguide (7.2) | unchanged | nav in the rail, no wordmark; the nav table says the 34-column form is also the rail | sections two by two as on the home page; the Hero section shows the third form |
| Grid audit, added widths | 1600, 1920, 2400, 2560 | 1200, 1920, 2240, 2560; 1440 now differs | 1480, 1920, 2240, 2560 |
| First second (5.7) | same markup and script; measure again at the larger cell | same script, no new bytes; measure again | 110 B more HTML gzipped for the art (measured in the prototype); the assemble writes 1,606 cells a frame in place of 438; the 2,500 B cap on inline scripts, of which 2,460 B are used, has to rise for the third hop frame; the 800ms and 1,000ms budgets stand and must be measured at 1920 and 2560px |

- **None of the three needs the root font size to change.** The larger cell is `--fs` and
  `--lh` on the root in a media query; the root stays at 16px and the breakpoints, in rem, do
  not move. `CLAUDE.md` would change in one sentence, whichever is picked: the cell is 10 x 22px
  up to a width, then 15 x 33px (and in A, 20 x 44px).
- In B and C the cell becomes 15 x 33px from 2240px, so the same arrangement fills a 2560px
  screen. That step is a part of each direction the owner could drop: B then fills 46% and C
  57% at 2560px.

**Measured** (Playwright's Chromium, device pixel ratio 1, reduced motion on, this working
tree on top of `0b24e23`)
- Grid audit, `wide-shots.mjs`: 48 runs (3 directions x 2 pages x 8 widths: 1920, 2560, one
  pixel below and at each breakpoint, 360 and 1440). No box off the grid, no sideways scroll.
  This audit also checks that every width is whole characters, which `shots.mjs` does not.
- Unchanged where it must be: at 360px all six pages are 34 columns, at 1199 and 1479px 80
  columns, the same row counts as the 80-column layout.
- Soft pixels in the wordmark (neither page nor text colour), counted in the screenshots: A at
  1920px 415 in 4 rows; B at 2560px 532 in 6 rows; C none at either size; A at 2560px and B at
  1920px none. At a cell of 15 x 33px a half block is 16.5px tall, so its edge is half a pixel
  of grey at 100% scaling. C's wordmark has no half blocks.

**Decisions**
- Three ideas, one lever each: a larger cell (A), a rail (B), a wider composed page with a
  larger wordmark (C). The larger cell comes back in B and C only above 2240px.
- A's cell steps are 1.5 and 2 times, never 1.25: the cell must stay whole pixels, and that
  needs a font size that is a multiple of 8px.
- B's rail reuses the phone forms unchanged instead of a new vertical nav: no new component,
  and the rail is something the site already draws.
- C's home sections fill a two-column grid in source order, so an empty section left out
  (7.1) closes up without a rule of its own.
- C's post uses floats, not a grid: an exhibit stays where it is in the text for a screen
  reader and for narrow screens, and no script places it.

**Not verified**
- Firefox and WebKit: none of the six pages was opened in either.
- The rail and the contents block while scrolling: `position: sticky` was measured at the top
  of the page only.
- Motion: the prototypes have no assemble. The double-size wordmark's assemble, hop and
  pointer reaction do not exist yet, and its first-second numbers above are an estimate
  except the 110 B.
- The seam test of 6.1 at the 15 x 33px cell and on `wordmark-xl`; fractional device pixel
  ratios on any of the six pages.
- C's post with real posts: one with no exhibits, and one with several in a row.

**Next:** UL-23 (the pointer effect and the seam guard), then UL-24, UL-25 and UL-27, in the
brief's order. When the owner has picked a direction: write it into spec 1.2, 4.3, 6.1, 6.3
and section 7, and move the picked block of `wide.css` into `proto.css`.

**Requests for Master:**
1. **Take the three to the owner**, with the six home and post screenshots at 1920px and the
   six at 2560px. My recommendation is C. The owner's screen is 1920px wide: the 1920px
   screenshots are the ones to judge by.
2. **A second question, only if the owner picks C:** on a post, should code, tables and images
   stand in the right column (as prototyped), or stay in the text with only the contents at
   the right? The first uses the width; the second is calmer.
3. **`CLAUDE.md`, after the pick:** the Grid rules sentence that gives the cell as 10 x 22px
   needs the larger cell added. B also changes what a 1440px screenshot shows.
4. **Dev Lead, for information:** C needs the inline-script cap of DL-16 raised; I will put a
   number in spec 6.3 when I settle UL-23, which touches the same cap.

## 2026-12-17 16:45 · Phase 2 · UL-23, UL-24, UL-25 and UL-27 settled in the spec; tools fixed
**Done:** the rest of "Open now" except the review, which waits for the wide-screen pick.
Commit: made right after this entry; see `git log -- docs/design prototypes`.
- `docs/design/spec.md`: amended in place; the table at its top has a row for each item.
- `prototypes/index.html`: the stub line. New page `prototypes/pointer-test.html`.
- `prototypes/tools/`: `font-test.mjs`, `seam-sheet.py`, `axe-targets.mjs`, `shots.mjs`,
  `build-fonts.py` (one line), `requirements.txt`; new `requirements-fonts.txt`,
  `pointer-test.mjs`, `pointer-ink.py`.
- `docs/design/screenshots/`: six `pointer-test.*.png` and their geometry file; the ten
  `proto.*.png` made again, because the prototype's stub line changed.
- `npm test` after the last change under `prototypes/`: 198 of 198 pass (UL-16).

**State:** every item of "Open now" is answered in the spec. Dev Lead can build UL-23 and UL-24
from it now. To see the pointer effect drawn four ways: open `prototypes/pointer-test.html`,
or run `node prototypes/tools/pointer-test.mjs <dir>` and
`python prototypes/tools/pointer-ink.py <dir>`.

**Each item and its spec section**
- **UL-23, the pointer and tap effect: 6.5, with notes in 6.1, 6.3, 6.4 and 6.6.** Dev Lead's
  first remedy, made exact. Energy takes quarters of a cell away and never adds one: `█`
  becomes `▙`, `▚`, `▘` as energy rises; `▀` becomes `▘`; `▄` becomes `▗`, then a space. It is
  one 16-character string and a mask per level, literal in 6.5.
- **UL-24, the stub line: 7.3, and the wireframes of 7.2 and 7.3.** "Under construction." An
  empty list says the same line and has none of its own.
- **UL-25:** WebKit seams 2.3 and 6.1; the pressed button 1.7; `!important` 4.7; the tools and
  requirements, section 8.
- **UL-27, fallback metrics: 2.4.** The `size-adjust` values stay. The fallback font gets a
  tolerance.

**Decisions**
- **UL-23: quarter blocks, not a lifted guard.** Measured on `pointer-test.html`, the share of
  text-coloured pixels inside the 70px radius, Chromium at 1x: at rest 48.8%; shades under the
  guard, as built, 54.6% (fatter, which is Dev Lead's finding); quarter blocks under the
  guard 36.8%; shades with the guard lifted 32.1%. Quarter blocks are below rest at all six
  runs (Chromium 1, 1.25, 1.5, 2x; Firefox 1, 1.5x): 36.8 to 38.8% against 48.8 to 50.3%.
  Lifting the guard is not adopted: the whole wordmark would lose 1px on every side while the
  pointer moves and gain it back at rest, and hairlines would show at fractional ratios for
  as long as it moves. I looked at the 1x screenshot: under the pointer the letters break into
  small blocks and the shape gets lighter.
- **UL-23: the cap on the three inline scripts goes from 2,500 to 3,000 B** (6.3). 2,460 B are
  used at `e2dfd1f`, so the table had no room. All scripts on the home page are then at most
  about 4,100 B of the owner's 10,000.
- **UL-23: the assemble's glyph set (6.4) is unchanged.** Under the guard its three shades
  draw as solid blocks; that is the assemble the owner saw and kept (Q21). 6.4 now says so.
- **UL-24: one line for stubs and empty lists.** The home page leaves an empty section out, so
  the blog index is the only place a reader can meet an empty list, and there it means the
  same thing: not written yet.
- **UL-25, `font-test.mjs`:** given an engine argument, not a corrected sentence only.
  `--engine chromium,firefox,webkit`; Playwright's WebKit runs at 1, 2 and 3x and is recorded
  as `playwright-webkit`, in its own geometry file, because `font-test-webkit.py` already
  records WebKitGTK as `webkit`. With no argument the tool does what it did. Spec 2.3 now says
  plainly that WebKit seams are not measured yet.
- **UL-25, `seam-sheet.py`:** a run without both wordmarks is named and left out; the tool
  exits 1 then, 2 if no run is whole.
- **UL-25, `axe-targets.mjs`:** exits 2 with the install command when `axe-core` cannot be
  found. Making it a dependency by name is `package.json`, which is Dev Lead's (request 3).
- **UL-25, requirements:** `requirements.txt` is Pillow only, so the seam job installs what it
  uses and the workflow needs no change. `requirements-fonts.txt` is for `build-fonts.py`.
- **UL-25, pressed button: confirmed.** A box inside a pressed button sits 1px low with it
  (1.7). My `shots.mjs` allows the same.
- **UL-27: a tolerance, not new numbers.** Consolas at 113.68% is 10.0003px by its advance
  width; the measured 9.996px is ten times our rounding, so it comes from the engine at that
  size. Tuning the value to one Windows machine would move the error to the next. With a
  fallback font the cell may be within 0.01px of 10px and a box within 0.25px of its column;
  rows stay exact. Measured: 0.17px on Windows, 0.13px on macOS.

**Checked by running**
- `font-test.mjs` with no option: 126 test blocks, and `analyze-joins.py` on them passes, 14
  runs. `--engine firefox`: 45 blocks into `font-test.geometry.firefox.json`. A wrong engine
  name, and `--engine` with `--forced-colors`: usage line, exit 2. `--engine webkit`: exit 3
  with the install hint.
- `seam-sheet.py`: 14 runs, exit 0; with one run's treated wordmark removed from the geometry
  file, 13 runs, the run named, exit 1.
- `axe-targets.mjs`: no violation at four widths, results file unchanged. `shots.mjs`: 0 boxes
  off the grid in all ten runs. `pointer-ink.py` without Pillow: exit 2 with the command.

**Not verified**
- **`--engine webkit` has never produced a number.** WebKit does not start on this machine.
  Whether Playwright's WebKit gives the ratios asked for, and what the seams measure there,
  is unknown until the workflow runs it on macOS.
- The quarter-block effect in motion, and its byte cost: Dev Lead builds it. The 3,000 B cap
  is room, not a measurement.
- `pointer-test.html` in WebKit, and at ratios above 2.
- The tolerance of UL-27 on any machine: it is set from the two measurements Master reported,
  and the audit that would use it is Dev Lead's.
- `axe-targets.mjs` with `axe-core` really missing: I did not uninstall it to try.

**Next:** wait for the owner's wide-screen pick. Then write the picked direction into spec
1.2, 4.3, 6.1, 6.3 and section 7, move its block of `prototypes/wide/wide.css` into
`proto.css`, and run `npm test`. After Dev Lead has built it: UL-17, the review. Setup for a
fresh session: `python -m venv <dir>` and `pip install -r prototypes/tools/requirements.txt`.

**Requests for Master:**
1. **Dev Lead, UL-23:** build 6.5 as amended (the string and the masks are literal there),
   6.6 follows it; raise DL-16's cap to 3,000 B. Then the pointer and tap question can go to
   the owner.
2. **Dev Lead, UL-24:** "Under construction." in `Stub.astro`, `PostList.astro` and the
   styleguide's worst-case block.
3. **Dev Lead, UL-25:** add `axe-core` to `devDependencies` by name; in the cross-platform
   workflow's macOS seam job, install WebKit and add a step
   `node prototypes/tools/font-test.mjs prototypes <dir> --engine webkit` before
   `analyze-joins.py`, then drop the "not measured" warning if it runs. The audit may let any
   box inside a pressed button sit 1px low (1.7).
4. **Dev Lead, UL-27:** the font-blocked audit's limits become 0.01px for the cell's width
   and 0.25px for a box's column and width; rows stay at 0.05px (2.4).
5. **`CLAUDE.md` and `README.md`:** nothing from this entry.

## 2026-12-17 19:00 · Phase 2 · wide-screen layout in the spec; UL-29 and UL-30 answered
**Done:** UL-28 and UL-29. Direction C is in the spec as numbers, tokens and literal text, and
in `prototypes/proto.css`. Commit: made right after this entry; see
`git log -- docs/design prototypes`. Two commits: `9de9f59` (UL-28 and UL-29) and the one
after it (**UL-30, the pointer and tap effect, subtler**, added to this entry at 19:10).
- `docs/design/spec.md`. **Sections changed:** the table at the top; 0; 1.1, 1.2, 1.3, 1.4,
  1.5, 1.6, 1.7, 1.8; 2.3, 2.4; 4.2, 4.3, 4.7, 4.8, 4.9, 4.11, 4.12; new 4.13 (the contents
  block); 5.5, 5.7; 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7; 7 (its opening), 7.1, 7.2, 7.3, 7.4,
  7.5; 8.
- `prototypes/proto.css`: a new last part, "1.2 Wide screens". `prototypes/wide/wide.css` is
  gone, with the A and B pages (my call: their 20 screenshots stay as the record of Q25, and
  the pages are in commit `aa72577`).
- `prototypes/wide/`: `c-home.html` and `c-post.html` at their old paths, now on `proto.css`
  alone; new `c-post-plain.html`, `c-post-bare.html`, `c-post-stack.html`; sources in `src/`.
- `prototypes/art/wordmark-xl.txt` and `wordmark-xl-hop.txt`, moved from `prototypes/wide/art/`.
- `prototypes/index.html` and `intro-test.html` carry the third wordmark and the new first
  statements; new `prototypes/font-test-wide.html`.
- `prototypes/tools/`: `gen-wide.mjs`, `wide-shots.mjs` (rewritten for C alone, with Firefox
  and four new checks), `shots.mjs` (widths checked; 1920 and 2560px), `font-test.mjs`
  (`--wide`), `seam-sheet.py` (a second sheet), `intro-test.mjs`, `rest-test.mjs`,
  `axe-targets.mjs` (each gains 1920 and 2560px).
- `docs/design/screenshots/`: 55 new files and the results files made again. For UL-30: the
  six `pointer-test.*.png` made again with a fifth block, and new `tap.built-and-subtler.360.png`.
- For UL-30 also `prototypes/pointer-test.html`, `tools/pointer-test.mjs` and
  `tools/pointer-ink.py`, which now fails unless the subtler effect leaves less ink than rest
  and more than the effect as first built.
- **`npm test`: 203 of 203 pass** (UL-16), on this tree over `fa15223`. `npm run gate` on a
  scratch export of `fa15223` with my `prototypes/` and `docs/design/` laid over it: exit 0
  (0 errors, 203 tests, 8 pages, size PASS, guard PASS with 5 checks). Again after UL-30, over
  `30a30fe`: `npm run gate` exit 0, 203 of 203 tests.

**State:** complete. Dev Lead can build part B of DL-34 from the spec, and correct part A
against it (request 1 lists what moved). To see the layout: open `prototypes/wide/index.html`
in a window 1920px wide or more; `?grid` on a page's address turns the overlay on. To make
everything again: `node prototypes/tools/gen-wide.mjs`, then
`node prototypes/tools/wide-shots.mjs docs/design/screenshots/wide` (add `--engine firefox`),
`node prototypes/tools/font-test.mjs prototypes docs/design/screenshots --wide`, and
`python prototypes/tools/analyze-joins.py docs/design/screenshots`.

**What the brief asked for, and where it is**

| Asked | Answer | Spec |
|---|---|---|
| the breakpoints | `(min-width: 93.75rem)`, 1500px: the sheet of 146 columns. `(min-width: 140rem)`, 2240px: the cell becomes 15 x 33px (`--fs: 1.5rem; --lh: 2.0625rem`). Five breakpoints in all | 1.1, 1.2 |
| the widths the grid audit must cover | to the present ones add 1499, 1500, 1920, 2239, 2240, 2560px; screenshots at 1920 and 2560px; four checks that belong to the sheet | 1.7 |
| the third wordmark and its hop frame | 146 x 11, full blocks only, class `art-xl`, first of three `pre`s; hop columns 32-43, 46-57, 60-71, one whole row up | 6.1, 6.7 |
| the originals for the guards | `prototypes/art/wordmark-xl.txt` and `prototypes/art/wordmark-xl-hop.txt` | 6.1 |
| the hero script's changes | one changed line in the literal first statements (a second query, three `pre`s); it listens to both queries; the cell is measured; one multiplier per form | 6.3 |
| the pointer radius in the third form | 14 columns: 140px, or 210px at the larger cell. The tap ring doubles too: 48 and 6 columns | 6.5, 6.6 |
| the first-second budget at 1920 and 2560px | the same three: 100, 800, 1000ms | 5.7 |
| the inline-script cap | **stays 3,000 B.** Scratch copy: 2,460 B as built, 2,528 B with UL-23, 2,602 B with the third form: 398 B of room. The third form costs 74 B | 6.3 |
| a post with no code, table or image | the same two columns; the right one holds the contents and is empty below. Fewer than two `h2`: no contents block either | 7.4, 4.13 |
| a post with several in a row | they stack in source order, one blank row apart; every `h2` after the first starts below them all | 7.4 |
| UL-29, no first contentful paint | confirmed: count from the start of the page's first animation. Budgets unchanged | 5.7 |
| UL-29, a width on a fallback font | **not a flat 0.25px:** 0.25px, or 0.2 % of the width if that is more. At the larger cell all three limits grow with the cell | 2.4 |
| UL-30, the pointer and tap effect, subtler | seven numbers changed; the list is below | 6.5, 6.6 |

**UL-30: what changed, from what to what** (Dev Lead can build DL-35 from 6.5 and 6.6 now)

| | As built at `fa15223` | Now |
|---|---|---|
| pointer: radius | 7 columns, 70px | 4 columns, 40px |
| pointer: what energy takes | one quarter from 0.10, two from 0.33, three from 0.66 | one quarter from 0.25, two from 0.60, never three (`KEEP = [15, 11, 9]`) |
| half-life of the energy | 220ms | 120ms |
| tap: the ring grows to | 24 columns, 240px | 8 columns, 80px |
| tap: over | 600ms | 400ms |
| tap: the ring's width either side | 3 columns, 30px | 2 columns, 20px |
| tap: energy on the ring's centre line | 1 | 0.5 (a new number) |

In the double-size form the three distances are doubled, as in UL-28: 8, 16 and 4 columns.
**Measured,** in two scratch copies of the site with the numbers set both ways (Chromium):

| | As built | Now |
|---|---|---|
| tap on a phone, 360px: cells changed at once, of 95 inked | 91 (96 %) | 10 (11 %) |
| the same tap: most ink taken at once, of the whole wordmark | 57.4 % | 3.9 % |
| the same tap: how long anything is changed | 950ms | 483ms |
| pointer on the wide form, 1440px: cells changed at once, of 198 | 30 (15 %) | 8 (4 %) |
| the same move: most ink taken at once | 8.2 % | 1.5 % |
| the same move: how long anything is changed | 750ms | 283ms |
| ink left inside 70px of a still pointer (prototype, Chromium 1x; 48.8 % at rest) | 36.8 % | 45.9 % |

The first row is the owner's phone as Master described it: one tap thinned the whole wordmark.
`tap.built-and-subtler.360.png` shows both, about 120 and 260ms after a tap. The bytes do not
move: 2,598 B for the three scripts in the scratch copy, 4 B less.

**The post page differs from the one the owner judged, in two places. The home page does not.**
Measured against the committed screenshots of 16:35: `wide.c.home.1920.png` and
`wide.c.home.2560.png` are identical pixel for pixel. `wide.c.post.1920.png` differs inside one
box of 80 x 170px, the contents links.
1. **The contents links are one blank row apart**, with a blank row under "Contents": 9 rows
   for four entries, where the page the owner judged had 5. As first drawn they sat in rows
   that touch, which spec 4.11 forbids and WCAG 2.5.8 fails: axe reports 4 failures on that
   page, with a clear space of 20 to 21.2px against 24, and 0 as specified.
2. **Every `h2` after the first starts below the blocks beside the section before it**, with
   its two blank rows kept. On the fixture two headings move down, "Tables" and "Images",
   and the page is 102 rows where it was 93. Without the rule a post with much code drifts:
   each block is pushed down by the ones before it and ends up beside a later section.
   `wide.c.post-stack.1920.full.png` shows the rule at work.
`wide.c.post.1920.q25.png` and `.q25.full.png` are the page as judged, kept to lay beside the
new ones.

**Closed from the entry of 16:35**
- **The C pages in Firefox:** the audit passes on 5 pages at 10 widths, 50 runs, as in
  Chromium. On the home page at 1920px every one of 9,408 cells is inked in both engines or
  in neither; on the post one cell differs, the edge of one glyph.
- **Seams on `wordmark-xl` and at the 15 x 33px cell:** 28 runs (Chromium at nine ratios,
  Firefox at five, each at both cells), every treated value 0. Joins at the larger cell: 0 in
  all 14 runs. `seam-proof-xl.png` is the picture.
- **The contents block while a post scrolls:** it scrolls away; it is not sticky. Scrolled
  600px it has moved 600px, in both engines. A block that stayed would lie over the code and
  images that share its column.
- **The two posts:** rules in 7.4, prototypes in `prototypes/wide/`, screenshots
  `wide.c.post-plain.*`, `wide.c.post-bare.*`, `wide.c.post-stack.*`.
- **More than was asked**, because the rules reach them: scroll reveals at 1920 and 2560px
  (pass, both engines); axe at 1920 and 2560px (0 failures); the fallback font at both cells
  (DejaVu, cell 10.0000 and 15.0000px, every box on the grid); images in the right column at
  both cells (1.6).

**Findings**
1. **In headless Firefox the double-size assemble gets few frames.** With the real assemble in
   a scratch copy: Chromium 43 frames in the 700ms at 1440, 1920 and 2560px; Firefox 20 to 40
   at 1440px, 12 to 27 at 1920px, 8 to 12 at 2560px, the longest 100 to 234ms. It ends on
   time (`hero:rest` 611 to 658ms). The cost is the seam guard's eight shadows over 1,606
   cells: with none Firefox gets 24 to 36 frames. One `-webkit-text-stroke: 2px` in their
   place gives 19 to 33 frames and reads 0 in all 42 seam runs. **Not adopted:** the numbers
   are from a browser with no graphics card on a busy machine, and the eight shadows are
   proven on three systems. Spec 6.4 has the table and what is not measured for the stroke.
2. **Firefox draws the horizontal edges of block art one pixel soft at the 15 x 33px cell and
   100 % scaling:** 4,235 grey pixels in 13 pixel rows on the wordmark at 2560px; none in
   Chromium, none at 1920px in either. My entry of 16:35 said "C none at either size"; that
   was Chromium only. The cause is the font's ascent of 25.5px at 24px. No CSS cures one
   engine without spoiling the other. Spec 6.1.
3. **At the 15 x 33px cell the seam guard is needed at 100 % scaling too.** Untreated, Firefox
   reads 51 on a solid block and Chromium 131 on the 404 digits. With the guard: 0.
4. **Two blank rows lie above the nav, and always have.** The spec said one and drew one in
   every wireframe. The prototype, the built site and every screenshot the owner approved
   have two (the nav's top border is on row 2). I corrected 1.3, 4.11, 4.12 and the ten
   wireframes of section 7. Nothing changes in the build.

**Decisions**
- **The sheet starts at 1500px, not 1480px.** 1500 is the sheet, a gutter of one character
  each side and 20px for a scrollbar; 2240px was already built the same way. At 1480px a
  17px scrollbar left gutters of 0 and 3px. With the page 17px narrower than the window the
  gutters measure 10 and 13px at 1500px. The owner's screen is 1920px, where nothing differs.
- **A and B removed, their screenshots kept.** Two dead directions in the stylesheet a guard
  reads from is a way to build the wrong one.
- **The art moved to `prototypes/art/`**, the one folder both guards already read.
- **The contents block is a `nav` named "On this page", first in the article.** It must come
  before the title in the markup to stand on the title's row: a float cannot move up.
- **Floats, not a grid, for the post.** The markup is the same at every width and no script
  places anything. The built sample post took the rules with no change to its markup.
- **The first `h2` does not clear.** A long contents list would otherwise push the first
  section down the page.
- **The styleguide takes the home page's rule** (two by two; the Hero section spans). I tried
  it on the built styleguide: the pairs are close in height, Motion stands alone.
- **An image at the larger cell is still never wider than its own pixels.** Enlarged, a 640px
  image would blur on a 2560px screen at 100 %.
- **Distances of the hero are in columns** and doubled in the third form, so the pointer's
  reach and the tap's ring keep their proportion to the letters at both cells.
- **The hop frame is not held whole.** The script already holds one raised b for each form;
  the third is 132 characters. That is why the cap stands.
- **UL-29, widths:** my request 4 of 16:45 said 0.25px "for a box's column and width". That was
  wrong for a width. The two measured offsets were the width of a bold run, 0.010 to 0.013px
  a cell; a bold heading of 25 characters is then 0.33px off.
- **UL-30: every lever a little, none removed.** "Subtler" came with no detail, so I turned
  all four the brief names: the area (a third of what it was), how much is taken (never
  more than half a cell, and that only next to the pointer), how long it lasts (a third),
  and the tap (a ring a third as far, at half strength, so it takes one quarter and no
  more). The effect is still there to find: a few cells under the pointer are nicked and
  close again in a quarter of a second. I looked at the still picture and at the two tap
  pictures: the letters keep their shape in both. If the owner finds it too faint, the
  first number to raise is the radius, to 5 columns.
- **The scratch copy is kept as a patch,** `docs/design/screenshots/wide/scratch-copy.36ac2ee.patch`,
  so the bytes and times can be made again. It is a rig for measuring; I did not touch `src/`.

**Not verified**
- **Anything in WebKit:** the sheet, the larger cell, its seams and joins, the third form.
  WebKit does not start on this machine.
- **A real screen of 1920 or 2560px, and a real Firefox:** every number is from a headless
  browser at the ratio named. Findings 1 and 2 need a person and a screen.
- **The third form as built:** the bytes and times are from my scratch copy at `36ac2ee`. I
  checked its hop and its pointer reach there, not its tap ring.
- Menlo and Consolas at the larger cell, and any width on either (2.4).
- A real classic scrollbar: the headless browsers here have none, so I narrowed the page by
  17px to stand in for one.
- The nav's touch area at the larger cell: by rule 66px, not measured.
- The stroke as a seam guard in WebKit, in forced colours, under the pointer effect, and on
  the shades of the assemble.
- Forced colours on the wide art.
- **UL-30 in motion on a real screen or phone:** the numbers are from Chromium driven by a
  script. Nobody has felt it. The moving effect was not run in Firefox; the still picture
  was, at 1x and 1.5x.

**Next:** the review, UL-17 to UL-21, when Dev Lead's log says the wide layout is built
(DL-34), with 1920 and 2560px added to UL-18's widths. Setup for a fresh session:
`python -m venv <dir>` and `pip install -r prototypes/tools/requirements.txt`. To preview the
built site under new rules without touching `src/`: export a commit to a scratch folder on
one disk, link `node_modules` into it and build there (`--outDir` on another disk fails).

**Requests for Master:**
1. **Dev Lead, part A of DL-34, to correct against the spec.** The C block it was told to
   build from is no longer in `wide.css`; it is the last part of `prototypes/proto.css`,
   changed in these ways:
   - the sheet's query is `93.75rem` (1500px), not `92.5rem`; one pixel below is 1499px;
   - `body`'s rounded margin is inside `@supports`, so a browser without `round()` centres
     the sheet;
   - the home page's `main` carries `cols` (it was `home`); what is not a `section` spans, as
     do `.hero` and `.across`; the styleguide uses the same class and its Hero section
     carries `across` (7.1, 7.2);
   - the post's rules are on `article.flow`: every child is at most 72 wide; the four kinds
     of block float right; `h2 ~ h2` clears with two rows of padding (7.4);
   - the contents block is `<nav class="toc flow" aria-label="On this page">`, its entries one
     blank row apart, left out with fewer than two `h2` (4.13);
   - the selectors no longer start with `html[data-dir="c"]`.
2. **Dev Lead, part B:** the third form (6.1 to 6.7); the source guard's list gains the two
   art files and the build guard expects three `pre.art` on the home page (6.1); motion mode
   measures 5.7 at 1920 x 1080 and 2560 x 1440.
3. **Dev Lead, tooling:** the audit's new widths are 1499, 1500, 1920, 2239, 2240 and 2560px
   and its four sheet checks are in 1.7. The fallback limits are in 2.4: a width within
   0.25px or 0.2 %; all three limits half again as large at the 15px cell. Add a step
   `node prototypes/tools/font-test.mjs prototypes <dir> --wide` to both seam jobs of the
   cross-platform workflow, before `analyze-joins.py`, so macOS and Windows measure the
   larger cell and the third wordmark.
4. **"1480px" is now 1500px** in Status and "Owner wants changed" of `docs/master-log.md` and
   in DL-34 of the Dev Lead brief ("1480, 1920, 2240 and 2560" and "Below 1480 px").
5. **`CLAUDE.md`, when the build lands:** the cell sentence becomes "10 x 22 px in JetBrains
   Mono at 16px, and 15 x 33 px from a viewport of 2240 px"; `npm run shots` gains the six
   widths; "Done when" already names 1920 and 2560px.
6. **For the owner, your call whether to ask:** the post page differs from the screenshot
   judged for Q26 in the two ways above. The pair to show is `wide.c.post.1920.q25.full.png`
   beside `wide.c.post.1920.full.png`. The home page is unchanged.
7. **Findings 1 and 2 need eyes:** someone with Firefox on a 1920px or wider screen, once part
   B is deployed. Does the wordmark assemble smoothly, and at 2560px are its top and bottom
   edges as sharp as its sides? If the assemble stutters, I measure the 2px stroke as the
   seam guard in full and bring it back as a spec change.
8. **Finding 4, for information:** the spec now says two blank rows above the nav. Dev Lead
   changes nothing.
9. **Dev Lead, DL-35:** the numbers are in 6.5 and 6.6, each beside the constant it replaces.
   One is new: the ring's energy on its centre line, 0.5. With UL-28's columns the radius and
   the ring are counted in columns of the form, so the px constants go.
10. **For the owner, once DL-35 is live:** the same question as Q27, on a phone and with a
    mouse. `tap.built-and-subtler.360.png` can go with it, to show what changed.

## 2026-12-17 20:16 · Phase 2 · UL-32: the o stands under the F's arm in all three wordmarks
**Done:** UL-32 (owner decision Q29: "The gap between F and o in WobbbleFoot big text is a
little too wide, reduce it"). Commit: made right after this entry; see
`git log -- docs/design prototypes`. UL-31, the owner's picture, is in progress and is not in
this commit.
- `prototypes/art/`: `wordmark-wide.txt`, `wordmark-wide-hop.txt`, `wordmark-narrow.txt`,
  `wordmark-narrow-hop.txt`, `wordmark-xl.txt`, `wordmark-xl-hop.txt`, made again by
  `tools/gen-wordmark.py` and `tools/gen-wordmark-xl.py`, which now take a kerning pair.
  `404.txt` and `favicon.svg` came out byte for byte as they were.
- `docs/design/spec.md`: the table at the top; 0; 1.2; 5.7; 6.1 (a table of what moved); 6.4;
  6.7; the three wireframes of 7.1; the drawings of 6.1 and 6.7.
- Every prototype page that carries a wordmark: `index.html`, `intro-test.html`,
  `font-test.html`, `font-test-wide.html`, `pointer-test.html`, `wide/c-home.html`.
- `prototypes/tools/intro-test.mjs`: the failsafe is now also timed on its own clock (below).
- `docs/design/screenshots/`: every screenshot and results file that shows a wordmark, made
  again, the WebKitGTK ones included.

**State:** complete on my side. Dev Lead builds it as DL-38; in the shared working tree it has
already copied the six files into `src/art/` (uncommitted when I looked).

**What moved, by how much**

| | Before | Now |
|---|---|---|
| double-size form: "oot" | from column 108 | **4 columns left**, from column 104 (2 pixels of 2 columns) |
| double-size form: the F's middle bar | 10 columns | **8 columns** (1 pixel shorter) |
| double-size form: between the F's stem and the o | 10 columns, 100px | **6 columns, 60px** |
| double-size form: width | 146 columns | **142 columns** |
| wide form: "oot" and the bar | | **2 columns left; the bar 1 column shorter**; 73 columns become **71** |
| narrow form: "oot" | | **1 column left**; the F is unchanged; still 32 columns |
| the three b's, and the hop columns of 6.7 | | **unchanged** in all three forms |

**Before and after at 1920px:** `docs/design/screenshots/wide/wide.c.home.1920.ul32-before.png`
and `wide.c.home.1920.png`.

**Decisions**
- **The o goes under the arm, and the bar gives way by one pixel.** I drew four: as built;
  "oot" 2 pixels left with the bar shortened; the same with the bar left alone; 1 pixel only.
  With the bar left alone it meets the o's shoulder at a corner and the two read as one
  shape. One pixel still reads wide. The gap is now 3 pixels where every other pair has 1,
  with the arm over part of it.
- **All three forms take it.** The wide and double-size forms are one pixel map and cannot
  differ. The narrow form had the same hole in proportion, so it gets the same idea.
- **The sheet stays 146 columns.** It is two columns of the measure and a gap. The wordmark is
  now 142, so its `t` ends 4 columns, 40px, short of the sheet's right edge, where it used
  to end on it. **That is the cost, and the owner should see it** (request 2). The way to
  keep the edge is 2 pixels more between the e and the F; I drew it and it reads as two
  words, "Wobbble Foot", so I did not take it.
- **The wide form's breakpoint stays at 73 columns.** Nothing gains from moving it 20px.
- **`intro-test.mjs`:** one run failed on "the failsafe showed the wordmark after 548ms,
  expected about 600" in Firefox. Nothing was wrong on the page: the tool timed the failsafe
  from the paint entry, which Firefox stamps late on a busy machine (UL-29). It now also
  times it on the failsafe's own clock: seen within 50ms of it firing (18 and 19ms), and
  no later than 650ms after the paint.

**Checked by running**
- **`npm test` on this commit alone** (scratch export of `be0dd22` with my files over it): 216
  tests, 208 pass, **8 fail, and each is the art:** the six comparisons
  `src/art/wordmark-*.txt equals prototypes/art/wordmark-*.txt` of the source guard, and two
  tests in `scripts/` that carry the old wide form's first row of 73 spaces
  (`source-guard.test.mjs`, "a real file that drifts is caught"; `guard.test.mjs`, "exit 1 on
  a mismatch, with one line for each"). Nothing else fails.
- **`npm test` in the shared working tree**, with Dev Lead's uncommitted copy of the six files
  and its changed tests: 217 of 217 pass.
- Seams: 50 runs, all inside the limits, every treated value 0. The lightest-pixel values of
  2.3 and 6.1 are the same to the digit; only the counts in brackets moved. The WebKitGTK
  runs are of today's art. (My first WebKitGTK run was cut short by my own time limit and
  left new screenshots beside the old geometry file, which read as five seams of 255; run to
  the end, they read 0.)
- Grid: the prototype at six widths and the five wide pages at ten, Chromium and Firefox, 0
  off the grid. Scroll reveals, axe and the pointer test pass.
- The hop frames still differ from the resting art in the columns of 6.7 and nowhere else
  (16 to 35, 11 to 24, 32 to 71).

**Not verified**
- Anything in WebKit beyond WebKitGTK's seam test; a real screen.
- The cell counts in 5.7 and 6.4 (frames, bytes, times) were measured with the 146-column
  wordmark. The form is now 1,562 cells, 44 fewer; I did not measure them again.

**Next:** UL-31, the owner's picture: the character alone, in block art, with the recognition
test. Then the review, UL-17 to UL-21.

**Requests for Master:**
1. **Dev Lead, DL-38:** copy the six art files; the two tests in `scripts/` that expect 73
   spaces; the wide form is 71 columns and the double-size form 142, so anything that
   assumes 73 or 146 for the art's own width changes (the sheet's 146 does not). Spec 6.1
   has the table.
2. **For the owner, with the F and o:** the name used to end exactly on the sheet's right
   edge and now ends 40px before it. If that matters more than one-word spacing, the
   alternative is in the Decisions above.
3. **Push this commit together with DL-38**, as you said: alone it fails the source guard.

## 2026-12-17 20:38 · Phase 2 · owner's picture ready for Master
**Done:** UL-31. One recommended integration of the owner's character, as prototype pages
with screenshots, a recognition test, and the amendments the spec would take, all marked as
waiting for the owner. Nothing in `docs/design/spec.md` changed but one pointer row and one
note in section 8. Commit: made right after this entry; see `git log -- docs/design prototypes`.
- **`docs/design/mascot.md`: the proposal.** Read this first. Where she lives, how she is
  drawn, the colour question, the test, what the spec would take, what Dev Lead would build.
- `prototypes/mascot/home.html` and `mascot.css`: the home page with her. `?grid` for the
  overlay; `?tone=site`, `?tone=d3`, `?tone=grey` for the three other colourings.
- `prototypes/art/mascot-{l,m,s}-{shade,deep,suit,mouth,hair,pale,yellow,blue,line}.txt`: the
  art, 27 files.
- `prototypes/tools/`: `gen-mascot.py` (draws her from the picture; needs
  `requirements-mascot.txt`), `mascot-shots.mjs` (screenshots and audit), `mascot-seams.mjs`
  and `mascot-seams.py` (seams); `gen-wide.mjs` builds her page too.
- The picture itself is not in the repo, and its path is in no committed file.

**State:** ready for the owner to look at. Nothing is to be built before that.

**The integration, in short**
- **Block art in the wordmark's language**, quarter blocks on the grid, cut out along her own
  outline. No frame, no black field, no artist's mark.
- **She lives in the hero of the home page, at the right, under the name, and always stands
  on a rule**, as the picture cuts her at its lower edge.

| Width | Size | Where | The rule she stands on |
|---|---|---|---|
| 360px | 30 x 13 | under the tagline, columns 4 to 33 | About's |
| 1440px | 44 x 16 | columns 36 to 79, About to her left in 34 columns | Projects' |
| 1920px | 72 x 31 | the sheet's right column; the four sections one under the other at the left | the footer's |

- Nine layers, one colour each, stacked in one box; no quarter of a cell inked twice. No new
  glyph: the sixteen quarter blocks are in the font already. No script, no image, no motion.
- **2,620 B more gzipped HTML** on the home page (2,210 B to 4,830 B in the prototype).

**Screenshots**, in `docs/design/screenshots/mascot/`. `<w>` is 360, 1440, 1920 or 2560.
- `mascot.home.<w>.png`: the page as a reader first sees it. **These four are the ones to
  show the owner.** `mascot.home.<w>.full.png`: the whole page. `mascot.home.<w>.grid.png`:
  with the overlay. `mascot.figure.<w>.png`: her alone.
- `mascot.home.<w>.site.png`, `.d3.png`, `.grey.png`: the same first screen in the three other
  colourings. `mascot.home.1920*.firefox.png`: Firefox.
- `mascot-seams.results.txt`.
- **Beside the source, not in the repo** because they hold the picture:
  `/tmp/claude-1000/s/109608090903/scratchpad/beside/beside.l.png`, `beside.m.png` and
  `beside.s.png` in the same folder. The picture's figure at the left, the art at the right,
  the same size. That folder does not outlast a reboot.

**Recognition results.** Twenty fresh subagents, each given one screenshot and nothing else,
in three rounds. The table of all twenty with their own words is in `mascot.md`, section 4.

| Colouring | Viewers | Result |
|---|---|---|
| the palette as it stands, coral hair and greys | 6 | 5 named her only when pressed, "a guess"; 1 "fairly sure" |
| greys only | 2 | 1 "a guess at best, close to no idea"; 1 did not name her |
| the site's coral for her hair, her cubes and lines in their own colours | 3 | all named her, "fairly sure"; 1 at first glance; all 3 said the coral worked against it |
| her own colours | 5 | all named her, "fairly sure"; 4 at or almost at first glance |
| her own colours, the hair cubes redrawn as whole blocks | 4 | all named her, "fairly sure"; 3 at first glance, 1 "quickly" |

- **The phone size is recognised as well as the large one** in her own colours: both phone
  viewers of the last round knew her on the first look.
- **Nobody said "certain".** Nothing on the page names her.
- **What this test is and is not:** the viewers are instances of one AI model, not people, and
  not independent of each other. Each started in this repo, so its context held file names
  such as `mascot-l-yellow.txt`, though never her name or the picture; two said so
  themselves. A person who does not know the series cannot name her at all. The owner's own
  eyes are the real test.

**Decisions**
- **Her own colours, which D3 does not have.** I started inside the palette, coral hair and
  greys, and thought it the right answer: it used the site's accent and nothing new. The
  first round said otherwise. What identifies her is the blue and yellow cubes and the pink
  tracksuit, and no shade of coral and grey shows those. So the recommendation goes beyond
  D3: eight colours used in her and nowhere else. The accent itself is not used in her, so
  the cursor is still the home page's one accent.
- **The hair cubes are whole blocks**, where the picture hides half of each behind a strand.
  Viewers of round two called them "easy to miss" and "the weakest-rendered" feature; after
  the redraw three of four called them the deciding one. It is the one place the art departs
  from the picture on purpose, with the fringe's needle tips.
- **On the sheet the sections go one under the other beside her.** It overturns the two by two
  the owner chose (Q25) and kept (Q28), for the home page only. Kept as it was, she would
  stand under Contact with 72 empty columns beside her for 31 rows; stacked, the two columns
  are 28 and 31 rows and end together, and she is on the first screen.
- **She stands on a rule.** The picture cuts her at its edge; on the page a rule the design
  already has does it, so she is cut by the design and not by a box.
- **The middle size is 16 rows, three short of its full height**, so that five rows and not
  eight stay empty under About at 1440px.
- **No motion.** D5's list is closed, and the hero already moves.
- **Home page only.** The 404 page would suit her; that is a second request.
- **A separate file, not the spec.** Dev Lead builds from `spec.md` alone, so an unapproved
  design does not go into it.

**Checked by running**
- Grid, `mascot-shots.mjs`: 14 widths from 320 to 2560px in Chromium and Firefox, 28 runs, 0
  failed: every box on the grid, one size shown, nine layers in one box, a rule under her last
  row across her width.
- Seams, `mascot-seams.py`: 48 runs at ratios 1 to 3.5, both engines, all four windows. With
  the guard the darkest pixel inside her is 154 or 155, where her darkest colour is 155 and
  the page 14. Without it the page shows through in all 30 runs at a fractional ratio.
- `npm test`: 217 of 217 in the shared tree. The mascot files are in neither guard.

**Not verified**
- **WebKit, any real screen, any phone.** Every picture is from a headless browser.
- Lighthouse and the first-second budget with her in the page: there is no built page.
- Forced colours: her layers take `forced-color-adjust: none` from `.art` and one system colour
  between them, so she would be a silhouette. Not looked at.
- How she looks when the left column grows past her on the sheet.
- The recognition test with people.

**Next:** wait for the owner's answer on the colours and on the sheet. If yes: move
`mascot.css` into `proto.css`, write the amendments of `mascot.md` section 6 into the spec,
and say so in a log entry for Dev Lead. Then the review, UL-17 to UL-21.

**Requests for Master:**
1. **Take it to the owner** with `mascot.home.1920.png`, `mascot.home.1440.png` and
   `mascot.home.360.png`. Two questions, both in `mascot.md` section 8: **her colours** (a
   change to D3; the three other colourings are in the `.site`, `.d3` and `.grey`
   screenshots) and **the sheet's home page** (sections one under the other beside her, in
   place of two by two).
2. **Credit and rights, for the owner.** The art is made from a drawing signed "vb.o" of a
   character from a published series, and the repo and the site are public. If the owner
   wants a credit, I would put one `--dim` line in the home page's footer naming the artist
   and the series. Whether the owner may use the work is theirs to know; I do not.
3. **Dev Lead: nothing yet.** `mascot.md` section 7 lists what it would build.
4. **`mascot.md` and the `mascot` name** are mine; say if the owner calls her something else.

## 2026-12-17 21:41 · Phase 2 · character section ready for Master
**Done:** UL-33. The character has a band of her own on the home page with the owner's quote,
her phone-size eyes are redrawn, the footer has the credit, and all of it is in the spec.
Commits `7137265`, `bb3a06b`, `a5fb5fa`, `a4eba35` and the one made right after this entry
(see `git log -- docs/design prototypes`). None is pushed.
- `docs/design/spec.md`: new **6.9 The character**; **7.1** has the band, the credit line, the
  row counts and three new wireframes; also 1.2, 1.7, 1.8, 3.1, 3.3, 3.4, 4.1, 4.11, 5.7, 7,
  8 and the header table. It says: build when Master says the owner has seen the band.
- `prototypes/proto.css`: new last part, "6.9 The character". `prototypes/mascot/` is gone:
  `mascot.css` moved into it and the trial page is no longer needed.
- `prototypes/wide/c-home.html` (from `wide/src/home.html`, `foot.html`, `tools/gen-wide.mjs`):
  **the home page prototype, at every width**, now with her band and the credit.
- `prototypes/art/mascot-s-{hair,pale,shade}.txt`: the small size redrawn. The 18 files of the
  two larger sizes are byte for byte what the owner approved (compared before and after).
- `prototypes/tools/`: `gen-mascot.py` (the small size's eyes), `mascot-shots.mjs` (rewritten
  for the band), `mascot-seams.mjs` (reads the home page), `axe-targets.mjs` (the home page at
  360 and 1440px too).
- `docs/design/mascot.md`: rewritten as the record of the tests, 37 viewers in seven rounds.
- `docs/design/screenshots/mascot/`: a new set; the UL-31 set is in commit `a701e0f`.
  `screenshots/wide/wide.c.home.*` and `axe.results.txt` made again.

**State:** finished and measured in Chromium and Firefox. Waiting for the owner's look at
three screenshots. To see it: open `prototypes/wide/c-home.html` at any width; `?grid` for the
overlay.

**The band, in short**

| Window | Her size | She | The quote |
|---|---|---|---|
| below 520px | small, 30 x 13 | from column 0 | under her: her rule, a blank row, four rows, a blank row, "— Me" |
| 520 to 749px | middle, 44 x 16 | from column 0 | the same |
| 750 to 1499px | middle | in the last 44 columns | beside her at the left, five rows above it and five below |
| from 1500px, a window of 39 rows or more | large, 72 x 31 | in the middle of the sheet | either side of her at the height of her eyes: "I chose to program / not because it was easy," then her, then "but because I thought / it was easy." and "— Me" |
| from 1500px, a shorter window | middle | in the middle | the same |

- She stands on a rule of her own, as wide as the page, at every width.
- The four sections stay two by two on the sheet (Q28).
- No new breakpoint: she changes at 520, 750 and 1500px, where the page already changes.
- No script, no image, no motion, no new glyph. 2,800 B more gzipped HTML on the home page.

**Screenshots**, in `docs/design/screenshots/mascot/`:
- **For the owner:** `mascot.home.360.png`, `mascot.home.1440.png`, `mascot.home.1920.png`
  (first screen), and `mascot.home.{360,1440,1920}.full.png` (whole page).
- `mascot.home.2560.png`; `mascot.home.1536x730.png` (a short laptop window: the middle size);
  the `.grid` forms; `mascot.home.*.firefox.png`; `mascot.figure.{360,1440,1920,2560}.png`.
- Tried and dropped: `mascot.tried-under.{1440,1920}.full.png`,
  `mascot.tried-beside.{1440,1920}.png`.
- **Beside the source, not in the repo** because they hold the picture, remade with the new
  small size: `/tmp/claude-1000/s/109608090903/scratchpad/beside/beside.s.png`,
  `/tmp/claude-1000/s/109608090903/scratchpad/beside/beside.m.png`,
  `/tmp/claude-1000/s/109608090903/scratchpad/beside/beside.l.png`. They do not outlast a reboot.

**The phone size: what the viewers said.** Ten fresh subagents, one screenshot each; the table
with their words is `mascot.md` section 3.

| Eyes | Viewers | Named her | The face |
|---|---|---|---|
| as the owner saw them: white, four sub-cells by two | 2 | 2 | "funny, bordering on odd"; both: the "pupil-less eyes" are "a little eerie" or "odd" |
| white, three by one, open below | 2 | 2 | "funny"; both still said "pupil-less" |
| white, three by one, the rim all round | 2 | 2 | "funny, leaning cute" and "funny"; both saw a pupil |
| the final art, the rim all round | 4 | 4 | "funny" twice, "odd" twice; none on account of the eyes |

- Nobody chose "unsettling" or "frightening" for any version, the owner's included. These
  viewers know the drawing's convention; **the owner's eyes are the test.**
- **One thing remains at the phone size and I left it:** the pale lower face. All ten viewers
  found the white band under the eyes ambiguous (a mask, a bandage, teeth), and the two who
  said "odd" of the final art said it for that. It is the picture's own and it is in the two
  sizes the owner approved.
- The viewers are instances of one model, started in this repo. Their context held commit
  subjects that say "the character", "her", "the quote", and later "smaller eyes" and "either
  side of her"; never her name. Most said so.

**Decisions**
- **The small size's eyes are the picture's, in proportion.** They were four sub-cells by
  two in a face of 30 columns, twice the height the picture gives them. Now the white is
  three by one with the rim round it, the construction of the two larger sizes. Round 4
  chose between that and an eye open below: the open one was still called "pupil-less".
- **The quote is as near her face as the page has room for**: under her on a phone, beside her
  from 750px, either side of her on the sheet. I built two simpler arrangements first and
  dropped both on what fresh reviewers named first (`mascot.md` section 4):
  - the whole quote at her left on the sheet: "the empty black block between tagline and
    quote, about 350 px tall";
  - the quote under her at every width, which is the first site's own setup: on the sheet
    "she appears distressed with no quote to explain it", because the quote starts on page
    row 53 and a 1080px window shows 49.
  - Either side of her, both reviewers read the sentence in order and said the joke works.
    One called the words "stray captions" beside so large a head; that stands.
- **The wording is the first site's**, read from its page: "I chose to program not because it
  was easy, but because I thought it was easy." The owner typed "it's easy" from memory.
- **"— Me" has an em dash.** The first site wrote "- Me". The site's blockquote signs with
  `—` (spec 4.1), and the glyph is in the font.
- **The quote is the site's blockquote**, bold `--fg`, the name `--dim`. On the sheet it has
  no rule down its left, because it stands as two halves.
- **Her rule is her own**, not the next section's, so the band is a section of her own.
- **She is the middle size on the sheet in a window under 39 rows.** At 1536 x 730, a common
  laptop window, the large size showed the top of her hair and nothing else. It is the one
  rule in the stylesheet that reads the window's height.
- **On a phone she starts in column 0**, as everything else does. At the right she touched
  the screen's edge, which three viewers remarked on.
- **The credit line:** `Hitori Gotoh of Bocchi the Rock!, after a picture signed "vb.o".`
  64 characters, `--dim`, under the copyright line, home page only, no link, no italics (an
  italic would fetch the second font file).
- **Her text for a screen reader:** "Block drawing of Hitori Gotoh from Bocchi the Rock!,
  wide-eyed and mortified." on a `role="img"` wrapper.
- **In forced colours she keeps her colours on a dark box of her own**, as an image would.
  The first rule made her a blank white shape.
- **The middle size stays 16 rows**, as the owner approved it.

**Checked by running**
- `mascot-shots.mjs`: 20 window sizes, Chromium and Firefox, 0 checks failed: grid, size,
  layers, rule, place, quote, band. Every box on the grid, 65 boxes.
- `wide-shots.mjs`: five pages, ten widths, both engines, 0 failed.
- `mascot-seams.py`: 48 runs. With the guard the darkest pixel inside her is 154 or 155; her
  darkest colour is 155 and the page 14. Without it, 14 to 101 in all 30 fractional runs.
- `axe-targets.mjs`: the home page at 360, 1440, 1920 and 2560px, 0 violations.
- First second, `c-home.html`, three loads at each of four sizes: tagline readable 922 to
  949ms after first paint in Chromium (915 to 957 without her; 919 to 956 with the CPU
  slowed 4x), 817 to 927ms in Firefox (874 to 930 without). Budget 1000. Layout shift 0 in
  all 24 Chromium loads with her.
- `npm test`: 217 of 217.
- Rows: spec 7.1 has the table. The home page is 81 rows at 360px (was 57), 67 at 1440px
  (was 48), 73 at 1920px (was 39). **It no longer fits a 1920 x 1080 screen whole.**

**Not verified**
- **WebKit, any real screen, any phone.**
- Lighthouse and the wordmark-at-rest time with her in the page: there is no built page.
- The final position of the second half on the sheet (5 columns nearer her) was not shown to
  a viewer; the audit measures it.
- Whether a person finds the phone face friendly now. Only the owner can say.
- A window under 28 rows at the 15 x 33 cell (2560 x 1080 with browser bars): her eyes are
  below the first screen there even at the middle size.

**What Dev Lead builds, once the owner has seen it** (spec 6.9 and 7.1 are the whole of it)
1. The 27 art files into `src/art/`, under both guards. The build guard counts 3 `pre.art` on
   the home page; with her it is 30.
2. A component for the band: the `role="img"` wrapper, three sizes of nine `pre.art` each from
   the files, and the blockquote with its four `span`s. After the hero, before About.
3. The CSS of spec 6.9, after the hero's and the wide-screen rules.
4. The credit line in the home page's footer.
5. The audit's checks of spec 1.7 and its extra window sizes.
6. Lighthouse and the first-second check with her in the page.

**A slip, corrected:** my first commit of this block took a Python cache file with it
(`prototypes/tools/__pycache__/`). I took it out by amending that commit before anything was
pushed; `7137265` is the amended one and the file is in no commit now.

**Next:** wait for the owner. If the owner wants the quote under her at every width, write
that arrangement into spec 6.9 from commit `a5fb5fa`. Then the review, UL-17 to UL-21.

**Requests for Master:**
1. **Show the owner** `mascot.home.360.png`, `mascot.home.1440.png` and `mascot.home.1920.png`,
   with the three `.full` pages. Questions for the owner:
   - Is the 360px face right now?
   - **The quote stands beside her from 750px and either side of her on the sheet, not under
     her as on the first site.** If the owner wants it under her everywhere,
     `mascot.tried-under.{1440,1920}.full.png` shows that.
   - The wording, taken from the first site, and "— Me" with an em dash.
   - The credit line and the screen-reader text, both quoted above.
2. **Dev Lead's brief (DL-36):** spec 6.9 and 7.1, the six points above, and "build when the
   owner has seen the band".
3. **Dev Lead, root config:** `__pycache__/` in `.gitignore`, so a Python tool's cache cannot
   be committed again.
4. **`README.md`** says the picture is "of Hitori Gotoh from the series"; the footer says
   "Hitori Gotoh of Bocchi the Rock!, after a picture signed "vb.o"". Both name the same
   three things. Say if they should read alike.

## 2026-12-17 21:57 · Phase 2 · character band final in the spec
**Done:** UL-34. The band is as the owner decided it (Q35 to Q38) and it is written into
`docs/design/spec.md` 6.9 and 7.1 and into `prototypes/proto.css`. Commit: the one made right
after this entry (see `git log -- docs/design prototypes`); it follows `b8751ca`, the spec
Dev Lead was released on.
- **Layout (Q35).** From 750px she stands at the left and the quote at her right. Below 750px
  she is above and the quote below, as the phone layout already was.
- **Credit (Q38).** `Drawing after a picture by the artist who signs "vb.o".` The artist's
  mark and nothing else.
- **Her text for a screen reader** names nobody now: "Block drawing of a girl with long pink
  hair, wide-eyed and mortified."
- Phone eyes (Q36) and the wording with "— Me" (Q37): approved as they were; nothing changed.
- `docs/design/mascot.md`: the owner's decision added to section 4; what was not chosen.
- Screenshots made again in `docs/design/screenshots/mascot/` and `screenshots/wide/`.

**State:** final. No owner round is left before the build. To see it: open
`prototypes/wide/c-home.html` at any width.

| Window | Her size | She | The quote |
|---|---|---|---|
| below 520px | small, 30 x 13 | from column 0 | under her: her rule, a blank row, four rows, a blank row, "— Me" |
| 520 to 749px | middle, 44 x 16 | from column 0 | the same |
| 750 to 1499px | middle | columns 0 to 43 | at her right from column 46, five rows down: four rows, a blank row, "— Me" |
| from 1500px, a window of 39 rows or more | large, 72 x 31 | the left column, 0 to 71 | in the right column from column 74, 14 rows down: two rows, a blank row, "— Me" |
| from 1500px, a shorter window | middle | columns 0 to 43 | in the right column from column 74, 6 rows down |

**For Dev Lead: exactly what changed in the spec since `b8751ca`**

In 6.9:
1. **Markup:** the `aria-label` of `.mascot`. New text above. Nothing else in the markup.
2. **CSS, the block `@media (min-width: 46.875rem)`:** the two columns changed places. It is
   now `.band { grid-template-columns: 44ch minmax(0, 1fr); column-gap: 2ch; }`,
   `.mascot { grid-column: 1; }`,
   `.quote { grid-row: 1; grid-column: 2; align-self: start; margin-top: calc(5 * var(--lh)); }`.
3. **CSS, the block `@media (min-width: 93.75rem)`:** replaced whole. Gone: the nested grids,
   `--fig`, `--tuck`, the quote in two halves, the rule that took its `│` away. It is now
   three declarations: `.band { grid-template-columns: 72ch 72ch; }`,
   `.quote { margin-top: calc(6 * var(--lh)); }`, `.quote span > span { display: inline; }`.
4. **CSS, the last block (the window of 39 rows):** no `--fig` and `--tuck`; the quote's
   `margin-top` is `calc(14 * var(--lh))`, was 15.
5. **The table "Where she stands, and where the quote stands"** and the bullets under it.
   The paragraph "If the owner wants the quote under her" is gone.

In 7.1:
6. **The credit line's text.** New text above; still one `p > small` under the copyright line.
7. **The row table:** the quote is on page rows 34 to 37 at 1920 and 2560px (was 35 to 38)
   and 26 to 29 at 1536 x 730 (was 29 to 32). Every other number is as it was.
8. **The wireframes at 1440 and 1920px.** The 360px one changed in its footer only.

Elsewhere:
9. 1.7: the audit's rows "place" and "quote".
10. 4.1: the home page's quote has its `│` at every width.
11. 1.2: the wording of two rows of the breakpoint table. No breakpoint moved.
12. 5.7: 2,783 B more gzipped HTML (was 2,800).

**Not changed, so what Dev Lead has built on stands:** the 27 art files, the nine layers and
their order, the colours (3.1), the rules outside the three media blocks named above (the
band's grid, her rule, the stack of layers, forced colours, the quote's base rules), the
520px block, the three sizes and where they change, the 39-row rule, everything below
750px, and the guards.

**Decisions**, inside the owner's:
- **A bigger screen begins at 750px.** There the page is 73 columns: 44 for her, 2, and 27 for
  the quote, which needs 26. It is the width where the wide wordmark comes in, so the page
  changes once.
- **Her sizes are as they were:** middle from 520px, large on the sheet in a window of 39
  rows or more, middle on the sheet in a shorter one.
- **The quote stands beside her face, with as many rows above it as below**: 5 and 5 beside
  the middle size, 14 and 13 beside the large one, 6 and 6 on the sheet beside the middle
  size. Every viewer of the earlier trials who saw it at the height of her face said her
  face reads as the reaction to it.
- **The quote starts where the right part of the page starts:** column 46 of the 80-column
  page; column 74 of the sheet, the column where Projects and Contact start under it.
- **She starts in column 0 at every width**, under the wordmark and the tagline.
- **She stands on a rule of her own**, as wide as the page.
- **The quote is four rows below the sheet and two on it**, and has its `│` everywhere: it is
  one block again.
- **The credit** follows `README.md`'s words. 55 characters: one row from 55 columns, two on
  a phone.
- **The screen-reader text names nobody.** I found no reason to keep the names: the page no
  longer tells a sighted reader who she is, so it should not tell another reader more.
- **She is not mirrored.** She faces left, so she now looks away from the quote. Mirrored,
  her hair cubes would be on the wrong side, and the drawing is approved as it is.

**Checked by running**, all on the final layout
- `mascot-shots.mjs`: 20 window sizes, Chromium and Firefox, 0 checks failed.
- `wide-shots.mjs`: five pages, ten widths, both engines, 0 failed.
- `mascot-seams.py`: 48 runs. With the guard the darkest pixel inside her is 154 or 155; her
  darkest colour is 155 and the page 14.
- `axe-targets.mjs`: the home page at 360, 1440, 1920 and 2560px, 0 violations.
- First second, three loads at each of four sizes: tagline readable 899 to 954ms after first
  paint in Chromium (930 to 956 with the CPU slowed 4x), 883 to 924ms in Firefox. Budget
  1000. Layout shift 0 in all 24 Chromium loads.
- `npm test`: 245 of 245, in the shared tree with Dev Lead's work in progress.

**Not verified**
- **WebKit, any real screen, any phone.** Lighthouse, and the wordmark-at-rest time with her
  in the page: there is no built page with her yet.
- This layout was not shown to fresh viewers: the owner had decided it.
- A window under 28 rows at the 15 x 33 cell: her eyes are below the first screen there.

**Screenshots**, in `docs/design/screenshots/mascot/`: `mascot.home.{360,1440,1920}.png` and
`.full.png`; also `2560`, `1536x730`, the `.grid` and `.firefox` forms, `mascot.figure.*`.
Not chosen: `mascot.tried-quote-left.1440.png`, `mascot.tried-either-side.1920.png`,
`mascot.tried-under.{1440,1920}.full.png`.

**Next:** the review, UL-17 to UL-21, when Master says the wide layout is deployed; it now
covers the band too.

**Requests for Master:**
1. **Dev Lead's brief:** the twelve points above. Points 2, 3 and 4 are the build's.
2. `README.md` and the footer now credit in the same words; nothing to do.

## 2026-12-17 22:05 · Phase 2 · character band: she faces the quote
**Done:** UL-35. The owner reversed the two sides of the band: "I want the direction reversed so
the image faces the quote." From 750px the quote now stands at the left and she at the
right, facing it. Below 750px nothing changed. **She is not mirrored.** It is in
`docs/design/spec.md` (6.9, 7.1, 1.7, 1.2, 8), `prototypes/proto.css` and the screenshots.
Commit: the one made right after this entry; it follows `cd0560f`.

**State:** final. To see it: open `prototypes/wide/c-home.html` at any width.

| Window | Her size | She | The quote |
|---|---|---|---|
| below 750px | small below 520px, middle from 520px | from column 0 | under her, from column 0: no change |
| 750 to 1499px | middle, 44 x 16 | the last 44 columns: 36 to 79 of the 80-column page | at her left from column 0, five rows down: four rows, a blank row, "— Me" |
| from 1500px, a window of 39 rows or more | large, 72 x 31 | the right column, 74 to 145 | in the left column from column 0, 14 rows down: two rows, a blank row, "— Me" |
| from 1500px, a shorter window | middle | the last 44 columns, 102 to 145 | in the left column from column 0, 6 rows down |

**For Dev Lead: exactly which declarations changed since `cd0560f`.** Four, all in the CSS of
6.9. Nothing in the markup, the art, the credit line or the screen-reader text.

In the block `@media (min-width: 46.875rem)`:
1. `.band { grid-template-columns: minmax(0, 1fr) 44ch; column-gap: 2ch; }`
   was `grid-template-columns: 44ch minmax(0, 1fr)`. The gap is as it was.
2. `.mascot { grid-column: 2; }` was `grid-column: 1`.
3. `.quote { grid-row: 1; grid-column: 1; align-self: start; margin-top: calc(5 * var(--lh)); }`
   was `grid-column: 2`. The other three declarations of the rule are as they were.

In the block `@media (min-width: 93.75rem)`:
4. **New:** `.mascot { justify-self: end; }`. On the sheet her middle size, in a window under
   39 rows, then ends on the sheet's last column. The large size fills its column, so the
   rule moves nothing there. The block's other three rules are as they were.

The block for the window of 39 rows: **nothing changed.**

What follows from those four, in the spec's text:
- 6.9: the table "Where she stands, and where the quote stands" and the four bullets under
  it. The quote's rows down (5, 14, 6) are as they were; only the columns changed.
- 7.1: **no number in the row table changed.** The wireframes at 1440 and 1920px are new.
- 1.7: the audit's rows "place" and "quote". She starts in column 0 below 73 columns and
  ends on the page's last column from 73; the quote starts in column 0 at every width.
- 1.2: the wording of two rows of the breakpoint table. 5.7: her CSS is 1,851 B, was 1,820.

**Decisions**
- **Swapped, not mirrored**, as Master read it. She looks to the left in the picture, so at
  the right she faces the quote. A mirrored drawing would put her hair cubes on the other
  side of her head, and the drawing is approved as it is.
  - **One reason the owner could have meant a mirrored drawing:** the owner's first choice put
    her at the left, and a mirrored drawing is the only way to keep her there and have her
    face the quote. The words "the direction reversed" answer a report about sides, so I
    read them as the sides. If the owner wanted her kept at the left, this is not it.
- **From 750px she ends on the page's last column**, at every size: she stands at the right of
  the screen, as the owner put it for the left.
- **The quote starts in column 0**, under the tagline's first letter, and keeps its rows:
  beside her face, as many rows above it as below.

**Checked by running**, on this layout
- `mascot-shots.mjs`: 20 window sizes, Chromium and Firefox, 0 checks failed.
- **The quote and she still stand on the rule, and nothing else moved:** at 360, 1440, 1920
  and 2560px her rows, her rule's row, the quote's rows, the first section's row and the
  page's row count are the numbers of UL-34 (rule on row 31 at 1440px and 51 at 1920px; first
  section on row 34 and 54; the page 67 and 73 rows). On the sheet the four sections stand
  two by two.
- `wide-shots.mjs`: five pages, ten widths, both engines, 0 failed.
- `mascot-seams.py`: 48 runs. With the guard the darkest pixel inside her is 154 or 155; her
  darkest colour is 155 and the page 14.
- `axe-targets.mjs`: the home page at four widths, 0 violations.
- `npm test`: 259 of 259, in the shared tree with Dev Lead's work in progress.

**Not verified**
- The first second was not timed again: the HTML is the same byte for byte, and four
  declarations changed. UL-34's numbers were taken with her at the left.
- WebKit, any real screen, any phone, Lighthouse.
- Not shown to fresh viewers: the owner had decided.

**Screenshots**, in `docs/design/screenshots/mascot/`: `mascot.home.{360,1440,1920}.png` and
`.full.png`; also `2560`, `1536x730`, the `.grid` and `.firefox` forms. Not chosen:
`mascot.tried-her-left.{1440,1920}.png` (UL-34, reversed by the owner),
`mascot.tried-either-side.1920.png`, `mascot.tried-under.{1440,1920}.full.png`. Three older
trial screenshots are removed: they showed what is now the specified layout.

**Next:** the review, UL-17 to UL-21, when Master says the wide layout is deployed.

**Requests for Master:**
1. **Dev Lead:** the four declarations above.
2. If the owner did mean a mirrored drawing, say so; I have not drawn one.

## 2026-12-17 23:03 · Phase 2 · UL-36: three points from the build of the band
**Done:** the three points of Dev Lead's entry of 22:52, in `docs/design/spec.md` 6.9, 5.7 and 8.
Commit: the one made right after this entry; it follows `2914398`.

1. **`aria-hidden="true"` on her 27 `pre`: into the spec.** Dev Lead's build keeps it.
   - 6.9's markup has the attribute now, with a bullet that says why.
   - I measured the prototype the way Dev Lead measured the build, Chromium's accessibility
     tree over its debugging protocol. Without the attribute: 244 nodes under the labelled
     image at 360px, 298 at 1440px, 568 at 1920px, none ignored; 56, 67 and 120 of them text
     of block characters. With it: one node under the image, no block character anywhere,
     the image and its label unchanged. Dev Lead's numbers exactly.
   - `prototypes/wide/c-home.html` has it too (`tools/gen-wide.mjs`). axe: 0 violations at
     four widths. Not tested: what a screen reader says in either case.
2. **Seams: my tool did not measure the large size at the 15 x 33px cell, and my spec said it
   did.** Dev Lead is right. Since UL-33 a window under 39 rows shows the middle size on the
   sheet, and the tool's window was 900px tall at every width, so at 2560px it measured the
   middle size. The 48 runs of UL-33, UL-34 and UL-35 were 12 of each of four windows; none
   was the large size at the larger cell.
   - `tools/mascot-seams.mjs` now has five windows: 360 x 800, 820 x 900, 1920 x 1080,
     **2560 x 1440 (large, 15 x 33)** and 2560 x 900 (middle, 15 x 33). It stops if a window
     does not show the size it is there to measure.
   - **58 runs, Chromium and Firefox: with the guard the darkest pixel inside her is 154 or
     155** (her darkest colour 155, the page 14). The large size at the larger cell: 10 runs,
     154 or 155, which is what Dev Lead measured on the build. Without the guard the page
     shows through at that cell even at a ratio of 1 (83 to 101).
   - **`--engine <list>`** as in `font-test.mjs`: `--engine webkit` runs the five windows at
     ratios 1, 2 and 3, records the engine as `playwright-webkit` and writes
     `mascot-seams.geometry.webkit.json`. `tools/mascot-seams.py` reads every
     `mascot-seams.geometry*.json` in the directory. **The WebKit path is not run:** WebKit
     does not start here; the tool then exits 3 and says so. Without `--engine` the tool does
     what the workflow already calls it for, and writes the same file name.
3. **5.7, weight:** the spec now gives the site's number first: **3,217 B more gzipped, 8,779
   to 11,996 B**, from Dev Lead's build, and says why the prototype shows less (2,787 B: its
   stylesheet is a file). My 2,783 B was the prototype's and I had called it the weight on
   the wire.

**State:** done. `npm test` 265 of 265; the band audit at 20 window sizes in both engines, 0
failed.

**Decisions:** `aria-hidden` stays, because the role does not keep Chromium from exposing the
layers, and one attribute settles it in every engine for 4 B gzipped.

**Next:** the review, UL-17 to UL-21, on the live site.

**Requests for Master:**
1. **Dev Lead, the cross-platform workflow:** after its present call, on macOS,
   `node prototypes/tools/mascot-seams.mjs <the same dir> --engine webkit` before
   `mascot-seams.py`, and treat exit 3 as a warning, as for the wordmark. The first run will
   be the first time that path runs anywhere.
2. Nothing for the owner.

## 2026-12-17 23:25 · Phase 2 · review of the build (UL-17 to UL-21): all verdicts in, one polish item for Dev Lead
**Done:** the review of the running site. Every component of spec section 4, every motion of
section 5, the hero and the character's band have a verdict below. **Nothing blocks sign-off.
One numbered discrepancy, polish.** Commit: the one made right after this entry.

**What was reviewed (UL-17).** My own build of commit `203b05a`, whose `src/` is that of
`c9d3808`, the commit that is live. Built in a scratch export, never Dev Lead's `dist/`. Every
number below was measured on that build. I did not load the live address: Master's
`check:live` covers what is deployed.

**How (UL-18)**
- **The site's own checks, run on my build, all exit 0:**
  - `shots`, Chromium and Firefox: 8 routes at 320, 360, 390, 412, 768, 1440, 1499, 1500, 1920,
    2239, 2240 and 2560px with the grid overlay, reduced motion on. 104 pages, 6,510 boxes,
    **0 off the grid**, every page on its column or sheet, the band in its place in 20 windows.
  - `shots --motion`, both engines: the intro inside its budget and every page at rest on the
    grid at full opacity, at every scroll stop. 83 checks in Chromium, 0 failed.
  - `check:browser`: page transitions, 16 of 16 pages pixel for pixel the same with JavaScript
    off, the table arrow, the hero at 360, 1440, 1920 and 2560px.
  - `size`: 2,635 B of inline script against 3,000. `guard`: 6 checks. `lighthouse`, mobile,
    home and styleguide: performance 100, accessibility 100, layout shift 0.
- **The stylesheet, rule by rule, against `prototypes/proto.css`:** 255 of 265 rules are the
  same text. The ten that differ are harmless and listed under Decisions.
- **By eye**, with the overlay: the styleguide whole at 360 and 1440px, the post at 1920px,
  the stub, blog index and 404 pages at 1440px, the home page at 360, 1440, 1920px.
- **My own probes on the build** (36 checks; the scripts are in the scratchpad, their output in
  `reports/ui-review/probe*.out`, which is not in the repo): head and titles, the skip link,
  the nav bar's three forms, the touch hit area, scramble, reveals, the page-transition
  rules, images, the contents block, the pointer and tap effect, the idle hops, reduced
  motion, the session rule, links, tab order and focus.
- **axe-core** on five pages at 360, 1440 and 1920px: 0 violations in all 15.
- **`/design-review`**, report only, on six pages: below.

**Components, spec section 4**

| | Verdict | Seen or measured |
|---|---|---|
| 4.1 Typography | pass | one family, 16px on 22px rows, weights 400 and 700; h1 to h4, blockquote, `small` as drawn |
| 4.2 Boxes and borders | pass | titled, untitled, a title cut with an ellipsis; every box on the grid |
| 4.3 Nav bar | pass | 7 rows at 320 and 359px, 5 at 360 and 519px, 3 from 520px; current page in coral brackets |
| 4.4 Links | pass | underlined coral in a sentence, `--fg` standalone; external links unmarked, same tab |
| 4.5 Buttons | pass | five states, the one-row button, the checkbox |
| 4.6 Lists | pass | markers, hanging indent, numbers right-aligned in three cells |
| 4.7 Tables | pass | heavy rules, numbers at the right; a table that scrolls has its arrow, a name and a tab stop |
| 4.8 Code | pass | titled, wrapped, and a diagram that scrolls instead |
| 4.9 Dividers | pass | |
| 4.10 Favicon | pass | SVG, 32px PNG and touch icon are linked and answer |
| 4.11 Touch targets | pass | on a touch screen each nav link's hit area is 11px taller each side; axe `target-size` 0 failures |
| 4.12 Skip link | pass | the first tab stop, in row 0, 22px tall, on the accent; goes to `#main` |
| 4.13 Contents block | pass | hidden below 1500px, shown from there, its links 44px apart |
| Styleguide samples | **discrepancy 1** | the nav bar's "active" sample shows no keyboard focus |

**Motion, spec section 5, and the hero, 6.1 to 6.8 (UL-19)**

| | Verdict | Trigger, duration, properties as measured |
|---|---|---|
| 5.1 Page transitions | pass | old page out in 120ms, new page in over 240ms after 60ms, `opacity` and `transform`; done in 305 to 329ms; the nav bar does not animate; none with reduced motion |
| 5.2 Typewriter | pass | 966.7ms from the first paint, a cover moved by `transform` |
| 5.3 Cursor | pass | shown at 966.7ms, four blinks of 1000ms, then solid; `opacity` |
| 5.4 Scramble | pass | on hover where there is hover: three animations of 240ms in single steps, `opacity`; none with reduced motion |
| 5.5 Scroll reveals | pass | at load nothing in view is hidden; on entering, 240ms, ease-out, `opacity` and `transform`; at rest no transform is left |
| 5.6 Once a session | pass | first visit `intro`, second visit in the tab `session` with nothing playing, `?intro=1` plays it again |
| 5.7 First second | pass | wordmark at rest 556 to 689ms after first paint (budget 800), tagline readable 880 to 956ms (budget 1000), both engines, four window sizes, also with the CPU slowed |
| 6.1 Wordmark | pass | the art is the prototype's, by the guard; seams below |
| 6.2 First frame | pass | with the script blocked the failsafe shows the wordmark at 601ms |
| 6.3 Script rules, T2 | pass | one `pre`, `aria-hidden`, text only; 2,635 B inline |
| 6.4 Assemble | pass | 700ms, 21 writes; 42 frames in Chromium at every size. In Firefox 40, 38, 27 and 15 frames at 360, 1440, 1920 and 2560px: it ends on time, and is less smooth at 2560px, as found before |
| 6.5 Pointer | pass | cells within 3 columns of the pointer lose quarters and gain none (6 in the double-size form); whole again inside 700ms |
| 6.6 Tap | pass | a ring that reaches 8.6 columns from the tap; at rest 566ms after it |
| 6.7 Idle | pass | three hops, 5.5, 11.8 and 18.2s after rest, and none in the 12s after |
| 6.8 Reduced motion, no script | pass | the resting frame at once, nothing running, no reaction, no hop in 7s; JavaScript off gives the same pixels |
| T3, T4 | pass | every animation named above moves `opacity` or `transform` only; with reduced motion none runs |

**The character's band (6.9, 7.1): pass.** In her place in 20 windows in both engines; the
build guard holds her art, colours, words and label; Dev Lead's 0 pixels against my
screenshots stands, and my probes found nothing more. **Pages (7.1 to 7.5): pass.**

**Seams on the built site (UL-20): none.** The built wordmark in its narrow, wide and
double-size forms, at rest, at ratios 1, 1.25, 1.5, 1.75 and 2 in both engines and 2.625,
2.75, 3 and 3.5 in Chromium, at both cells: 48 runs. **With the guard as built the darkest
pixel inside it is its own colour, 230 or 231 of 255, in every run.** Without the guard the
page shows through at every fractional ratio (down to 14). Screenshots of the wide form at
each ratio and the table: `docs/design/screenshots/built/`. No `canvas` fallback is needed.

**`/design-review`** (report only; its fix loop and its outside voices were not run)
- **Design score A-, AI slop score A.** Its detector found no slop on six pages; its two
  advisory rows are the one type size, which is this design's first rule.
- Its three findings: placeholder copy on the live page (medium, content); discrepancy 1
  below (polish); straight quotes and apostrophes throughout, where the font has curly ones
  (polish, content). The report is outside the repo:
  `~/.gstack/projects/personal-website-v2/designs/design-audit-20261217/design-audit-localhost.md`.

**Discrepancies for Dev Lead (UL-21)**
1. **Polish. Spec 7.2, styleguide, the nav bar's state samples.** The sample that shows the
   active state (`.nav-demo a.is-active`) keeps its `--dim` fill when it has keyboard focus
   and shows no focus at all. The rule for `.nav-demo a.is-focus, .nav-demo a:focus-visible`
   must come after the rule for `.nav-demo a.is-active`; today it comes before. The fault was
   in my prototype and the build copied it faithfully; `proto.css` and spec 7.2 are corrected.
   The real nav bar is not affected.

**Decisions:** three places where the build and the spec's words differed, and the build is
right or harmless, so the spec and `proto.css` now say what the build does:
- 7.1: the post list's second track is `minmax(0, 1fr)`, where the spec had `1fr`.
- 6.1: `.art` has `contain: layout paint` (DL-22). No pixel changes: the six prototype
  screenshots I made again with it are byte for byte the committed ones.
- 7.2: the focus rule of discrepancy 1.
The other differences of the stylesheet need nothing: font URLs with the site's base;
`h5`, `h6`, `dl`, `dd` in the heading and margin rules, which spec 4.1 asks for; `!important`
on the table arrow (UL-25); two rules that let a heading be a titled rule.

**State:** done. `npm test` 265 of 265. The prototype audits pass after the three changes.

**Not verified**
- **WebKit, any real screen, any phone.** The cross-platform workflow measures WebKit.
- What a screen reader says on any page.
- The two findings of 19:00 as the owner sees them: the assemble in Firefox at 2560px (15
  frames in a headless browser, above) and the soft horizontal edges at the 15 x 33 cell.
- Forced colours and print on the built pages; Dev Lead checked forced colours for the band.

**Next:** re-check discrepancy 1 when Dev Lead answers it. Otherwise nothing is open.

**Requests for Master:**
1. **Dev Lead:** discrepancy 1, two rules change places in `src/styles/global.css`.
2. **For the owner, when the content pass comes:** the live page still carries placeholder
   copy ("Project one", "More soon.", "Under construction."), and its quotes and apostrophes
   are straight ones. Both are content, not build.
3. The review tool offered an update of itself and I did not take it; that is the owner's.

## 2026-12-18 00:19 · Phase 2 · UL-37: the reading of 129 on Windows is two of her colours mixed, not a seam
**Done:** the one seam finding of cross-platform run 50221144398 is explained, the check now
tells a seam from a mix of her colours, and spec 6.9 "Seams" carries the rule and the
numbers. Commit: the one made right after this entry; `c6569cc` before it took the absolute
path out of my review entry, as Master asked.

**What the pixel is.** `chromium 360px at 2.625x: darkest pixel inside 129` on
`windows-latest`. **That pixel is rgb(115, 132, 148).**
- It lies at an edge of a blue line over her face, beside her pink hair. The line is
  rgb(62, 187, 238), the hair rgb(244, 132, 148).
- Its green and blue are the hair's exactly. Its red is between the line's 62 and the hair's
  244. So it is some of each colour, set channel by channel, which is what subpixel text
  rendering does at an edge. Its grey level is below both colours, and **there is no page in
  it**: the page, rgb(14, 14, 13), would have pulled its green and blue under the hair's.
- All 180 pixels of that screenshot with a grey level under 150 are of this kind, at an edge
  of a blue line. Chromium on Windows reads 130 to 144 in most other runs too, at ratios of
  1, 2 and 3 as well, where no gap between two cells can exist.
- **I reproduced it here before I had the screenshots:** with subpixel rendering forced on in
  Chromium the same check reads 137 to 139 at every ratio, only at the edges of the blue
  lines. macOS and this machine as it stands do not draw text that way and read 153 to 155.

**What changed**
- `prototypes/tools/mascot-seams.py` judges a pixel in two steps. One: is it darker than the
  limit, her darkest colour less 25, as before? Two, new: if so, is each of its channels
  inside the range of the colours that can reach it, give or take 16? Yes: her own colours
  mixed. No: the page is in it, a seam, and the run fails. In the middle of a block of one
  colour the second step allows that colour only, so there the check is stricter than it
  was.
- `docs/design/spec.md` 6.9 "Seams": the rule, the Windows pixel, the numbers of both systems.
  1.7: one sentence on the gutter check with a fallback font (below). 8: the new files.
- `docs/design/screenshots/mascot/mascot-seams.results.txt` made again with the tool as it is;
  `mascot-seams.windows-run-50221144398.results.txt` and
  `mascot-seams.macos-run-50221144398.results.txt`: that run's screenshots judged by it.

**Checked by running**

| Screenshots | With the guard | Without the guard |
|---|---|---|
| Windows, the job's 48 runs | **pass, all 48.** Chromium 129 to 155, one pixel under the limit, none with the page in it; Firefox 154 or 155 | the page shows in 8 runs of each engine |
| macOS, the job's 48 runs | pass, all 48: 153 to 155 | the page shows in 5 runs of each engine |
| this machine, 58 runs | pass, all 58: 154 or 155 | the page shows in all 36 runs at a fractional ratio |
| this machine, subpixel rendering forced on, 15 runs | pass: 137 to 139; with the limit raised to 150 the 90 to 1,787 edge pixels of a run are all judged her own colours | the page shows at 1.25, 1.5 and 2.625 |

So the check still fails where there is a seam, on every system, and no longer fails where
there is none. `npm test`: 265 of 265.

**Decisions**
- **Nothing is cured in the art or the guard.** There is no seam. An edge pixel that holds two
  neighbouring colours is how Windows draws all text; one such pixel is a third of a device
  pixel of tint.
- **The limit stays her darkest colour less 25.** I did not lower it to let 129 through: a
  number bent to one screenshot would be wrong on the next. The second step asks the
  question the limit stood in for: is the page in the pixel?
- **Give or take 16** on a channel: this machine's mixes are within 1 of the range and
  Windows' within 0, and a seam of a fifth of a pixel moves the hair's red by 46.
- **1.7, the gutter on a fallback font:** a gutter is judged with the limits of 2.4 there,
  within 0.25px of one character, as Dev Lead does in DL-39. On Menlo and Consolas the cell
  is up to 0.01px off 10px, so a gutter of exactly one character measures a hair under it.

**State:** done. Nothing is open for UI Lead but the re-check of discrepancy 1 when Dev Lead
answers it.

**Not verified:** the tool's `--engine webkit` path, still not run anywhere. A real Windows
screen: the finding is from GitHub's machine and its headless Chromium.

**Next:** re-check discrepancy 1 of the review when DL-39 is in.

**Requests for Master:**
1. **Dev Lead:** `mascot-seams.py` keeps its arguments and its exit codes, so the workflow's
   call stands. Its output changed: two numbers in the brackets, `note` lines for mixed
   pixels, and the FAIL line's wording. Nothing in `scripts/` or the workflows reads that
   text. With this tool the Windows job passes on the same screenshots.
2. Nothing for the owner.

## 2026-12-18 05:24 · after sign-off · handoff
**Done:** the first pass is signed off (owner, Q40) and nothing is open for UI Lead. This entry
is for a UI Lead who starts with no memory of the work. Read it, then `docs/design/spec.md`
from its first page to the end of its header table. Commit: the one made right after this
entry; with it `prototypes/tools/review/` (my review scripts, until now only in a scratch
folder) and one paragraph at the top of the spec.
- **Discrepancy 1 of the review is closed.** Re-checked on a build of `7206c96`: the
  styleguide's "active" nav sample shows keyboard focus (Dev Lead's `044c08b`). The four
  review probes run from the repo give 77 checks, 0 failed, on that build.

**State:** the site is live and signed off. The character's band, the wide-screen layout,
the wordmark and the pointer effect are as the owner kept them (Q28, Q29, Q30, Q39).

### 1. Where design stands, and what is the authority for what

| Thing | What it is now | Authority for |
|---|---|---|
| `docs/design/spec.md` | the design system and every page, with the measurements behind each rule. Its header table lists every amendment by item (UL-1 to UL-37) | **the design's rules**: tokens, metrics, components, motion, layouts, copy that is fixed (the quote, the credit, her screen-reader text) |
| `docs/design/mascot.md` | the record of the tests behind the character: 37 fresh viewers, the colourings and arrangements not chosen | nothing. It is evidence |
| `prototypes/proto.css` | the stylesheet the spec was measured on | until DL-40 lands, the reference when prose and CSS disagree. After it, the site's `src/styles/global.css` is what is real |
| `prototypes/*.html`, `prototypes/wide/` | the pages the tools measure: `index.html` (styleguide), `wide/c-home.html` (**the home page, at every width**), `wide/c-post*.html`, `font-test*.html`, `intro-test.html`, `pointer-test.html`. `wide/c-*.html` are written by `tools/gen-wide.mjs` from `wide/src/`; edit the sources | nothing after DL-40 |
| `prototypes/art/`, `prototypes/fonts/` | the originals of the art and the two font files | fonts and art **until DL-40**; then `src/art/` and `public/fonts/` are |
| `docs/design/screenshots/` | the evidence spec section 8 lists | |

**P13 and DL-40.** Dev Lead is removing the source guard and pointing the build guard at
`src/`. From then on nothing keeps `prototypes/` equal to the site. At sign-off they were
equal: fonts and art byte for byte (the guards), the stylesheet in 255 of 265 rules, and the
ten that differ are named in my entry of 2026-12-17 23:25.

**So a design change from now on goes like this:**
1. **Write it into `spec.md` first**, as numbers, tokens and literal text, with a row in the
   header table. Dev Lead builds from the spec.
2. **Try it on a copy of the site, not on the prototype.** Section 2 below has the scratch
   export. Change the copy's `src/`, build it, measure it with the site's own scripts and
   the review probes. The repo's `src/` is never touched.
3. If the prototype is the handier place to try a shape, **bring it in step first**:
   `python prototypes/tools/review/css-compare.py prototypes/proto.css src/styles/global.css`,
   and `cmp` the art files against `src/art/`.
4. **New or changed art:** make it with the tools (`gen-wordmark*.py`, `gen-mascot.py`) into a
   folder under `docs/design/`, say so in the log, and Dev Lead copies it into `src/art/`.
   Writing it into `prototypes/art/` no longer reaches the site.
5. A patch of what the scratch copy changed is good evidence: keep it under
   `docs/design/screenshots/`, as `wide/scratch-copy.36ac2ee.patch` was.

### 2. Working setup, exactly

**Python.** One virtual environment in the session's scratch folder:
`python3 -m venv <scratch>/venv && <scratch>/venv/bin/pip install -r prototypes/tools/requirements-mascot.txt`
(Pillow and numpy; `requirements.txt` is Pillow alone and is covered). `requirements-fonts.txt`
(fonttools, brotli) is for `build-fonts.py` only and was not installed: the fonts were not
rebuilt in Phase 2. **Run Python with `-B`**, so no cache is written into the repo.

**Node tools** need the repo's `npm ci` and `npx playwright install chromium firefox`. Run them
from the repo root.

| Tool, in `prototypes/tools/` | Run | Writes |
|---|---|---|
| `gen-wide.mjs` | `node prototypes/tools/gen-wide.mjs` | `wide/c-*.html` and `wide/index.html` from `wide/src/` and the art files |
| `gen-wordmark.py`, `gen-wordmark-xl.py` | `<out-dir>` | the wordmark's three forms and their hop frames |
| `gen-mascot.py` | `<picture> <out-dir>`; needs Pillow and numpy | her 27 art files. The picture is the owner's, outside the repo; the Master brief names it |
| `gen-runs.py` | `> prototypes/runs.css` | the border runs |
| `build-fonts.py` | `<source-dir> <out-dir>`; needs fonttools | the two woff2 files |
| `shots.mjs` | `<prototypes dir> <out dir>` | `proto.*.png` of the styleguide prototype, and the grid audit |
| `wide-shots.mjs` | `<out dir> [--audit-only] [--engine chromium\\|firefox]` | `wide.c.*.png`, and the audit of the sheet |
| `mascot-shots.mjs` | the same arguments | `mascot.home.*`, `mascot.figure.*`, and the band's audit in 20 windows |
| `mascot-seams.mjs`, then `mascot-seams.py` | `<out dir> [--engine <list>]`; then `<that dir> [--margin n] > results.txt` | PNG pairs and a geometry file; then the seam table. The py also judges any capture in the same format: `review/built-wordmark-seams.mjs` makes one of the built wordmark |
| `font-test.mjs`, `font-test-webkit.py`, `analyze-joins.py`, `seam-sheet.py` | `<prototypes dir> <out dir> [--wide \\| --forced-colors \\| --engine <list>]`; then `<dir>` | the join and seam test of the wordmark and borders: screenshots, `font-test.results.txt`, `seam-proof*.png` |
| `intro-test.mjs`, `rest-test.mjs`, `axe-targets.mjs` | `<prototypes dir> <out dir>` | `intro-test.results.txt`, `rest-test.results.txt`, `axe.results.txt` |
| `pointer-test.mjs`, then `pointer-ink.py` | `<out dir>`; then `<that dir>` | the pointer effect drawn five ways, and its ink counts |
| `contrast.py` | no argument | every contrast pair the spec quotes |
| `review/probe-site-1.mjs` to `-4.mjs` | `<base url of a served build>` | one line a check: ok or FAIL. 36, 17, 8 and 16 checks |
| `review/css-compare.py` | `<first.css> <second.css>` | the rules that differ |
| `review/first-second.mjs`, `review/rows.mjs` | `<a COPY of the prototypes dir>` | the first second and the rows of the home page, with and without the band |
| `review/lcd-capture.mjs`, `review/where-dark.py` | `<out dir> lcd`; `<dir> <part of a file name>` | her figure with subpixel rendering forced on, and what its dark pixels are made of (UL-37) |
| `review/ax-tree.mjs`, `review/gen-home-wireframes.py`, `review/beside-source.py` | see their first lines | the accessibility-tree count of UL-36; the wireframes of spec 7.1; her sizes beside the picture |

**Building the site without touching `src/` or Dev Lead's `dist/`:**
```
mkdir <scratch>/rev
git archive HEAD -- . ':(exclude)docs/design/screenshots' | tar -x -C <scratch>/rev
ln -s <repo>/node_modules <scratch>/rev/node_modules
cd <scratch>/rev && npx astro build --force          # into <scratch>/rev/dist
```
- `astro build --outDir` onto `/tmp` fails (a rename across devices): build inside the export.
- The site's scripts, run from inside the export, measure that build: `node scripts/screenshots.mjs`,
  `--browser firefox`, `--motion`, `node scripts/browser-check.mjs`, `js-size.mjs`, `guard.mjs`,
  `lighthouse.mjs`. Give them `--out <repo>/reports/ui-review/...`: `reports/` is git-ignored
  and is not under the scratch folder's quota. The whole set takes about 25 minutes; run it in
  the background.
- To serve it for the probes: `ln -s <scratch>/rev/dist <dir>/personal-website-v2`, then
  `python3 -m http.server 4399 --bind 127.0.0.1` in `<dir>`. The base url is
  `http://127.0.0.1:4399/personal-website-v2`. Stop the python process by its id when done.

**Scratch files.** The scratch folder belongs to the session and is under `/tmp`: a new session
gets an empty one and a reboot clears it. **Count on nothing in it.** What mattered is in the
repo now (`prototypes/tools/review/`). Two things are not, on purpose:
- **Her sizes beside the picture.** They contain the picture, so they may not be committed.
  `review/beside-source.py` makes them again from the picture and
  `docs/design/screenshots/mascot/mascot.figure.*.png`.
- The outputs of the review, in `reports/ui-review/` in the repo's ignored folder, and the
  design-review report in gstack's folder for this project under `~/.gstack/`. Both are
  results, not sources; the numbers are in my entry of 23:25.

### 3. Traps I hit, and how to avoid each

1. **The scratch folder has a quota.** When a command answers "Disk quota used up" it still
   ran; only its output was lost. Send logs and big outputs to the repo's `reports/`.
2. **A tool that measures the wrong window.** After the sheet learned to keep her middle size
   in a short window, `mascot-seams.mjs`, with its 900px window, measured the middle size at
   2560px for three rounds while my spec said "large". Dev Lead found it. **Whenever a rule
   reads the window, make each tool say which state its window must show, and stop if it does
   not.** `mascot-seams.mjs` now does.
3. **A run cut short leaves new screenshots beside an old geometry file**, and the analysis
   then reports seams that are not there. Let a capture finish, or empty its folder first.
   Give long runs a long timeout and the background.
4. **WebKit does not start here** (Playwright's build needs libraries this system lacks).
   `font-test-webkit.py` drives the system's WebKitGTK for the wordmark's tests. For
   everything else the cross-platform workflow on GitHub's macOS is the WebKit check: it now
   runs `mascot-seams.mjs --engine webkit` too, 15 runs, inside the limits (Master's log).
5. **A grey level is not a seam.** Windows mixes two neighbouring colours channel by channel at
   an edge, and the mix can be darker than both. `mascot-seams.py` asks whether the page is
   in the pixel (spec 6.9, UL-37). Do not answer such a finding by moving a limit.
6. **Fresh viewers are not blank.** A subagent started in this repo sees the git status and
   the last commit subjects. Commit first, word that commit plainly, keep the screenshot
   outside the repo under a neutral name, and ask each viewer what its context told it.
7. **Probing motion:** `effect.getTiming().easing` is the effect's, not the keyframes'; read
   `getKeyframes()[n].easing`. CSS gives `120ms` back as `.12s`. With JavaScript off the
   typewriter and the cursor still run, so compare pages with reduced motion on both sides.
   A visually hidden checkbox shows its focus on the label beside it.
8. **Never write an absolute path under the home directory, or the picture's path, into a
   committed file.** The repo is public. Before a commit, search `docs/design`,
   `docs/logs/ui-lead.md` and `prototypes` for the home directory's path and for the
   picture's file name.
9. **Add paths by name and look at `git status` first.** `git add prototypes` once took a
   Python cache file with it. Never `git stash` here: three sessions share the tree.
10. **The harness refuses `rm -r` on a path built from shell variables.** Write the path out.
11. **`/design-review` wants to fix and commit.** Run it report-only: `src/` is Dev Lead's. It
    also offers to update itself; that is the owner's to accept.
12. **The owner's words beat a clever arrangement.** I built the quote either side of her,
    which tested well, and the owner chose a plain left and right. Show the literal reading
    of a request beside any other.

### 4. Still unverified

- **A real Windows screen, an Android phone.** The owner checked Safari on iPhone and Mac
  (Q41); Windows is known from GitHub's machines only.
- **What a screen reader says**, on any page. The tree was read, not a reader.
- The assemble in Firefox at 2560px on a real screen (15 frames in a headless browser; it
  ends on time), and the soft horizontal edges of half blocks at the 15 x 33px cell there.
- Her band in a window under 28 rows at the larger cell (2560 x 1080 with browser bars): her
  eyes are below the first screen even at the middle size.
- Forced colours on the built pages other than her band; print (out of scope so far).
- The final arrangement, she at the right, was never shown to fresh viewers; the owner chose
  it and kept it live (Q39). No recognition test was ever run with people.
- `review/first-second.mjs` times loads from files. The site's motion mode and Lighthouse are
  the measures that count.

### 5. Ideas set aside

- **A 2px text stroke as the seam guard** instead of eight shadows. In a scratch copy it gave
  the double-size assemble 19 to 33 frames in Firefox at 2560px against 8 to 12, with 0 seams
  in 42 runs. Not adopted: the shadows are measured everywhere. If the owner finds the
  assemble stutters, measure the stroke in full and bring it as a spec change.
- **The character on the 404 page.** Her face suits it. Never asked for.
- **A skin tone for her lower face in the small size.** Every viewer read the pale band as a
  mask there. It is the picture's and the owner approved the drawing, so it stayed.
- **A mirrored drawing.** Not drawn: her hair cubes would change sides.
- **Her large size cut to 28 rows**, so that she and her rule fit a 1080px screen whole.
- **The pointer effect's reach.** 4 columns, 8 in the double-size form, as the owner kept it
  (Q29). Nothing is pending; a wider or narrower reach is one constant (spec 6.5).
- The `canvas` fallback for the wordmark: not needed, there is no seam on any system measured.

### 6. What the content pass will need from design

- **Pages that are stubs today need layouts.** About, Projects and Contact are one line and a
  button (spec 7.3). Real ones need a place in section 7: what stands in the right column on
  the sheet beside prose, whether projects stand two by two, how Contact lists its ways.
- **The home page holds no link inside a sentence** (3.3), so that the cursor stays its one
  coral thing. Real copy there puts each link on a line of its own.
- **The tagline's length is a budget.** It types one character every thirtieth of a second
  and must be readable inside 1000ms: 29 characters today, 30 at most. A longer line means
  a faster pace or a new budget (5.2, 5.7).
- **Limits that copy must fit:** 30 columns at 320px for every label; a box title is cut with
  an ellipsis; a code block's title at 24 characters; the home page shows 3 posts and 4
  projects and then a link to all (7.1). A section with nothing in it is left out.
- **Quotes and apostrophes are straight ones today**; the font has the curly ones. One
  decision for the whole site, not line by line.
- **Italics load a second font file.** Fine in a post; keep them off the home page.
- **Images** go in `figure.media` with their size and alt text; 30 rows tall at most (1.6).
- **Fixed copy, approved by the owner:** the quote and "— Me" (Q37), the credit line (Q38),
  her screen-reader text. Placeholder copy to replace: "Project one", "Project two", "More
  soon.", "Under construction.", "Ways to reach me are coming soon."
- On the sheet two sections of a row are seldom the same height. With real copy, look at the
  home page again at 1920px: her band is 32 rows and the rows under it will be uneven.

**Decisions:** the review scripts went into `prototypes/tools/review/` so that they outlast the
session; their four checks that had judged wrongly are corrected there, and all four pass on
a build of `7206c96`.

**Next:** nothing is open. A new UI Lead starts from Master's brief and this entry.

**Requests for Master:** none.

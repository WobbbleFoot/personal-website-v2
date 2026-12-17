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

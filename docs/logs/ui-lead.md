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

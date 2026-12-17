# Design spec

The design system for WobbbleFoot's personal site. **Final** as of 2026-12-16: the owner chose
JetBrains Mono, the coral accent and a single dark theme. Dev Lead builds from this file alone.
`prototypes/proto.css` is the reference implementation: where prose and CSS disagree, tell UI Lead
and take the CSS. Every measurement below was taken from the prototype on 2026-12-16 with the
tools in `prototypes/tools/`.

**Answers to Dev Lead's questions:** code colours in 4.8, table alignment in 4.7, favicon in 4.10,
touch targets in 4.11, the skip link in 4.12, the 404 page in 7.5. There is no theme toggle and no
light theme (3.4).

## 0. Direction

From `/design-consultation`, run with the closed decisions as constraints.

- **One sentence:** a terminal's discipline in the dark, where the only thing out of place is
  the name, which wobbles.
- **Aesthetic:** utilitarian and minimal. Type and box-drawing do all the work. No gradients, no
  rounded corners, no glow, no icons, no drop shadows.
- **Layout:** grid-disciplined, one column, left-aligned. Nothing is centred but the column itself.
- **Colour:** restrained. One near-black, one off-white, two greys, one accent in five named places.
- **Motion:** state changes are instant, like a terminal. The authored moments are the hero, the
  typewriter line and page transitions.
- **Safe choices:** an 80-column measure, underlined links, a plain nav bar, a familiar typeface.
- **Deliberate risks:**
  1. Borders are real box-drawing text, not CSS borders. Both prior-art projects draw CSS lines
     through the middle of cells. Ours are glyphs, so a border has the weight and texture of the
     type. Cost: a border technique to maintain (1.5).
  2. The font file's em is redefined so that 16px text gives a cell of exactly 10 x 22 px. Cost:
     the file must be built by our script and shipped untouched (2.2).
  3. The three b's of the wordmark hop at idle. It is the one playful thing on the site. Cost:
     about 2.5 KB of script (6).

## 1. Grid metrics

### 1.1 The cell

| Token | Value | In pixels |
|---|---|---|
| `--fs` | `1rem` | font size 16px |
| `--lh` | `1.375rem` | line-height 22px |
| one cell | `1ch` x `var(--lh)` | **10px x 22px** |

- The font file is built so one character is exactly 0.625 em wide (2.2). 0.625 x 16px = 10px.
  A solid block `█` is exactly 22px tall, the font's ascent 17px and its descent 5px.
- Set `font: var(--w-regular) var(--fs) / var(--lh) var(--font)` on `body`. **Never set a font
  size on the root**: `rem` and `--lh` depend on the root staying at the browser's 16px.
- The cell is whole device pixels at 100, 150, 200 and 300 % display scaling. At 125 and 175 %
  it is not (12.5 and 17.5 px wide); see the note in 6.1.
- Use `1ch` for every width and `var(--lh)` for every height, margin and padding. Do not use the
  `lh` unit (see 1.8) or raw px.
- Also on `body`: `font-variant-ligatures: none; font-kerning: none; font-optical-sizing: none;
  font-synthesis: none; tab-size: 4; overflow-wrap: break-word`.
- On the root: `-webkit-text-size-adjust: 100%; text-size-adjust: 100%`, or iOS inflates text in
  landscape and breaks the grid.
- Never: `letter-spacing`, `word-spacing`, `text-align: justify` or `center`, a second font
  size, `hyphens: auto`.

### 1.2 The column

`body` is the one page column. Everything is a child of it.

```css
body { margin: 0 auto; padding: var(--lh) 0; width: min(80ch, 100% - 2ch); }      /* fallback */
@supports (width: round(down, 1px, 1px)) {
  body {
    width: min(80ch, round(down, 100% - 2ch, 1ch));
    margin-left: round(down, calc((100% - min(80ch, round(down, 100% - 2ch, 1ch))) / 2), 1ch);
    margin-right: 0;
  }
}
```

| Viewport | Columns | Column width | Left margin | Right margin |
|---|---|---|---|---|
| 320px (smallest supported) | 30 | 300px | 1ch (10px) | 1ch (10px) |
| 360px | 34 | 340px | 1ch (10px) | 1ch (10px) |
| 768px | 74 | 740px | 1ch (10px) | 18px |
| 1440px | 80 | 800px | 32ch (320px) | 32ch (320px) |

All four rows were measured in the prototype.

- **Narrowing rule:** the column is 80 characters wide whenever the viewport is at least 82
  characters (820px). Below that it loses one whole character for every 10px, keeping a gutter
  of at least 1ch on each side. The left margin is always a whole number of characters, so the
  column starts on a whole pixel; the right margin takes what is left over (under 1ch more).
- **Breakpoints** are column counts written in rem (1ch = 0.625rem). There are exactly three,
  all `min-width`, smallest layout first:

| Media query | Viewport | Columns | What changes |
|---|---|---|---|
| `(min-width: 22.5rem)` | 360px | 34 | nav links fit on one row (4.3); the narrow wordmark stops borrowing the gutters (6.1) |
| `(min-width: 32.5rem)` | 520px | 50 | nav bar becomes a single row (4.3) |
| `(min-width: 46.875rem)` | 750px | 73 | hero uses the wide wordmark (6.1) |

- Every component must fit in **30 columns** (a 320px viewport, which WCAG reflow requires).
- The measure for prose (`p`, `ul`, `ol`, `blockquote`) is `--measure: 72ch`. Boxes, code blocks,
  tables, dividers and the hero may use all 80.

### 1.3 Vertical rhythm

All spacing is space **above**, in whole rows, set by the flow rule. No element has a bottom margin.

```css
.flow > * + * { margin-top: var(--lh); }
.flow > * + :is(h1, h2, h3), .flow > * + section { margin-top: calc(2 * var(--lh)); }
.flow > :is(h3, h4) + * { margin-top: 0; }
```

| Between | Blank rows |
|---|---|
| top of page and nav; last element and bottom of page | 1 (`body` padding) |
| any two blocks | 1 |
| anything and a following `h1`, `h2`, `h3` or `section` | 2 |
| `h3` or `h4` and the block after it | 0 |
| rows inside a box, above and below its content | 0 (the border row is the padding) |
| list items | 0 |

`body`, `main`, each `section`, `.box-in`, `blockquote` and the footer are flow containers.

### 1.4 Tokens

```css
:root {
  color-scheme: dark;
  --bg: #0e0e0d;
  --fg: #e9e7e0;
  --dim: #a09e96;
  --faint: #6e6c66;
  --accent: #ff7f6e;
  --rule: var(--dim);
  --grid-line: rgb(255 255 255 / 0.18);
  --font: "JetBrains Mono WF", "WF Fallback Menlo", "WF Fallback Consolas", "WF Fallback DejaVu",
          "WF Fallback Liberation", monospace;
  --fs: 1rem;
  --lh: 1.375rem;
  --w-regular: 400;
  --w-bold: 700;
  --measure: 72ch;
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
}
```

Plus the six run tokens in 1.5. There are no other design tokens.

### 1.5 Borders

**Borders are box-drawing characters, drawn as generated text and clipped to size.** No element in
the system has a CSS `border` or `box-shadow`, and `outline` is used only for focus (4.4).

**The runs.** `prototypes/runs.css` (generated by `tools/gen-runs.py`, 6.6 KB raw, 204 bytes
gzipped) defines six strings. Copy the file as it is.

| Token | Content |
|---|---|
| `--run-h` | 200 x `─` |
| `--run-h-heavy` | 200 x `━` |
| `--run-h-double` | 200 x `═` |
| `--run-h-dash` | 200 x `┄` |
| `--run-v` | 400 x (`│` + newline) |
| `--run-v-dash` | 400 x (`┆` + newline) |

**A piece** is a pseudo-element with `position: absolute; white-space: pre; pointer-events: none;
color: var(--rule)`, whose `content` is corner characters joined to runs. Its box is pinned to the
edges of the component with `inset` and it has `overflow: hidden`, so the run is cut off wherever
the component ends. The component itself has `position: relative; overflow: hidden`.

**Known height: one element, two pieces.** For the nav bar and buttons, whose row count is fixed.

```css
.btn::before { content: "┌" var(--run-h) "\A│\A└" var(--run-h);
               top: 0; left: 0; bottom: 0; right: calc(1ch - 2px); overflow: hidden; }
.btn::after  { content: "┐\A│\A┘"; top: 0; right: 0; }
```

**Unknown height: two elements, four pieces.** For boxes and code blocks. The outer element is
`.box`, the inner is `.box-in` (for code: `pre` and its `code`). The inner element is not
positioned, so its pieces are placed against the outer one.

```css
.box::before { content: "┌" var(--run-h) "\A" var(--run-v);       /* top edge + left edge  */
               inset: 0 calc(1ch - 2px) calc(var(--lh) - 2px) 0; overflow: hidden; }
.box::after  { content: var(--run-v) var(--run-h) "┘";            /* right edge + bottom   */
               inset: calc(var(--lh) - 2px) 0 0 calc(1ch - 2px); overflow: hidden;
               display: flex; justify-content: flex-end; align-items: flex-end; text-align: right; }
.box-in::before { content: "┐"; top: 0; right: 0; }
.box-in::after  { content: "└"; bottom: 0; left: 0; }
```

The second piece is anchored bottom right: as a flex container with both axes at `flex-end`, its
oversized text overflows up and to the left, where it is clipped.

**Why corners and junctions connect.**
1. Every piece is the same font, size and line-height as the text, so a border character sits in a
   cell exactly like a letter. The grid audit in 1.7 measures this.
2. In the font, `│` is 25.3px tall against a 22px row, and `─` overshoots its 10px cell by 0.33px
   on each side, so neighbouring glyphs overlap instead of abutting. Section 2.3 has the pixel
   measurements in three engines.
3. Where a clipped run meets a corner glyph, the long pieces extend **2px into the corner cell**
   (the `- 2px` above). The overlap lies under the corner glyph's own arm, so it is invisible, and
   it removes a hairline seam Chromium shows when a clipped glyph ends exactly on the cell edge.
4. Junctions (`├ ┤` in the multi-row nav) are characters inside the same string as the runs they
   join, so they are placed by the same text layout.

**Rules.**
- Padding of a framed component is `var(--lh) 2ch`: one row top and bottom for the border, one
  column each side for the border plus one column of inner gutter.
- Every `content` is declared twice, the second time with empty alt text, so screen readers skip
  it: `content: "┐"; content: "┐" / "";`. Browsers without the alt syntax keep the first line.
- Border colour is `--rule`. Interactive frames (buttons) use `--fg`.
- A piece never animates and never receives pointer events.
- Limits: 200 columns wide, 400 rows (8800px) tall. Beyond 400 rows a box loses its side borders.
- Rounded corners, double-line boxes and heavy boxes are not part of the system. Heavy and double
  runs are used for horizontal rules only (4.1, 4.7).

### 1.6 Images and media

An image is as wide as its container and its box is rounded **up** to whole rows. The image keeps
its aspect ratio, pinned top left; the spare space, less than one row, is below it.

```css
.media { container-type: inline-size; }
.media > img { display: block; width: 100%; height: auto; }                 /* fallback */
@supports (height: round(up, 1px, 1px)) {
  .media > img { height: round(up, calc(100cqi / var(--ar)), var(--lh));
                 object-fit: contain; object-position: left top; }
}
```

- Markup: `<figure class="media" style="--ar: calc(640 / 370)"><img width="640" height="370" ...></figure>`.
  `--ar` is intrinsic width over height, written by the component from the image's own size.
- A 640 x 370 image in the 80-column layout gets an 800 x 484px box (22 rows).
- `video`, `iframe` and `canvas` use the same rule.
- A `figcaption` is `--dim` text one row below (normal flow spacing).
- Markdown images need this wrapper and `--ar`; the scaffold's default markup has neither.

### 1.7 Grid overlay and audit

The styleguide's overlay is a pseudo-element on `body`, one line per cell edge:

```css
body { position: relative; }
body.show-grid::after {
  content: ""; position: absolute; inset: 0; z-index: 10; pointer-events: none;
  background-image: linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
                    linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
  background-size: 1ch var(--lh);
}
```

The toggle is a one-row button (4.5), `[ ] grid overlay` / `[x] grid overlay`, that sets the class.

`tools/shots.mjs` also audits the grid: every block-level box must start on a whole column and row
and be a whole number of rows tall. Result for the prototype: **144 boxes, 0 off grid**, at 320,
360, 768 and 1440px in Chromium and at 360 and 1440px in Firefox; and 145 boxes, 0 off grid,
with the skip link focused at 360 and 1440px.

The audit skips elements that are clipped to nothing: `.vh` and its descendants, and
`.skip-link:not(:focus)` (4.12). It also skips inline boxes, `tr`, `thead`, `tbody` and `img`,
and allows a pressed button (`.btn:active`) to sit 1px low. Dev Lead's port should have the same
exemptions and no others.

### 1.8 Newer CSS the design relies on

Support read from MDN browser-compat-data on 2026-12-16.

| Feature | Used for | Chrome | Firefox | Safari | Without it |
|---|---|---|---|---|---|
| `round()` | column width, image height | 125 | 118 | 15.4 | `@supports` fallbacks in 1.2 and 1.6: the column may end on a part character, an image may end between rows. Nothing overlaps. |
| `cqi` units, `container-type` | image height | 105 | 110 | 16 | same fallback as `round()` |
| `content` alt text (`/ ""`) | hiding borders from screen readers | 77 | 128 | 17.4 | first `content` line applies; a screen reader may read border characters |
| `@media (scripting: enabled)` | hiding the wordmark until it assembles (6.2) | 120 | 113 | 17 | the finished wordmark shows for a moment before it assembles |
| `ch` unit, `text-shadow` | everything; seam guard (6.1) | all | all | all | none needed |

Motion features are in section 5. Not used, on purpose: the `lh` unit (Chrome 109, Firefox 120,
Safari 16.4). `var(--lh)` does the same job everywhere and keeps one source for the row height.

## 2. Font

### 2.1 JetBrains Mono

| | |
|---|---|
| Family and version | JetBrains Mono 2.304, variable |
| Licence | SIL OFL 1.1, no reserved font name. Self-hosting, subsetting and modifying are allowed. The licence text, `prototypes/fonts/OFL-JetBrainsMono.txt`, must ship beside the font files. |
| Files | `prototypes/fonts/jetbrains-mono-wf.woff2` (upright), `prototypes/fonts/jetbrains-mono-italic-wf.woff2` (italic) |
| Size | 16,688 bytes + 18,124 bytes |
| Weights | 400 to 700 as a variable axis in each file. The design uses 400 and 700 only. |
| Characters | 401 |
| Box drawing U+2500-257F | 128 of 128 |
| Block elements U+2580-259F | 32 of 32 |
| CSS family name | `"JetBrains Mono WF"` |

### 2.2 How the subset is built

`prototypes/tools/build-fonts.py` (fonttools). For each file it:
1. narrows the weight axis to 400-700,
2. keeps Basic Latin, Latin-1, general punctuation, arrows, Box Drawing, Block Elements and a few
   symbols (the list is `UNICODES` in the script),
3. drops hinting and OpenType layout features,
4. **redefines the em from 1000 to 960 units without scaling the outlines**, and writes woff2.

Step 4 is what puts the site on whole pixels. Every glyph is 600 units wide, so one character is
600/960 = 0.625 em: 10px at 16px. A block is 1320 units tall: 22px. With the font's original em
the same cell needs a font size of 16.667px, which WebKitGTK rounds, giving a 9.994px cell.
Measured with the rebuilt file: 10 x 22 px exactly in Chromium, Firefox and WebKit.

Not in the font: U+2011, U+2012, U+2015.

**Characters the design may use:** ASCII, Latin-1, `– — ‘ ’ “ ” • …`, the arrows `← ↑ → ↓`,
Box Drawing, Block Elements.

Copy the two woff2 files into the site unchanged. **Do not let the build subset, optimise or
re-encode them**, and do not install the font from npm or a font provider: an unmodified JetBrains
Mono gives a 9.6px cell at 16px and every measurement in this spec is then wrong.

### 2.3 Join test

Page: `prototypes/font-test.html`. It draws a 24 x 6 lattice of `┌ ┬ ┐ ├ ┼ ┤ └ ┴ ┘` (a line through
every cell edge) in black on white. `tools/analyze-joins.py` walks every line pixel by pixel and
reports the worst step minus the typical step: 0 is a perfect join, 255 a line cut through.

| Run | Gap in vertical lines | Gap in horizontal lines | Cell |
|---|---|---|---|
| Chromium 160, 1x | 0 | 0 | 10 x 22 |
| Chromium 160, 1.5x | 0 | 0 | 10 x 22 |
| Chromium 160, 2x | 0 | 0 | 10 x 22 |
| Firefox 162, 1x | 19 | 13 | 10 x 22 |
| Firefox 162, 1.5x | 0 | 0 | 10 x 22 |
| Firefox 162, 2x | 0 | 0 | 10 x 22 |
| WebKitGTK 2.54.5, 1x | 19 | 13 | 10 x 22 |
| WebKitGTK 2.54.5, zoom 1.5 | 0 | 0 | 10 x 22 |
| WebKitGTK 2.54.5, zoom 2 | 0 | 0 | 10 x 22 |

- **No gaps:** no line is cut in any run. **No visible overlaps:** borders are one opaque colour,
  so the overlap that makes the join cannot be seen.
- The 19 and 13 in Firefox and WebKit at 1x are a ripple of about 7 % in the darkness of the
  1.67px-wide lines where glyphs overlap. The lines are continuous; it cannot be seen at normal size.
- **How WebKit was tested.** The WebKit here is the system WebKitGTK, driven headless. It can
  only run at a device pixel ratio of 1. Its 1.5 and 2 rows use CSS `zoom` at ratio 1, which
  produces the same glyph sizes and cell geometry in device pixels as a 1.5x or 2x screen but is
  not the same code path. Chromium and Firefox rows are real device pixel ratios.
- **Not tested:** Safari on macOS or iOS (Apple's text rasteriser). UI Lead checks it in Phase 2.
- Raw numbers: `docs/design/screenshots/font-test.results.txt`. Screenshots:
  `font-test.chromium.{1,1.5,2}x.png`, `font-test.firefox.{1,1.5,2}x.png` and
  `font-test.webkit.*.png` (one per test block), all in `docs/design/screenshots/`.

Block art (the wordmark) has its own test and treatment in 6.1.

### 2.4 Loading and the fallback stack

```html
<link rel="preload" href="…/jetbrains-mono-wf.woff2" as="font" type="font/woff2" crossorigin>
```
```css
@font-face { font-family: "JetBrains Mono WF"; src: url("…/jetbrains-mono-wf.woff2") format("woff2");
             font-weight: 400 700; font-style: normal; font-display: swap; }
@font-face { font-family: "JetBrains Mono WF"; src: url("…/jetbrains-mono-italic-wf.woff2") format("woff2");
             font-weight: 400 700; font-style: italic; font-display: swap; }
```

Preload the upright file only. Until it loads, text is set in a system monospace scaled so that
**one character is still 0.625 em (10px) wide**, with the same ascent and descent. Nothing
re-wraps and no box moves.

| Family name | `src` | `size-adjust` | `ascent-override` | `descent-override` | `line-gap-override` |
|---|---|---|---|---|---|
| `WF Fallback Menlo` | `local("Menlo Regular"), local("Menlo")` | 103.81% | 102.35% | 30.1% | 0% |
| `WF Fallback Consolas` | `local("Consolas")` | 113.68% | 93.46% | 27.49% | 0% |
| `WF Fallback DejaVu` | `local("DejaVu Sans Mono")` | 103.81% | 102.35% | 30.1% | 0% |
| `WF Fallback Liberation` | `local("Liberation Mono"), local("Courier New"), local("Droid Sans Mono")` | 104.15% | 102.02% | 30% | 0% |

- Each family also has a `font-weight: 700` face from the font's bold (`local("Menlo Bold")`,
  `local("Consolas Bold")`, `local("DejaVu Sans Mono Bold")`, `local("Liberation Mono Bold"),
  local("Courier New Bold")`) with the same four descriptors. The exact rules are at the top of
  `prototypes/proto.css`.
- `size-adjust` = 0.625 / the fallback's own advance (Menlo and DejaVu 0.60205 em, Consolas
  0.54980 em, Liberation, Courier New and Droid 0.60010 em). The overrides are the web font's
  ascent (106.25 %) and descent (31.25 %) divided by `size-adjust`.
- **Measured** in Chromium and Firefox with DejaVu Sans Mono and Liberation Mono: cell 10.000px,
  page height identical, first baseline identical (17px from the top of the row) before and
  after the swap.
- **Not measured:** Menlo and Consolas are not installed on the test machine. Their values come
  from the fonts' published advance widths. Check both in Phase 2.
- Safari applies `size-adjust` (17+) but not the three override descriptors (preview only). The
  line-height is fixed, so no box moves; text may sit about 1px higher or lower until the swap.
- The last entry, plain `monospace`, is unadjusted. It is reached only where none of the named
  fonts exist.
- If the Astro Fonts API cannot emit these descriptors or would rewrite the font file, write
  the `@font-face` rules by hand.

### 2.5 Emphasis

`em` and `i` use the real italic file. `strong` and `b` are weight 700. `font-synthesis: none`
is on, so a missing face is never faked.

## 3. Colour

### 3.1 Palette

One theme. Every value is final.

| Token | Role | Value | Contrast on `--bg` | AA needs |
|---|---|---|---|---|
| `--bg` | page | `#0e0e0d` | | |
| `--fg` | text, button frames, the wordmark | `#e9e7e0` | 15.61:1 | 4.5 |
| `--dim` | secondary text, borders (`--rule`), list markers | `#a09e96` | 7.20:1 | 4.5 |
| `--faint` | disabled text and frames only | `#6e6c66` | 3.68:1 | 3 (disabled controls are exempt; it passes anyway) |
| `--accent` | coral; uses in 3.3 | `#ff7f6e` | 7.83:1 | 4.5 as text, 3 as a ring or fill |

- Computed by `prototypes/tools/contrast.py` (WCAG 2.x relative luminance).
- `--accent` covers three uses with the one ratio: link text on `--bg`; a focus fill or ring
  against `--bg`; and `--bg` text on an accent fill (the same pair, 7.83:1).
- There is one background. No surface, card or code-block tint exists.

### 3.2 Links and colour

Coral against the surrounding `--fg` text is 1.99:1, below the 3:1 a colour-only cue needs, so
**links are always underlined**; colour is never the only cue.

### 3.3 Where the accent may appear

Only here:
1. Link text and its underline, in running text (4.4).
2. The link hover fill (4.4).
3. The focus-visible indicator of any control: its fill, its ring, or its frame (4.3 to 4.5).
4. The brackets around the current page in the nav (4.3).
5. The cursor block `█` on the typewriter line (5.2, 5.3).

Nowhere else: not headings, borders, the hero, code, buttons at rest, or the favicon.

### 3.4 One theme

The site is dark only. There is no light theme, no toggle, no `data-theme` attribute, no stored
preference and no `prefers-color-scheme` query.

- `:root { color-scheme: dark; }` and `<meta name="color-scheme" content="dark">` in the head, so
  form controls, scrollbars and the first paint are dark.
- `html { background: var(--bg); color: var(--fg); }`.
- Selection: `::selection { background: var(--fg); color: var(--bg); }`.
- Forced colours: nothing to do. Every border is text, so it takes the system text colour.
- Print is out of scope for the first pass.

## 4. Component inventory

Drawings are literal: one character is one cell. States are named as in the brief. **Hover,
focus and active changes are instant**: no `transition` anywhere.

The focus rule for the whole system: a focused control shows an **accent fill with `--bg` text**
(inverse video). Links in text also get a 2px accent outline, 2px off.

### 4.1 Typography

```text
TYPOGRAPHY
══════════

One typeface at one size carries the whole site.


Second-level heading
────────────────────

Body text follows after one blank row.


Third-level heading
It sits directly on its paragraph.

FOURTH-LEVEL HEADING
Regular weight, uppercase, dim.
```

| Element | Weight | Case | Colour | Rule under it | Rows above / below |
|---|---|---|---|---|---|
| `h1` | 700 | uppercase (`text-transform`) | `--fg` | `═` as long as the heading | 2 / 1 |
| `h2` | 700 | as written | `--fg` | `─` as long as the heading | 2 / 1 |
| `h3` | 700 | as written | `--fg` | none | 2 / 0 |
| `h4` to `h6` | 400 | uppercase | `--dim` | none | 1 / 0 |
| `p` | 400 | | `--fg` | | 1 / 0 |
| `strong`, `b` | 700 | | inherit | | |
| `em`, `i` | 400, italic | | inherit | | |
| `small`, meta lines, captions | 400 | | `--dim` | | |

- One `h1` per page. On the home page it is visually hidden (the wordmark stands in for it).
- The heading rule: the heading is `width: fit-content; max-width: 100%`; its `::after` is
  `display: block; width: 0; min-width: 100%; height: var(--lh); overflow: hidden;
  white-space: nowrap; color: var(--rule); font-weight: 400` with a run as content. A heading
  that wraps gets a rule as wide as its longest row.
- **Long-form prose** is the same elements inside `.flow`, at `--measure` (72 characters; 34 at
  360px). Left-aligned, ragged right, no hyphenation.
- **Blockquote:** `--dim` text, `padding-left: 2ch`, and a `│` in column 0 on every row (one
  piece: `content: var(--run-v)`, `top: 0; left: 0`, on a `position: relative; overflow: hidden`
  blockquote). Paragraphs inside are one row apart; the rule runs through the blank row.

```text
│ A blockquote keeps a rule of box-drawing characters down its left
│ edge for as many rows as the quote runs.
│
│ — Someone, somewhere
```

**At 360px:** the same, wrapping at 34 columns. Nothing changes but the row count.

### 4.2 Boxes and borders

```text
┌─ Box ────────────────────────────────────────────────────────────────────────┐
│ A box of any height. Its border is text: four pieces cut from long runs of   │
│ box-drawing characters.                                                      │
│                                                                              │
│ It grows a row at a time.                                                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Technique: 1.5, unknown height. `padding: var(--lh) 2ch`.
- Title (optional): `.box-title`, bold, `position: absolute; top: 0; left: 2ch; padding: 0 1ch;
  background: var(--bg)`, so it covers part of the top run. It is real text (a heading or a
  `figcaption`), `white-space: nowrap; overflow: hidden; max-width: calc(100% - 4ch)`.
- A box is always the full width of its container. Boxes do not nest.
- States: a box is not interactive and has one state. A box that is one link is not part of the
  system; put a link inside it.

**At 360px (34 columns):**

```text
┌─ Box ──────────────────────────┐
│ A box of any height. Its       │
│ border is text: four pieces    │
│ cut from long runs of          │
│ box-drawing characters.        │
│                                │
│ It grows a row at a time.      │
└────────────────────────────────┘
```

### 4.3 Nav bar

Four links and the home link. With the theme toggle gone, the bar holds nothing else: the home
link sits at the left and the links at the right.

**50 columns and up** (shown at 80): 3 rows.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                  [about] projects  blog  contact │
└──────────────────────────────────────────────────────────────────────────────┘
```

**34 to 49 columns** (shown at 34, a 360px viewport): 5 rows, with `├` and `┤` joining the
divider to the frame. The link row is exactly 32 cells and fills the 34-column frame.

```text
┌────────────────────────────────┐
│ WobbbleFoot                    │
├────────────────────────────────┤
│[about] projects  blog  contact │
└────────────────────────────────┘
```

**Under 34 columns** (shown at 30, a 320px viewport): 7 rows. The links wrap; `contact` drops to
a second row, with **one blank row between the two rows of links** (`row-gap: var(--lh)` on the
list). The blank row is there for touch targets (4.11).

```text
┌────────────────────────────┐
│ WobbbleFoot                │
├────────────────────────────┤
│[about] projects  blog      │
│                            │
│ contact                    │
└────────────────────────────┘
```

- Markup: `nav[aria-label="Site"]` holding the home link and a `ul` of four links.
- Layout: CSS grid, `padding: var(--lh) 1ch`. The link list is
  `display: flex; flex-wrap: wrap; row-gap: var(--lh)`.
  Base and 34+: `grid-template: "home" var(--lh) "rule" var(--lh) "links" auto / 1fr`.
  50+: `grid-template: "home links" var(--lh) / 1fr auto; column-gap: 2ch`.
- Frame: 1.5, known height, one pair of strings per form, where `run` is `var(--run-h)`. The
  breakpoints are `22.5rem` and `32.5rem` (1.2).

| Form | First piece | Second piece |
|---|---|---|
| under 34 columns | `"┌" run "\A│\A├" run "\A│\A│\A│\A└" run` | `"┐\A│\A┤\A│\A│\A│\A┘"` |
| 34 to 49 | `"┌" run "\A│\A├" run "\A│\A└" run` | `"┐\A│\A┤\A│\A┘"` |
| 50 and up | `"┌" run "\A│\A└" run` | `"┐\A│\A┘"` |

- Every item is its label with **one cell of padding each side** (`padding: 0 1ch`), so the four
  links are 32 cells: 7 + 10 + 6 + 9. Items touch; the padding is the gap.
- The home link is bold. Labels are lowercase. Text is `--fg`, no underline.
- On the home page no link is current.

States of one item:

```text
 about    about    about    about   [about]
 default  hover    focus    active  current
```

| State | Rendering |
|---|---|
| default | `--fg` on `--bg` |
| hover | fill `--fg`, text `--bg`, across the label and both padding cells |
| focus-visible | fill `--accent`, text `--bg`, no outline |
| active | fill `--dim`, text `--bg` |
| current page | `aria-current="page"`; label bold; the two padding cells become `[` and `]` in `--accent`, weight 400. Width does not change. On hover or focus the brackets take the text colour. |
| disabled | not used |

The nav bar has `view-transition-name: site-nav` (5.1).

### 4.4 Links

| State | Rendering |
|---|---|
| default | `--accent` text; underline 1px, `text-underline-offset: 3px`, `text-decoration-skip-ink: none` |
| visited | same as default |
| hover | fill `--accent`, text `--bg`, no underline |
| focus-visible | as hover, plus `outline: 2px solid var(--accent); outline-offset: 2px` |
| active | fill `--fg`, text `--bg` |
| current page | only in the nav (4.3) |
| disabled | not used; a link that goes nowhere is plain text |

- A link's fill covers only its own cells. A link that wraps fills each row's run of cells.
- The outline is the one place a line is drawn off the grid; it is paint only and moves nothing.
- **At 360px:** the same.

### 4.5 Buttons

Three rows. The label has one cell of padding each side.

```text
┌───────────┐    ┌┄┄┄┄┄┄┄┄┄┄┄┐
│ Read more │    ┆ Read more ┆
└───────────┘    └┄┄┄┄┄┄┄┄┄┄┄┘
```

Left: default, and the frame of hover, focus-visible and active. Right: disabled.

| State | Frame | Label row (the cells between the side borders) |
|---|---|---|
| default | `--fg`, `┌ ─ ┐ │ └ ┘` | `--fg` on `--bg` |
| hover | `--fg` | fill `--fg`, text `--bg` |
| focus-visible | `--accent` | fill `--accent`, text `--bg`; no outline |
| active | `--fg` | fill `--dim`, text `--bg`; the whole button `transform: translateY(1px)` |
| disabled | `--faint`, dashed: `┌ ┄ ┐ ┆ └ ┘` | `--faint` on `--bg`; `cursor: not-allowed`; no hover |
| current page | not used | |

- `display: inline-block; vertical-align: top; padding: var(--lh) 2ch; white-space: nowrap`.
  Works on `a` and `button`. Pieces need `text-align: left` (a `button` centres text by default).
- The fill is a background on the middle row only:
  `linear-gradient(var(--fill), var(--fill)) 1ch var(--lh) / calc(100% - 2ch) var(--lh) no-repeat`.
- A label is at most 26 characters (30 columns less the frame and padding). Buttons do not wrap
  or stretch.
- Two buttons side by side are 2ch apart; stacked, they are 1 row apart.

**One-row button**, for dense places (the grid overlay toggle, small actions): the label between
brackets, `[ copy ]`. Brackets are `--dim` generated content, `"[ "` and `" ]"`. Hover: fill
`--fg`, text and brackets `--bg`. Focus-visible: fill `--accent`. Disabled: all `--faint`.

**At 360px:** the same.

### 4.6 Lists

```text
• Unordered item
• A longer item that wraps onto a second row, to show the hanging
  indent of two cells
  - Nested item
  - Second nested item
• Last item

 1. First ordered item
 2. Second ordered item
10. Tenth ordered item
```

| | Marker | Marker colour | Text indent |
|---|---|---|---|
| `ul`, level 1 | `•` in column 0 | `--dim` | 2ch |
| `ul`, level 2 | `-` | `--dim` | 2ch more |
| `ol` | number and `.`, right-aligned in 3 cells | `--dim` | 4ch |

- `list-style: none`; markers are generated content, absolutely placed in the item's left padding.
- No blank rows between items. A list is one row from its neighbours.
- An `ol` of 100 or more items is out of scope.
- **At 360px:** the same; items wrap with the hanging indent.

### 4.7 Tables

Horizontal rules only: heavy above the head and below the body, light under the head. No
vertical lines, so there are no junctions to break.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Component  Border                     Rows
──────────────────────────────────────────
Nav bar    one element, two pieces       3
Button     one element, two pieces       3
Box        two elements, four pieces   any
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

- `border-collapse: separate; border-spacing: 0`. The table is as wide as its content, never
  stretched. Cells are `white-space: nowrap`, `padding: 0 2ch 0 0` (0 on the last column).
- Head cells are bold with `padding-top` and `padding-bottom` of one row; last-row cells have
  `padding-bottom` of one row. Each rule is a piece inside the cell (`position: relative;
  overflow: hidden` on `th`, `td`): `top: 0` or `bottom: 0`, `left: 0`. Pieces of neighbouring
  cells meet edge to edge and read as one rule.
- A table has one state.
- **Alignment (Dev Lead's question): inline `style="text-align: ..."` on cells is acceptable.**
  Keep Astro 7's Markdown processor. A column is a whole number of cells wide, so left- and
  right-aligned text both land on the grid. **Centre does not** (an odd number of spare cells
  puts text half a cell off), so the stylesheet turns it back to left:
  `th[style*="center"], td[style*="center"] { text-align: left !important; }`.
  Numeric columns should be right-aligned in the Markdown (`---:`).
- **At 360px:** the table sits in a wrapper that scrolls sideways when the table is wider than
  34 columns: `overflow-x: auto; scrollbar-width: none` (and `::-webkit-scrollbar { display:
  none }`), `tabindex="0"`, `role="region"`, an `aria-label`, and the link focus outline. The
  scrollbar is hidden because a classic scrollbar is not a whole row tall. Markdown tables need
  this wrapper added at build time.

### 4.8 Code

**Dev Lead's question: one foreground colour, no syntax hues.** Three styles from existing tokens:

| Tokens | Style |
|---|---|
| everything by default | `--fg`, weight 400 |
| comments, punctuation and operators | `--dim` |
| keywords and storage words | `--fg`, weight 700 |

No accent in code. Turn highlighting on with a theme that emits classes or CSS variables for
these three groups (Shiki's CSS-variables theme does) and no inline hex colours.

**Inline code:** same font, weight and colour as its text, with a backtick in `--dim` before and
after as generated content: `` `round()` ``. The backticks occupy cells and are not copied.

**Code block:** a box (1.5, unknown height; the outer element is `pre`, the inner its `code`
with `display: block`).

```text
┌─ grid.css ───────────────────────────────────────────────────────────────────┐
│ /* one cell is 1ch wide and one line tall */                                 │
│ body {                                                                       │
│   width: min(80ch, round(down, 100% - 2ch, 1ch));                            │
│ }                                                                            │
└──────────────────────────────────────────────────────────────────────────────┘
```

- The title is optional: `data-title` on the `pre` (file name, else the language), drawn by
  the first piece: `content: "┌─ " attr(data-title) " " var(--run-h) "\A" var(--run-v)`.
- **Long lines wrap**: `white-space: pre-wrap; overflow-wrap: anywhere`. Nothing on the site
  scrolls sideways by default.
- Opt-out for diagrams and ASCII art: class `nowrap` gives `white-space: pre`, and the inner
  `code` scrolls sideways with the hidden-scrollbar rules of 4.7 and `tabindex="0"`.
- No line numbers, no copy button in the first pass.

**At 360px (34 columns):** the long line wraps inside the frame.

```text
┌─ grid.css ─────────────────────┐
│ /* one cell is 1ch wide and on │
│ e line tall */                 │
│ body {                         │
│   width: min(80ch, round(down, │
│  100% - 2ch, 1ch));            │
│ }                              │
└────────────────────────────────┘
```

### 4.9 Dividers

```text
────────────────────────────────────────────────────────────────────────────────

── Projects ────────────────────────────────────────────────────────────────────
```

- `hr`: one row of `─` across the container. `height: var(--lh); border: 0; overflow: hidden;
  white-space: nowrap; color: var(--rule)`, with `::before { content: var(--run-h) }`.
- **Titled rule** (section labels on the home page and styleguide): `── `, the title in bold,
  a space, then `─` to the edge. A flex row with `overflow: hidden; white-space: pre`;
  `::before { content: "── " }`, `::after { content: " " var(--run-h) }`. It is a `p` or a
  heading, by context.
- Dividers follow normal flow spacing: one row above and below.
- **At 360px:** the same, 34 columns.

### 4.10 Favicon

**Dev Lead's question.** The bold `W` of the wordmark, off-white on a near-black tile.

- Source: `prototypes/art/favicon.svg`, generated by `tools/gen-wordmark.py`. `viewBox="0 0 32 32"`,
  a full `#0e0e0d` square, and one 3 x 3 `#e9e7e0` square per set pixel of this 8 x 10 map,
  with its top left at x = 4, y = 1:

```text
##.##.##
##.##.##
##.##.##
##.##.##
##.##.##
##.##.##
##.##.##
##.##.##
########
.##..##.
```

- The cell change does not move it. In the wordmark a pixel is now 10 x 11 px, close to the
  favicon's square pixel, so the `W` in the tab is the `W` on the page.
- Ship `favicon.svg` as is, plus `favicon-32.png` and `apple-touch-icon.png` (180 x 180) rendered
  from it. No rounded corners. No accent.
- Head: `<link rel="icon" href="…/favicon.svg" type="image/svg+xml">`,
  `<link rel="icon" href="…/favicon-32.png" sizes="32x32">`,
  `<link rel="apple-touch-icon" href="…/apple-touch-icon.png">`, each through the base-path helper.

### 4.11 Touch targets

**Dev Lead's question, from Lighthouse's `target-size` audit.** A row is 22px, under the 24px the
audit asks of a target's height. No target is made taller. Every target passes on the audit's
other condition, spacing: a 24px circle centred on the target must not touch another target.
In grid terms that gives three rules.

1. **Targets never sit in rows that touch.** Between two rows that each hold a target there is
   at least one row that holds none. A 22px-tall target's circle reaches 1px above and below
   it, so a neighbour in the next row fails and a neighbour two rows away passes.
2. **A target is at least 3 cells wide** (30px). Then its circle stays inside its own width, and
   targets may touch side by side, as nav links do.
3. Links inside a sentence are exempt (the audit and WCAG 2.5.8 both exempt inline links), and
   a target 24px or more in both directions passes by size: three-row buttons (66px tall), and a
   link that wraps onto two rows (44px).

How each case meets them:

| Target | Size | Passes by |
|---|---|---|
| nav links, one row (34 columns and up) | 60 to 100 x 22px | rule 2; the rows above and below are border rows with no target |
| nav links when they wrap (under 34 columns) | same | rule 1: the blank row between the two link rows (4.3) |
| home link | 130 x 22px | rule 1: the divider row lies between it and the links |
| three-row button | at least 50 x 66px | size |
| one-row button, such as `[ copy ]` or `[x] grid overlay` | at least 50 x 22px (the brackets are part of it) | rules 1 and 2: it never sits directly above or below another target |
| a short link by itself, such as `← All posts` | at least 30 x 22px | rules 1 and 2: its label is at least 3 characters and it has a blank row above and below (normal flow spacing) |
| post list titles (7.1) | 22px tall, or 44px when wrapped | rule 1: posts are one blank row apart |
| links in running text | 22px tall | exempt (inline) |
| skip link (4.12) | 170 x 22px | rule 1: it is in row 0; row 1 is the nav's border |

Rules for content: a list whose items are each a link needs a blank row between items (as the
post list has). A bracketed control is never narrower than `[x]` (3 cells) and should carry its
label inside the target, as `[x] grid overlay` does.

**Measured** with axe-core 4.14.1, the engine behind Lighthouse's audit, on the prototype at
320, 360, 768 and 1440px: 26 targets, 0 `target-size` failures, and 0 violations of any other
axe rule (`docs/design/screenshots/axe.results.txt`, tool `tools/axe-targets.mjs`). As a control,
with the blank row removed at 320px the same run fails on `about` and `contact` with a spacing
of 22 against the required 24. Lighthouse itself was not run on the prototype; Dev Lead's
`npm run lighthouse` is the check on the site.

### 4.12 Skip link

**Dev Lead's question.** The skip link is the first element in `body`. It is not moved with
`transform`. It lives in **row 0**, the blank row of `body` padding above the nav, and is
clipped to nothing until it has focus:

```css
.skip-link { position: absolute; top: 0; left: 0; z-index: 20; padding: 0 1ch;
             background: var(--accent); color: var(--bg); text-decoration: none; white-space: nowrap; }
.skip-link:focus { outline: none; }
.skip-link:not(:focus) { width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); }
```

- `body` is `position: relative` (1.7), so `top: 0; left: 0` is column 0 of row 0.
- Focused, it reads `Skip to content` with one cell of padding each side: 17 cells x 1 row, in
  the system's focus style (accent fill, `--bg` text). It appears and disappears instantly.
- It takes no space in the flow, so nothing moves when it shows.
- Target: `#main` on the `main` element.
- **Grid audit:** exempt while it does not have focus, exactly like `.vh`, because it is
  clipped to a 1px box. With focus it is audited and must be on the grid. Measured: on the grid
  at 360 and 1440px (`proto.{360,1440}.skip-link.png`).

## 5. Motion

Easing tokens: `--ease-out: cubic-bezier(0, 0, 0.2, 1)` and `--ease-in: cubic-bezier(0.4, 0, 1, 1)`.
Every animation is inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion
nothing below runs and every element is in its end state from the first paint (T4). Only
`transform` and `opacity` are animated (T3). Support is from MDN browser-compat-data, 2026-12-16.

| | 5.1 Page transition | 5.2 Typewriter | 5.3 Cursor | 5.4 Scramble | 5.5 Scroll reveal |
|---|---|---|---|---|---|
| Trigger | navigation between pages | page load, once | end of the typewriter | pointer enters a nav link, the home link or a button | a section enters the viewport |
| Duration | old page 120ms; new page 240ms after a 60ms delay | 40ms x `n` characters, after a 400ms delay | 1000ms per blink, 4 blinks, then on | 240ms: 3 steps of 80ms | tied to scroll, over the first 45 % of the element's entry |
| Easing | old `cubic-bezier(0.4, 0, 1, 1)`; new `cubic-bezier(0, 0, 0.2, 1)` | `steps(n, end)` | `steps(1, end)` | `steps(1, end)` | `linear` on the scroll timeline |
| Properties | `opacity`; new page also `transform: translateY(8px)` to 0 | `transform: translateX` of a cover | `opacity` | `opacity` of three stacked strings | `opacity` 0 to 1, `transform: translateY(var(--lh))` to 0 |
| Reduced motion | instant navigation | text shown at once, no cover | solid block, no blink | none | none; content visible |
| CSS only | yes | yes | yes | yes | yes |
| Support | `@view-transition`: Chrome 126, Firefox 162, Safari 18.2 | all | all | all | `animation-timeline: view()`: Chrome 115, Firefox 159, Safari 26 |
| Without support | plain navigation (T1) | | | on touch: none (`hover: hover` only) | content simply visible (`@supports`) |

### 5.1 Page transitions

```css
@view-transition { navigation: auto; }
.nav { view-transition-name: site-nav; }
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(root) { animation: vt-out 120ms cubic-bezier(0.4, 0, 1, 1) both; }
  ::view-transition-new(root) { animation: vt-in 240ms cubic-bezier(0, 0, 0.2, 1) 60ms both; }
}
@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }
@keyframes vt-out { to { opacity: 0; } }
@keyframes vt-in  { from { opacity: 0; transform: translateY(8px); } }
```

The nav bar has its own transition name, so it holds still while the page under it changes.
Astro prefetch stays on; there is no client router. Cross-document transitions do not run
between `file://` pages, so the prototype cannot show this one.

### 5.2 Typewriter (the T3 answer)

The text is fully laid out from the first paint. A **cover** the colour of the page lies over it
and steps off to the right, one cell per step. Only the cover's `transform` animates.

```css
.typewriter { position: relative; display: inline-block; vertical-align: top;
              overflow: hidden; white-space: nowrap; }
.typewriter::after {
  content: "█"; position: absolute; inset: 0; background: var(--bg); color: var(--accent);
  animation: tw-cover calc(var(--n) * 40ms) steps(var(--n), end) 400ms both;
}
@keyframes tw-cover { from { transform: translateX(0); } to { transform: translateX(100%); } }
```

```text
t=0      █
t=3      Per█
t=14     Personal site,█
t=29     Personal site, set on a grid.█
```

- `--n` is the number of characters, set inline on the paragraph: `<p style="--n: 29">`.
- The cover's own content is a `█` at its left edge, so the cursor rides the reveal.
- One line only, on a plain `--bg` background. With its cursor it must fit 30 columns, so the
  text is at most 29 characters. The home page tagline is the only use in the first pass.
- The text is real text from the start: readable by screen readers, selectable, and complete
  with CSS off. There is no layout change at any point.

### 5.3 Blinking cursor

A `<span class="cursor" aria-hidden="true">█</span>` straight after the typewriter span, in
`--accent`. It appears when the cover has left and blinks four times.

```css
.typewriter + .cursor {
  animation: tw-show 1ms linear calc(400ms + var(--n) * 40ms) both,
             blink 1000ms steps(1, end) calc(400ms + var(--n) * 40ms) 4;
}
@keyframes tw-show { from { opacity: 0; } to { opacity: 1; } }
@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 0; } }
```

Four blinks, then solid: blinking stops inside 5 seconds, which WCAG 2.2.2 requires of anything
that starts by itself.

### 5.4 Scramble on hover

Three strings of the same length sit on top of each other: the label and two scrambled copies of
its own letters. On hover the copies show for 80ms each, then the label returns.

```html
<a href="…"><span class="scramble" data-a="tuoba" data-b="outab"><span>about</span></span></a>
```
```css
.scramble { position: relative; display: inline-block; }
.scramble::before, .scramble::after { position: absolute; left: 0; top: 0; opacity: 0; pointer-events: none; }
.scramble::before { content: attr(data-a); } .scramble::after { content: attr(data-b); }
@media (hover: hover) {
  :is(a, button):hover .scramble > span { animation: sc-real 240ms steps(1, end); }
  :is(a, button):hover .scramble::before { animation: sc-a 240ms steps(1, end); }
  :is(a, button):hover .scramble::after  { animation: sc-b 240ms steps(1, end); }
}
@keyframes sc-real { 0% { opacity: 0; } 66.7% { opacity: 1; } }
@keyframes sc-a { 0% { opacity: 1; } 33.3% { opacity: 0; } }
@keyframes sc-b { 0% { opacity: 0; } 33.3% { opacity: 1; } 66.7% { opacity: 0; } }
```

- `data-a` is the label reversed. `data-b` is the label with its halves swapped:
  `label.slice(Math.floor(len / 2)) + label.slice(0, Math.floor(len / 2))`. The component
  computes both at build time.
- Add the empty alt text to both `content` values, as in 1.5.
- Used on: the four nav links, the home link, and button labels. Not on links in prose.
- The accessible name is the real label; the copies are generated content.

### 5.5 Scroll reveals

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: reveal linear both; animation-timeline: view();
              animation-range: entry 0% entry 45%; }
  }
}
@keyframes reveal { from { opacity: 0; transform: translateY(var(--lh)); } to { opacity: 1; transform: none; } }
```

- `animation-timeline` must come after the `animation` shorthand.
- Used on: each home page `section` after the hero, and each styleguide section. Not on blog
  prose, the nav or the footer.
- An element rests exactly on the grid: it travels one row and stops.

## 6. Hero

### 6.1 The wordmark

Half-block pixel art: each cell holds two stacked pixels (`█` both, `▀` upper, `▄` lower, space
neither). One pixel is 10 x 11 px. The source pixel maps and generator are
`prototypes/tools/gen-wordmark.py`; the text files are in `prototypes/art/`.

**Wide: 73 columns x 6 rows** (730 x 132px), used from 73 columns (`min-width: 46.875rem`).
Row 0 is empty headroom. File: `art/wordmark-wide.txt`.

```text

██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██     ██     ██     ██        ██                    ██
██ ██ ██ ▄█▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██ ▄█▀▀█▄ ██▀▀▀  ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██     ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██ ▀█▄▄█▀ ██     ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄
```

**Narrow: 32 columns x 9 rows** (320 x 198px), used below 73 columns. A lighter face, "Wobbble"
over "Foot". Row 0 is headroom and row 4 is blank. File: `art/wordmark-narrow.txt`.

```text
▄   ▄      ▄    ▄    ▄    ▄
█   █  ▄▄  █▄▄  █▄▄  █▄▄  █  ▄▄
█ █ █ █  █ █  █ █  █ █  █ █ █▄▄█
▀▄▀▄▀ ▀▄▄▀ █▄▄▀ █▄▄▀ █▄▄▀ █ ▀▄▄▄

▄▄▄▄
█     ▄▄   ▄▄  ▄█▄
█▀▀  █  █ █  █  █
█    ▀▄▄▀ ▀▄▄▀  █▄
```

| Viewport | Columns | Form | Fit |
|---|---|---|---|
| 320 to 359px | 30 to 33 | narrow | 32 columns in a narrower column: the `pre` has `margin-inline: -1ch` and uses both gutters. At 320px it spans the viewport exactly. |
| 360 to 749px | 34 to 72 | narrow | inside the column, from column 0 |
| 750px and up | 73 to 80 | wide | inside the column, from column 0 |

- Markup: both forms are in the page, each a `<pre class="art" data-hero aria-hidden="true">`;
  CSS shows one (`display: none` on the other). After them, `<h1 class="vh">WobbbleFoot</h1>`
  (visually hidden) and the tagline.
- The hero is: wordmark, one blank row, the tagline with typewriter and cursor (5.2, 5.3).
- The wordmark is `--fg` only.

```css
.art {
  white-space: pre; overflow: hidden; user-select: none; color: var(--fg);
  text-shadow: 1px 0 0 currentColor, -1px 0 0 currentColor, 0 1px 0 currentColor, 0 -1px 0 currentColor,
               1px 1px 0 currentColor, 1px -1px 0 currentColor, -1px 1px 0 currentColor, -1px -1px 0 currentColor;
}
.art-wide { display: none; }
.art-narrow { margin-inline: -1ch; }
@media (min-width: 22.5rem) { .art-narrow { margin-inline: 0; } }
@media (min-width: 46.875rem) { .art-wide { display: block; } .art-narrow { display: none; } }
```

**The seam guard.** The eight `text-shadow` layers are the technique that keeps block art
solid. Each glyph is painted again 1px away in every direction, so neighbouring blocks overlap
by 2px and no hairline can show between them or on the outline. It applies to every `.art`
(wordmark and 404 digits). It costs nothing in layout; the art is 1px fatter on every side.

Why it is needed: at 1x and 2x the rebuilt font puts every block edge on a whole device pixel
and there are no seams even without it. At 1.5x the baseline lands on a half pixel and
untreated blocks show a hairline between rows.

Test: `prototypes/font-test.html` renders a solid 24 x 4 block, both wordmarks and the 404
digits, untreated and treated, in black on white. `tools/analyze-joins.py` builds the shape each
piece of art should have, shrinks it by 2 device pixels, and reports the lightest pixel inside:
0 is solid, 255 a full gap.

| Run | Untreated, worst of the four | **Treated, worst of the four** |
|---|---|---|
| Chromium 160, 1x | 0 | **0** |
| Chromium 160, 1.5x | 255 | **0** |
| Chromium 160, 2x | 0 | **0** |
| Firefox 162, 1x | 0 | **0** |
| Firefox 162, 1.5x | 183 | **0** |
| Firefox 162, 2x | 0 | **0** |
| WebKitGTK 2.54.5, 1x | 0 | **0** |
| WebKitGTK 2.54.5, zoom 1.5 | 183 | **0** |
| WebKitGTK 2.54.5, zoom 2 | 102 | **0** |

- Proof to look at: `docs/design/screenshots/seam-proof.png` puts the untreated and treated
  wordmark side by side for all nine runs, enlarged. Numbers: `font-test.results.txt`.
- The WebKit rows at 1.5 and 2 are CSS zoom, not a real device pixel ratio (see 2.3). Safari on
  Apple hardware is not tested.
- Beyond the brief: an earlier four-shadow version was also measured at 1.25x and 1.75x in
  Chromium and Firefox. It left faint traces there (at most 25 of 255, plus one pixel at 67 in
  Chromium at 1.25x). The eight-shadow version was not measured at those two ratios.
- If Phase 2 finds a seam on a real Safari, the fallback inside T2 is to draw the wordmark on a
  `canvas` once the script runs; the `pre` stays as the first frame.

### 6.2 Server-rendered first frame

The resting wordmark above **is** the first frame: literal text in the HTML. Its box is 6 or 9
rows from the first paint, so nothing shifts. Without JavaScript the page is complete and still.

To stop the finished wordmark flashing before it assembles, it is hidden only when scripting is
on and motion is allowed, with no inline script:

```css
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  .art[data-hero] { opacity: 0; animation: art-failsafe 1ms linear 1500ms forwards; }
  .art[data-hero][data-live] { opacity: 1; animation: none; }
}
@keyframes art-failsafe { to { opacity: 1; } }
```

The hero script sets `data-live` on its first frame. If the script never runs, the wordmark
appears by itself after 1.5 seconds. Browsers without the `scripting` query (1.8) skip the
block and show the wordmark from the start. This block is specified, not prototyped: the
prototype has no hero script.

### 6.3 Script rules (T2)

- One module, at most **2.5 KB gzipped**, loaded with `type="module"`. No dependencies.
- It works on the visible `pre` only and writes `pre.textContent` **at most once per frame**,
  and only when the text changed. It never creates elements.
- State is one number per cell (energy, 0 to 1) plus the resting text.
- A frame is 33ms (30 per second), driven by `requestAnimationFrame`. The loop runs only while
  something is moving, and stops otherwise.
- It stops, and restores the resting text, while the hero is off screen
  (`IntersectionObserver`, threshold 0) or the tab is hidden (`visibilitychange`).
- If `(prefers-reduced-motion: reduce)` matches, at load or later, it does nothing and restores
  the resting text.
- If the viewport crosses 46.875rem it re-reads which `pre` is visible and starts from rest.

### 6.4 Assemble on load

Starts when `document.fonts.ready` resolves or after 300ms, whichever is first. Lasts 1100ms.

- Each cell gets a resolve time: `t = 100 + 700 * easeOut(column / (columns - 1)) + random(0, 300)`
  milliseconds, with `easeOut(u) = 1 - (1 - u)^3`. So the wordmark settles left to right.
- Before its time, a cell that is filled at rest shows a random character from `░▒▓█▀▄`,
  re-rolled every second frame (66ms). A cell that is empty at rest shows `░` with probability
  0.12, else a space, re-rolled the same way.
- From its time on, a cell shows its resting character.
- At 1100ms every cell is at rest and the loop stops.

### 6.5 Cursor reaction

For mouse and pen (`pointermove` on the hero section, `pointerType` not `touch`).

- **Radius:** 70px (7 columns, about 3 rows), measured from the pointer to each cell's centre.
- **Effect:** a cell inside the radius gets energy `max(current, 1 - distance / 70)`. A cell that
  is filled at rest is drawn by its energy: 0.66 and up `░`; 0.33 and up `▒`; 0.10 and up `▓`;
  below 0.10 its resting character. The wordmark thins out under the pointer. Empty cells do not
  change.
- **Decay:** every frame, `energy *= 0.5 ^ (dt / 220)`: a half-life of 220ms. A moving pointer
  leaves a trail that heals behind it in about 700ms.
- The loop stops when every cell's energy is below 0.02.

### 6.6 Touch

`pointerdown` with `pointerType` of `touch` starts a **ripple** from the touch point: a ring of
radius `240 * easeOut(t / 600)` px over 600ms, 30px wide either side. A cell gets energy
`max(current, 1 - |distance - radius| / 30)` while the ring covers it, then decays as in 6.5.
The script never calls `preventDefault`, so scrolling is unaffected.

### 6.7 Idle

When the assemble has finished, every cell's energy is below 0.02, and the hero is on screen:
every 6000ms the three b's hop one pixel (half a row, 11px), one after another.

- Hop frame: the same art with the three b's raised one pixel. Files `art/wordmark-wide-hop.txt`
  and `art/wordmark-narrow-hop.txt`; the script holds them as strings.

```text
                ▄▄     ▄▄     ▄▄
██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██▄▄▄  ██▄▄▄  ██▄▄▄  ██        ██                    ██
██ ██ ██ ▄█▀▀█▄ ██  ██ ██  ██ ██  ██ ██ ▄█▀▀█▄ ██▀▀▀  ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██     ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ▀▀▀▀▀  ▀▀▀▀▀  ▀▀▀▀▀  ██ ▀█▄▄█▀ ██     ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄
```

```text
▄   ▄      █    █    █    ▄
█   █  ▄▄  █▀▀▄ █▀▀▄ █▀▀▄ █  ▄▄
█ █ █ █  █ █  █ █  █ █  █ █ █▄▄█
▀▄▀▄▀ ▀▄▄▀ ▀▀▀  ▀▀▀  ▀▀▀  █ ▀▄▄▄

▄▄▄▄
█     ▄▄   ▄▄  ▄█▄
█▀▀  █  █ █  █  █
█    ▀▄▄▀ ▀▄▄▀  █▄
```

- Letter `k` (0, 1, 2) shows its columns from the hop frame from `k * 90`ms to `k * 90 + 180`ms
  after the hop starts, and from the resting frame otherwise. A hop takes 360ms in all.
- Columns of the three b's, 0-based, inclusive. Wide: 16-21, 23-28, 30-35, all 6 rows.
  Narrow: 11-14, 16-19, 21-24, rows 0 to 3.
- Any pointer or touch input cancels a hop in progress and restarts the 6000ms wait.

### 6.8 Reduced motion and no script

Both show the resting frame of 6.1 and nothing else. No assemble, no reaction, no hop.

## 7. Page layouts

Each wireframe is the page column, character for character. At 1440px the column is 80 wide with
32 empty columns each side; at 360px it is 34 wide with 1 each side. The first and last rows,
blank, are the `body` padding. Trailing spaces are trimmed; every row is as wide as the column.
Copy is placeholder (real content is out of scope).

Common to every page: the nav bar (4.3), then `main`, then a footer of an `hr` and one `--dim` line.

### 7.1 Home

Sections after the hero each start with a titled rule and carry `.reveal`. Projects are boxes.
Writing is a list of posts: `ul.posts`, no markers, each item a two-column grid
(`grid-template-columns: 10ch 1fr; column-gap: 2ch`) of the date in `--dim` and the title as a
link, so a long title wraps under itself. Posts are one blank row apart (4.11).

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                   about  projects  blog  contact │
└──────────────────────────────────────────────────────────────────────────────┘


██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██     ██     ██     ██        ██                    ██
██ ██ ██ ▄█▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██ ▄█▀▀█▄ ██▀▀▀  ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██     ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██ ▀█▄▄█▀ ██     ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄

Personal site, set on a grid.█


── About ───────────────────────────────────────────────────────────────────────

Two or three sentences of introduction. Placeholder copy until real
content exists; it is out of scope for the first pass.

┌───────────────┐
│ More about me │
└───────────────┘


── Projects ────────────────────────────────────────────────────────────────────

┌─ Project one ────────────────────────────────────────────────────────────────┐
│ One line on what it is and why it exists.                                    │
└──────────────────────────────────────────────────────────────────────────────┘

┌─ Project two ────────────────────────────────────────────────────────────────┐
│ One line on what it is and why it exists.                                    │
└──────────────────────────────────────────────────────────────────────────────┘


── Writing ─────────────────────────────────────────────────────────────────────

2026-12-16  Notes on a character grid


── Contact ─────────────────────────────────────────────────────────────────────

One line on how to get in touch.

────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**360px**

```text

┌────────────────────────────────┐
│ WobbbleFoot                    │
├────────────────────────────────┤
│ about  projects  blog  contact │
└────────────────────────────────┘

▄   ▄      ▄    ▄    ▄    ▄
█   █  ▄▄  █▄▄  █▄▄  █▄▄  █  ▄▄
█ █ █ █  █ █  █ █  █ █  █ █ █▄▄█
▀▄▀▄▀ ▀▄▄▀ █▄▄▀ █▄▄▀ █▄▄▀ █ ▀▄▄▄

▄▄▄▄
█     ▄▄   ▄▄  ▄█▄
█▀▀  █  █ █  █  █
█    ▀▄▄▀ ▀▄▄▀  █▄

Personal site, set on a grid.█


── About ─────────────────────────

Two or three sentences of
introduction. Placeholder copy
until real content exists; it is
out of scope for the first pass.

┌───────────────┐
│ More about me │
└───────────────┘


── Projects ──────────────────────

┌─ Project one ──────────────────┐
│ One line on what it is and why │
│ it exists.                     │
└────────────────────────────────┘

┌─ Project two ──────────────────┐
│ One line on what it is and why │
│ it exists.                     │
└────────────────────────────────┘


── Writing ───────────────────────

2026-12-16  Notes on a character
            grid


── Contact ───────────────────────

One line on how to get in touch.

──────────────────────────────────
© 2026 WobbbleFoot

```

### 7.2 Styleguide

One section per component of section 4, plus Motion and Hero, each under a titled rule and
showing every state as drawn in this spec. The grid overlay toggle (1.7) is the first thing
under the heading.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                   about  projects  blog  contact │
└──────────────────────────────────────────────────────────────────────────────┘

STYLEGUIDE
══════════

[ ] grid overlay


── Typography ──────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Boxes and borders ───────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Nav bar ─────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Links ───────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Buttons ─────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Lists ───────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Tables ──────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Code ────────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Dividers ────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Motion ──────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


── Hero ────────────────────────────────────────────────────────────────────────

(every state of the component, as drawn in section 4)


────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**360px**

```text

┌────────────────────────────────┐
│ WobbbleFoot                    │
├────────────────────────────────┤
│ about  projects  blog  contact │
└────────────────────────────────┘

STYLEGUIDE
══════════

[ ] grid overlay


── Typography ────────────────────

(every state of the component, as
drawn in section 4)


── Boxes and borders ─────────────

(every state of the component, as
drawn in section 4)


── Nav bar ───────────────────────

(every state of the component, as
drawn in section 4)


── Links ─────────────────────────

(every state of the component, as
drawn in section 4)


── Buttons ───────────────────────

(every state of the component, as
drawn in section 4)


── Lists ─────────────────────────

(every state of the component, as
drawn in section 4)


── Tables ────────────────────────

(every state of the component, as
drawn in section 4)


── Code ──────────────────────────

(every state of the component, as
drawn in section 4)


── Dividers ──────────────────────

(every state of the component, as
drawn in section 4)


── Motion ────────────────────────

(every state of the component, as
drawn in section 4)


── Hero ──────────────────────────

(every state of the component, as
drawn in section 4)


──────────────────────────────────
© 2026 WobbbleFoot

```

### 7.3 Stub page (about, projects, blog index, contact)

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                  [about] projects  blog  contact │
└──────────────────────────────────────────────────────────────────────────────┘

ABOUT
═════

This page is a stub. Real content is out of scope for the first pass.

┌──────────────┐
│ Back to home │
└──────────────┘


────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**360px**

```text

┌────────────────────────────────┐
│ WobbbleFoot                    │
├────────────────────────────────┤
│[about] projects  blog  contact │
└────────────────────────────────┘

ABOUT
═════

This page is a stub. Real content
is out of scope for the first
pass.

┌──────────────┐
│ Back to home │
└──────────────┘


──────────────────────────────────
© 2026 WobbbleFoot

```

The blog index is this layout with the post list of 7.1 in place of the paragraph.

### 7.4 Blog post

A meta line in `--dim` sits directly under the heading rule. The body is long-form prose (4.1).
The `▒` rows stand for an image (1.6). A link back to the index closes the post.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                   about  projects [blog] contact │
└──────────────────────────────────────────────────────────────────────────────┘

NOTES ON A CHARACTER GRID
═════════════════════════
2026-12-16 · 4 min read

Opening paragraph of the post, set to a measure of 72 characters at
most. Prose wraps at whole characters and every row is one line tall.


A section heading
─────────────────

A paragraph with a link, strong text, emphasis and inline `code`.

• A list item
• Another list item

┌─ js ─────────────────────────────────────────────────────────────────────────┐
│ const cell = { w: '1ch', h: '1.375rem' };                                    │
└──────────────────────────────────────────────────────────────────────────────┘

│ A quotation, with its rule down the left edge.

━━━━━━━━━━━━━━━━
Cell    Value
────────────────
Width   1ch
Height  1.375rem
━━━━━━━━━━━━━━━━

▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
Image: its box is rounded up to whole rows.

────────────────────────────────────────────────────────────────────────────────

← All posts

────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**360px**

```text

┌────────────────────────────────┐
│ WobbbleFoot                    │
├────────────────────────────────┤
│ about  projects [blog] contact │
└────────────────────────────────┘

NOTES ON A CHARACTER GRID
═════════════════════════
2026-12-16 · 4 min read

Opening paragraph of the post, set
to a measure of 72 characters at
most. Prose wraps at whole
characters and every row is one
line tall.


A section heading
─────────────────

A paragraph with a link, strong
text, emphasis and inline `code`.

• A list item
• Another list item

┌─ js ───────────────────────────┐
│ const cell = { w: '1ch', h: '1 │
│ .375rem' };                    │
└────────────────────────────────┘

│ A quotation, with its rule down
│ the left edge.

━━━━━━━━━━━━━━━━
Cell    Value
────────────────
Width   1ch
Height  1.375rem
━━━━━━━━━━━━━━━━

▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
Image: its box is rounded up to
whole rows.

──────────────────────────────────

← All posts

──────────────────────────────────
© 2026 WobbbleFoot

```

### 7.5 404 (S6)

The digits are the wordmark's bold face, 20 columns x 5 rows (200 x 110px), file `art/404.txt`,
in a `<pre class="art" aria-hidden="true">`, with the seam guard of 6.1. The `h1` is real and
visible. The button goes home. The page has `<meta name="robots" content="noindex">`. No hero
script runs here.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                   about  projects  blog  contact │
└──────────────────────────────────────────────────────────────────────────────┘

██  ██ ▄█▀▀█▄ ██  ██
██  ██ ██  ██ ██  ██
██▄▄██ ██  ██ ██▄▄██
    ██ ██  ██     ██
    ██ ▀█▄▄█▀     ██

PAGE NOT FOUND
══════════════

Nothing lives at this address.

┌──────────────┐
│ Back to home │
└──────────────┘


────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**360px**

```text

┌────────────────────────────────┐
│ WobbbleFoot                    │
├────────────────────────────────┤
│ about  projects  blog  contact │
└────────────────────────────────┘

██  ██ ▄█▀▀█▄ ██  ██
██  ██ ██  ██ ██  ██
██▄▄██ ██  ██ ██▄▄██
    ██ ██  ██     ██
    ██ ▀█▄▄█▀     ██

PAGE NOT FOUND
══════════════

Nothing lives at this address.

┌──────────────┐
│ Back to home │
└──────────────┘


──────────────────────────────────
© 2026 WobbbleFoot

```

## 8. Evidence

All in `docs/design/screenshots/`, made by the tools in `prototypes/tools/`.

| File | Shows | Tool |
|---|---|---|
| `proto.{320,360,768,1440}.grid.png` | the prototype at each width with the grid overlay (Chromium) | `shots.mjs` |
| `proto.{360,1440}.png` | the same without the overlay | `shots.mjs` |
| `proto.{360,1440}.grid.firefox.png` | with the overlay in Firefox | `shots.mjs` |
| `font-test.{chromium,firefox}.{1,1.5,2}x.png` | join and seam test, real device pixel ratios | `font-test.mjs` |
| `font-test.webkit.{1x,1.5x-zoom,2x-zoom}.*.png` | the same in WebKitGTK, one shot per test block | `font-test-webkit.py` |
| `font-test.results.txt` | every number in 2.3 and 6.1 | `analyze-joins.py` |
| `seam-proof.png` | untreated and treated wordmark side by side, nine runs | `seam-sheet.py` |
| `proto.{360,1440}.skip-link.png` | the skip link focused, with the grid overlay | `shots.mjs` |
| `axe.results.txt` | axe-core `target-size` and all other rules at four widths | `axe-targets.mjs` |

To see it live: open `prototypes/index.html` from disk. Its controls box switches the grid overlay.

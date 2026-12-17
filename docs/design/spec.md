# Design spec

The design system for WobbbleFoot's personal site. Dev Lead builds from this file alone.
`prototypes/proto.css` is the reference implementation: where prose and CSS disagree, tell UI Lead
and take the CSS. Every measurement below was taken from the prototype on 2026-12-16 with the
tools in `prototypes/tools/`.

**Open until the checkpoint:** the font (section 2) and the accent (section 3). The spec is written
for the recommended font, Inconsolata, and the first accent, amber. Section 2.6 lists what changes
if the owner picks a runner-up. Nothing else changes with the accent but one token.

**Answers to Dev Lead's four questions:** code colours in 4.8, theme toggle in 4.10, favicon in
4.11, 404 page in 7.5.

## 0. Direction

From `/design-consultation`, run with the closed decisions as constraints.

- **One sentence:** a terminal's discipline on paper-calm neutrals, where the only thing out of
  place is the name, which wobbles.
- **Aesthetic:** utilitarian and minimal. Type and box-drawing do all the work. No shadows, no
  gradients, no rounded corners, no glow, no icons.
- **Layout:** grid-disciplined, one column, left-aligned. Nothing is centred but the column itself.
- **Colour:** restrained. Two neutrals and two greys per theme, one accent in five named places.
- **Motion:** state changes are instant, like a terminal. The authored moments are the hero, the
  typewriter line and page transitions.
- **Safe choices:** an 80-column measure, underlined links, a plain nav bar, system-following themes.
- **Deliberate risks:**
  1. Borders are real box-drawing text, not CSS borders. Both prior-art projects draw CSS lines
     through the middle of cells. Ours are glyphs, so a border has the weight and texture of the
     type. Cost: a border technique to maintain (1.5).
  2. A condensed humanist monospace at a custom width, not one of the default developer fonts.
     It buys 43 columns on a phone where the usual fonts give 34. Cost: no true italic (2.5).
  3. The three b's of the wordmark hop at idle. It is the one playful thing on the site. Cost:
     about 2.5 KB of script (6).

## 1. Grid metrics

### 1.1 The cell

| Token | Value | At the default root size |
|---|---|---|
| `--fs` | `1.09375rem` | font size 17.5px |
| `--lh` | `1.5rem` | line-height 24px |
| one cell | `1ch` x `var(--lh)` | **8px x 24px** |

- Set `font: var(--w-regular) var(--fs) / var(--lh) var(--font)` on `body`, **not on the root**.
  If the root's font size changes, `1rem` stops being 16px and `--lh` stops being 24px.
- The font file is built so one character is exactly 512/1120 em wide. 512/1120 x 17.5px = 8px.
- Why 8 x 24: both numbers stay whole in device pixels at 100, 125, 150, 175 and 200 % display
  scaling, so glyph edges never land between pixels. A 10px cell is fractional at 125 and 175 %.
- Use `1ch` for every width and `var(--lh)` for every height, margin and padding. Do not use the
  `lh` unit (see 1.8) or raw px.
- Also on `body`: `font-variant-ligatures: none; font-kerning: none; font-optical-sizing: none;
  font-synthesis-weight: none; tab-size: 4; overflow-wrap: break-word`.
- On the root: `-webkit-text-size-adjust: 100%; text-size-adjust: 100%`, or iOS inflates text in
  landscape and breaks the grid.
- Never: `letter-spacing`, `word-spacing`, `text-align: justify`, a second font size, `hyphens: auto`.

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
| 320px (smallest supported) | 38 | 304px | 1ch (8px) | 1ch (8px) |
| 360px | 43 | 344px | 1ch (8px) | 1ch (8px) |
| 768px | 80 | 640px | 8ch (64px) | 8ch (64px) |
| 1440px | 80 | 640px | 50ch (400px) | 50ch (400px) |

- **Narrowing rule:** the column is 80 characters wide whenever the viewport is at least 82
  characters (656px). Below that it loses one whole character for every 8px, keeping a gutter of
  at least 1ch on each side. The left margin is always a whole number of characters, so the column
  starts on a whole pixel.
- **Breakpoints** are column counts written in rem (1ch = 0.5rem). There are exactly three:

| Media query | Viewport | Columns | What changes |
|---|---|---|---|
| `(min-width: 31rem)` | 496px | 60 | nav bar goes from two rows to one (4.3) |
| `(min-width: 37.5rem)` | 600px | 73 | hero uses the wide wordmark (6.1) |
| (none needed) | 656px | 80 | column stops growing |

- Every component must fit in **34 columns**. That covers a 320px phone and both runner-up fonts.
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
  color-scheme: light dark;
  --bg: light-dark(#f4f3ee, #0e0e0d);
  --fg: light-dark(#151513, #e9e7e0);
  --dim: light-dark(#5b5a54, #a09e96);
  --faint: light-dark(#8a8880, #6e6c66);
  --accent: light-dark(#8f5200, #f2a93b);
  --rule: var(--dim);
  --font: "Inconsolata WF", "WF Fallback Menlo", "WF Fallback Consolas", "WF Fallback DejaVu",
          "WF Fallback Liberation", monospace;
  --fs: 1.09375rem;
  --lh: 1.5rem;
  --w-regular: 400;
  --w-bold: 700;
  --measure: 72ch;
}
```

Plus the six run tokens in 1.5. There are no other design tokens.

### 1.5 Borders

**Borders are box-drawing characters, drawn as generated text and clipped to size.** No element in
the system has a CSS `border`, `outline` (except focus, 4.4) or `box-shadow`.

**The runs.** `prototypes/runs.css` (generated by `tools/gen-runs.py`, 6.6 KB raw, 204 bytes
gzipped) defines six strings:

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
2. In the font, `│` is 1.4 em tall against a 1.371 em line, and `─` overshoots its cell by 0.073 em
   on each side, so neighbouring glyphs overlap instead of abutting. Section 2.3 has the pixel
   measurements in three engines.
3. Where a clipped run meets a corner glyph, the long pieces extend **2px into the corner cell**
   (the `- 2px` above). The overlap lies under the corner glyph's own arm, so it is invisible, and
   it removes a hairline seam Chromium shows when a clipped glyph ends exactly on the cell edge.
4. Junctions (`├ ┤` in the two-row nav) are characters inside the same string as the runs they
   join, so they are placed by the same text layout.

**Rules.**
- Padding of a framed component is `var(--lh) 2ch`: one row top and bottom for the border, one
  column each side for the border plus one column of inner gutter.
- Every `content` is declared twice, the second time with empty alt text, so screen readers skip
  it: `content: "┐"; content: "┐" / "";`. Browsers without the alt syntax keep the first line.
- Border colour is `--rule`. Interactive frames (buttons) use `--fg`.
- A piece never animates and never receives pointer events.
- Limits: 200 columns wide, 400 rows (9600px) tall. Beyond 400 rows a box loses its side borders.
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
- Measured: a 640 x 370 image in the 80-column layout gets a 640 x 384px box (16 rows).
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
/* --grid-line: light-dark(rgb(0 0 0 / 0.16), rgb(255 255 255 / 0.18)) */
```

The toggle is a one-row button, `[ ] grid overlay` / `[x] grid overlay`, that sets the class.

`tools/shots.mjs` also audits the grid: every block-level box must start on a whole column and row
and be a whole number of rows tall. Result for the prototype: **149 boxes, 0 off grid**, at 360,
768 and 1440px, in both themes, in Chromium and Firefox. Dev Lead's screenshot script should run
the same check.

### 1.8 Newer CSS the grid relies on

Support read from MDN browser-compat-data on 2026-12-16.

| Feature | Used for | Chrome | Firefox | Safari | Without it |
|---|---|---|---|---|---|
| `round()` | column width, image height | 125 | 118 | 15.4 | `@supports` fallbacks in 1.2 and 1.6: the column may end on a part character, an image may end between rows. Nothing overlaps. |
| `light-dark()` | colour tokens | 123 | 120 | 17.5 | fallback block in 3.4 |
| `cqi` units, `container-type` | image height | 105 | 110 | 16 | same fallback as `round()` |
| `content` alt text (`/ ""`) | hiding borders from screen readers | 77 | 128 | 17.4 | first `content` line applies; a screen reader may read border characters |
| `:has()` | prototype switches only | 105 | 121 | 15.4 | not used in production |
| `ch` unit | everything | 27 | 1 | 7 | none needed |

Not used, on purpose: the `lh` unit (Chrome 109, Firefox 120, Safari 16.4). `var(--lh)` does the
same job everywhere and keeps one source for the row height.

## 2. Font

### 2.1 Recommendation and runners-up

| | **Inconsolata** (recommended) | JetBrains Mono | Intel One Mono |
|---|---|---|---|
| Version | 3.001, variable | 2.304, variable | 1.006, variable |
| Licence | SIL OFL 1.1, no reserved name | SIL OFL 1.1, no reserved name | SIL OFL 1.1, reserved name "Intel" |
| Self-host and subset | allowed | allowed | allowed, but the subset must be renamed (ours: "One Mono WF") |
| Weights in the subset | 400 to 700, one variable file | 400 to 700, one variable file | 400 to 700, one variable file |
| True italic | **none** | yes, second file | yes, second file |
| woff2 after subsetting | **21,472 bytes** | 16,684 + 18,112 italic | 19,564 + 21,012 italic |
| Box drawing U+2500-257F | 128 of 128 | 128 of 128 | 128 of 128 |
| Block elements U+2580-259F | 32 of 32 | 32 of 32 | 32 of 32 |
| Font size | 17.5px | 16.667px | 16.287px |
| Cell | 8 x 24px | 10 x 22px | 10 x 22px |
| Columns at 360 / 768 / 1440px | 43 / 80 / 80 | 34 / 74 / 80 | 34 / 74 / 80 |
| Whole device pixels at 125 % and 175 % scaling | yes | no | no |
| File | `fonts/inconsolata-wf.woff2` | `fonts/jetbrains-mono-wf.woff2`, `-italic-wf.woff2` | `fonts/one-mono-wf.woff2`, `-italic-wf.woff2` |

Licence texts are in `prototypes/fonts/OFL-*.txt` and must ship beside the font files.

**The case for each.**
- **Inconsolata:** the cleanest joins of any font tested, the most columns on a phone, one small
  file, and a face that is not on every developer site.
- **JetBrains Mono:** the safe, familiar choice with a real italic, at the cost of nine columns on
  a phone and faint seams in solid block art in four of seven test runs.
- **Intel One Mono:** the most legible and friendliest of the three, with clean joins, but it
  must be renamed to be subset and it lacks arrows and some symbols.

Also tested and rejected: Monaspace Neon (clean, but a 1.24 line-height and a reserved name),
Iosevka Fixed (uneven lines in Firefox and WebKit at 1x), IBM Plex Mono and Geist Mono (gaps in
vertical lines in Firefox), Cascadia Mono (vertical lines break at any line-height above 1.16),
Commit Mono and JuliaMono (solid blocks are far shorter than a comfortable line), Fira Code,
Source Code Pro and Noto Sans Mono (seams), 0xProto (no block elements), Departure Mono (one weight).

### 2.2 How the subset is built

`prototypes/tools/build-fonts.py` (fonttools). For Inconsolata it:
1. rescales the em from 1000 to 1120 units,
2. pins the width axis at 89.2857 (between SemiCondensed 87.5 and Normal 100), which makes the
   advance exactly 512/1120 em, and keeps weight 400 to 700 as an axis,
3. keeps Basic Latin, Latin-1, general punctuation, arrows, Box Drawing, Block Elements and a few
   symbols (393 characters; the list is `UNICODES` in the script),
4. drops hinting and OpenType layout features, and writes woff2.

Not in the Inconsolata subset: U+2011, U+201B, U+201F and the geometric squares and triangles
(U+25A0, 25A1, 25AA, 25AB, 25B2, 25B6, 25BC, 25C0).

**Characters the design may use:** ASCII, Latin-1, `– — ‘ ’ “ ” • …`, Box Drawing, Block Elements.
All three fonts have these. Do not use arrows or geometric shapes in components: Intel One Mono
has no arrows.

Copy `prototypes/fonts/inconsolata-wf.woff2` into the site unchanged. Do not let the build subset
or re-encode it again.

### 2.3 Join test

Page: `prototypes/font-test.html`. For each font it draws a 24 x 6 lattice of `┌ ┬ ┐ ├ ┼ ┤ └ ┴ ┘`
(a line through every cell edge) and a 24 x 4 block of `█`, in black on white.
`tools/analyze-joins.py` walks every line pixel by pixel.

Engines: Chromium 160.0.8195.19 and Firefox 162.0 (Playwright, headless) at device pixel ratios
1, 1.5 and 2; WebKitGTK 2.54.5 (the system engine, headless) at 1.

Each cell reads: gap in vertical lines / gap in horizontal lines / lightest pixel inside the solid
block. All on a 0 to 255 scale, where 0 is a perfect join and 255 is a line cut through.

| | Chromium 1x | Chromium 1.5x | Chromium 2x | Firefox 1x | Firefox 1.5x | Firefox 2x | WebKit 1x |
|---|---|---|---|---|---|---|---|
| **Inconsolata** | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 7 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 7 / 0 / 0 |
| JetBrains Mono | 0 / 0 / 0 | 0 / 0 / 12 | 0 / 0 / 12 | 19 / 14 / 0 | 0 / 0 / 51 | 0 / 0 / 0 | 35 / 13 / 49 |
| Intel One Mono | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 4 / 3 / 5 | 0 / 0 / 2 | 0 / 0 / 0 | 4 / 3 / 5 |

- **No gaps:** no line is cut in any font in any run. **No visible overlaps:** borders are one
  opaque colour, so the overlap that makes the join cannot be seen.
- The 7 for Inconsolata is a 3 % ripple in the darkness of vertical lines at 1x in the two
  FreeType-based engines. It cannot be seen at normal size.
- Measured cell: 8 x 24px for Inconsolata in all three engines. The runners-up measure 10 x 22 in
  Chromium and Firefox and 9.994 x 22 in WebKit, which rounds their fractional font size down.
- Raw numbers: `docs/design/screenshots/font-test.results.txt`. Screenshots:
  `font-test.chromium.{1,1.5,2}x.png`, `font-test.firefox.{1,1.5,2}x.png`,
  `font-test.webkit.font-{inc,jbm,one}.1x.png`, all in `docs/design/screenshots/`.
- **Not tested:** Safari on macOS or iOS. WebKitGTK shares WebKit's layout but not Apple's text
  rasteriser. UI Lead checks Safari in the Phase 2 review; if it shows a seam, the fix is one
  more pixel of overlap in 1.5.

### 2.4 Loading and the fallback stack

```html
<link rel="preload" href="…/inconsolata-wf.woff2" as="font" type="font/woff2" crossorigin>
```
```css
@font-face { font-family: "Inconsolata WF"; src: url("…/inconsolata-wf.woff2") format("woff2");
             font-weight: 400 700; font-style: normal; font-display: swap; }
```

Until it loads, text is set in a system monospace scaled so that **one character is still
0.457143 em (8px) wide**, with the same ascent and descent. Nothing re-wraps and no box moves.

| Family name | `src` | `size-adjust` | `ascent-override` | `descent-override` | `line-gap-override` |
|---|---|---|---|---|---|
| `WF Fallback Menlo` | `local("Menlo Regular"), local("Menlo")` | 75.93% | 113.1% | 25% | 0% |
| `WF Fallback Consolas` | `local("Consolas")` | 83.15% | 103.3% | 22.9% | 0% |
| `WF Fallback DejaVu` | `local("DejaVu Sans Mono")` | 75.93% | 113.1% | 25% | 0% |
| `WF Fallback Liberation` | `local("Liberation Mono"), local("Courier New"), local("Droid Sans Mono")` | 76.18% | 112.7% | 25% | 0% |

- Each family also has a `font-weight: 700` face from the font's bold (`local("Menlo Bold")`,
  `local("Consolas Bold")`, `local("DejaVu Sans Mono Bold")`, `local("Liberation Mono Bold"),
  local("Courier New Bold")`) with the same four descriptors. The exact rules are at the top of
  `prototypes/proto.css`.
- `size-adjust` = 0.457143 / the fallback's own advance (Menlo and DejaVu 0.60205 em, Consolas
  0.54980 em, Liberation, Courier New and Droid 0.60010 em).
- **Measured** in Chromium and Firefox with DejaVu Sans Mono and Liberation Mono: cell 8.000px,
  page height identical, first baseline identical (18px from the top of the row) before and after the swap.
- **Not measured:** Menlo and Consolas are not installed on the test machine. Their values come
  from the fonts' published advance widths. Check both in Phase 2.
- Safari applies `size-adjust` (17+) but not the three override descriptors (preview only). The
  line-height is fixed, so no box moves; text may sit about 1px higher or lower until the swap.
- The last entry, plain `monospace`, is unadjusted. It is reached only where none of the named
  fonts exist.
- If the Astro Fonts API cannot emit these descriptors, write these `@font-face` rules by hand
  and use the API for the web font only.

### 2.5 Emphasis without an italic

Inconsolata has no italic. `em` and `i` are `font-style: italic` and the browser slants the
regular face. The slanted glyphs keep their advance, so the grid holds. `font-synthesis-weight:
none` stays on; do not set `font-synthesis: none`.

### 2.6 If the owner picks a runner-up

Only these values change. Component drawings, states and layouts are in characters and stay as
they are; pages have fewer columns below 82 x 10px = 820px.

| | JetBrains Mono | Intel One Mono |
|---|---|---|
| `--font` first family | `"JetBrains Mono WF"` | `"One Mono WF"` |
| `--fs` | `1.0416667rem` (16.667px) | `1.0179153rem` (16.287px) |
| `--lh` | `1.375rem` (22px) | `1.375rem` (22px) |
| Breakpoints | 38.75rem, 46.875rem (62 and 75 columns x 10px) | same |
| Fallback `size-adjust`: Menlo, DejaVu / Consolas / Liberation group | 99.66% / 109.13% / 99.98% | 101.98% / 111.68% / 102.32% |
| Fallback ascent / descent, before dividing by `size-adjust` | 102% / 30% | 109% / 29% |
| Italic | add the italic file as `font-style: italic` | same |

## 3. Colour

### 3.1 Neutrals

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | page | `#f4f3ee` | `#0e0e0d` |
| `--fg` | text, button frames | `#151513` | `#e9e7e0` |
| `--dim` | secondary text, borders (`--rule`), list markers | `#5b5a54` | `#a09e96` |
| `--faint` | disabled text and frames only | `#8a8880` | `#6e6c66` |

There is one background. No surface, card or code-block tint exists.

### 3.2 Accent candidates

| | Light | Dark | One-line case |
|---|---|---|---|
| **Amber** (default in the spec) | `#8f5200` | `#f2a93b` | Warm phosphor on near-black: the most at home with terminal type, and the calmest. |
| Cobalt | `#1d4fd0` | `#7ea6ff` | The colour people already read as "link": the clearest affordance, the least distinctive. |
| Coral | `#b8321f` | `#ff7f6e` | The liveliest and the closest to the playful name; it shouts a little in light theme. |

### 3.3 Contrast

Computed by `prototypes/tools/contrast.py` (WCAG 2.x relative luminance). AA needs 4.5:1 for text
and 3:1 for non-text. Every pair passes.

| Pair | Light, on `#f4f3ee` | Dark, on `#0e0e0d` | Needs |
|---|---|---|---|
| `--fg` text | 16.46:1 | 15.61:1 | 4.5 |
| `--dim` text and borders | 6.23:1 | 7.20:1 | 4.5 |
| `--faint` disabled frame | 3.20:1 | 3.68:1 | 3 (disabled controls are exempt; it passes anyway) |
| Amber: link text; focus fill and ring; text in `--bg` on an amber fill | 5.60:1 | 9.67:1 | 4.5 text, 3 ring |
| Cobalt: the same three uses | 6.13:1 | 8.08:1 | 4.5 text, 3 ring |
| Coral: the same three uses | 5.38:1 | 7.83:1 | 4.5 text, 3 ring |

Link text against body text is below 3:1 for every accent (1.6 to 3.1), so **links are always
underlined**; colour is never the only cue.

### 3.4 Where the accent may appear

Only here:
1. Link text and its underline, in running text (4.4).
2. The focus-visible indicator of any control: its fill, its ring, or its frame (4.3 to 4.5).
3. The brackets around the current page in the nav (4.3).
4. The cursor block `█` after the typewriter line (5.2, 5.3).
5. The link hover fill (4.4).

Nowhere else: not headings, borders, the hero, code, buttons at rest, or the favicon.

### 3.5 Themes

The tokens in 1.4 use `light-dark()`, so the theme is one property:

```css
:root { color-scheme: light dark; }                 /* follow the system */
:root[data-theme="light"] { color-scheme: light; }  /* manual choice     */
:root[data-theme="dark"]  { color-scheme: dark; }
```

Fallback for browsers without `light-dark()`:

```css
@supports not (color: light-dark(#000, #fff)) {
  :root { --bg: #f4f3ee; --fg: #151513; --dim: #5b5a54; --faint: #8a8880; --accent: #8f5200; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { --bg: #0e0e0d; --fg: #e9e7e0; --dim: #a09e96; --faint: #6e6c66; --accent: #f2a93b; }
  }
  :root[data-theme="dark"] { --bg: #0e0e0d; --fg: #e9e7e0; --dim: #a09e96; --faint: #6e6c66; --accent: #f2a93b; }
}
```

- `html { background: var(--bg); color: var(--fg); }`.
- `<meta name="color-scheme" content="light dark">` in the head, so the first paint is already
  the right colour.
- Selection: `::selection { background: var(--fg); color: var(--bg); }`.
- Forced colours: nothing to do. Every border is text, so it takes the system text colour.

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
| `em`, `i` | 400, slanted (2.5) | | inherit | | |
| `small`, meta lines, captions | 400 | | `--dim` | | |

- One `h1` per page. On the home page it is visually hidden (the wordmark stands in for it).
- The heading rule: the heading is `width: fit-content; max-width: 100%`; its `::after` is
  `display: block; width: 0; min-width: 100%; height: var(--lh); overflow: hidden;
  white-space: nowrap; color: var(--rule); font-weight: 400` with a run as content. A heading
  that wraps gets a rule as wide as its longest row.
- **Long-form prose** is the same elements inside `.flow`, at `--measure` (72 characters; 43 at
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

**At 360px:** the same, wrapping at 43 columns. Nothing changes but the row count.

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

**At 360px (43 columns):**

```text
┌─ Box ───────────────────────────────────┐
│ A box of any height. Its border is      │
│ text: four pieces cut from long runs of │
│ box-drawing characters.                 │
│                                         │
│ It grows a row at a time.               │
└─────────────────────────────────────────┘
```

### 4.3 Nav bar

**60 columns and up** (shown at 80): 3 rows.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                      [about] projects  blog  contact    [x] dark │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Below 60 columns** (shown at 43): 5 rows, with `├` and `┤` joining the divider to the frame.

```text
┌─────────────────────────────────────────┐
│ WobbbleFoot                    [x] dark │
├─────────────────────────────────────────┤
│[about] projects  blog  contact          │
└─────────────────────────────────────────┘
```

- Markup: `nav[aria-label="Site"]` holding the home link, a `ul` of four links and the theme toggle.
- Layout: CSS grid, `column-gap: 2ch`, `padding: var(--lh) 1ch`.
  Wide: `grid-template: "home links toggle" var(--lh) / 1fr auto auto`.
  Narrow: `grid-template: "home toggle" var(--lh) "rule rule" var(--lh) "links links" var(--lh) / 1fr auto`.
- Frame: 1.5, known height. Narrow pieces: `"┌" run "\A│\A├" run "\A│\A└" run` and `"┐\A│\A┤\A│\A┘"`.
- Every item is its label with **one cell of padding each side** (`padding: 0 1ch`), so the four
  links are 32 cells: 7 + 10 + 6 + 9. Items touch; the padding is the gap.
- The home link is bold. Labels are lowercase. Text is `--fg`, no underline.
- The narrow form needs 34 columns (32 for the links plus the frame) and fits a 320px phone.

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
| current page | `aria-current="page"`; label bold; the two padding cells become `[` and `]` in `--accent`, weight 400. Width does not change. |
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
- A label is at most 30 characters. Buttons do not wrap or stretch.
- Two buttons side by side are 2ch apart; stacked, 0 rows apart is wrong, use 1.

**One-row button**, for dense places (grid overlay toggle, small actions): the label between
brackets, `[ copy ]`. Brackets are `--dim` generated content, `"[ "` and `" ]"`. Hover: fill
`--fg`, text and brackets `--bg`. Focus-visible: fill `--accent`. Disabled: all `--faint`.

**At 360px:** the same. A label longer than 30 characters is a copy bug, not a layout case.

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
- Numeric columns: `text-align: right` (class `num`).
- A table has one state.
- **At 360px:** the table sits in a wrapper that scrolls sideways when the table is wider than
  43 columns: `overflow-x: auto; scrollbar-width: none` (and `::-webkit-scrollbar { display:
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

**At 360px (43 columns):** the long line wraps inside the frame.

```text
┌─ grid.css ──────────────────────────────┐
│ /* one cell is 1ch wide and one line ta │
│ ll */                                   │
│ body {                                  │
│   width: min(80ch, round(down, 100% - 2 │
│ ch, 1ch));                              │
│ }                                       │
└─────────────────────────────────────────┘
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
- **At 360px:** the same, 43 columns.

### 4.10 Theme toggle

**Dev Lead's question: two states is right.** Keep the accessible name "Dark theme".

```text
[ ] dark    [x] dark
light       dark
```

- Markup: `<button role="switch" aria-checked="true|false" aria-label="Dark theme">`. Visible
  text is `dark`, preceded by generated content `"[x] "` when checked and `"[ ] "` when not.
- It is a nav item (4.3): one cell of padding each side, 10 cells in all, same hover, focus and
  active states.
- Checked means the page is dark right now, whether the system or the reader chose it.
- Behaviour: with no stored choice the site follows the system. A click sets `data-theme` to
  the opposite of what is showing and stores it. **If the new choice equals the system
  setting, remove the stored value and the attribute**, so the site follows the system again.
  That is the way back to "system", with no third state.
- Without JavaScript the button is hidden (`hidden` in the markup, removed by the script) and
  the system setting applies.
- **At 360px:** it sits at the right of the first nav row.

### 4.11 Favicon

**Dev Lead's question.** The bold `W` of the wordmark, off-white on a near-black tile. Same in
both themes (browser tabs do not follow the page theme).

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

- Ship `favicon.svg` as is, plus `favicon-32.png` and `apple-touch-icon.png` (180 x 180) rendered
  from it. No rounded corners.
- Head: `<link rel="icon" href="…/favicon.svg" type="image/svg+xml">`,
  `<link rel="icon" href="…/favicon-32.png" sizes="32x32">`,
  `<link rel="apple-touch-icon" href="…/apple-touch-icon.png">`, each through the base-path helper.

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
@keyframes vt-out { to { opacity: 0; } }
@keyframes vt-in  { from { opacity: 0; transform: translateY(8px); } }
```

The nav bar has its own transition name, so it holds still while the page under it changes. With
reduced motion, add `@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }`.
Astro prefetch stays on; there is no client router.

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

- `--n` is the number of characters, set inline by the component: `style="--n: 29"`.
- The cover's own content is a `█` at its left edge, so the cursor rides the reveal.
- One line only, at most 34 characters, on a plain `--bg` background. The home page tagline is
  the only use in the first pass.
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
that starts by itself. `--n` must be set on a common parent or on both spans.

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
  computes both at build time. (The prototype's strings are hand-shuffled; use this rule.)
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
- Add `@media print { .reveal { animation: none; } }`.

## 6. Hero

### 6.1 The wordmark

Half-block pixel art: each cell holds two stacked pixels (`█` both, `▀` upper, `▄` lower, space
neither). The source pixel maps and generator are `prototypes/tools/gen-wordmark.py`; the text
files are in `prototypes/art/`.

**Wide: 73 columns x 6 rows**, used from 73 columns (`min-width: 37.5rem`). Row 0 is empty
headroom. File: `art/wordmark-wide.txt`.

```text

██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██     ██     ██     ██        ██                    ██
██ ██ ██ ▄█▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██ ▄█▀▀█▄ ██▀▀▀  ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██     ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██ ▀█▄▄█▀ ██     ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄
```

**Narrow: 32 columns x 9 rows**, used below 73 columns. A lighter face, "Wobbble" over "Foot".
Row 0 is headroom and row 4 is blank. File: `art/wordmark-narrow.txt`.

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

- Markup: both forms are in the page, each a `<pre class="art" aria-hidden="true">`; CSS shows
  one (`display: none` on the other). After them, `<h1 class="vh">WobbbleFoot</h1>` (visually
  hidden) and the tagline.
- `.art { white-space: pre; overflow: hidden; user-select: none; color: var(--fg); }`. The
  wordmark is `--fg` only. It starts in column 0.
- The hero is: wordmark, one blank row, the tagline with typewriter and cursor (5.2, 5.3).

### 6.2 Server-rendered first frame

The resting wordmark above **is** the first frame: literal text in the HTML. Its box is 6 or 9
rows from the first paint, so nothing shifts. Without JavaScript the page is complete and still.

To stop the finished wordmark flashing before it assembles, the inline head script (the one that
sets the theme) adds class `js` to `<html>`, and:

```css
@media (prefers-reduced-motion: no-preference) {
  .js .art[data-hero] { opacity: 0; animation: art-failsafe 1ms linear 1500ms forwards; }
  .js .art[data-hero][data-live] { opacity: 1; animation: none; }
}
@keyframes art-failsafe { to { opacity: 1; } }
```

The hero script sets `data-live` on its first frame. If the script never runs, the wordmark
appears by itself after 1.5 seconds.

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
- If the viewport crosses 37.5rem it re-reads which `pre` is visible and starts from rest.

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

- **Radius:** 72px (9 columns, 3 rows), measured from the pointer to each cell's centre.
- **Effect:** a cell inside the radius gets energy `max(current, 1 - distance / 72)`. A cell that
  is filled at rest is drawn by its energy: 0.66 and up `░`; 0.33 and up `▒`; 0.10 and up `▓`;
  below 0.10 its resting character. The wordmark thins out under the pointer. Empty cells do not
  change.
- **Decay:** every frame, `energy *= 0.5 ^ (dt / 220)`: a half-life of 220ms. A moving pointer
  leaves a trail that heals behind it in about 700ms.
- The loop stops when every cell's energy is below 0.02.

### 6.6 Touch

`pointerdown` with `pointerType` of `touch` starts a **ripple** from the touch point: a ring of
radius `240 * easeOut(t / 600)` px over 600ms, 28px wide either side. A cell gets energy
`max(current, 1 - |distance - radius| / 28)` while the ring covers it, then decays as in 6.5.
The script never calls `preventDefault`, so scrolling is unaffected.

### 6.7 Idle

When the assemble has finished, every cell's energy is below 0.02, and the hero is on screen:
every 6000ms the three b's hop one pixel (half a row), one after another.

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
50 empty columns each side; at 360px it is 43 wide with 1 each side. The first and last rows,
blank, are the `body` padding. Trailing spaces are trimmed; every row is as wide as the column. Copy is placeholder (real content is out of scope).

Common to every page: the nav bar (4.3), then `main`, then a footer of an `hr` and one `--dim` line.

### 7.1 Home

Sections after the hero each start with a titled rule and carry `.reveal`. Projects are boxes;
writing is a list of `date  title` rows where the title is a link.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                       about  projects  blog  contact    [x] dark │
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

┌─────────────────────────────────────────┐
│ WobbbleFoot                    [x] dark │
├─────────────────────────────────────────┤
│ about  projects  blog  contact          │
└─────────────────────────────────────────┘

▄   ▄      ▄    ▄    ▄    ▄
█   █  ▄▄  █▄▄  █▄▄  █▄▄  █  ▄▄
█ █ █ █  █ █  █ █  █ █  █ █ █▄▄█
▀▄▀▄▀ ▀▄▄▀ █▄▄▀ █▄▄▀ █▄▄▀ █ ▀▄▄▄

▄▄▄▄
█     ▄▄   ▄▄  ▄█▄
█▀▀  █  █ █  █  █
█    ▀▄▄▀ ▀▄▄▀  █▄

Personal site, set on a grid.█


── About ──────────────────────────────────

Two or three sentences of introduction.
Placeholder copy until real content exists;
it is out of scope for the first pass.

┌───────────────┐
│ More about me │
└───────────────┘


── Projects ───────────────────────────────

┌─ Project one ───────────────────────────┐
│ One line on what it is and why it       │
│ exists.                                 │
└─────────────────────────────────────────┘

┌─ Project two ───────────────────────────┐
│ One line on what it is and why it       │
│ exists.                                 │
└─────────────────────────────────────────┘


── Writing ────────────────────────────────

2026-12-16  Notes on a character grid


── Contact ────────────────────────────────

One line on how to get in touch.

───────────────────────────────────────────
© 2026 WobbbleFoot

```

### 7.2 Styleguide

One section per component of section 4, plus Motion and Hero, each under a titled rule and
showing every state as drawn in this spec. The grid overlay toggle (1.7) is the first thing
under the heading.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                       about  projects  blog  contact    [x] dark │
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


── Theme toggle ────────────────────────────────────────────────────────────────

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

┌─────────────────────────────────────────┐
│ WobbbleFoot                    [x] dark │
├─────────────────────────────────────────┤
│ about  projects  blog  contact          │
└─────────────────────────────────────────┘

STYLEGUIDE
══════════

[ ] grid overlay


── Typography ─────────────────────────────

(every state of the component, as drawn in
section 4)


── Boxes and borders ──────────────────────

(every state of the component, as drawn in
section 4)


── Nav bar ────────────────────────────────

(every state of the component, as drawn in
section 4)


── Links ──────────────────────────────────

(every state of the component, as drawn in
section 4)


── Buttons ────────────────────────────────

(every state of the component, as drawn in
section 4)


── Lists ──────────────────────────────────

(every state of the component, as drawn in
section 4)


── Tables ─────────────────────────────────

(every state of the component, as drawn in
section 4)


── Code ───────────────────────────────────

(every state of the component, as drawn in
section 4)


── Dividers ───────────────────────────────

(every state of the component, as drawn in
section 4)


── Theme toggle ───────────────────────────

(every state of the component, as drawn in
section 4)


── Motion ─────────────────────────────────

(every state of the component, as drawn in
section 4)


── Hero ───────────────────────────────────

(every state of the component, as drawn in
section 4)


───────────────────────────────────────────
© 2026 WobbbleFoot

```

### 7.3 Stub page (about, projects, blog index, contact)

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                      [about] projects  blog  contact    [x] dark │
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

┌─────────────────────────────────────────┐
│ WobbbleFoot                    [x] dark │
├─────────────────────────────────────────┤
│[about] projects  blog  contact          │
└─────────────────────────────────────────┘

ABOUT
═════

This page is a stub. Real content is out of
scope for the first pass.

┌──────────────┐
│ Back to home │
└──────────────┘


───────────────────────────────────────────
© 2026 WobbbleFoot

```

The blog index is this layout with the `date  title` list of 7.1 in place of the paragraph.

### 7.4 Blog post

A meta line in `--dim` sits directly under the heading rule. The body is long-form prose (4.1).
The `▒` rows stand for an image (1.6). A link back to the index closes the post.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                       about  projects [blog] contact    [x] dark │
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
│ const cell = { w: '1ch', h: '1.5rem' };                                      │
└──────────────────────────────────────────────────────────────────────────────┘

│ A quotation, with its rule down the left edge.

━━━━━━━━━━━━━━
Cell    Value
──────────────
Width   1ch
Height  1.5rem
━━━━━━━━━━━━━━

▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
Image: its box is rounded up to whole rows.

────────────────────────────────────────────────────────────────────────────────

< All posts

────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**360px**

```text

┌─────────────────────────────────────────┐
│ WobbbleFoot                    [x] dark │
├─────────────────────────────────────────┤
│ about  projects [blog] contact          │
└─────────────────────────────────────────┘

NOTES ON A CHARACTER GRID
═════════════════════════
2026-12-16 · 4 min read

Opening paragraph of the post, set to a
measure of 72 characters at most. Prose
wraps at whole characters and every row is
one line tall.


A section heading
─────────────────

A paragraph with a link, strong text,
emphasis and inline `code`.

• A list item
• Another list item

┌─ js ────────────────────────────────────┐
│ const cell = { w: '1ch', h: '1.5rem' }; │
└─────────────────────────────────────────┘

│ A quotation, with its rule down the left
│ edge.

━━━━━━━━━━━━━━
Cell    Value
──────────────
Width   1ch
Height  1.5rem
━━━━━━━━━━━━━━

▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
Image: its box is rounded up to whole rows.

───────────────────────────────────────────

< All posts

───────────────────────────────────────────
© 2026 WobbbleFoot

```

### 7.5 404 (S6)

The digits are the wordmark's bold face, 20 columns x 5 rows, file `art/404.txt`, in a
`<pre class="art" aria-hidden="true">`. The `h1` is real and visible. The button goes home. The
page has `<meta name="robots" content="noindex">`. No hero script runs here.

**1440px**

```text

┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                       about  projects  blog  contact    [x] dark │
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

┌─────────────────────────────────────────┐
│ WobbbleFoot                    [x] dark │
├─────────────────────────────────────────┤
│ about  projects  blog  contact          │
└─────────────────────────────────────────┘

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


───────────────────────────────────────────
© 2026 WobbbleFoot

```

## 8. Evidence

All in `docs/design/screenshots/`, made by `prototypes/tools/shots.mjs` and the font-test tools.

| File | Shows |
|---|---|
| `proto.{360,768,1440}.{dark,light}.grid.png` | the prototype at each width and theme with the grid overlay (Chromium) |
| `proto.1440.dark.grid.firefox.png`, `proto.360.light.grid.firefox.png` | the same in Firefox |
| `font.{inconsolata,jetbrains-mono,one-mono}.1440.dark.png`, `….360.light.png` | each font candidate |
| `accent.{amber,cobalt,coral}.{dark,light}.png` | each accent candidate |
| `font-test.*.png`, `font-test.results.txt` | the join test of 2.3 |

To see it live: open `prototypes/index.html` from disk. Its controls box switches accent, font and
grid overlay; the nav toggle flips the theme.

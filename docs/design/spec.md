# Design spec

The design system for WobbbleFoot's personal site. **Final** as of 2026-12-16: the owner chose
JetBrains Mono, the coral accent and a single dark theme. Dev Lead builds from this file alone.
`prototypes/proto.css` is the reference implementation: where prose and CSS disagree, tell UI Lead
and take the CSS. Every measurement below was taken from the prototype on 2026-12-16 with the
tools in `prototypes/tools/`.

**Since the first pass was signed off (2026-12-18, Q40; P13, DL-40):** once Dev Lead has ended
the prototype freeze, the site's own `src/` is the authority for the fonts, the art and the
stylesheet, and `prototypes/` is the record of what was measured and approved. This file
stays the authority for the design's rules. At sign-off `proto.css` and the site's stylesheet
were the same in 255 of 265 rules, and the rest are named in the UI Lead log (review entry
of 2026-12-17 23:25); nothing keeps the two in step from here on. A design change is written
here first, tried on a copy of the site, and built by Dev Lead; the handoff entry of the UI
Lead log says how.

**Answers to Dev Lead's questions:** code colours in 4.8, table alignment in 4.7, favicon in 4.10,
touch targets in 4.11, the skip link in 4.12, the 404 page in 7.5. There is no theme toggle and no
light theme (3.4).

**Amended for Phase 2 on 2026-12-17.** The font, the accent, the theme, the cell and every token
are unchanged. What changed, by item of the UI Lead brief:

| Item | Change | Section |
|---|---|---|
| UL-1 | `@font-face` rules are written by hand; Astro's Fonts API is not used | 2.4 |
| UL-2 | who checks Safari, Menlo and Consolas | 2.3, 2.4, 6.1 |
| UL-3 | the first second has a budget; typewriter and assemble retimed | 5.2, 5.3, 5.7, 6.4 |
| UL-4 | the hero script is inline; failsafe 600ms; the late rule | 6.2, 6.3 |
| UL-5 | the intro plays once per session; replay switch | 5.6 |
| UL-6 | at most three idle hops per page view | 6.7 |
| UL-7 | scroll reveals are triggered, not tied to scroll position, and rest | 5.5 |
| UL-8 | the grid overlay toggle is a checkbox that works without JavaScript | 1.7, 4.5 |
| UL-9 | empty and worst-case states | 4.2, 4.8, 7.1, 7.2, 7.3 |
| UL-10 | ten small decisions | 1.6, 3.3, 3.4, 4.2, 4.4, 4.7, 4.11, 5.1, 6.6, 7 |
| UL-11 | stub pages say one plain line (the line itself is now UL-24's) | 7.3 |
| UL-12 | seam limits for every measured ratio | 6.1 |
| UL-22 | ten questions from Dev Lead and Master, a to j | a 6.1, 7.1; b, c 1.3, 7; d, e 1.6; f 4.3, 7.2; g 1.4; h 4.5; i 4.7; j 7.1 |
| UL-23 | the pointer and tap effect thins with quarter blocks, not shades; the inline-script cap is 3,000 B | 6.1, 6.3, 6.4, 6.5, 6.6 |
| UL-24 | stub pages and empty lists say "Under construction." | 7.2, 7.3 |
| UL-25 | WebKit seams are not measured yet; a box inside a pressed button; `!important` on the table arrow | 1.7, 2.3, 4.7, 6.1, 8 |
| UL-27 | Menlo and Consolas measured; the fallback font has a tolerance | 2.4 |
| UL-28 | wide screens (owner decisions Q25 and Q26): from 1500px a sheet of 146 columns under a double-size wordmark; from 2240px a cell of 15 x 33px; the contents block of a post; two blank rows above the nav, as built | 0, 1.1 to 1.8, 2.3, 2.4, 4.2, 4.3, 4.7 to 4.9, 4.11 to 4.13, 5.5, 5.7, 6.1 to 6.7, 7, 8 |
| UL-29 | what the first second is counted from when a browser reports no first contentful paint; the fallback font's limit for a box's width | 2.4, 5.7 |
| UL-30 | the pointer and tap effect is subtler (owner decision Q27): a smaller radius, at most two quarters taken, a faster heal, a small ring on a tap | 6.3, 6.5, 6.6 |
| UL-32 | the o stands under the arm of the F in all three wordmarks (owner decision Q29): the wide form is 71 columns and the double-size form 142; the sheet stays 146 | 0, 1.2, 5.7, 6.1, 6.4, 6.7, 7.1 |
| UL-31, UL-33 | the owner's character on the home page, in a band of her own with a quote (owner decisions Q31 to Q34): block art in three sizes and nine colours, eight of them hers alone; a credit line in the home page's footer | 1.2, 1.7, 1.8, 3.1, 3.3, 3.4, 4.1, 5.7, 6.9, 7, 7.1, 8 |
| UL-34 | the band as the owner decided it (Q35 to Q38): from 750px she and the quote stand side by side, below it the quote is under her; the credit names the artist only; her text for a screen reader names nobody | 1.2, 1.7, 4.1, 5.7, 6.9, 7.1, 8 |
| UL-35 | the owner reversed the two sides so that she faces the quote: from 750px **the quote stands at the left and she at the right**. She is not mirrored | 1.2, 1.7, 6.9, 7.1, 8 |
| UL-36 | three points from the build of the band: each of her 27 `pre` is `aria-hidden`; her seams are measured in every size at both cells; the weight of the band on the site | 5.7, 6.9, 8 |
| UL-37 | what a seam in the character is, and is not: a reading of 129 on Windows was two of her colours mixed by subpixel rendering, with no page in it; the check now tells the two apart | 1.7, 6.9, 8 |
| UL-17 to UL-21 | the review of the build: three lines of this spec now say what the build does or should do: the post list's grid track, `contain` on block art, and keyboard focus on the styleguide's state samples | 6.1, 7.1, 7.2, 8 |

Also new since the first edition: standalone links (4.4), the one-row checkbox (4.5), and the
first statements of the hero script as literal code (6.3). Measurements for the amendments were
taken on 2026-12-17 with the same tools; the evidence list is in section 8.

**Amended for wide screens on 2026-12-17 (UL-28).** The owner chose the layout from
`prototypes/wide/c-home.html` and `c-post.html`; those two pages and the last part of
`prototypes/proto.css` ("1.2 Wide screens") are the reference. Below 1500px nothing changes.
From 2240px the cell is larger; every other token is unchanged.

**Amended for the character on 2026-12-17 (UL-33).** The owner approved the drawing and her
colours (Q31, Q32), asked for a band of her own under the wordmark with a quote, as on the
first site (Q33), and for a credit (Q34). The reference is `prototypes/wide/c-home.html` and
the part "6.9 The character" of `prototypes/proto.css`. Everything about her is in 6.9 and
7.1. **The band is final (UL-34, UL-35).** The owner has seen it and decided where she and
the quote stand (Q35, then reversed so that she faces the quote), approved the small size's
eyes (Q36) and the wording (Q37), and asked for a credit that names the artist only (Q38).
The owner judges the next step live, on the site.

## 0. Direction

From `/design-consultation`, run with the closed decisions as constraints.

- **One sentence:** a terminal's discipline in the dark, where the only thing out of place is
  the name, which wobbles.
- **Aesthetic:** utilitarian and minimal. Type and box-drawing do all the work. No gradients, no
  rounded corners, no glow, no icons, no drop shadows.
- **Layout:** grid-disciplined and left-aligned. One column up to 1499px. From 1500px a sheet
  of two columns of the same measure, under a double-size wordmark (1.2). Nothing is centred
  but the column or the sheet itself.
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
     about 3 KB of script (6).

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
- The 10 x 22 cell is whole device pixels at 100, 150, 200 and 300 % display scaling. At 125 and
  175 % it is not (12.5 and 17.5 px wide); see the note in 6.1.
- Use `1ch` for every width and `var(--lh)` for every height, margin and padding. Do not use the
  `lh` unit (see 1.8) or raw px.
- Also on `body`: `font-variant-ligatures: none; font-kerning: none; font-optical-sizing: none;
  font-synthesis: none; tab-size: 4; overflow-wrap: break-word`.
- On the root: `-webkit-text-size-adjust: 100%; text-size-adjust: 100%`, or iOS inflates text in
  landscape and breaks the grid.
- Never: `letter-spacing`, `word-spacing`, `text-align: justify` or `center`, a second font
  size, `hyphens: auto`.

**From 2240px the cell is 15 x 33px (UL-28).** Two tokens change, in one rule, and nothing
else does:

```css
@media (min-width: 140rem) { :root { --fs: 1.5rem; --lh: 2.0625rem; } }
```

| | Up to 2239px | From 2240px |
|---|---|---|
| `--fs` | `1rem`: 16px | `1.5rem`: 24px |
| `--lh` | `1.375rem`: 22px | `2.0625rem`: 33px |
| one cell | 10 x 22px | 15 x 33px |

- The page is the same sheet of 146 columns (1.2) drawn one and a half times as large, so a
  2560px screen is filled as a 1920px one is: 76 % of 1920px, 86 % of 2560px.
- **Why 1.5.** A cell is 0.625 and 1.375 times the font size. Both are whole pixels only when
  the font size is a multiple of 8px, and 24px is the next one after 16px.
- The root still has no font size. `rem` is 16px at both cells, so no breakpoint moves.
- A page is set in one size: 16px, or 24px. Never both on one page.
- Lengths written in px stay as they are at both cells: the 2px a border run reaches into a
  corner (1.5), the 1px of the seam guard (6.1), the underline's 3px and the focus outline's
  2px (4.4), the pressed button's 1px (4.5), the page transition's 8px (5.1).
- The 15 x 33 cell is whole device pixels at 100, 200 and 300 % scaling. At 125, 150 and 175 %
  it is not (18.75, 22.5 and 26.25px wide). A 3840px screen at 150 % is 2560px wide to the
  page, so the fractional case is a common one. Joins and seams are measured there: 2.3, 6.1.
- At 24px a block is 33px tall, but the font's ascent is 25.5px and its descent 7.5px: half
  pixels. What that does to block art is in 6.1.

### 1.2 The column

`body` is the one page column. Everything is a child of it. It has two forms: **the column**,
at most 80 characters wide, and from a viewport of 150 characters (1500px) **the sheet**,
exactly 146 (UL-28).

```css
body { margin: 0 auto; padding: var(--lh) 0; width: min(80ch, 100% - 2ch); }      /* fallback */
@supports (width: round(down, 1px, 1px)) {
  body {
    width: min(80ch, round(down, 100% - 2ch, 1ch));
    margin-left: round(down, calc((100% - min(80ch, round(down, 100% - 2ch, 1ch))) / 2), 1ch);
    margin-right: 0;
  }
}
@media (min-width: 93.75rem) {                                                    /* the sheet */
  body { width: 146ch; }
  @supports (width: round(down, 1px, 1px)) {
    body { margin-left: round(down, calc((100% - 146ch) / 2), 1ch); }
  }
}
```

The sheet's rules come after the column's in the stylesheet: they have the same specificity,
so the later one applies.

| Viewport | Cell | Columns | Width | Left margin | Right margin |
|---|---|---|---|---|---|
| 320px (smallest supported) | 10 x 22 | 30 | 300px | 1ch (10px) | 1ch (10px) |
| 360px | 10 x 22 | 34 | 340px | 1ch (10px) | 1ch (10px) |
| 768px | 10 x 22 | 74 | 740px | 1ch (10px) | 18px |
| 1440px | 10 x 22 | 80 | 800px | 32ch (320px) | 32ch (320px) |
| 1499px | 10 x 22 | 80 | 800px | 34ch (340px) | 359px |
| 1500px | 10 x 22 | 146 | 1460px | 2ch (20px) | 2ch (20px) |
| 1920px | 10 x 22 | 146 | 1460px | 23ch (230px) | 23ch (230px) |
| 2239px | 10 x 22 | 146 | 1460px | 38ch (380px) | 399px |
| 2240px | 15 x 33 | 146 | 2190px | 1ch (15px) | 35px |
| 2560px | 15 x 33 | 146 | 2190px | 12ch (180px) | 190px |

All ten rows were measured in the prototype.

- **Narrowing rule:** the column is 80 characters wide whenever the viewport is at least 82
  characters (820px) and less than 150. Below 82 it loses one whole character for every 10px,
  keeping a gutter of at least 1ch on each side. The left margin is always a whole number of
  characters, so the column starts on a whole pixel; the right margin takes what is left over
  (under 1ch more).
- **The sheet does not narrow.** It is 146 characters or it is not there: one pixel under
  1500px the page is the 80-character column again.
- **Why 146.** 146 = 72 + 2 + 72: two columns of the prose measure with a gap of two. When the
  owner chose this layout the double-size wordmark was 146 columns too, twice the 73 of the
  wide form, and the name ended on the sheet's last column. Since UL-32 it is 142 (6.1): it
  starts in column 0 and its `t` ends four columns short of the sheet's right edge. The sheet
  does not follow it: 142 would be two columns of 70, and the measure is 72.
- **Why 150 characters, and 2240px.** The sheet, a gutter of one character each side, and 20px
  for a scrollbar, which takes up to 17px of the viewport on Windows: 1460 + 20 + 20 = 1500px,
  and at the larger cell 2190 + 30 + 20 = 2240px. With the page 17px narrower than the window
  the gutters measure 10 and 13px at 1500px and 15 and 18px at 2240px. (The prototype the owner
  judged started the sheet at 1480px. There a scrollbar left gutters of 0 and 3px. Nothing
  else differs.)
- **Without `round()`** (1.8) the sheet is centred by `margin: 0 auto` and may start on a part
  of a character. Nothing overlaps.
- **Breakpoints** are column counts written in rem (1ch = 0.625rem at the 10 x 22 cell). There
  are exactly five, all `min-width`, smallest layout first:

| Media query | Viewport | Columns | What changes |
|---|---|---|---|
| `(min-width: 22.5rem)` | 360px | 34 | nav links fit on one row (4.3); the narrow wordmark stops borrowing the gutters (6.1) |
| `(min-width: 32.5rem)` | 520px | 50 | nav bar becomes a single row (4.3); the character's middle size (6.9) |
| `(min-width: 46.875rem)` | 750px | 73 | hero uses the wide wordmark (6.1), which is 71 columns since UL-32; the breakpoint stays where it was; the quote stands at the left and the character at the right (6.9) |
| `(min-width: 93.75rem)` | 1500px | 150 | the sheet: 146 columns; the double-size wordmark (6.1); sections two by two (7.1, 7.2); a post in two columns, with its contents block (4.13, 7.4); the quote in the left column and the character in the right (6.9) |
| `(min-width: 140rem)` | 2240px | 224 of the old cell, 149 of the new | the cell becomes 15 x 33px (1.1) |

- **The character brought no breakpoint (UL-33).** Her three sizes and the quote's place
  change at 520, 750 and 1500px, where the page changes already. One rule also reads
  the window's **height**, the only one that does: on the sheet her large size shows in a
  window of 39 rows or more, and her middle size in a shorter one (6.9).
- Every component must fit in **30 columns** (a 320px viewport, which WCAG reflow requires).
- The measure for prose (`p`, `ul`, `ol`, `blockquote`) is `--measure: 72ch`, at every width.
  In the column, boxes, code blocks, tables, dividers and the hero may use all 80. On the
  sheet everything but the nav bar, the hero and the footer is 72 wide or less, in one of the
  two columns; section 7 says which.

### 1.3 Vertical rhythm

All spacing is space **above**, in whole rows, set by the flow rule. No element has a bottom margin.

```css
.flow > * + * { margin-top: var(--lh); }
.flow > * + :is(h1, h2, h3), .flow > * + section { margin-top: calc(2 * var(--lh)); }
.flow > :is(h3, h4) + * { margin-top: 0; }
```

| Between | Blank rows |
|---|---|
| top of page and nav | 2: the `body` padding and the header's flow space |
| last element and bottom of page | 1 (`body` padding) |
| the last block of `main` and the footer's rule | 1, on every page (UL-22 b) |
| the footer's rule and its line | 0 (UL-22 c) |
| any two blocks | 1 |
| anything and a following `h1`, `h2`, `h3` or `section` | 2 |
| `h3` or `h4` and the block after it | 0 |
| rows inside a box, above and below its content | 0 (the border row is the padding) |
| list items | 0 |
| on the sheet: two sections side by side (7.1) | start on the same row |
| on the sheet: two blocks under each other in the right column of a post (7.4) | 1 |
| on the sheet: a block in the right column of a post and the next section's heading | 2, as padding of the heading (7.4) |

`body`, `main`, each `section`, `.box-in`, `blockquote` and the contents block of a post (4.13)
are flow containers. The footer is not: its line sits directly under its rule, as a heading's
rule sits under the heading.

**Two blank rows lie above the nav (corrected with UL-28).** The skip link (4.12) is the first
child of `body`, so the header is a second child and takes one row of flow space under the
`body` padding. Earlier editions said one row and drew one in every wireframe. The reference
stylesheet has always given two, the site is built that way (the nav's top border is on row 2
at every width) and the owner approved those pages. The spec now says what is there; the
build does not change.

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

Plus the six run tokens in 1.5. There are no other design tokens. From 2240px `--fs` and `--lh`
take their second values (1.1); no other token changes with the width. `--ease-out` and `--ease-in`
are used by the page transition (5.1) and the scroll reveal (5.5); the reference stylesheet now
defines them and uses them there (UL-22 g).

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
- Limits: 200 columns wide, 400 rows (8800px, or 13,200px at the larger cell) tall. Beyond 400
  rows a box loses its side borders. The widest frame on the site is the sheet's nav bar: 146.
- Rounded corners, double-line boxes and heavy boxes are not part of the system. Heavy and double
  runs are used for horizontal rules only (4.1, 4.7).

### 1.6 Images and media

An image is as wide as its container, **but never wider than its own pixels and never taller
than 30 rows**. Its width is a whole number of cells and its box is rounded **up** to whole rows.
The image keeps its aspect ratio, pinned top left; the spare space, less than one row, is below it.

```css
.media { container-type: inline-size; }
.media > img, .media > a > img { display: block; max-width: 100%; height: auto; color: var(--dim); }   /* fallback */
@supports (height: round(up, 1px, 1px)) {
  .media > img, .media > a > img {
    --iw: min(100cqi, round(down, calc(var(--w, 100000) * 1px), 1ch), round(down, calc(30 * var(--lh) * var(--ar)), 1ch));
    width: var(--iw); max-width: none; height: round(up, calc(var(--iw) / var(--ar)), var(--lh));
    object-fit: contain; object-position: left top;
  }
}
.media > a { display: block; width: fit-content; }
.media > a:hover, .media > a:focus-visible, .media > a:active { background: none; }
```

- Markup: `<figure class="media" style="--ar: calc(640 / 370); --w: 640"><img width="640" height="370" ...></figure>`.
  `--ar` is intrinsic width over height and **`--w` is the intrinsic width in px, without a
  unit**. The component writes both from the image's own size.
- **Small and portrait images (UL-22 e).** The first edition drew every image the full width of
  the column, so a 300 x 400 image became 800 x 1067px. That was not intended. `--iw` is the
  smallest of three widths: the column; the image's own width, rounded down to whole cells; and
  the width at which it is 30 rows (660px) tall, rounded down to whole cells.

| Image | At 80 columns | At 34 columns | At 30 columns |
|---|---|---|---|
| 640 x 370 | 640 x 374px (17 rows) | 340 x 198px (9 rows) | 300 x 176px (8 rows) |
| 300 x 400 | 300 x 418px (19 rows) | 300 x 418px | 300 x 418px |
| 1200 x 1600 | 490 x 660px (30 rows, the cap) | 340 x 462px (21 rows) | 300 x 418px (19 rows) |

  Measured in Chromium and Firefox; every figure is whole rows tall. The image is at the left
  of the column; the figure itself is still the column's full width.
- **On the sheet** an image in a post stands in the right column, which is 72 columns (7.4):

| Image | 72 columns, cell 10 x 22 | 72 columns, cell 15 x 33 |
|---|---|---|
| 640 x 370 | 640 x 374px (17 rows) | 630 x 396px (12 rows) |
| 300 x 400 | 300 x 418px (19 rows) | 300 x 429px (13 rows) |
| 1200 x 1600 | 490 x 660px (30 rows, the cap) | 735 x 990px (30 rows, the cap) |

  Measured in Chromium and Firefox at 1920 and 2560px. **At the larger cell an image is still
  never wider than its own pixels.** Text is one and a half times as large there and a 640px
  image is not: enlarged, it would blur on a 2560px screen at 100 %.
- **A linked image (UL-22 d):** the link goes inside the figure,
  `<figure class="media" ...><a href="…"><img ...></a></figure>`, as Dev Lead built it. The link
  is a block as wide as the image and shows no hover fill; with keyboard focus it shows the
  link outline (4.4) around the image.
- `video`, `iframe` and `canvas` use the same rule.
- A `figcaption` is `--dim` text one row below (normal flow spacing).
- Markdown images need this wrapper, `--ar` and `--w`; the scaffold's default markup has none.
- **An image that fails to load** keeps its box, because the size comes from `--ar` and `--w`
  and not from the file, and shows its `alt` text in `--dim`. The build fails on an image it
  cannot read, so this state means a file went missing after the build.

### 1.7 Grid overlay and audit

The overlay is a pseudo-element on `body`, one line per cell edge. **One rule, two ways in:**

```css
body { position: relative; }
body:is(.show-grid, :has(#grid:checked))::after {
  content: ""; position: absolute; inset: 0; z-index: 10; pointer-events: none;
  background-image: linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
                    linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
  background-size: 1ch var(--lh);
}
@supports not selector(:has(*)) { .check.needs-has { display: none; } }
```

- **`body.show-grid` is the hook for scripts.** The rule is in the global stylesheet, so the
  screenshot tool can turn the overlay on by class on every route.
- **`#grid` is a real checkbox** on the styleguide, so the toggle works with JavaScript off. It
  is the one-row checkbox of 4.5, drawn `[ ] grid overlay` / `[x] grid overlay`:
  `<label class="check needs-has"><input class="vh" type="checkbox" id="grid"><span>grid overlay</span></label>`.
  No script is attached to it and its state is not stored: a reload clears it.
- **Why `:is()`.** Written as the list `body.show-grid::after, body:has(#grid:checked)::after`, the
  whole rule is dropped by a browser that does not know `:has()`, class included. `:is()` takes a
  forgiving list and drops only the part it does not know.
- **Fallback where `:has()` is missing** (before Chrome 105, Firefox 121, Safari 15.4): the
  checkbox could not do anything, so the `@supports` line hides it. The class still works.

`tools/shots.mjs` also audits the grid: every block-level box must start on a whole column and row,
be a whole number of columns wide and a whole number of rows tall. (The width is checked since
UL-28; before, a box could pass that started on a column and ended between two.) Result for the
prototype: **188 boxes, 0 off grid**, at 320, 360, 768, 1440, 1920 and 2560px in Chromium; 187
boxes, 0 off grid, at 360, 1440 and 2560px in Firefox (which counts a `button` drawn inline as
inline, and so skips it); and 189 boxes, 0 off grid, with the skip link focused at 360 and
1440px. The tool exits 1 if any box is off the grid. The overlay needs no change for the
larger cell: its lines are `1ch` and `var(--lh)` apart.

**Widths the audit covers (UL-28).** To its present widths the site's audit adds **1499, 1500,
1920, 2239, 2240 and 2560px**: one pixel below and at each of the two new breakpoints, and the
two widths "Done when" names. It screenshots 1920 and 2560px with the overlay. On those
widths it also checks what `tools/wide-shots.mjs` checks on the prototype:

| Check | Rule |
|---|---|
| sheet | the page is 146 columns from 1500px and the column of 1.2 below; the cell is 15 x 33px from 2240px and 10 x 22px below; each gutter is at least one character; the page does not scroll sideways |
| columns | from 1500px every child of a post's `article` starts in column 0 and is at most 72 wide, or starts in column 74 and is exactly 72 wide; no two of them overlap |
| sections | from 1500px every `h2` of a post after the first starts below everything before it, with two rows of padding above its text |
| contents | the contents block shows from 1500px and not below; scrolled 600px, it has moved 600px |

On a fallback font (`--block-fonts`) a gutter is judged with the limits of 2.4, as columns and
widths are: a gutter that measures within 0.25px of one character is one character. On Menlo
and Consolas the cell is up to 0.01px off 10px, so a gutter of exactly one character can
measure a hair under it (cross-platform run 50221144398; DL-39).

Result for the five pages in `prototypes/wide/` at ten widths (320, 360, 768, 1440, 1499, 1500,
1920, 2239, 2240, 2560px): **50 runs in Chromium and 50 in Firefox, 0 checks failed.**

**The character's band (UL-33).** On the home page the site's audit also checks what
`tools/mascot-shots.mjs` checks on the prototype, at its present widths and at **519, 520,
749 and 750px**, and on the sheet at the window heights each side of 39 rows (1920 x 857 and
858px, 2560 x 1286 and 1287px):

| Check | Rule |
|---|---|
| size | exactly one of her three sizes shows: the small one below 50 columns, the middle one from 50, and on the sheet the large one in a window of 39 rows or more and the middle one in a shorter window |
| layers | the nine layers of that size have one box: the same column, row, width and height |
| rule | the band's rule is one row, the row under her last row, and as wide as the page |
| place | she starts in column 0 below 73 columns; from 73 columns she ends on the page's last column (she starts in column 36 of the 80-column page; on the sheet in column 74, or 102 for the middle size) |
| quote | it starts in column 0 at every width. Below 73 columns it is under her: two rows under her last row; four rows, a blank row and the name. From 73 columns it is at her left: five rows under her first row; the same six rows; its text ends two columns or more before her. On the sheet it is in the left column: two rows, a blank row and the name; 14 rows under the first row of the large size, 6 under that of the middle size |
| band | the band starts one row under the tagline and the first section two rows under the band's rule; on the sheet the four sections stand two by two |

Result for `prototypes/wide/c-home.html` at 20 window sizes: **20 runs in Chromium and 20 in
Firefox, 0 checks failed**; every box on the grid (65 boxes, 61 on the sheet, where the
quote's four parts are inline).

The audit skips elements that are clipped to nothing: `.vh` and its descendants, and
`.skip-link:not(:focus)` (4.12). It also skips inline boxes, `tr`, `thead`, `tbody` and `img`,
and allows a pressed button (`.btn:active`) to sit 1px low, with every box inside it (UL-25): the
button moves as one piece, so a box inside it is 1px low too. Dev Lead's port should have the same
exemptions and no others. With motion on, the audit is taken once every animation has finished:
a section waiting to be revealed (5.5) sits exactly one row low, which is on the grid.

### 1.8 Newer CSS the design relies on

Support read from MDN browser-compat-data: 2026-12-16, and version 8.1.14 on 2026-12-17 for the
rows added in Phase 2.

| Feature | Used for | Chrome | Firefox | Safari | Without it |
|---|---|---|---|---|---|
| `round()` | column width, image height | 125 | 118 | 15.4 | `@supports` fallbacks in 1.2 and 1.6: the column may end on a part character, an image may end between rows. Nothing overlaps. |
| `cqi` units, `container-type` | image height | 105 | 110 | 16 | same fallback as `round()` |
| `content` alt text (`/ ""`) | hiding borders from screen readers | 77 | 128 | 17.4 | first `content` line applies; a screen reader may read border characters |
| `@media (scripting: enabled)` | hiding the wordmark for the moment before the hero script takes it over (6.2) | 120 | 113 | 17 | the wordmark is never hidden; the script still writes its first frame before the first paint |
| `:has()` | the grid overlay checkbox (1.7) | 105 | 121 | 15.4 | the checkbox is not shown; the class still turns the overlay on |
| `animation-timeline: scroll()` | the arrow on a table that scrolls sideways (4.7) | 115 | 159 | 26 | no arrow; the table scrolls all the same |
| `forced-color-adjust` | keeping the seam guard in forced colours (3.4) | 89 | 113 | no | Safari has no forced-colours mode, so there is nothing to keep |
| `ch` unit, `text-shadow`, `position: sticky`, `IntersectionObserver` | everything; seam guard (6.1); table arrow (4.7); scroll reveals (5.5) | all | all | all | none needed |
| `float`, `clear` | a post in two columns on the sheet (7.4) | all | all | all | none needed |
| `display: flow-root` | the article holds its right column (7.4) | 58 | 53 | 13 | the rule above `← All posts` could rise beside a tall block. Every browser that has `round()` has it |
| CSS grid | sections two by two on the sheet (7.1, 7.2); the character's band (6.9) | 57 | 52 | 10.1 | the sections stay one under the other, each 146 wide; the band is one column, the quote under the character |
| a range in a media query, `(width < 140rem)` | the character's large size, below the larger cell (6.9) | 104 | 63 | 16.4 | that query is dropped, and the sheet keeps her middle size at the 10 x 22 cell |

Motion features are in section 5. Not used, on purpose:
- the `lh` unit (Chrome 109, Firefox 120, Safari 16.4). `var(--lh)` does the same job everywhere
  and keeps one source for the row height.
- `animation-timeline: view()` for scroll reveals. It ties the animation to the scroll position,
  so a section at the fold rests half revealed (5.5).
- `animation-trigger`, which would start a timed animation on scroll in CSS alone: Chrome 146
  only. Scroll reveals use a 0.3 KB script to start a CSS animation instead (5.5).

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
| Chromium 160, 1.25x | 0 | 50 | 10 x 22 |
| Chromium 160, 1.5x | 0 | 0 | 10 x 22 |
| Chromium 160, 1.75x | 0 | 13 | 10 x 22 |
| Chromium 160, 2x | 0 | 0 | 10 x 22 |
| Chromium 160, 2.625x, 2.75x, 3x, 3.5x | 0 | 0 | 10 x 22 |
| Firefox 162, 1x | 19 | 13 | 10 x 22 |
| Firefox 162, 1.25x | 0 | 3 | 10 x 22 |
| Firefox 162, 1.5x, 1.75x, 2x | 0 | 0 | 10 x 22 |
| WebKitGTK 2.54.5, 1x | 19 | 13 | 10 x 22 |
| WebKitGTK 2.54.5, zoom 1.5 | 0 | 0 | 10 x 22 |
| WebKitGTK 2.54.5, zoom 2 | 0 | 0 | 10 x 22 |
| Chromium 160, cell 15 x 33: 1x, 1.25x, 1.5x, 1.75x, 2x, 2.625x, 2.75x, 3x, 3.5x | 0 | 0 | 15 x 33 |
| Firefox 162, cell 15 x 33: 1x, 1.25x, 1.5x, 1.75x, 2x | 0 | 0 | 15 x 33 |

- **No gaps:** no line is cut in any run. **No visible overlaps:** borders are one opaque colour,
  so the overlap that makes the join cannot be seen.
- **Limit: 64.** A line that is cut scores near 255; `analyze-joins.py` exits 1 above 64.
- The 19 and 13 in Firefox and WebKit at 1x are a ripple of about 7 % in the darkness of the
  1.67px-wide lines where glyphs overlap. The 50 in Chromium at 1.25x (Windows at 125 %) is one
  device pixel, one fifth lighter than the rest of the line, at one join in four cells. The
  lines are continuous; neither can be seen at normal size.
- The ratios: 1.25, 1.5 and 1.75 are Windows display scaling; 2.625, 2.75, 3 and 3.5 are common
  phones, measured in Chromium only. The Chromium and Firefox rows at 1, 1.5 and 2 were measured
  on 2026-12-16 and again on 2026-12-17: the screenshots are identical byte for byte.
- **The 15 x 33 cell (UL-28)** is measured on `prototypes/font-test-wide.html`, the same lattice
  in a window 2240px wide: 14 runs, no gap in any. In a window 1500px wide the page repeats
  the 10 x 22 numbers above (Chromium 50 at 1.25x and 13 at 1.75x; Firefox 19 and 13 at 1x, 3 at
  1.25x). `font-test.mjs --wide` makes both sets. WebKit is not measured at the larger cell.
- **How WebKit was tested.** The WebKit here is the system WebKitGTK, driven headless. It can
  only run at a device pixel ratio of 1. Its 1.5 and 2 rows use CSS `zoom` at ratio 1, which
  produces the same glyph sizes and cell geometry in device pixels as a 1.5x or 2x screen but is
  not the same code path. Chromium and Firefox rows are real device pixel ratios.
- **Not tested here, and who checks it.** Safari on macOS and iOS uses Apple's text rasteriser,
  which does not run on the test machine.
  - **The owner checks the live site in Safari on an iPhone or a Mac**, at the hero checkpoint and
    again at the end (owner decision Q9), against four points: the wordmark is solid with no
    hairlines; box borders meet at every corner; nothing jumps when the font loads; moving
    between pages is smooth or plainly instant.
  - **The cross-platform workflow** (owner decision Q10) runs this join and seam test on
    GitHub's macOS and Windows machines in Chromium and Firefox, at every ratio listed in
    `font-test.mjs`. Run 50157939412 passed on both; on Windows the worst treated value was 0
    where the untreated one was 223.
  - **Seams in WebKit are not measured yet (UL-25).** The first edition said the workflow
    measured them; it could not, because `font-test.mjs` drove Chromium and Firefox only.
    The tool now takes `--engine webkit` and runs Playwright's WebKit at 1, 2 and 3x, written
    to its own geometry file. That path has not run anywhere: WebKit does not start on the
    test machine, and the workflow does not pass the argument yet. Until it does, WebKit is
    covered by the workflow's screenshots of the built site at 1x and 2x, which a person looks
    at (Master did for run 50157939412: the wordmark is solid), and by the owner's Safari
    check.
- Raw numbers: `docs/design/screenshots/font-test.results.txt`. Screenshots:
  `font-test.chromium.{1,1.25,1.5,1.75,2,2.625,2.75,3,3.5}x.png`,
  `font-test.firefox.{1,1.25,1.5,1.75,2}x.png`, `font-test.webkit.*.png` (one per test block,
  from 2026-12-16) and `font-test-wide.{chromium,firefox}.{10,15}px.*x.png`, all in
  `docs/design/screenshots/`.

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
- **Menlo and Consolas, measured (UL-27)** by the cross-platform workflow with the web font
  blocked (run 50157939412, on `532aca6`). Neither font is installed on the test machine.

| System | Fallback | Cell | Furthest a box sits from its column | Where |
|---|---|---|---|---|
| macOS, WebKit | Menlo | 10 x 22px | 0.13px | nav items after the bold home link |
| Windows, Chromium | Consolas | 9.996 x 22px | 0.17px | nav items |

- **The `size-adjust` values stay as they are, and the fallback has a tolerance.**
  - The values are right for the fonts. Consolas advances 0.54980 em, so 113.68% gives
    10.0003px by arithmetic. Menlo's regular measures 10px exactly, and what is off there is
    single items after a bold word, by a tenth of a pixel, not the cell. The Consolas cell is
    0.004px short, ten times the rounding in our numbers, so it comes from how that engine
    sizes and places glyphs at 18.19px, not from the value. A number tuned to one
    machine's rasteriser would be wrong on the next, by as much, the other way.
  - **Tolerance, for text set in a fallback font only:** the cell is within 0.01px of 10px
    wide, and a box is within 0.25px of its column. Rows are exact: a row is `--lh`, which
    does not depend on the font. With the web font the limit stays 0.05px (1.7).
  - Why that is acceptable. A quarter of a pixel cannot be seen, and both measurements are
    inside it. Borders are runs of text in the same font, so they still meet. Every width is
    in `ch`, so the column and what is in it scale together and nothing re-wraps; when the
    web font arrives the furthest any box moves is 80 x 0.004 = 0.32px. And the fallback
    shows only until a preloaded, self-hosted file arrives, or where it is blocked.
  - Dev Lead's font-blocked audit should use these two limits for columns and widths, and keep
    0.05px for rows. Not measured: a layout-shift score on Windows or macOS with the fallback.
  - **A box's width (UL-29).** The audit measures a box in cells of the page's own measured
    cell, which is the regular face. The 0.25px does **not** hold for every width as a flat
    number. Both measured offsets were a width to begin with: the bold home link, 13 cells,
    came out 0.13px (Menlo) and 0.17px (Consolas) off, and moved what stands after it. That
    is 0.010 to 0.013px for each bold cell, so a bold heading of 25 characters is about 0.33px
    off 25 cells. **Limit for a width in a fallback font: 0.25px, or 0.2 % of the width if
    that is more** (0.02px for each 10px column: 1.44px for a heading 72 columns wide). Text
    in the regular face has no such error, because the cell is measured from it. A reader
    cannot see it: nothing stands after a heading on its row, and its rule is as wide as it
    is.
  - **At the 15 x 33 cell the three limits grow with the cell (UL-28, UL-29):** the cell within
    0.015px of 15px; a box within 0.375px of its column; a width within 0.375px or 0.2 %. A
    row stays exact, 0.05px, at both cells. In one sentence for both cells: the cell within a
    thousandth of itself, a column within a fortieth of a cell, a width within that or 0.2 %.
  - Not measured: any width on Menlo or Consolas. Run 50157939412 measured positions only;
    the rate is taken from its two offsets, and the workflow will show whether 0.2 % holds.
- **At the 15 x 33 cell the fallback faces need no rule of their own:** `size-adjust` and the
  overrides are ratios of the font size. Measured with DejaVu Sans Mono and the web font
  blocked, in Chromium and Firefox, on the home page and a post of `prototypes/wide/`: cell
  10.0000px wide at 1920px and 15.0000px at 2560px, every box on its column and row. Menlo
  and Consolas are not measured at the larger cell.
- Safari applies `size-adjust` (17+) but not the three override descriptors (preview only). The
  line-height is fixed, so no box moves; text may sit about 1px higher or lower until the swap.
- The last entry, plain `monospace`, is unadjusted. It is reached only where none of the named
  fonts exist.
- **The site uses these `@font-face` rules as hand-written CSS, exactly as given here and at the
  top of `prototypes/proto.css`. Astro's Fonts API is not used** (owner decision Q8; T6): it cannot
  produce the measured fallback faces. The preload `href` is the same URL the first rule uses.
- Block art does not wait for the web font (6.4). In the fallback font the wordmark has the same
  shape in the same cells and is solid; checked with DejaVu Sans Mono and the web font blocked.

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

**The character's colours (owner decision Q32).** D3 has one exception: eight colours taken
from the owner's picture, used in the character of 6.9 and **nowhere else**. They are not
tokens: no other rule may name them. Her ninth colour is `--fg`.

| Layer | What it draws | Value |
|---|---|---|
| `shade` | the shaded upper face | `#c1aea4` |
| `deep` | the hair's shadow, the neck | `#dd8792` |
| `suit` | the tracksuit | `#f5b5b9` |
| `mouth` | the mouth | `#e5b09f` |
| `hair` | the hair | `#f48494` |
| `pale` | the lower face, the eyes, the highlight on the hair, the stripe | `--fg` |
| `yellow` | the lower hair cube | `#eed36c` |
| `blue` | the upper hair cube | `#a3d9e0` |
| `line` | the lines over the face | `#3ebbee` |

None of them carries text, so no contrast ratio applies to them. The rims of her eyes and
her brows are not a colour: the page shows through.

### 3.2 Links and colour

Coral against the surrounding `--fg` text is 1.99:1, below the 3:1 a colour-only cue needs, so
**links are always underlined**; colour is never the only cue.

### 3.3 Where the accent may appear

Only here:
1. Link text and its underline, for a link inside a sentence (4.4). Standalone links are `--fg`.
2. The hover fill of a link inside a sentence (4.4).
3. The focus-visible indicator of any control: its fill, its ring, or its frame (4.3 to 4.5).
4. The brackets around the current page in the nav (4.3).
5. The cursor block `█` on the typewriter line (5.2, 5.3).

Nowhere else: not headings, borders, the hero, code, buttons at rest, or the favicon.

**On the home page at rest, exactly one element carries the accent: the cursor block after the
tagline.** The home page has no current nav item, and its links are buttons and standalone links,
which are `--fg`. For that to stay true, home page copy puts no link inside a sentence: a link
there gets a line to itself, as a standalone link. The character (6.9) carries none of the
accent: her pink is `#f48494`, her own, and the cursor is still the one coral thing.

### 3.4 One theme

The site is dark only. There is no light theme, no toggle, no `data-theme` attribute, no stored
preference and no `prefers-color-scheme` query.

- `:root { color-scheme: dark; }` and `<meta name="color-scheme" content="dark">` in the head, so
  form controls, scrollbars and the first paint are dark.
- `html { background: var(--bg); color: var(--fg); }`.
- Selection: `::selection { background: var(--fg); color: var(--bg); }`.
- **Forced colours.** Every border is text, so it takes the system text colour with no rule.
  Block art needs one rule: forced colours remove `text-shadow`, and with it the seam guard
  (6.1). So the art opts out and takes the system text colour itself:
  `@media (forced-colors: active) { .art { forced-color-adjust: none; color: CanvasText; } }`.
  Measured: without the rule `text-shadow` computes to `none` in Chromium and Firefox; with it
  the shadows are kept and the seam test reads 0 in Chromium at 1, 1.25, 1.5, 1.75 and 2x with
  forced colours on.
- **The character in forced colours (UL-33).** Her layers are `.art`, and the rule above
  would give all nine the system text colour: a blank shape. She is a picture, so she keeps
  her colours, on the page's own ground, as an image would:
  `@media (forced-colors: active) { .mascot > div { forced-color-adjust: none; background: var(--bg); } }`.
  Her colour rules come after the `.art` rule in the stylesheet and have the same
  specificity, so they hold in forced colours too; keep that order. Looked at in Chromium
  with a light and a dark system palette: in the light one she stands on a dark rectangle of
  her own size.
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

**The quote on the home page (6.9)** is this blockquote with one difference: its words are
bold `--fg`, and the line that says who said it stays `--dim`, weight 400. Its rows are set
in the markup: four below the sheet, two on it.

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
  `figcaption`), `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  max-width: calc(100% - 4ch)`.
- A box is always the full width of its container. Boxes do not nest. On the sheet its
  container is one of the two columns, so a box on the home page is 72 wide (7.1).
- States: a box is not interactive and has one state. A box that is one link is not part of the
  system; put a link inside it.
- **A box may hold one link, as its last row:** a standalone link (4.4) after one blank row. A
  project box on the home page (7.1) has it when the project has a page to go to.

```text
┌─ Project one ────────────────────────────────────────────────────────────────┐
│ One line on what it is and why it exists.                                    │
│                                                                              │
│ Project page →                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **A title longer than its box** is cut to the box's width less 4 cells and ends in `…`
  (`text-overflow: ellipsis` on `.box-title`). At 30 columns that is 23 characters and the
  ellipsis. The full title is still in the markup.

```text
┌─ A box title that is lon… ─┐
│ The title is cut to fit,   │
│ with an ellipsis.          │
└────────────────────────────┘
```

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

**On the sheet (146 columns)** the bar is this same form, 146 wide. There is no fourth form:
the home link starts in column 1 and the last link ends in column 144, with the frame in
columns 0 and 145 (drawn in 7.1).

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

The nav bar has `view-transition-name: site-nav` and does not animate during a page transition
(5.1). On touch screens each link takes taps over a taller, invisible area (4.11).

**In the styleguide (UL-22 f): no second `.nav`.** A second bar would put `site-nav` on two
elements and stop page transitions. The styleguide's Nav bar section shows the five item states
as single specimens in an element that is not `.nav`, and a table of the three forms with their
column ranges and row counts. The bar at the top of the page is the live specimen of the form
for the current width. This is what Dev Lead built.

### 4.4 Links

There are two kinds. A **link inside a sentence** is coral. A **standalone link** is a link that
is a whole line or a whole list row, and is the colour of text.

| State | Link inside a sentence | Standalone link |
|---|---|---|
| default | `--accent` text; underline 1px, `text-underline-offset: 3px`, `text-decoration-skip-ink: none` | `--fg` text; the same underline |
| visited | same as default | same as default |
| hover | fill `--accent`, text `--bg`, no underline | fill `--fg`, text `--bg`, no underline |
| focus-visible | as hover, plus `outline: 2px solid var(--accent); outline-offset: 2px` | fill `--accent`, text `--bg`, no underline, the same outline |
| active | fill `--fg`, text `--bg` | fill `--dim`, text `--bg` |
| current page | only in the nav (4.3) | |
| disabled | not used; a link that goes nowhere is plain text | |

```text
a link in a sentence     All posts →     ← All posts     Project page →
(coral, underlined)      (text colour, underlined: standalone)
```

- **Standalone links are:** post titles in a post list (7.1), `All posts →` and `All projects →`
  on the home page, `← All posts` under a post (7.4), and the link row of a box (4.2). Class
  `solo`; a link inside `ul.posts` is standalone without the class.
- **Arrows** mark direction: `←` before the label goes back or up a level, `→` after it goes on.
  Nav links and buttons carry no arrow.
- **External links are not marked** and open in the same tab: no icon, no `target`. (`↗` is not
  in the font subset.)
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

**One-row button**, for small actions in dense places: the label between brackets, `[ copy ]`.
Brackets are `--dim` generated content, `"[ "` and `" ]"`. Hover: fill `--fg`, text and brackets
`--bg`. Focus-visible: fill `--accent`. Disabled: text and brackets `--faint`,
`cursor: not-allowed`, no hover fill (UL-22 h; the reference stylesheet now has the rule).

**One-row checkbox**, for a setting that is on or off (the grid overlay, 1.7):

```text
[ ] grid overlay    [x] grid overlay
```

- Markup: `<label class="check"><input class="vh" type="checkbox"><span>grid overlay</span></label>`.
  The input is a real checkbox, visually hidden; the label is the target.
- The box is generated content at the start of the `span`: `"[ ] "`, or `"[x] "` when the input
  is checked, in `--dim`, four cells with its space. The label text is `--fg`.
- Hover: fill `--fg` across box and label, text `--bg`. Focus-visible on the input: fill
  `--accent`, text `--bg`. No disabled state in the first pass.
- It works without script: the state is the input's own.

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
- **The region's `aria-label` (UL-22 i)** is the word `Table`, a colon, and the column headings
  joined by commas: `aria-label="Table: Component, Border, Rows"`. A table with no head row is
  just `Table`. This is what Dev Lead built.
- **What signals that a table scrolls sideways: a `→` in `--dim` in the last visible cell of the
  head row**, for as long as there is more to the right. It goes when the table has been scrolled
  to its end, and it never shows on a table that fits.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Component  Border                →
──────────────────────────────────
Nav bar    one element, two pieces
Button     one element, two pieces
Box        two elements, four piec
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

```css
.scroll-x { display: grid; overflow-x: auto; scrollbar-width: none; }
.scroll-x > table { grid-area: 1 / 1; justify-self: start; }
.scroll-x::after {
  content: "→"; grid-area: 1 / 1; justify-self: end; align-self: start; position: sticky; right: 0;
  width: 1ch; height: var(--lh); margin-top: var(--lh);
  background: var(--bg); color: var(--dim); pointer-events: none; opacity: 0;
}
@supports (animation-timeline: scroll()) {
  .scroll-x::after { animation: more-right linear both; animation-timeline: scroll(nearest inline); }
}
@keyframes more-right { 0%, 99% { opacity: 1; } 100% { opacity: 0; } }
```

  - The wrapper is a grid of one cell so that the arrow can share the cell with the table and
    stick to the right edge of what is visible. `justify-self: start` keeps the table at the
    width of its content.
  - A scroll timeline is inactive while nothing overflows. That is what keeps the arrow hidden
    on a table that fits: the animation has no effect and the `opacity: 0` stands.
  - **In the site's stylesheet `animation-timeline` carries `!important` (UL-25).** The build's
    CSS minifier (Lightning CSS 1.33) folds a plain `animation-timeline` into the `animation`
    shorthand, where browsers reject it, and the arrow never shows. `!important` keeps it a
    declaration of its own. The reference stylesheet is not minified and does not need it.
    Drop it when the minifier leaves the declaration alone.
  - It is a state, not motion, so it is outside the reduced-motion query. Add the empty alt text
    to the `content`, as in 1.5.
  - Without scroll timelines (1.8) there is no arrow. Measured in Chromium and Firefox at 320,
    360 and 1440px: opacity 1 at the start and part way, 0 at the end, 0 on a table that fits
    (`rest-test.results.txt`, `table-arrow.{chromium,firefox}.png`).
- **On the sheet** a table in a post stands in the right column (7.4). Its wrapper is 72
  columns wide there; a table wider than that scrolls sideways inside it and shows the arrow,
  as at 360px.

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
- **A `data-title` is at most 24 characters.** The component cuts a longer one to 23 characters
  and `…` at build time. Generated content cannot take an ellipsis, and 24 is what leaves a
  space and one `─` before the corner at 30 columns.
- **Long lines wrap**: `white-space: pre-wrap; overflow-wrap: anywhere`. Nothing on the site
  scrolls sideways by default.
- Opt-out for diagrams and ASCII art: class `nowrap` gives `white-space: pre`, and the inner
  `code` scrolls sideways with the hidden-scrollbar rules of 4.7 and `tabindex="0"`.
- No line numbers, no copy button in the first pass.
- **On the sheet** a code block in a post stands in the right column (7.4), 72 wide: 68
  characters to a row before a line wraps.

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
- **On the sheet** an `hr` inside a post keeps to the measure, 72. The rule above
  `← All posts` and the footer's rule span the sheet, 146. A titled rule is as wide as its
  section or its contents block: 72.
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
| a standalone link by itself, such as `← All posts` or `All posts →` | at least 30 x 22px | rules 1 and 2: its label is at least 3 characters and it has a blank row above and below (normal flow spacing) |
| the link row of a box (4.2) | at least 30 x 22px | rule 1: a blank row above it, the border row below it |
| one-row checkbox, `[ ] grid overlay` | 160 x 22px | rules 1 and 2: the whole label is the target |
| post list titles (7.1) | 22px tall, or 44px when wrapped | rule 1: posts are one blank row apart |
| contents links of a post (4.13) | at least 30 x 22px | rules 1 and 2: the links are one blank row apart |
| links in running text | 22px tall | exempt (inline) |
| skip link (4.12) | 170 x 22px | rule 1: it is in row 0; row 1 is blank and the nav's border is row 2 |

Rules for content: a list whose items are each a link needs a blank row between items (as the
post list has). A bracketed control is never narrower than `[x]` (3 cells) and should carry its
label inside the target, as `[x] grid overlay` does.

**Measured** with axe-core 4.14.1, the engine behind Lighthouse's audit, on the prototype at
320, 360, 768 and 1440px: 38 targets, 0 `target-size` failures, and 0 violations of any other
axe rule (`docs/design/screenshots/axe.results.txt`, tool `tools/axe-targets.mjs`, which exits 1
on a violation). As a control on 2026-12-16, with the blank row removed at 320px the same run
failed on `about` and `contact` with a spacing of 22 against the required 24. Lighthouse itself
was not run on the prototype; Dev Lead's `npm run lighthouse` is the check on the site.

**On the sheet (UL-28)**, same engine: the prototype at 1920 and 2560px, 38 targets each; and
the home page (8 targets), a post (11) and the post with many blocks (13) of `prototypes/wide/`
at 1920 and 2560px: 0 `target-size` failures, 0 other violations. The contents block is why a
blank row lies between its links: with the links in rows that touch, as the page the owner
judged had them, the same run fails on all four, with a clear space of 20 to 21.2px against the
required 24. At the larger cell a row is 33px, so every target passes by size as well.

**With the character's band (UL-33)**, same engine, the home page of `prototypes/wide/` at
360, 1440, 1920 and 2560px: 8 targets, 0 `target-size` failures, 0 other violations. The
band adds no target; her 27 `pre` elements are one image with a label (6.9).

**Nav links have a larger, invisible hit area on touch screens.** The rules above pass the
audit; this makes the links easier to hit.

```css
@media (pointer: coarse) {
  .nav a { position: relative; }
  .nav a:not([aria-current="page"])::after { content: ""; position: absolute; inset: calc(var(--lh) / -2) 0; }
}
```

- Each link, the home link included, takes taps half a row (11px) above and below itself: 44px
  tall in all, the size Apple's guidelines ask for. At the larger cell half a row is 16.5px
  and the area 66px, by the same rule; not measured there.
- The extra area lies in rows that hold no other target: the border rows, the divider row, and
  the blank row between wrapped link rows. Two neighbours' areas meet in the middle of the row
  between them and do not overlap.
- Nothing visible changes and nothing moves. The audit numbers above are unchanged, because
  axe measures the link's own box.
- The current page's link is left out: its two pseudo-elements draw the brackets, and it needs
  no bigger target.
- Only for `pointer: coarse`, so with a mouse the hover fill still starts at the label's own row.
- Measured in Chromium with a touch screen emulated, at 320, 360 and 1440px: every link is 22px
  tall, takes a tap 10px above and 10px below, and not 12px away (`rest-test.results.txt`).

### 4.12 Skip link

**Dev Lead's question.** The skip link is the first element in `body`. It is not moved with
`transform`. It lives in **row 0**, the blank row of `body` padding (row 1 is blank too, and
the nav's border is row 2: 1.3), and is clipped to nothing until it has focus:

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

### 4.13 Contents block (UL-28)

The sections of a post, listed at the top of its right column on the sheet (7.4). It is in
the page at every width and shown only from 1500px.

```text
── Contents ────────────────────────────────────────────────────────────

The cell

Borders

Tables

Images
```

- Markup: the **first child of the post's `article`**, before its `header`:
  `<nav class="toc flow" aria-label="On this page"><p class="rule-title">Contents</p><ul><li><a class="solo" href="#the-cell">The cell</a></li>…</ul></nav>`.
  It comes first so that its first row is the row of the post's title.
- **One entry for each `h2` of the post**, in order: the heading's text, linking to the
  heading's `id`. `h3` and lower are not listed. The component builds the list at build time.
- **A post with fewer than two `h2` has no contents block:** the element is left out of the
  page, as an empty section is left out of the home page (7.1).
- It is a titled rule (4.9), one blank row, then the entries **one blank row apart**: 2n + 1
  rows for n entries. The blank rows are what 4.11 asks of a list of links.
- Entries are standalone links (4.4): `--fg`, underlined, with the states of 4.4. No list
  markers. An entry longer than 72 characters wraps. No entry is marked as current: nothing
  on the site follows the scroll position.
- **It scrolls away with the page.** It is not sticky. The right column is where a post's
  code, tables and images stand, and a block that stayed on screen would lie over them.
- Reading order for a screen reader: a navigation landmark named "On this page", then the
  post's title. The skip link still goes to `#main`.
- It takes no part in the accent rule (3.3): its links are standalone.

```css
.toc { display: none; }
.toc + header { margin-top: 0; }              /* the block comes first and must not push the header down */
.toc > ul { max-width: none; }
.toc > ul > li { padding-left: 0; }
.toc > ul > li::before { content: none; }
.toc > ul > li + li { margin-top: var(--lh); }
@media (min-width: 93.75rem) { .toc { display: block; } }   /* its place on the sheet: 7.4 */
```

- **Below 1500px** it is not shown and not announced (`display: none`). A post there has no
  contents list; adding one to the column is not part of this pass.
- Measured on `prototypes/wide/c-post.html` and `c-post-stack.html` in Chromium and Firefox:
  hidden at 1499px and below, shown from 1500px; with the page scrolled 600px it has moved
  600px (`tools/wide-shots.mjs`).

## 5. Motion

Easing tokens: `--ease-out: cubic-bezier(0, 0, 0.2, 1)` and `--ease-in: cubic-bezier(0.4, 0, 1, 1)`.
Every animation is inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion
nothing below runs and every element is in its end state from the first paint (T4). Only
`transform` and `opacity` are animated (T3). Support is from MDN browser-compat-data, 2026-12-16
and 2026-12-17.

| | 5.1 Page transition | 5.2 Typewriter | 5.3 Cursor | 5.4 Scramble | 5.5 Scroll reveal |
|---|---|---|---|---|---|
| Trigger | navigation between pages | first paint of the home page, once per session (5.6) | end of the typewriter | pointer enters a nav link, the home link or a button | a section that started below the viewport first enters it |
| Duration | old page 120ms; new page 240ms after a 60ms delay; the nav does not animate | 1/30 s x `n` characters, no delay: 967ms for 29 | 1000ms per blink, 4 blinks, then on | 240ms: 3 steps of 80ms | 240ms |
| Easing | old `--ease-in`; new `--ease-out` | `steps(n, end)` | `steps(1, end)` | `steps(1, end)` | `--ease-out` |
| Properties | `opacity`; new page also `transform: translateY(8px)` to 0 | `transform: translateX` of a cover | `opacity` | `opacity` of three stacked strings | `opacity` 0 to 1, `transform: translateY(var(--lh))` to 0 |
| Reduced motion | instant navigation | text shown at once, no cover | solid block, no blink | none | none; content visible |
| CSS only | yes | yes | yes | yes | the animation is CSS; a 0.3 KB script starts it |
| Support | `@view-transition`: Chrome 126, Firefox 162, Safari 18.2 | all | all | all | all (`IntersectionObserver`) |
| Without support, or without script | plain navigation (T1) | | | on touch: none (`hover: hover` only) | content simply visible |

The first second of the home page has a budget: 5.7.

### 5.1 Page transitions

```css
@view-transition { navigation: auto; }
.nav { view-transition-name: site-nav; }
::view-transition-group(site-nav), ::view-transition-old(site-nav), ::view-transition-new(site-nav) { animation: none; }
::view-transition-old(site-nav) { display: none; }
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(root) { animation: vt-out 120ms var(--ease-in) both; }
  ::view-transition-new(root) { animation: vt-in 240ms var(--ease-out) 60ms both; }
}
@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }
@keyframes vt-out { to { opacity: 0; } }
@keyframes vt-in  { from { opacity: 0; transform: translateY(8px); } }
```

- **The nav does not animate.** It has its own transition name, which lifts it out of the page's
  fade. Its group and both of its images have `animation: none`, and the old image is not
  displayed, so the new bar, with the brackets on the new current page, is there from the first
  frame of the transition. Like every other state change on the site it is instant.
- Exactly one element on a page carries `view-transition-name: site-nav`, whatever the nav form.
- The new page is drawn live while it fades in, so on a first visit to the home page the intro
  (5.2, 6.4) runs under the fade and is not cut short by it.
- Astro prefetch stays on; there is no client router.
- **Measured** between two pages of the prototype in Chromium and Firefox: the transition ran
  and finished, the page's old and new images ran `vt-out` and `vt-in`, and no animation
  existed on any `site-nav` pseudo-element. With reduced motion no transition ran
  (`intro-test.results.txt`). Cross-document transitions do not run between `file://` pages, so
  the tool serves the prototype over http; opened from disk the prototype cannot show this one.

### 5.2 Typewriter (the T3 answer)

The text is fully laid out from the first paint. A **cover** the colour of the page lies over it
and steps off to the right, one cell per step. Only the cover's `transform` animates.

```css
.typewriter { position: relative; display: inline-block; vertical-align: top;
              overflow: hidden; white-space: nowrap; }
.typewriter::after {
  content: "█"; position: absolute; inset: 0; background: var(--bg); color: var(--accent);
  animation: tw-cover calc(var(--n) * 1s / 30) steps(var(--n), end) both;
}
@keyframes tw-cover { from { transform: translateX(0); } to { transform: translateX(100%); } }
```

```text
0ms      █
100ms    Per█
467ms    Personal site,█
967ms    Personal site, set on a grid.█
```

- **One character every 1/30 of a second, from the first paint, with no delay.** 1/30 s is two
  frames on a 60 Hz screen and four at 120 Hz, so every character lands on a frame and the pace
  is even on both. The longest line the layout allows, 29 characters, takes 967ms. (Was 40ms a
  character after a 400ms wait: 1560ms.) The budget is in 5.7.
- `--n` is the number of characters, set inline on the paragraph: `<p style="--n: 29">`.
- The cover's own content is a `█` at its left edge, so the cursor rides the reveal.
- One line only, on a plain `--bg` background. With its cursor it must fit 30 columns, so the
  text is at most 29 characters. The home page tagline is the only use in the first pass.
- The text is real text from the start: readable by screen readers, selectable, and complete
  with CSS off. There is no layout change at any point.
- It starts with the wordmark's assemble (6.4) and outlasts it by about a quarter of a second:
  both run left to right, the wordmark settles first, and the last characters of the line and
  then the cursor's blink are the closing beat.
- It plays once per session (5.6).

### 5.3 Blinking cursor

A `<span class="cursor" aria-hidden="true">█</span>` straight after the typewriter span, in
`--accent`. It appears when the cover has left and blinks four times.

```css
.typewriter + .cursor {
  animation: tw-show 1ms linear calc(var(--n) * 1s / 30) both,
             blink 1000ms steps(1, end) calc(var(--n) * 1s / 30) 4;
}
@keyframes tw-show { from { opacity: 0; } to { opacity: 1; } }
@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 0; } }
```

Four blinks, then solid. The blinking lasts 4 seconds and has ended 5 seconds after the first
paint (967ms + 4000ms), inside the 5 seconds WCAG 2.2.2 allows anything that starts by itself.
At rest the cursor is a solid coral block: the one accent on the home page (3.3).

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

A section that starts wholly below the viewport rises one row and fades in, once, when it first
enters. **At rest nothing inside the viewport is ever hidden or off its row**: at load, at any
viewport height, and wherever scrolling stops.

- **Sections that are in the viewport at load are never touched**, including one that straddles
  the fold: it is simply visible, whole.
- A section is hidden only after the script has found it wholly below the viewport. It is
  revealed the moment any part of it enters, and the reveal then runs on time, not on scroll
  position, so it always finishes.

```css
@media screen and (prefers-reduced-motion: no-preference) {
  .reveal.is-waiting { opacity: 0; transform: translateY(var(--lh)); }
  .reveal.is-in { animation: reveal 240ms var(--ease-out); }
}
@keyframes reveal { from { opacity: 0; transform: translateY(var(--lh)); } }
```

```html
<script>
(function () {
  if (!("IntersectionObserver" in window) || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  var first = true, io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var c = e.target.classList;
      if (e.isIntersecting) { if (c.contains("is-waiting")) { c.remove("is-waiting"); c.add("is-in"); } io.unobserve(e.target); }
      else if (first && e.boundingClientRect.top > 0) c.add("is-waiting");
      else if (first) io.unobserve(e.target);
    });
    first = false;
  });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
})();
</script>
```

- The script is inline, classic, at the end of `body`, on pages that use `.reveal`. It is 350
  bytes gzipped as written. It only adds and removes two classes; the animation is CSS.
- How it decides. The observer's first report covers every `.reveal`. One that intersects the
  viewport is left alone for good. One that does not and whose top is below 0 is below the
  viewport: it gets `is-waiting`. One above the viewport (the page was opened part way down) is
  left alone. Later, when a waiting section intersects, `is-waiting` becomes `is-in`.
- The observer has no margin and a threshold of 0: a section is revealed when its first pixel
  enters, so a waiting section never has a visible part.
- The animation has no fill mode. Its first frame equals the waiting state and when it ends the
  section has no transform left.
- **Why a script, when T5 prefers CSS.** The first edition tied the reveal to scroll position
  with `animation-timeline: view()`. Any rule of that kind makes a section's look a function of
  where it is on screen, so a section that sits at the fold rests half revealed, at load and at
  every scroll stop. The CSS feature that starts a timed animation on scroll,
  `animation-trigger`, is in Chrome 146 only (1.8). The script is the fallback T5 asks for, and
  the fallback under it is plain: without script, without `IntersectionObserver`, or with
  reduced motion, nothing is ever hidden.
- Used on: each home page `section` after the hero, and each styleguide section. Not on blog
  prose, the nav or the footer.
- `screen` in the media query keeps a waiting section from being hidden in print.
- **Measured** on the prototype in Chromium and Firefox, at 360 and 1440px wide and 500, 900 and
  1400px tall: at load every section in the viewport is at full opacity with no transform, every
  section below is waiting; over 8 to 27 scroll stops per run each waiting section was seen
  animating once, nothing in the viewport rested below full opacity or with a transform, and
  none was left waiting at the bottom (`rest-test.results.txt`, tool `tools/rest-test.mjs`).
- **On the sheet** two sections stand side by side (7.1). They start on the same row, enter
  the viewport together and are revealed together; no rule changes. The same test passes at
  1920 and 2560px wide, at the three heights, in both engines. On a 1920 x 1080 screen the
  home page is 39 rows and fits whole, so nothing there waits and nothing is revealed.

### 5.6 The intro plays once per session

Owner decision Q13. **The intro is the typewriter (5.2), its cursor's blink (5.3) and the
wordmark's assemble (6.4).** It plays the first time the home page loads in a tab. Coming back
from another page, or reloading, shows the hero at rest.

A small blocking script in the `<head>` of the home page, and only there, decides:

```html
<script>
try {
  var s = sessionStorage, k = "wf-intro";
  if (s.getItem(k) && !/[?&]intro=1(&|$)/.test(location.search)) document.documentElement.classList.add("no-intro");
  s.setItem(k, "1");
} catch (e) {}
</script>
```

The CSS that rests the hero when the class is present, inside the same reduced-motion block
and after the rules of 5.2 and 5.3:

```css
.no-intro .typewriter::after { animation: none; transform: translateX(100%); }   /* the cover has left */
.no-intro .typewriter + .cursor { animation: none; }                             /* a solid block */
```

The wordmark needs no rule of its own: the selector that hides it in 6.2 excludes `.no-intro`,
and the hero script reads the class and goes straight to rest (6.3).

- **Placement:** inline, classic, in `<head>` **before any stylesheet link**, so that it never
  waits for a stylesheet. 176 bytes gzipped as written.
- **A session** is the browser's `sessionStorage`: one tab, until it is closed. A new tab plays
  the intro again. The key, `wf-intro`, is this site's own, because other sites on the same
  host share the storage.
- **Storage blocked:** reading it throws, the `catch` leaves the class off, and the intro plays
  on every load.
- **JavaScript off:** the typewriter and blink are CSS and play on every load. The wordmark is
  at rest, as always without script.
- **Replay switch:** `?intro=1` on the home URL plays the intro whatever is stored. In
  `astro dev` the head script is left out of the page (`import.meta.env.DEV`), so the intro plays
  on every reload while it is being tuned.
- A page the browser restores from its page cache on Back is shown as it was left; nothing
  replays.
- **Measured** on `prototypes/intro-test.html` in Chromium and Firefox: on the second visit in
  a tab the root has `no-intro` before the first paint, the cover has `transform:
  translateX(100%)` and no animation, the cursor is at opacity 1 with no animation, and the
  wordmark is never hidden; `?intro=1` plays it again (`intro-test.results.txt`).

### 5.7 The first second

**Budget: on a first visit, the tagline is fully readable within 1000ms of first contentful
paint, and the wordmark is at rest before it.** All three times are measured after first
contentful paint (FCP), with motion allowed.

| | What is measured | Budget | By design |
|---|---|---|---|
| Wordmark visible | the visible `pre.art[data-hero]` has computed `opacity: 1` and text that is not blank | 100ms | 0: the hero script writes its first frame before the first paint (6.2) |
| Wordmark at rest | the `hero:rest` mark (6.3) | 800ms | 700ms after the script's first animation frame (6.4) |
| Tagline readable | the cover has fully left: `startTime + endTime` of the `tw-cover` animation | 1000ms | 967ms for 29 characters (5.2) |

- Where the numbers come from on a page: FCP is `performance.getEntriesByName("first-contentful-paint")`;
  the cover is in `document.getAnimations()`; the wordmark's two times are the `hero:live` and
  `hero:rest` marks.
- **When the browser reports no first contentful paint (UL-29): count from the start of the
  page's first animation**, the earliest `startTime` in `document.getAnimations()`. WebKit left
  the entry out in 11 of 18 loads of run 50157939412. Dev Lead's stand-in is confirmed, for
  three reasons.
  - It is the same moment seen from the other side. The typewriter's cover starts with the
    first frame and FCP is stamped when that frame reaches the screen, which is why the
    tagline reads a little under 967ms in the table below.
  - It errs on the strict side. In loads that reported both, the animation started 11 to 164ms
    before the paint and never after it (Dev Lead's entry of 18:47), so a time counted from it
    is a little long and never short.
  - The budgets still fit a good load: the cover ends 967ms after its own start, against 1000;
    the wordmark rests 700ms after the script's first frame, which is that same frame, against
    800.

  The three budgets do not change. A line counted from the stand-in says so. If a page gives
  neither a paint entry nor an animation, its row is not measured and says that; it does not
  pass. With motion allowed the home page always has the cover's animation.
- **When the hero script is late or absent** (6.3) the first row is bounded by the failsafe
  instead: 600ms after the hero was first styled, and the wordmark is then at rest at once.
  The tagline's time does not depend on the script.
- The assemble's length and the typing pace can be tuned at the owner checkpoint, but only
  inside this budget. A slower intro means changing the budget here first.
- **Measured** on `prototypes/intro-test.html`, which has the hero's markup, this CSS and the
  first statements of the hero script but no assemble (`intro-test.results.txt`):

| Run | Chromium 160 | Firefox 162 |
|---|---|---|
| wordmark visible, first visit at 1440px and at 360px | 101 and 52ms before FCP | 10 and 3ms before FCP |
| tagline readable, first visit at 1440px | 925ms | 947ms |
| tagline readable, at 360px | 945ms | 925ms |
| tagline readable, stylesheet delayed 1500ms | 923ms | 944ms |
| tagline readable, CPU slowed 4x | 957ms | not measured (the tool can only slow Chromium) |
| hero script never runs: wordmark visible by the failsafe | 603ms | 594ms |

  One run each, measured again on 2026-12-17 after the page gained the third form (UL-28)
  and the corrected wordmarks (UL-32). Over four runs of the tool that day, on a busy
  machine, the tagline read between 847 and 962ms; before UL-28, over three runs, between
  928 and 961ms. The tagline reads a
  little under 967ms because the animation starts with the frame and FCP is stamped when that
  frame reaches the screen. The failsafe can read under 600ms for the same reason: its
  clock starts when the hero is first styled, before the paint entry is stamped. One run read
  548ms in Firefox. So the tool now checks the failsafe on its own clock as well: the
  wordmark must be seen within 50ms of the failsafe firing (18 and 19ms in this run), and no
  later than 650ms after FCP. With the stylesheet 1500ms late the hero script still ran before
  the first paint and the wordmark was never hidden.
- Not measured here: the wordmark-at-rest row, since the assemble is Dev Lead's to build; and
  anything in WebKit.

**The same three budgets hold at 1920 and 2560px (UL-28): 100, 800 and 1000ms.** The
double-size wordmark is 1,562 cells where the wide one is 426 (1,606 and 438 when the numbers
below were measured, before UL-32 took four columns from it); the assemble is no longer for
it (6.4). The site's motion check measures all three rows at 1920 x 1080 and 2560 x 1440 as
well as at its present widths.

- **Measured on the prototype** (`intro-test.results.txt`), which has no assemble:

| Run | Chromium 160 | Firefox 162 |
|---|---|---|
| wordmark visible, first visit at 1920px and at 2560px | 82 and 120ms before FCP | 8ms before FCP, and at FCP |
| tagline readable, first visit at 1920px | 927ms | 956ms |
| tagline readable, first visit at 2560px | 921ms | 929ms |
| tagline readable, at 2560px with the CPU slowed 4x | 952ms | not measured |

- **Measured with the real assemble**, in a scratch copy of the site at `36ac2ee` that carries
  the third form as 6.1 to 6.7 now give it (the copy is not in the repo; Dev Lead builds the
  real one). Three runs each, times after FCP:

| Run | Wordmark at rest, budget 800ms | Tagline readable, budget 1000ms |
|---|---|---|
| Chromium, 1920px | 596 to 669ms | 929 to 951ms |
| Chromium, 2560px | 591 to 639ms | 924 to 939ms |
| Chromium, 1920px, CPU slowed 4x | 627 to 631ms | 942 to 945ms |
| Chromium, 2560px, CPU slowed 4x | 526 to 625ms | 924 to 942ms |
| Firefox, 1920px | 611 to 646ms | 796 to 891ms |
| Firefox, 2560px | 620 to 658ms | 867 to 889ms |

  The same copy at 360 and 1440px, as a control: at rest after 649 to 676ms. The assemble
  runs on a clock, so it ends on time whatever the frame rate; how smooth it is at these
  sizes is a separate finding, in 6.4.
- Not measured: anything in WebKit; a real screen of either size. The numbers are from
  headless browsers at a device pixel ratio of 1.

**With the character in the page (UL-33) the three budgets stand.** She is in the HTML, has
no script and no animation, and is in the first paint; nothing waits for her and she waits
for nothing.

- **Weight. On the site the home page is 3,217 B heavier gzipped with her: 8,779 B before and
  11,996 B after** (40,697 and 80,340 B unpacked; Dev Lead's build of `c9d3808`). That is the
  number that counts: the site's stylesheet travels inside every page, so her CSS is in it.
  Her markup alone is 2,552 B gzipped, and her CSS adds 362 B gzipped to every other page.
  All three sizes are in the HTML, as the three wordmarks are. No image, no font, no request.
- The prototype's stylesheet is a file of its own, so its page shows less: 8,681 B (2,087 B
  gzipped) without her band and the credit line, 46,831 B (4,874 B gzipped) with them,
  2,787 B more. Earlier editions of this section gave that number, 2,783 B before the
  layers were `aria-hidden`, as the weight on the wire. It was the prototype's.
- **Measured on `prototypes/wide/c-home.html`**, which has the typewriter and no assemble:
  three loads each at 360 x 800, 1440 x 900, 1920 x 1080 and 2560 x 1440, with her and with
  the band cut out of a copy of the page. Measured with her at the left (UL-34); UL-35
  changed four declarations of the CSS and nothing in the HTML, and was not timed again.

| | Chromium 160, with her | without | Firefox 162, with her | without |
|---|---|---|---|---|
| tagline readable after FCP, budget 1000ms | 899 to 954ms | 922 to 958ms | 883 to 924ms | 895 to 932ms |
| the same, CPU slowed 4x | 930 to 956ms | not run | the tool can only slow Chromium | |
| layout shift over the load | 0 in all 24 loads | 0 | Firefox does not report it | |
| first contentful paint, from a file | 48 to 176ms (140 to 344ms with the CPU slowed) | 40 to 172ms | 133 to 249ms | 128 to 233ms |

- The first paint's own time is read from local files, where there is no network, so it shows
  only that she does not hold the paint back by much; the site's Lighthouse run is the
  measure that counts, and it is Dev Lead's to take (T7: 95 or more, no layout shift).
- Not measured: the wordmark-at-rest row with her in the page (the prototype has no
  assemble); WebKit; a real phone.

## 6. Hero

### 6.1 The wordmark

Half-block pixel art: each cell holds two stacked pixels (`█` both, `▀` upper, `▄` lower, space
neither). One pixel is 10 x 11 px. The source pixel maps and generator are
`prototypes/tools/gen-wordmark.py`; the text files are in `prototypes/art/`. There are three
forms; the third, for the sheet, is drawn with full blocks only.

**Wide: 71 columns x 6 rows** (710 x 132px), used from 73 columns (`min-width: 46.875rem`).
Row 0 is empty headroom. File: `art/wordmark-wide.txt`. (73 columns before UL-32.)

```text

██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██     ██     ██     ██        ██                  ██
██ ██ ██ ▄█▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██ ▄█▀▀█▄ ██▀▀ ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██   ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██ ▀█▄▄█▀ ██   ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄
```

**Narrow: 32 columns x 9 rows** (320 x 198px), used below 73 columns. A lighter face, "Wobbble"
over "Foot". Row 0 is headroom and row 4 is blank. File: `art/wordmark-narrow.txt`.

```text
▄   ▄      ▄    ▄    ▄    ▄
█   █  ▄▄  █▄▄  █▄▄  █▄▄  █  ▄▄
█ █ █ █  █ █  █ █  █ █  █ █ █▄▄█
▀▄▀▄▀ ▀▄▄▀ █▄▄▀ █▄▄▀ █▄▄▀ █ ▀▄▄▄

▄▄▄▄
█    ▄▄   ▄▄  ▄█▄
█▀▀ █  █ █  █  █
█   ▀▄▄▀ ▀▄▄▀  █▄
```

**Double size: 142 columns x 11 rows** (1420 x 242px; 2130 x 363px at the larger cell), used
on the sheet, from 150 columns (`min-width: 93.75rem`) (UL-28). It is the wide form's bold
face with every pixel drawn as two full blocks side by side: one pixel is 2 cells x 1 row,
20 x 22px, twice the wide form's 10 x 11px. **Full blocks and spaces only.** It has no half
block, so at rest every edge of it is a cell edge. Row 0 is empty headroom. File:
`art/wordmark-xl.txt`, written by `tools/gen-wordmark-xl.py` from the pixel map and the
kerning of `gen-wordmark.py`. Class `art-xl`. (146 columns before UL-32.)

```text

████  ████  ████                ████          ████          ████          ████                ████████████
████  ████  ████                ████          ████          ████          ████                ████
████  ████  ████                ████          ████          ████          ████                ████                                    ████
████  ████  ████                ████          ████          ████          ████                ████                                    ████
████  ████  ████    ████████    ██████████    ██████████    ██████████    ████    ████████    ████████    ████████      ████████    ██████████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████    ████  ████      ████    ████  ████    ████    ████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████████████  ████      ████    ████  ████    ████    ████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████          ████      ████    ████  ████    ████    ████
████████████████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████    ████  ████      ████    ████  ████    ████    ████
  ████    ████      ████████    ██████████    ██████████    ██████████    ████    ████████    ████        ████████      ████████        ██████
```

| Viewport | Columns | Form | Fit |
|---|---|---|---|
| 320 to 359px | 30 to 33 | narrow | 32 columns in a narrower column: the `pre` has `margin-inline: -1ch` and uses both gutters. At 320px it spans the viewport exactly. |
| 360 to 749px | 34 to 72 | narrow | inside the column, from column 0 |
| 750 to 1499px | 73 to 80 | wide | inside the column, columns 0 to 70 |
| 1500px and up | 146 | double size | columns 0 to 141 of the sheet's 146 |

**The o stands under the arm of the F (UL-32, owner decision Q29).** The owner found the gap
between the F and the o of the double-size wordmark a little too wide. It was: every other
pair of letters is one pixel apart, and under the F's arm there were five pixels of nothing
between its stem and the o.

| | Before | **Now** |
|---|---|---|
| bold face (wide and double size): "oot" | one pixel after the F's arm | **2 pixels further left**, the o under the arm |
| bold face: the F's middle bar | 5 pixels | **4 pixels**, so that it does not meet the o |
| bold face: between the F's stem and the o | 5 pixels | **3 pixels** |
| bold face: between the F's middle bar and the top of the o | 3 pixels | **2 pixels** |
| light face (narrow): "oot" | one pixel after the F's arm | **1 pixel further left** |
| light face: between the F's stem and the o | 4 pixels | **3 pixels** |
| wide form | 73 columns | **71 columns** |
| double-size form | 146 columns: "oot" from column 108 | **142 columns: "oot" from column 104** |
| narrow form | 32 columns | **32 columns** ("Foot" is the shorter line) |

- A pixel is one column in the wide and narrow forms and two in the double-size form.
- **All three forms take it.** The wide and double-size forms are one pixel map, so they
  cannot differ; the narrow form had the same hole in proportion.
- In the generator it is a kerning pair, `Fo`: 2 pixels in the bold face, 1 in the light.
  Two letters may share a column and never a pixel; the generator stops if they would.
- **Tried and not taken:** the same move with the F's bar left at 5 pixels (the bar meets
  the o's shoulder at a corner and the two read as one shape); one pixel only (the gap still
  reads wide); and two pixels added between the e and the F to keep the double-size form at
  146 columns (it reads as two words, "Wobbble Foot").
- **What it costs:** the double-size wordmark no longer ends on the sheet's last column
  (1.2). Everything else on the sheet still does.
- **The three b's do not move**, so the hop columns of 6.7 stand. The assemble, the pointer
  and the tap work on whatever art is in the page and need no change.

- Markup: all three forms are in the page, in this order: double size, wide, narrow. Each is a
  `<pre class="art" data-hero aria-hidden="true">` with its own class (`art-xl`, `art-wide`,
  `art-narrow`); CSS shows one (`display: none` on the others). After them,
  `<h1 class="vh">WobbbleFoot</h1>` (visually hidden) and the tagline. The double-size form
  adds 2,976 bytes to the home page, 133 gzipped (measured on a scratch copy of the site,
  at 146 columns).
- **Originals for the guards (UL-28):** `prototypes/art/wordmark-xl.txt` and
  `prototypes/art/wordmark-xl-hop.txt` (6.7), beside the other art. (They were in
  `prototypes/wide/art/` while three directions were on the table.) The source guard's list
  gains `src/art/wordmark-xl.txt` and `src/art/wordmark-xl-hop.txt`, compared as text. The
  build guard expects exactly three `pre.art` in the home page, `art-xl`, `art-wide` and
  `art-narrow` in that order, each with the text of its file.
- **Two blank rows lie between the nav and the first inked row of the wordmark, in all three
  forms (UL-22 a).** For the wide and double-size forms they are the flow space and the art's
  own empty first row. For the narrow form they are the flow space above the hero and the flow
  space the narrow `pre` takes as a second child. That second row is intended; the 360px
  wireframe in 7.1 showed one row and was wrong.
- The hero is: wordmark, one blank row, the tagline with typewriter and cursor (5.2, 5.3).
- The wordmark is `--fg` only.

```css
.art {
  white-space: pre; overflow: hidden; user-select: none; color: var(--fg);
  text-shadow: 1px 0 0 currentColor, -1px 0 0 currentColor, 0 1px 0 currentColor, 0 -1px 0 currentColor,
               1px 1px 0 currentColor, 1px -1px 0 currentColor, -1px 1px 0 currentColor, -1px -1px 0 currentColor;
}
.art-wide, .art-xl { display: none; }
.art-narrow { margin-inline: -1ch; }
@media (min-width: 22.5rem) { .art-narrow { margin-inline: 0; } }
@media (min-width: 46.875rem) { .art-wide { display: block; } .art-narrow { display: none; } }
@media (min-width: 93.75rem) { .art-xl { display: block; } .art-wide { display: none; } }
```

**`.art` also has `contain: layout paint`** (from Dev Lead's build, DL-22; into the spec with
the review of UL-21): a frame of the hero rewrites the text of one `pre`, and the rule keeps
that frame's layout and paint inside it. It changes no pixel: `.art` already clips with
`overflow: hidden`, and the build, which has the rule, matched the prototype, which did not,
pixel for pixel in 54 runs (Dev Lead's entry of 22:52).

**The seam guard.** The eight `text-shadow` layers are the technique that keeps block art
solid. Each glyph is painted again 1px away in every direction, so neighbouring blocks overlap
by 2px and no hairline can show between them or on the outline. It applies to every `.art`
(wordmark and 404 digits). It costs nothing in layout; the art is 1px fatter on every side.

**What the guard does to other glyphs (UL-23).** It closes any gap of 2px or less inside a
glyph. The shades `░ ▒ ▓` are drawn as solid blocks inside `.art`. Art, and every effect on
it, uses full, half and quarter blocks only (6.5).

Why it is needed: at the 10 x 22 cell and 1x, 2x and 3x the rebuilt font puts every block edge
on a whole device pixel and there are no seams even without it. At every other ratio a block
edge lands on part of a pixel and untreated blocks show a hairline between cells. At the
15 x 33 cell that happens at 1x as well (see "On wide screens" below).

Test: `prototypes/font-test.html` renders a solid 24 x 4 block, the wide and narrow wordmarks
and the 404 digits, untreated and treated, in black on white. `prototypes/font-test-wide.html`
does the same for the art a wide screen shows: the block, the double-size wordmark and the 404
digits, at the cell of the window it is opened in. `tools/analyze-joins.py` builds the shape each
piece of art should have, shrinks it by 2 device pixels on every side, and reports the lightest
pixel inside: 0 is solid, 255 a full gap.

**Limits.** For treated art, the lightest pixel inside is:
- **0 at every whole-number device pixel ratio;**
- **at most 25 of 255 at every fractional ratio;**
- **and no seam can be seen in the screenshot at 100 %.**

`analyze-joins.py` enforces the two numbers and exits 1 naming the engine, ratio, art and value.
`seam-proof.png` is the picture for the third: every run, untreated beside treated, one
screenshot pixel to one picture pixel.

| Run | Untreated, worst of the four | **Treated, worst of the four** | Limit |
|---|---|---|---|
| Chromium 160, 1x | 0 | **0** | 0 |
| Chromium 160, 1.25x | 255 | **0** | 25 |
| Chromium 160, 1.5x | 131 | **0** | 25 |
| Chromium 160, 1.75x | 192 | **0** | 25 |
| Chromium 160, 2x | 0 | **0** | 0 |
| Chromium 160, 2.625x | 207 | **0** | 25 |
| Chromium 160, 2.75x | 191 | **0** | 25 |
| Chromium 160, 3x | 0 | **0** | 0 |
| Chromium 160, 3.5x | 130 | **0** | 25 |
| Firefox 162, 1x | 0 | **0** | 0 |
| Firefox 162, 1.25x | 231 | **0** | 25 |
| Firefox 162, 1.5x | 91 | **0** | 25 |
| Firefox 162, 1.75x | 134 | **0** | 25 |
| Firefox 162, 2x | 0 | **0** | 0 |
| WebKitGTK 2.54.5, 1x | 0 | **0** | 0 |
| WebKitGTK 2.54.5, zoom 1.5 | 91 | **0** | 25 |
| WebKitGTK 2.54.5, zoom 2 | 102 | **0** | 0 |
| Chromium 160, forced colours, 1x and 2x | 0 | **0** | 0 |
| Chromium 160, forced colours, 1.25x, 1.5x, 1.75x | 255, 131, 192 | **0** | 25 |

- **22 runs, 22 inside the limits, every treated value 0.** In the 100 % crops the untreated
  wordmark shows hairlines at every fractional ratio and the treated one shows none.
- 1.25, 1.5 and 1.75 are Windows display scaling. 2.625, 2.75, 3 and 3.5 are common phones
  (Pixel, iPhone, Galaxy), measured in Chromium, the engine those ratios ship with on Android.
- **The untreated column differs from the first edition of this table** (which had 255 for
  Chromium at 1.5x and 183 for Firefox and WebKit). The tool then shrank the shape on its right
  and bottom edges only, so at the top and left it counted the art's own antialiased outline
  as a gap. It now shrinks all four sides. The treated column was 0 then and is 0 now. The
  same flaw first made Chromium at 2.625x read 155 on treated art, where the art's box starts
  on half a device pixel; corrected, it reads 0, and the 100 % crop shows no seam.
- The WebKit rows are the screenshots of 2026-12-16, measured again with the corrected tool.
  Their 1.5 and 2 are CSS zoom, not a real device pixel ratio (see 2.3).
- Forced colours: see 3.4. The rule there is what keeps the last two rows at 0.
- **Not tested here:** Safari on Apple hardware. The owner checks it on an iPhone or Mac. The
  cross-platform workflow runs this test in Chromium and Firefox on macOS and Windows; WebKit
  there is photographed and not yet measured (2.3).
- **On wide screens (UL-28).** `font-test.mjs --wide` opens `font-test-wide.html` in a window
  1500px wide (cell 10 x 22) and one 2240px wide (cell 15 x 33), at the same ratios.

| Runs | Untreated, worst of the three, by ratio | **Treated** | Limit |
|---|---|---|---|
| Chromium 160, cell 10 x 22: 1, 1.25, 1.5, 1.75, 2, 2.625, 2.75, 3, 3.5x | 0, 192, 131, 192, 0, 207, 191, 0, 130 | **0 in all nine** | 0 or 25 |
| Chromium 160, cell 15 x 33: the same nine ratios | 131, 208, 255, 207, 0, 184, 223, 130, 255 | **0 in all nine** | 0 or 25 |
| Firefox 162, cell 10 x 22: 1, 1.25, 1.5, 1.75, 2x | 0, 144, 91, 134, 0 | **0 in all five** | 0 or 25 |
| Firefox 162, cell 15 x 33: the same five ratios | 91, 184, 144, 101, 0 | **0 in all five** | 0 or 25 |

  - **28 runs, 28 inside the limits, every treated value 0**, for the block, the double-size
    wordmark and the 404 digits. `seam-proof-xl.png` shows the W of the double-size wordmark
    in every run, untreated beside treated, at 100 %.
  - **At the 15 x 33 cell the guard is needed at 100 % scaling too.** Untreated at 1x, Firefox
    reads 51 on the solid block and on the double-size wordmark, and Chromium 131 on the 404
    digits. At 24px the font's ascent is 25.5px and its descent 7.5px, and a half block is
    16.5px tall: edges fall on half pixels. Only 2x is clean without the guard.
  - **Known and cosmetic: soft edges at the 15 x 33 cell.** With the guard the art is solid
    inside, but an edge that falls on half a pixel is drawn as one device pixel of grey.
    Counted on the double-size wordmark of the home page prototype, pixels that are neither the
    page's colour nor the text's: none at 1920px in Chromium or Firefox; none at 2560px in
    Chromium; **4,235 in Firefox at 2560px and 100 % scaling**, in 13 pixel rows, one at each
    horizontal edge. Firefox puts the baseline on a whole pixel, so the block's top and
    bottom land on halves; Chromium does not. Vertical edges are whole in both. A rule that
    moved the art half a pixel would cure Firefox and spoil Chromium, so there is none. The
    404 digits use half blocks, whose inner edge is half a pixel soft at this cell in every
    engine at 100 %.
  - Not measured on wide screens: WebKit; forced colours; any real screen.
- **If either finds a seam**, it is a problem with this spec, not with the build. The remedy on
  the table is to draw the wordmark on a `canvas` once the script runs, with the `pre` kept as
  the first frame; that stays inside T2. UI Lead takes it to Master. It was not needed for any
  ratio measured here, so it is not prototyped.

### 6.2 Server-rendered first frame

The resting wordmark above **is** the first frame: literal text in the HTML. Its box is 11, 6
or 9 rows from the first paint, so nothing shifts. Without JavaScript the page is complete and still.

**The wordmark never waits on a download.** The home page carries two inline scripts and its
first second depends on no other: the head script of 5.6 and the hero script of 6.3. (The first
edition said "no inline script" and loaded the hero as a module.) The hero script runs while
the page is being parsed, before the first paint, and writes the first frame of the assemble
into the `pre` there and then. So the reader does not see the wordmark finished and then
scrambled, and does not see a hole where it will be.

One rule covers the case that should not happen, a paint that comes before the script has run:

```css
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  html:not(.no-intro) .art[data-hero]:not([data-live]) { opacity: 0; animation: art-failsafe 1ms linear 600ms forwards; }
}
@keyframes art-failsafe { to { opacity: 1; } }
```

- Until the script marks the `pre` with `data-live`, the wordmark is hidden, so it cannot show
  finished before it assembles.
- **Failsafe: 600ms** (was 1500ms). If the script never runs, because it was blocked or failed
  to parse, the wordmark appears by itself 600ms after the browser first styled it.
- The rule does not apply, and the wordmark is simply visible, once `data-live` is set; when
  the root has `no-intro` (5.6); with reduced motion; with scripting off; and in a browser
  without the `scripting` query (1.8).
- **Measured** (`intro-test.results.txt`), Chromium and Firefox: with the script in place the
  wordmark was hidden for 0ms, also when the stylesheet arrived 1500ms late (the script ran 88
  and 12ms before first contentful paint) and at 1920 and 2560px, where the form is the
  double-size one. With the script held back 300ms it was hidden for 297 and 303ms and the
  intro then played. With the script removed the failsafe showed the wordmark 603 and 594ms
  after first contentful paint.

### 6.3 Script rules (T2)

- **Inline and classic.** One `<script>` in the page, the last child of the hero `section`: no
  `src`, no `type="module"`, no `async`, no `defer`. A classic inline script runs during
  parsing, after the stylesheets before it have loaded and before the first paint. A module is
  deferred even when it is inline, and can run after the first paint.
- **Size.** The hero script, the head script (5.6) and the reveal script (5.5) together are at
  most **3,000 B gzipped** (was 2,500; raised for UL-23); `npm run size` checks the home
  page's script total less the prefetch script. Built at `e2dfd1f` the three are 2,460 B, so
  the quarter-block table of 6.5 did not fit under the old cap with any room. With Astro's
  prefetch script the home page then carries at most about 4,100 B of the 10,000 B that T7
  allows. No dependencies.
- **The cap holds the third form too (UL-28): it stays 3,000 B.** Measured on a scratch copy
  of the site at `36ac2ee`, each script gzipped by itself at level 9, as `npm run size` does:

| The three scripts | Hero script | All three | Room under 3,000 B |
|---|---|---|---|
| as built at `36ac2ee` | 1,938 B | 2,460 B | 540 B |
| with the quarter-block table of 6.5 | 2,006 B | 2,528 B | 472 B |
| with that and the third form of 6.1 to 6.7 | 2,080 B | 2,602 B | 398 B |

  The third form costs 74 B, not a third hop frame's worth: the script holds the rows of one
  raised b for each form (6.7), which for this form is 132 characters of two kinds. With
  Astro's prefetch script (1,082 B) the home page then carries 3,684 B of the 10,000 B that T7
  allows. The copy is a measurement, not the build: Dev Lead logs the real numbers. Its build
  of 6.5 (DL-31, `550858c`) measures 2,516 B for the three, 12 B under the copy's second row.
  The subtler numbers of 6.5 and 6.6 (UL-30) cost nothing: with them the copy's last row is
  2,598 B.
- **Its first statements are these, in this order**, before any other work. Names and
  minification are free; the calls and their order are not:

```js
var doc = document, root = doc.documentElement, pres = doc.querySelectorAll("pre[data-hero]"),
    pre = pres[matchMedia("(min-width: 93.75rem)").matches ? 0 : matchMedia("(min-width: 46.875rem)").matches ? 1 : 2],
    late = false, i, path;
try { late = pre.getAnimations().some(function (a) { return a.currentTime >= 600; }); } catch (e) {}
path = !matchMedia("(prefers-reduced-motion: no-preference)").matches ? "reduced"
     : root.classList.contains("no-intro") ? "session" : late ? "late" : "intro";
for (i = 0; i < pres.length; i++) pres[i].setAttribute("data-live", path);
performance.mark("hero:live");
```

  - **`pres` holds three elements (UL-28):** `pres[0]` the double-size form, `pres[1]` the wide,
    `pres[2]` the narrow, the order of the markup (6.1). The second query is the only change
    to these statements.
  - **`data-live` is set before anything that can throw.** The one call before it that can fail
    is inside `try`. From that line on the wordmark is visible whatever happens next. It is set
    on all three `pre` elements, so a hidden form is not caught by the rule of 6.2 if the
    viewport later crosses 46.875rem or 93.75rem.
  - **`data-live` holds the path taken:** `intro`, `late`, `session` or `reduced`. CSS reads only
    that it is present. Tests read its value to know whether the intro played.
- **The late rule and the failsafe use one clock: the failsafe's own.**
  - The script keeps no timer for this. It asks the visible `pre` for its animations. The only
    one it can have is `art-failsafe`, and that animation's clock starts when the browser first
    styles the hero. A `currentTime` of 600 or more means the failsafe has fired: the reader
    has already seen the wordmark at rest.
  - **Late means exactly that**, and then the path is `late`: no assemble, straight to rest.
    There is one number, 600ms, and it is in the CSS.
  - When the script runs before the hero was ever styled, which is the normal case, the
    animation does not exist yet or its time is 0, and the intro plays.
  - **Not adopted: "late is more than 800ms after navigation start"** (the default in the
    brief). An inline script runs just before the first paint, so time since navigation start
    measures the network, not the script. On an ordinary phone connection the first paint is
    itself later than 800ms, and the intro would never play there. Counting from the hero's
    first styling asks what matters: has the reader already seen the wordmark?
  - `late` does not touch the typewriter. It is CSS, runs on its own clock from the first
    paint, and ends inside its budget either way.
- **What each path does.**
  - `intro`: writes frame 0 of the assemble (6.4) into the visible `pre` at once, in the same
    synchronous run, then animates.
  - `late`, `session`, `reduced`: writes nothing. The resting text stays.
  - Every path calls `performance.mark("hero:rest")` when the wordmark first rests: at once on
    the three rest paths, at the end of the assemble on `intro`.
- **Errors.** Everything after the first statements runs inside `try`/`catch`, the frame
  callback included. On any error the script writes the resting text back and stops for good.
  A failure can leave a still wordmark; it cannot leave a scrambled one.
- It works on the visible `pre` only and writes `pre.textContent` **at most once per frame**,
  and only when the text changed. It never creates elements.
- State is one number per cell (energy, 0 to 1) plus the resting text.
- A frame is 33ms (30 per second), driven by `requestAnimationFrame`. The loop runs only while
  something is moving, and stops otherwise.
- It stops, and restores the resting text, while the hero is off screen
  (`IntersectionObserver`, threshold 0) or the tab is hidden (`visibilitychange`). An assemble
  cut short this way is over; it does not resume.
- If `(prefers-reduced-motion: reduce)` matches, at load or later, it does nothing and restores
  the resting text.
- If the viewport crosses 46.875rem or 93.75rem it re-reads which `pre` is visible and starts
  from rest, with no assemble. It listens to both queries.
- **The cell is measured, never assumed.** The script takes the cell's width and height from
  the visible `pre`'s own box, divided by its columns and rows, when input first needs them
  and again after a resize. Crossing 140rem changes the cell from 10 x 22 to 15 x 33px and
  not the form: nothing restarts, and the next input measures again.
- **Distances are in columns of the form** and are doubled in the double-size form, as its
  pixels are: 6.5 and 6.6 give the numbers. One multiplier per form (1, 1, 2) is all the
  script needs.
- **Measured** on `prototypes/intro-test.html`, which runs these first statements and nothing
  else, in Chromium and Firefox: path `intro` on a first visit; `session` on the second visit in
  a tab; `reduced` with reduced motion; `intro` when the statements run 300ms late; `late` when
  they run 900ms late; and on a first visit at 1920 and 2560px the double-size form is the one
  `pre` shown and the path is `intro` (`intro-test.results.txt`).

### 6.4 Assemble on load

Plays on the `intro` path only (6.3). **Lasts 700ms** (was 1100ms after a wait of up to 300ms
for the font).

- **Frame 0 is written by the script's synchronous run**, before the first paint: every cell
  unresolved. The clock `t` starts at the script's first animation frame, which is the frame of
  the first paint.
- **It does not wait for the font.** While it waited, the wordmark was invisible. If the web
  font arrives during the assemble, the noise changes face once and nothing moves (2.4).
- Each cell gets a resolve time: `t = 60 + 440 * easeOut(column / (columns - 1)) + random(0, 200)`
  milliseconds, with `easeOut(u) = 1 - (1 - u)^3`. The wordmark settles left to right: the
  left-most column between 60 and 260ms, the right-most between 500 and 700ms.
- Before its time, a cell that is filled at rest shows a random character from `░▒▓█▀▄`,
  re-rolled every second frame (66ms). A cell that is empty at rest shows `░` with probability
  0.12, else a space, re-rolled the same way. So frame 0 is the wordmark's shape in noise: it
  is never blank.
- **Under the seam guard the three shades in that set draw as solid blocks** (6.5), so the
  noise a reader sees is full and half blocks. That is the assemble the owner saw and kept
  (Q21). The set is unchanged.
- From its time on, a cell shows its resting character.
- At 700ms every cell is at rest, the loop stops, and the script marks `hero:rest`. The budget
  for that mark is 800ms after first contentful paint (5.7).
- **The double-size form assembles by the same rule, in the same 700ms (UL-28).** The resolve
  time is a function of `column / (columns - 1)`, so the sweep from left to right is the same
  at 146 columns. The glyph set is the same; its half blocks are half the height of this
  form's pixels, so the noise is finer than the letters. A frame holds 1,562 cells where the
  wide form's holds 426 (1,606 and 438 before UL-32, which is when the frames below were
  counted).
- **Measured on the scratch copy of 5.7:** `hero:rest` 526 to 669ms after first contentful
  paint in Chromium and 611 to 658ms in Firefox, at 1920 and 2560px, inside the 800ms.
- **Finding: in Firefox the double-size assemble gets fewer frames.** Animation frames the page
  got between first paint and `hero:rest`, headless, on the test machine while it was busy.
  Three runs for each cell of the table, six for Firefox with eight shadows:

| The seam guard | Chromium, 1440 / 1920 / 2560px | Firefox, 1440px (wide form) | Firefox, 1920px | Firefox, 2560px |
|---|---|---|---|---|
| eight shadows, as specified | 43 / 43 / 43 | 20 to 40 | 12 to 27 | 8 to 12 |
| four shadows (diagonals only) | | 28 to 34 | 8 to 12 | 8 to 13 |
| none | | 19 to 37 | 32 to 36 | 24 to 30 |
| one `-webkit-text-stroke: 2px currentColor` | | 28 to 37 | 29 to 33 | 19 to 26 |

  - In Chromium every frame arrived on time: the longest was 17 to 33ms. In Firefox at 2560px
    the longest frame was 100 to 234ms. The assemble still ends on time, because it runs on a
    clock; it shows as fewer, larger steps.
  - The cost is the eight shadows over 1,606 cells: without them Firefox keeps up, and halving
    them does not help.
  - **What this does not say:** a headless Firefox draws without a graphics card. A real
    Firefox on a real 1920 or 2560px screen is not measured, and may keep up.
  - **Remedy on the table, not adopted:** one 2px text stroke in place of the eight shadows.
    Measured in a scratch copy of the prototype: seams 0 in all 42 runs of both seam tests
    (Chromium and Firefox, both cells, every ratio), and the frame counts in the last row. Not
    measured for it: WebKit, forced colours, the pointer effect's ink (6.5), and how the
    shades of the assemble draw under it. The guard stays the eight shadows, which are
    measured in three engines here and passed the cross-platform workflow on macOS and Windows,
    unless someone sees the assemble stutter in Firefox on a real wide screen. Then UI Lead
    takes the stroke to Master.

### 6.5 Cursor reaction

For mouse and pen (`pointermove` on the hero section, `pointerType` not `touch`).

**The owner asked for a subtler effect (Q27, UL-30).** The numbers changed and the idea did
not: the letters keep their shape, and a few cells under the pointer are nicked and heal.

| | As first built (`fa15223`) | **Now** |
|---|---|---|
| radius | 7 columns: 70px | **4 columns: 40px** |
| what energy takes from a cell | one quarter from 0.10, two from 0.33, three from 0.66 | **one quarter from 0.25, two from 0.60, never three** |
| half-life of the energy | 220ms: a cell is whole again after about 730ms | **120ms: whole again after 240ms** |

- **Radius:** 4 columns of the form, measured in px from the pointer to each cell's centre.
  In the wide and narrow forms that is 40px (about 2 rows). **In the double-size form every
  distance is doubled, as its pixels are (UL-28): 8 columns**, which is 80px at the 10 x 22
  cell and 120px at the 15 x 33 cell.
- **Effect:** a cell inside the radius gets energy `max(current, 1 - distance / radius)`.
  **Energy takes quarters of a cell away (UL-23).** A cell is four quarters: `█` has all four, `▀` the
  upper two, `▄` the lower two. Energy never adds a quarter, so the wordmark thins out under
  the pointer and cannot grow. Empty cells do not change.

| Energy | Quarters that stay | `█` becomes | `▀` becomes | `▄` becomes |
|---|---|---|---|---|
| below 0.25 | all: the resting character | `█` | `▀` | `▄` |
| 0.25 and up | all but the upper right | `▙` | `▘` | `▄` |
| 0.60 and up | upper left and lower right | `▚` | `▘` | `▗` |

  As code, with the quarters as bits (upper left 8, upper right 4, lower left 2, lower right 1)
  and `level` 0 to 2 from the table:

```js
var Q = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█", KEEP = [15, 11, 9];
out = Q[Q.indexOf(rest) & KEEP[level]];
```

  - In the wide form one quarter is taken within 30px of the pointer and two within 16px:
    the cell under the pointer and its neighbours. No cell is ever left with one quarter.
  - **The numbers as Dev Lead's constants:** the radius 4 columns (it was `POINTER_RADIUS_PX =
    70`); `HALF_LIFE_MS = 120` (220); `KEEP = [15, 11, 9]` with the levels starting at 0.25 and
    0.60 (`[15, 11, 9, 8]` at 0.10, 0.33 and 0.66). The 16-character string is unchanged.
  - **Why not the shades `▓ ▒ ░`**, which the first edition gave here. The seam guard (6.1)
    paints every glyph again 1px away in eight directions. The dots of a shade are about 1px
    apart, so each shade is drawn as a solid block: `█` cells did not change and half-block
    cells became full ones. The wordmark got fatter where it should thin. Dev Lead found it on
    the built site (its log, 2026-12-17 15:33). Quarter blocks are solid shapes 5 x 11px; the
    guard makes them 1px fatter and they stay quarters.
  - **Measured** on `prototypes/pointer-test.html`: the share of text-coloured pixels inside
    a circle of 70px round the pointer, with the pointer at the centre of the wide wordmark
    and no decay. The same circle for every column, so the shares compare.

| Run | At rest | Shades with the guard (first edition) | Quarter blocks as first built | Shades, guard lifted | **Subtler: now** |
|---|---|---|---|---|---|
| Chromium, 1x | 48.8% | 54.6% | 36.8% | 32.1% | **45.9%** |
| Chromium, 1.25x | 49.7% | 54.9% | 38.8% | 29.3% | **47.0%** |
| Chromium, 1.5x | 49.0% | 54.9% | 38.1% | 40.2% | **46.3%** |
| Chromium, 2x | 48.9% | 54.6% | 36.8% | 32.2% | **45.9%** |
| Firefox, 1x | 48.8% | 54.6% | 36.8% | 32.1% | **45.9%** |
| Firefox, 1.5x | 50.3% | 55.5% | 38.4% | 40.0% | **47.3%** |

  - At 1x the effect as first built took 12.0 points of ink out of that circle and the
    subtler one takes 2.9: about a quarter as much. `pointer-ink.py` fails unless, at every
    ratio, the subtler effect leaves less ink than rest and more than the effect as built.
  - **Measured in motion**, on a scratch copy of the site with the hero's numbers set both
    ways (Chromium, one move of the pointer onto the middle of the art):

| | As first built | **Now** |
|---|---|---|
| wide form, 1440px: cells changed at once, of 198 inked | 30 (15 %) | **8 (4 %)** |
| wide form: most ink taken at once, of the whole wordmark | 8.2 % | **1.5 %** |
| wide form: from the first changed frame to the last | 750ms | **283ms** |
| double-size form, 1920px: cells changed at once, of 650 inked | 95 (15 %) | **27 (4 %)** |
| double-size form: most ink taken at once | 6.8 % | **1.4 %** |
| double-size form: from the first changed frame to the last | 750ms | **283ms** |

  - **Not adopted: lifting the guard while the wordmark moves** (Dev Lead's second remedy).
    The guard makes the whole wordmark 1px fatter on every side. Without it for the length of
    a pointer move, every letter would lose that pixel when the pointer arrives and gain it
    back at rest, and at fractional pixel ratios the hairlines of 6.1 would show for as long
    as the pointer moves. The table of shares also shows the shades drawing unevenly from
    ratio to ratio with the guard lifted.
  - All 32 block elements, U+2580 to U+259F, are in both font files (checked with fontTools on
    2026-12-17), so no quarter block falls back to another font.
- **In the double-size form** the table is the same and only `█` occurs at rest. A quarter is
  5 x 11px against a letter pixel of 20 x 22px, so the effect is finer in proportion to the
  letters than in the wide form. At the 15 x 33 cell a quarter is 7.5 x 16.5px: its edges are
  soft while the effect shows, and the resting art is whole again when it has healed.
  Measured on the scratch copy, pointer at the centre of the art: the furthest cell that
  changed was 60px away at 1920px and 91px at 2560px (the effect starts at energy 0.25, which
  is 60 and 90px), and the glyphs drawn were `█ ▙ ▚` and the space.
- **Decay:** every frame, `energy *= 0.5 ^ (dt / 120)`: a half-life of 120ms (was 220ms). A cell
  the pointer has crossed is missing two quarters for at most 88ms and one for at most 240ms,
  so a moving pointer leaves a short trail that closes behind it in a quarter of a second
  (was about 730ms).
- The loop stops when every cell's energy is below 0.02.
- **Not measured:** how the subtler effect feels on a real screen. The owner judges it on the
  live site once it is built, as they judged the first.

### 6.6 Touch

**A tap on the hero starts a ripple; a scroll that starts on the hero does not.** On a phone the
hero fills the top of the screen, so most scrolls begin on it.

- The script notes `pointerdown` with `pointerType` of `touch` and starts nothing yet.
- If `pointerup` follows with no `pointercancel` in between (the browser sends `pointercancel`
  when it takes the touch for scrolling) and the pointer moved less than 10px, that was a tap:
  the ripple starts from the point of the `pointerdown`.
- **The ripple is a small ring (UL-30).** As first built it grew to 240px, which is wider than
  a phone's whole wordmark, at full energy: one tap thinned every letter at once.

| | As first built (`fa15223`) | **Now** |
|---|---|---|
| the ring grows to | 24 columns: 240px | **8 columns: 80px** |
| over | 600ms | **400ms** |
| its width, either side of its centre line | 3 columns: 30px | **2 columns: 20px** |
| energy on its centre line | 1: up to three quarters taken | **0.5: one quarter taken** |

- Its radius is `8 columns * easeOut(t / 400)`. A cell gets energy
  `max(current, 0.5 * (1 - |distance - radius| / width))` while the ring covers it, then
  decays as in 6.5. A cell is drawn by its energy with the quarter blocks of 6.5 (UL-23).
  So a cell loses one quarter while it is within one column of the ring's centre line and
  has it back at most 120ms after the ring has passed. A tap never takes two.
- **As Dev Lead's constants:** the reach 8 columns (it was `RIPPLE_PX = 240`); `RIPPLE_MS = 400`
  (600); the width 2 columns (`RIPPLE_WIDTH_PX = 30`); and one new number, the ring's energy
  on its centre line, 0.5.
- In the double-size form the reach and the width are doubled (UL-28): 16 and 4 columns, 160
  and 40px at the 10 x 22 cell, 240 and 60px at the 15 x 33 cell.
- **Measured in motion**, on the scratch copy of 6.5 with a touch screen emulated (Chromium,
  one tap on the middle of the art):

| | As first built | **Now** |
|---|---|---|
| narrow form, 360px: cells changed at once, of 95 inked | 91 (96 %) | **10 (11 %)** |
| narrow form: cells changed at any time during the tap | 95 (100 %) | **20 (21 %)** |
| narrow form: most ink taken at once, of the whole wordmark | 57.4 % | **3.9 %** |
| narrow form: from the first changed frame to the last | 950ms | **483ms** |
| wide form, 1440px: cells changed at once, of 198 inked | 127 (64 %) | **24 (12 %)** |
| wide form: most ink taken at once | 31.8 % | **3.7 %** |
| wide form: from the first changed frame to the last | 1,283ms | **483ms** |

  `tap.built-and-subtler.360.png` is the picture: a phone-size wordmark about 120 and 260ms
  after a tap, as first built above and with these numbers below.
- The 10px of the tap test is how far a finger may move. It is the same in every form.
- The script never calls `preventDefault` and its listeners are passive, so scrolling is
  unaffected.

### 6.7 Idle

When the wordmark is at rest, every cell's energy is below 0.02, and the hero is on screen:
every 6000ms the three b's hop one pixel of the form, one after another. In the wide and
narrow forms a pixel is half a row, 11px. In the double-size form it is a whole row: 22px, or
33px at the larger cell (UL-28).

**At most three hops per page view.** After the third the idle timer is not set again. The
wordmark still answers the pointer and touch. A hop that input cancels counts as one of the
three. The count belongs to the page view: it is not stored and does not reset when the tab is
hidden and shown, so the motion that starts by itself is three hops of 360ms and then none
(WCAG 2.2.2).

- Hop frame: the same art with the three b's raised one pixel. Files `art/wordmark-wide-hop.txt`,
  `art/wordmark-narrow-hop.txt` and `art/wordmark-xl-hop.txt`; the script holds what it needs
  of them as strings.

```text
                ▄▄     ▄▄     ▄▄
██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██▄▄▄  ██▄▄▄  ██▄▄▄  ██        ██                  ██
██ ██ ██ ▄█▀▀█▄ ██  ██ ██  ██ ██  ██ ██ ▄█▀▀█▄ ██▀▀ ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██   ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ▀▀▀▀▀  ▀▀▀▀▀  ▀▀▀▀▀  ██ ▀█▄▄█▀ ██   ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄
```

```text
▄   ▄      █    █    █    ▄
█   █  ▄▄  █▀▀▄ █▀▀▄ █▀▀▄ █  ▄▄
█ █ █ █  █ █  █ █  █ █  █ █ █▄▄█
▀▄▀▄▀ ▀▄▄▀ ▀▀▀  ▀▀▀  ▀▀▀  █ ▀▄▄▄

▄▄▄▄
█    ▄▄   ▄▄  ▄█▄
█▀▀ █  █ █  █  █
█   ▀▄▄▀ ▀▄▄▀  █▄
```

```text
                                ████          ████          ████
████  ████  ████                ████          ████          ████          ████                ████████████
████  ████  ████                ████          ████          ████          ████                ████
████  ████  ████                ████          ████          ████          ████                ████                                    ████
████  ████  ████                ██████████    ██████████    ██████████    ████                ████                                    ████
████  ████  ████    ████████    ████    ████  ████    ████  ████    ████  ████    ████████    ████████    ████████      ████████    ██████████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████    ████  ████      ████    ████  ████    ████    ████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████████████  ████      ████    ████  ████    ████    ████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████          ████      ████    ████  ████    ████    ████
████████████████  ████    ████  ██████████    ██████████    ██████████    ████  ████    ████  ████      ████    ████  ████    ████    ████
  ████    ████      ████████                                              ████    ████████    ████        ████████      ████████        ██████
```

- Letter `k` (0, 1, 2) shows its columns from the hop frame from `k * 90`ms to `k * 90 + 180`ms
  after the hop starts, and from the resting frame otherwise. A hop takes 360ms in all.
- Columns of the three b's, 0-based, inclusive. Wide: 16-21, 23-28, 30-35, all 6 rows.
  Narrow: 11-14, 16-19, 21-24, rows 0 to 3. Double size: 32-43, 46-57, 60-71, all 11 rows.
  UL-32 moved "oot" and nothing left of the F, so these are as they were.
- **The double-size hop frame is the resting art with those 36 columns moved up one row**, the
  bottom row of each left blank: checked against the file, cell for cell, again after UL-32. Its three raised b's
  are one glyph, 12 columns x 11 rows, as in the other two forms. The frame and the resting
  art differ in those columns and nowhere else. Measured on the scratch copy of 5.7 at 1920 and
  2560px: during a hop the cells that changed were in columns 32 to 71, and every one of them
  showed the character of the hop file.
- Any pointer or touch input cancels a hop in progress and restarts the 6000ms wait, if hops
  remain.

### 6.8 Reduced motion and no script

Both show the resting frame of 6.1 and nothing else. No assemble, no reaction, no hop.

A page that carries `no-intro` (5.6), or took the `late` path (6.3), shows the resting frame
with no assemble; the cursor reaction, the touch ripple and the idle hops still run.

### 6.9 The character (UL-31, UL-33)

The owner's character stands on the home page in a band of her own, between the hero and the
first section (7.1). She is block art in the wordmark's language, cut out along her own
outline, so the page shows through around her. Under her, or at her left on a bigger
screen, stands a quote from the owner's first site. The owner approved the drawing and her
colours (Q31, Q32), asked for the band, the quote and a credit (Q33, Q34), and decided where
she and the quote stand (Q35).

**The art.** 27 text files,
`prototypes/art/mascot-{l,m,s}-{shade,deep,suit,mouth,hair,pale,yellow,blue,line}.txt`. Copy
them into the site unchanged and put them under both guards, as the wordmarks are.

| Size | Characters | At the 10 x 22 cell | Cells inked | Its nine files | Gzipped |
|---|---|---|---|---|---|
| large, `l` | 72 x 31 | 720 x 682px (1080 x 1023px at the 15 x 33 cell) | 1,630 | 24,133 B | 1,231 B |
| middle, `m` | 44 x 16 | 440 x 352px (660 x 528px) | 516 | 7,712 B | 577 B |
| small, `s` | 30 x 13 | 300 x 286px | 298 | 4,407 B | 435 B |

- **Characters:** the sixteen quarter blocks, ` ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█`, and the space. All are in
  the font (2.2). No new glyph and no font rebuild.
- A cell is 2 x 2 sub-cells, 5 x 11px each. A sub-cell has one colour or none.
- **Nine layers, one colour each** (3.1), bottom to top: `shade`, `deep`, `suit`, `mouth`,
  `hair`, `pale`, `yellow`, `blue`, `line`. A layer's file holds, for every cell, the quarter
  block of that cell's sub-cells of its colour, and a space where it has none. **No quarter
  of a cell is inked by two layers** (counted on the files: 0 in each size), so the order
  does not change the picture. Keep the order all the same.
- Every file of a size has the same number of rows, and every row the same number of
  characters, trailing spaces included. The build must not trim them.
- The rims of her eyes and her brows are not drawn. No layer inks them: the page shows.
- The files are written by `prototypes/tools/gen-mascot.py` from the owner's picture. The
  picture is not in the repo and the site's build never runs the tool. The artist's mark is
  not in the art.
- **The small size has its own eyes (Q31, approved Q36).** The owner called the first ones
  horrifying: two white blocks, each four sub-cells by two. They are now in the picture's
  own proportion, three sub-cells by one with the rim round them. A sliver of face one
  sub-cell wide between two locks is left out at that size.

**Markup.** The band comes after the hero's `section` and before the first section.

```html
<div class="band">
<div class="mascot" role="img" aria-label="Block drawing of a girl with long pink hair, wide-eyed and mortified.">
<div class="mascot-l">
<pre class="art m-shade" aria-hidden="true">
…the text of mascot-l-shade.txt…</pre>
…eight more `pre`, in the order of the layers, each `aria-hidden="true"`…
</div>
<div class="mascot-m">…nine `pre`…</div>
<div class="mascot-s">…nine `pre`…</div>
</div>
<blockquote class="quote">
<p><span><span>I chose to program</span> <span>not because it was easy,</span></span> <span><span>but because I thought</span> <span>it was easy.</span></span></p>
<p>— Me</p>
</blockquote>
</div>
```

- **`role="img"` with a label** makes the 27 `pre` elements one image to a screen reader. T2
  asks for one `pre`, `aria-hidden`, with real text beside it, and was written for the
  animated wordmark. She is still, and she is nine colours: one `pre` for each colour of a
  size, and still no element for a character.
- **Each of the 27 `pre` is `aria-hidden="true"` (UL-36, from Dev Lead's build).** The role
  alone is not enough in practice. Chromium's accessibility tree, read over its debugging
  protocol, holds under the labelled image 244 nodes at 360px, 298 at 1440px and 568 at
  1920px, none ignored, 56, 67 and 120 of them text of block characters. With the attribute
  it holds one node under the image and no block character anywhere, and the image and its
  label are as before. Measured on the prototype and on the build, the same numbers. The
  wordmark's `pre` has carried the attribute since T2. The build guard requires it. The label is her real text. **It says what
  she is in plain words and names neither the character nor the series**, as the credit does
  not (Q38).
- All three sizes are in the HTML, as the three wordmarks are, and CSS shows one. No script
  reads or writes her. The hero script takes `pre[data-hero]` only, so it does not see her.
- The band is a `div`, not a `section`: the flow rule (1.3) puts one blank row above it and
  two above the section after it. It does not carry `.reveal`.
- **The quote's words are the owner's, from the first site, letter for letter:** "I chose to
  program not because it was easy, but because I thought it was easy." and "— Me". Its four
  rows are four `span`s, two to each half of the sentence, so no engine wraps it another
  way. The longest row is 24 characters. On the sheet the two `span`s of a half stand on one
  row: two rows, of 43 and 34 characters.
- The `—` is U+2014, as in the blockquote of 4.1. The first site wrote "- Me"; the owner
  approved the wording as it stands here (Q37).

**CSS.** Literal, from the part "6.9 The character" of `proto.css`.

```css
.band { display: grid; grid-template-columns: minmax(0, 1fr); }
.band::after {                                           /* the rule she stands on */
  content: var(--run-h); content: var(--run-h) / "";
  grid-row: 2; grid-column: 1 / -1; height: var(--lh); overflow: hidden; white-space: nowrap; color: var(--rule);
}
.mascot { grid-row: 1; justify-self: start; user-select: none; }
.mascot > div { position: relative; }
.mascot-m, .mascot-l { display: none; }                  /* one size shows */
.mascot-s { width: 30ch; }
.mascot pre + pre { position: absolute; inset: 0; }      /* the layers lie on the first */
.m-shade { color: #c1aea4; }  .m-deep { color: #dd8792; }  .m-suit { color: #f5b5b9; }
.m-mouth { color: #e5b09f; }  .m-hair { color: #f48494; }  .m-yellow { color: #eed36c; }
.m-blue { color: #a3d9e0; }   .m-line { color: #3ebbee; }  .m-pale { color: var(--fg); }
@media (forced-colors: active) { .mascot > div { forced-color-adjust: none; background: var(--bg); } }

.quote { grid-row: 3; justify-self: start; margin-top: var(--lh); max-width: none; color: var(--fg); font-weight: var(--w-bold); }
.quote > p + p { color: var(--dim); font-weight: var(--w-regular); }
.quote span { display: block; white-space: nowrap; }

@media (min-width: 32.5rem) {                            /* 520px */
  .mascot-s { display: none; }
  .mascot-m { display: block; width: 44ch; }
}
@media (min-width: 46.875rem) {                          /* 750px: the quote at the left, she at the right */
  .band { grid-template-columns: minmax(0, 1fr) 44ch; column-gap: 2ch; }
  .mascot { grid-column: 2; }
  .quote { grid-row: 1; grid-column: 1; align-self: start; margin-top: calc(5 * var(--lh)); }
}
@media (min-width: 93.75rem) {                           /* the sheet: its two columns */
  .band { grid-template-columns: 72ch 72ch; }
  .mascot { justify-self: end; }                         /* the middle size ends on the sheet's last column */
  .quote { margin-top: calc(6 * var(--lh)); }
  .quote span > span { display: inline; }
}
@media (min-width: 93.75rem) and (width < 140rem) and (min-height: 53.625rem), (min-width: 140rem) and (min-height: 80.4375rem) {
  .mascot-m { display: none; }
  .mascot-l { display: block; width: 72ch; }
  .quote { margin-top: calc(14 * var(--lh)); }
}
```

These rules come after part 6 (`.art`) and after "1.2 Wide screens" in the stylesheet. Each
layer is `.art`, so each has the seam guard of 6.1 in its own colour.

**Where she stands, and where the quote stands (owner decision Q35, reversed in UL-35).** On
bigger screens the quote stands at the left and she at the right, so that she faces it; on
smaller screens she is above and the quote below. A bigger screen begins at 750px, where the
page is 73 columns and has room for both. She changes size where the page already changes
(1.2). **She is not mirrored**: every size is the art as the files have it, her hair cubes
at the left of her head.

| Viewport | Page | Her size | She | The quote |
|---|---|---|---|---|
| below 520px | 30 to 49 columns | small | from column 0 | under her: her rule, one blank row, then the quote from column 0: four rows, a blank row and the name |
| 520 to 749px | 50 to 72 | middle | from column 0 | the same |
| 750 to 1499px | 73 to 80 | middle | the last 44 columns: 36 to 79 of the 80-column page | at her left: from column 0, five rows under her first row, so that five rows lie above it and five below; four rows, a blank row and the name. Her rule closes the band |
| the sheet, a window of 39 rows or more | 146 | large | the right column, 74 to 145 | in the left column: from column 0, 14 rows under her first row (13 lie below it); two rows, a blank row and the name |
| the sheet, a shorter window | 146 | middle | the last 44 columns, 102 to 145 | in the left column: from column 0, 6 rows under her first row (6 below); the same four rows |

- **She always stands on a rule.** It is the band's own: one row of `─` as wide as the page,
  the row under her last row. The picture cuts her at its lower edge; here the rule does.
- **From 750px she ends on the page's last column**; below it she starts in column 0.
- **The quote starts in column 0 at every width**, as the tagline above it does, and stands
  beside her face, with as many rows above it as below, or one more above.
- **She faces the quote.** In the picture she looks to the left, and the quote is at her
  left.
- **Why 39 rows.** The hero is 19 rows and one blank row follows it. The large size has her
  eyes on her rows 15 to 18: page row 38. A window of 39 rows shows them: 858px at the
  10 x 22 cell, 1287px at the 15 x 33 cell. In a shorter window the large size would show
  the top of her hair and nothing else, so the sheet keeps the middle size. At 1536 x 730, a
  common laptop window, that puts her eyes and the whole quote on the first screen.
- **She does not move.** No entrance, no hover, no idle motion, no reveal. With reduced
  motion and with JavaScript off she is exactly the same.
- **Home page only.**

**Seams.** Measured by `tools/mascot-seams.mjs` and `mascot-seams.py`, every size at both
cells, each in a window that shows it:

| Window | Size | Cell | Ratios, Chromium | Ratios, Firefox |
|---|---|---|---|---|
| 360 x 800 | small | 10 x 22 | 1, 1.25, 1.5, 1.75, 2, 2.625, 2.75, 3, 3.5 | 1, 1.25, 1.5, 1.75, 2 |
| 820 x 900 | middle | 10 x 22 | the same nine | the same five |
| 1920 x 1080 | large | 10 x 22 | 1, 1.25, 1.5, 1.75, 2 | the same five |
| 2560 x 1440 | large | 15 x 33 | the same five | the same five |
| 2560 x 900 | middle | 15 x 33 | the same five | the same five |

58 runs on the machine these tools were written on. **With the guard the darkest pixel inside
her is 154 or 155 of 255 in every run; her darkest colour is 155 and the page is 14.** Without
the guard the page shows through in all 36 runs at a fractional ratio (down to 14), and at
the 15 x 33 cell at a ratio of 1 as well (83 to 101): a quarter of that cell is 7.5 x 16.5px.

**What a seam is, and what the check fails on (UL-37).** A seam is the page in a pixel that
should be all figure. The page is rgb(14, 14, 13): it pulls all three channels of that pixel
down, and it does so wherever two cells meet, between two cells of one colour too. A pixel
inside her is judged in two steps:

1. Is it darker than **the limit: the grey level of her darkest colour less 25**, which is
   130? If not, it is fine.
2. If so: is each of its three channels inside the range of the colours that can reach it,
   give or take 16? The colours that can reach a pixel are those of the quarter cells within
   one CSS pixel of it (the seam guard) and one and a half device pixels more (the renderer's
   own filter). If yes, it is two of her own colours mixed. If no, the page is in it: a
   seam, and the run fails.

In the middle of a block of one colour step 2 allows that colour only, so there the check is
stricter than a grey level alone was.

- **Why step 2 exists: Windows, cross-platform run 50221144398.** Chromium on Windows read
  129 inside her small size at a ratio of 2.625, one grey level under the limit, and 130 to
  144 in most other runs, whole ratios included, where no gap between two cells can exist.
  **That pixel is rgb(115, 132, 148).** It lies at an edge of a blue line over her face,
  beside her pink hair. Its green and blue are the hair's exactly, 132 and 148; its red is
  between the line's 62 and the hair's 244. Windows draws text with subpixel rendering,
  which sets the three channels of an edge pixel one by one, so the pixel is some of each
  colour; its grey level is below both, and there is no page in it. All 180 pixels of that
  screenshot with a grey level under 150 are of this kind, at an edge of a blue line. In
  other runs of the job a few lie at an edge of the blue hair cube, and read 146.
- **The same on this machine:** with subpixel rendering forced on in Chromium the darkest
  pixel inside her is 137 to 139 at every ratio, 1 and 2 included, again only at the edges of
  the blue lines, each channel inside the range of the two colours. macOS and this machine
  as it stands do not draw text that way, and read 153 to 155.
- **The check still finds a seam.** Judged by the two steps, the same Windows job passes with
  the guard in all 48 runs, and without the guard it fails in 8 runs of each engine (1,301
  pixels with the page in them in the small size at 1.25, for one). On macOS, 5 runs of each
  engine fail without the guard and none with it. Here all 36 runs at a fractional ratio
  fail without the guard.
- **Nothing is cured in the art or the guard, because nothing is wrong with them.** An edge
  pixel that holds two neighbouring colours is how that system draws every piece of text.
- The tool's arguments and exit codes are as they were. Its table now gives two numbers in
  brackets for each run: the pixels under the limit, and how many of those have the page in
  them. `--margin <n>` sets the 25 of step 1, for looking; the check uses 25.
- Results: `screenshots/mascot/mascot-seams.results.txt` (here) and
  `mascot-seams.{windows,macos}-run-50221144398.results.txt` (the two systems' screenshots
  of that run, judged by the tool as it is now).

- **Until UL-36 the large size was not measured at the 15 x 33 cell.** The tool's window was
  900px tall at every width, and at 2560px a window under 39 rows shows the middle size.
  Dev Lead found it and measured the case on the build (10 runs, 154); the tool now has the
  two windows of the last two rows, and stops if a window does not show the size it is
  there to measure.
- **WebKit:** `mascot-seams.mjs --engine webkit` runs the five windows at ratios 1, 2 and 3 in
  Playwright's WebKit and writes its own geometry file, recorded as `playwright-webkit`, as
  `font-test.mjs` does; `mascot-seams.py` reads every geometry file in the directory. **Not
  run: WebKit does not start on the machine these tools were written on.** The cross-platform
  workflow can run it on macOS.

**Who recognises her.** Shown one screenshot and nothing else, every one of the 26 fresh
viewers who saw her in her own colours named her (two of them with the credit line in
view). The viewers are instances of one AI model, not people. `docs/design/mascot.md` has
the test: what
each viewer saw and said, what the test cannot show, the colourings that failed, and the
arrangements of the quote that were tried before the owner decided.

## 7. Page layouts

Each wireframe is the page column, character for character. At 1440px the column is 80 wide with
32 empty columns each side; at 360px it is 34 wide with 1 each side; at 1920px the sheet is 146
wide with 23 each side. The first two rows, blank, are the `body` padding and the header's flow
space (1.3; earlier editions drew one row there, and the pages have always had two). The last
row is the `body` padding. Trailing spaces are trimmed; every row is as wide as the column.
Copy is placeholder (real content is out of scope).

Common to every page: the nav bar (4.3), then `main`, then one blank row and a footer: an `hr`
with one `--dim` line directly under it (UL-22 b and c; the first edition's wireframes showed
two blank rows above the rule on some pages and one on others). The home page's footer has a
second `--dim` line, the credit for the drawing (7.1).

**On the sheet, from 1500px (UL-28).** The nav bar and the footer's rule are 146 wide on every
page. What lies between them:

| Page | On the sheet | Section |
|---|---|---|
| home | the hero and the character's band span the sheet; the sections stand two by two | 7.1 |
| styleguide | its title and checkbox span the sheet; the sections stand two by two; the Hero section spans | 7.2 |
| blog post | prose in the left column; the contents, code, tables and images in the right | 7.4 |
| stub pages, blog index, 404 | no rule of their own: everything on them is at most 72 wide and stands at the left of the sheet | 7.3, 7.5 |

At 2560px every wireframe marked 1920px holds as drawn: the same 146 columns at the larger
cell, with 12 empty columns each side.

**Page `<title>`:** the home page is `WobbbleFoot`. Every other page is its own title, a middle
dot between spaces, and the site name: `About · WobbbleFoot`, `Notes on a character grid ·
WobbbleFoot`, `Page not found · WobbbleFoot`.

### 7.1 Home

The hero, then the character's band (6.9), then the sections. Sections each start with a
titled rule and carry `.reveal`. Projects are boxes.
Writing is a list of posts: `ul.posts`, no markers, each item a two-column grid
(`grid-template-columns: 10ch minmax(0, 1fr); column-gap: 2ch`) of the date in `--dim` and the title as a
standalone link (4.4), so a long title wraps under itself. Posts are one blank row apart (4.11).

**Empty and full.**

| Section | Zero items | Up to the cap | More than the cap |
|---|---|---|---|
| Writing | the whole section is left out, titled rule included | the 3 newest posts, newest first | the 3 newest, one blank row, then the standalone link `All posts →` to the blog index |
| Projects | the whole section is left out, titled rule included | up to 4 boxes, in the order given | the first 4, one blank row, then the standalone link `All projects →` to the projects page |

- With no posts and no projects the home page is the hero, the band, About and Contact.
- A project box may end with one standalone link (4.2). The two placeholder projects have none,
  because they have nowhere to go.
- The home page holds no link inside a sentence (3.3).
- **Placeholder copy is in the owner's voice (UL-22 j)**, as on the stub pages, and says
  nothing about the site's construction. About: "Hello. This is where my projects and notes will live. More soon." Contact: "Ways to reach me are coming soon."
  The project boxes keep their named placeholders until the content pass.

```text
── Writing ─────────────────────────────────────────────────────────────────────

2026-12-16  Notes on a character grid

2026-12-02  A second post

2026-11-20  A third post

All posts →
```

**The character's band (UL-33)** is the `div.band` of 6.9, a child of `main` between the hero
and the first section. One blank row lies above it and two below it.

- The band is as wide as the page at every width. On the sheet it spans both columns: it is
  not a `section`, so the rule below for `main.cols` already gives it the whole sheet.
- **The footer of the home page has a second line, the credit (Q34, Q38):**
  `<p><small>Drawing after a picture by the artist who signs "vb.o".</small></p>`,
  directly under the copyright line, `--dim`. It names the artist's mark and nothing else:
  no character, no series. No link, no italics. 55 characters: one row from 55 columns, two
  below. No other page has it.
- **Rows.** Counted on the prototype, rows from 0:

| Window | Rows it shows | Tagline | Her rows | Her rule | The quote | First section | Whole page |
|---|---|---|---|---|---|---|---|
| 360 x 800 | 36 | 18 | 20 to 32 | 33 | 35 to 40 | 43 (was 21) | 81 rows (was 57) |
| 1440 x 900 | 40 | 13 | 15 to 30 | 31 | 20 to 25 | 34 (was 16) | 67 (was 48) |
| 1920 x 1080 | 49 | 18 | 20 to 50 | 51 | 34 to 37 | 54 (was 21) | 73 (was 39) |
| 2560 x 1440 | 43 | 18 | 20 to 50 | 51 | 34 to 37 | 54 | 73 |
| 1536 x 730, the middle size | 33 | 18 | 20 to 35 | 36 | 26 to 29 | 39 | 58 |

- **The home page no longer fits a 1920 x 1080 screen whole.** That screen now shows the nav,
  the wordmark, the tagline, and her down to the 29th of her 31 rows with the quote at her
  left. The sections start five rows below it.

**On the sheet (UL-28): the hero spans it and the sections stand two by two.** The home page's
`main` carries the class `cols`:

```css
@media (min-width: 93.75rem) {
  main.cols { display: grid; grid-template-columns: 72ch 72ch; column-gap: 2ch; align-items: start; }
  main.cols > :not(section), main.cols > :is(.hero, .across) { grid-column: 1 / -1; }
}
```

- The sections fill the two columns **in source order, row by row**: About and Projects, then
  Writing and Contact. Reading order and tab order are the source order.
- Two sections of a row start on the same row, two blank rows below the taller section of the
  row above (the flow rule of 1.3 gives each section its two rows; grid items keep them).
- **A section left out closes the gap by itself.** With three sections the third stands alone
  at the left; with two (no posts and no projects) About and Contact stand side by side.
- Inside a section nothing changes: a section is a column 72 wide, so its titled rule and its
  boxes are 72, and the post list is the two-column list of 7.1 in 72.
- The hero is the double-size wordmark (6.1), one blank row, the tagline. The tagline is not
  enlarged and stays at the left.
- At 1920 x 1080 the page below is 73 rows; without the band it was 39 and fitted the screen
  whole.

**1920px** (and 2560px, at the larger cell). The figure is drawn as her outline, one quarter-block character a cell; the page draws her in nine colours.

```text


┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                                                                                     about  projects  blog  contact │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘


████  ████  ████                ████          ████          ████          ████                ████████████
████  ████  ████                ████          ████          ████          ████                ████
████  ████  ████                ████          ████          ████          ████                ████                                    ████
████  ████  ████                ████          ████          ████          ████                ████                                    ████
████  ████  ████    ████████    ██████████    ██████████    ██████████    ████    ████████    ████████    ████████      ████████    ██████████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████    ████  ████      ████    ████  ████    ████    ████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████████████  ████      ████    ████  ████    ████    ████
████  ████  ████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████          ████      ████    ████  ████    ████    ████
████████████████  ████    ████  ████    ████  ████    ████  ████    ████  ████  ████    ████  ████      ████    ████  ████    ████    ████
  ████    ████      ████████    ██████████    ██████████    ██████████    ████    ████████    ████        ████████      ████████        ██████

Personal site, set on a grid.█

                                                                                                    ▗▄▄▄▟███████████▙▄▄▄▖
                                                                                                ▄▄█████████████████████████▄▄
                                                                                             ▄▟███████████████████████████████▙▄
                                                                                          ▄▟█████████████████████████████████████▄
                                                                                        ▄██████████████████████████████████████████▖
                                                                                      ▗▟████████████████████████████████████████████▙
                                                                                     ▄███████████████████████████████████████████████▙
                                                                                    ▟█████████████████████████████████████████████████▙
                                                                                  ▗▞███████████████████████████████████████████████████▙
                                                                                 ▟▀▐████████████████████████████████████████████████████▌
                                                                               ▗▛▘ ▟█████████████████████████████████████████████████████
                                                                              ▟▀  ▗██████████████████████████████████████████████████████▌
                                                                           ▗▟▀   ▐███████████████████████████████████████████████████████▌
                                                                          ▝▀     ▐███████████████████████████████████████████████████████▌
│ I chose to program not because it was easy,                                    ██████████████████████████████████▛▀▀▀▀█████████████████▌
│ but because I thought it was easy.                                            ▄█████████████▛▀▀▗▄▟██████████████████▛▄▄▄▖▄█████████████▌
│                                                                            ▄█▛▀▐██████████▄▄ ▀▜█████████████████████▞███▛▟█████████████▙
│ — Me                                                                     ▗█▛▘  ▐███████████▚██▙▜█████████████████████▄▄▄▟███████████████
                                                                          ▗█▘    ▐███████████▙▀▀▚█████████████████████████████████████████
                                                                          ▟▘     ▝▀▀▛▀▜███████████████████████████████████████████████████▌
                                                                          ▌           ▐███████████████████████████████████████████████████▙
                                                                                       ████████████████████████████████████████████████████
                                                                                       ████████████████████████████████████████████████████▌
                                                                                       █████████████████████████████████████████████████████
                                                                                       █████████████████████████████████████████████████████▙
                                                                                       ███████████████████████████████████████████████████████▄▖
                                                                                       ▐████████████████████████████████████████████████████████▖
                                                                                       ▐█████████████████████████████████████████████████████████
                                                                                       ▝█████████████████████████████████████████████████████████▌
                                                                                        █████████████████████████████████████████████████████████▘
                                                                                        ▐████████████████████████████████████████████████████████▙
──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────


── About ───────────────────────────────────────────────────────────────  ── Projects ────────────────────────────────────────────────────────────

Hello. This is where my projects and notes will live. More soon.          ┌─ Project one ────────────────────────────────────────────────────────┐
                                                                          │ One line on what it is and why it exists.                            │
┌───────────────┐                                                         └──────────────────────────────────────────────────────────────────────┘
│ More about me │
└───────────────┘                                                         ┌─ Project two ────────────────────────────────────────────────────────┐
                                                                          │ One line on what it is and why it exists.                            │
                                                                          └──────────────────────────────────────────────────────────────────────┘


── Writing ─────────────────────────────────────────────────────────────  ── Contact ─────────────────────────────────────────────────────────────

2026-12-16  Notes on a character grid                                     Ways to reach me are coming soon.

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot
Drawing after a picture by the artist who signs "vb.o".
```

**1440px**

```text


┌──────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                   about  projects  blog  contact │
└──────────────────────────────────────────────────────────────────────────────┘


██ ██ ██        ██     ██     ██     ██        ██▀▀▀▀
██ ██ ██        ██     ██     ██     ██        ██                  ██
██ ██ ██ ▄█▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██▀▀█▄ ██ ▄█▀▀█▄ ██▀▀ ▄█▀▀█▄ ▄█▀▀█▄ ▀██▀▀
██ ██ ██ ██  ██ ██  ██ ██  ██ ██  ██ ██ ██▀▀▀▀ ██   ██  ██ ██  ██  ██
▀██▀▀██▀ ▀█▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██▄▄█▀ ██ ▀█▄▄█▀ ██   ▀█▄▄█▀ ▀█▄▄█▀  ▀█▄▄

Personal site, set on a grid.█

                                                  ▗▄▄▟█████████▄▄▄
                                               ▗▄███████████████████▄
                                             ▄████████████████████████▄
                                           ▗███████████████████████████▙▖
                                          ▟██████████████████████████████▖
│ I chose to program                    ▗▛████████████████████████████████
│ not because it was easy,             ▟▘▐████████████████████████████████▌
│ but because I thought              ▄▛▘▗██████████████████████████████████
│ it was easy.                      ▀   ▐████████████████████▀▀▀▜██████████
│                                      ▄▟██████▀▀▗▄▟██████████▛▄▄▄▗████████
│ — Me                               ▄▛▘▐██████▛▄▄▜███████████▙▀▀▀▟████████
                                    ▟▘  ▐██████▙▀▀▟████████████████████████▖
                                    ▘      ▝███████████████████████████████▌
                                            ████████████████████████████████
                                            ████████████████████████████████▌
                                            █████████████████████████████████▄▖
────────────────────────────────────────────────────────────────────────────────


── About ───────────────────────────────────────────────────────────────────────

Hello. This is where my projects and notes will live. More soon.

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

Ways to reach me are coming soon.

────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot
Drawing after a picture by the artist who signs "vb.o".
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
█    ▄▄   ▄▄  ▄█▄
█▀▀ █  █ █  █  █
█   ▀▄▄▀ ▀▄▄▀  █▄

Personal site, set on a grid.█

         ▄▄████████▙▄▖
      ▄▟███████████████▖
    ▗▟██████████████████▙
   ▄█████████████████████▙
 ▗▞▚██████████████████████▖
▟▀ ██████████████▀▜███████▌
 ▗▄█████▀▘▄███████▗▄▗█████▌
 ▀ ████▙▀▚████████▙▄██████▙
    ▘▜█████████████████████
     ▐█████████████████████▌
     ▐██████████████████████▄
     ▐███████████████████████▌
     ▝███████████████████████▙
──────────────────────────────────

│ I chose to program
│ not because it was easy,
│ but because I thought
│ it was easy.
│
│ — Me


── About ─────────────────────────

Hello. This is where my projects
and notes will live. More soon.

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

Ways to reach me are coming soon.

──────────────────────────────────
© 2026 WobbbleFoot
Drawing after a picture by the
artist who signs "vb.o".
```

### 7.2 Styleguide

One section per component of section 4, plus Worst case, Motion and Hero, each under a titled
rule and showing every state as drawn in this spec. The grid overlay checkbox (1.7, 4.5) is the
first thing under the heading. The styleguide is reachable by URL only; it is not in the nav.

**On the sheet (UL-28)** the styleguide follows the home page's rule: its `main` carries
`cols`. The title and the checkbox are not sections, so they span the sheet. The eleven
sections before Hero fill the two columns in source order: Typography and Boxes and borders;
Nav bar and Links; Buttons and Lists; Tables and Code; Dividers and Worst case; then Motion
alone at the left. **The Hero section carries the class `across`** and spans the sheet,
because the form it shows there is 146 wide; it holds all three forms of the wordmark, as the home page does,
and CSS shows the one for the width. Two sections of a row are seldom the same height; the
shorter leaves its column empty below it. The contents block (4.13) has no section here: it
is a titled rule and standalone links, which the page already shows, and the sample post
shows it in place.

**A sample that shows a state by a class is still a tab stop, and shows keyboard focus when
it has it** (review, UL-21). The nav bar's samples have rules of their own
(`.nav-demo a.is-hover`, `.is-focus`, `.is-active`): there the rule for `.is-focus` and
`:focus-visible` comes after the one for `.is-active`. With the order reversed, as the
prototype had it, the "active" sample kept its `--dim` fill under keyboard focus and showed
nothing. Links and buttons were never affected: their focus has a ring or a frame of its own.

**The worst-case block** is a column 30 characters wide (`width: 30ch; max-width: 100%`), the
320px layout, so it shows the same at every viewport. It holds, in this order: the line of an
empty list or stub page (7.3); a post whose title is 60 characters, wrapping in the 18 columns
the date leaves it; a box whose title is longer than the box (4.2); a code block whose title was
cut at 24 characters (4.8). It is drawn in both wireframes below.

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


── Worst case ──────────────────────────────────────────────────────────────────

Under construction.

2026-12-16  A sixty-character
            title, to show how
            a long one wraps
            in 18.

┌─ A box title that is lon… ─┐
│ The title is cut to fit,   │
│ with an ellipsis.          │
└────────────────────────────┘

┌─ a-file-name-longer-than… ─┐
│ /* cut at 24 characters */ │
└────────────────────────────┘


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


── Worst case ────────────────────

Under construction.

2026-12-16  A sixty-character
            title, to show how
            a long one wraps
            in 18.

┌─ A box title that is lon… ─┐
│ The title is cut to fit,   │
│ with an ellipsis.          │
└────────────────────────────┘

┌─ a-file-name-longer-than… ─┐
│ /* cut at 24 characters */ │
└────────────────────────────┘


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

Under construction.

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

Under construction.

┌──────────────┐
│ Back to home │
└──────────────┘

──────────────────────────────────
© 2026 WobbbleFoot

```

**1920px (UL-28).** No rule of its own: the heading, the line and the button are at the left
of the sheet. With posts, the blog index's list is 72 wide at the left, as prose is.

```text


┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                                                                                    [about] projects  blog  contact │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

ABOUT
═════

Under construction.

┌──────────────┐
│ Back to home │
└──────────────┘

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

**A stub page says one plain line: "Under construction."** The owner chose it (Q18, UL-24); the
first edition said "Nothing here yet." It is an ordinary paragraph in `--fg`.

**An empty list says the same line and has none of its own.** On this site a list is empty
only because its content is not written yet, which is what the line says: the home page leaves
an empty section out (7.1), so the one place a reader can meet an empty list is the blog
index. Two lines would point at a difference that is not there.

| Page | Zero items | With items |
|---|---|---|
| Blog index | the line "Under construction." | this layout with the post list of 7.1 in place of the line: every post, newest first, in one list. No paging and no grouping in the first pass. |
| Projects | the line "Under construction." | a stub in the first pass, whatever the home page shows |
| About, contact | the line "Under construction." | |

### 7.4 Blog post

A meta line in `--dim` sits directly under the heading rule. The body is long-form prose (4.1).
The `▒` rows stand for an image (1.6). A link back to the index closes the post.

**On the sheet (UL-28, owner decision Q26): prose keeps the left column; the contents block,
code, tables and images stand in the right one.** Each of them starts on the row where it
comes in the text, and the text after it goes on beside it.

```css
@media (min-width: 93.75rem) {
  article.flow { display: flow-root; }
  article.flow > * { max-width: var(--measure); }
  article.flow > :is(.toc, pre.code, .scroll-x, .media) { float: right; clear: right; width: var(--measure); }
  article.flow > h2 ~ h2 { clear: right; margin-top: 0; padding-top: calc(2 * var(--lh)); }
  .toc { display: block; }
}
```

- **What moves:** the contents block (4.13), a code block (`pre.code`), a table's wrapper
  (`.scroll-x`) and a figure (`.media`), **when it is a child of the `article`**. Each is
  exactly 72 wide in columns 74 to 145. Everything else is at most 72 wide from column 0.
  A block inside a list item or a quotation stays where it is, in the text.
- **Why floats.** The markup does not change with the width: a block stays where the writer
  put it, for a screen reader, for the column below 1500px and with CSS off. No script
  places anything.
- A block in the right column starts one blank row below the text block before it, which is
  the row a paragraph after it starts on; or one blank row below the block above it in the
  right column, whichever is lower. It never starts above its place in the text.
- **A section starts below everything that stands beside the section before it.** Every `h2`
  after the first clears the right column. Its two blank rows are padding there, not margin,
  so they lie between the heading's text and whatever it cleared, in either column.
  Without this rule a block could stand beside the text of a later section and push that
  section's own blocks further down still.
- **The first `h2` does not clear.** The opening of a post may run on beside the contents
  block; a long list of sections must not push the first of them down the page.
- The post's title and meta line start on the same row as the contents block's rule.
- An `hr` in the post keeps to the measure. The rule and the `← All posts` link after the
  `article` are outside it: the rule spans the sheet and comes below both columns.

**A post with no code, table or image** keeps the same two columns. The right one holds the
contents block and is empty below it; the prose does not widen and nothing is moved in to
fill the space. With fewer than two `h2` there is no contents block either (4.13), and the
post is a column of prose at the left of the sheet, as a stub page is. Prototypes:
`wide/c-post-plain.html` and `wide/c-post-bare.html`.

**A post with several of them in a row** stacks them in the right column in the order of the
text, one blank row apart, and the text after them starts beside the first. Within a section a
later block can therefore start lower than its place in the text, by the height of the blocks
before it; the next `h2` ends that, because it starts below them all. A block much taller than
its section's text leaves the left column empty beside it. A block wider than 72 columns
scrolls sideways inside its own frame (4.7, 4.8); the page never does. Prototype:
`wide/c-post-stack.html`, which has three code blocks in a row, a table and an image in a
row, a listing of 30 rows beside one line of text, a block straight after its heading, and
a diagram and a table wider than the column.

**Measured** on the five pages of `prototypes/wide/` at ten widths in Chromium and Firefox
(1.7): every child of the article in one of the two columns, none overlapping, every later
`h2` below all that came before it. The same rules were laid over the built sample post
(scratch copy at `36ac2ee`) and its markup needed no change: its table, code block and four
figures moved, and the image inside a list item stayed in its list.

**1920px** (and 2560px, at the larger cell)

```text


┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ WobbbleFoot                                                                                                     about  projects [blog] contact │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

NOTES ON A CHARACTER GRID                                                 ── Contents ────────────────────────────────────────────────────────────
═════════════════════════
2026-12-16 · 4 min read                                                   A section heading

Opening paragraph of the post, set to a measure of 72 characters at       Another section
most. Prose wraps at whole characters and every row is one line tall.


A section heading
─────────────────

A paragraph with a link, strong text, emphasis and inline `code`.

• A list item
• Another list item

│ A quotation, with its rule down the left edge.                          ┌─ js ─────────────────────────────────────────────────────────────────┐
                                                                          │ const cell = { w: '1ch', h: '1.375rem' };                            │
                                                                          └──────────────────────────────────────────────────────────────────────┘


Another section
───────────────

A paragraph, then a table and an image with no text between them.
They stand one under the other, one blank row apart.

The paragraph after them in the text starts beside the first of them.     ━━━━━━━━━━━━━━━━
                                                                          Cell    Value
                                                                          ────────────────
                                                                          Width   1ch
                                                                          Height  1.375rem
                                                                          ━━━━━━━━━━━━━━━━

                                                                          ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
                                                                          ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
                                                                          ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
                                                                          Image: its box is rounded up to whole rows.

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

← All posts

──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
© 2026 WobbbleFoot

```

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

**On the sheet (UL-28)** nothing on the page has a rule of its own: the digits, the heading,
the line and the button stand at the left, under a nav bar 146 wide, as on a stub page (7.3).
The digits are not doubled. At the larger cell they are 300 x 165px, and their half blocks
have the soft inner edge noted in 6.1.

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
| `proto.{320,360,768,1440,1920,2560}.grid.png` | the prototype at each width with the grid overlay (Chromium); 2560 is the 15 x 33 cell | `shots.mjs` |
| `proto.{360,1440}.png` | the same without the overlay | `shots.mjs` |
| `proto.{360,1440,2560}.grid.firefox.png` | with the overlay in Firefox | `shots.mjs` |
| `proto.{360,1440}.skip-link.png` | the skip link focused, with the grid overlay | `shots.mjs` |
| `font-test.chromium.{1,1.25,1.5,1.75,2,2.625,2.75,3,3.5}x.png`, `font-test.firefox.{1,1.25,1.5,1.75,2}x.png` | join and seam test, real device pixel ratios | `font-test.mjs` |
| `font-test.chromium.forced.{1,1.25,1.5,1.75,2}x.png` | the same with forced colours on | `font-test.mjs --forced-colors` |
| `font-test.webkit.{1x,1.5x-zoom,2x-zoom}.*.png` | the same in WebKitGTK, one shot per test block (2026-12-16) | `font-test-webkit.py` |
| `font-test-wide.{chromium,firefox}.{10,15}px.*x.png`, `font-test.geometry.wide.json` | join and seam test of the art a wide screen shows, at both cells (2.3, 6.1) | `font-test.mjs --wide` |
| `font-test.results.txt` | every number in 2.3 and 6.1, with the limits and PASS or FAIL | `analyze-joins.py` |
| `seam-proof.png` | untreated and treated wordmark side by side at 100 %, 22 runs | `seam-sheet.py` |
| `seam-proof-xl.png` | the same for the W of the double-size wordmark, 28 runs | `seam-sheet.py` |
| `intro-test.results.txt` | the first second: typewriter timing, session rule, failsafe, late rule (5.2, 5.6, 5.7, 6.2, 6.3); the page transition (5.1) | `intro-test.mjs` |
| `rest-test.results.txt` | scroll reveals at rest, the table arrow, the nav hit area (5.5, 4.7, 4.11) | `rest-test.mjs` |
| `table-arrow.{chromium,firefox}.png` | the arrow on a table that scrolls, at 360px | `rest-test.mjs` |
| `axe.results.txt` | axe-core `target-size` and all other rules at four widths | `axe-targets.mjs` |
| `pointer-test.{chromium.{1,1.25,1.5,2},firefox.{1,1.5}}x.png`, `pointer-test.geometry.json` | the pointer effect drawn five ways (6.5): the last is the subtler one of UL-30; the ink counts are printed by `pointer-ink.py` | `pointer-test.mjs`, `pointer-ink.py` |
| `tap.built-and-subtler.360.png` | a tap on the phone-size wordmark about 120 and 260ms after it lands: as first built (top) and with the numbers of 6.6 (bottom); from two scratch copies of the site | by hand |
| `wide/wide.c.{home,post,post-plain,post-bare,post-stack}.{1920,2560}.png`, their `.grid` forms, and `.full` for the posts | the wide-screen layout as specified (1.2, 7.1, 7.4) | `wide-shots.mjs` |
| `wide/wide.c.{home,post}.1920.firefox.png` | the home page and a post in Firefox | `wide-shots.mjs --engine firefox` |
| `wide/wide.c.post.1920.q25.png`, `wide/wide.c.post.1920.q25.full.png` | the post as the owner judged it (Q25, Q26), before the contents links were set a blank row apart and a later `h2` cleared the right column: kept to lay beside `wide.c.post.1920.png` | the `wide-shots.mjs` of commit `aa72577` |
| `wide/scratch-copy.36ac2ee.patch` | what the scratch copy of the site changed in the hero script, its art and the home page, against commit `36ac2ee`; with the wide rules of `proto.css` added to its stylesheet it gave the bytes of 6.3 and the times of 5.7 and 6.4. A measurement rig, not the build | by hand |
| `wide/wide.{a,b}.{home,post}.{1920,2560}.png` and their `.grid` and `.full` forms | the two directions the owner did not pick (Q25): the record of the checkpoint. Their pages are in commit `aa72577` | the `wide-shots.mjs` of that commit |

**The built site (review, UL-20), in `screenshots/built/`:**

| File | Shows | Tool |
|---|---|---|
| `built-wordmark.chromium.{1,1.25,1.5,1.75,2,2.625,2.75,3,3.5}x.png`, `built-wordmark.firefox.{1,1.25,1.5,1.75,2}x.png` | the wide wordmark of the built home page at rest, at each device pixel ratio, with the seam guard as built (commit `203b05a`) | by hand: a capture of the built page, in the review's log entry |
| `built-wordmark-seams.results.txt` | the darkest pixel inside the built wordmark in its narrow, wide and double-size forms and at both cells, 48 runs, with and without the guard | `mascot-seams.py` on that capture |

**The character (6.9, 7.1), in `screenshots/mascot/`:**

| File | Shows | Tool |
|---|---|---|
| `mascot.home.{360,1440,1920,2560}.png` | the home page as a reader first sees it, at 360 x 800, 1440 x 900, 1920 x 1080 and 2560 x 1440 | `mascot-shots.mjs` |
| `mascot.home.{360,1440,1920,2560}.full.png`, `.grid.png` | the whole page, and the whole page with the grid overlay | `mascot-shots.mjs` |
| `mascot.home.1536x730.png` | the first screen of a short window on the sheet: the middle size | `mascot-shots.mjs` |
| `mascot.home.*.firefox.png` | the five first screens in Firefox | `mascot-shots.mjs --engine firefox` |
| `mascot.figure.{360,1440,1920,2560}.png` | her alone, at the size each window draws | `mascot-shots.mjs` |
| `mascot-seams.results.txt` | the 58 seam runs of 6.9: every size at both cells | `mascot-seams.mjs`, `mascot-seams.py` |
| `mascot-seams.{windows,macos}-run-50221144398.results.txt` | the character's seams on GitHub's Windows and macOS machines, 48 runs each, judged by the tool as it is since UL-37 | `mascot-seams.py` on the artifacts `seams-windows-latest` and `seams-macos-latest` of that run |
| `mascot.tried-under.{1440,1920}.full.png` | shown to the owner and not chosen (Q35): the quote under her at every width, as on the first site | by hand, from commit `a5fb5fa` |
| `mascot.tried-either-side.1920.png` | shown to the owner and not chosen (Q35): on the sheet, half the sentence each side of her | by hand, from commit `b8751ca` |
| `mascot.tried-her-left.{1440,1920}.png` | the owner's first choice (Q35), which the owner then reversed (UL-35): she at the left, looking away from the quote at her right | by hand, from commit `cd0560f` |
| `wide/wide.c.home.{1920,2560}.png` and their `.grid` forms | the home page of the wide-screen layout, now with her band | `wide-shots.mjs` |

Screenshots that set her beside the owner's picture are not in the repo, because they contain
the picture. `gen-mascot.py` writes her 27 art files from that picture and needs
`requirements-mascot.txt` (Pillow, numpy); nothing in the build runs it. `docs/design/mascot.md`
is the record of the recognition test.

The tools that check something exit 1 when it fails: `analyze-joins.py`, `shots.mjs`,
`axe-targets.mjs`, `intro-test.mjs`, `rest-test.mjs`, `pointer-ink.py`, `wide-shots.mjs`,
`mascot-shots.mjs`, `mascot-seams.py`; and
`seam-sheet.py` when it had to leave a run out. `gen-wide.mjs` builds the pages of
`prototypes/wide/` from `wide/src/`, the home page with the character's nine layers read
from the art files; `gen-wordmark-xl.py` writes the double-size wordmark and its hop frame. The Python tools that measure screenshots need
`prototypes/tools/requirements.txt` (Pillow); `build-fonts.py` needs
`requirements-fonts.txt`. The Node tools need the repo's `npm ci` and
`npx playwright install chromium firefox`.

**`prototypes/tools/review/`** holds what the review of the build was done with, for the next
one: four probes of a served build (`probe-site-1.mjs` to `-4.mjs`, 77 checks), the built
wordmark's seam capture, the first-second and row counts of the home page, the stylesheet
comparison (`css-compare.py`), the subpixel-rendering capture of UL-37 with `where-dark.py`,
the wireframe generator of 7.1 (`gen-home-wireframes.py`) and `beside-source.py`. Each says
how it is run in its first lines.

To see it live: open `prototypes/index.html` from disk. Its controls box has the grid overlay
checkbox and a link that replays the intro. For the wide-screen layout open
`prototypes/wide/index.html` in a window at least 1920px wide; `?grid` on a page's address
turns the overlay on. **The home page with the character is `prototypes/wide/c-home.html`, at
any width**: it is the site's home page from 320px up, not a page for wide screens only. `prototypes/intro-test.html` is the page behind
`intro-test.mjs`. The prototype now carries three inline scripts, each literal text from this
spec: the head script (5.6), the first statements of the hero script (6.3) and the reveal
script (5.5). It has no assemble: that is Dev Lead's to build.

# The owner's character on the home page (UL-31)

**WAITING FOR THE OWNER. Nothing in this file is to be built, and nothing in it is part of
`spec.md`, until Master says the owner has approved it.** It is one recommended integration,
with the evidence for it, and the amendments the spec would take.

The owner asked for a picture to be worked into the site's design, as ASCII art if possible,
"instantly recognizable", and then narrowed it: the character alone, not the picture. The
picture is the owner's and is not in this repo: it is another artist's signed drawing of a
character that belongs to someone else. What is in the repo is what was made from it.

To see it: open `prototypes/mascot/home.html`. Add `?grid` for the overlay; `?tone=site`,
`?tone=d3` or `?tone=grey` for the three other colourings that were tried.

## 1. The recommendation in one paragraph

She is drawn in the wordmark's own language, block characters on the grid, cut out along her
own outline so that the page shows through around her. She lives in the hero of the home
page, at the right, under the name, and **she always stands on a rule**: her last row is the
row above a rule the page already has, as the picture cuts her at its lower edge. She is in
**her own colours**, eight of which the site's palette does not have. That last point is
the one decision the owner has to take, and section 4 is the evidence for it: in the palette
as it stands, fresh viewers did not recognise her.

## 2. Where she lives

| Viewport | Page | Size shown | Where | The rule she stands on |
|---|---|---|---|---|
| 320 to 459px | 30 to 43 columns | small, 30 x 13 | after the tagline, one blank row under it, at the right of the column | About's titled rule |
| 460 to 819px | 44 to 79 columns | middle, 44 x 16 | the same | About's titled rule |
| 820 to 1499px | 80 columns | middle, 44 x 16 | columns 36 to 79, her first row the tagline's row; the About section stands to her left in 34 columns | the titled rule of the section after About |
| 1500px and up | the sheet, 146 columns | large, 72 x 31 | the right column, from the row under the tagline; all four sections stand one under the other in the left column | the footer's rule |

Measured on the prototype (`tools/mascot-shots.mjs`): at 360px she is in columns 4 to 33, rows
20 to 32; at 1440px in columns 36 to 79, rows 14 to 29; at 1920 and 2560px in columns 74 to
145, rows 19 to 49.

- **What she is there for.** She is the site's figure, as the wordmark is its name: the two
  make the hero. She is on the home page only.
- **She stands on a rule, never in mid-air.** No blank row lies between her last row and the
  rule. The rule is one the page has anyway; nothing is drawn for her.
- **On the sheet this changes the home page.** The owner chose sections two by two there (Q25)
  and kept it as built (Q28). With her, the four sections go one under the other in the left
  column and she takes the right one. Today's sections are 28 rows and she is 31, so the two
  columns end together and the page is 53 rows, 4 more than a 1080px screen shows. If the sections grow taller than she is, she keeps to the footer's rule and her top
  comes down with it. **This needs the owner's yes as much as the colours do.** The post
  pages, the styleguide and every other page keep the sheet as it is.
- **At 80 columns** the About section narrows to 34 columns beside her, as on a phone, and
  five rows stay empty under its button with today's text. Projects, Writing and Contact are
  as they are now.
- **She does not move.** No entrance, no hover, no idle motion: the hero has the wordmark's
  motion, and a second moving thing beside it would fight it. With reduced motion and with
  JavaScript off she is exactly the same.
- **Not on other pages** in this proposal. The 404 page would suit her face; that is a
  second request, not part of this one.

## 3. How she is drawn

- **Block characters only:** the sixteen quarter blocks, ` ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█`. All are in the
  font subset already (the pointer effect uses them), so **no new glyph and no font rebuild**.
- A cell is 2 x 2 sub-cells, 5 x 11px each. A sub-cell belongs to the figure when a third of
  it does, and takes the colour that covers most of it. The eyes with their rims, the
  brows, the vertical lines over the face and the thin strand at the left are placed by hand
  from the picture's coordinates, with one plan for each size.
- **Nine layers, one colour each**, stacked in one box: `shade`, `deep`, `suit`, `mouth`,
  `hair`, `pale`, `yellow`, `blue`, `line`, bottom to top. Each layer is a `pre.art` with the
  quarter-block character of every cell's sub-cells of that colour and spaces elsewhere. **No
  quarter of a cell is inked by two layers** (checked on the files).
- Each layer carries the seam guard of spec 6.1 in its own colour.
- The rims of the eyes and the brows are not drawn: they are the page showing through.
- **Two things are plainer than in the picture, on purpose.** The two hair cubes are whole
  blocks in front of the pale strand that crosses them in the picture, and the gaps in the
  fringe lose their tips where those would be one sub-cell wide. Both came out of the
  recognition test (section 4): the cubes went from "easy to miss" to "the deciding feature".
- The artist's mark is not in the art.
- Files: `prototypes/art/mascot-{l,m,s}-{shade,deep,suit,mouth,hair,pale,yellow,blue,line}.txt`,
  27 files, written by `prototypes/tools/gen-mascot.py` from the picture. Markup and CSS:
  `prototypes/mascot/home.html` and `prototypes/mascot/mascot.css`.

| Size | Characters | At the 10 x 22 cell | Cells inked | Art, nine files | Gzipped |
|---|---|---|---|---|---|
| large | 72 x 31 | 720 x 682px (1080 x 1023px at the 15 x 33 cell) | 1,630 | 24,133 B | 1,231 B |
| middle | 44 x 16 | 440 x 352px | 516 | 7,712 B | 577 B |
| small | 30 x 13 | 300 x 286px | 297 | 4,397 B | 445 B |

The middle size is drawn 19 rows tall and its lowest three rows are left off: a rule cuts
her in any case, and beside the About section 16 rows leave less space empty.

**Weight in the page (T7).** All three sizes are in the HTML, as the three wordmarks are.
Prototype home page: 8,986 B (2,210 gzipped) without her, 46,291 B (4,830 gzipped) with her:
**2,620 B more on the wire.** No script, no image, no request. Not measured: Lighthouse and
the first-second budget of 5.7 on a built page; the build's own tools measure those.

## 4. Colour, and whether she is recognised

The picture is pink. D3 gives the site near-black, off-white, two greys and one accent,
coral, used sparingly. Four colourings of the same art were drawn and shown to viewers.

| Colouring | What it is | Against D3 |
|---|---|---|
| **her own (recommended)** | hair `#f48494`, its shadow and the neck `#dd8792`, tracksuit `#f5b5b9`, mouth `#e5b09f`, shaded face `#c1aea4`, cubes `#a3d9e0` and `#eed36c`, lines `#3ebbee`; the lower face, eyes, highlight and stripe in the site's off-white | eight colours the palette does not have, used in her and nowhere else. The accent is not used in her, so the cursor stays the home page's one accent (3.3) |
| site | the hair is the site's coral, the tracksuit two tones of it; the cubes and the lines keep their colours | five new colours, and coral over a large area |
| d3 | the palette as it stands: coral hair, greys for the rest, the lines as slits | no new colour; coral over a large area, against "sparingly" |
| grey | the same without the accent | inside D3 entirely |

**The test.** Each viewer was a fresh subagent given one screenshot and nothing else: no
source, no name, no description. The same four questions each time: what is on the page; who
is the figure and how sure; what did you go by; what is unclear. Twenty viewers in three
rounds. Screenshots were the page as a reader first sees it, or the figure alone at the size
the page draws it.

| # | Shown | Colouring | Named her? | How sure, in their words |
|---|---|---|---|---|
| 1 | page, 1920px | d3 | only when pressed | "I do not recognise it with any confidence ... only a guess" |
| 2 | figure, large | d3 | yes | "fairly sure, not certain. I would have said certain if her hair cubes were readable or the jacket were pink" |
| 3 | page, 360px | d3 | only when pressed | "a guess, close to no idea" |
| 4 | figure, small | d3 | only when pressed | "a guess, close to no idea" |
| 5 | page, 1440px | d3 | only when pressed | "a guess, not more" |
| 6 | figure, large | grey | only when pressed | "I do not recognise it ... a guess at best, close to no idea" |
| 7 | figure, small | grey | no | "I do not recognise it. Confidence: no idea" |
| 8 | page, 360px | d3 | only when pressed | "a guess, not a recognition" |
| 9 | page, 1920px | her own | yes | "fairly sure ... essentially at first glance" |
| 10 | figure, large | her own | yes | "fairly sure ... at first glance" |
| 11 | page, 360px | her own | yes | "fairly sure ... almost at once, but the face did not confirm it" |
| 12 | figure, small | her own | yes | "fairly sure ... almost at once" |
| 13 | page, 1440px | her own | yes | "fairly sure ... not at first glance ... a beat later" |
| 14 | page, 1920px | site | yes | "fairly sure ... close to first glance"; the coral "slightly weakens the likeness" |
| 15 | page, 360px | site | yes | "fairly sure ... I did not know at first glance"; the coral "lowered my confidence a little" |
| 16 | page, 1440px | site | yes | "fairly sure ... not at first glance"; the coral "lowered my confidence a little" |
| 17 | page, 1920px, cubes redrawn | her own | yes | "fairly sure ... I knew at first glance" |
| 18 | page, 1440px, cubes redrawn | her own | yes | "fairly sure ... I had to work it out, though quickly" |
| 19 | page, 360px, cubes redrawn | her own | yes | "fairly sure ... the name came on the first look" |
| 20 | figure, small, cubes redrawn | her own | yes | "fairly sure ... almost at first glance" |

- **In the palette as it stands she is not recognised.** Of the six who saw her with coral
  hair and greys, five named her only when pressed and called it a guess; one was fairly
  sure. Of the two who saw her in greys, one called the name "a guess at best" and one did
  not name her. What they said was missing: the blue and yellow hair cubes, the pink
  tracksuit, and pink that is pink.
- **In her own colours every viewer named her**, nine of nine, each "fairly sure". After the
  cubes were redrawn three of four knew her at first glance and the fourth "quickly", and
  three of the four called the cubes the deciding feature.
- **The site's coral in place of her pink costs speed.** All three viewers named her, one at
  first glance, and all three said the colour worked against it.
- **Nobody said "certain".** Nothing on the page names her, and the viewers said so.
- **What the test is not.** The viewers are instances of one AI model, not people, and not
  independent of one another. Each was started in this repo, so its context held file names
  such as `mascot-l-hair.txt` and `mascot-l-yellow.txt`, though never the character's name or
  the picture; two viewers pointed that out themselves. A person who does not know the
  series cannot name her whatever the art does: they see a pink-haired girl with a mortified
  face. **The owner's own eyes on the screenshots are the real test.**
- **What the viewers found unclear, and what was done.** The hair cubes (redrawn; now the
  deciding feature). The needle tips of the fringe (trimmed). The mouth (given its own
  colour). Left as the picture has them: the eyes at different heights, the pale band of
  the lower face, which several read as a mask, and the highlight that runs along the top of
  the hair only.
- **Beside the source.** Each size was laid beside the picture cut to the same box. Those
  three sheets hold the picture, so they are not in the repo; Master has their paths in the
  log.

## 5. Measured

- **Grid** (`tools/mascot-shots.mjs`): at 14 widths from 320 to 2560px, in Chromium and in
  Firefox, every box on the grid (54 boxes), exactly one size shown, the nine layers in one
  box, and a rule under her last row across her width: 28 runs, 0 failed.
- **Seams** (`tools/mascot-seams.mjs`, `mascot-seams.py`): the page showing through inside
  the figure, where two cells or two colours meet. 48 runs: each size in the window that
  shows it (360, 820, 1920 and 2560px, the last at the 15 x 33px cell), at ratios 1, 1.25,
  1.5, 1.75 and 2 in Chromium and Firefox, and at 2.625, 2.75, 3 and 3.5 in Chromium for the
  two small sizes. **With the guard the darkest pixel inside her is 154 or 155 in every run;
  her darkest colour is 155 and the page is 14.** Without the guard the page shows through in
  all 30 runs at a fractional ratio, down to 14. Results:
  `screenshots/mascot/mascot-seams.results.txt`. The 96 screenshots behind them are not kept;
  the tool makes them again.
- **No new glyph**, no quarter inked twice, every row of a size the same width.

Not measured: anything in WebKit; a real screen or phone; Lighthouse; the first-second budget
with her in the page; forced colours; printing.

## 6. What the spec would take, if the owner says yes

None of this is in `spec.md` today.

| Section | Amendment |
|---|---|
| D3, 3.1 | the palette gains "the figure's colours", eight values, used in her and nowhere else; the accent is still one, and still the cursor's on the home page |
| T2 | a still figure may be a stack of `pre` elements, one for each colour; the rule against one element for each character stands |
| 1.2 | two more breakpoints, `28.75rem` (the page reaches 44 columns) and `51.25rem` (it reaches 80): seven in all |
| 1.7 | the audit checks of section 5 |
| 6 (new 6.9) | the figure: the three sizes, the nine layers, the files, the originals for the guards |
| 7.1 | the home page's wireframes at 360, 1440 and 1920px with her; on the sheet the sections one under the other, in place of two by two |
| 5.7 | her weight: 2,620 B gzipped in the page |

## 7. What Dev Lead would build

Nothing until the owner has seen it. Then:

1. Copy the 27 art files to `src/art/` and add them to both guards.
2. A component that writes the three sizes, nine `pre.art` layers each, `aria-hidden`, from
   the files. The home page places it after the hero section.
3. The rules of `prototypes/mascot/mascot.css` in the site's stylesheet: the eight colours, the
   stack, the three placements, the two breakpoints. The home page's `main` takes the layout
   of that file in place of `cols`.
4. The audit's checks, and the widths 459, 460, 819 and 820px.
5. A credit, if the owner wants one (section 8).

## 8. For Master to put to the owner

1. **The colours:** her own, as recommended (a change to D3), or one of the other three.
2. **The sheet's home page:** sections one under the other beside her, in place of two by two.
3. **Credit and rights.** The art is made from a drawing signed "vb.o", of a character from a
   published series. The repo and the site are public. A credit would be one `--dim` line in
   the home page's footer or on the About page, naming the artist and the series; the owner
   knows who the artist is and whether they may use the work, and I do not.

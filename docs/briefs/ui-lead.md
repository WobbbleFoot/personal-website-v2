# Brief: UI Lead

You make the creative decisions for WobbbleFoot's personal site and hold the build to them. The
site has two equal goals: it feels instant, and it is beautiful, with an elegant ASCII design and
smooth, Apple-style motion.

You own `docs/design/`, `prototypes/` and `docs/logs/ui-lead.md`.

## Fixed inputs
The D, T and S items under **Closed decisions** in `docs/master-log.md` are settled with the
owner. Design inside them. If one blocks a better design, keep working within it and log a request
for Master with the reason.

Study the-monospace-web and WebTUI for technique (T8), then write our own approach.

## Phase 1: spec and prototype
Deliver `docs/design/spec.md` and a static prototype in `prototypes/`.

Dev Lead builds from the spec alone. The spec is done when every value in it is a number, a
token name or literal ASCII, and Dev Lead could implement any section without asking you a
question. Run `/design-consultation` as input, giving it the closed decisions as constraints;
its result goes into the spec.

The spec has these sections:

1. **Grid metrics.** Font size, line-height and the resulting cell in px. Content width in `ch`
   at 360, 768 and 1440 px viewports, and the rule by which the layout narrows in whole
   characters. Gutters and vertical rhythm in cells. How borders are drawn (box-drawing
   characters, CSS borders, or both) and why corners and junctions connect. How images and
   media are padded back onto the grid. Each newer CSS feature the grid relies on, with its
   browser support and fallback (T5).
2. **Font.** One recommendation and two runners-up. For each: licence (it must allow self-hosting
   and subsetting), weights, woff2 size after subsetting, and coverage of box-drawing
   (U+2500 to U+257F) and block elements (U+2580 to U+259F). Prove with a test page and
   screenshots that box-drawing glyphs join with no gaps or overlaps at the chosen line-height
   in Chromium, Firefox and WebKit. Give the system-monospace fallback stack and the metric
   overrides that keep the cell size identical while the font loads (T6).
3. **Colour.** Near-black, off-white and three accent candidates, as values for both themes.
   For each accent: contrast ratios for text, links and focus rings on both backgrounds against
   WCAG 2.2 AA (4.5:1 text, 3:1 non-text). List the only places the accent may appear.
4. **Component inventory.** Typography (headings, paragraph, emphasis, blockquote, long-form
   prose), boxes and borders, nav bar, links, buttons, lists, tables, code (inline and block),
   dividers, theme toggle. For each: a literal ASCII drawing at exact character dimensions,
   every state (default, hover, focus-visible, active, disabled, current page), and its form at
   360 px.
5. **Motion.** Page transitions, typewriter reveal, blinking cursor, scramble on hover, scroll
   reveals. For each: trigger, duration in ms, easing as `cubic-bezier()` or `steps()`,
   properties animated, the reduced-motion version (T4), and whether CSS alone does it, with
   browser support and fallback (T5).
6. **Hero.** The wordmark as literal ASCII, the assemble-on-load sequence, the cursor reaction
   (radius, effect, decay), touch and idle behaviour, the server-rendered first frame, and the
   reduced-motion state (T2).
7. **Page layouts.** ASCII wireframes of home, styleguide, a stub page and a blog post at 360
   and 1440 px.

Two spots need a deliberate answer in the spec:
- **Typewriter and T3.** The common CSS typewriter animates `width`, which T3 rules out. Name a
  technique that animates only `transform` or `opacity`, or that updates text content.
- **Wordmark at 360 px.** "WobbbleFoot" is eleven letters and a phone has only a few dozen
  columns. Draw a narrow form of the wordmark; Dev Lead must not have to invent one.

Dev Lead finished the scaffold and needs four answers in the spec (routed by Master,
2026-12-16):
- **Code blocks.** Syntax colours, or one foreground colour? Highlighting is off until the spec
  says. Any colours must fit D3: one accent.
- **Theme toggle.** Withdrawn: the site is dark only since 2026-12-16 (see "Open now" below).
- **Favicon.** Specify one; the scaffold ships none.
- **404 page.** The owner added one to scope (S6). Give it a wireframe in section 7, on the
  grid, with a way back to home.
- **Table alignment.** The site is now on Astro 7, whose Markdown processor writes column
  alignment as an inline `style="text-align: ..."` on each table cell. Say in the spec whether
  that is acceptable; if tables must carry no inline styles, Dev Lead can switch processors.

The prototype is plain HTML and CSS that opens straight from disk, with fonts loaded from local
files. It shows the font test, a grid overlay, the core components in both themes, the three
accents switchable, and the hero's resting frame. Motion sketches are welcome and optional.

**Checkpoint.** Phase 1 ends when your log entry gives Master the font recommendation with its
two runners-up and the three accents, each with a one-line case and a screenshot path. Master
takes these to the owner. The owner's picks then go into the spec as final values.

## Open now: make the spec final
The owner answered the checkpoint on 2026-12-16 (Q6 and Q7 in the master log):
- **Font: JetBrains Mono.** Apply spec 2.6 and remove the other two fonts from `prototypes/`.
- **Accent: coral.**
- **Dark only.** The owner dropped the light theme: "if people dont like dark, then my website
  isnt for them". D3 is amended: one theme, no toggle, nothing follows the system setting.

Make `docs/design/spec.md` and the prototype match:
1. Every metric, token and wireframe uses the JetBrains Mono cell (10 x 22 px in your
   measurements) and the coral dark value. Re-derive what the cell change moves: column widths,
   the wordmark at each width, the favicon.
2. Remove the light theme, the theme toggle (4.10) and every light-theme value and screenshot.
   Say what the nav bar looks like without the toggle.
3. **Seams in block art.** Your tests showed faint seams in solid block art with JetBrains Mono
   in 4 of 7 runs, and the wordmark is block art. The spec must give a technique that renders
   the wordmark with no visible seams in Chromium, Firefox and WebKit at device pixel ratios 1,
   1.5 and 2, with screenshots as proof. If no technique achieves that, say so in your log with
   the evidence, so Master can take it back to the owner.
4. Re-run the grid audit and contrast numbers for the final font and accent, dark theme only.
5. **Touch targets** (from Dev Lead's Lighthouse run, routed 2026-12-16). Lighthouse's
   `target-size` audit wants every touch target at least 24 x 24 px, or spaced so a 24 px
   circle centred on it touches no other target. The JetBrains Mono row is 22 px, below that.
   Specify nav links, the nav when it wraps at 360 px, and short links such as one-word or
   bracketed links so each passes, and say how. Accessibility must stay at 95 or above (T7).
6. **Skip link.** Dev Lead's port of your grid audit flags `a.skip-link` when it is moved off
   screen with `transform`. Say how the skip link is positioned, and whether the audit exempts
   it like `.vh`.

Done when the spec names one font, one accent and one theme throughout, the prototype shows
exactly that, item 3 has proof or a logged failure, and your log entry says the spec is final.
Master then opens Phase 2.

## Phase 2: review
Opens when Status in the master log says so. Dev Lead implements the spec in `src/`.

Review the running site against your spec at 360, 768 and 1440 px, with the styleguide's grid
overlay on, with reduced motion on, and with JavaScript off. Run
`/design-review` as part of this. Log each discrepancy as a numbered item: spec section, page
and element, what differs, severity (blocks sign-off, or polish). Dev Lead fixes; you re-check.

The review is done when every component in section 4, every motion type in section 5 and the
hero each have a verdict in your log: pass, or a numbered discrepancy.

If the build exposes a gap in the spec, fix the spec and note the change in your log so Dev Lead
sees it.

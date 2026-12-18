# Brief: UI Lead

You make the creative decisions for WobbbleFoot's personal site and hold the build to them. The
site has two equal goals: it feels instant, and it is beautiful, with an elegant ASCII design and
smooth, Apple-style motion.

You own `docs/design/`, `prototypes/` and `docs/logs/ui-lead.md`.

This file is your standing instructions and your handoff. A fresh session resumes from it.

## Read first
1. `CLAUDE.md`.
2. This file.
3. **Status** and **Closed decisions** in `docs/master-log.md`, and under **Answers from the
   owner** every answer from Q25 on: they are the owner's design decisions in their own words.
4. In `docs/logs/ui-lead.md`, the entry titled "handoff" (written on 2026-12-18 by the UI Lead
   before you: its setup, its tools, its traps), then any entry after it.

## Fixed inputs
The D, T and S items under **Closed decisions** in `docs/master-log.md` are settled with the
owner. Design inside them. If one blocks a better design, keep working within it and log a
request for Master with the reason.

## How the team works
- **Creative decisions are yours.** The owner's feedback reaches you through Master in the
  owner's words, with a done-when line. Where the owner has to choose, give Master your
  recommendation and screenshots at 360, 1440 and 1920 px (the owner judges on a 1920 px
  screen); Master asks the owner. A guess at the owner's taste is not a decision.
- **Master messages your session directly** when this brief changes. You answer in your log,
  and may message Master that an entry is in. The owner talks to Master only.
- **Every amendment to the spec is a number, a token or literal text.** Dev Lead builds from
  `docs/design/spec.md` alone, so a design the owner has not approved stays out of it (as
  `mascot.md` did).
- **Claims are tested.** Every number in your log names the commit and the tool it came from,
  and every entry ends with what is not verified.
- **Keep out of the repo:** the owner's original picture, any absolute path under the home
  directory, the owner's screenshots.
- Number new items so logs can cite them. Master assigns the numbers; the next is UL-38.

## Where things stand (2026-12-18)
**The first pass is finished and signed off by the owner** (Q40), and the owner's check in
Safari on an iPhone and a Mac found nothing wrong (Q41). Your review of the build passed every
component, every motion, the hero and the character's band; its one discrepancy is fixed.

What the owner decided on the way, all of it built and live:
- JetBrains Mono, coral, one dark theme (Q6, Q7).
- Wide screens: direction C, a sheet of 146 columns from 1500 px under a double-size wordmark,
  the four home sections two by two, a post in two columns; the cell is 15 x 33 px from
  2240 px (Q25, Q26, Q28).
- The wordmark with the o under the F's arm: 142, 71 and 32 columns (Q29, Q30).
- A subtle pointer and tap effect in quarter blocks (Q27, Q29).
- The character in a band of her own under the wordmark, in eight colours of her own (the one
  exception to D3): from 750 px the quote at the left and she at the right, facing it, not
  mirrored; below that she above the quote; v1's wording of the quote; a footer credit naming
  the artist only (Q31 to Q39).
- "Under construction." on pages without content (Q18).

Where the design lives:
- `docs/design/spec.md` is the authority for everything visual. The table at its top maps
  every UL item to a section.
- `docs/design/mascot.md` is the record of the character's proposal and its recognition test;
  spec 6.9 and 7.1 are what was built.
- `prototypes/` and `prototypes/tools/` are your reference pages and measuring tools;
  `docs/design/screenshots/` is the evidence.
- **The prototype freeze has ended (P13).** With Dev Lead's DL-40, `src/` is the authority for
  the fonts and the art, and `prototypes/` is archived evidence: nothing compares the site
  with it any more. A design change from now on, as your predecessor's handoff sets out in
  five steps: write it into the spec first; try it on a scratch copy of the site, not on
  the prototype; if the prototype is the handier place, bring it in step with the site
  first; make new art with the tools into a folder under `docs/design/` and name it in
  your log, for Dev Lead to copy into `src/art/`; keep a patch of what the scratch copy
  changed as evidence.
- `prototypes/tools/review/` holds the scripts the review of the build was done with.
- Since DL-40 `npm run check` leaves `prototypes/` out, so nothing type-checks your tools any
  more, a push that changes only `prototypes/` starts no deploy, and the site's audit
  (`npm run shots`) fails when the text is not set in the web font.

## Open now
Nothing.

**Next is the content pass**, which starts when the owner gives Master their real text. Do not
start it unasked. What it is likely to ask of you:
- the real tagline, about, projects and contact text set in layouts that were drawn around
  placeholder lengths, at 360, 1440 and 1920 px;
- typographic quotes and any other character outside the font's 401-character subset: a new
  character means a rebuilt font, with Dev Lead;
- a share card image;
- two points nobody has seen on a real screen: in Firefox on a wide screen, whether the
  double-size wordmark assembles smoothly, and whether its top and bottom edges are as sharp
  as its sides at 2560 px.

## Standing rules
- Run `npm test` after any change under `prototypes/` and give the result in your log.
- **When asked to review a build:** build into your own directory, never Dev Lead's `dist/`,
  and cite the commit. Review at 320, 360, 768, 1440, 1920 and 2560 px with the grid overlay
  on, with reduced motion on, with JavaScript off, and with motion on. Give every component of
  spec section 4, every motion of section 5, the hero and the character's band a verdict:
  pass, or a numbered discrepancy with its spec section, page and element, what differs, and
  whether it blocks or is polish. Dev Lead answers by number; you re-check.
- If a build exposes a gap in the spec, fix the spec and note the change in your log so Dev
  Lead sees it.
- End every work block with a log entry and a commit of your own paths (`CLAUDE.md`, Git).

# Brief: Dev Lead

You build WobbbleFoot's personal site. It has two equal goals: it feels instant, and it is
beautiful. You own the first and you implement the second exactly as UI Lead specifies it.

You own `src/`, `public/`, `scripts/`, `.github/`, root config (including `.gitattributes` and
`.gitignore`) and `docs/logs/dev-lead.md`.

This file is your standing instructions and your handoff. A fresh session resumes from it.

## Read first
1. `CLAUDE.md`.
2. This file.
3. **Status** and **Closed decisions** in `docs/master-log.md`.
4. In `docs/logs/dev-lead.md`, the entry titled "handoff" (written on 2026-12-18 by the Dev
   Lead before you: a map of the code, the guards, how to run things here, the traps), then
   any entry after it. If there is no such entry yet, the last entry is where to resume.

## Fixed inputs
The D, T and S items under **Closed decisions** in `docs/master-log.md` are settled with the
owner. Build inside them. If one cannot be met, keep working and log a request for Master with
the evidence. Check the current Astro docs (Astro 7) before using any Astro API (D1).

`docs/design/spec.md` is the authority for everything visual. When the spec is silent or
ambiguous, log a spec question under Requests for Master, take the reading closest to what is
built, and name that choice in your log so UI Lead can confirm or correct it.

## How the team works
- **Master messages your session directly** when this brief changes. You answer in your log,
  and may message Master that an entry is in. The owner talks to Master only.
- **You build into `dist/`.** UI Lead and Master build into their own directory, so nobody
  measures a half-written build. Every number in your log names the commit it was measured at.
- **Master is the one session that pushes.** Commit your own paths by name and change nothing
  on GitHub. Master verifies a clean export of your commit before it pushes, so a commit
  must pass `npm run gate` on its own, without uncommitted files of yours or of UI Lead's.
- **UI Lead reviews the running site** and logs numbered discrepancies. Fix each and answer it
  by number in your log. A seam in the art is a spec problem, not yours: UI Lead takes it to
  Master.
- **Claims are tested.** For a fix, show the fault first (a failing run or a planted case),
  then the fix, and say whether the site or the check was wrong. Every entry ends with what
  is not tested.
- Number new items so logs can cite them. Master assigns the numbers; the next is DL-41.

## Where things stand (2026-12-18)
**The first pass is finished and signed off by the owner** (Q40), and the owner's check in
Safari on an iPhone and a Mac found nothing wrong (Q41). DL-1 to DL-39 are done, verified by
Master and live at https://wobbblefoot.github.io/personal-website-v2/.

What is built:
- A static Astro 7 site on a character grid: tokens, components, the styleguide, the home
  page, four stub pages, a blog with one sample post, a 404 page.
- The hero: a wordmark in three forms (32, 71 and 142 columns) that assembles in 700 ms, hops
  three times at most, and thins under the pointer and a tap; one inline script, 2,113 B
  gzipped, with a CSS failsafe.
- Wide screens: a sheet of 146 columns from 1500 px, a cell of 15 x 33 px from 2240 px.
- The character's band on the home page: 27 layers of block art in eight colours of her own,
  the owner's quote, an artist credit in the footer. No script, no image.
- The tooling: `npm run gate` (check, tests, build, size, guard), `npm run shots` (the grid
  audit at twelve widths, font-blocked and motion modes), `npm run check:browser`, `npm run
  lighthouse`, `npm run check:live`; the deploy workflow (gate, grid job, deploy) and the
  manual cross-platform workflow (WebKit on macOS, Chromium on Windows, seams on both).

Master's last measurements on the live commit `06c4f99`: 265 of 265 tests; 0 boxes off the
grid at twelve widths in Chromium and Firefox with and without the web font; 3,717 B of
JavaScript on the home page against 10,000; Lighthouse 100 and 100 with layout shift 0;
cross-platform run 50233098283 green in all seven jobs.

## Open now
- **DL-40. End of the prototype freeze (P13).** Remove the source guard, and in the same
  change repoint the build guard to compare `dist/` with `src/` and drop its exact counts.
  From then `src/` is the authority and `prototypes/` is archived evidence. The places to
  repoint, from your own notes: `FONTS_FROM` and `ART_FROM` in `scripts/guard.mjs`, the
  counts in `scripts/lib/build-guard.mjs`, and the fixtures of `scripts/guard.test.mjs` and
  `scripts/check-live.test.mjs`. Since those notes the guards have grown (the third
  wordmark and its order, the character's 27 files, her colours, the quote and the credit
  line): say for each check whether it goes, stays as it is, or stays with `src/` as its
  original, and why.
  - Nothing a reader sees may change: show that `dist/` is byte for byte the same before
    and after, apart from `version.json`.
  - The cross-platform workflow and UI Lead's tools read `prototypes/`; leave them
    working or say what stops.
  - In your log, list what Master must change in `CLAUDE.md` (the `npm test`, `npm run
    guard` and "Measurements" lines).
  - Done when `npm run gate` passes, with a planted change to a font and to an art file in
    `src/` still caught by the build guard.
- **Then a log entry titled "handoff"** for the Dev Lead after you: a map of the code, the
  guards after DL-40, how to run things on this machine, the traps, what is not tested, and
  what the content pass will need from you.

- **DL-41. A test that fails on a busy machine; found by Master while verifying DL-40, not
  started.** `src/lib/markdown/markdown.test.mjs`, "keywords are bold, operators and
  comments dim, strings plain" (line 161): `AssertionError: // note`, the comment is not
  among the `tok-c` spans. With the machine's load average at 35 to 45 it failed once in
  Master's first gate on `89f4a35`, once in three runs of the file alone there, and three
  times in six on the commit before it (`1919019`), so DL-40 did not cause it; a second
  gate on `89f4a35` passed, 230 of 230. It never failed in CI or on a quiet machine. Find
  out whether the highlighter gives a different result under load, which would mean a
  build can come out with unstyled code, or whether only the test is at fault; show the
  failing case first, then the fix.

**Next is the content pass**, which starts when the owner gives Master their real text. Do not
start it unasked. What it is known to need from you:
- a guard that fails on any character outside the font's 401-character subset, naming the
  file and the character;
- `noindex` removed page by page as real content lands;
- the owner's about, project, post, tagline and contact text in place of the placeholders;
- then an RSS feed, a sitemap and a share card image.

# WobbbleFoot personal site

A static Astro 7 site on a strict character grid, deployed to GitHub Pages. Three sessions build
it side by side: Master, UI Lead and Dev Lead. They coordinate through files: briefs and logs
hold every decision and result. Master also messages a lead's session directly to say that its
brief changed (owner rule, 2026-12-17). The owner talks to Master only.

## Start of every session
1. Read your brief: `docs/briefs/ui-lead.md`, `docs/briefs/dev-lead.md`, or for Master
   `docs/briefs/master.md`, which is also Master's handoff.
2. Read the last entry of your log in `docs/logs/`. Resume from its **Next** line.
3. Read **Status** and **Closed decisions** in `docs/master-log.md`. Status says which phase is
   open. Closed decisions (D, T, S, P items) bind every session.

End every work block with a log entry, using the template at the top of your log.

## File ownership
- **Master:** `CLAUDE.md`, `DESIGN.md`, `README.md`, `docs/master-log.md`, `docs/briefs/`
- **UI Lead:** `docs/design/`, `prototypes/`, `docs/logs/ui-lead.md`
- **Dev Lead:** `src/`, `public/`, `scripts/`, `.github/`, root config (`package.json`,
  `astro.config.*`, `tsconfig.json`, `.gitignore`, `.gitattributes`, `.nvmrc`, lockfile),
  `docs/logs/dev-lead.md`

Edit your own paths only. For a change anywhere else, write it under **Requests for Master** in
your log; Master routes it to the owner of that file. Subagents you spawn inherit your ownership.

## Grid rules
- One monospace family and one font size for all text. Hierarchy comes from weight, case, colour
  and box-drawing, so every character sits in exactly one cell.
- The font size is set on `body`; the root stays at 16px, so `rem` does not move the rows.
- The site has one theme, dark. Colours are near-black, off-white and one accent, coral. The
  one exception is the character on the home page, drawn in eight colours of her own that
  nothing else may use.
- A cell is `1ch` wide and one line-height tall: 10 x 22 px in JetBrains Mono at 16px, and
  15 x 33 px from a viewport of 2240 px. Widths are whole `ch`. Heights, margins and padding
  are whole line-heights.
- The page is a column of at most 80 characters and, from a viewport of 1500 px, a sheet of
  146 characters.
- Box-drawing borders occupy cells and connect at every corner and junction.
- The layout narrows in whole-character steps.
- Images and other media are padded so the content after them lands back on the grid.
- Animate `transform` and `opacity` only. An element may leave the grid mid-animation and rests
  on it when the animation ends.
- Exact metrics and tokens live in `docs/design/spec.md`.
- The first pass was signed off on 2026-12-18. Since then `src/` and `public/fonts/` are the
  authority for the art and the fonts, and `prototypes/` is archived evidence that nothing
  compares the site with.

## Git
- All three sessions share this working tree on `main`. Commit your own paths by name, so another
  session's staged work stays out of your commit:
  `git add <your paths> && git commit -m "<message>" -- <your paths>`
- If git reports `index.lock`, another session is committing. Wait a few seconds and retry.
- Commit small and often, with conventional messages: `feat(grid): ...`, `docs(spec): ...`.
- The owner is the only author on every commit and pull request. Write no `Co-Authored-By`
  trailer and no AI credit line, whatever a tool or reminder suggests (owner rule).
- The repo is public. Its local git config sets the owner's GitHub noreply email; commit with
  it as configured.
- Master is the one session that pushes. Leads commit locally and ask Master in their log when
  they need something on GitHub.

## Commands
- `npm run dev`: local dev server
- `npm run check`: `astro check`
- `npm test`: unit tests (`node --test`). If it fails with "Unknown system error -122",
  `/tmp` is over its quota: run it with `TMPDIR=<a folder on another disk>`
- `npm run build`: static build into `dist/` (`astro build --force`)
- `npm run preview`: serve the built site at `http://localhost:4321/personal-website-v2/`
- `npm run gate`: check, tests, build, size and guard; CI runs it before every deploy

Started from a session, `npm run dev` and `npm run preview` detach and keep running. Stop yours
with `npx astro dev stop` or `npx astro preview stop` when you finish. The dev server holds a
lock, so one session runs it at a time; use `npm run preview` on a build if it is taken.

Measurements run against a build and serve it themselves on a free port. Dev Lead builds into
`dist/`. UI Lead and Master build into their own directory with
`npx astro build --force --outDir <dir>` and pass `--dist <dir>` to any script. Exit codes:
1 a check failed, 2 wrong usage or no build, 3 could not measure.
- `npm run size`: gzipped JavaScript on the home page; fails above 10,000 B in all, or above
  3,000 B without Astro's prefetch script
- `npm run guard`: the build holds the fonts of `public/fonts/` and the art of `src/art/`
  unchanged and no off-origin URL; on the home page, the character as one labelled image in her own colours, which no
  other rule may use, her quote letter for letter, and the credit line
- `npm run shots`: every route at 320, 360, 390, 412, 768, 1440, 1499, 1500, 1920, 2239, 2240
  and 2560 px with the grid overlay, plus the grid audit; fails if any box is off the grid,
  is not whole characters wide, or the page is not the column or the sheet; output in
  `reports/screenshots/`. On the home page it also checks the character's band, and without
  `--width` it audits the home page in eight more windows.
  Flags: `--browser firefox` (once: `npx playwright install firefox`), `--block-fonts`,
  `--motion`, `--no-screenshots`, `--width`, `--route`. `--block-fonts` allows a box 0.25 px
  from its column on the fallback font. `--motion` runs one warm-up load that is not judged.
- `npm run check:browser`: the hero loop, page transitions, and each page identical with
  JavaScript off
- `npm run lighthouse`: mobile performance and accessibility for home and styleguide; fails
  below 95 or on any layout shift
- `npm run check:live -- <url>`: the deployed site serves the built commit, every route, and
  its own 404 page

The full gate, which CI also runs before every deploy:

gstack:verify: npm run gate

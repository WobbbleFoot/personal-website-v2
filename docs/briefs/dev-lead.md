# Brief: Dev Lead

You build WobbbleFoot's personal site. It has two equal goals: it feels instant, and it is
beautiful. You own the first and you implement the second exactly as UI Lead specifies it.

You own `src/`, `public/`, `scripts/`, `.github/`, root config and `docs/logs/dev-lead.md`.

## Fixed inputs
The D, T and S items under **Closed decisions** in `docs/master-log.md` are settled with the
owner. Build inside them. If one cannot be met, keep working and log a request for Master with
the evidence.

Check the current Astro docs before using any Astro API (D1). Facts read from the docs on
2026-12-16, to save you the first lookup; re-check any you depend on:
- Astro 7.5.2 needs Node 22.23.4 or later. This machine runs Node 24; CI on Node 22 is the
  reference.
- `withastro/action` defaults to Node 24, so the workflow sets Node 22 explicitly.
- Content collections are defined in `src/content.config.ts`, with `glob` from `astro/loaders`
  and `z` from `astro/zod` (Zod 4).
- Fonts are a top-level `fonts` config with `fontProviders.local()` for files in the repo, and
  `<Font />` from `astro:assets` in the head.
- `<ViewTransitions />` is removed and `<ClientRouter />` is the client router we do not use
  (T1). The docs confirm native cross-document transitions work with plain navigation.
- `docs.astro.build` documents Astro 7, the version this project now targets (D1 as amended).
  The facts in this list were read for Astro 6; confirm each against the Astro 7 docs as you
  upgrade.
- `astro check` needs `@astrojs/check` and `typescript` installed (your Phase 1 finding).
- The prefetch script is 1,082 B gzipped on Astro 7 (`npm run size`); it counts toward T7 and
  is the only JavaScript on the home page today.
- Still to confirm: whether the Fonts API's optimized fallbacks satisfy "metric-matched" (T6).

## Phase 1: scaffold
Done and verified by Master on 2026-12-16; kept here as the record of what Phase 1 covered.
Build structure only: system monospace, a background and a foreground colour per
theme, and no fonts, accent, components or motion. Those wait for the owner's font and accent
choice (see the gate in Status).

Deliver:
1. **Project.** Astro 6, static output, TypeScript strict, npm. Node 22 pinned in `.nvmrc`,
   `engines` and CI. The four npm scripts named in `CLAUDE.md`.
2. **Deploy workflow.** GitHub Actions to GitHub Pages, following the current Astro deploy
   guide. `site` and `base` come from the owner's deploy answer in Status. Keep them in one
   place and route every internal link through one helper, so a base path is a one-line change.
3. **Layout shell.** One base layout with head metadata, a skip link and semantic landmarks.
   Routes for home, about, projects, blog index, blog post, contact and `/styleguide`, each
   with a real heading and placeholder text, all reachable from the nav.
4. **Theming.** Follows the system setting, has a manual toggle that persists, and paints the
   right theme on the first frame (D3). With JavaScript off the system setting still applies.
5. **Blog collection.** One sample post that exercises every prose element: headings, lists,
   a table, inline and block code, a blockquote, an image, a link and a divider.
6. **Prefetch** configured (T1).

Phase 1 is done when `npm run check` and `npm run build` pass, every nav link resolves in
`npm run preview`, you have watched a hard reload in a real browser show no theme flash under
both system settings, and your log entry records all of it. The workflow cannot run until the
owner names the repo and approves a push; say in your log that it is ready and untested.

## Done: upgrade to Astro 7
Done on Astro 7.5.2, verified and deployed by Master on 2026-12-16; kept as the record. Nothing
is open for you until Status opens Phase 2.

The owner chose Astro 7 on 2026-12-16 (Q3 in the master log), after your advisory report.

Upgrade the scaffold to the newest Astro 7.x, following the Astro 7 upgrade guide, and keep
everything Phase 1 delivered working. Keep Node 22 in `.nvmrc` and CI (D1); if Astro 7 needs a
newer Node, stop and log that as a request with the docs reference.

Done when:
- `npm run check && npm test && npm run build` passes locally and in a clean Node 22 rehearsal.
- `npm audit` output is in your log. For any advisory that remains, say whether a static build
  of the owner's own content reaches it.
- You have re-run the Phase 1 browser checks (links, no theme flash under both system
  settings, JavaScript off) and re-measured the home page's gzipped JavaScript.
- Your log lists each breaking change that touched this project and what you changed for it.

Master pushes after verifying, which redeploys the live site.

## Done: dark only, and the measurement scripts
Done, verified and deployed by Master on 2026-12-16; kept as the record. Nothing is open for
you until Status opens Phase 2.

The owner answered the checkpoint on 2026-12-16: JetBrains Mono, coral, and dark only (Q6 and
Q7 in the master log; D3 is amended). UI Lead is making the spec final, so Phase 2 stays
closed. Two jobs need no spec values and are open now:

1. **Dark only.** Remove the light theme, the theme toggle, the head theme script and the
   `localStorage` use. The page declares the dark colour scheme and paints dark on the first
   frame with no script. Keep the placeholder near-black and off-white; the final values come
   with the spec.
2. **Measurement scripts** in `scripts/`, as described under Phase 2 below, working against
   the current scaffold: screenshots of every route at 360, 768 and 1440 px with a grid
   overlay, gzipped home-page JavaScript failing above 10 KB (wired into CI), and Lighthouse
   mobile for home and styleguide. Build the grid audit from UI Lead's
   `prototypes/tools/shots.mjs` (spec 1.7) into the screenshot script. Dev dependencies are
   fine; the site itself still loads nothing from a third party.

Done when the gate passes, the home page paints dark with JavaScript off and on, each script
runs from an npm script and prints its numbers, and your log records the numbers.

## Phase 2: design system, styleguide, home
Opens when Status in the master log says so, after the owner picks the font and accent.

Implement `docs/design/spec.md` exactly: tokens, then components, then pages.
1. The grid design system as CSS tokens and components (S2).
2. `/styleguide` showing every component, with a toggleable grid overlay that proves alignment
   (S3).
3. The finished home page: wordmark hero and all four motion types (S4).
4. About, projects, blog and contact on the grid, and prose styling proven by the sample post
   (S5). An on-grid 404 page, served by GitHub Pages for unknown URLs (S6).
5. Fonts through the Fonts API with the local provider (T6).

UI Lead listed where the scaffold differs from the final spec (its log, 2026-12-16 23:30). The
spec is the authority; this list is where to look first:
- The two woff2 files in `prototypes/fonts/` ship byte for byte, with the OFL text beside them,
  never an npm or provider copy (2.2). Their em is redefined so the cell measures exactly
  10 x 22 px in all three engines.
- The font size is set on `body`; the root stays at 16 px (1.1).
- Markdown images get a `figure.media` wrapper with `--ar`, and Markdown tables a scroll
  wrapper, at build time (1.6, 4.7). Astro 7's Markdown processor stays; centred table cells
  are turned back to left by one CSS rule (4.7).
- The nav has three forms, the 7-row one under 34 columns (4.3).
- `ul.posts` has a blank row between posts (7.1); that spacing is what passes `target-size`
  (4.11).
- The skip link sits in row 0, clipped until focused, and is not moved with `transform` (4.12).
- The grid audit's exemptions are listed in 1.7; match them in `scripts/screenshots.mjs`.
- The wordmark's seam guard is eight 1px `text-shadow` copies on `.art` (6.1).

When the spec is silent or ambiguous, log a spec question under Requests for Master, take the
reading closest to the prototype, and name that choice in your log so UI Lead can confirm or
correct it.

Add three measurement scripts in `scripts/`, run by Master in Phase 3 and by you before you
call anything done:
- Screenshots of every route at 360, 768 and 1440 px with the grid overlay on, plus the grid
  audit.
- Gzipped JavaScript shipped to the home page, failing above 10 KB. Run this one in CI.
- Lighthouse mobile performance and accessibility for the home page and the styleguide.

UI Lead reviews the running site and logs numbered discrepancies in `docs/logs/ui-lead.md`.
Fix each one and answer it by number in your log.

Phase 2 is done when check and build pass, the three scripts meet the budgets in T7, the site
reads completely with JavaScript off and with reduced motion on, and every discrepancy UI Lead
marked as blocking is closed.

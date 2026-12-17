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
- Astro 6 needs Node 22.12.0 or later. This machine runs Node 24; CI on Node 22 is the reference.
- `withastro/action` defaults to Node 24, so the workflow sets Node 22 explicitly.
- Content collections are defined in `src/content.config.ts`, with `glob` from `astro/loaders`
  and `z` from `astro/zod` (Zod 4).
- Fonts are a top-level `fonts` config with `fontProviders.local()` for files in the repo, and
  `<Font />` from `astro:assets` in the head.
- `<ViewTransitions />` is removed and `<ClientRouter />` is the client router we do not use
  (T1). The docs confirm native cross-document transitions work with plain navigation.
- Docs for Astro 7 exist. Stay on Astro 6.x (D1).
- Not confirmed from the docs: what `astro check` needs installed, whether the Fonts API's
  optimized fallbacks satisfy "metric-matched" (T6), and the size of the prefetch script. That
  script counts toward the 10 KB budget (T7), so measure it early.

## Phase 1: scaffold
Open now. Build structure only: system monospace, a background and a foreground colour per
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

## Phase 2: design system, styleguide, home
Opens when Status in the master log says so, after the owner picks the font and accent.

Implement `docs/design/spec.md` exactly: tokens, then components, then pages.
1. The grid design system as CSS tokens and components (S2).
2. `/styleguide` showing every component, with a toggleable grid overlay that proves alignment
   (S3).
3. The finished home page: wordmark hero and all four motion types (S4).
4. About, projects, blog and contact on the grid, and prose styling proven by the sample post
   (S5).
5. Fonts through the Fonts API with the local provider (T6).

When the spec is silent or ambiguous, log a spec question under Requests for Master, take the
reading closest to the prototype, and name that choice in your log so UI Lead can confirm or
correct it.

Add three measurement scripts in `scripts/`, run by Master in Phase 3 and by you before you
call anything done:
- Screenshots of every route at 360, 768 and 1440 px, in both themes, with the grid overlay on.
- Gzipped JavaScript shipped to the home page, failing above 10 KB. Run this one in CI.
- Lighthouse mobile performance and accessibility for the home page and the styleguide.

UI Lead reviews the running site and logs numbered discrepancies in `docs/logs/ui-lead.md`.
Fix each one and answer it by number in your log.

Phase 2 is done when check and build pass, the three scripts meet the budgets in T7, the site
reads completely with JavaScript off and with reduced motion on, and every discrepancy UI Lead
marked as blocking is closed.

# Dev Lead log

Append one entry at the end of every work block, newest last. Write it for a fresh session with
no memory of this one: it must be able to resume from the last entry alone.

Entry template:

```
## YYYY-MM-DD HH:MM · Phase N · one-line summary
**Done:** what changed, with file paths and commit hashes.
**State:** what works, what is broken or half-done, and the command that shows it.
**Checks:** the result of `npm run check` and `npm run build`, and any budget numbers measured.
**Decisions:** each choice made and the reason.
**Next:** the first concrete step for the next session.
**Requests for Master:** changes needed in files you do not own, spec questions for UI Lead, and
questions for the owner. Write "none" when there are none.
```

---

## 2026-12-16 22:03 · Phase 1 · scaffold complete, ready for Master

**Done:**
- `229c27e` project: `package.json` (Astro 6.4.8, `@astrojs/check` 0.9.12, TypeScript 6.0.3),
  lockfile, `astro.config.mjs`, `tsconfig.json` (strict preset), `.nvmrc` (22), `.gitignore`.
- `fbc5f86` layout shell: `src/layouts/Base.astro` (head metadata, skip link, header / nav /
  main / footer), `src/components/ThemeToggle.astro`, `src/styles/global.css`, the link helper
  (`src/lib/href.ts`, `src/lib/paths.ts`, test in `src/lib/href.test.mjs`), the nav list
  (`src/lib/nav.ts`), and the home, about, projects, contact and styleguide pages.
- `66f626c` blog: `src/content.config.ts`, `src/lib/posts.ts`, `src/pages/blog/index.astro`,
  `src/pages/blog/[...id].astro`, `src/content/blog/sample-post.md` and its placeholder image.
- `de3c9b3` deploy: `.github/workflows/deploy.yml`.

**State:** Phase 1 meets its "done when" line. Nothing is half-done.
- Seven routes build, each with one `h1` and placeholder text, all in the nav.
- `site` and `base` are two constants at the top of `astro.config.mjs` and appear nowhere
  else. Every internal link goes through `href()` in `src/lib/paths.ts`.
- Theme: `prefers-color-scheme` sets the default in CSS; an inline head script copies a stored
  choice to `<html data-theme>` before first paint; the toggle saves to `localStorage` under
  `theme`. With JavaScript off the toggle is hidden and the system setting applies.
- Prefetch is on for all internal links, strategy `hover`. No view-transition CSS yet (motion).
- The deploy workflow is ready and **untested**: it cannot run until something is pushed.
  Pages > Source must be set to "GitHub Actions" in the repo settings before the first run.
- To see it: `npm run build && npm run preview`, then open
  `http://localhost:4321/personal-website-v2/`.

**Checks:** all on the final tree.
- `npm run check`: 0 errors, 0 warnings, 0 hints (17 files). `npm run build`: 7 pages, exit 0.
  `npm test`: 6 pass. Run on Node 24.18.1 / npm 12.2.0 (this machine).
- CI rehearsal: clean copy, Node 22.24.0 / npm 10.9.9 (official tarball, checksum verified),
  `npm install` then the workflow's command `npm run check && npm test && npm run build`:
  exit 0. This needed `SHARP_IGNORE_GLOBAL_LIBVIPS=1` on this machine; see Decisions.
- Links in `npm run preview`: crawled from the home page, 9 URLs (7 pages, the prefetch
  script, the post image), all 200. Every page carries all 6 nav links.
- Theme flash, Chrome 159.0.8154.107 (the installed Chrome, headless, driven by script, system
  setting emulated in the browser, not changed in the OS). For system light and system dark,
  each with no stored choice, the opposite stored choice and the same stored choice: a hard
  reload (cache ignored, network and CPU throttled) and a click to another page. Every painted
  frame was recorded and showed only the expected background (`#f5f4ef` or `#141414`). With a
  stored choice, `data-theme` was set before first paint in every run. Negative control: with
  the head script delayed 300 ms the same recording showed dark, light, dark, so it does catch
  a flash. I looked at the frames as well as sampling them.
- JavaScript off, both system settings: correct theme, toggle absent, nav works through to the
  sample post.
- Toggle: flips the theme, stores it, sets `aria-pressed`, persists to the next page. Skip
  link is the first tab stop and becomes visible on focus.
- Sample post at 360 px and 800 px: no console errors, no horizontal page overflow, no
  third-party requests.
- JavaScript on the home page, gzipped: prefetch script 1,023 B, theme toggle 447 B, head
  theme script 197 B. Total 1,667 B of the 10 KB budget (T7).
- The check scripts were one-off files in a temp folder and are gone after a reboot. The
  method is described above; Phase 2's screenshot script replaces them.

**Decisions:**
- Hand-written scaffold, not `npm create astro`: the folder was not empty and the wizard adds
  files we do not want.
- `astro` is `^6.4.8`, which stays on 6.x (P8). TypeScript is `^6.0.3` because
  `@astrojs/check` accepts only TypeScript 5 or 6, and npm's latest is 7.
- `engines.node` is `>=22.18.0`, not 22.12: `npm test` imports a `.ts` file directly, which
  Node does unflagged from 22.18. `.nvmrc` and CI say 22, which resolves to the newest 22.
- Added a fifth script, `npm test` (`node --test`, no dependency), for the link helper. It is
  the one piece of logic every link depends on. CI runs it between check and build.
- `trailingSlash: 'always'` with `build.format: 'directory'`, matching how GitHub Pages serves
  `about/index.html`. `href()` adds the slash; a path whose last segment has a dot is treated
  as a file and gets none.
- Theme toggle is two-state (light / dark), labelled "Dark theme" with `aria-pressed`. There
  is no "back to system" state; the owner saw this in the plan and raised no objection.
- Review found and I fixed one bug: a page restored by Back (bfcache), or open in a second
  tab, kept the old theme. Reproduced in Chrome, fixed with `pageshow` and `storage`
  listeners in `ThemeToggle.astro`, re-run green.
- `markdown.syntaxHighlight: false` for now. Shiki's default theme writes its own colours
  inline, which breaks "one foreground colour per theme" (P6). Phase 2 turns it back on in
  whatever form the spec asks for.
- `<link rel="icon" href="data:,">` until there is a favicon, so browsers do not ask the host
  root for `/favicon.ico`.
- The nav has four lines of layout CSS (a wrapping flex row). Everything else is browser
  default in system monospace with the two placeholder colours `#f5f4ef` and `#141414`.
- Workflow: `withastro/action@v6` with `node-version: 22` and
  `build-cmd: npm run check && npm test && npm run build`; action inputs confirmed against the
  action's own `action.yml`. `paths-ignore` skips deploys for pushes that touch only `docs/`,
  `prototypes/` or root-level `*.md`. The job sets `SHARP_IGNORE_GLOBAL_LIBVIPS=1`.
- Why that variable: this machine has a system libvips (8.19.0). When npm runs install
  scripts (npm 10 does, npm 12 here blocks them), sharp sees it, tries a source build, fails,
  and npm silently drops sharp; the build then cannot produce the post image. The variable
  makes sharp use its own prebuilt binary. If `npm install` on this machine ever loses sharp,
  run `SHARP_IGNORE_GLOBAL_LIBVIPS=1 npm install`.
- Docs (D1): `docs.astro.build` now documents Astro 7. The Astro 6 docs are the snapshot at
  `v6.docs.astro.build`, marked unmaintained. I worked from the snapshot and from the types in
  `node_modules/astro`. The brief's open item is settled: `astro check` needs
  `@astrojs/check` and `typescript` installed.
- I ran Astro with `ASTRO_TELEMETRY_DISABLED=1`. Astro's anonymous telemetry is otherwise on
  for this machine; `npx astro telemetry disable` turns it off for good (owner's call).

**Known issues, none blocking:**
- Astro writes an empty `srcset=""` on Markdown images. Browsers fall back to `src`, but an
  HTML validator will flag it. To fix in Phase 2 if the spec's image treatment does not
  already replace that markup.
- npm 12 writes `libc` fields into the lockfile that npm 10 drops. CI's `npm install` rewrites
  the lockfile on the runner only; nothing to do.
- Unknown URLs get GitHub's default 404 page; a 404 page is outside S1 to S5.

**Next:** wait for Status in `docs/master-log.md` to open Phase 2. Then read
`docs/design/spec.md`, start with the tokens in `src/styles/`, and wire fonts through the
Fonts API (T6). First measurement to make: whether the Fonts API's optimized fallback counts
as "metric-matched".

**Requests for Master:**
1. **Owner decision, security advisories.** `npm audit` reports 6 advisories (1 critical, 1
   high, 3 moderate, 1 low) in `astro`, `sharp`, `esbuild`, `svgo` and `css-what`, and offers
   only `astro@7.5.2` as the fix. D1 and P8 pin Astro 6, so I stayed on 6.4.8, the newest
   6.x. My reading: the Astro ones are XSS, auth and file-read bugs in server rendering,
   hydrated islands, the Node adapter and the dev server on Windows; a static build of
   owner-written content uses none of those paths. The sharp and AVIF ones need a hostile
   image, and we process only our own. Low real risk, but it is a pinned-version decision the
   owner should see: stay on 6.x, or reopen D1 for Astro 7.
2. **`CLAUDE.md`.** Add the `gstack:verify:` line: `npm run check && npm test && npm run
   build`. Add `npm test` to Commands. The Commands intro says Dev Lead creates four scripts;
   there are now five.
3. **Brief, `docs/briefs/dev-lead.md`.** Point the docs note at `v6.docs.astro.build`, and
   mark "what `astro check` needs installed" as answered.
4. **Before the first push.** Set Pages > Source to "GitHub Actions". The workflow deploys on
   the first push to `main` that touches anything outside `docs/`, `prototypes/` and root
   `*.md`.
5. **Spec questions for UI Lead.** (a) Code blocks: syntax colours or one colour? Highlighting
   is off until the spec says. (b) Theme toggle: is two-state with the label "Dark theme"
   right, and what does it look like on the grid? (c) Favicon. (d) Does the spec want a 404
   page? If so the owner has to add it to scope.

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

## 2026-12-16 22:14 · Astro 7 upgrade · on Astro 7.5.2, all Phase 1 checks re-run green

**Done:**
- `2378a62` `package.json`, lockfile: `astro` `^6.4.8` to `^7.5.2` (the newest 7.x; installs
  Vite 8.4.4 and sharp 0.35.6). `engines.node` `>=22.18.0` to `>=22.23.4`.
- `62740c7` `src/pages/blog/index.astro`: explicit `{' '}` between the post title and date.
- `489a7f6` `.github/workflows/deploy.yml`: `actions/checkout@v6` to `@v7`, and the comment
  now points at the current deploy guide.
- Unchanged: `astro.config.mjs`, `tsconfig.json`, `.nvmrc` (22), every other file in `src/`,
  `@astrojs/check` 0.9.12 (still the newest) and TypeScript 6.0.3 (`@astrojs/check` still
  accepts only 5 or 6).

**State:** the scaffold is on Astro 7.5.2 and everything Phase 1 delivered works. Not pushed;
Master pushes after verifying, which redeploys the live site. The workflow change
(`checkout@v7`) is untested until that push; the tag exists upstream (`v7.0.1`).

**Checks:** all on the final tree.
- `npm run check && npm test && npm run build`: 0 errors, 0 warnings, 0 hints; 6 tests pass;
  7 pages; exit 0. Node 24.18.1 / npm 12.2.0.
- Clean Node 22 rehearsal (Node 22.24.0 / npm 10.9.9, fresh `npm install`, same command):
  exit 0, sharp installed, and `dist/` is byte-identical to the Node 24 build. Run with
  `SHARP_IGNORE_GLOBAL_LIBVIPS=1`, as the workflow sets it.
- `npm run preview` crawl: 9 URLs, all 200; 6 nav links on every page. An unknown URL is 404.
- `npm run dev` smoke test: home, about, blog, sample post and styleguide all 200.
- Theme flash, Chrome 159.0.8154.107 (headless, system setting emulated in the browser), same
  method as Phase 1: system light and system dark, each with no stored choice, the opposite
  choice and the same choice; a throttled hard reload and a click to another page. Every
  frame showed only the expected background, and `data-theme` was set before first paint
  whenever a choice was stored. The negative control still catches a forced flash.
- JavaScript off, both system settings: correct theme, toggle absent, nav reaches the post.
- Toggle, skip link, Back (bfcache) and second-tab sync: all pass.
- Home page JavaScript, gzipped: prefetch 1,082 B (was 1,023), toggle 453 B (was 447), head
  theme script 197 B (same). Total 1,732 B (was 1,667) of the 10 KB budget.
- Visible text of all 7 pages compared with the Astro 6 build: identical after the blog-index
  fix. I also built the post once with a temporary `updatedDate` to check that line's
  spacing ("2026-12-16, updated 2026-12-17"), then restored the file.

**`npm audit`:** 4 advisories, all moderate, down from 6 (1 critical, 1 high). The critical
and high ones, and everything in `astro` itself, `sharp` and `esbuild`, are gone.
```
css-what  2.0.0 - 8.0.0   Severity: moderate
  GHSA-4x64-245j-54h4  accepts and re-emits raw CSS structural delimiters in selectors
  GHSA-2xp8-p559-r942  deeply nested selectors overflow the parser call stack
  GHSA-9j36-46c5-8qff  serializing deeply nested selector ASTs exhausts the call stack
  css-select  2.1.0 - 6.0.0   depends on vulnerable versions of css-what
    svgo  >=2.0.0             depends on css-select and css-what
      astro  >=5.16.0         depends on vulnerable versions of svgo
4 moderate severity vulnerabilities
fix available via `npm audit fix --force`: Will install astro@5.15.9 (breaking change)
```
- It is one chain: `css-what` 7.0.0, used by `css-select`, used by `svgo` 4.1.0, which Astro
  depends on. The four entries are the same three `css-what` advisories counted up the chain.
- Does a static build of the owner's own content reach it? No. Astro imports `svgo` in one
  place, `node_modules/astro/dist/assets/svg/svgo.js`, inside `svgoOptimizer()`, which runs
  only if a project passes that optimizer in its config. This project does not, and it has no
  SVG files. If we turned it on later, the input would be our own SVGs at build time.
- The offered fix is a downgrade to Astro 5, so there is nothing to apply. It clears when
  `svgo` moves to a patched `css-what`.

**Breaking changes that touched this project** (Astro 7 upgrade guide, read 2026-12-16):
1. **`compressHTML` default is now `'jsx'`.** Whitespace and line breaks between elements are
   dropped unless written in the source. Effect here: on the blog index the post title and
   date ran together ("Sample post2026-12-16"). Change: `{' '}` after the link, the fix the
   guide gives. Nothing else lost a visible space: the nav items are spaced by CSS `gap`, and
   every other neighbour is a block element.
2. **Sätteri is the default Markdown processor.** No change needed. Differences in the sample
   post's HTML: table alignment is now `style="text-align: left"` on each cell, not an
   `align` attribute; the empty `srcset=""` on images is gone, which closes that Phase 1 known
   issue; `>` inside inline code is written `&gt;`. Headings, ids, lists, code block,
   blockquote, image (still optimised to webp with width and height) and divider are the
   same. `markdown.syntaxHighlight: false` is still valid and still honoured.
3. **Rust compiler, stricter templates.** No change needed: all `.astro` files compiled with
   no errors. Inline CSS is serialised a little differently (property order, spacing), with
   the same rules.
4. **Vite 8.** No change needed: there is no Vite config or plugin. The minifier output
   differs, hence the small size changes above.
5. **Node floor.** The guide states no minimum; the package does: `astro@7.5.2` has
   `engines.node >=22.23.4`. That is still Node 22, so `.nvmrc` and CI stay at 22 and I
   raised `engines` to match. No request needed.
6. **Deploy guide** now uses `actions/checkout@v7`. `withastro/action@v6` (default Node 24,
   so our explicit 22 stays) and `actions/deploy-pages@v5` are unchanged.
- Checked and not applicable: removed experimental flags (we set none), the reserved
  `src/fetch.ts` name (no such file), `@astrojs/db`, `astro:transitions` internals,
  `getContainerRenderer()`, and vendor prefixes in production CSS (we write none).

**Decisions:**
- Upgraded with `npm install astro@^7.5.2`, not the guide's `npx @astrojs/upgrade`. That tool
  moves Astro and its official integrations together through prompts; this project has no
  integrations, so the result is the same.
- Took the new `compressHTML` default and fixed the one affected line, instead of setting
  `compressHTML: true` to keep the old behaviour. New templates in Phase 2 must write
  `{' '}` wherever two inline elements need a space between them.
- Kept `SHARP_IGNORE_GLOBAL_LIBVIPS=1` in the workflow. I did not re-test whether sharp 0.35
  still needs it; it is harmless either way.
- No separate `/review` run for this change: it is a version bump and three one-line edits,
  checked by comparing the built output with the Astro 6 build page by page.
- Facts in the brief, re-checked on Astro 7 by building: content collections (`glob`,
  `astro/zod`, `render`), prefetch config and `astro check` all work unchanged. The Fonts API
  and view transitions are not used yet; I will confirm them against the Astro 7 docs when
  Phase 2 uses them.

**New behaviour to know about (not in the upgrade guide):**
- `astro dev` and `astro preview`, started from a session without a terminal, now detach: the
  command prints a pid and returns, and the server keeps running. Stop it with
  `npx astro dev stop` or `npx astro preview stop`; `status` and `logs` exist too. I stopped
  both servers I started.
- The dev server writes a lock file, and `astro dev --help` describes `--ignore-lock` as
  starting "even if another one is already running". I did not test two servers at once. With
  three sessions in one working tree, expect a second `npm run dev` to be refused.

**Next:** unchanged. Wait for Status to open Phase 2, then read `docs/design/spec.md` and
start with tokens and fonts.

**Requests for Master:**
1. **Verify and push**, which redeploys. Worth a look at the live blog index after the deploy:
   "Sample post 2026-12-16" should have its space.
2. **`CLAUDE.md`:** the first line says "A static Astro 6 site"; it is Astro 7 now. If you add
   a note on servers: `npx astro dev stop` / `npx astro preview stop` (see above).
3. **Brief, `docs/briefs/dev-lead.md`:** "Astro 6 needs Node 22.12.0 or later" is now
   "Astro 7.5.2 needs Node 22.23.4 or later". The "Open now" task can be marked done.
4. **For UI Lead:** (a) Markdown tables now carry alignment as an inline `style` on each cell.
   If the spec wants no inline styles, I can switch Markdown back to the older processor
   (`markdown.processor: unified()` with `@astrojs/markdown-remark`); say which. (b) The
   empty `srcset` issue is gone. (c) Their sessions will meet the detached dev server too.

## 2026-12-16 23:01 · Dark only and measurement scripts · both done, numbers below

**Done:**
- `53c59db` dark only: deleted `src/components/ThemeToggle.astro`; `src/layouts/Base.astro`
  lost the head theme script, the `<noscript>` rule and the toggle, and its meta is now
  `<meta name="color-scheme" content="dark">`; `src/styles/global.css` has one `:root` block
  (`color-scheme: dark`, `#141414`, `#f5f4ef`) and no media query or `data-theme` rule.
  Nothing reads or writes `localStorage`.
- `0ff7f86` scripts: `scripts/js-size.mjs`, `scripts/screenshots.mjs`,
  `scripts/lighthouse.mjs`, shared code in `scripts/lib/site.mjs` and
  `scripts/lib/page-js.mjs` (tests in `scripts/lib/page-js.test.mjs`). `package.json`: npm
  scripts `size`, `shots`, `lighthouse`; `npm test` now also runs `scripts/**/*.test.mjs`;
  dev dependencies `playwright` 1.66.0, `lighthouse` 13.9.0, `chrome-launcher` 1.2.3.
  `.gitignore`: `reports/`.
- `2806e5c` CI: the workflow's command is now
  `npm run check && npm test && npm run build && npm run size`.

**State:** both jobs meet the brief's "done when". Not pushed.
- Each script measures the build in `dist/`, so run `npm run build` first; without a build it
  says so and exits 2. None of them starts `astro preview`: they serve `dist/` themselves on a
  free port, under the base path, gzipped, with `404.html` for unknown URLs, so they cannot
  collide with another session's server.
- `npm run size`: home page JavaScript, gzipped, fails above 10,000 B.
- `npm run shots`: every route in `dist/` at 360, 768 and 1440 px, grid overlay on, plus the
  grid audit. PNGs go to `reports/screenshots/` (`--out <dir>` to change). Exits 1 if any box
  is off the grid. **It fails today, as it should:** the scaffold is unstyled browser
  defaults, not the grid.
- `npm run lighthouse`: mobile, home and styleguide, 3 runs each (`--runs <n>`), median
  reported. Fails below 95 or on any layout shift. JSON reports go to `reports/lighthouse/`.

**Checks:** all on the final tree.
- Gate, `npm run check && npm test && npm run build`: 0 errors, 0 warnings, 0 hints (24
  files); 14 tests pass; 7 pages; exit 0. Node 24.18.1.
- Clean Node 22 rehearsal (22.24.0 / npm 10.9.9) of the workflow's command, including
  `npm run size`: exit 0, `dist/` byte-identical to the Node 24 build.
- Dark first frame, Chrome 159.0.8154.107 (headless, system setting emulated): system light
  and system dark, each with JavaScript on and off, throttled hard reload, every painted frame
  recorded. All frames `#141414`, no toggle in the page, computed `color-scheme` is `dark`.
  A leftover `theme=light` in `localStorage` from the old toggle changes nothing.
- **`npm run size`:** 1,082 B gzipped (2,401 B raw), one file, the prefetch script. 10.8% of
  the budget. Was 1,732 B before the toggle and head script went. Negative test in a scratch
  copy: with a 30 KB script added to the home page it reports 31,779 B and exits 1.
- **`npm run lighthouse`** (Lighthouse 13.9.0, mobile, 3 runs each):
  - Home: performance 100 (100, 100, 100), accessibility 95, layout shift 0. FCP 602 ms,
    LCP 602 ms, TBT 0 ms.
  - Styleguide: performance 100 (100, 100, 100), accessibility 95, layout shift 0. FCP
    602 ms, LCP 602 ms, TBT 73 ms.
  - Both pass. Accessibility is 95, not 100, on one audit, `target-size`: the nav links are
    18 px tall and stack with no gap when the nav wraps. See request 3.
- **`npm run shots`:** 21 screenshots (7 routes x 3 widths), Chromium 160. 480 boxes audited,
  291 off grid; exit 1. Cell measured 9.602 x 18 px, where the spec's is 8 x 24. Expected
  until Phase 2: no tokens, no font, default margins and heading sizes.
- Control for the audit: my port, run on UI Lead's `prototypes/index.html` at 360, 768 and
  1,440 px, gives cell 8 x 24, 149 boxes, 0 off grid. That is the spec's own figure (1.7), so
  the port measures what UI Lead's tool measures.
- `npm audit`: unchanged, 4 moderate, the same `css-what` / `svgo` chain as the last entry.
  The new dev dependencies added none.

**Decisions:**
- Budget is 10,000 B, the stricter reading of "10 KB". Each script file is gzipped on its
  own at level 9, as a server sends it. Inline scripts are counted the same way, which
  overstates them a little. The count follows imports, static and dynamic, so a lazy chunk
  counts too.
- `npm run size` also fails on a third-party script (T6) or a script tag naming a file the
  build lacks.
- The grid overlay: the script adds `show-grid` to `<body>`, the class spec 1.7 names. If the
  site draws no overlay for it (true today), the script draws the spec's overlay itself from
  the measured cell. Phase 2's real overlay takes over with no change to the script.
- The audit is UI Lead's code with one change: the row height falls back to a measured line
  when computed `line-height` is `normal`, which it is until the tokens exist. Its exemptions
  (`.vh`, `tr`, `thead`, `tbody`, `img`, `.btn.is-active`) are kept as written.
- Screenshots run with reduced motion on, as UI Lead's do, so animations are at rest.
  Chromium only; the prototype tool also spot-checks Firefox. Say if Phase 3 wants that.
- Lighthouse reports the median of 3 runs so one noisy run cannot fail the gate. It uses the
  installed Chrome, or Playwright's Chromium if there is none.
- Lighthouse and the screenshots are not in CI: the brief asks only for the size check
  there, and both need a browser on the runner.
- Routes come from the build (`dist/**/index.html`, plus `404.html` once it exists), not from
  a list, so the 404 page and new pages are picked up without editing a script.
- The Phase 1 theme checks are obsolete and I did not keep them. The dark-frame check above
  was a one-off in a temp folder.
- No separate `/review` run. I re-read the scripts myself and fixed two things: a string that
  only looks like an import no longer fails the size check as a "missing script" (test
  added), and `--out` with no value gives a message instead of a stack trace.

**Next:** unchanged. When Status opens Phase 2: read the final `docs/design/spec.md`, tokens
first, then fonts through the Fonts API. `npm run shots` is the measure of progress: it
should reach 0 off grid.

**Requests for Master:**
1. **Verify and push**, which redeploys the dark-only site.
2. **`CLAUDE.md`:** add `npm run size`, `npm run shots` and `npm run lighthouse` to Commands
   (each needs `npm run build` first). CI's gate now ends with `&& npm run size`; the
   `gstack:verify:` line could match it. On a machine with no Playwright browser,
   `npm run shots` needs `npx playwright install chromium` once; this machine already has it.
3. **For UI Lead, from Lighthouse:** the `target-size` audit wants each touch target at least
   24 x 24 px, or spaced so a 24 px circle on it touches no other target. The spec's 24 px
   rows meet the height; please confirm the nav still passes when it wraps to two rows at
   360 px, and that short links such as `[x]` are wide enough.
4. **For UI Lead:** the audit as written flags the skip link (`a.skip-link`, moved off screen
   with `transform`). If the spec's skip link is positioned another way, or should be exempt
   like `.vh`, tell me which.
5. **Brief:** the "Open now: dark only, and the measurement scripts" task can be marked done,
   and the fixed-inputs line about the prefetch script updated: it is 1,082 B on Astro 7.

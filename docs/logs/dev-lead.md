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

## 2026-12-17 14:46 · Phase 2 · both spikes pass; tokens, fonts, components, styleguide and pages are in; hero waits for the spec

**Done:** commits `f07d546` to `ba94d8a`. Every number below was measured at `ba94d8a`.
- **DL-1, tooling lane:** running in two subagents under my ownership (guards, live check and
  workflows; measurement scripts). Not finished and not committed. Next entry covers it.
  Shared base for it is in: `scripts/lib/args.mjs` (exit codes 1 failed check, 2 usage or no
  build, 3 could not measure), `--dist` support in `scripts/lib/site.mjs`, `parse5` 8.1.1 as a
  dev dependency, npm script names `gate`, `guard`, `check:live`.
- **DL-9 inputs:** copies of the prototype's files, unchanged: `public/fonts/` (both woff2 and
  `OFL-JetBrainsMono.txt`), `public/favicon.svg`, `src/art/*.txt` (five), `src/styles/runs.css`.
  `.gitattributes`: `*.txt eol=lf`, `*.woff2 binary`.
- **DL-3 spike, PASS.** `src/lib/markdown/index.ts`, plugins for Astro 7's own Markdown
  processor (`@astrojs/markdown-satteri`, wired in `astro.config.mjs`):
  - images become `<figure class="media" style="--ar: calc(W / H)">`; a paragraph is split
    around an image, so no figure is inside a `p`. The plugin reads the size from the file with
    Astro's own reader (`imageMetadata` from `astro/assets/utils`), which already turns an
    EXIF-rotated JPEG the right way up;
  - tables get `div.scroll-x` with `tabindex="0"`, `role="region"` and an `aria-label`;
  - code: a Shiki theme with no real colours sorts tokens into the three groups and a
    transformer writes `pre.code`, `data-title`, and classes `tok-c` and `tok-k`. No inline
    colour reaches the page.
  - The build stops, naming the Markdown file, the image and the edit to make, for: unreadable
    size, missing file, remote image, absolute path, missing alt text, and an image where it
    cannot land on the grid (inside emphasis, a heading, a table cell).
  - 22 fixture tests in `src/lib/markdown/markdown.test.mjs`, part of `npm test`.
- **DL-4 spike, PASS.** `src/components/Art.astro` writes a newline before the art, so the
  parser's "drop one newline after `<pre>`" rule can never eat a row.
- **DL-5 fonts:** hand-written `@font-face` rules at the top of `src/styles/global.css`, the
  web font and the four `WF Fallback` families, as in `prototypes/proto.css`. Preload of the
  upright file only, in `src/layouts/Base.astro`.
- **DL-6, DL-7 site:** `src/styles/global.css` is `prototypes/proto.css` ported in the same
  order, each departure marked `site:`. Components: `Nav`, `Scramble`, `Button`, `Box`,
  `RuleTitle`, `PostList`, `CodeBlock`, `Art`. Layouts: `Base`, `Stub`. Pages: home (static
  wordmark and tagline, About, Projects, Writing, Contact), about, projects, contact, blog
  index, post, 404, styleguide (nine component sections, a worst-case block, the overlay
  switch). All of DL-7's list is done: font size on `body`; `runs.css` as it is; three nav
  forms; styleguide out of `src/lib/nav.ts`; `ul.posts` with a blank row between posts; skip
  link in row 0; centred cells turned left; seam guard on `.art`; stubs carry one plain line.
- **DL-7a:** `noindex` prop on `Base`, off by default; set on the four stubs, the 404 page, the
  styleguide, and the sample post (frontmatter `noindex: true`). Home stays indexable.
- **DL-17, site half:** `src/pages/version.json.ts` writes `dist/version.json` with the commit
  (`GITHUB_SHA` in CI, `git rev-parse HEAD` locally).
- Favicons: `public/favicon-32.png` and `public/apple-touch-icon.png` (180 px) rendered from
  the SVG with ImageMagick, point-sampled, two colours each.

**State:** the site is styled and on the grid on all eight routes. Not built yet, on purpose:
the hero script, the typewriter and cursor on the tagline, and the styleguide's Motion and Hero
sections. They wait for UI Lead's "spec amended for Phase 2". The motion CSS of the reference
(page transitions, scramble, scroll reveal) is ported as it stood in the final spec and will be
re-read against the amended one. `npm run gate` does not pass yet: `scripts/guard.mjs` is
still being written.

**Checks:**
- `npm run check`: 0 errors, 0 warnings, 0 hints (56 files). `npm run build`: 8 pages.
- `npm test`, site tests only: 28 of 28 (22 Markdown fixtures, 6 link helper).
- **DL-3 on a real build:** in `dist/blog/sample-post/index.html` all five figures carry the
  `--ar` that equals the `width` and `height` Astro wrote: 640 / 320 (plain PNG, twice),
  300 / 400 (JPEG stored 400 x 300 with EXIF orientation 6), 640 / 370 (SVG, once alone in a
  link and once split out of a sentence). No figure is inside a `p`; the table has its wrapper;
  no `style` attribute holds a colour. In a scratch copy, three bad images each end
  `astro build` with exit 1 and the message.
- **DL-4 on a real build:** parsed with parse5, the `textContent` of both `pre.art` in
  `dist/index.html` and the one in `dist/404.html` equals `prototypes/art/*.txt` exactly
  (443, 296 and 104 characters; trailing spaces and the blank first row kept).
- **Grid audit**, with a throwaway copy of UI Lead's audit, not yet `npm run shots`: 0 boxes
  off the grid on six routes (home, about, blog, post, 404, styleguide) at 320, 360, 390, 412,
  768 and 1440 px in Chromium 160 and Firefox 162. Cell 10 x 22 px. Columns 30, 34, 74, 80 at
  320, 360, 768, 1440 px, as the spec's table. Styleguide: 206 boxes. No page scrolls
  sideways at 320 to 412 px.
- **Font URL:** the preload `href` and the `@font-face` `url()` in the built page are both
  `/personal-website-v2/fonts/jetbrains-mono-wf.woff2`.
- **`npm run lighthouse`** (13.9.0, mobile, 3 runs), before the hero: home performance 100
  (100, 100, 100), accessibility 100, layout shift 0, FCP 602 ms; styleguide performance 100
  (98, 100, 100), accessibility 100, layout shift 0, FCP 605 ms. `target-size` now passes.
- **`npm run size`:** 1,082 B gzipped, the prefetch script alone.

**Decisions:**
- **Fonts live in `public/fonts/`**, so the build copies them byte for byte and never hashes,
  subsets or re-encodes them; the OFL text sits beside them in source and in `dist/fonts/`.
  The CSS says `url("/fonts/…")` and the build puts the base path in front.
- **The stylesheet is inlined in every page** (`build.inlineStylesheets: 'always'`). It is
  4,212 B gzipped. Home FCP in Lighthouse went from 754 ms (linked) to 602 ms (inlined). The
  home page HTML is 5,523 B gzipped.
- **`@astrojs/markdown-satteri` and `satteri` are direct dependencies now**, at the versions
  Astro 7.5.2 already installs (0.5.0, 0.11.7). The Astro docs say to install the first to add
  plugins.
- **Code groups, my reading of spec 4.8:** dim is comments, punctuation and operators; bold is
  keywords, storage words, operators spelled as words (`new`, `typeof`) and tag names (HTML
  tags, CSS type selectors such as `body`, which the prototype's own sample draws bold); a
  string, its quotes, a regular expression and units (`ch`, `%`) are plain.
- **A Markdown image's title is its caption**: `![alt](file "caption")` gives a `figcaption`.
- **Section labels on the home page and styleguide are `h2.rule-title`**, so each page has a
  heading outline; box titles are `h3`.
- **A post under `/blog/` marks `blog` as current** with `aria-current="page"`, as wireframe
  7.4 draws it.
- **Reading time** on a post is words in the Markdown at 200 a minute, rounded up.
- The sample post is now titled "Notes on a character grid" (the wireframes' title) and holds
  the six image fixtures, so every build proves them.
- The post list's title column is `minmax(0, 1fr)`, not `1fr`: a title that is one 58-letter
  word widened the page to 710 px at 320 px with the reference rule.

**Next:** take the tooling lane's work, read it, run it against this build and commit it
(DL-8 to DL-19). Then, when UI Lead logs "spec amended for Phase 2": diff the new
`prototypes/proto.css` against `src/styles/global.css`, then the hero (DL-20 to DL-25).

**Requests for Master:**
1. **Spec questions for UI Lead.** In each case I built the reading closest to the reference
   CSS and say which.
   a. **Rows above the narrow wordmark.** Wireframe 7.1 at 360 px shows one blank row between
      the nav and the wordmark. The reference CSS gives two: both `pre` are in the page and
      `.flow > * + *` gives the second one a margin even when the first is `display: none`.
      Built: two, as the prototype renders.
   b. **Rows above the footer rule.** Wireframes 7.2, 7.3 and 7.5 show two blank rows, 7.1 and
      7.4 show one. The flow rule gives one. Built: one everywhere.
   c. **Footer.** The wireframes put the © line directly under the rule; the prototype's
      footer is a `.flow`, which puts a blank row between. Built: the wireframes, no blank row.
   d. **A linked image.** For `[![alt](img)](url)` I put the link inside the figure and added
      `.media > a > img` beside `.media > img`. Confirm or give the markup you want.
   e. **Small and portrait images.** The rule in 1.6 makes every image the full column wide,
      so the 300 x 400 fixture is drawn 800 x 1067 px. Is that intended?
   f. **Nav bar in the styleguide.** 7.2 asks for every state as drawn. I show the five item
      states and a table of the three forms; the bar at the top of the page is the live form.
      A second `.nav` on the page would put `site-nav` on two elements and stop the page
      transition (DL-25). Say if you want still specimens of the three forms.
   g. **Tokens.** Spec 1.4 lists `--ease-out` and `--ease-in`; the reference leaves them out
      and writes the curves out in the view-transition rules. Built: the tokens are defined,
      the rules are as the reference.
   h. **One-row button, disabled.** Spec 4.5 says "all `--faint`"; the reference has no rule.
      Built: text and brackets `--faint`, `cursor: not-allowed`.
   i. **Table label.** The scroll region's `aria-label` is "Table: " and the column headings.
2. **For the brief, when routing:** `npm run gate` exists as a name but passes only after the
   tooling lane lands; I will say so in the next entry.

## 2026-12-17 15:30 · Phase 2 · hero ready for the owner: the hero, the amended spec and one styled stub are in; early Lighthouse passes

**Done:** commits `449ff39` to `1fb88ae`. Every number below was measured at `1fb88ae`.
- **Amended spec ported** (UI Lead's `7bf0f46`). `src/styles/global.css` was regenerated from
  the new `prototypes/proto.css`. It now differs from the reference in six marked places only:
  the font URLs; `h5`, `h6`, `dl`, `dd`; the post list's `minmax(0, 1fr)`; a titled rule that is
  a heading; `contain: layout paint` on `.art` (DL-22); `!important` on the table arrow's
  timeline (see Decisions).
- **Markup for the amendments:** `--w` on every figure; code titles cut to 23 characters and
  `…`; home copy in the owner's voice; the home page shows at most 3 posts and 4 projects, then
  `All posts →` / `All projects →`, and leaves an empty section out; stubs and empty lists say
  "Nothing here yet."; standalone links (`.solo`, `ul.posts a`); the overlay switch is the real
  checkbox of spec 1.7; the styleguide has Worst case (the 30-column block), Motion and Hero
  sections, link, checkbox and box-link specimens, and a table that scrolls.
- **Three inline scripts.** `src/scripts/intro-session.js` (head, home only, left out in
  `astro dev`) and `src/scripts/reveal.js` (end of body, home and styleguide) are the spec's
  text, character for character; `src/scripts/scripts.test.mjs` fails if either drifts from
  `docs/design/spec.md`. The hero script is the third.
- **DL-20, hero in two parts.** `src/hero/core.ts` is pure: no DOM, no clock, no
  `Math.random`; times and positions are handed in. `src/hero/shell.ts` owns the element, the
  clock and the events. `src/hero/plugin.mjs` bundles both with Rolldown (already in the tree
  under Vite 8) into one minified classic script, offered as `virtual:hero-script`, and
  `src/pages/index.astro` inlines it as the last child of the hero section. Its first
  statements are spec 6.3's calls in spec 6.3's order; `data-live` holds the path.
- **DL-21:** the six tunable numbers are named constants at the top of `core.ts`
  (`ASSEMBLE_MS`, `GLYPHS`, `POINTER_RADIUS_PX`, `HALF_LIFE_MS`, `HOP_INTERVAL_MS`, `HOP_CAP`).
  Marks `hero:live` and `hero:rest`.
- **DL-22:** the cell loop runs in the frame callback from the last pointer position; the
  art's place and cell size are measured once, when input first needs them, and again after a
  resize; `.art` has `contain: layout paint`.
- **DL-23:** `src/hero/hero.test.mjs`, 19 tests on the core, both forms.
- **DL-24, DL-25:** `scripts/browser-check.mjs` (`npm run check:browser`), Chromium. In the
  working tree, not committed: it uses a helper the tooling lane has not handed back yet.
- **Tooling, first half** (`449ff39`, `1fb88ae`): source guard (DL-9) in `npm test`; build
  guard `npm run guard` (DL-10), which now also requires `--w` to equal the image's width;
  `npm run check:live` (DL-17). The two workflows (DL-18, DL-19) are written and held back
  until the measurement scripts they call are committed.

**State:** the home page has the hero and all four motion types; about, projects, blog and
contact are styled stubs; the post, the 404 page and the styleguide are styled. `main` at
`1fb88ae` is deployable with the workflow as it stands: I rehearsed its command there (below).
Not done: `npm run shots` in its new modes, the two workflows, `npm run gate` as CI's command.
The second tooling agent is still at work on DL-11 to DL-16.

**Checks:**
- `npm run check`: 0 errors, 0 warnings, 0 hints (73 files). `npm run build`: 8 pages.
  `npm test`: 198 of 198 in the working tree (160 at `1fb88ae`).
- **Clean Node 22.24.0 rehearsal of the workflow's command at `1fb88ae`**
  (`npm run check && npm test && npm run build && npm run size`): exit 0; `dist/version.json`
  carries the commit; `npm run guard` on that build: PASS, 5 checks.
- **DL-27, `npm run lighthouse`** (13.9.0, mobile, 3 runs), with the hero in:
  - home: performance 100 (100, 100, 100), accessibility 100, layout shift 0, FCP 647 ms;
  - styleguide: performance 100 (100, 100, 100), accessibility 100, layout shift 0, FCP 704 ms.
- **`npm run size`:** every script 3,542 B gzipped of 10,000. Without the prefetch script
  2,460 B of 2,500: **hero 1,938 B**, head script 174 B, reveal script 348 B.
- **DL-24, `npm run check:browser`, PASS**, Chromium 160, at 1440 and 360 px:
  - first visit: path `intro`, 21 and 20 writes to `textContent`, then the resting text and
    no further write;
  - under the pointer: 13 writes while moving, shortest gap 33 ms, then rest and silence;
  - hero scrolled off screen, and tab hidden: the loop stops and the resting text is back,
    0 writes in the next 500 ms;
  - second visit in the tab: path `session`, 0 writes; reduced motion: path `reduced`,
    0 writes, also under the pointer; JavaScript off: the wordmark is there;
  - idle, with the 6 s wait shortened to 150 ms for the check: 3 hops and then none in the
    time for 6; crossing 46.875rem: the narrow form shows at rest, no assemble.
  - Control, in a scratch copy: with `seen` and `doc.hidden` taken out of the shell's rule the
    check fails in 7 places; with the cap taken out of the core two unit tests fail.
- **DL-25, same run, PASS:** one rendered `site-nav` on each of 8 routes at each nav form
  (320, 400, 1440 px); home to about and back runs a view transition that finishes, in 303
  to 324 ms; with reduced motion the same navigation runs none.
- **First second (spec 5.7), one run each, read from the page's own marks:** Chromium:
  `hero:live` 25 and 28 ms before FCP, `hero:rest` 665 and 662 ms after FCP (budget 800).
  Firefox 162: `hero:live` 76 and 79 ms before FCP, `hero:rest` 657 and 596 ms after FCP.
  The tagline's time is the reference's CSS, unchanged. The scripted measurement with the
  budget table is DL-14, still to come.
- **Grid audit** with the tooling lane's new `shots` (working tree): 32 pages (8 routes at
  320, 360, 768, 1440 px), 1,904 boxes, 0 off the grid, focused skip link on the grid,
  overlay drawn by the site, Chromium 160. My own copy of the audit also gives 0 at 390 and
  412 px and in Firefox 162 at 320, 360, 768 and 1440 px.

**Decisions:**
- **The table arrow needed `!important`, because of the build.** Lightning CSS 1.33, which
  Vite 8 minifies with, folds `animation-timeline` into the `animation` shorthand. Chromium
  and Firefox reject that shorthand, so the arrow of spec 4.7 never showed on the built site
  although the source was right. `!important` on the timeline stops the fold and changes
  nothing else. `npm run check:browser` now checks the arrow on the built styleguide: it
  failed before the fix and passes after.
- **`npm run build` is `astro build --force`.** Astro keeps rendered Markdown in a cache that
  a change to a Markdown plugin does not clear; the build guard caught a stale figure without
  `--w`. CI always starts clean, so this only makes a local build equal to CI's.
- **The hop frames are held as the columns of one raised b**, cut from the hop art at build
  time (156 bytes instead of both whole frames). `hero.test.mjs` proves against the four art
  files that the hop art differs from the resting art only in the b columns of spec 6.7.
- **The assemble's noise is a seeded hash, not `Math.random`**, so a frame depends only on
  the state and the time, and the tests can assert on exact frames.
- **A tab that is hidden when the page loads gets no assemble**: the wordmark is at rest when
  the tab is first shown (spec 6.3: an assemble cut short is over).
- **"Off screen" is the hero section**, which is what `pointermove` is bound to as well.
- The styleguide's Hero section shows the wordmark and the 404 digits without `data-hero`,
  so no script touches them and the build guard's count of `pre.art` on the home page holds.

**Next:** take the second tooling agent's work (DL-11 to DL-16), put spec 5.7's budget into
DL-14's table, run `npm run shots` in Chromium and Firefox at six widths, font-blocked and in
motion mode, commit the workflows, then the Phase 2 "done when" list. Hero tuning when the
owner answers.

**Requests for Master:**
1. **hero ready for the owner.** Home with the hero, the styled stubs and DL-27 are in at
   `1fb88ae`. To replay the intro on the live site: add `?intro=1` to the home URL, or open a
   new tab.
2. **For the owner's four questions, what each number is** (all in `src/hero/core.ts` and the
   CSS): assemble 700 ms; typing one character every 1/30 s (967 ms for the line); pointer
   radius 70 px with a 220 ms half-life; hop every 6 s, three times. The spec's budget is
   wordmark at rest within 800 ms and tagline within 1,000 ms of first paint, so a slower
   intro needs spec 5.7 changed first.
3. **Script budget (spec 6.3) is 98.4 % used:** 2,460 of 2,500 B. Tuning numbers costs
   nothing; a new behaviour in the hero would need the budget raised, as UI Lead foresaw.
4. **For UI Lead:** the build's CSS minifier breaks any `animation` plus `animation-timeline`
   pair (Decisions). The reference is unaffected; the site needs the `!important` kept.
5. **`CLAUDE.md`, later:** `npm run check:browser`, `npm run guard`, `npm run check:live`
   and `npm run gate` exist or are about to. I will give the final list with the tooling
   entry.

## 2026-12-17 15:33 · Phase 2 · found after "hero ready": the pointer effect does not read as the spec intends, a spec conflict for UI Lead

**Done:** nothing changed in the build. This entry is a finding, at `1fb88ae`.

**State:** the hero does what spec 6.4 to 6.7 say, cell for cell (unit tests and browser check
pass). But two rules of the spec work against each other on screen:
- Spec 6.1 puts the seam guard on every `.art`: each glyph is painted again 1 px away in all
  eight directions.
- Spec 6.5 and 6.6 draw a cell with energy as `░`, `▒` or `▓`, so that "the wordmark thins out
  under the pointer". Those three glyphs are patterns of dots about 1 px apart. Painted again
  1 px away in every direction, each becomes a solid block.
- **Result on the built site:** under the pointer and in the ripple, `█` cells do not change
  at all, and half-block cells (`▀`, `▄`) turn into full solid cells. The wordmark gets
  fatter where the spec means it to get thinner. The assemble (6.4) is less affected: its
  noise reads as solid and half blocks, which still looks like noise.
- The prototype could not show this: it has no hero script.

**Checks:** pictures, in `reports/evidence/` of this working tree (git-ignored, so local only):
- `hero-shades-with-and-without-seam-guard.png`: `█ ░ ▒ ▓` in a `pre.art` (first row: four
  identical solid blocks) and in a plain `pre` (second row: three dot patterns), Chromium
  160 at 1x enlarged 3 times, then the same at 2x.
- `hero-pointer-ripple-hop.png`: the home page's wordmark with the pointer on it, 260 ms
  after a tap, and in mid hop. The hop is as specified.
- `hero-assemble-filmstrip.png`: the assemble at 60, 250, 450, 700 and 1,100 ms.
To see it live: move the pointer over the wordmark on the home page.

**Decisions:** I built the spec as written and changed nothing, because the remedy is a
design choice.

**Next:** unchanged from the entry above.

**Requests for Master:**
1. **For UI Lead, before or with the owner's hero checkpoint**, since "the pointer effect" is
   one of the owner's four questions and today it shows the opposite of the intent. Two
   remedies that I can build in minutes, either of which needs spec 6.5 or 6.1 amended:
   a. **Glyphs that survive the guard.** Thin a cell with solid quarter and half blocks
      instead of dot patterns, for example `▙` then `▚` then `▘` as energy rises. All
      32 block elements are in the font. Costs a few bytes of the script budget (2,460 of
      2,500 B used).
   b. **Lift the guard while the wordmark moves.** The shell marks the `pre` while its loop
      runs and one CSS rule drops `text-shadow` for that time. The dot patterns then show as
      drawn. At fractional pixel ratios a hairline could show between rows during motion
      only; at rest the guard is back.
2. Until UI Lead answers, the owner should be told that the pointer and tap effect is known
   to be wrong, so the checkpoint can still settle assemble speed, typing speed and the hop.

## 2026-12-17 15:52 · Phase 2 · tooling lane done: gate, guards, shots in every mode, both workflows; my side of "done when" is met except UI Lead's review

**Done:** commits `b5cb1f9`, `e5fc1e3`. Numbers below were measured at `b5cb1f9`; `e5fc1e3`
changes only the manual workflow.
- **DL-8:** `npm run gate` is check, tests, build, size, guard. The deploy workflow calls it.
- **DL-11:** every script takes `--dist <dir>`, ends with exit 2 on an unknown flag or a
  missing build, exit 3 when it could not measure, and names the first browser launch error
  as the cause (`scripts/lib/args.mjs`, `scripts/lib/browser.mjs`).
- **DL-12:** `npm run shots` flags `--browser`, `--width`, `--route`, `--dist`, `--out`,
  `--dpr`, `--no-screenshots`, `--block-fonts`, `--motion`. Six widths. Per page it also
  focuses the skip link with Tab and requires it on the grid. A page that draws no overlay
  for `body.show-grid` fails. The PASS line names the engine and version.
- **DL-13:** `--block-fonts` aborts every woff2 request, checks no web font loaded, names the
  fallback face that rendered, and runs the same audit.
- **DL-14, DL-15:** `--motion` loads the home page unthrottled, throttled (Chromium only:
  562.5 ms latency, 1.47 Mbit/s, CPU 4x slower) and with the page's scripts blocked, and
  asserts the table at the top of `scripts/lib/motion-budget.mjs`, which is spec 5.7, 5.3 and
  6.2: wordmark visible 100 ms and at rest 800 ms after first paint, tagline 1,000 ms,
  failsafe 601 ms, four blinks of 1,000 ms over within 5,000 ms. It prints whether the intro
  played or was skipped by the late rule and saves a filmstrip. Then, at every width and at
  640 and 1,000 px tall, it scrolls a viewport at a time and requires everything in view at
  full opacity and on the grid once every animation has finished.
- **DL-16:** `npm run size` also fails above 2,500 B for the scripts without Astro's prefetch
  script, which it tells by the `data-astro-prefetch` attribute it reads.
- **DL-18:** `.github/workflows/deploy.yml`: build job runs `npm run gate`; a `grid` job
  installs Playwright Chromium and runs `npm run shots -- --no-screenshots --width
  320,360,768,1440`; deploy needs both; `pages: write` and `id-token: write` on the deploy
  job only; `prototypes/**` is no longer ignored.
- **DL-19:** `.github/workflows/cross-platform.yml`, manual only, `contents: read`: grid
  audit with screenshots and a font-blocked run on `macos-latest` in WebKit (1x and 2x) and
  on `windows-latest` in Chromium at 1, 1.25 and 1.5; motion mode in WebKit on macOS; UI
  Lead's seam tools on both systems; screenshots uploaded.
- **Added to `npm run check:browser`:** every route is pixel for pixel the same with
  JavaScript off as with it on, with reduced motion on; the table arrow on the built
  styleguide.

**State:** on my side every line of "Phase 2 is done when" is met at `b5cb1f9`, bar the last:
UI Lead has not reviewed the build yet, so there are no discrepancies to close. One known
spec conflict is open (the entry above: the pointer effect and the seam guard).

**Checks:** all at `b5cb1f9`, Node 24.18.1 unless said.
- **`npm run gate`: exit 0.** `astro check` 0 errors, 0 warnings, 0 hints (74 files); 198 of
  198 tests; 8 pages; size PASS; guard PASS, 5 checks.
- **Clean Node 22.24.0 / npm 10.9.9 rehearsal of both jobs of the new workflow**, from
  `git archive` with `npm ci`: `npm run gate` exit 0 (198 tests), then the grid job's
  command exit 0. `dist/version.json` carried the commit.
- **`npm run shots`:**
  - Chromium 160.0.8195.19: 48 pages (8 routes at 320, 360, 390, 412, 768, 1440 px), 2,856
    boxes, 0 off grid, focused skip link on the grid, overlay drawn by the site;
  - Firefox 162.0: 48 pages, 2,832 boxes, 0 off grid (Firefox counts a `button` drawn inline
    as inline, as spec 1.7 notes);
  - `--block-fonts`, both engines, six widths: PASS on `WF Fallback DejaVu` (DejaVu Sans
    Mono), both woff2 requests aborted;
  - `--motion`, Chromium: PASS. Home page, `hero:rest` after first paint: 669 ms (360 px) and
    675 ms (1440 px) unthrottled, 663 ms and 585 ms throttled, budget 800. Tagline readable
    950 to 962 ms, budget 1,000. `hero:live` 23 to 156 ms before first paint. Scripts
    blocked: failsafe ends at 601 ms and the wordmark is at opacity 1. At rest: 267 scroll
    stops, 9,345 elements checked, 0 failed;
  - `--motion`, Firefox (cannot throttle): PASS. `hero:rest` 693 and 668 ms after first
    paint; tagline 857 to 943 ms; at rest 267 stops, 9,343 elements, 0 failed.
- **`npm run lighthouse`** (13.9.0, mobile, 3 runs): home performance 100 (100, 100, 100),
  accessibility 100, layout shift 0, FCP 652 ms; styleguide performance 100 (100, 100, 100),
  accessibility 100, layout shift 0, FCP 603 ms.
- **`npm run size`:** 3,542 B of 10,000; 2,460 B of 2,500 without the prefetch script
  (hero 1,938, head script 174, reveal script 348).
- **`npm run check:browser`: PASS.** Page transitions and hero as in the entry of 15:30;
  16 of 16 pages identical with JavaScript off; 2 tables that scroll show the arrow until
  their end and 1 that fits never shows it.
- **`npm run check:live`** against a local copy of GitHub Pages' behaviour (the scripts' own
  server, which answers unknown URLs with `404.html` and status 404): PASS with the built
  commit; exit 1 with a wrong `--sha`; exit 2 for a URL without the base path.
- **Build guard, my own breakages on a copy of the real build:** one byte added to a font,
  trailing spaces stripped from the art, `--ar` swapped, a Google Fonts link added, and
  `404.html` removed each fail with the file, expected, actual and likely cause.
- `npm audit`: unchanged, 4 moderate, the `css-what` / `svgo` chain.

**Not tested:**
- **Neither workflow has run on GitHub.** The new `grid` job installs a browser on the
  runner for the first time.
- **WebKit, in any mode, on this machine:** Playwright's WebKit does not start here (missing
  system libraries). The WebKit code paths in `shots` have never run; the cross-platform
  workflow is their first run.
- `npm run check:live` against the live site: it needs a deploy that carries
  `version.json`.
- macOS and Windows. Node 22 only through the rehearsal above.

**Decisions:**
- **The audit lets a box inside a pressed button sit 1 px low with it.** With motion on,
  `.scramble` is an inline-block (spec 5.4), so the label of the styleguide's "active"
  button is a box, 1 px low. Spec 1.7 names only the button. Without this the at-rest check
  fails on that specimen at every width.
- **The throttled row of the budget stays in.** On the site it measured 585 and 663 ms
  against 800.
- **Motion mode is its own mode**: it does not also run the reduced-motion audit, and
  without `--width` it takes the budget and filmstrip at 360 and 1440 px and the at-rest
  check at all six.
- The at-rest check reads the opacity of elements, not of pseudo-elements, so the
  scramble's stand-ins and the table arrow are outside it; the arrow has its own check.
- **Not in CI:** `npm run check:browser`, the Firefox, font-blocked and motion runs, and
  Lighthouse. The brief puts the gate and the Chromium grid audit there. Master runs the
  rest in Phase 3.

**Next:** wait for UI Lead's numbered discrepancies and the answer on the pointer effect;
fix and answer each by number. Hero tuning when the owner answers.

**Requests for Master:**
1. **Verify and push.** The first push with `b5cb1f9` or later runs the new deploy workflow
   for the first time. Then `npm run build && npm run check:live --
   https://wobbblefoot.github.io/personal-website-v2`.
2. **`CLAUDE.md`, Commands:** the gate line can be `npm run gate`. New: `npm run guard`
   (after a build), `npm run check:browser` (after a build), `npm run check:live -- <url>`.
   `npm run shots` now audits six widths and takes `--browser`, `--block-fonts`, `--motion`,
   `--no-screenshots`; Firefox needs `npx playwright install firefox` once. `npm run build`
   is `astro build --force`. For UI Lead and Master: `npx astro build --force --outDir <dir>`
   and `--dist <dir>` on any script.
3. **Run "Cross-platform grid and seams" by hand after the push** (Actions tab). A red job
   there is a finding, not a broken deploy.
4. **For UI Lead, a gap in spec 2.3:** it says the cross-platform workflow runs the join and
   seam test in WebKit on macOS. `prototypes/tools/font-test.mjs` drives Chromium and
   Firefox only and takes no engine, and `font-test-webkit.py` needs WebKitGTK on Linux. So
   the workflow's seam job measures Chromium and Firefox as macOS and Windows draw them,
   says so in a warning, and takes WebKit screenshots of the built site at 1x and 2x for
   people to look at. To measure WebKit seams, `font-test.mjs` needs an engine argument.
   Also from reading the tools: `seam-sheet.py` line 39 raises `KeyError` when a run lacks
   `plain` or `treated`; `axe-targets.mjs` resolves `axe-core`, which is in the tree only
   through Lighthouse; `requirements.txt` installs fonttools and brotli, which the seam job
   does not need. None of these was run on Windows or macOS.
5. **For UI Lead to confirm:** the pressed-button allowance above, and that motion mode in
   WebKit on macOS (your request 4) is now a step of the cross-platform workflow.
6. **Phase 3 note for the brief:** when the source guard is retired, the originals to repoint
   are `FONTS_FROM` and `ART_FROM` at the top of `scripts/guard.mjs`, the exact counts in
   `scripts/lib/build-guard.mjs`, and the fixtures of `scripts/guard.test.mjs` and
   `scripts/check-live.test.mjs`, which read `prototypes/`.

## 2026-12-17 18:47 · Phase 2 · DL-30 to DL-33 done and ready for Master: the WebKit findings explained, the pointer effect in quarter blocks, the stub line, the tool changes

**Done:** three commits: `550858c` (hero, DL-31), `330fcaa` (stub line, DL-32), `94456f2` (tools,
DL-30 and DL-33). Every number below was measured at `94456f2`, except those that name run
50157939412, which ran on `532aca6`.

**DL-30, the three findings of run 50157939412**

1. **Wordmark slow in WebKit at 360 px: a cold first load. The assemble does not depend on
   frame count.** Evidence:
   - **The same job, the same width, a later load.** The filmstrip of that job is the third
     load at 360 px in the same browser (artifact `grid-macos-latest-webkit-1x`,
     `motion/home.360.film-*.webkit.png`, taken 72, 252, 506, 1,004 and 1,505 ms after
     navigation start). I looked at it: at 506 ms the left of the wordmark has settled and
     the right is noise, as a 700 ms sweep from left to right should be; at 1,004 ms it is at
     rest. The 1440 px load of that job put `hero:rest` 731 ms after first paint (the brief's
     755 ms is `hero:live` to `hero:rest`).
   - **The script runs on a clock.** The core takes a time and returns a frame
     (`src/hero/core.ts`, `frame(now)`); nothing counts frames. New unit test: with a frame
     every 8, 17, 33, 67, 100, 250, 699 and 1,300 ms, the first frame at or after 700 ms is
     the resting text. New browser check in Chromium, with animation frames thinned in the
     page: at 1 frame in 2 (30 a second) the wordmark rests 701 ms after its first frame, at
     1 in 4 (15 a second) 735 ms. **So a phone at half the frame rate finishes at 700 ms plus
     at most one of its frames.**
   - **WebKit itself, short of frames.** WebKitGTK 2.54.5 is installed here; on its display
     without a screen a first load gets about one frame a second. In three first loads the
     page got two frames between `hero:live` and `hero:rest` (at 96 and 1,336 ms; 79 and 870;
     85 and 1,431) and `hero:rest` fell on the second (1,337, 871, 1,431 ms). Two frames and
     the wordmark is at rest: that is a clock. A count of frames would have left noise.
   - **What the slow load's own numbers allow.** First paint 157 ms, `hero:rest` 1,449 ms.
     Given frames from the first paint on, the script rests by about 157 + 700 + 50 ms. So
     that load was given no frame for at least 540 ms, at its start or near its end.
   - **Not measured:** the frame times of that load itself. The script records them now.
2. **"tw-cover end ... measured nothing": the measurement was wrong, the page is right.**
   - WebKit did not report a first contentful paint. In that job it is missing in 11 of 18
     loads: both loads of the home page with scripts blocked, and about, blog, projects and
     404 at both widths, and contact at 360 px. The row counts from that entry, so it had
     nothing to count from.
   - The animation ran as specified in those loads: at 360 px `tw-cover` started 64 ms and
     ended 1,030.7 ms after navigation start, 966.7 ms, and the failsafe ended at 601 ms with
     the wordmark at opacity 1.
   - Reproduced in WebKitGTK 2.54.5 with the same URL loaded twice: `/about/` gave no paint
     entry in one load and one at 63 ms in the next; the home page with scripts blocked gave
     none, then one at 68 ms; the styleguide gave none. **Why WebKit leaves it out is not
     established.** I read `Document::enqueuePaintTimingEntryIfNeeded` in WebKit's source and
     could not tie one of its conditions to these loads.
3. **Skip link and Tab in WebKit:** the fallback stays as it is. No change.

**What changed for DL-30** (`scripts/lib/motion.mjs`, `scripts/lib/motion-budget.mjs`):
- Motion mode keeps the time of every animation frame. For the home page it prints how many
  came between `hero:live` and `hero:rest` and the longest wait for one. When the wordmark
  rests late it prints why: frames were held back, the page, or a script that went live late.
- **One warm-up load** comes before the judged loads and is printed with the same lines,
  marked "not judged". Every judged load still starts in a fresh context with nothing cached.
- **When the engine reports no first contentful paint, the start of the page's first
  animation stands in**, and each line counted from it says so. In loads that did report the
  entry, the first animation started 11 to 29 ms before it in Chromium and 35 to 164 ms
  before it in Firefox (12 loads each, measured here while other checks ran), and 33 and 64 ms
  before it in WebKit on macOS (4 loads of the run). It was never after it, so a time counted
  from the stand-in is slightly long, never short.

**DL-31, pointer and tap effect (spec 6.5, 6.6).** `src/hero/core.ts` holds the 16-character
string and the four masks as the spec writes them; the levels start at an energy of 0.10, 0.33
and 0.66; a tap's ring draws with the same table. The assemble's glyph set is unchanged.
- **Bytes, gzipped:** hero script 1,994 B (was 1,938), head script 174, reveal script 348:
  **2,516 B of 3,000.** With Astro's prefetch script 3,598 B of 10,000. `npm run size` now
  fails above 3,000 B.
- I looked at the built home page with the pointer on the wordmark, Chromium at 1440 px (1x)
  and 360 px (2x): the letters under the pointer break into small blocks and get lighter.
  Nothing gets fatter.

**DL-32, stub line.** "Under construction." is one constant, `src/lib/copy.ts`, used by
`Stub.astro`, by `PostList.astro` for an empty list and by the styleguide's worst-case block.
Built: about, projects, contact and the styleguide carry it; the blog index has a post, so it
shows the list. "Nothing here yet." is gone from `src/` and `dist/`.

**DL-33, tool changes.**
- `axe-core` `^4.14.1` is in `devDependencies`: the version Lighthouse already brought, so the
  lockfile gains one line.
- `.github/workflows/cross-platform.yml`, macOS seam job: installs WebKit and runs
  `node prototypes/tools/font-test.mjs prototypes <dir> --engine webkit` before
  `analyze-joins.py`, which reads the new `font-test.geometry.playwright-webkit.json` with the
  others. The fixed "not measured" warning is gone. A warning now appears only if the WebKit
  step fails; that step may fail without failing the job, so Chromium and Firefox are still
  measured. The step that installs `requirements.txt` is named "Install Pillow".
- **Pressed button (spec 1.7):** the audit already let every box inside a pressed button sit
  1 px low. Only its comment changed.
- **Font-blocked audit (spec 2.4):** a box may be 0.25 px from its column; rows and heights
  stay at 0.05 px. In every mode the cell must be within 0.01 px of 0.625 em (10 px at 16 px),
  which fails the page otherwise. Checked with planted boxes in Chromium: 0.17 and 0.24 px off
  the column pass on the fallback and fail with the web font; 0.3 px fails both; 0.17 px off
  the row fails both; a cell 0.013 px off fails.

**State:** DL-30 to DL-33 are complete and nothing is half-done. None of it is deployed: the
live site is at `1a2dec7`, which serves the same pages as `e2dfd1f`. To see the effect
locally: `npm run build && npm run preview`, then move the pointer over the wordmark.

**Checks:** at `94456f2`, Node 24.18.1 unless said.
- **`npm run gate`: exit 0.** `astro check` 0 errors, 0 warnings, 0 hints (78 files); 203 of
  203 tests (5 new); 8 pages; size PASS; guard PASS, 5 checks.
- **Clean rehearsal of both jobs of the deploy workflow**, from `git archive 94456f2` with
  `npm ci` on Node 22.24.0 and npm 10.9.9: `npm run gate` exit 0 (203 tests); the grid job's
  command exit 0 (32 pages, 1,904 boxes, 0 off the grid). `dist/version.json` held `94456f2`.
  This run had none of UI Lead's uncommitted `prototypes/` files.
- **`npm run shots`:** Chromium 160.0.8195.19: 48 pages, 2,856 boxes, 0 off the grid.
  Firefox 162.0: 48 pages, 2,832 boxes, 0 off the grid. `--block-fonts` in both: PASS on
  `WF Fallback DejaVu`, both woff2 requests aborted.
- **`npm run shots -- --motion`, Chromium: PASS.** `hero:rest` after first paint: 674 ms
  (360 px) and 616 ms (1440 px) unthrottled, 570 and 646 ms throttled, 632 ms in the warm-up;
  budget 800. Tagline readable 932 to 956 ms after first paint; budget 1,000. 42 and 41
  frames per assemble unthrottled, longest wait 33 ms. Scripts blocked: failsafe ends at
  601 ms, opacity 1. At rest: 267 scroll stops, 9,345 elements, 0 failed.
- **`--motion`, Firefox: PASS.** `hero:rest` 658 ms (360 px), 672 ms (1440 px), 678 ms in the
  warm-up; tagline 914 to 944 ms; at rest 267 stops, 9,343 elements, 0 failed.
- **`npm run check:browser`: PASS.** New lines: under the pointer 34 frames at 1440 px and 29
  at 360 px, every changed cell lost quarters and none gained one (`█` to `▙`, `▚`, `▘`;
  `▀` to `▘`; `▄` to `▗` and to a space), no shade character; the two slow-screen results
  above. The rest as in the entry of 15:52.
- **`npm run lighthouse`** (13.9.0, mobile, 3 runs): home performance 100 (100, 100, 100),
  accessibility 100, layout shift 0, FCP 652 ms; styleguide 100 (100, 100, 100), 100, 0, FCP
  603 ms.
- The full `shots`, `check:browser` and Lighthouse runs were on the tree just before a last
  change to the wording of two messages and two comments in `motion-budget.mjs`. After it I
  re-ran `npm run check`, `npm test` and motion mode on the home page at 360 px: all pass.

**Not tested:**
- **Nothing in this entry has run in WebKit on macOS or in any browser on Windows:** the
  warm-up, the frame log, the stand-in for a missing paint entry, the fallback limits on Menlo
  and Consolas, and the WebKit seam step. The workflow file parses as YAML; it has not run.
  Playwright's WebKit does not start on this machine.
- The stand-in has never been used on a real load: Chromium and Firefox always report the
  entry. Unit tests cover it, with the numbers of the macOS run.
- The pointer and tap effect in Firefox and WebKit, and a tap on a real phone. The unit tests
  and Chromium cover it here.
- WebKitGTK is not Safari; its results above show how the script behaves when frames are
  scarce and that the paint entry is unreliable, not what a Mac draws.

**Decisions:**
- **A wordmark that is late because frames were held back still fails its row.** The reader
  saw it late. The new note says whose time it was, so nobody has to guess.
- **The warm-up is in every engine**, not WebKit alone: one rule, and it costs one load of
  about 5.5 s. It is printed, so a slow first load can still be read.
- **No change to the hero for held-back frames.** A timer could mark `hero:rest` on time, but
  the reader sees the wordmark at the next frame either way, so it would only improve the
  number.
- **The stand-in is the start of the first animation, not the first animation frame.** I
  built the first-frame version first: it is up to 104 ms before the paint in Chromium, which
  would fail a good load.
- **The cell check runs in every mode**, with the 0.01 px of spec 2.4. With the web font the
  cell printed as 10 px (to 0.001 px) here and in run 50157939412: WebKit on macOS, Chromium
  on Windows at 1, 1.25 and 1.5.
- **The audit does not check a box's width**, with either font, and neither does UI Lead's
  `shots.mjs`. The brief's "column and width" is met for the column; DL-34 adds the width
  check and will use the same 0.25 px on a fallback font.
- **The WebKit seam step may fail without failing the job**, so a WebKit that does not start
  does not cost the Chromium and Firefox numbers.

**Next:** DL-34, when UI Lead's log has the entry "wide-screen layout in the spec". Its last
entry is still 16:45, so nothing is built for it. Then UI Lead's numbered discrepancies.

**Requests for Master:**
1. **Ready for Master: verify and push `550858c`, `330fcaa`, `94456f2`.** After the deploy,
   `npm run build && npm run check:live -- https://wobbblefoot.github.io/personal-website-v2`.
   Then the pointer and tap question can go to the owner.
2. **Run "Cross-platform grid and seams" again after the push.** What to read:
   - WebKit motion step: the warm-up block and the "animation frames" notes show whether the
     first load is again the slow one. If a judged load fails, its "why hero:rest was late"
     note names the cause.
   - Both font-blocked steps should now pass on Menlo and on Consolas.
   - macOS seam job: WebKit numbers at 1, 2 and 3x, or the warning that it did not run.
3. **`CLAUDE.md`, Commands:** `npm run size` fails above 3,000 B without the prefetch script
   (was 2,500). `--motion` runs one warm-up load first. `--block-fonts` allows a box 0.25 px
   from its column. In my brief, DL-16 still says 2.5 KB.
4. **For UI Lead:**
   - Spec 5.7 counts from first contentful paint, and WebKit does not always report one.
     Motion mode then counts from the start of the page's first animation. Confirm or correct.
   - Spec 2.4 gives the fallback limit for a box's column. Please confirm that the same
     0.25 px is meant for a box's width, which the audit will check from DL-34.
   - The pointer effect is built as spec 6.5 says; `prototypes/pointer-test.html` can be held
     against the built page in the review.

## 2026-12-17 19:15 · Phase 2 · DL-34 part A ready for Master: the sheet of 146 columns is built and its audit passes at the new widths

**Done:** commits `770ab36` (layout) and `1876651` (tooling). Built from the spec as UI Lead
committed it in `9de9f59` (1.1, 1.2, 1.7, 2.4, 4.13, 7.1 to 7.5) and the last part of
`prototypes/proto.css`. The spec had landed before I wrote any CSS, so there is nothing left
to correct against it: the sheet starts at 1500 px.
- **Layout** (`src/styles/global.css`, new part "1.2 Wide screens", in the reference's place
  and order): the sheet of 146 columns from `93.75rem`; `main.cols` two by two; a post's
  `article.flow` in two columns; the cell of 15 x 33 px from `140rem`.
- `src/layouts/Base.astro` has a `cols` prop; the home page and the styleguide set it. The
  styleguide's Hero section carries `across`.
- **Contents block** (`src/pages/blog/[...id].astro`): the `nav.toc` of spec 4.13, first in
  the article, one entry for each `h2` from the headings Astro's `render()` returns, left out
  with fewer than two. The sample post has seven.
- **One difference from the reference, until part B:** the two rules that swap the wordmark
  on the sheet (`.art-xl`, `.art-wide`) are not in yet. The sheet shows the wide wordmark,
  73 columns, at its left.
- **Audit** (`scripts/lib/grid-audit.mjs`, `scripts/screenshots.mjs`): every box must be whole
  columns wide; the four sheet checks of spec 1.7 run on every page at every width; the
  fallback limits are parts of the cell (a fortieth for a column; that or 0.2 % for a width;
  a thousandth for the cell), so they hold at both cells.
- **Workflows:** the deploy workflow's grid job audits 320, 360, 768, 1440, 1920 and 2560 px.
  Both seam jobs of the cross-platform workflow run `font-test.mjs ... --wide` before
  `analyze-joins.py`.

**State:** part A is complete and can be deployed. Part B (the double-size wordmark, the hero
script, the guards, motion mode at 1920 and 2560 px) and DL-35 are in my working tree,
uncommitted, and not part of this entry. To see part A: `npm run build && npm run preview` in
a window 1500 px wide or more.

**Checks:** at `1876651`, Node 24.18.1.
- **`npm run gate`: exit 0.** `astro check` 0 errors, 0 warnings, 0 hints; 203 of 203 tests;
  8 pages; size PASS (2,516 B of 3,000); guard PASS, 5 checks.
- **`npm run shots`, twelve widths, Chromium 160.0.8195.19:** 96 pages, 5,762 boxes, 0 off
  the grid, 0 sheet checks failed. **Firefox 162.0:** 96 pages, 5,714 boxes, 0 and 0.
  **`--block-fonts`, both engines:** the same counts, 0 and 0, on `WF Fallback DejaVu` at
  both cells.
- **Below 1500 px nothing changed.** Every route at 320, 360, 390, 412, 768, 1440 and 1499 px,
  full page, against a build of `src/` as it was at `fa15223`: 56 of 56 screenshots identical
  byte for byte, in Chromium and in Firefox.
- **The new checks catch what they are for.** The sample post broken twelve ways, one at a
  time (sheet 145 wide, the larger cell missing, half a gutter, sideways scroll, a code block
  left in the text, a figure 60 wide, an `h2` that does not clear, one with one row of
  padding, the contents block hidden on the sheet, shown below it, sticky, and a box 71.5
  columns wide): each was reported, and the unbroken page was not.
- I looked at the home page and the sample post at 1920 px with the overlay: sections two by
  two; the contents block on the title's row; the table, the code block and the figures in
  the right column, each on the row where it comes in the text.
- **Still running on this build as I write:** `npm run check:browser`, motion mode in both
  engines, Lighthouse. Their results come in my next entry. Part A does not change the hero
  or anything below 1500 px.

**Not tested:** WebKit; macOS and Windows; Menlo and Consolas at either cell; a real screen
of 1920 or 2560 px; neither workflow edit has run.

**Decisions:**
- **Motion mode's at-rest check leaves out 1499 and 2239 px** by default. It scrolls every
  page at two heights, and those two widths show the layouts of 1440 and 1920 px.
- **The audit screenshots every width it audits**, not 1920 and 2560 px alone: 96 files.
- **A wide capture that fails in a seam job fails the job**, and the steps after it still
  measure what was captured before.

**Changed defaults, for `CLAUDE.md`:**
- `npm run shots` audits 320, 360, 390, 412, 768, 1440, 1499, 1500, 1920, 2239, 2240 and
  2560 px, checks widths as well as positions, and fails if a page is not the column or the
  sheet of spec 1.2. No new flag.
- The cell sentence, as UI Lead's request 5 gives it: 10 x 22 px, and 15 x 33 px from a
  viewport of 2240 px.

**Next:** part B and DL-35, then the full set of checks, one entry.

**Requests for Master:**
1. **Verify and push `770ab36` and `1876651`** so the owner can look at the wide layout. The
   deploy workflow's grid job runs at six widths from this push on.
2. `CLAUDE.md` as listed above.

## 2026-12-17 20:42 · Phase 2 · DL-34 part B, DL-35, DL-37 and DL-38 done; two faults found in the hero and fixed

**Done:** commits `f391053` and `e7865f2` (part B and DL-35), `28eb83e` (DL-37), `87fca30`
(DL-38). Master has pushed all four; this is the entry they were owed. Numbers name the
commit they were measured at. The machine was busy throughout (load average 6 to 22 on 8
cores, the other sessions running browsers), which matters for two results below.

**Part A, the checks that were still running at 19:15** (at `1876651`): `npm run
check:browser` PASS; motion mode PASS in Chromium and Firefox (wordmark at rest 611 to 673 ms
after first paint; at rest 427 scroll stops, 15,871 and 15,869 elements, 0 failed);
Lighthouse home 100 (100, 100, 100) and styleguide 100 (100, 100, 100), accessibility 100,
layout shift 0.

**DL-34 part B, the double-size wordmark (spec 6.1 to 6.7), at `f391053` and `e7865f2`**
- `src/art/wordmark-xl.txt` and `wordmark-xl-hop.txt`, copied from `prototypes/art/`. Three
  `pre` on the home page in the order double size, wide, narrow; the styleguide's Hero section
  holds all three. The two CSS rules I had left out in part A are in.
- Hero script: the second media query in the first statements; it listens to both; one
  object per form holds the rows of one raised b and the form's multiplier (1, 1, 2). Every
  distance is in columns of the form times the measured cell.
- Guards: the source guard's list gains the two files; the build guard expects exactly three
  `pre.art` on the home page **in the order of the markup**, and fails on another order.
- Motion mode measures the first second at 360 and 1440 px and on screens of 1920 x 1080
  and 2560 x 1440.
- **Bytes, gzipped, at `87fca30`:** hero script 2,113 B, head script 174, reveal script 348:
  **2,635 B of 3,000.** With the prefetch script 3,717 B of 10,000. (UI Lead's scratch copy
  said 2,598; mine carries the two fixes below.)

**DL-35, the subtler pointer and tap (spec 6.5, 6.6), in `f391053`:** radius 4 columns; one
quarter from an energy of 0.25, two from 0.60, never three (`KEEP = [15, 11, 9]`); half-life
120 ms. Tap: the ring grows to 8 columns in 400 ms, 2 columns wide either side, energy 0.5 on
its centre line. All doubled in the double-size form.

**Fault 1, found while building DL-35: the pointer effect was not under the pointer.**
- The script took the cell's width from the `pre`'s box divided by the art's columns, as spec
  6.3 says. The `pre` is as wide as its column and the wide and narrow forms are narrower, so
  the cell came out too wide and the effect landed to the left of the pointer. It has been so
  since the first build of the hero.
- **Measured before the fix** (Chromium, pointer on the centre of a cell): at 1440 px with
  the pointer on column 68, columns 61 to 64 changed and the cell under the pointer did not;
  at 412 px, pointer on column 27, columns 21 to 24; at 390 px, 21 to 26; at 768 px, 65 to
  69. Exact only at 320 px and on the sheet, where the `pre` is as wide as its art.
- **Fix (`f391053`):** the width comes from the text itself (a `Range` over the `pre`'s
  contents), the corner and the height from the element. After it the cell under the pointer
  changes at every width above, in Chromium and Firefox. WebKitGTK 2.54.5 gives the same
  measure: 729.9996 px for 73 columns by the text, 799.98 px by the element.
- With a radius of 7 columns this was easy to miss. With 4 it would have put the nick
  beside the pointer. `npm run check:browser` now puts the pointer on an inked cell and
  requires that cell to change, and nothing beyond the form's reach.

**DL-37, the three failures of `npm run check:browser` on `e7865f2`**
1. **Mine: "1920 px idle: 1 hops in the time for 6 (5 writes)". The site was wrong.**
   - The script started a hop from its idle timer with `performance.now()` and drew it from
     the frame's own time. A frame can carry a time a little earlier than a timer that ran
     before it. The hop's age was then negative: nothing was drawn, the hop was over, and it
     was counted against the cap. A reader saw two hops, or one, where there should be three.
   - **Measured on the build of `e7865f2`** (1440 px, six page views, 18 hops): 16 hops whose
     first frame came 11 to 16 ms after the timer were drawn; the 2 whose frame was timed
     2.8 and 0.8 ms before the timer were not.
   - **Fix (`28eb83e`):** the core takes no time but a frame's. A hop and a tap's ring start
     with the first frame after they were asked for, as the assemble does. New unit test.
2. **Master's run 3: "1440 px idle: 4 hops ... (15 writes)". The check was wrong.** 15 writes
   are three hops of five writes. The check called a gap of more than 110 ms between writes a
   new hop, and inside one hop the widest gap between two writes measured 100 to 110 ms in
   seven page views (CPU as it is and slowed up to 20 times), so one late frame split a hop
   in two.
3. **Master's run 1: "1920 px tap: the cell under the finger never changed". The check asked
   for what the site did not promise; the site now does.** The ring was timed from the lifted
   finger and leaves the tapped cell after 17 ms, so that cell changed only when a frame came
   that fast: 10 of 10 taps here on a quieter machine (first ring frame written 10 to 23 ms
   after the finger lifted), and not in Master's run. With the fix of failure 1 the ring
   starts in its first frame, so the tapped cell is always the first to change.
- **A fourth hop is ruled out in the script, in three places:** the idle timer is the only
  thing that starts a hop; `settle()` sets it only while fewer than three hops have started;
  and `hop()` refuses a fourth. The unit test asks for a fourth and gets none. The browser
  check now counts the idle timers the page sets: exactly three in every run, and none in a
  wait as long again as the three hops took.
- **The check, rewritten to hold on a busy machine** (`scripts/browser-check.mjs`):
  - it waits for what must happen, with a limit of 30 s, and gives nothing a fixed time;
  - a hop is counted where the wordmark comes back to rest; three must be drawn and three
    timers set;
  - "at most one write a frame, 33 ms apart" is judged by the frames' own times, not by when
    their callbacks ran;
  - off screen and with the tab hidden it waits for the page to hear of it, then requires
    the resting text and no write after a pointer move;
  - the slow-screen check reads the frame the wordmark rested on and the frame before it;
  - the idle wait is stretched to ten minutes on every page but the one that tests hops. On
    a slow machine one width's checks took longer than 6 s and a hop began in the middle;
  - new flag `--cpu <n>` slows the pages' CPU n times, to show that it holds.

**DL-38, the F and the o (`87fca30`):** the six art files of `4217724`, copied unchanged and
compared with it byte for byte. Double size 142 columns, wide 71, narrow 32.
- **What assumed the old widths:** two guard tests held "73"; they read the width from the
  art now. One hero test allowed a fixed 40 cells of noise wobble; it scales with the art.
- **What did not:** the hero script reads columns and rows from the page and its hop columns
  stand (checked: each hop file differs from its resting file in the b columns only); the
  cell is measured from the text, and every form still has a row inked in its last column,
  which a new unit test requires; the audit's sheet checks do not look at the art; the
  browser check reads the art's size from the art; there is no `--w` on art.

**State:** everything is committed and, by Master's message, live at `e0badea`. Nothing is
half-done.

**Checks at `87fca30`**, Node 24.18.1
- **`npm run gate`: exit 0.** `astro check` 0 errors, 0 warnings, 0 hints; 217 of 217 tests;
  8 pages; size PASS; guard PASS, 5 checks (3 `pre.art` on the home page).
- **`npm run check:browser`: PASS four times of four:** twice as it is (load 15.9 and 7.6),
  once with `--cpu 6` (load 14.7), once with `--cpu 12`. From its output: reach 30 px in the
  wide and narrow forms, 60 px in the double-size form and 90 px at the 15 px cell, the cell
  under the pointer changed every time; a tap's ring reaches 90, 180 and 270 px and takes one
  quarter from each cell; 3 hops drawn and 3 timers set at 1440 and 1920 px, every changed
  cell in the b columns; at half and a quarter of the frame rate the wordmark rests on the
  frame 700 to 733 ms after its first.
- **`npm run shots`:** Chromium 96 pages, 5,762 boxes, 0 off the grid, 0 sheet checks failed;
  Firefox 96 pages, 5,714 boxes, 0 and 0. `--block-fonts` on the home page and the
  styleguide (the two pages the art is on): 24 pages each engine, 0 and 0, on DejaVu.
- **Motion mode on the home page and the styleguide.** Chromium PASS: `hero:rest` after first
  paint 668, 676, 672 and 648 ms at 360, 1440, 1920 and 2560 px, and 616, 611, 619 and 626 ms
  throttled; 42 or 43 frames per assemble, longest wait 17 to 33 ms. Firefox PASS: 652, 603,
  673 and 661 ms. At rest 199 scroll stops, 8,665 elements, 0 failed, in each.
- **At `e7865f2`, every route:** the same audits with the same counts, and `--block-fonts` on
  all 96 pages in both engines, 0 and 0; motion mode PASS in both (Chromium 680, 662, 667,
  648 ms; Firefox 631, 629, 564, 644 ms; at rest 433 stops, 15,847 and 15,845 elements, 0
  failed).
- **Firefox gives the double-size assemble few frames**, as UI Lead found: 14 and 12 frames
  at `e7865f2`, 26 and 24 at `87fca30`, against 31 to 41 for the smaller forms, the longest
  wait up to 100 ms. It ends on time. Headless, on a busy machine.
- **Lighthouse could not be judged on this machine today.** At `87fca30`: home 99 (97, 99,
  100) and styleguide 98 (82, 98, 100) in one run of the script; home 100 and styleguide
  **94 (92, 92, 94, 96, 98), a FAIL**, in a run of five. Back to back with a build of
  `94456f2`, which scored 100 and 100 on an idle machine at 18:47: that build home 98 and
  97, styleguide **90 and 92**; this build home 95 and 99, styleguide 98 and 96. So the
  spread is the machine's load and this build is no slower than that one. Accessibility 100
  and layout shift 0 in every run.

**Not tested**
- **WebKit, macOS and Windows:** nothing of this entry. The cell is now measured with a
  `Range`; in WebKit that is checked in WebKitGTK only, for the width.
- **Lighthouse on an idle machine** at `87fca30`.
- A real screen of 1920 or 2560 px, a real touch screen, a real Firefox.
- Part B against "below 1500 px nothing may change" by pictures: the pages below 1500 px
  gained a hidden `pre` and then new art on purpose, so I did not compare them again.
- The audits with the web font blocked on the six routes without art, at `87fca30`.

**Decisions**
- **The cell's width is the text's, not the element's.** Spec 6.3 says the element's. I took
  the reading that puts the effect under the pointer; request 2 asks UI Lead to confirm.
- **A hop and a ring start with their first frame.** The spec gives their times "after the
  hop starts" and from the tap; it does not say on which clock. The assemble already counts
  from its first frame.
- **The first statements create both media query lists before choosing the `pre`**, so the
  second `matchMedia` runs on the sheet too. Every other call is in the spec's order.
- **`--cpu` is in the check for good**, not a one-off: it is how to see that the check does
  not lean on the clock.

**Changed defaults and flags, for `CLAUDE.md`**
- `npm run check:browser` takes `--cpu <n>`.
- `npm run shots -- --motion` measures the intro at 360 and 1440 px and on screens of
  1920 x 1080 and 2560 x 1440.
- `npm run lighthouse` needs a machine that is doing nothing else.

**Next:** nothing open until the owner has seen UI Lead's design for the picture (DL-36).

**Requests for Master**
1. **Run `npm run lighthouse` once when no other session is running a browser**, and the
   cross-platform workflow on `87fca30` or later. Both seam jobs now measure the wide art.
2. **For UI Lead, three sentences of the spec that the build does not follow as written:**
   - 6.3, "the cell's width and height from the visible `pre`'s own box, divided by its
     columns and rows": true for the height. The width must come from the text (fault 1).
     The "measured in motion" tables of 6.5 and 6.6 for the wide and narrow forms were taken
     on a scratch copy that had this fault, so their cell counts may differ now.
   - 6.5, "No cell is ever left with one quarter": the table beside it leaves `▀` as `▘`
     and `▄` as `▗`. Built as the table.
   - 6.6 and 6.7: a hop and a ring count from their first frame (DL-37). Please write the
     clock into the spec, or say if the ring should be timed from the finger.
3. **For the owner, your call whether to say it:** until `28eb83e` a visitor could see fewer
   than three idle hops (2 of 18 were lost in my measurement), and until `f391053` the
   pointer effect sat up to 7 columns left of the pointer in the wide and narrow forms. The
   owner's Q28 and Q29 were answered on a build that already had the second fix.

## 2026-12-17 22:52 · Phase 2 · DL-36 built and ready for Master: the character's band is on the home page, the quote at the left and she at the right, facing it

**Done:** commits `c9d3808` (the band, its guards and its audit), `cce1408` (two workflows),
`7311333` (`.gitignore`, `tsconfig.json`). None is pushed. Built from spec 6.9, 7.1 and 1.7
as they stand at `2914398` (UL-35), the layout the owner reversed at 22:00. Every number
below was measured on the build of `c9d3808`. The machine was quiet for the timed checks:
load average 1 to 4 on 8 cores.

**What is in the page**
- `src/art/mascot-{l,m,s}-{shade,deep,suit,mouth,hair,pale,yellow,blue,line}.txt`: the 27 art
  files, byte for byte those of `prototypes/art/`.
- `src/lib/art.ts` reads them. The build stops if a file is missing or if the nine layers of
  a size do not have the same rows and columns.
- `src/components/Character.astro`: the band. One `div.mascot` with `role="img"` and the
  label "Block drawing of a girl with long pink hair, wide-eyed and mortified."; three sizes
  of nine `pre.art` each; the quote as four `span`s with one space between two.
  `src/pages/index.astro` puts it after the hero and before About.
- `src/styles/global.css`: a new part "6.9 The character", after "1.2 Wide screens". Its
  rules are those of the same part of `prototypes/proto.css` at `2914398`, compared with
  `diff`: three comments differ and no declaration.
- The credit, `Drawing after a picture by the artist who signs "vb.o".`, is the second line
  of the home page's footer and of no other page (`src/lib/copy.ts`; a `credit` prop on
  `src/layouts/Base.astro`).
- No script, no image, no motion, no new glyph, no request. The inline scripts are unchanged:
  2,635 B of 3,000.
- `.gitignore`: `__pycache__/`. `tsconfig.json`: `reports/` is left out of `npm run check`.

**One place where the markup is not the spec's: each of her 27 `pre` is `aria-hidden="true"`.**
- Spec 6.9 gives `<pre class="art m-shade">` and relies on `role="img"` to make her one image
  to a screen reader.
- **Measured in Chromium's own accessibility tree**, read over its debugging protocol, on the
  built page without the attribute: the image is there with its label, and under it 244
  nodes at 360 px, 298 at 1440 px and 568 at 1920 px, none marked as ignored; 56, 67 and 120
  of them are text nodes of block characters. With the attribute: no node with a block
  character anywhere in the tree, and the image and its label as before.
- Not tested: whether a screen reader would read those nodes out. The attribute removes the
  question for 3 B more gzipped HTML. The build guard requires it.
- **UI Lead decides:** write it into 6.9, or say it should go. Taking it out is one attribute
  in `Character.astro` and one check in `scripts/lib/build-guard.mjs`.

**Where she and the quote land** (the audit's own lines, Chromium; Firefox gives the same)

| Window | Page | She | The quote | First section |
|---|---|---|---|---|
| 320 | 30 columns | 30 x 13 from column 0, rows 22 to 34 | under her, column 0, rows 37 to 42 | row 45 |
| 360, 390, 412, 519 | 34 to 49 | 30 x 13 from column 0, rows 20 to 32 | under her, column 0, rows 35 to 40 | row 43 |
| 520, 749 | 50, 72 | 44 x 16 from column 0, rows 18 to 33 | under her, column 0, rows 36 to 41 | row 44 |
| 750 | 73 | 44 x 16 from column 29, rows 15 to 30 | at her left, column 0, rows 20 to 25 | row 34 |
| 768 | 74 | 44 x 16 from column 30 | the same | row 34 |
| 1440, 1499 | 80 | 44 x 16 from column 36, rows 15 to 30 | at her left, column 0, rows 20 to 25 | row 34 |
| 1500, 1920, 2239, 1920 x 858, 2560 x 1287 | 146 | 72 x 31 from column 74, rows 20 to 50 | in the left column, column 0, rows 34 to 37 | row 54 |
| 2240 and 2560 at 900 tall, 1920 x 857, 2560 x 1286 | 146 | 44 x 16 from column 102, rows 20 to 35 | in the left column, column 0, rows 26 to 29 | row 39 |

These are the rows and columns of spec 6.9 and 7.1. The page is 81 rows at 360 px, 67 at
1440 px and 73 at 1920 px.

**I looked at the page, and compared it pixel by pixel**
- Looked at 360 x 800 (whole page), 1440 x 900 and 1920 x 1080 in Chromium, and 1440 px in
  Firefox: she faces the quote; the quote is at her left from 750 px and under her below;
  the credit is under the copyright line.
- **Against UI Lead's screenshots** in `docs/design/screenshots/mascot/`: the first screen at
  360 x 800, 1440 x 900, 1920 x 1080, 2560 x 1440 and 1536 x 730, and the whole page at 360,
  1440, 1920 and 2560 px. **0 pixels differ in all nine.**
- **Against `prototypes/wide/c-home.html`, loaded side by side:** seven windows (360 to 2560
  px wide) at device pixel ratios from 1 to 3, 27 runs in Chromium and 27 in Firefox. **0
  pixels differ in all 54.** So what UI Lead measured on the prototype holds for the build.
- Forced colours, Chromium, dark and light system palette, at 360, 1440 and 1920 px: 0 pixels
  differ from the prototype; she keeps her nine colours on a ground of `--bg`.
- On the fallback font (web font blocked, DejaVu Sans Mono) she is whole at 360 and 1440 px.

**Seams, on the built page.** I captured her from the build the way `mascot-seams.mjs`
captures her from the prototype and ran UI Lead's `mascot-seams.py` on it: 48 runs with the
guard (Chromium at ratios 1 to 3.5, Firefox 1 to 2), **the darkest pixel inside her 154 or
155; her darkest colour is 155 and the page 14.**
- **One case that tool does not reach:** its window is 900 px tall, so at 2560 px it measures
  her middle size, never the large size at the 15 x 33 px cell, which is what a 2560 x 1440
  screen shows. I measured that case too: 10 runs, Chromium and Firefox at ratios 1 to 2,
  darkest pixel inside her 154.

**Guards**
- Source guard (`npm test`): the 27 files are in its list, 38 copies in all. A new test reads
  them as the spec describes them: each size one box (72 x 31, 44 x 16, 30 x 13), quarter
  blocks and spaces only, **no quarter of a cell inked by two layers.**
- Build guard, check `art`: 30 `pre.art` on the home page, each with the text of its file;
  the three wordmarks first, in their order, then her sizes l, m, s, each with its nine
  layers bottom to top. A piece is told by its class and by the element it is inside.
- Build guard, new check `character` (the guard has six checks now):
  - her 27 `pre.art` are inside one `.mascot` with `role="img"` and a label, each is
    `aria-hidden`, and none carries `data-hero`;
  - the home page's CSS gives eight layers their colour, and **no other rule in the CSS of
    any page, and no `style` attribute, names one of her eight colours.** That is D3's one
    exception, held by a check;
  - the quote reads "I chose to program not because it was easy, but because I thought it
    was easy." and "— Me", letter for letter. A space lost between two rows fails it: on the
    sheet two rows stand on one line, and their words would run together;
  - the credit line is in the home page's footer and in no other page.
- 265 tests (217 before). Each new failure line has a test that plants its fault.

**Audit (spec 1.7)**
- `scripts/lib/grid-audit.mjs`: `band()`, the six checks of the table in 1.7 (size, layers,
  rule, place, quote, band), ported from `prototypes/tools/mascot-shots.mjs` at `2914398`.
  One difference: "two by two" holds for any number of sections, so the audit stays right
  when the home page has no projects or posts (spec 7.1 allows that).
- `npm run shots` audits the home page in eight more windows when `--width` is not given:
  519, 520, 749 and 750 px wide, and 1920 x 857, 1920 x 858, 2560 x 1286 and 2560 x 1287.
  A home page without `.band` fails.
- **29 planted breakages**, in Chromium and in Firefox: four untouched pages report nothing,
  and each of 25 faults is reported by the check it belongs to, every one of the six checks
  by two faults or more. My first set had two cases that changed nothing on the page; I
  replaced them.
- CI: the deploy workflow's grid job also audits the home page in all twenty windows. The
  cross-platform workflow's seam job runs UI Lead's `mascot-seams.mjs` and `mascot-seams.py`,
  so her seams are measured in Chromium and Firefox as macOS and Windows draw text; its grid
  job already runs `npm run shots` without `--width`, so it audits the band in WebKit too.
  **Neither workflow change has run:** they run on GitHub.

**The numbers the brief asks for**
- **The home page's HTML:** 40,697 B before and 80,340 B after; **gzipped 8,779 B before and
  11,996 B after, 3,217 B more.** The band's markup alone is 2,552 B gzipped. The stylesheet
  travels inside every page, so her CSS adds 362 B gzipped to each of them (the about page:
  5,748 to 6,112 B). Spec 5.7 says 2,783 B: that is the prototype, whose stylesheet is a file.
- **The first second (5.7), Chromium 160, `npm run shots -- --motion`:** PASS.

| Home page, at | Wordmark at rest after first paint, budget 800 ms | Throttled | Tagline readable, budget 1000 ms |
|---|---|---|---|
| 360 x 900 | 677 ms (672 without her) | 630 (613) | 960 (954) |
| 1440 x 900 | 665 (673) | 648 (594) | 947 (955) |
| 1920 x 1080 | 643 (661) | 586 (637) | 942 (944) |
| 2560 x 1440 | 636, 649, 646 in three more runs; 550 in the full run (645) | 537, 570, 558; 456 in the full run (590) | 936, 948, 945; 916 in the full run (944) |

  - "Without her", in brackets, is the build of `87fca30`'s sources, run at 22:02 with a load
    average of 10 to 11.
  - **The full run painted late at 2560 px:** first paint at 256 ms, where the build without
    her had 96. The styleguide, which does not have her, painted at 260 ms in the same run.
    Five runs at 2560 px after it, the two builds in turn: 68 and 76 ms without her; 88, 84
    and 88 ms with her. So that run was slow at that width for both pages, and she is not
    the cause. I did not find what was.
  - At rest: 440 scroll stops, 16,254 elements, 0 failed, 0 left out.
- **Firefox 162, the same:** PASS. Wordmark at rest 653, 615, 615 and 687 ms; tagline
  readable 881 to 927 ms; at rest 440 stops, 16,252 elements, 0 failed.
- **What she costs the first paint** (Chromium, five loads of each build in turn, medians):

| Window | Without her | With her | With the CPU slowed 4x: without, with |
|---|---|---|---|
| 360 x 800 | 44 ms | 48 ms | 128, 108 |
| 1440 x 900 | 48 | 52 | 120, 152 |
| 1920 x 1080 | 56 | 80 | 144, 168 |
| 2560 x 1440 | 68 | 80 | 152, 180 |

  About 4 ms on a phone-size window and 12 to 24 ms on the sheet; some 30 ms on a slow
  machine. The slowed runs vary by 60 ms from load to load, so read them as a size, not a
  figure.
- **Lighthouse 13.9.0, mobile, three runs a page, twice, in turn with the build without
  her:** home **100 (100, 100, 100) both times, with and without her**; accessibility 100;
  layout shift 0; first paint 655 ms with her, 653 and 654 without. Styleguide 100, 100, 0.
- **Layout shift**, also measured from the browser's own entries with motion on: 16 loads
  (360, 1440, 1920 and 2560 px, three each and one with the CPU slowed 4x), **0.0000 in
  every one.** Firefox does not report layout shift.
- **The audit at all twelve widths**, `npm run shots`, all 8 routes:
  - Chromium: 104 pages (8 routes at 12 widths, and the home page in 8 more windows),
    6,510 boxes, **0 off the grid, 0 sheet checks failed, 0 band checks failed in 20 windows.**
  - Firefox: 104 pages, 6,462 boxes, 0, 0 and 0.
  - `--block-fonts` in both: PASS on DejaVu Sans Mono, the same counts.

**Checks**
- `npm run gate`: exit 0. `npm run check` 81 files, 0 errors, 0 warnings, 0 hints; 265 of 265
  tests; build; size 2,635 B of 3,000 and 3,717 of 10,000; guard PASS, 6 checks.
- `npm run check:browser`: PASS. 16 of 16 pages are pixel for pixel the same with JavaScript
  off, the home page with her among them; the hero's checks are as before.
- axe-core on the built home page at 360, 1440, 1920 and 2560 px: 0 violations. It lists 11
  elements whose contrast it cannot decide: the wordmark and the cursor, as before her, and
  her nine layers. They are art, not text.

**Not tested**
- **WebKit, macOS, Windows, a real phone, a real wide screen, a screen reader.** Playwright's
  WebKit does not start on this machine.
- The two workflow changes, until they run on GitHub.
- Her seams in WebKit anywhere: `mascot-seams.mjs` has no WebKit run.

**Decisions**
- **One commit for the page and its guards**, so the gate passes at every commit: the build
  guard counts her `pre.art`, and would fail with one half and not the other.
- **Her colours are literal values in her nine rules, as spec 3.1 says, not custom
  properties.** The brief's "as tokens" and the spec's "they are not tokens" ask for the same
  thing, that nothing else can use them; the guard holds it.
- **Her CSS stays in the one stylesheet**, 362 B gzipped on every page. A stylesheet of her
  own for the home page would save that on seven pages, and her colour rules would then
  depend on the order two stylesheets load in: they have the specificity of `.art`.
- **The label and the quote are in the component, the credit in `copy.ts`**: the credit is
  passed to the layout, the other two are used in one place.
- **`aria-hidden` on her layers**, above.
- **The extra windows run only without `--width`**, so a quick run at one width stays quick.
  The deploy workflow has a second step for them.

**A fault in my own work, caught before the commit:** an edit to `scripts/screenshots.mjs`
deleted a helper the script still used. `npm run check` showed it as an unused import; the
audit had passed only because that run wrote no screenshots. Restored.

**The temp volume was full twice** (`/tmp`, a tmpfs with a quota for the user; other
sessions' folders held 5.3 GB of it, mine 5.5 MB). While it is full:
- every shell command's output is lost, though the command runs;
- **`npm test` fails** in tests that write to the temp directory, with "Unknown system
  error -122" (quota). It is not a fault in the code.
- `TMPDIR=<a folder on another disk> npm run gate` passes. I used `reports/dl36/tmp` in the
  repo; `scripts/guard.test.mjs` assumed a temp folder outside the repo and now does not.
- My logs of this block are in `reports/dl36/` (git-ignored), with the scratch scripts that
  made them: `vs-proto.mjs`, `pixdiff.mjs`, `band-planted.mjs`, `site-seams.mjs`, `fcp.mjs`,
  `cls.mjs`, `axe-home.mjs`, `ax-tree.mjs`, `forced.mjs`.

**State:** the band is built and committed. To see it: `npm run build && npm run preview`,
then the home page. To check it: `npm run gate && npm run shots -- --route /`.

**Next:** nothing is open for Dev Lead in the brief. After the push: read the deploy run's
new grid step; read the cross-platform run's seam job for the character, if Master starts
one. If UI Lead says the `aria-hidden` should go, take out the attribute and its check.

**Requests for Master:**
1. **Push** `c9d3808`, `cce1408` and `7311333` with UI Lead's `cd0560f` and `2914398`.
2. **UI Lead, three points on spec 6.9 and 5.7:**
   - the `aria-hidden` on her layers, with the numbers above: into the spec, or out of the
     build?
   - 6.9, "Seams": the tool's 900 px window measures the middle size at 2560 px, not the
     large size at the 15 x 33 px cell. I measured that case on the build (10 runs, 154).
     A `--engine webkit` run of `mascot-seams.mjs` would let the cross-platform workflow
     measure her in WebKit on macOS, as it does the wordmark;
   - 5.7, weight: on the site the home page is 3,217 B heavier gzipped, not 2,783, because
     the stylesheet is inside the page.
3. **Run the cross-platform workflow** on the pushed commit: it is the only measure of her in
   WebKit and on macOS and Windows (grid audit with the band checks in WebKit; her seams in
   Chromium and Firefox on both systems).
4. **`CLAUDE.md`:**
   - `npm run shots`: on the home page it also checks the character's band (the six checks of
     spec 1.7), and without `--width` it audits the home page in eight more windows: 519,
     520, 749 and 750 px wide, 1920 x 857, 1920 x 858, 2560 x 1286 and 2560 x 1287;
   - `npm run guard`: also the character: one labelled image in her own colours, which no
     other rule may use, the quote letter for letter, and the credit line on the home page;
   - a note that `npm test` fails with "Unknown system error -122" when `/tmp` is over its
     quota, and that `TMPDIR=<folder on another disk>` gets round it.
5. **The owner's machine:** `/tmp/claude-1000` holds 5.6 GB, most of it in other sessions'
   folders, and the quota stops every session's command output when it is reached. I deleted
   only my own scratch folders.

## 2026-12-18 00:32 · Phase 2 · DL-39 done and ready for Master: the styleguide's focus sample, the gutter check on a fallback font, her seams in WebKit

**Done:** commits `044c08b` (the styleguide), `df3ead1` (the gutter check), `2d66f82` (the
workflow). None is pushed. Three parts, in the brief's order.

**1. Review discrepancy 1 (UL-21): the nav bar's "active" sample shows keyboard focus.**
- `src/styles/global.css`: the rule for `.nav-demo a.is-focus, .nav-demo a:focus-visible` now
  comes after the rule for `.nav-demo a.is-active`, with the comment of `prototypes/proto.css`.
- **Measured on the styleguide with the Tab key**, Chromium and Firefox. Before: the five
  samples take the accent fill when focused, except the active one, which kept `--dim`. Now
  all five take the accent fill.
- At rest nothing changed: the styleguide's whole page at 360, 1440 and 1920 px is pixel for
  pixel the page before the change (0 pixels differ in all three).

**2. The sheet's gutter check on a fallback font.**
- **The check was wrong, not the site.** `scripts/lib/grid-audit.mjs` asked for a gutter of
  0.999 characters or more with any font. **On a fallback font a gutter now has the limit a
  box has from its column: one character, less a fortieth of a cell** (0.25px at the 10px
  cell), which is what spec 1.7 says since UI Lead's `54456fd`. With the web font the limit
  is unchanged. The line it prints gives three decimals, so it no longer reads "1.00 and
  1.00 characters, each must be at least 1".
- **Why it failed in run 50221144398**, read from the logs of three of its jobs. Where the
  page is narrower than its column, the left margin is exactly one character
  (`round(down, ..., 1ch)`). The engine stores a margin in 64ths of a pixel, rounded down.
  With the web font one character is 10px and nothing is lost.
  - Windows, Consolas: the cell is 9.996px. The margin is stored as 9.984375px (639/64),
    which is 0.99884 of a character: under 0.999.
  - macOS, Menlo: the audit prints the cell as 10 and the page at 320 px as 29.998 columns,
    so one character is about 9.9993px, and the margin is again 639/64 px: 0.9984.
  - It failed only where the gutter is one character: 320, 360, 390, 412 and 768 px on all
    8 routes, and the home page's windows at 519, 520, 749 and 750 px. 8 x 5 + 4 = **44, the
    Windows count.**
  - **macOS has 52: the 8 more are the 2240 px pages**, where the gutter is one character
    of the 15px cell. There the margin is 14.984375px: 0.99896 of a character on macOS,
    which fails, and 0.99902 of Windows's 14.999px, which passes. The two counts differ by
    exactly that.
- **Why DejaVu here did not show it.** On this machine both engines give the fallback's
  characters an advance of exactly 10px: I measured the cell over 1,000 characters at
  10.00000px in Chromium and in Firefox. Chromium on Linux rounds every advance to a whole
  pixel: with `size-adjust` multiplied by 0.93 the cell is 9.000px, not 9.3. So one
  character is 10px here whatever the font's true advance is (DejaVu's is 9.9999px), the
  margin loses nothing, and the gutter measures 1.00000. macOS and Windows keep the true
  advance.
- **Reproduced here**, by starting Chromium with subpixel text positions
  (`--font-render-hinting=none --enable-font-subpixel-positioning`) and multiplying
  `size-adjust` by 1.0006 in the page's CSS, which makes one character a hair under 10px
  (9.9997px). The left margin is then 9.984375px, 0.99844 of a character, as in the run.
  - **Before the change:** the old rule fails 39 of the audit's 104 pages in that state: the
    44 of the Windows run less the five of `404.html`, which my rewrite of the CSS did not
    reach. 0 boxes off the grid, as in the run.
  - **After it:** 0 sheet checks, 0 boxes off the grid and 0 band checks failed on all 104.
- **A real short gutter still fails, on both fonts.** Planted with
  `body { margin-left: 0.5ch }` on 21 pages (three routes at seven widths), then with `0.9ch`:

| Font | Engine | Gutter of 0.5 | Gutter of 0.9 |
|---|---|---|---|
| web font | Chromium, Firefox | 21 of 21 fail | 21 of 21 fail |
| DejaVu Sans Mono, as it is here | Chromium, Firefox | 21 of 21 fail | 21 of 21 fail |
| fallback, one character a hair under 10px | Chromium, subpixel text | 21 of 21 fail | 21 of 21 fail |
| fallback, cell 9.991px | Chromium, subpixel text | 21 of 21 fail | 21 of 21 fail |

  With nothing planted the same 21 pages pass in every row.
- The smallest fault it still catches: a gutter a thousandth of a character short with the
  web font, as before, and a fortieth of a cell short on a fallback font.
- **A Linux run cannot see this fault as the tools stand**: the fallback's cell is exactly
  10px here. Chromium's subpixel text mode can, and I used it only for the reproduction. I
  did not add it to the audit: with the web font that mode puts 244 boxes off the grid on
  three routes, so it is not a state the site is drawn in.

**3. Her seams in WebKit, in the cross-platform workflow.**
- `.github/workflows/cross-platform.yml`, the seam job on macOS: a new step runs
  `node prototypes/tools/mascot-seams.mjs reports/cross-platform/mascot-seams --engine webkit`
  after the Chromium and Firefox capture and before `mascot-seams.py`, which reads every
  geometry file in the directory.
- **Exit 3 is a warning** ("The character's seams in WebKit were not measured") and the job
  goes on. Any other failure fails the step, and the measuring step still runs.
- Tested here: the step's shell lines with a stand-in for the tool give 0 for exit 0, 0 and
  the warning for exit 3, and 1 for exit 1. And the tool itself exits 3 on this machine with
  `--engine webkit`, because Playwright's WebKit does not start here.
- **Not run:** the workflow. Its WebKit path can only be seen on GitHub.

**Checks**, on the build of `044c08b` with the tools of `df3ead1`
- `npm run gate`: exit 0. `npm run check` 81 files, 0 errors, 0 warnings, 0 hints; 265 of 265
  tests; build; size 2,635 B of 3,000; guard PASS, 6 checks.
- `npm run shots`, all 8 routes at twelve widths and the home page in 8 more windows:
  Chromium 104 pages, 6,510 boxes, 0 off the grid, 0 sheet checks and 0 band checks failed;
  Firefox 104 pages, 6,462 boxes, the same. `--block-fonts` in both: PASS on DejaVu Sans Mono.
- `npm run check:browser`: PASS; 16 of 16 pages pixel for pixel the same with JavaScript off.
- Not run again: motion mode and Lighthouse. Nothing they measure changed: two rules of the
  styleguide's samples changed places, and the stylesheet is the same size.

**Not tested**
- **The gutter check on Menlo and on Consolas themselves.** My reproduction has the same
  margin (639/64 px against a cell read as 10px) and the same pages failing, on another font.
  The next cross-platform run is the proof.
- The new workflow step, and WebKit, macOS and Windows at all, until that run.

**Decisions**
- **Only the fallback font's limit changed.** I first gave the web font the box limit too
  (0.05px), and took that back: the brief does not ask for it, and the web font passed on
  every system with the limit it has.
- **The limit is a part of the cell, not 0.25px**, so it holds at the 15px cell as the box
  limits do (0.375px there). At the 10px cell it is the 0.25px of spec 1.7.
- **Exit 3 only is a warning**, in the step's own shell lines. The wordmark's WebKit step
  uses `continue-on-error`, which also lets a wrong size or a wrong flag pass; here those
  fail the step.

**State:** done and committed. `reports/dl39/` (git-ignored) has the logs of this block, the
three job logs of the run, and the scratch scripts: `gutter.mjs` (the reproduction and the
planted gutters), `focus.mjs`, `sg.mjs`.

**Next:** when Master has run the cross-platform workflow again, read its five fallback
grid jobs (they should end with 0 sheet checks failed) and the macOS seam job's new step.

**Requests for Master:**
1. **Push** `044c08b`, `df3ead1` and `2d66f82`, then **run the cross-platform workflow
   again.**
2. **UI Lead:** discrepancy 1 is answered by `044c08b`; re-check the active sample with the
   Tab key.
3. Nothing for `CLAUDE.md`: its line on `--block-fonts` names the box's limit, and the gutter
   now has the same one.

## 2026-12-18 05:53 · Phase 3 · DL-40 done and ready for Master: the prototype freeze has ended; the source guard is gone and the build guard holds the build to src/art and public/fonts

**Done:** commit `89f4a35`, one change as the brief asks. Not pushed.
- Removed: `scripts/lib/source-guard.mjs`, `scripts/source-guard.test.mjs`.
- `scripts/guard.mjs`: the build is compared with `public/fonts` and `src/art`.
- `scripts/lib/build-guard.mjs`: the `fonts` and `art` checks rewritten, without fixed counts.
- New tests: `src/lib/art.test.mjs`, `src/styles/runs.test.mjs`.
- `scripts/screenshots.mjs`: the audit fails when the text is not set in the web font.
- `.github/workflows/deploy.yml`: `prototypes/**` joins `paths-ignore`. `tsconfig.json`:
  `prototypes` is left out of `npm run check`.
- Comments and one message brought in step: `scripts/lib/compare.mjs`,
  `scripts/lib/test-dist.mjs`, `.gitattributes`, `.github/workflows/cross-platform.yml`,
  `scripts/check-live.mjs` (its note on which pushes do not deploy now names `prototypes/`).
- Fixtures repointed: `scripts/guard.test.mjs`, `scripts/check-live.test.mjs`,
  `scripts/lib/build-guard.test.mjs`.

**Each check: goes, stays as it is, or stays with `src/` as its original**

| Check | Verdict | What it was, what it is, and why |
|---|---|---|
| Source guard, in `npm test` | **goes** | It compared 38 site files with `prototypes/`: two fonts, the favicon, 34 art files, `runs.css`. With `src/` as the authority there is no second copy to compare with. |
| its test of the character's layers | **stays**, moved | It never read `prototypes/`. Now `src/lib/art.test.mjs`, and widened to every art file: a rectangle of quarter blocks and spaces, one trailing newline, no carriage return; her three sizes of nine layers; no quarter of a cell inked by two layers. |
| Build guard `fonts` | **stays, original `public/fonts`** | Was: the two named woff2 files and the licence equal `prototypes/fonts`, and exactly two woff2 files in the build. Now: every file of `public/fonts` is in `dist/fonts` byte for byte; the licence text must be among them; every woff2 file anywhere in the build must be one of them. No count: a font added to `public/fonts` is held without a list to edit. |
| Build guard `art` | **stays, original `src/art`** | Was: exactly 30 `pre.art` on the home page and 1 on the 404 page, each equal to its file in `prototypes/art`. Now: every `pre.art` of every page has exactly the text of a file in `src/art` (35 in 3 pages: the styleguide's are held for the first time), and never a hop frame; the home page's named pieces are each there once, with their own file's text, in their order; `404.html` exists and has the digits of `404.txt`. Gone: the totals. |
| in `art`: the third wordmark and the order of the three | **stays** | The hero script takes the forms by their place in the page. That is how the script works, not a rule of the freeze. |
| in `art`: her 27 files by size and layer | **stays, original `src/art`** | A layer's class gives it its colour, so its text has to be its own file's; the first layer of a size is the one in the flow. |
| Build guard `character`: one labelled image, `aria-hidden`, no `data-hero` | **stays as it is** | It never had an original. |
| `character`: her eight colours in her rules only | **stays as it is** | D3's one exception (Q32). The values are spec 3.1's, held in the guard. |
| `character`: the quote and the credit line | **stays as it is** | The owner's wording (Q37) and the credit the owner publishes her with (Q34, Q38). |
| Build guard `media`, `preload`, `origin` | **stay as they are** | They compare the build with itself and with `site`. |
| `src/scripts/scripts.test.mjs` | **stays as it is** | It holds the two small inline scripts to the script blocks of `docs/design/spec.md`. The spec is still the authority for what is visual; this was never part of the freeze. |

Two things are new, because the source guard was the only thing that did their job:
- **`src/styles/runs.test.mjs`**: each border run is its one character, longer than the
  sheet is wide. Nothing else would notice a damaged `runs.css`.
- **The audit's web-font check.** A font file the browser cannot read used to pass
  `npm run shots`: the page falls back to a font with the same metrics, and every box is on
  the grid. Only the sha256 against `prototypes/` noticed. Now the audit fails with "the text
  is set in ..., not in the web font". The deploy's grid job runs the audit, so such a file
  cannot deploy.

**What the build guard does and does not do now.** It holds the build to the sources. It
does not judge the sources: a font or an art file that is changed and built again passes
it. That is what "`src/` is the authority" means. A source damaged by accident meets:
- an art file: `npm test` (`art.test.mjs`: a trimmed row, CRLF, a stray character, a layer of
  another size), and `hero.test.mjs` for the wordmarks;
- `runs.css`: `npm test`;
- a font the browser cannot read: `npm run shots`, and so the deploy;
- **nothing**: a valid font that lacks a character the page uses, and art redrawn on purpose.
  The first is the content pass's guard (handoff, 6.1).

**The planted changes**, in a clean copy of the site's files that has no `prototypes/`
folder (`src`, `public`, `scripts`, root config and `docs/design/spec.md`, with
`node_modules` linked in):
1. **`npm run gate` there: exit 0.** 71 files checked, 230 of 230 tests, guard 6 checks. No
   part of the gate reads `prototypes/`.
2. **One byte added to `public/fonts/jetbrains-mono-wf.woff2` and one block changed in
   `src/art/404.txt`, the build not made again: `npm run guard` exits 1 with three lines.**
   `fonts`: the build's file is not the source's, both sha256 values. `art`: `404.html` row 1
   is `██  ██ ▄█▀▀█▄ ██  ██` where the file has `██  ██ ▄█▀▀█▄ ██  █▄`; and the styleguide,
   which shows the same digits, has "the text of no file". Each line ends "or the build is
   older than the file: run `npm run build`".
3. The same two changes, built again: the gate exits 0, as it must (above).
4. The audit on that build: **exit 1**, "the text is set in WF Fallback DejaVu ..., not in
   the web font". Also with the font's bytes mangled as a CRLF checkout would mangle them:
   fails in Chromium and Firefox, with 0 boxes off the grid.
5. `src/art/wordmark-wide.txt` with its trailing spaces trimmed, as an editor does on save:
   `src/lib/art.test.mjs` fails at once: "every row ... has the same number of characters,
   trailing spaces included; found 0 and 53 and 69 and 71".
   - **A fault found here and not fixed: `npm test` as a whole did not return on that
     file.** I stopped it after ten minutes. `src/hero/hero.test.mjs` does not return on a
     wordmark whose rows differ in length (run alone with a limit of 30 s: no test
     finished). It was so before DL-40 too; the source guard's line would have been printed
     and the run would still have hung. The owner has said no new tasks, so it is in the
     handoff (4.9) with the fix.

**Nothing a reader sees changed.** `dist/` built at `3a548bd` before the change and built
after it: 20 files, the same list; **sha256 of 19 equal, and `version.json` differs**, which
holds the commit.

**What reads `prototypes/`, and what stops**
- The cross-platform workflow and UI Lead's tools work as before. They read `prototypes/`
  and `node_modules`; nothing of mine that they use was removed.
- **What is different for them:** no guard keeps the art and fonts of `prototypes/` equal to
  the site's any more. If the site's art or font changes, the seam jobs go on measuring the
  prototype's copy; the grid jobs measure the built site. The workflow's header says so.
- `npm run check` no longer reads `prototypes/`. Archived files should not be able to fail
  the site's gate, and today two hints came from UI Lead's untracked
  `prototypes/tools/review/`. The check now covers 71 files, the site's own. UI Lead's tools
  are not type-checked by anything.
- A push that changes only `prototypes/` (or `docs/`, or root Markdown) starts no deploy.

**For `CLAUDE.md`, Master**
- `npm test`, replace "including the source guard that compares the site's fonts, art and
  border runs with `prototypes/`" with: "including tests that read the art files and the
  border runs for what they must be (rectangles of block characters, trailing spaces kept)".
  Keep the sentence about "Unknown system error -122".
- `npm run guard`, replace "the build holds the prototype's fonts and art unchanged" with:
  "the build holds the fonts of `public/fonts` and the art of `src/art` unchanged (every
  `pre.art` has the text of an art file; the home page's wordmarks and the character's
  layers each once, in order)". The rest of the line stands.
- Measurements, `npm run shots`: add "fails too if the text is not set in the web font
  (not with `--block-fonts`)".
- File ownership or Git, one line: "`prototypes/` is archived evidence since DL-40: no guard
  or test reads it, `npm run check` leaves it out, and a push that changes only it does not
  deploy. The cross-platform workflow still runs its tools."
- The clean-export line, if there is one: the export needs `docs/design/spec.md`
  (`src/scripts/scripts.test.mjs` reads it); it does not need `prototypes/`.

**Checks**, at `89f4a35`
- `npm run gate`: exit 0. `npm run check` 71 files, 0 errors, 0 warnings, 0 hints; 230 of 230
  tests (265 before: 47 of the source guard's are gone, 12 are new); build; size 2,635 B of
  3,000; guard PASS, 6 checks.
- `npm run shots`, all 8 routes at twelve widths and the home page in 8 more windows, with
  the new font check: Chromium 104 pages, 6,510 boxes, 0 off the grid, 0 sheet checks and 0
  band checks failed, the text in the web font on every page; Firefox 104 pages, 6,462
  boxes, the same. `--block-fonts` in both: PASS on DejaVu Sans Mono (the font check does
  not apply there).
- `npm run check:browser`: PASS; 16 of 16 pages pixel for pixel the same with JavaScript off.

**Not tested**
- The two workflows on GitHub: the new `paths-ignore` line, and that the cross-platform run
  is as green as run 50233098283. Its jobs run commands I did not change.
- The font check in WebKit and on Windows. The run's logs show those audits already print
  "font: JetBrains Mono WF (web font)" with the web font, which is what the check asks for.
- Motion mode and Lighthouse were not run again: `dist/` is byte for byte the build they
  passed on.

**Decisions**
- **"Drop the exact counts" kept the named pieces.** The totals per page are gone. That each
  of the home page's 30 pieces is there once is kept: a missing layer is a broken picture and
  a doubled wordmark breaks the hero. Art added to a page later needs no edit of the guard.
- **Every `pre.art` of every page is held to a file**, in place of the total. Without it,
  dropping the count would have left art added later unchecked.
- **A hop frame is never art in a page**, as a rule of its own: the count used to forbid it.
- **The licence stays a named requirement.** It is the one file the guard asks `public/fonts`
  to have.
- **No pinned checksum of the fonts.** It would catch any change to a font, and it would be
  a second authority beside `src/`. The owner can ask for one; it is a list of two lines.
- **`prototypes/` out of the type check**, above.

**Requests for Master:**
1. Push `89f4a35` and this log.
2. The `CLAUDE.md` lines above.
3. **UI Lead should know:** their tools are no longer type-checked by `npm run check`, and
   the seam jobs measure the prototype's art, which nothing now ties to the site's.
4. For the Dev Lead after me: the hang of `hero.test.mjs` on a ragged wordmark (handoff 4.9)
   is the first thing I would fix.

## 2026-12-18 05:55 · Phase 3 · handoff: what a fresh Dev Lead needs to maintain and extend this site

Written at the end of the first pass, after DL-40. Nothing is open. This entry holds what the
code and the earlier entries do not say in one place. Read `docs/briefs/dev-lead.md` first.

### 1. A map of the code

**`src/`**
- `layouts/Base.astro`: the page shell. Head (title, description, canonical, font preload,
  icons, Open Graph without an image), skip link, nav, `main`, footer. Props: `noindex`,
  `reveal` (adds the reveal script), `cols` (sections two by two on the sheet), `credit` (a
  second footer line, the home page's). `layouts/Stub.astro`: a page that says one line.
- `components/`: `Nav`, `Box`, `Button`, `RuleTitle`, `CodeBlock`, `PostList`, `Scramble`
  (the hover effect on a label), `Art` (one `pre.art` from `src/art`), `Character` (her band:
  27 `pre.art`, the quote).
- `pages/`: `index.astro` (hero, band, four sections), `about`, `projects`, `contact` (stubs),
  `blog/index.astro`, `blog/[...id].astro` (a post, with its contents block), `styleguide`,
  `404`, and `version.json.ts` (the build stamp: `GITHUB_SHA`, or `git rev-parse HEAD`).
- `hero/`: the wordmark's script, in four files.
  - `core.ts`: pure. Time and input go in, the frame's text comes out. All constants are at
    its top (assemble 700 ms, pointer radius 4 columns, half-life 120 ms, the tap's ring).
  - `shell.ts`: the DOM side. Picks the form by two media queries, measures the cell,
    listens, draws on `requestAnimationFrame`, sets `data-live` and the two marks.
  - `patch.ts`: where the letters are in each form (`LETTERS`: x, pitch, width, rows, scale).
    **It must agree with the art files.** If a wordmark is redrawn, change it too.
  - `plugin.mjs`: bundles the three into one classic script with rolldown and offers it as
    `virtual:hero-script`; `index.astro` inlines it. `hero.test.mjs` tests the core.
- `art/`: 34 text files. Three wordmarks and their hop frames, the 404 digits, her 27 layers.
  Trailing spaces and blank first rows are part of them. `lib/art.ts` reads them.
- `styles/global.css`: one stylesheet, inlined in every page. Its parts carry the spec's
  section numbers and stand in the order of `prototypes/proto.css`; a comment starting
  "site:" marks each place where it differs. `styles/runs.css`: the border runs.
- `scripts/`: the two small inline scripts, `intro-session.js` (the intro plays once per
  session) and `reveal.js`. `scripts.test.mjs` holds them to the script blocks of the spec.
- `lib/`: `copy.ts` (lines used in more than one place), `nav.ts`, `paths.ts` and `href.ts`
  (every internal link goes through `href()`, which adds the base path), `posts.ts`,
  `markdown/` (build-time shaping: images become padded figures, tables get a scroll
  region, code is highlighted into three classes).
- `content/blog/`: the posts, Markdown with images beside them; schema in `content.config.ts`.

**`scripts/`**, each with a header that says what it checks. Exit codes are the same in
all: 0 passed, 1 a check failed, 2 wrong usage or no build, 3 could not measure.

| Command | File | Checks |
|---|---|---|
| `npm run guard` | `guard.mjs`, `lib/build-guard.mjs` | the build against the site's own files: section 2 |
| `npm run size` | `js-size.mjs`, `lib/page-js.mjs` | gzipped JavaScript of the home page: 10,000 B in all, 3,000 B without Astro's prefetch script |
| `npm run shots` | `screenshots.mjs`, `lib/grid-audit.mjs`, `lib/shots-flags.mjs`, `lib/browser.mjs` | the grid audit: every box on the grid, the page its column or sheet, a post's two columns, her band, the skip link, the web font in use |
| `npm run shots -- --block-fonts` | the same | the audit on the fallback font, with the limits of spec 2.4 |
| `npm run shots -- --motion` | `lib/motion.mjs`, `lib/motion-budget.mjs` | the first second against its budgets, and every page at rest on the grid after scrolling |
| `npm run check:browser` | `browser-check.mjs` | page transitions, every page the same with JavaScript off, the table arrow, the hero in all its states |
| `npm run lighthouse` | `lighthouse.mjs` | mobile performance and accessibility of home and styleguide at 95 or more, layout shift 0 |
| `npm run check:live -- <url>` | `check-live.mjs`, `lib/live.mjs` | the deployed site is the built commit, every route answers, the 404 page works |

`lib/site.mjs` finds the build, lists its routes and serves it under the base path.
`lib/test-dist.mjs` writes a small stand-in build for the guard's and the live check's tests.

**`.github/workflows/`**
- `deploy.yml`, on every push to `main` that touches more than `docs/`, `prototypes/` or
  root Markdown: job `build` runs `npm run gate` on Node 22 and packs `dist/`; job `grid`
  builds again and runs the audit in Chromium at six widths, then the home page in all
  twenty windows; job `deploy` needs both.
- `cross-platform.yml`, started by hand: `grid` on macOS in WebKit (1x, 2x) and on Windows
  in Chromium (1, 1.25, 1.5), each with the web font and with the fallback font, and motion
  mode in WebKit; `seams` on macOS and Windows with UI Lead's tools from `prototypes/tools/`.
  It is the only place WebKit, Menlo and Consolas are measured.

**Which file to open first**

| To change | Open | And then |
|---|---|---|
| a colour, a space, a token | `src/styles/global.css`, part "1 and 3. Tokens" | the spec section of the same number |
| how a component looks | the part of `global.css` with its spec number | the component in `src/components/` |
| a line of copy | `src/lib/copy.ts`, or the page | the tagline must fit 29 characters (`index.astro` stops the build otherwise) |
| the quote, the credit, her label | `src/components/Character.astro`, `src/lib/copy.ts` | `MASCOT_QUOTE` and `MASCOT_CREDIT` in `scripts/lib/build-guard.mjs`: the guard holds the wording |
| a wordmark or the 404 digits | `src/art/` | for a wordmark: its hop frame and `src/hero/patch.ts` |
| how the wordmark moves | `src/hero/core.ts` | `hero.test.mjs`, `npm run size`, `npm run check:browser` |
| a new page | `src/pages/`, with `Base` or `Stub` | `src/lib/nav.ts`; `noindex` if it is a stub |
| a post | `src/content/blog/<name>.md` | section 6 below, before the first real one |
| what the audit asks | `scripts/lib/grid-audit.mjs` | it runs inside the page, so it cannot import; plant a fault to show the new check fails |
| what the guard asks | `scripts/lib/build-guard.mjs` | a test in `build-guard.test.mjs` that breaks the stand-in build |

### 2. The guards after DL-40

`prototypes/` is archived evidence. No guard reads it. `src/` and `public/` are the originals.

| Check | Protects | Its original now |
|---|---|---|
| guard `fonts` | every file of `public/fonts` is in the build byte for byte; the licence text is there; the bundler emitted no other woff2 | `public/fonts` |
| guard `art` | every `pre.art` of every page has exactly the text of an art file (no row trimmed, no blank row lost, no hop frame in a page); the home page has the three wordmarks in the order the hero script takes them and her 27 layers, each with its own file's text; `404.html` exists and has its digits | `src/art` |
| guard `character` | she is one labelled image, her layers `aria-hidden` and without `data-hero`; her eight colours are in her nine rules and nowhere else; the quote and the credit read letter for letter; the credit is on the home page only | constants in the guard, from spec 3.1 and 6.9 and the owner's decisions Q32, Q34, Q37, Q38 |
| guard `media` | every figure's padding comes from its image's own size; no image in a post outside a figure | the build itself |
| guard `preload` | each page preloads the font file its upright `@font-face` rule names | the build itself |
| guard `origin` | nothing is fetched from another origin | `site` in `astro.config.mjs` |
| `src/lib/art.test.mjs` | every art file is a rectangle of quarter blocks and spaces ending in one newline; her three sizes; no quarter of a cell inked by two layers | the files themselves |
| `src/styles/runs.test.mjs` | each border run is its one character, longer than the sheet is wide | the file itself |
| `src/scripts/scripts.test.mjs` | the two small inline scripts are the script blocks of the spec | `docs/design/spec.md` |
| `src/hero/hero.test.mjs` | the wordmarks are rectangles, a hop frame differs only in the b columns, and the core behaves as spec 6.4 to 6.7 | the art and the spec's numbers |
| the audit, web font | the text is set in the web font, so a font file the browser cannot read fails | the browser |

**The build guard holds the build to the sources. It does not judge the sources.** A font or
an art file that is changed and built again passes it; that is what "`src/` is the authority"
means. A source damaged by accident meets the unit tests (art, runs) or the audit (font).

### 3. How to run things here

- `npm run gate` is `check`, `test`, `build`, `size`, `guard`. It needs no browser. Everything
  else needs a build first and serves it itself on a free port.
- **You build into `dist/`.** Master and UI Lead build elsewhere with `--outDir` and pass
  `--dist`. `astro build --outDir` onto `/tmp` fails (a rename across disks): build into
  `dist/` and copy.
- `npm run dev` holds a lock, so one session runs it at a time. `npm run preview` on a build
  is the usual way to look. Both detach; stop yours with `npx astro dev stop` or
  `npx astro preview stop`.
- **This machine has Node 24.18.1; CI has Node 22** (`.nvmrc`, `engines` 22.23.4 or later).
  No difference has shown. Earlier entries rehearsed CI under Node 22.24.0 from the official
  tarball.
- **Playwright:** Chromium and Firefox work. **WebKit is installed and does not start here**:
  `--browser webkit` exits 3. WebKit is measured by the cross-platform workflow only.
  Lighthouse uses the installed Chrome, or Playwright's Chromium.
- **To prove a commit stands alone**, as Master does before pushing: copy the tracked files
  of `src`, `public`, `scripts`, the root config and `docs/design/spec.md` into an empty
  folder, link `node_modules` into it, run `npm run gate` there. `spec.md` is needed: one
  test reads it. Do not run `npm ci` under `/tmp`.
- **Commit your own paths by name**: `git add <paths> && git commit -m "..." -- <paths>`.
  The three sessions share the working tree and the index. Never push.
- The repo is public: no path under the home directory in a committed file.
- Scratch files and logs of a block go in `reports/<name>/`. `reports/` is git-ignored and
  left out of the type check.

### 4. Traps, each of which cost time

1. **`/tmp` has a quota for the user and other sessions fill it.** While it is full, a shell
   command still runs and its output is lost, and `npm test` fails with "Unknown system error
   -122". Send output to a file under `reports/` and read the file; run with
   `TMPDIR=<folder under reports/>`.
2. **Astro drops whitespace between elements.** A space that matters between two inline
   elements is written `{' '}` (the quote in `Character.astro`). An HTML parser also drops
   one newline straight after `<pre>`, so art is written with a newline of its own in front.
3. **The CSS minifier folds `animation-timeline` into the `animation` shorthand**, which
   breaks the table's arrow in Chromium. The `!important` on that timeline in `global.css`
   stops it. Keep it; any new `animation` plus `animation-timeline` pair needs the same.
4. **Timed checks on a busy machine.** With other sessions running browsers, Lighthouse
   scored 94 on a build that scores 100 alone, and motion budgets moved. Run Lighthouse,
   motion mode and `check:browser` one at a time with nothing else of yours running, note
   the load average, and compare two builds in turn, not on different occasions.
   `check:browser -- --cpu <n>` slows the CPU on purpose.
5. **A margin is stored in 64ths of a pixel, rounded down.** With a fallback font whose
   character is 9.996px, a margin of one character measures 0.9988 of one. A check that
   compares a measured length with a multiple of the cell needs the fallback limits of spec
   2.4 (`columnLimit` and `widthLimit` in `grid-audit.mjs`).
6. **Linux cannot show a fallback-font fault of that kind.** Here Chromium and Firefox round
   the fallback's advance to 10px exactly. Chromium started with
   `--font-render-hinting=none --enable-font-subpixel-positioning` does not, and reproduces
   it (`reports/dl39/gutter.mjs`).
7. **Measure the cell from the text, not from the element.** A `pre` is as wide as its
   column; the hero once took its width for the art's and drew the pointer effect seven
   columns off. Use a `Range` over the contents.
8. **One clock.** A timer's `performance.now()` and a frame's timestamp are not the same
   clock: a hop timed by one and drawn by the other was sometimes never drawn. In the hero
   core, things start at the first frame after they are asked for.
9. **`hero.test.mjs` does not return on a wordmark whose rows differ in length**, so
   `npm test` hangs where it should fail. `src/lib/art.test.mjs` names the file at once when
   run alone. Found in DL-40 and not fixed. The fix is small: make the test, or the core,
   refuse art that is not a rectangle before it loops; or give `node --test` a timeout.
10. **`astro check` reads every `.mjs` under the repo** that `tsconfig.json` does not exclude.
    A scratch script with an unused import is a hint in the gate's output.
11. **A new check can be wrong while its page is right.** Twice a red check was the check's
    fault (the hop count, the gutter). Find out which before changing the site, and plant a
    real fault to show the corrected check still fails.

### 5. What is not tested

- A screen reader, on any system.
- Real devices by any tool: the owner looked in Safari on an iPhone and a Mac (Q41); a real
  Android phone, a real Windows machine and a real wide screen were not.
- WebKit, macOS and Windows anywhere but the cross-platform workflow, which runs by hand.
  After a change to layout, art or fonts, ask Master to run it.
- Seams in the site's own art, if it ever differs from the prototype's: the seam jobs draw
  `prototypes/` pages.
- A font that loads and lacks a character the page uses. Nothing checks the page's text
  against the font's subset.
- Lighthouse on a throttled real network; it runs against a local server.
- The pages with real content: every page but the sample post holds placeholder copy.
- Print, and zoom above 100 %.

### 6. What the content pass will need, in the order I would do it

1. **A guard for characters outside the font's subset** (in the brief since Phase 2). The
   web font holds 401 characters. A character outside it is drawn in a fallback font that
   may be wider than a cell, and the grid breaks only where that character stands. Read
   the built pages' text and fail on any character the font file does not hold, naming the
   file and the character. It belongs in the gate, before the first real post.
2. **`noindex`.** The four stubs, the 404 page, the styleguide and the sample post carry it
   (`noindex` on `Base`; `noindex: true` in a post's frontmatter). Take it off each stub as
   it gets real content, and decide with the owner whether the styleguide stays out.
3. **The sample post.** `src/content/blog/sample-post.md` exercises every Markdown element
   and is the only post. Keep it as a `noindex` fixture or move it out of the collection
   when a real post exists: the audit, the guard's `media` check and `check:browser` use it.
4. **A sitemap** (`@astrojs/sitemap` is the usual way; check the Astro 7 docs), leaving out
   what carries `noindex`. `site` and `base` are already set.
5. **RSS** for the blog (`@astrojs/rss`), with a `<link rel="alternate">` in `Base`.
6. **A share card.** `Base` writes Open Graph title, description and URL, and no
   `og:image`. A card in the site's own type needs an image made at build time; T6 allows
   no third-party request, so it is a file of the site.
7. **Long titles and long words in real copy.** The styleguide's worst-case block covers a
   60-character title; real content will find others. Run the audit at 320 px on every new
   page.
8. **`projects`** on the home page is a list in `index.astro`. When there are real projects
   it wants a collection like the blog's.
9. Not built and not asked for: a contact form, comments, analytics (out of scope in the
   master log).

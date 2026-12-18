# Master log

Master's record of the project: where it stands, what is decided, who is doing what, and what
is waiting on the owner. Status and Open questions are rewritten in place. The Log at the bottom
is append-only.

## Status
- **Phase:** the first pass is signed off (owner, 2026-12-18, Q40). Every line of "Done
  when" is met by Master's measurements (Log, "Phase 3") and the owner's Safari check found
  all seven points fine (Q41).
- **Master:** the pass is closed and every session is being cleared by the owner; all three
  handoffs are pushed. Waiting for the owner's word on what comes next. One run to read:
  cross-platform 50279781336. Handoff: `docs/briefs/master.md`.
- **UI Lead:** UL-36, the review (UL-17 to UL-21) and UL-37 done. Nothing open.
- **Dev Lead:** DL-40 done, verified and live; its handoff entry is in. Recorded and not
  started: DL-42 (`npm test` hangs on a ragged wordmark file) and DL-41 (a highlighter test
  that fails on a busy machine). Brief: `docs/briefs/dev-lead.md`.
- **Owner has kept:** the wide-screen layout as built (Q28), the subtler pointer and tap
  effect (Q29), the wordmark with the narrower F-o gap (Q30) and the character in her band
  (Q39). No part of the live site is known wrong.
- **Deploy target:** a new GitHub repo `WobbbleFoot/personal-website-v2`, served at
  `https://wobbblefoot.github.io/personal-website-v2/`. So `site` is
  `https://wobbblefoot.github.io` and `base` is `/personal-website-v2`. The repo exists (public,
  created 2026-12-16) and is the `origin` remote. `main` was first pushed on 2026-12-16 and
  Pages builds from GitHub Actions. The deploy workflow runs on every push to `main` that
  touches more than docs, and first succeeded on 2026-12-16. Master pushes `main` freely (P10).

## Open questions for the owner
None.

## Feedback from the owner
- **2026-12-17, on the live home page at 1920 px wide:** "There is a lot of dead space to the
  left and the right of the page. I want it to be used coherently without appearing cluttered.
  Maximum elegance." Routed as UL-26. Led to the wide-screen checkpoint; answered by Q25.

- **2026-12-17 19:36, with a picture** (`bocchi.png`, a flat vector portrait of a pink-haired
  figure on black; kept outside the repo): "I want you to integrate this image seemlessly in
  the website design. make it into ascii art if you can but it must be instantly
  recognizable. I want you to integrate this picture elegantly and to the best possible way
  into the design of the website no matter what. failure is unacceptable but the result
  should also be immaculate else it is failed." Routed as UL-31, then DL-36. Open with the
  owner: the picture is another artist's signed work of a character someone else owns, on a
  public site; and D3, if the design needs more colour than one sparing accent.
- **2026-12-17 19:43, on the same picture:** "I want only the character in the picture
  integrated, not the whole picture itself. Yall must do this flawlessly". Added to UL-31:
  the figure alone, cut from its black rectangle.

- **2026-12-17 22:00, on the band:** "Oops, I want the direction reversed so the image faces
  the quote. Do this with no mistakes go go go". It replaces the sides given in Q35. Master's
  reading: from 750 px up she stands at the right and the quote at the left; she is not
  mirrored. Routed as UL-35 and into DL-36.

## Answers from the owner
- **Q40, 2026-12-18 (sign-off).** With Master's report against "Done when" in front of them:
  sign off; not yet, changes first; later. Answer: sign off. The first pass is closed.
- **Q41, 2026-12-18 (Safari on iPhone and Mac, seven points, first asked as Q9 and Q24).**
  The wordmark solid with no hairlines; no hairlines inside the character; borders meet at
  every corner; nothing jumps when the font loads; page changes smooth or instant; the
  intro does not replay on coming back to home in the same tab; sections further down rise
  in on scrolling. Answer: all seven fine.
- **Q39, 2026-12-17 23:00 (on the live site at `06cb2c8`).** The character as built: the
  quote at the left and she at the right, facing it, not mirrored; on a phone she above the
  quote; the artist credited in the footer. Options: keep as built; I meant her mirrored;
  adjust something; not looked yet. Answer: keep as built.
- **Q35 to Q38, 2026-12-17 21:47 (the character's band, on UI Lead's screenshots).**
  - Q35, the quote on wide screens (beside her face, either side; under her as on v1;
    something else)? Answer: "The image to the left of the screen the quote to the right of
    the screen for bigger screens and the image above and the quote below for smaller
    screens".
  - Q36, the phone-size eyes, redrawn (good now; still off)? Answer: "Yes, good now".
  - Q37, the quote's wording (v1's "it was easy"; "it's easy")? Answer: v1's.
  - Q38, the credit line naming character, series and artist (as written; change it)?
    Answer: "Just credit the artist". `README.md` corrected; the footer line is UL-34.
- **Q31 to Q34, 2026-12-17 20:47 (the character, on UI Lead's screenshots).**
  - Q31, is this the integration you want (yes, build it; right idea, adjust; wrong place or
    style)? Answer: "Everything looks good but can you do something about the 360 version?
    Due to the white sclera of the eyes the image looks horrifying. The rest are good".
  - Q32, her colours (her own, eight beyond D3; the site's palette only; coral hair with her
    own details)? Answer: her own colours. D3 is amended.
  - Q33, the wide home page (stack the four sections beside her; keep two by two and find
    her another place)? Answer, in place of both: "I was honestly thinking giving her her
    own section under the WobbbleFoot banner but above the rest of the functional elements
    of the website. My original v1 website had a quote that went "I chose to program not
    because it's easy, but because I thought it was easy" -Me, that was under a Ryo image
    from bocchi the rock, Refer to v1 if you want to refer what i am talking about. I would
    like a similar setup for v2 with the ascii image". v1 is
    `WobbbleFoot/personal-website-v1`; its wording is "because it was easy".
  - Q34, publishing her, given that the art is made from a drawing signed "vb.o" of a
    character from a published series (publish with a credit; publish without; hold)?
    Answer: publish with a credit. `README.md` has a Credits section; the footer line is
    UL-33.
- **Q30, 2026-12-17 (on the live site at `e0badea`).** The wordmark with the o under the F's
  arm (gap 100 px to 60 px), ending 40 px short of the sheet's right edge: keep as built;
  gap right, fix the edge; gap still too wide; not looked yet. Answer: keep as built.
- **Q28, 2026-12-17 (on the live site at `0128903`).** Is the wide home page, direction C as
  built, what the owner wanted? Options: keep as built; adjust it; not looked yet. Answer:
  keep as built.
- **Q29, 2026-12-17.** The subtler pointer and tap effect: keep as built; too faint now;
  still too much; not looked yet. Answer, in the owner's words: "The gap between F and o in
  WobbbleFoot big text is a little too wide, reduce it. rest is good, keep as built". So
  the effect is kept, and the wordmark's F-o gap is routed as UL-32, then DL-38. The owner's
  screenshot stays out of the repo: it shows unrelated browser tabs.
- **Q27, 2026-12-17 (on the live site at `fa15223`).** The pointer and tap effect on the
  wordmark, now thinning with quarter blocks: keep or adjust? Options: keep as built; make it
  subtler; make it stronger; not looked yet. Answer: make it subtler. Routed as UL-30, then
  DL-35.
- **Q25, 2026-12-17 (wide-screen checkpoint).** Which of UI Lead's three directions for
  screens wider than about 1500 px? Options: C, Wide (UI Lead's recommendation): a page of 146
  characters under a double-size wordmark, sections two by two; B, Rail: the 80-character
  column with the phone-size nav and wordmark in a rail beside it; A, Magnify: the same page
  drawn 1.5 times larger; none of these. Answer: C, Wide. Judged from the prototype and the
  1920 px screenshots in `docs/design/screenshots/wide/`.
- **Q26, 2026-12-17.** In C, where do code blocks, tables and images go on a blog post?
  Options: in the right column, as prototyped; stay in the text with only the contents at the
  right. Answer: the right column.
- **Q21 to Q23, 2026-12-17 (hero checkpoint, on the live site at `e2dfd1f`).** Assemble speed
  (0.7 s, left to right): keep. Typing speed (just under 1 s, cursor blinks four times): keep.
  Idle hop (every 6 s, three times): keep. The pointer and tap effect was excluded from the
  checkpoint as known wrong (UL-23); Master asks about it once it is fixed.
- **Q24, 2026-12-17.** Safari check on iPhone and Mac: not checked yet. Master asks again;
  nothing is blocked on it.
- **Q16, 2026-12-17.** Which Apple devices for the Safari checks? Answer: iPhone and Mac.
- **Q17, 2026-12-17.** May Master start the cross-platform check on GitHub itself? Answer: yes,
  run it when ready. P10 is extended.
- **Q18, 2026-12-17.** Which placeholder line for pages with no real content? Options: "Nothing
  here yet.", "Coming soon.", "Under construction.", own line. Answer: "Under construction."
- **Q19, 2026-12-17.** Delete the three local `archive/` branches of the scrapped attempt?
  Answer: delete. Master deleted `archive/old-main`, `archive/old-lead-dev` and
  `archive/old-lead-ui`.
- **Q20, 2026-12-17.** Scroll reveals: a 350-byte script that works everywhere, CSS only
  (Chrome 146 and later), or none? Answer: the tiny script. T5 stands as a preference.
- **Q8, 2026-12-17 (plan gate).** How should the site load its fonts, given that Astro 7.5.2's
  Fonts API cannot produce the measured fallback fonts? Options: hand-written rules
  (recommended), hybrid, Fonts API only. Answer: hand-written rules. T6 is amended.
- **Q9, 2026-12-17.** Will the owner check the live site in Safari on an iPhone or Mac, at the
  hero checkpoint and at the end? Answer: yes. Checklist: the wordmark is solid with no
  hairlines; box borders meet at every corner; nothing jumps when the font loads; moving
  between pages is smooth or plainly instant.
- **Q10, 2026-12-17.** Add a manually triggered check on GitHub's macOS and Windows machines?
  Answer: yes (DL-19).
- **Q11, 2026-12-17.** Add a README.md at the repo root? Answer: yes; Master writes it.
- **Q12, 2026-12-17.** Supply a real tagline and contact line now? Answer: keep placeholders.
- **Q13, 2026-12-17.** Should the intro replay on returning to the home page? Options: once per
  session (recommended), every time. Answer: once per session.
- **Q14, 2026-12-17.** Block every deploy on an automated grid check? Answer: yes.
- **Q15, 2026-12-17.** Approve the reviewed Phase 2 plan? Options: approve with the review's
  changes (recommended), questions first, revise, original plan only. Answer: approve with
  changes.
- **Q6, 2026-12-16 (checkpoint).** Which font? Options: Inconsolata (UI Lead's and Master's
  recommendation), JetBrains Mono, Intel One Mono. Answer: JetBrains Mono. Known cost from UI
  Lead's tests: faint seams in solid block art in 4 of 7 runs, which the wordmark must solve.
- **Q7, 2026-12-16 (checkpoint).** Which accent? Options: amber (recommended), cobalt, coral.
  Answer: coral, and drop the light theme: "if people dont like dark, then my website isnt for
  them". D3 is amended to dark only.
  A first round of these two questions was withdrawn by the owner as a mistake and is not
  recorded.
- **Q3, 2026-12-16.** Stay on Astro 6.x or move to Astro 7? Context: `npm audit` reported 6
  advisories (1 critical, 1 high, 3 moderate, 1 low) in `astro`, `sharp`, `esbuild`, `svgo`
  and `css-what`; the only fix offered was `astro@7.5.2`; the Astro 6 docs are an unmaintained
  snapshot. None of the flagged paths is used by a static build of the owner's own content.
  Answer: move to Astro 7 now. D1 is amended.
- **Q4, 2026-12-16.** Add a 404 page to scope? Answer: yes. Added as S6.
- **Q5, 2026-12-16.** Turn Astro's anonymous telemetry off on this machine? Answer: yes. Master
  ran `npx astro telemetry disable`; it reported telemetry disabled.
- **Q1, 2026-12-16.** Where does this deploy? Options: the existing `wobbblefoot.github.io` repo
  at the root URL; a new repo with a project URL; a new repo with a custom domain. Answer: a new
  repo with a project URL, named `personal-website-v2`.
- **Q2, 2026-12-16.** Should the new repo be public or private? Answer: public. The owner
  then said to create it; Master ran `gh repo create personal-website-v2 --public` and added it
  as `origin` without pushing.
- **2026-12-16.** Claude must never appear as a co-author or contributor on GitHub. Every commit
  carries the owner as its only author (`CLAUDE.md`, Git).

## Closed decisions
Settled with the owner in the project brief of 2026-12-16. To change one, a lead logs a request
and Master takes it to the owner.

### Product and design (D)
- **D1. Stack.** Astro 7, static output, Node 22, deployed to GitHub Pages by GitHub Actions.
  Astro APIs are checked against the current docs, not memory. (The brief said Astro 6; the
  owner amended it to Astro 7 on 2026-12-16, see Q3.)
- **D2. Grid.** A strict character grid. One monospace family for everything. Widths in `ch`,
  heights in whole line-heights, so every character sits in exactly one cell and box-drawing
  borders connect cleanly. The layout shrinks in whole-character steps. Images and other media
  are padded to land back on the grid.
- **D3. Colour.** Near-black and off-white plus exactly one accent, coral, used sparingly. One
  theme: dark. No light theme, no theme toggle, and nothing follows the system setting. (The
  brief asked for dark and light themes with a toggle; the owner dropped the light theme on
  2026-12-16, see Q7.) One exception since 2026-12-17 (Q32): the character on the home
  page is drawn in eight colours of her own, used in her and nowhere else.
- **D7. Font.** JetBrains Mono (owner, 2026-12-16, see Q6).
- **D4. Navigation.** A plain box-drawn nav bar. No keyboard shortcuts, command palette or fake
  terminal prompt.
- **D5. Motion.** Page transitions, small text effects (typewriter reveal, blinking cursor,
  scramble on hover), scroll reveals, and an animated hero.
- **D6. Hero.** "WobbbleFoot" as a large ASCII wordmark that assembles on load and reacts to the
  cursor.

### Technical constraints (T)
- **T1. Page transitions** use native cross-document view transitions in CSS, plus Astro
  prefetch. No client router. Browsers without support simply navigate.
- **T2. Animated ASCII** renders into a single `pre` (replace `textContent` once per frame) or a
  canvas, never one element per character. The first frame is server-rendered, so the page is
  complete without JavaScript and nothing shifts on load. It pauses when off screen. Decorative
  ASCII is `aria-hidden` and sits beside real headings and text.
- **T3. Animate only `transform` and `opacity`.** Elements may leave the grid mid-animation but
  must rest on it.
- **T4. Reduced motion.** Everything honours `prefers-reduced-motion`.
- **T5. CSS first.** Prefer CSS over JavaScript for effects. Verify browser support before
  relying on a newer CSS feature and provide a fallback.
- **T6. Fonts** are self-hosted with hand-written `@font-face` rules: woff2, subset, with a
  metric-matched fallback. No third-party requests of any kind. (The brief said "through
  Astro's Fonts API"; the owner amended it on 2026-12-17, see Q8, because that API cannot
  produce the measured fallback fonts.)
- **T7. Budgets.** No UI framework runtime. Under 10 KB of gzipped JavaScript on the home page,
  zero layout shift, Lighthouse mobile performance and accessibility at 95 or above.
- **T8. Prior art.** Study the-monospace-web and WebTUI for technique, but write our own CSS.
  Neither is a dependency.

### Scope of the first pass (S)
- **S1.** Repo setup: Astro project, CI deploy workflow, `CLAUDE.md`, the `docs/` structure.
- **S2.** The grid design system as CSS tokens and components: typography, boxes and borders,
  nav bar, links, buttons, lists, tables, code blocks, dividers. (The theme toggle left scope
  with the light theme, D3.)
- **S3.** A `/styleguide` page showing every component, with a toggleable grid overlay to prove
  alignment.
- **S4.** A finished home page with the wordmark hero and all four motion types working.
- **S5.** About, projects, blog and contact as on-grid stub pages reachable from the nav, plus a
  blog content collection with one sample post so prose styling is proven.
- **S6.** An on-grid 404 page (added by the owner on 2026-12-16, see Q4).
- **S7.** A character in block art on the home page, in a section of her own under the
  wordmark and above the four sections, with a quote under her and a credit in the footer
  (added by the owner on 2026-12-17, see Q31 to Q34).
- **Out of scope:** real content, any page beyond these, analytics, comments, a contact form.

### Done when
- `astro check` and `astro build` pass, and the deploy workflow succeeds.
- Screenshots at 360, 768 and 1440 px wide, in the dark theme (the only one, D3), show every
  character and border on the grid overlay. Since the owner's wide-screen pick (Q25) the same
  holds at 1920 and 2560 px.
- The Lighthouse and JavaScript budgets in T7 are met, with the numbers recorded in this log.
- The site is fully readable with JavaScript disabled and with reduced motion on.
- All three logs are current enough to resume from cold.

### Sequence
- **Phase 0 (Master):** docs structure, `CLAUDE.md`, both briefs. Done.
- **Phase 1 (parallel):** UI Lead writes the spec and prototype. Dev Lead scaffolds Astro, CI,
  the layout shell, theming and the content collection.
- **Checkpoint:** Master brings the owner the font and accent choices as multiple-choice
  questions. Nothing visual is built in `src/` until the owner answers.
- **Phase 2:** Dev Lead implements the design system, styleguide and home page from the spec.
  UI Lead reviews against the spec and logs discrepancies. Inside it, the **owner hero
  checkpoint**: Master deploys the home page with the hero and one styled stub page and asks
  the owner about assemble speed, typing speed, the pointer effect and the hop, plus the
  Safari checklist (Q9).
- **Wide-screen checkpoint (added 2026-12-17):** UI Lead prototypes three directions for using
  a wide screen; Master brings them to the owner as a multiple-choice question with
  screenshots; the pick goes into spec 1.2 and section 7; Dev Lead builds it; then UI Lead's
  review. Until then the 80-character cap stands on the live site. Held on 2026-12-17: the
  owner picked direction C (Q25, Q26). Open: the spec (UL-28), then the build (DL-34).
- **Phase 3:** Master verifies against Done when and reports. Master also runs the grid audit
  in Firefox, the font-blocked and motion modes, `npm run check:live` after the deploy, and
  the cross-platform workflow; asks the owner for the second Safari check; and tells Dev Lead
  to retire the source guard and repoint the build guard (end of the prototype freeze).
- **Next, not part of this pass: content pass.** Real about, project and post content; the
  real tagline and contact line; `noindex` removed page by page; a guard for characters
  outside the font subset; then RSS feed, sitemap and share card image.

### Process (P), decided by Master on 2026-12-16
- **P1. Fresh start.** The owner deleted the earlier GitHub repo and asked for a build from
  scratch. `main` has a new history with no earlier commits. The earlier local branches are kept
  under `archive/` and are never read, merged or pushed. The dead `origin` remote was removed.
- **P2. Global new-project protocol.** `/office-hours` is skipped: the owner's brief is the
  design doc and its decisions are closed. UI Lead runs `/design-consultation` while writing the
  spec. Master runs `/autoplan` over the briefs and spec at the checkpoint, before Phase 2.
- **P3. One record.** This log is the plan and the decision log. There is no separate `PLAN.md`
  or `DECISIONS.md`.
- **P4. `DESIGN.md`** at the root is a pointer to `docs/design/spec.md`, so design skills find
  the system.
- **P5. Shared working tree.** All three sessions commit on `main` in one working tree, each
  committing its own paths by name (`CLAUDE.md`, Git).
- **P6. Phase 1 boundary in `src/`.** Structure, theming mechanism and placeholder text only,
  in system monospace. Fonts, accent, components and motion wait for the checkpoint.
- **P7. Tooling.** npm. Node 22 pinned in `.nvmrc`, `engines` and CI; CI is the reference since
  this machine runs Node 24.
- **P8. Astro version.** Superseded on 2026-12-16 by the amended D1: the project moves from
  6.x to 7.x.
- **P9. Verification.** Dev Lead writes the screenshot, JavaScript-size and Lighthouse scripts.
  Master runs them in Phase 3 and records the numbers here.
- **P10. Pushing (owner, 2026-12-16).** Master may push `main` freely, without asking each
  time. Master is the only session that pushes, pushes `main` only, and checks each batch for
  credit trailers and non-noreply emails first. Master may also start the manual
  "Cross-platform grid and seams" workflow (Q17). Force-pushes and other changes on GitHub
  still need the owner's go.
- **P11. Commit email (owner, 2026-12-16).** The repo is public, so commits carry the owner's
  GitHub noreply address, set in this repo's local git config. Every session inherits it;
  leave it as it is.
- **P12. Plan review (2026-12-17).** `/autoplan` ran over the Phase 2 plan in four phases (CEO,
  design, DX, engineering) with an independent reviewer in each; no outside-model reviewer was
  available. Its accepted items live in the two briefs as numbered DL and UL items. The full
  review record is kept outside the repo in gstack's project folder.
- **P13. Prototype freeze.** Until Phase 3 sign-off `prototypes/` is the authority for fonts,
  art and border runs, and guards compare the site with it. After sign-off `src/` is the
  authority, the source guard is removed, the build guard compares `dist/` with `src/`, and
  `prototypes/` is archived evidence.
- **P14. Separate builds.** Dev Lead builds into `dist/`. UI Lead and Master build into their
  own directory, and every logged number cites the commit it was measured at.
- **P15. Accepted, untested risks.** An Android phone the owner does not own; anything in
  Safari beyond the owner's checklist. Seams in WebKit are measured since run 50187021187
  (Playwright's WebKit on macOS, not Safari itself).
  Windows scaling and the Consolas and Menlo fallbacks are measured since run 50157939412.

## Log

### 2026-12-16 · Phase 0
- Owner supplied the project brief, then said the earlier `personal-website-v2` GitHub repo is
  deleted and this is a fresh project from scratch. Confirmed the repo no longer resolves.
- Reset `main` to an empty history; moved `main`, `lead/dev` and `lead/ui` from the earlier
  attempt to `archive/old-main`, `archive/old-lead-dev`, `archive/old-lead-ui`; removed `origin`.
- Read the current Astro docs for the facts the Dev Lead brief relies on. Findings are in that
  brief, with what could not be confirmed.
- Wrote `CLAUDE.md`, `DESIGN.md`, both briefs and both log templates.
- Owner reviewed the Phase 0 plan and raised no objection to P2, P3 and P4.
- `/build-check` ran nothing: the repo declares no checks. Once the scaffold exists, Master adds
  a `gstack:verify:` line to `CLAUDE.md`.
- Owner said to create the repo, then to push and enable Pages. Before pushing, found the
  commits carried the owner's personal email. Asked; the owner chose the GitHub noreply address.
  Set it in the repo's local git config, re-stamped the five unpushed commits (content
  unchanged, new hashes), pushed `main`, and set the Pages source to GitHub Actions.
- Gave the owner a start prompt for each lead. The owner started both; Phase 1 is open.
- Asked Q1 and Q2. Q1 answered (see Answers); Q2 left open. The owner also restated that Claude
  is never credited on GitHub; checked that the first commit has no such trailer.

### 2026-12-16 · Phase 1 · Dev Lead scaffold verified
- Dev Lead logged Phase 1 complete (commits `229c27e` to `49f9259`). Master re-ran the gate on
  that tree, Node 24.18.1: `npm run check` 0 errors, 0 warnings, 0 hints (17 files);
  `npm test` 6 of 6 pass; `npm run build` 7 pages. Read the workflow, `astro.config.mjs` and
  `package.json`: `site` and `base` match the deploy target, Node 22 is set in CI, and `src/`
  references no third-party URL apart from one prose link in the sample post.
- Phase 1 boundary (P6) held: system monospace, two placeholder colours, four lines of nav
  layout CSS, no fonts, accent, components or motion.
- JavaScript on the home page, gzipped, as measured by Dev Lead: 1,667 B of the 10 KB budget
  (prefetch 1,023 B, theme toggle 447 B, head theme script 197 B). Master has not re-measured;
  the Phase 2 script will.
- Routed Dev Lead's requests: (1) advisories to the owner as Q3; (2) `CLAUDE.md` now lists
  `npm test` and the `gstack:verify:` line; (3) the Dev Lead brief points at
  `v6.docs.astro.build`; (4) Pages source was already set; (5) the four spec questions are in
  the UI Lead brief, and the 404 page is Q4.
- Two Dev Lead choices to confirm at the checkpoint, since they shape the design: the theme
  toggle is two-state with no "back to system", and `engines.node` is `>=22.18.0` (not 22.12)
  because `npm test` imports a `.ts` file directly.
- Pushed `main` at `01a4db1`. The deploy workflow ran for the first time and succeeded (run
  49964313860: build 28 s on Node 22, deploy 10 s). All seven routes return 200 at
  `https://wobbblefoot.github.io/personal-website-v2/`. The live site is the unstyled Phase 1
  placeholder. First "Done when" item (check, build and deploy pass) holds as of this commit.

### 2026-12-16 · Phase 1 · owner answers Q3 to Q5
- Asked Q3 (Astro version), Q4 (404 page) and Q5 (telemetry) as multiple-choice questions.
  Answers: move to Astro 7; add a 404 page; turn telemetry off. Details under Answers.
- D1 amended to Astro 7, P8 superseded, S6 added. The Dev Lead brief has a new open task, the
  Astro 7 upgrade, with its own done-when list. The UI Lead brief asks for a 404 wireframe.
- Ran `npx astro telemetry disable` on this machine.
- Both leads are running sessions and will not see brief changes until they re-read. Gave the
  owner a one-line nudge for each.

### 2026-12-16 · Phase 1 · Astro 7 upgrade verified
- Dev Lead logged the upgrade (commits `2378a62` to `9ff909b`): `astro` 7.5.2, `engines.node`
  `>=22.23.4`, one template fix for the new `compressHTML` default, `actions/checkout@v7`.
- Master re-ran the gate on that tree, Node 24.18.1: `npm run check` 0 errors, 0 warnings,
  0 hints (18 files); `npm test` 6 of 6; `npm run build` 7 pages. Installed Astro is 7.5.2.
- `npm audit`, run by Master: 4 moderate, down from 6 with 1 critical and 1 high. All four are
  one chain (`css-what` through `css-select` and `svgo` into `astro`). Dev Lead traced `svgo` to
  an optional SVG optimizer this project does not enable; the only offered "fix" is a downgrade
  to Astro 5. Accepted as is; re-check when dependencies next move.
- Home page JavaScript, gzipped, by Dev Lead's measurement: 1,732 B of the 10 KB budget.
- Routed Dev Lead's requests: `CLAUDE.md` now explains the detached dev and preview servers;
  the Dev Lead brief carries the Node 22.23.4 floor and marks the upgrade done; the table
  inline-style question is in the UI Lead brief.
- Rule for Phase 2 templates, from Dev Lead: Astro 7 drops whitespace between inline elements,
  so a wanted space is written `{' '}`.
- Pushed `main` at `2025475`. Deploy run 49965959234 succeeded with `actions/checkout@v7`. The
  live site reports "Astro v7.5.2", all seven routes return 200, and the blog index shows
  "Sample post 2026-12-16" with its space.

### 2026-12-16 · Checkpoint · font, accent, dark only
- UI Lead logged the spec and prototype (commits `467acf3`, `a0feb87`): a 1,678-line spec in
  seven sections plus evidence, a static prototype, 32 evidence files. Master looked at the
  font and accent screenshots, checked the commits for credit lines, private strings and
  external requests (none), and pushed. A docs-only push starts no deploy, as designed.
- Asked the checkpoint as two multiple-choice questions (Q6, Q7). Owner: JetBrains Mono, coral,
  and drop the light theme. D3 amended, D7 added, the theme toggle removed from S2, Done when
  now says dark theme only.
- Consequences Master drew from "dark only", for the owner to overrule if wrong: no theme
  toggle, no head theme script, nothing stored, nothing follows the system setting.
- Open risk: JetBrains Mono showed faint seams in solid block art in UI Lead's tests, and the
  wordmark is block art. The UI Lead brief requires a proven fix or a logged failure.
- Routed UI Lead's requests: scaffold-versus-spec differences are in the Dev Lead brief under
  Phase 2; the grid audit goes into the screenshot script; `CLAUDE.md` grid rules now say the
  font size sits on `body`.
- New open tasks: UI Lead makes the spec final; Dev Lead removes the light theme and builds
  the measurement scripts. Phase 2 opens after the final spec and `/autoplan` (P2).
- UI Lead skipped the outside-voice and paid mockup steps of `/design-consultation` because
  they send the brief to outside services. Master agrees with that call.

### 2026-12-16 · Dark only and measurement scripts verified
- Dev Lead logged both jobs (commits `53c59db` to `e469f6b`): light theme, toggle, head script
  and `localStorage` removed; `npm run size`, `npm run shots`, `npm run lighthouse` added; CI's
  command now ends with `npm run size`.
- Master re-ran on that tree, Node 24.18.1: `npm run check` 0 errors, 0 warnings, 0 hints;
  `npm test` 14 of 14; `npm run build` 7 pages. No theme code is left in `src/`.
- Numbers measured by Master on the unstyled dark scaffold:
  - `npm run size`: 1,082 B gzipped on the home page, 10.8% of the 10,000 B budget (one file,
    the prefetch script).
  - `npm run lighthouse` (13.9.0, mobile, median of 3): home performance 100, accessibility
    95, layout shift 0; styleguide performance 100, accessibility 95, layout shift 0.
    Accessibility sits exactly on the limit because one audit fails, `target-size`.
- `npm run shots` fails by design until Phase 2: Dev Lead reports 291 of 480 boxes off grid on
  the unstyled scaffold, and 0 of 149 on UI Lead's prototype with the same audit code. Master
  did not re-run it.
- Risk carried to UI Lead: the JetBrains Mono row is 22 px, under the 24 px that `target-size`
  wants. Added to the UI Lead brief as items 5 and 6 of its open task, with the skip-link
  question.
- Routed: `CLAUDE.md` lists the three measurement commands and the gate now ends with
  `npm run size`; the Dev Lead brief marks the task done.
- Pushed `main` at `eb62956`. Deploy run 49972390955 succeeded, including the new
  `npm run size` step in CI. The live site declares `color-scheme: dark` and carries no toggle
  or theme script.

### 2026-12-16 · Final spec received
- UI Lead logged the spec as final (commits `60290cb`, `93d5adf`): JetBrains Mono, coral, dark
  only; 1,764 lines; prototype rebuilt; 52 new evidence files.
- Master looked at `proto.1440.png` and `seam-proof.png`. The untreated wordmark shows seams at
  1.5x in Chromium, Firefox and WebKit; with the eight-shadow seam guard it is solid in all
  nine runs. The spec holds no leftover runner-up font, accent or light-theme value.
- Final metrics: cell 10 x 22 px; columns 30 at 320 px, 34 at 360, 74 at 768, 80 at 1440;
  coral `#ff7f6e` at 7.83:1 on `#0e0e0d`; text 15.61:1. Grid audit on the prototype: 144
  boxes, 0 off grid. axe-core `target-size`: 0 failures across 26 targets, passed on spacing
  because the 22 px row is under 24 px.
- Not verified by UI Lead, carried into Phase 2 and Phase 3: Safari on macOS and iOS; WebKit at
  real device pixel ratios above 1 (emulated with zoom here); the seam guard at 1.25x and
  1.75x; Menlo and Consolas fallback metrics; Lighthouse's own `target-size` on the built site.
- Routed UI Lead's requests: the scaffold-versus-spec list in the Dev Lead brief is replaced
  with the final one; `CLAUDE.md` grid rules carry the 10 x 22 px cell.
- For the owner, optional: a look at the wordmark in Safari on an iPhone or Mac, and on a
  Windows laptop at 125 % scaling, would close two gaps no session can test on this machine.

### 2026-12-17 · Plan review closed, Phase 2 open
- `/autoplan` finished overnight: 42 minutes of review across four phases, about 100 findings
  from seven reviewer passes. No critical gap remained. Themes that came up in more than one
  phase: the first second of the home page; checks that could pass without checking; the
  prototype as a second source of truth; platforms no session here can render.
- The owner answered eight questions (Q8 to Q15), taking every recommendation. T6 amended.
- Both briefs rewritten as current-state text. Map from the review's accepted items to brief
  items:
  - Feasibility spikes and fail rule: DL-1, DL-3, DL-4; seam spike UL-13 to UL-15.
  - Fonts: DL-5, UL-1; who tests what cannot be tested here: UL-2, DL-19, Q9.
  - Guards and the gate: DL-8, DL-9, DL-10; their end: Dev Lead brief "Later", P13, UL-16.
  - Measurement scripts: DL-11 to DL-17; CI: DL-18, DL-19.
  - The first second, late script, session rule, hop cap, reveals: UL-3 to UL-7, DL-20, DL-14.
  - States and small decisions: UL-8 to UL-12, DL-6, DL-7, DL-7a.
  - Hero structure and tests: DL-20 to DL-25; owner checkpoint: DL-26, DL-27.
  - Review method: UL-17 to UL-21, DL-28, DL-29.
  - Master's own items: README (Q11), Phase 3 additions and the content pass (Sequence), the
    Safari checklist (Q9), `CLAUDE.md` gate line and Measurements text once Dev Lead logs that
    `npm run gate` and the new script flags exist.
- Not taken, as parts nobody asked for with no present harm: Lighthouse in CI, stable error
  tags, a meta CSP, SHA-pinned actions, AI-generated mockups.
- Wrote `README.md`. `CLAUDE.md` ownership now names `README.md` and `.gitattributes`.
- The machine had restarted overnight, so the owner started fresh UI Lead and Dev Lead
  sessions from new start prompts on 2026-12-17, about 14:15.

### 2026-12-17 · Phase 2 · site foundation verified
- Dev Lead logged at 14:46 (commits `f07d546` to `14d182e`): both spikes pass (Markdown
  figures, table wrapper and three-group code at build time; art survives the build); fonts
  hand-written per Q8; tokens, components, styleguide, stubs, post and 404 pages are in. The
  hero script, typewriter and cursor wait for UI Lead's spec amendments. The tooling lane is
  still in progress and uncommitted.
- Master exported commit `14d182e` to a scratch folder and ran CI's command there on a clean
  `npm ci`: `npm run check` 0 errors, 0 warnings, 0 hints; `npm test` 36 of 36; `npm run
  build` 8 pages; `npm run size` 1,082 B gzipped, 10.8% of the budget. `dist/version.json`
  carries the commit.
- Grid audit by Master on that build, Chromium, 360, 768 and 1440 px, 8 routes: 1,347 boxes,
  and the only box flagged on every page is the clipped skip link, which spec 1.7 exempts; the
  committed script predates that exemption (DL-12 is in the uncommitted tooling work). No
  other box is off the grid. Master looked at the home page at 1440 and 360 px: wordmark, nav,
  boxes and rules sit on the overlay.
- Dev Lead's own numbers at `ba94d8a`, not re-measured by Master: Lighthouse mobile home 100
  performance, 100 accessibility, layout shift 0; styleguide 100, 100, 0. `target-size` now
  passes. Its throwaway audit found 0 boxes off the grid at six widths in Chromium and
  Firefox.
- Dev Lead chose to inline the stylesheet in every page (4,212 B gzipped; first contentful
  paint in Lighthouse 754 ms to 602 ms) and to keep fonts in `public/fonts/` so the build
  copies them byte for byte.
- Routed: Dev Lead's nine spec questions are UL-22 a to i in the UI Lead brief, plus one from
  Master (j, the home page's About placeholder copy).
- Pushed `main` at `f7c7e2f`. Deploy run 50142043506 succeeded. The live site reports that
  commit in `version.json`; all seven routes, the font, the licence text and the favicon
  return 200; `/no/such-page` returns 404 with the site's own page; the live woff2 has the
  same sha256 as `prototypes/fonts/`. The live site is now the styled grid design, with a
  static wordmark and tagline until the hero lands.

### 2026-12-17 · Phase 2 · hero and tooling verified, new deploy workflow
- UI Lead logged "spec amended for Phase 2" at 15:10 (commit `7bf0f46`): UL-1 to UL-15 and
  UL-22 done; the seam spike passes at every ratio (treated value 0 in 22 runs), so the canvas
  fallback is not needed. It replaced the brief's "800 ms after navigation start" late rule
  with "the failsafe has fired", read from the failsafe animation's own clock, and made
  scroll reveals start from a 350-byte script (owner confirmed, Q20). Budget in spec 5.7:
  wordmark visible 100 ms, at rest 800 ms, tagline 1,000 ms after first paint.
- Dev Lead logged "hero ready for the owner" at 15:30, a spec conflict at 15:33 (the seam
  guard turns the pointer effect's shade glyphs solid; routed as UL-23) and "tooling lane
  done" at 15:52 (commits `449ff39` to `e2dfd1f`).
- Master exported `e2dfd1f` to a scratch folder with a clean `npm ci` and ran both jobs of the
  new deploy workflow there: `npm run gate` exit 0 (`astro check` 0 errors, 0 warnings,
  0 hints; 198 of 198 tests; 8 pages; size PASS; guard PASS, 5 checks) and the grid job's
  command exit 0 (Chromium 160, every box and the focused skip link on the grid at 320, 360,
  768 and 1440 px).
- Numbers measured by Master on that build:
  - JavaScript on the home page: 3,542 B gzipped of 10,000 (35.4%); 2,460 B of 2,500 without
    the prefetch script.
  - Motion mode, Chromium: PASS. Wordmark at rest 665 ms (360 px) and 675 ms (1440 px) after
    first contentful paint unthrottled, 629 ms throttled at 360 px, budget 800. With scripts
    blocked the failsafe ends at 601 ms and the wordmark is at opacity 1.
- Dev Lead's numbers at `b5cb1f9`, not re-measured by Master: grid audit 0 off the grid at six
  widths in Chromium (2,856 boxes) and Firefox (2,832); font-blocked audit passes on DejaVu
  Sans Mono; motion mode passes in Firefox; Lighthouse mobile home 100 performance, 100
  accessibility, layout shift 0, and the same for the styleguide; `npm run check:browser`
  passes (hero loop stops off screen and when hidden, one `site-nav`, view transition
  finishes, 16 of 16 pages identical with JavaScript off).
- Routed: `CLAUDE.md` Commands rewritten for the new scripts and `npm run gate`; UL-23 to
  UL-25 in the UI Lead brief; "Open now" in the Dev Lead brief. UI Lead's two extra points
  for the owner's Safari check (the intro does not replay on returning to home; sections
  below the fold rise in on scrolling) are added to the checklist.
- Pushed `main` at `e2dfd1f`. Deploy run 50157688056 succeeded on the new workflow's first
  run: build (`npm run gate`), grid (Chromium audit on the runner) and deploy. `npm run
  check:live` by Master: that commit is live, 8 of 8 routes answer 200, an unknown URL gets
  the site's 404 page and its stylesheet, font and home link work from there.
- Started the manual "Cross-platform grid and seams" workflow (run 50157939412) under Q17.
- Owner hero checkpoint held as multiple-choice questions: assemble, typing and hop all kept
  as built (Q21 to Q23). No hero tuning is needed. Safari not checked yet (Q24).

### 2026-12-17 · Owner feedback: wide screens
- The owner opened the live site on a 1920 px screen and asked for the empty space beside the
  80-character column to be used, coherently, without clutter, "maximum elegance". The owner's
  screenshot stays out of the repo: it shows unrelated browser tabs.
- Master did not pick a layout: that is UI Lead's work. UL-26 asks for three directions with
  screenshots at 1920 and 2560 px wide, then an owner checkpoint. D2 stands; spec 1.2's cap of
  80 columns is what will change. UI Lead's review of the build moves after that checkpoint.
- The cross-platform run 50157939412 is still in progress; one job (grid, WebKit on macOS at
  2x) has failed. To be read when the run finishes.
- The owner cleared UI Lead's session at about 16:10 to free its context. Nothing of UI Lead's
  was uncommitted. It resumes from its brief and its log entry of 15:10, starting with UL-26.

### 2026-12-17 · Cross-platform run 50157939412 (on `532aca6`)
- Started by Master under Q17. Seven jobs; overall result failure, which here is a list of
  findings, not a broken deploy.
- **Passes.** Grid audit with the web font: WebKit on macOS at 1x and 2x, Chromium on Windows
  at device pixel ratios 1, 1.25 and 1.5. Seam jobs on macOS and on Windows (Chromium and
  Firefox as those systems draw them); on Windows the worst treated value is 0 where the
  untreated one is 223. Master looked at the macOS WebKit 2x screenshot of the home page: the
  wordmark is solid and the nav border meets at its corners.
- **Findings.**
  1. Fallback font, web font blocked: Consolas gives a 9.996 px cell and nav items up to
     0.17 px off; Menlo's bold face puts nav items 0.06 to 0.13 px off. Routed as UL-27.
  2. WebKit motion mode at 360 px: wordmark at rest 1,292 ms after first paint against a
     budget of 800 (755 ms at 1440 px in the same job). Routed to Dev Lead (item 0a).
  3. WebKit, scripts blocked: the typewriter's end time could not be read. Routed to Dev Lead.
  4. WebKit seams are not measured, only photographed: UI Lead's tool drives Chromium and
     Firefox (already UL-25).
  5. Safari's default Tab does not stop on links, so the skip link was focused by script.

### 2026-12-17 · Master handoff
- The owner is clearing Master's session to free its context. `docs/briefs/master.md` is new:
  Master's standing instructions, its verify-and-push procedure, the owner's standing
  permissions, the open work in order, loose ends that were in no log, and start prompts for
  both leads. `CLAUDE.md` now sends Master there first.
- State at handoff: live site at `e2dfd1f`; no unpushed commits and a clean working tree; no
  lead entry since 15:52; no question open in a dialog. Two entries above give times of
  "16:45" that were about 16:10 to 16:15; corrected where they named a time.

### 2026-12-17 · Master resumed
- A fresh Master session resumed at 16:21 from `docs/briefs/master.md`. Found as the handoff
  said: clean working tree, `main` level with GitHub at `919046f`, the live site's
  `version.json` at `e2dfd1f`, no run on GitHub since the cross-platform one.
- Both lead sessions were running at 16:22, UI Lead on UL-26 and Dev Lead on item 0a, so the
  owner was not asked whether the prompts went in. No new lead entry yet. Watcher started.

### 2026-12-17 · Wide-screen checkpoint: the owner picks C
- UI Lead logged "wide-screen directions ready for Master" at 16:35 (commit `aa72577`): three
  prototypes of the home page and a post, 30 screenshots, its own grid audit (48 runs, no box
  off the grid). A, Magnify: the 80-column page with a larger cell. B, Rail: the phone header
  beside the column. C, Wide: 146 columns under a double-size wordmark. It recommended C.
- Master looked at the six 1920 px screenshots, then asked Q25 and Q26. The owner picked C
  with code, tables and images in the right column of a post.
- UI Lead logged a second entry at 16:45 (commit `86d3c0c`): UL-23, UL-24, UL-25 and UL-27
  settled in the spec. The pointer effect thins the wordmark with quarter blocks, which
  survive the seam guard (text-coloured pixels inside the pointer's radius: 48.8% at rest,
  54.6% as built, 36.8% with quarter blocks; UI Lead's numbers). The inline-script cap rises
  to 3,000 B. Stubs and empty lists both say "Under construction." The fallback font gets a
  tolerance in place of new `size-adjust` values. Master looked at
  `pointer-test.chromium.1x.png`: under the pointer the letters break into small blocks.
- Master exported `aa72577` and then `86d3c0c` to scratch folders with a clean `npm ci` and
  ran both jobs of the deploy workflow on each: `npm run gate` exit 0 (`astro check` 0 errors;
  198 of 198 tests; 8 pages; size PASS at 35.4% and 98.4% of its two budgets; guard PASS,
  5 checks) and the grid job's command exit 0 (Chromium 160, 1,904 boxes, 0 off the grid at
  320, 360, 768 and 1440 px). Neither commit touches `src/`, so the site is unchanged.
- Routed. UI Lead: UL-28, write C into the spec and close what its entry left unverified.
  Dev Lead: DL-30 (the WebKit findings, formerly item 0a, still without an entry), DL-31
  (pointer effect), DL-32 (stub line), DL-33 (tool changes), DL-34 (build C once the spec
  carries it). "Done when" gains 1920 and 2560 px. `CLAUDE.md` changes when the build does:
  the cell sentence and the widths `npm run shots` covers.
- Pushed `main` at `1a2dec7` at 18:00. The push carries prototype files, so the deploy
  workflow ran: run 50178553295 succeeded (build 36 s, grid 59 s, deploy 9 s). `npm run
  check:live` by Master: `1a2dec7` is live, 8 of 8 routes answer 200, an unknown URL gets the
  site's 404 page. The served site is the same as at `e2dfd1f`.
- Not verified by anyone yet for C: Firefox and WebKit; the assemble, hop and pointer
  reaction of the double-size wordmark; seams at the 15 x 33 px cell.

### 2026-12-17 · DL-30 to DL-33 verified and live; the owner wants a subtler pointer effect
- Dev Lead logged at 18:47 (commits `550858c`, `330fcaa`, `94456f2`). DL-30: the slow WebKit
  wordmark was a cold first load, and the assemble runs on a clock (new unit test and a
  browser check with thinned frames: at 15 frames a second it rests after 735 ms); the
  "measured nothing" row was the measurement, because WebKit often reports no first
  contentful paint, so motion mode now counts from the first animation's start and runs one
  unjudged warm-up load. DL-31: the pointer and tap effect in quarter blocks. DL-32: "Under
  construction." DL-33: `axe-core` by name, WebKit seams in the cross-platform workflow, the
  fallback-font limits of spec 2.4.
- Master exported `ae7d376` to a scratch folder with a clean `npm ci` and ran there:
  - `npm run gate`: exit 0. `astro check` 0 errors; 203 of 203 tests; 8 pages; guard PASS.
  - JavaScript on the home page: 3,598 B gzipped of 10,000 (36.0%); 2,516 B of the new
    3,000 B cap without the prefetch script (83.9%).
  - Grid job's command: exit 0, Chromium 160, 0 boxes off the grid at 320, 360, 768, 1440 px.
  - Motion mode, Chromium: PASS. Wordmark at rest 633 ms (360 px) and 667 ms (1440 px) after
    first contentful paint unthrottled, 581 and 528 ms throttled; budget 800. At rest: 267
    scroll stops, 9,345 elements, 0 failed.
  - `npm run check:browser`: PASS. Font-blocked audit, six widths: PASS on the fallback font.
  - Master's own screenshots of the built home page: under the pointer at 1440 px the
    letters thin into small blocks and nothing gets fatter; a tap at 360 px thins the whole
    wordmark for a moment; three seconds later no changed cell is left.
- Pushed `main` at `fa15223` at 18:52, on the gate and the grid job passing; the motion,
  browser and font-blocked runs finished after the push, all passing. Deploy run 50186754224
  succeeded. `npm run check:live` by Master: `fa15223` is live, 8 of 8 routes answer 200, an
  unknown URL gets the site's 404 page.
- Started cross-platform run 50187021187 on `fa15223` (Q17). To read when it finishes: the
  WebKit motion step and its warm-up, both font-blocked steps, WebKit seams.
- Asked Q27. The owner wants the pointer and tap effect subtler. Routed as UL-30 (UI Lead
  decides how) and DL-35.
- The owner asked for speed ("let's get the skeleton of the website done"). DL-34 is split:
  Dev Lead starts the wide layout now from the prototype (part A); the double-size wordmark
  and the hero script wait for the spec (part B).
- Routed from Dev Lead's entry: `CLAUDE.md` Commands (3,000 B cap, warm-up load, fallback
  limit); DL-16 in its brief; two spec questions to UI Lead as UL-29.

### 2026-12-17 · Cross-platform run 50187021187 (on `fa15223`): all seven jobs pass
- Started by Master under Q17 at 18:55; finished by 19:00. The first run of this workflow
  without a finding. It closes the three findings of run 50157939412.
- **Grid audit with the web font:** WebKit 27.2 on macOS at 1x and 2x, Chromium 160 on Windows
  at 1, 1.25 and 1.5, six widths each: every box on the grid.
- **Fallback font (was finding 1):** the font-blocked audit now passes on both systems with
  the limits of spec 2.4 (a box within 0.25 px of its column, the cell within 0.01 px).
- **WebKit motion mode (was findings 2 and 3):** PASS. The unjudged warm-up load at 360 px
  again rested late, 967 ms after first paint, and the script's note says frames were held
  back while the page's own clock was on time. The judged loads rested at 716 and 728 ms;
  budget 800. Two loads reported no first contentful paint and were counted from the first
  animation's start (89 and 38 ms after navigation start), as DL-30 built it.
- **Seams:** Windows, 14 runs inside the limits, worst treated value 0 (untreated 223).
  macOS, 17 runs inside the limits, now with Playwright's WebKit at 1x, 2x and 3x: treated
  0 at each, worst untreated value in the job 110.
- Still open from this lane: UI Lead confirms the stand-in for a missing paint entry in spec
  5.7 (UL-29).

### 2026-12-17 · Wide layout in the spec; Master now messages the leads
- **Owner, 19:01:** "from now onwards dont make me paste things, you handle communications.
  i will only talk to you and check up on other agents when context needs clearing". Master
  messages the lead sessions directly from here on. `CLAUDE.md` and Master's brief say so.
  Briefs and logs remain the record.
- UI Lead logged "wide-screen layout in the spec" at 19:00 (commit `9de9f59`): UL-28 and
  UL-29. Direction C is in the spec and in `proto.css`. The sheet of 146 columns starts at
  1500 px, not 1480, to leave room for a scrollbar; the cell is 15 x 33 px from 2240 px. The
  inline-script cap stays 3,000 B (its scratch copy with the third wordmark: 2,602 B). The A
  and B pages are removed; their screenshots stay as the record of Q25.
- **The post page differs from the one the owner judged for Q26 in two places** (the home
  page is identical pixel for pixel): the contents links are one blank row apart, because
  touching rows fail the 24 px target rule; and each heading after the first starts below
  the blocks beside the section before it, so a post with much code does not drift. Master
  looked at `wide.c.post.1920.full.png`: the page reads as the judged one with more air in
  the right column. Master will show the owner the pair when the built page is live, not
  ask now.
- UI Lead's findings, its numbers: in headless Firefox the double-size assemble gets 8 to 12
  frames at 2560 px and still ends on time (the seam guard's eight shadows over 1,606
  cells); Firefox draws the block art's horizontal edges one pixel soft at the 15 x 33 px
  cell; seams on the new art and cell are 0 in 28 runs with the guard. Not verified by
  anyone: WebKit, and any real screen.
- Master exported `9de9f59` with a clean `npm ci`: `npm run gate` exit 0 (0 errors, 203 of
  203 tests, 8 pages, size and guard PASS); grid job's command exit 0. A first export came
  out incomplete and was repeated; its grid audit then ran once in the shared tree against
  Dev Lead's `dist/` and left a `grid.log` there, which Master removed.
- Routed: the Dev Lead brief's DL-34 now builds from the spec (1500 px, the layout, the
  tooling, the third wordmark); Dev Lead messaged. `CLAUDE.md`'s cell sentence and widths
  change when the build lands.
- Pushed `main` at `55cbec1` at 19:04. Deploy run 50188859579 succeeded; `npm run
  check:live` by Master: `55cbec1` is live, 8 of 8 routes answer 200. The served site is
  the one of `fa15223`: the push carried spec and prototype files only.

### 2026-12-17 · Subtler pointer effect in the spec (UL-30)
- UI Lead added UL-30 to its entry of 19:00 (commit `aa08489`) and messaged Master. Seven
  numbers change in spec 6.5 and 6.6: pointer radius 4 columns (was 7); at most two quarters
  of a cell taken (was three); half-life 120 ms (was 220); a tap's ring grows to 8 columns
  (was 24) over 400 ms (was 600), 2 columns wide either side (was 3), at half strength.
  UI Lead's numbers from two scratch copies: a tap at 360 px changes 10 of 95 inked cells at
  once where it changed 91; anything is changed for 483 ms, was 950. Master looked at
  `tap.built-and-subtler.360.png`: as built the whole wordmark breaks up, now the letters
  keep their shape. Nobody has felt it in motion on a real screen.
- Master exported `aa08489` with a clean `npm ci`: `npm run gate` exit 0 (0 errors, 203 of
  203 tests, 8 pages, size and guard PASS); grid job's command exit 0.
- Routed: DL-35 in the Dev Lead brief carries the numbers; Dev Lead messaged at 19:09 and
  told not to hold the wide layout back for it. UI Lead's brief now has the review alone.
- Pushed `main` at `d9732af` at 19:10. Deploy run 50189683639 succeeded; `npm run check:live`
  by Master: `d9732af` is live, 8 of 8 routes answer 200. The served site is still the one
  of `fa15223`.

### 2026-12-17 · Wide layout, part A, live; pushed before Master had verified it
- **What happened.** At 19:10 Dev Lead committed part A of DL-34 (`770ab36` layout, `1876651`
  tooling) in the seconds between Master's batch check and its push of a docs commit. The
  push at 19:11 (`75693d0`) carried both to GitHub unverified by Master. Deploy run
  50189870884 ran CI's own checks on them and succeeded: `npm run gate`, and the grid job,
  which since `1876651` covers 320, 360, 768, 1440, 1920 and 2560 px and reported every box
  on the grid and every page on its column or sheet. Master's brief now tells Master to
  read the batch and stop on any commit it has not verified.
- **Verified by Master afterwards**, on a clean export of `1876651`: `npm run gate` exit 0
  (0 errors, 203 of 203 tests, 8 pages, size 36.0% and 83.9% of its budgets, guard PASS);
  `npm run shots` with screenshots, Chromium 160: PASS at 320, 360, 390, 412, 768, 1440,
  1499, 1500, 1920, 2239, 2240 and 2560 px, every box on the grid and every page on its
  column or sheet. `npm run check:live`: `75693d0` is live, 8 of 8 routes answer 200.
- **Master looked at** the home page and the sample post at 1920 px with the overlay. Home:
  the nav spans 146 columns, About and Projects sit side by side, then Writing and Contact,
  as in the prototype; the wordmark is still the 80-column one and ends half way across
  (part B). Post: prose left; contents, table, code and images right. The sample post is a
  worst-case fixture, and it shows three things for UI Lead's review: four images stack in
  the right column below one another; an image inside a list item stays in the left column;
  an image in the middle of a sentence leaves the sentence split in two.
- Not run by Master on this build yet: motion mode, the browser check, the font-blocked
  audit, Firefox. Dev Lead has not logged part A yet.
- Dev Lead logged part A at 19:15 (commit `c93fe39`). Its own numbers at `1876651`, not
  re-measured by Master: Firefox 162, twelve widths, 5,714 boxes, 0 off the grid; the
  font-blocked audit passes in both engines at both cells; below 1500 px 56 of 56 full-page
  screenshots are identical byte for byte to a build of `fa15223`, in Chromium and Firefox;
  the new sheet checks each caught the page broken twelve ways. Its browser check, motion
  mode and Lighthouse were still running and come with part B.
- `CLAUDE.md`: the cell sentence, a line on the column and the sheet, and the twelve widths
  of `npm run shots`. Master's verify command now names CI's six widths.

### 2026-12-17 · Double-size wordmark and subtler pointer effect verified; the owner's picture
- **Owner, 19:36 and 19:43:** a picture to be worked into the design as ASCII art, the
  character alone, "immaculate" (words under Feedback). Routed to UI Lead as UL-31 by
  message, with a placeholder DL-36. The original stays outside the repo. Master told the
  owner that it is another artist's signed work of a character someone else owns.
- Dev Lead committed part B of DL-34 and DL-35 at 19:24 (`f391053`, `e7865f2`) and has not
  logged them yet. Master verified without waiting for the entry, on a clean export of
  `e7865f2`:
  - `npm run gate`: exit 0. `astro check` 0 errors; 216 of 216 tests; 8 pages; guard PASS.
  - JavaScript on the home page: 3,707 B gzipped of 10,000 (37.1%); 2,625 B of 3,000 without
    the prefetch script (87.5%); the hero script is 2,103 B.
  - `npm run shots`, Chromium 160, twelve widths from 320 to 2560 px: PASS, every box on the
    grid and every page on its column or sheet.
  - Motion mode, Chromium, the home page's intro: wordmark at rest after first contentful
    paint 675 ms (360 px), 615 ms (1440), 628 ms (1920), 594 ms (2560) unthrottled; 632, 716,
    607 and 546 ms throttled; budget 800. The at-rest scroll check, the browser check, the
    font-blocked audit and Firefox were still running at the push.
  - Master looked at the home page at 1920 and 2560 px: the double-size wordmark spans the
    sheet as in the prototype judged for Q25. Pointer at 1440 px: a few cells nicked near
    the pointer. Tap at 360 px: two or three cells change, the letters keep their shape.
- Pushed `main` at `0128903` at 19:45. Deploy run 50195025542 succeeded; `npm run
  check:live` by Master: `0128903` is live, 8 of 8 routes answer 200.
- The rest of Master's checks on `e7865f2`, finished after the push: motion mode PASS
  including the at-rest scroll check; font-blocked audit PASS at twelve widths; Firefox 162
  PASS at twelve widths. **`npm run check:browser` failed in two of three runs, on a
  different line each time**, with the machine's load average near 14: "1920 px tap: the
  cell under the finger never changed" once, "1440 px idle: 4 hops in the time for 6,
  expected exactly 3" once, all pass once. Routed to Dev Lead as DL-37: site or check, with
  evidence. CI does not run this check.
- Asked Q28 and Q29. The owner keeps the wide layout and the subtler effect, and wants the
  gap between F and o in the double-size wordmark reduced. Routed as UL-32 and DL-38.

### 2026-12-17 · The F-o gap narrowed (UL-32, DL-38); the browser check fixed (DL-37)
- UI Lead logged UL-32 at 20:16 (commits `4217724`, `53d6d47`) and messaged Master. In the
  double-size wordmark "oot" moves 4 columns left and the F's middle bar is 2 columns
  shorter: the gap from the F's stem to the o goes from 100 px to 60 px. The wide and narrow
  forms take the same correction. Widths: 142 columns (was 146), 71 (was 73), 32. The b's and
  the hop columns are unchanged. **Cost, for the owner to see:** the sheet stays 146
  columns, so the name now ends 40 px short of the sheet's right edge where it used to end
  on it. UI Lead drew the alternative, more space between e and F, and rejected it because
  it reads as two words. Its seam numbers: 50 runs, every treated value 0.
- Dev Lead committed `28eb83e` (DL-37: a hop and a tap's ring start with their first frame,
  on one clock; the browser check waits for what must happen) and `87fca30` (DL-38: the six
  art files in `src/art`, the two tests that expected 73 spaces). No log entry yet for
  either, nor for DL-34 part B and DL-35.
- UI Lead's commit alone fails the source guard, as announced, so the four commits were
  verified and pushed together. Master, on a clean export of `87fca30`, with the machine's
  load average at 22:
  - `npm run gate`: exit 0. 0 errors; 217 of 217 tests; 8 pages; size 37.2% and 87.8% of its
    two budgets; guard PASS.
  - `npm run shots`, Chromium 160, twelve widths: PASS.
  - `npm run check:browser`: PASS three times in three runs (it failed two of three on
    `e7865f2`).
  - Motion mode at 360, 1440, 1920 and 2560 px: PASS; wordmark at rest 583 to 671 ms after
    first contentful paint in nine loads; budget 800.
  - Master looked at the home page at 1920 px: the o sits under the F's arm, and the t ends
    four columns before the sheet's edge.
- Pushed `main` at `e0badea` at 20:28. Deploy run 50201460979 succeeded; `npm run check:live`
  by Master: `e0badea` is live, 8 of 8 routes answer 200. Dev Lead messaged for the log
  entries it owes.
- Asked Q30 on the live site. The owner keeps the wordmark as built, the 40 px before the
  right edge included.

### 2026-12-17 · The character: UI Lead's design, the owner's answers
- UI Lead logged "owner's picture ready for Master" at 20:38 (commit `a701e0f`): the
  character alone in quarter-block art, nine one-colour layers in one box, three sizes (30 x
  13, 44 x 16, 72 x 31), no script, no image, no new glyph; 2,620 B more gzipped HTML in the
  prototype. Its recognition test: 20 fresh subagents given one screenshot each; in the
  site's palette 5 of 6 named her only as a guess, in her own colours all 9 named her and 3
  of the last 4 at first glance. UI Lead's own caveat: the viewers are one AI model started
  in this repo, not people.
- Master looked at the first screens at 360, 1440 and 1920 px, the whole page at 1920 px,
  the palette-only version, and the large form beside the source: the outline, hair, cubes,
  eyes and tracksuit follow the picture closely.
- Asked Q31 to Q34 (under Answers). Outcome: drawing and colours approved; the phone form's
  eyes read as "horrifying" and must change; she gets a section of her own under the
  wordmark with the quote from the owner's v1 site; published with a credit. D3 amended,
  S7 added. Master read v1 (`WobbbleFoot/personal-website-v1`) and described its setup in
  UL-33. Routed as UL-33 by message; DL-36 stays closed until the owner has seen round two.
- Dev Lead logged its owed entry at 20:42 (commits `d7e5c78`, `08b90de`). Beyond what Master
  had verified it reports two faults it found and fixed in the hero: the pointer effect had
  landed left of the pointer at most widths since the first build, because the cell's width
  was taken from the `pre`'s box (fixed in `f391053`: measured from the text); and a hop
  timed from the idle timer could get a negative age and not be drawn, so a reader saw one
  or two hops, not three (fixed in `28eb83e`). Of Master's two failures: the fourth hop was
  the check miscounting; the tap was the ring leaving the tapped cell after 17 ms, now
  started on its first frame. Its `check:browser` passes four times of four, twice with the
  CPU slowed 6 and 12 times. Lighthouse at `1876651`, its numbers: home and styleguide 100
  performance, 100 accessibility, layout shift 0.
- Master exported `08b90de` with a clean `npm ci`: `npm run gate` exit 0 (217 of 217 tests,
  size and guard PASS); grid job's command exit 0 at CI's six widths. Pushed `main` at
  `3ec05f3` at 20:50 with the credit in `README.md`. Deploy run 50204448349 succeeded;
  `npm run check:live`: `3ec05f3` is live, 8 of 8 routes answer 200. The served site is
  that of `e0badea`: the character is in the prototypes only.

### 2026-12-17 · The character's band: second round, the owner's answers, build released
- UI Lead logged "character section ready for Master" at 21:41 (commits `7137265` to
  `b8751ca`) and messaged Master: a band of her own under the tagline, standing on a rule;
  the quote under her on phones, at her left from 750 px, either side of her face on the
  sheet; the phone form's eyes redrawn in the picture's proportion; spec 6.9 and 7.1
  written. Its numbers: band audit at 20 window sizes in Chromium and Firefox, 0 failed;
  seams 48 runs clean; axe 0 violations; tagline readable 922 to 949 ms after first paint
  with her; 2,800 B more gzipped HTML; ten fresh viewers all named the phone form. The home
  page is 73 rows at 1920 px (was 39) and no longer fits one screen.
- Master looked at the whole pages at 360 and 1920 px, the first screen at 1440 px, the phone
  figure close up and the quote-under-her alternative at 1920 px.
- Asked Q35 to Q38 (under Answers). The owner set the layout in their own words (her left
  and the quote right on bigger screens; her above the quote on smaller ones), approved the
  phone eyes and v1's wording, and wants the credit to name the artist only.
- Routed: UL-34 (final layout and credit, straight into the spec, no further owner round
  before the build); DL-36 released for everything settled. Both leads messaged at 21:50.
  `README.md`'s credit now names the artist only.
- Master exported `b8751ca` with a clean `npm ci`: `npm run gate` exit 0 (217 of 217 tests,
  size and guard PASS); grid job's command exit 0 at CI's six widths.
- Pushed `main` at `a19a5af` at 21:50. Deploy run 50212381117 succeeded; `npm run check:live`:
  `a19a5af` is live, 8 of 8 routes answer 200. The served site is still that of `e0badea`:
  the character is in the spec and prototypes, not yet in `src/`.

### 2026-12-17 · The band's sides: left as asked, then reversed
- UI Lead logged "character band final in the spec" at 21:57 (commit `cd0560f`) and messaged
  Master: from 750 px she at the left and the quote at the right, as the owner asked in Q35;
  the credit `Drawing after a picture by the artist who signs "vb.o".`; an aria-label that
  names nobody. Its numbers: band audit at 20 window sizes in two engines, 0 failed; tagline
  readable 899 to 954 ms after first paint; layout shift 0. It noted that she faces left in
  the picture, so at the left she looks away from the quote, and that it did not mirror her.
  Master looked at the 1440 and 1920 px screenshots and passed the note on to the owner.
- The owner, 22:00: reverse it, so she faces the quote. Master read that as the sides
  changing places, not as a mirrored drawing, and messaged both leads within the minute:
  UL-35 for UI Lead; Dev Lead not to commit the left-hand layout and to take the three
  media blocks from UI Lead's next entry.
- `cd0560f` is not pushed; it goes out with UL-35 and the build.
- UI Lead logged "character band: she faces the quote" at 22:05 (commit `2914398`) and
  messaged Master: four declarations of spec 6.9 changed since `cd0560f`; from 750 px the
  quote stands at the left from column 0 and she in the last 44 columns, on the sheet in
  the right column (74 to 145); not mirrored; nothing else on the page moved (its row
  counts at 360, 1440, 1920 and 2560 px are UL-34's). Its checks: band audit at 20 window
  sizes in two engines, 0 failed; seams 48 runs clean; axe 0 violations. It named the one
  reason the owner could have meant a mirrored drawing: their first choice put her at the
  left. Master looked at the 1440 px first screen and the whole page at 1920 px: the quote
  at the left, she at the right, facing it. Dev Lead messaged with the four declarations
  at 22:07.

### 2026-12-17 · The character is built (DL-36), verified and pushed
- Dev Lead logged DL-36 at 22:52 (commits `c9d3808`, `cce1408`, `7311333`, log `21c93ab`) and
  messaged Master. Its numbers, machine quiet: gate exit 0 (265 tests, guard 6 checks);
  audit in Chromium and Firefox, 104 pages each, 0 off the grid, 0 band checks failed in 20
  windows, also on the fallback font; `check:browser` PASS; motion mode PASS in both
  engines; Lighthouse home 100 and styleguide 100, accessibility 100, layout shift 0, the
  same as the build without her; home page HTML gzipped 8,779 B before and 11,996 B after;
  0 pixels differ from UI Lead's nine screenshots and from the prototype in 54 runs; seams
  on the built page, 58 runs, darkest pixel inside her 154 or 155. It added `aria-hidden`
  to her 27 layers, which spec 6.9 does not have (Chromium's accessibility tree otherwise
  holds 244 to 568 nodes of block characters under the labelled image).
- Master, on a clean export of `21c93ab`:
  - `npm run gate`: exit 0. 0 errors; 265 of 265 tests; size 37.2% and 87.8% of its budgets;
    guard PASS, 6 checks, the character among them.
  - `npm run shots`, Chromium 160, twelve widths: PASS, and the character's band in its
    place in 20 windows.
  - Motion mode on the home page at 360, 1440 and 1920 px: PASS; wordmark at rest 585 to
    668 ms after first contentful paint in seven loads; budget 800.
  - `npm run check:browser`: PASS.
  - Home page HTML: 11,996 B gzipped, measured on the build.
  - Master looked at the built home page at 360 and 1920 px with the overlay: at 1920 px
    the quote at the left, she in the right column facing it, standing on her rule, the
    four sections two by two below, the credit `Drawing after a picture by the artist who
    signs "vb.o".` in the footer; at 360 px she above the quote, the eyes as approved.
  - Not run by Master: Firefox, the font-blocked audit, Lighthouse (Dev Lead's numbers
    above); nothing in WebKit yet.
- Routed: `CLAUDE.md` (the guard's and the audit's new checks, the `/tmp` quota note, the
  colour exception); UI Lead gets Dev Lead's three points as UL-36 and the review.
- Pushed `main` at `06cb2c8` at 22:58. Deploy run 50220965279 succeeded; `npm run
  check:live`: `06cb2c8` is live, 8 of 8 routes answer 200. The live home page, downloaded,
  is the same as Master's build: her 27 layers, the quote, the credit and the label are in
  it.

### 2026-12-18 · The owner keeps the character; the review passes; cross-platform run 50221144398
- **Q39:** the owner looked at the live page and keeps the character as built.
- **UI Lead, 23:03 (commit `203b05a`), UL-36:** `aria-hidden` on her layers goes into the
  spec and stays in the build; `mascot-seams.mjs` now measures the large size at the 15 x
  33 px cell and takes `--engine`; spec 5.7 gives the site's weight, 3,217 B more gzipped.
- **UI Lead, 23:25 (commit `468e98a`), the review of the build, UL-17 to UL-21:** every
  component of section 4, every motion of section 5, the hero and the character's band
  pass; nothing blocks sign-off; one polish discrepancy (the styleguide's "active" nav
  sample shows no keyboard focus). Its numbers on its own build of the live source: the
  site's checks all exit 0 in Chromium and Firefox; Lighthouse 100, 100 and 0 layout shift
  on home and styleguide; axe 0 violations on 15 page-and-width pairs; wordmark at rest 556
  to 689 ms and tagline 880 to 956 ms after first paint; the built wordmark's seams none in
  48 runs; `/design-review`: design A-, AI slop A. Still unverified by it: WebKit, a real
  phone, a screen reader. For the content pass: placeholder copy and straight quotes.
- **Cross-platform run 50221144398 on `06cb2c8`** (started by Master at 22:59 under Q17):
  six of seven jobs red, from two findings.
  - **Passes, with the web font:** the grid audit and the character's band in 20 windows in
    WebKit 27.2 on macOS at 1x and 2x and in Chromium 160 on Windows at 1, 1.25 and 1.5
    (104 pages each, 0 off the grid, 0 sheet checks, 0 band checks failed); motion mode in
    WebKit; the wordmark's seams on macOS (45 runs, Playwright's WebKit at 1x, 2x and 3x
    included) and on Windows (42 runs); the character's seams on macOS (48 runs).
  - **Finding 1, all five grid jobs, fallback font only:** the sheet's gutter check, new
    with DL-34, reads a gutter a hair under one character on Menlo and Consolas and fails
    (52 sheet checks on macOS, 44 on Windows); 0 boxes off the grid and 0 band checks
    failed in the same runs. A check without the fallback limits of spec 2.4, not a fault
    a reader sees. Routed as DL-39.
  - **Finding 2, the Windows seam job:** the character's small form in Chromium at 2.625x:
    darkest pixel 129, limit 130, her darkest colour 155. One run of 43. Routed to UI Lead
    as UL-37: a seam or an edge drawn darker.
  - Not measured: her seams in WebKit (the step comes with DL-39).
- Routed: DL-39 (the review's polish item, the gutter check, the WebKit seam step) and
  UL-37, by message at 00:11.
- Master exported `468e98a` with a clean `npm ci`: `npm run gate` exit 0 (265 of 265 tests,
  size and guard PASS); grid job's command exit 0 at CI's six widths with the band in
  its place.
- One line of UI Lead's review entry named a file by its absolute path under the home
  directory. Master held the push; UI Lead replaced it in `c6569cc`. The line is still in
  the history of `468e98a`; it holds no more than the folder name, which is the GitHub
  handle. Pushed `main` at `c6569cc` at 00:14. Deploy run 50230605663 succeeded; `npm run
  check:live`: `c6569cc` is live, 8 of 8 routes answer 200.
- For UL-37 Master downloaded the run's two seam artifacts into the git-ignored
  `reports/run-50221144398/`. UI Lead's first result: with subpixel text rendering forced on
  here, Chromium reads 137 to 139 inside her at whole ratios too, at the edge between a
  blue line and her hair, with no page in the pixel.
- **UL-37 closed (UI Lead, 00:19, commit `54456fd`): the 129 on Windows is not a seam.** The
  pixel is rgb(115, 132, 148) at the edge of a blue line over her face beside her hair: its
  green and blue are the hair's, its red lies between the two colours, and the page's
  colour is not in it. Windows' Chromium draws text with subpixel rendering, which sets an
  edge pixel channel by channel. Nothing changes in the art or the guard. `mascot-seams.py`
  keeps its limit and now asks of a darker pixel whether each channel lies within her own
  colours at that place; spec 6.9 has the rule and 1.7 the sentence on fallback gutters.
- Master ran the committed tool itself on copies of the run's screenshots: Windows, exit 0,
  48 runs with the guard pass, the one pixel named as a mix of her colours; without the
  guard it still counts 1,301, 2,390 and 8,218 page pixels at 1.25x in her three sizes.
  macOS, exit 0, 48 runs pass.

### 2026-12-18 · DL-39 verified: the focus sample, the gutter check, her seams in WebKit
- Dev Lead logged DL-39 at 00:32 (commits `044c08b`, `df3ead1`, `2d66f82`, log `55a7687`) and
  messaged Master.
  - Styleguide: the focus rule now follows the active rule, so the "active" nav sample shows
    keyboard focus. That answers the review's discrepancy 1.
  - Gutter check: the check was wrong, not the site. Where the page is narrower than its
    column the left margin is one character, and the engine stores it in 64ths of a pixel,
    rounded down: on Consolas (cell 9.996 px) 9.984375 px, 0.99884 of a character, under
    the old limit of 0.999. On a fallback font a gutter now has the limit of a box's
    column, a fortieth of a cell (spec 1.7 since `54456fd`). Linux could not show it:
    both engines here give the fallback's characters an advance of exactly 10 px. Planted
    gutters of 0.5 and 0.9 characters still fail on both fonts.
  - Workflow: the macOS seam job measures her in WebKit; exit 3 is a warning. Not run yet.
- Master, on a clean export of `55a7687`: `npm run gate` exit 0 (0 errors, 265 of 265 tests,
  size 37.2% and 87.8% of its budgets, guard PASS with 6 checks); `npm run shots` at twelve
  widths PASS with the band in 20 windows, and the same on the fallback font; `npm run
  check:browser` PASS. Motion mode and Lighthouse not run again on this commit: one CSS
  rule moved and tools changed.
- Pushed `main` at `06c4f99` at 00:31. Deploy run 50232905090 succeeded; `npm run
  check:live`: `06c4f99` is live, 8 of 8 routes answer 200.

### 2026-12-18 · Cross-platform run 50233098283 (on `06c4f99`): all seven jobs pass
- Started by Master under Q17 at 00:33, finished by 00:45. It closes both findings of run
  50221144398 and measures the character in WebKit for the first time.
- **Grid audit, five jobs** (WebKit 27.2 on macOS at 1x and 2x; Chromium 160 on Windows at
  1, 1.25 and 1.5), twelve widths each, with the web font and on the fallback font (Menlo,
  Consolas): every box on the grid, every page on its column or sheet, the character's band
  in its place in 20 windows. The gutter check no longer fails on a fallback font (DL-39).
- **Motion mode in WebKit:** PASS. The warm-up load again got few frames (26, the longest
  wait 398 ms); the judged loads got 43 to 45. Four loads reported no first contentful
  paint and were counted from the first animation's start.
- **Seams.** The character: Windows 58 runs with the guard, none with the page showing
  through, and the one pixel of 129 named as a mix of her colours (UL-37); macOS 73 runs,
  15 of them in Playwright's WebKit at 1x, 2x and 3x in her three sizes and at both cells,
  each reading 155 with the guard. The wordmark: Windows 42 runs and macOS 45 runs inside
  the limits, WebKit included.
- `/tmp` on this machine reached its quota during Master's own measurements and killed one
  run with a write error (-122). Master deleted its own scratch files, moved its scratch
  work to the home disk and started the measurements again. The largest folder there
  belongs to a session outside this project; the owner was told.

### 2026-12-18 · Phase 3: the live build measured against "Done when"
Every number here was measured by Master on a clean export of `06c4f99`, the live commit, with
`npm ci`, Node 24.18.1, on a quiet machine (load average 1 to 3), unless a line says otherwise.

- **`astro check` and `astro build` pass, and the deploy workflow succeeds.** `npm run gate`
  exit 0: `astro check` 0 errors; 265 of 265 tests; 8 pages built; guard PASS with 6 checks
  (fonts, art, character, media, preload, origin). Deploy run 50232905090 succeeded (build
  with the gate on Node 22, grid audit, deploy). `npm run check:live`: `06c4f99` is live,
  8 of 8 routes answer 200, an unknown URL gets the site's own 404 page.
- **Screenshots at 360, 768, 1440, 1920 and 2560 px show every character and border on the
  grid.** `npm run shots`, 8 routes at twelve widths and the home page in 8 more windows:
  Chromium 160, 104 pages, 6,510 boxes, 0 off the grid, 0 sheet checks and 0 band checks
  failed; Firefox 162, 104 pages, 6,462 boxes, 0, 0 and 0; the same in both engines with
  the web font blocked. Master took the 40 screenshots at the five widths and looked at the
  home page at each of them over the day, at 768 and 2560 px last. Cross-platform run
  50233098283 passes the same audit in WebKit 27.2 on macOS at 1x and 2x and in Chromium on
  Windows at 1, 1.25 and 1.5, on the web font and on Menlo and Consolas.
- **The budgets of T7.**
  - JavaScript on the home page: 3,717 B gzipped of 10,000 (37.2%): hero script 2,113 B,
    head script 174 B, reveal script 348 B, Astro's prefetch script 1,082 B. No UI
    framework runtime.
  - Lighthouse 13.9.0, mobile, 3 runs each: home performance 100 (100, 100, 100),
    accessibility 100, layout shift 0, first contentful paint 654 ms; styleguide
    performance 100 (100, 100, 100), accessibility 100, layout shift 0, 604 ms.
  - The home page's HTML is 11,995 B gzipped with the character in it.
- **Readable with JavaScript disabled and with reduced motion on.** `npm run check:browser`
  PASS: 16 of 16 pages (8 routes at 360 and 1440 px) are pixel for pixel the same with
  JavaScript off, with reduced motion on; the wordmark is in the page without scripts at
  every width; with reduced motion nothing is written to it. With scripts blocked the
  failsafe shows the wordmark at 601 ms.
- **Motion, beyond "Done when".** Motion mode PASS in Chromium and Firefox: wordmark at rest
  after first contentful paint 586 to 659 ms unthrottled and 508 to 722 ms throttled in
  Chromium at 360, 1440, 1920 and 2560 px, 648 to 684 ms in Firefox; budget 800. The cursor
  blinks four times and ends within 5,000 ms. At rest: 440 scroll stops, 16,254 elements
  in Chromium and 16,252 in Firefox, 0 failed. In WebKit on macOS the same mode passes
  (run 50233098283).
- **Seams.** By the leads' tools on GitHub's machines, run 50233098283: the wordmark inside
  its limits in 42 runs on Windows and 45 on macOS; the character with no page showing
  through in 58 runs on Windows and 73 on macOS, Playwright's WebKit included.
- **All three logs are current enough to resume from cold.** Both leads' briefs say
  "nothing open"; their last entries are 00:19 (UI Lead) and 00:32 (Dev Lead).
- **UI Lead's review** (its entry of 23:25, its own measurements): every component, every
  motion, the hero and the band pass; its one discrepancy is fixed (`044c08b`).

**Not verified by any session, and why.**
- Safari itself on an iPhone and a Mac: only the owner can (Q9, Q24). The six points are
  in Master's brief.
- A real phone, a real wide screen, a screen reader. UI Lead's two Firefox points need a
  person at a 1920 px or wider screen: whether the double-size wordmark assembles
  smoothly, and at 2560 px whether its top and bottom edges are as sharp as its sides.
- An Android phone (P15).

**What the owner changed and decided on the way** (all under Answers): direction C for wide
screens; a subtler pointer and tap effect; a narrower gap between F and o; the character in
a band of her own with the quote, in her own colours, credited to the artist.

**Left for the content pass, by design:** placeholder copy ("Project one", "More soon.",
"Under construction."), straight quotes, the real tagline and contact line, `noindex`.

### 2026-12-18 · The owner signs off the first pass
- Master reported against "Done when" at 00:56 and asked Q40 and Q41. The owner answered at
  about 05:10: sign off; and Safari on iPhone and Mac, all seven points fine. That closes
  the last thing no session could verify (Q9, Q24). Still seen by no one: a screen reader,
  an Android phone (P15), Firefox on a real wide screen.
- P13 takes effect: `src/` becomes the authority and `prototypes/` archived evidence once
  Dev Lead has removed the source guard and repointed the build guard (DL-40, messaged at
  05:12). `README.md`'s status line now says the first pass is finished.
- Next, not started: the content pass (Sequence). It needs the owner's real text.
- **Owner, 05:14:** "clear the space yourself. make handoffs for lead sessions".
  - Space: the 3.4 GB folder in `/tmp` belonged to a session of another project, last
    written at 03:21, with no process using it. Master deleted its five Rust build caches,
    which a build makes again (2.2 GB), and left its logs, results and source copies
    (1.2 GB). `/tmp` went from 4.4 GB used to 2.3 GB.
  - Handoffs: both lead briefs are rewritten as resume documents (standing rules, where
    things stand, what is open, what the content pass will need), and each lead was asked
    for a "handoff" entry in its own log with what only it knows: setup, tools, traps,
    what is unverified. The start prompts in Master's brief point at those entries.
- UI Lead's handoff entry is in (05:24, commit `1919019`), with its review scripts moved from
  its scratch folder into `prototypes/tools/review/` and a paragraph at the top of the spec
  on what is the authority after sign-off. It re-checked discrepancy 1 on a build of
  `7206c96`: closed. Master exported `1919019` with a clean `npm ci`: `npm run gate` exit 0
  (265 of 265 tests), grid job's command exit 0. UI Lead's brief now carries its five steps
  for a design change after the freeze. UI Lead's session can be cleared.
- Pushed `main` at `bfe03eb` at 05:28. Deploy run 50276231460 succeeded; `npm run
  check:live`: `bfe03eb` is live, 8 of 8 routes answer 200.
- **Owner, 05:30:** all sessions will be cleared, Master's included: "make sure your handoff
  is up to date as well and inform me immediately when it is safe to clear everything.
  dont start new tasks until i clear yall. keep doing current tasks". UI Lead: safe since
  05:30, the owner told. Dev Lead: told at 05:31 to finish DL-40 and its handoff entry and
  start nothing else. Master's brief rewritten at 05:31 to stand on its own.

### 2026-12-18 · DL-40 verified: the prototype freeze ends
- Dev Lead committed DL-40 at 05:40 (`89f4a35`): the source guard is removed and the build
  guard holds the build to `src/art/` and `public/fonts/`, without fixed counts; the deploy
  and cross-platform workflows and `.gitattributes` follow. Its log entries came after.
- Master, on a clean export of `89f4a35`, with the machine's load average at 35 to 45 (other
  projects' builds and Dev Lead's own audits):
  - `npm run gate`: **the first run failed, 229 of 230 tests**; the second passed, 230 of
    230, with size and guard PASS (6 checks). The failing test is in the Markdown
    highlighter, which DL-40 does not touch: `src/lib/markdown/markdown.test.mjs`,
    "keywords are bold, operators and comments dim, strings plain". Run alone it failed 1
    time in 3 on `89f4a35` and 3 times in 6 on the commit before it, `1919019`, so it
    predates DL-40 and shows under load. Never seen in CI. Recorded as DL-41, not started:
    the owner has said no new tasks before the sessions are cleared.
  - Grid job's command: exit 0 at CI's six widths, the band in its place.
  - **Nothing a reader sees changed:** `dist/` of `89f4a35` against `dist/` of `1919019`,
    which has the live source: 20 files each, all the same but `version.json`.
  - **The repointed guard still catches a change.** In a copy of the build, one byte added
    to a font: `npm run guard` exit 1, naming the fonts. One glyph changed inside the
    double-size wordmark: exit 1, naming `src/art/wordmark-xl.txt` and the row.
- `CLAUDE.md`: `npm test` and `npm run guard` no longer speak of the prototypes; a line
  under Grid rules says where the authority lies since the sign-off.
- Pushed `main` at `d3ffd79` at 05:49. Deploy run 50279481056 succeeded (gate on Node 22,
  grid job, deploy); `npm run check:live`: `d3ffd79` is live, 8 of 8 routes answer 200.
  Started cross-platform run 50279781336 on it (Q17), the first since the guards changed.
- Dev Lead logged DL-40 (05:53) and its handoff (05:55) in commit `71f8eea` and messaged
  Master. Its numbers on `89f4a35`: gate exit 0, 230 of 230 tests; 19 of 20 files of `dist/`
  with the same sha256 as before; the gate passes in a clean copy with no `prototypes/`
  folder; a planted font byte and a planted art block each fail the guard; the twelve-width
  audit passes in Chromium and Firefox with and without the web font; `check:browser`
  passes. Beyond the brief: the audit now fails when the text is not set in the web font
  (a font file the browser cannot read otherwise passed everything); `npm run check`
  leaves `prototypes/` out; a push that changes only `prototypes/` starts no deploy. One
  fault found and left alone on the owner's "no new tasks": `npm test` hangs on a wordmark
  file with ragged rows. Recorded as DL-42 beside DL-41.
- Pushed `71f8eea` (docs) at 05:52. **All three handoffs are pushed; the owner was told at
  05:53 that every session is safe to clear.**

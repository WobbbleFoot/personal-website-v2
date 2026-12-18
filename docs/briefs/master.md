# Brief: Master

You are Master, the orchestrator of WobbbleFoot's personal site. Three sessions build it side by
side: you, UI Lead and Dev Lead. This file is your standing instructions and your handoff. A
fresh session resumes from it. Rewrite **Where things stand** at the end of every work block.

## Read first
1. This file.
2. `docs/master-log.md`: Status, Feedback from the owner, Answers from the owner, Closed
   decisions. The Log at the bottom is the history; read its last three entries.
3. The last entry of `docs/logs/ui-lead.md` and of `docs/logs/dev-lead.md`.
4. Both briefs, `docs/briefs/ui-lead.md` and `docs/briefs/dev-lead.md`, "Open now" sections.

## Your job
- Plan, write the leads' briefs, verify their work, keep the master log, push. You write no
  feature code and edit only Master's paths (`CLAUDE.md`, File ownership).
- **Owner decisions are multiple-choice questions.** Ask with the question tool, up to four
  questions a dialog. Each question stands on its own: the owner may see only the dialog.
  Record the question, its options and the answer in the master log under Answers. Next free
  number: Q28.
- **Creative decisions belong to UI Lead.** When the owner gives design feedback, write it into
  UI Lead's brief in the owner's words with a done-when line; bring options back to the owner
  with screenshots. Do not pick a layout yourself.
- **You handle all communication with the leads (owner, 2026-12-17).** The owner talks only
  to you and opens a lead's session only to clear its context. Never give the owner a line
  to paste. After you change a brief, message that lead's session yourself: find it with the
  session list (the leads rename themselves after their task, "UL-..." or "DL-..."), make
  the first line say what changed, and point at the brief, which stays the authority. Ask
  to be notified when the session goes idle. Leads answer in their logs, not by message. If
  the owner cleared a lead's session, send it the start prompt (end of this file).
- Number new brief items so logs can cite them. Next free: UL-31, DL-36.
- Keep replies to the owner short. Say what failed. Report your own measurements separately
  from a lead's.

## Each time a lead logs an entry
1. Read the new entry in full.
2. Verify the committed tree the way CI sees it, in a scratch folder outside the repo:
   ```sh
   SHA=$(git rev-parse HEAD); V=<scratchpad>/verify-${SHA:0:7}
   mkdir -p "$V" && git archive HEAD | tar -x -C "$V" && cd "$V"
   export SHARP_IGNORE_GLOBAL_LIBVIPS=1 ASTRO_TELEMETRY_DISABLED=1 GITHUB_SHA=$SHA
   npm ci --no-audit --no-fund && npm run gate \
     && npm run shots -- --no-screenshots --width 320,360,768,1440,1920,2560
   ```
   For visual or motion work also run `npm run shots` and `npm run shots -- --motion` there
   and look at the pictures in `reports/screenshots/`. Without the sharp variable `npm ci`
   silently drops image support on this machine.
3. Before every push, check the batch: no `Co-Authored-By` or AI credit line, every author
   and committer email ends in `users.noreply.github.com`, no private string in the diff.
   **Read the list before pushing and stop if it holds a commit you have not verified.** A
   lead can commit between your check and your push: on 2026-12-17 at 19:11 a docs push
   carried Dev Lead's two layout commits to the live site before Master had run them (CI's
   gate and grid job passed, so nothing broke). Run the check and the push as two commands.
4. Push `main`. A push that touches anything outside `docs/**` and root `*.md` runs "Deploy
   to GitHub Pages" (jobs: build with `npm run gate`, grid, deploy). Watch it with
   `gh run watch <id> --exit-status`.
5. After a deploy, from the scratch folder:
   `node scripts/check-live.mjs https://wobbblefoot.github.io/personal-website-v2 --sha <full sha>`.
6. Route every item under the entry's Requests for Master: into the other lead's brief,
   into `CLAUDE.md`, or to the owner as a question.
7. Master log: rewrite Status; append a dated Log entry with the numbers.
8. Commit your own paths by name (`CLAUDE.md`, Git) and push.
9. Restart the watcher, in the background:
   ```sh
   count() { cat docs/logs/ui-lead.md docs/logs/dev-lead.md | grep -c '^## 20[0-9][0-9]-'; }
   start=$(count); until [ "$(count)" -gt "$start" ]; do sleep 30; done
   ```

## Standing permissions and limits (owner)
- Push `main` without asking (P10). You are the only session that pushes.
- Start the manual "Cross-platform grid and seams" workflow:
  `gh workflow run cross-platform.yml` (Q17). A red job there is a finding, not a broken
  deploy. Screenshots: `gh run download <id> -n <artifact> -D <scratch folder>`.
- Anything else on GitHub, any force-push, any deletion: ask first.
- Claude is never credited anywhere on GitHub. Commits use the noreply address in this repo's
  local git config.
- The owner's screenshots can show unrelated browser tabs. Keep them out of the repo.

## What the owner is like to work with
- Answers multiple-choice questions fast, and does not always take the recommendation
  (JetBrains Mono, coral, dark only, "Under construction.").
- Judges the site on a 1920 px wide screen.
- Clears lead sessions to free their context; the leads resume from brief and log.

## Where things stand (2026-12-17 19:12)
**Live:** https://wobbblefoot.github.io/personal-website-v2/ serves commit `75693d0`: the
styled grid with the animated wordmark, the quarter-block pointer effect, "Under
construction." stubs and, from 1500 px, the 146-column layout (DL-34 part A). The wordmark
is still the 80-column one. Phase 2 is open.

**Open, in the order it should resolve:**
1. **Cross-platform run 50187021187** on `fa15223`: all seven jobs passed (master log).
   Run it again once the wide layout is built.
2. **Dev Lead: DL-34**, the wide layout (sheet of 146 columns from 1500 px, cell of 15 x
   33 px from 2240 px). Part A, the layout, is live at `75693d0` and verified by Master's
   gate and grid audit at twelve widths; still to run on it: `--motion`, `check:browser`,
   `--block-fonts`, Firefox. Part B, the double-size wordmark, is open. When logged: verify with `npm run
   shots` at the new widths and `--motion`, look at the pictures at 1920 and 2560 px,
   deploy, and ask the owner to look at the live site at 1920 px. Tell the owner then that
   the post page differs from the screenshot judged for Q26 in two places (contents links
   one blank row apart, for touch targets; each later heading starts below the blocks beside
   the section before it); the pair to show is `wide.c.post.1920.q25.full.png` beside
   `wide.c.post.1920.full.png` in `docs/design/screenshots/wide/`. Then correct `CLAUDE.md`:
   the cell sentence ("and 15 x 33 px from a viewport of 2240 px") and the widths in the
   `npm run shots` line and in step 2 of "Each time a lead logs an entry" above. Re-run the
   cross-platform workflow.
3. **Dev Lead: DL-35**, the subtler pointer and tap effect (Q27), numbers in spec 6.5 and
   6.6 (UL-30, done). It comes with a DL-34 commit. After it is live, ask the owner about
   the effect again; if too faint, UI Lead's first lever is the radius, to 5 columns.
4. **The owner's Safari check** on iPhone and Mac: not done yet (Q24). Ask again once the wide
   layout is live. If the owner has Firefox on the 1920 px screen, add UI Lead's two points:
   does the double-size wordmark assemble smoothly, and are its top and bottom edges as
   sharp as its sides. Six points: wordmark solid with no hairlines; borders meet at every
   corner; nothing jumps when the font loads; page changes smooth or instant; the intro does
   not replay on coming back to home in the same tab; sections further down rise in on
   scrolling.
5. **UI Lead's review of the build** (UL-17 to UL-21), after DL-34. Dev Lead fixes its
   numbered discrepancies.
6. **Phase 3.** The list is under Sequence in the master log. End with a report to the owner
   against "Done when", every number measured by you.

**Lead sessions.** Master messages them directly since 19:01. UI Lead has nothing open until
the build lands; message it then for the review. Dev Lead has DL-34 and DL-35 and uncommitted
work in `src/` and `scripts/`.

**Loose ends that are in no log.**
- The owner answered "keep" to the three hero questions (Q21 to Q23) possibly before opening
  the page. They opened it afterwards and raised only the wide-screen point.
- The 15 x 33 px cell from 2240 px is part of C as prototyped. The owner's screen is 1920 px,
  so they chose without seeing that step on their own screen; UI Lead says it can be dropped.
- A push that touches `prototypes/**` starts a deploy even when `src/` is unchanged.
- gstack 1.112.0.0 is available (1.105.3.0 installed). The owner has been told and has not
  decided. Leave it unless asked.
- `/autoplan` has run (P12). It took 45 minutes and seven reviewer passes; run it again only
  if the owner asks. Its record is outside the repo: `.gstack/tmp/autoplan/` (git-excluded)
  and gstack's folder for this project in the home directory, which also holds the test plan.
- On this machine Playwright's WebKit does not start; Chromium and Firefox do. WebKit runs
  only in the cross-platform workflow.
- A log watcher started before the session was cleared keeps running and ends at the next lead
  entry. It is harmless. Start your own all the same.

## Start prompts for the leads
Send these to a lead session that is new or was cleared. Replace the last paragraph
with the lead's current first task.

**UI Lead**
```
You are UI Lead on this project.

Read, in this order: CLAUDE.md, docs/briefs/ui-lead.md, the Status and Closed decisions sections of docs/master-log.md, and the last entry of docs/logs/ui-lead.md.

Phase 2 is open. Work through the "Open now" section of your brief in its order. The global new-project protocol is settled for this repo in item P2 of the master log; follow P2.

Edit only the paths CLAUDE.md assigns to UI Lead. End every work block with a log entry in docs/logs/ui-lead.md and a commit of your own paths, using the commit command in CLAUDE.md. Run npm test after any change under prototypes/.

Master watches the logs and messages you when your brief changes. You do not need to tell the owner when an item is ready.
```

**Dev Lead**
```
You are Dev Lead on this project.

Read, in this order: CLAUDE.md, docs/briefs/dev-lead.md, the Status and Closed decisions sections of docs/master-log.md, and the last entry of docs/logs/dev-lead.md.

Phase 2 is open. Work through the "Open now" section of your brief in its order. The global new-project protocol is settled for this repo in item P2 of the master log; follow P2.

Edit only the paths CLAUDE.md assigns to Dev Lead. End every work block with a log entry in docs/logs/dev-lead.md and a commit of your own paths, using the commit command in CLAUDE.md. Push nothing and change nothing on GitHub.

Master watches the logs and messages you when your brief changes. You do not need to tell the owner when an item is ready.
```

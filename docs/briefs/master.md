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
  number: Q40.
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
- Number new brief items so logs can cite them. Next free: UL-38, DL-40.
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

## Where things stand (2026-12-18 00:21)
**Live:** https://wobbblefoot.github.io/personal-website-v2/ serves the whole first pass:
direction C, the corrected wordmark, the subtler pointer effect and the character in her
band. The owner has kept each of them (Q28, Q29, Q30, Q39). UI Lead's review passes with one
polish item. Phase 2 is open until the three items below close.

**Open, in the order it should resolve:**
1. **Dev Lead: DL-39** (the review's polish item; the gutter check on a fallback font; her
   seams in WebKit). UL-37 is closed: the Windows reading of 129 was not a seam, and UI
   Lead's commit `54456fd` (unpushed, tool and spec) goes out with DL-39. When Dev Lead
   logs: verify, push, deploy, check live.
2. **Cross-platform workflow again** on that commit. It should be green; if not, the findings
   go back by number.
3. **Phase 3.** Measure the live build yourself against "Done when" (gate, shots in Chromium
   and Firefox, font-blocked, motion, `check:browser`, Lighthouse, size, `check:live`, the
   cross-platform run), write the numbers into the master log, and report to the owner.
   Then tell Dev Lead to retire the source guard and repoint the build guard (its brief,
   "Later"; P13), and update `README.md`'s status line.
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

**Lead sessions.** Master messages them directly. Both were messaged at 00:11 on 2026-12-18:
Dev Lead with DL-39, UI Lead with UL-37. The owner was last heard from at 23:00 (Q39).

**Loose ends that are in no log.**
- The owner answered "keep" to the three hero questions (Q21 to Q23) possibly before opening
  the page. They opened it afterwards and raised only the wide-screen point.
- The 15 x 33 px cell from 2240 px is part of C as prototyped. The owner's screen is 1920 px,
  so they chose without seeing that step on their own screen; UI Lead says it can be dropped.
- A push that touches `prototypes/**` starts a deploy even when `src/` is unchanged.
- The owner wants the artist credited and nothing else (Q38): keep the character's and the
  series' names out of the footer and `README.md`. They do appear in logs and in file
  names such as `bocchi.png`; that is the record, not the credit.
- `/tmp` on this machine is a 7.7 GB memory disk with a quota, and three sessions keep
  scratch folders there. Full, it stops every session's command output and `npm test`
  fails with "Unknown system error -122". Delete your own old `verify-*` folders before
  each new export; never another session's.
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

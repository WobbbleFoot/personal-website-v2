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
  number: Q42.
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
- Number new brief items so logs can cite them. Next free: UL-38, DL-41.
- Keep replies to the owner short. Say what failed. Report your own measurements separately
  from a lead's.

## Each time a lead logs an entry
1. Read the new entry in full.
2. Verify the committed tree the way CI sees it, in a scratch folder outside the repo and
   off `/tmp` (its quota has killed runs: "Loose ends"):
   ```sh
   SHA=$(git rev-parse HEAD); H=~/.cache/pw2-master-scratch; V=$H/verify-${SHA:0:7}
   rm -rf "$H"/verify-*; mkdir -p "$V" "$H/tmp" || exit 1
   git archive $SHA | tar -x -C "$V" || exit 1; cd "$V" || exit 1; test -d src || exit 1
   export TMPDIR=$H/tmp SHARP_IGNORE_GLOBAL_LIBVIPS=1 ASTRO_TELEMETRY_DISABLED=1 GITHUB_SHA=$SHA
   npm ci --no-audit --no-fund && npm run gate \
     && npm run shots -- --no-screenshots --width 320,360,768,1440,1920,2560
   ```
   Stop on a failed export: a command chained with `;` after a failed `cd` once ran the
   audit inside the shared tree. For visual or motion work also run `npm run shots`,
   `npm run shots -- --motion` and `npm run check:browser` there and look at the pictures
   in `reports/screenshots/`. Without the sharp variable `npm ci` silently drops image
   support on this machine.
3. Before every push, check the batch: no `Co-Authored-By` or AI credit line, every author
   and committer email ends in `users.noreply.github.com`, no private string in the diff.
   Check each commit, not only the net diff: an absolute path under the home directory
   reached one lead commit's history on 2026-12-18 and a later commit only hid it.
   **Read the list before pushing and stop if it holds a commit you have not verified.** A
   lead can commit between your check and your push: on 2026-12-17 at 19:11 a docs push
   carried Dev Lead's two layout commits to the live site before Master had run them (CI's
   gate and grid job passed, so nothing broke). Run the check and the push as two commands.
4. Push the commit you checked, by its id (`git push origin <sha>:main`). A push that touches anything outside `docs/**` and root `*.md` runs "Deploy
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
  (JetBrains Mono, coral, dark only, "Under construction."). Often answers in the dialog's
  free text with something none of the options said: read every answer for what it asks.
- Judges the site on a 1920 px wide screen, live, and then says what to change in a line
  ("the gap between F and o is a little too wide", "I want the direction reversed").
- Wants speed ("chop chop", "go go go") and no mistakes. Run the leads in parallel, verify
  before a deploy, and say plainly what failed or what was pushed too early.
- Pastes nothing: Master carries every message to the leads.
- Clears every session, Master's included, to free context, and expects the briefs and logs
  to carry the work across. Asks to be told the moment it is safe.

## Where things stand (2026-12-18 05:53)
**The first pass is signed off** (owner, Q40) and the owner's Safari check on iPhone and Mac
found all seven points fine (Q41). Live: https://wobbblefoot.github.io/personal-website-v2/
serves commit `d3ffd79`, which has DL-40 in it: the prototype freeze is over, `src/` and
`public/fonts/` are the authority, and the built site is byte for byte what it was.

**The owner is clearing every session, Master's included** (05:30: "dont start new tasks
until i clear yall. keep doing current tasks"). So a fresh Master starts here.

**Open, in the order it should resolve:**
1. **Closing the pass, three small ends:**
   - **Dev Lead's two log entries**, for DL-40 and its "handoff". At 05:53 they were drafted
     and uncommitted while its last checks ran. If `docs/logs/dev-lead.md` ends with an
     entry titled "handoff" and `git status` is clean, read both, route their requests,
     and push them by commit id after the batch check (they are docs; no deploy). If the
     file is changed but uncommitted, it is Dev Lead's: a Dev Lead session finishes it.
   - **Cross-platform run 50279781336** on `d3ffd79`, started 05:51: the first run since
     the guards changed. `gh run view 50279781336`. Expected green in all seven jobs, as
     run 50233098283 was; log the result, route any finding.
   - **DL-41**, in Dev Lead's brief and not started: a Markdown highlighter test that fails
     on a busy machine (found while verifying DL-40; it predates it; never seen in CI).
     It is the first task for the next Dev Lead session. Until it is settled, a red gate
     on that one test is this fault: run the gate again before you call a commit bad.
2. **The content pass, with the owner** (Sequence in the master log): real about, project
   and post content; the real tagline and contact line; `noindex` removed page by page; a
   guard for characters outside the font subset; then RSS feed, sitemap and share card.
   **Do not start it unasked.** When the owner asks: find out what they want to write
   first, as multiple-choice questions, and brief the leads from the answers.
3. **Housekeeping, only if the owner asks:** gstack has an update; another project's session
   still holds 1.2 GB of logs and results in `/tmp`.

**Lead sessions.** Master messages them directly; after a clear they have new names, so look
them up in the session list. Both briefs are resume documents since 05:17 on 2026-12-18 and
point at a "handoff" entry in the lead's own log.
- **UI Lead:** its handoff entry is in and pushed (05:24, commit `1919019`). Nothing open.
  Safe to clear since 05:30; the owner was told.
- **Dev Lead:** DL-40 is committed, verified and live. Told at 05:31 to write its two log
  entries, message Master the commit ids and start nothing else. Safe to clear once those
  entries are committed.
- A cleared session gets its start prompt (end of this file) only when there is work for it.

**Loose ends that are in no log.**
- An idle or busy session named "master" has been in the session list all along beside this
  one. It is not this project's Master; do not message it.
- The owner answered "keep" to the three hero questions (Q21 to Q23) possibly before opening
  the page. They opened it afterwards and raised only the wide-screen point.
- The 15 x 33 px cell from 2240 px is part of C as prototyped. The owner's screen is 1920 px,
  so they chose without seeing that step on their own screen; UI Lead says it can be dropped.
- The owner read "the direction reversed" (22:00 on 2026-12-17) as Master did: the sides
  swapped, she not mirrored; Q39 confirmed it on the live page.
- A push that touches `prototypes/**` starts a deploy even when `src/` is unchanged.
- The owner wants the artist credited and nothing else (Q38): keep the character's and the
  series' names out of the footer and `README.md`. They do appear in logs and in file
  names such as `bocchi.png`; that is the record, not the credit. The original picture is
  in the owner's Downloads folder and never goes into the repo.
- `/tmp` on this machine is a 7.7 GB memory disk with a per-user quota, and every session
  keeps a scratch folder there. Full, it stops every session's command output and `npm
  test` fails with "Unknown system error -122". Keep Master's scratch work on the home
  disk, in `~/.cache/pw2-master-scratch/` with `TMPDIR` set to its `tmp/`; delete your own
  old `verify-*` folders before each export; never touch another session's folder without
  the owner's word. On 2026-12-18 the owner said "clear the space yourself" and Master
  deleted five Rust build caches (2.2 GB) from another project's scratch folder, leaving
  its logs, results and source copies.
- UI Lead's seam tool needs Pillow, which is not installed system-wide: `python3 -m venv
  <dir>` and `pip install -r prototypes/tools/requirements.txt` in a scratch folder.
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
Both briefs are resume documents since 2026-12-18: standing rules, where things stand, what is
open, and a pointer to the "handoff" entry in the lead's own log. When the owner says a lead's
session was cleared, or a new one was opened, send it the prompt below as a message. Do not
send one to a session that is working. If "Open now" in the brief is not what you want done
first, change the brief before you send.

**UI Lead**
```
You are UI Lead on this project.

Read, in this order: CLAUDE.md, docs/briefs/ui-lead.md, the Status and Closed decisions sections of docs/master-log.md, and in docs/logs/ui-lead.md the entry titled "handoff" and anything after it.

Then do what "Open now" in your brief says. If nothing is open there, say so in one line and wait: Master messages you when there is work.

Edit only the paths CLAUDE.md assigns to UI Lead. End every work block with a log entry in docs/logs/ui-lead.md and a commit of your own paths, using the commit command in CLAUDE.md. Run npm test after any change under prototypes/.
```

**Dev Lead**
```
You are Dev Lead on this project.

Read, in this order: CLAUDE.md, docs/briefs/dev-lead.md, the Status and Closed decisions sections of docs/master-log.md, and in docs/logs/dev-lead.md the entry titled "handoff" and anything after it.

Then do what "Open now" in your brief says. If nothing is open there, say so in one line and wait: Master messages you when there is work.

Edit only the paths CLAUDE.md assigns to Dev Lead. End every work block with a log entry in docs/logs/dev-lead.md and a commit of your own paths, using the commit command in CLAUDE.md. Push nothing and change nothing on GitHub.
```

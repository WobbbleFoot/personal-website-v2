// The intro budget and its verdict (DL-14). Pure: what one page load measured goes in, lines
// come out. `npm run shots -- --motion` does the measuring (lib/motion.mjs).

// =========================================================================================
//  THE INTRO BUDGET
//
//  Filled from docs/design/spec.md as amended for Phase 2 (UI Lead's log entry of 2026-12-17,
//  "spec amended for Phase 2"): sections 5.3, 5.7 and 6.2. Dev Lead read each row against
//  those sections on 2026-12-17.
//  To change a budget, edit `limit`. Every limit is "at most".
//
//  A row is one of two kinds:
//    from, to    the time between two moments of one page load. A moment is `navigation`
//                (navigation start), `fcp` (first contentful paint) or the name of a
//                performance mark. Asserted on the home page only, and not when the hero
//                script was late: then the failsafe has shown the wordmark, at rest, and the
//                failsafe's own row is the bound (spec 5.7).
//    animation   a CSS animation by its @keyframes name, read from the computed timing of
//                every animation of that name (`document.getAnimations()`). `on` names the
//                element as the spec does; `measured` is one of: delay, end time,
//                end after first contentful paint, duration per character,
//                iteration duration, iterations.
//  `runs` lists the page loads that assert the row: unthrottled, throttled, script blocked.
//
//  Not a row, because the page supplies the number: the late rule (spec 6.3). The hero script
//  is late when `hero:live` comes after the failsafe has shown the wordmark, which is the
//  failsafe animation's own start plus its delay. A late script must skip the intro, and a
//  script that is on time must play it.
// =========================================================================================
export const BUDGET_STATUS = 'from the spec as amended for Phase 2 (5.3, 5.7, 6.2)';

export const INTRO_BUDGET = [
  // Spec 5.7, "The first second": three times after first contentful paint.
  // Wordmark visible: `hero:live` is marked on the line after `data-live` shows the wordmark.
  { id: 'wordmark-visible', from: 'fcp', to: 'hero:live', limit: 100, unit: 'ms', runs: ['unthrottled', 'throttled'] },
  // Wordmark at rest: the assemble lasts 700 ms from the frame of the first paint (spec 6.4).
  { id: 'wordmark-at-rest', from: 'fcp', to: 'hero:rest', limit: 800, unit: 'ms', runs: ['unthrottled', 'throttled'] },
  // Tagline readable: the typewriter's cover has left. It does not depend on the hero script.
  { id: 'tagline-readable', on: '.typewriter::after', animation: 'tw-cover', measured: 'end after first contentful paint', limit: 1000, unit: 'ms', runs: ['unthrottled', 'throttled', 'script blocked'] },
  // Spec 6.2: the failsafe shows the wordmark 600 ms after it was first styled (plus its 1 ms
  // duration). The hero script cancels it, so it is asserted with the page's scripts blocked.
  { id: 'failsafe', on: '.art[data-hero]', animation: 'art-failsafe', measured: 'end time', limit: 601, unit: 'ms', runs: ['script blocked'] },
  // Spec 5.3: four blinks of 1000 ms, over within 5 s of the first paint (WCAG 2.2.2).
  { id: 'cursor-blink', on: '.cursor', animation: 'blink', measured: 'iteration duration', limit: 1000, unit: 'ms', runs: ['unthrottled'] },
  { id: 'cursor-blinks', on: '.cursor', animation: 'blink', measured: 'iterations', limit: 4, unit: 'blinks', runs: ['unthrottled'] },
  { id: 'cursor-still', on: '.cursor', animation: 'blink', measured: 'end after first contentful paint', limit: 5000, unit: 'ms', runs: ['unthrottled', 'throttled'] },
];

/** The animation that shows the wordmark when the hero script does not run (spec 6.2). */
export const FAILSAFE_ANIMATION = 'art-failsafe';
/**
 * The hero script reads the failsafe's clock as of the last frame, and its mark is stamped in
 * real time. A script that goes live within this much of the failsafe may play the intro or
 * skip it.
 */
export const LATE_MARGIN_MS = 50;
/** `hero:rest` this soon after `hero:live` means nothing assembled: the intro was skipped. */
export const SKIPPED_BELOW_MS = 100;
/** Watch the home page at least this long after navigation start, so a late script is seen. */
export const WATCH_AT_LEAST_MS = 2000;
// ============================== end of the budget ==========================================

/** What an animation row measures: the animation, and first contentful paint, in. */
const READ = {
  delay: (a) => a.delay,
  'end time': (a) => a.endTime,
  'end after first contentful paint': (a, fcp) => (typeof a.startTime === 'number' && fcp !== null ? a.startTime + a.endTime - fcp : NaN),
  'duration per character': (a) => (a.characters > 0 ? a.duration / a.characters : NaN),
  'iteration duration': (a) => a.duration,
  iterations: (a) => a.iterations,
};

const round = (value) => Math.round(value * 10) / 10;
const show = (value, unit) => (Number.isFinite(value) ? `${round(value)} ${unit}` : value === Infinity ? `endless ${unit}` : 'nothing');
const ms = (value) => show(value, 'ms');

/** The table as text, for the top of a motion run. */
export function budgetLines(budget = INTRO_BUDGET) {
  const on = (row) => (row.animation ? `${row.on} ${row.animation}` : `${row.from} to ${row.to}`);
  const pad = Math.max(...budget.map((row) => on(row).length));
  return budget.map((row) => `${on(row).padEnd(pad)}  ${show(row.limit, row.unit).padStart(9)}  ${row.animation ? row.measured : 'time between the two'}`);
}

/** A time on the page's clock, also counted from first contentful paint when that is known. */
function onClock(at, fcp) {
  if (fcp === null) return `${ms(at)} after navigation start`;
  return `${ms(at)} after navigation start (first contentful paint ${at < fcp ? '-' : '+'} ${ms(Math.abs(at - fcp))})`;
}

/**
 * One animation as a line: its target, name and computed timing, and when it ends on the page's
 * own clock.
 */
export function animationLine(a, fcp) {
  const who = `${a.target} ${a.name}`;
  if (a.timeline !== 'document') return `${who}: scroll-driven (${a.timeline}), ${a.playState}`;
  const times = a.iterations === 1 ? '' : ` x ${Number.isFinite(a.iterations) ? a.iterations : 'endless'}`;
  const end = Number.isFinite(a.endTime) ? `end time ${ms(a.endTime)}` : 'no end';
  const ends = typeof a.startTime === 'number' && Number.isFinite(a.endTime) ? `, ends ${onClock(a.startTime + a.endTime, fcp)}` : '';
  const state = a.cancelledAt !== undefined ? 'cancelled' : a.playState;
  return `${who}: delay ${ms(a.delay)}, duration ${ms(a.duration)}${times}, ${end}${ends}, ${state}`;
}

/**
 * @typedef {{
 *   target: string, name: string, timeline: string, playState: string,
 *   startTime: number | null, delay: number, duration: number, iterations: number,
 *   endTime: number, characters: number, cancelledAt?: number,
 * }} MeasuredAnimation
 *   `timeline` is `document` for a time-based animation. Times are ms; `startTime` is on the
 *   page's clock, which starts at navigation start. `characters` is the length of the
 *   target's text.
 *
 * @param {{
 *   run: 'unthrottled' | 'throttled' | 'script blocked',
 *   isHome: boolean,
 *   fcp: number | null,
 *   marks: Record<string, number | undefined>,
 *   animations: MeasuredAnimation[],
 *   unfinished: string[],
 *   waitedMs: number,
 *   hero: { target: string, opacity: number, live: string | null }[],
 * }} measured
 *   `fcp` and `marks` are ms after navigation start. `unfinished` names the time-based
 *   animations still running when the wait of `waitedMs` ran out. `hero` is the visible
 *   wordmark at the end of the load, with its `data-live` attribute.
 * @returns {{ intro: string, passed: string[], failed: string[], notes: string[] }}
 *   `intro` says whether the hero intro played or was skipped. Each line of `passed` and
 *   `failed` names the element or mark, the measured value and the budgeted one.
 */
export function judgeIntro(measured, budget = INTRO_BUDGET) {
  const passed = [];
  const failed = [];
  const notes = [];
  const rows = budget.filter((row) => row.runs.includes(measured.run));
  const timed = measured.animations.filter((a) => a.timeline === 'document');
  let intro = 'not looked for';

  // The hero's marks are a failed check when missing on the home page, and are not looked
  // for on any other route or when the page's scripts are blocked.
  if (measured.isHome && measured.run !== 'script blocked') {
    const live = measured.marks['hero:live'];
    const rest = measured.marks['hero:rest'];
    if (live === undefined) failed.push('hero:live: measured no mark, budgeted one on the home page');
    if (rest === undefined) failed.push('hero:rest: measured no mark, budgeted one on the home page');
    if (live === undefined || rest === undefined) {
      intro = 'unknown, the hero script left no marks';
    } else {
      // When the failsafe showed the wordmark by itself, if it got that far.
      const fired = timed
        .filter((a) => a.name === FAILSAFE_ANIMATION && typeof a.startTime === 'number')
        .map((a) => a.startTime + a.delay);
      const lateBy = fired.length > 0 ? live - Math.min(...fired) : -Infinity;
      const took = rest - live;
      const played = took >= SKIPPED_BELOW_MS;
      const said = measured.hero.find((art) => art.live)?.live;
      const line = `hero:live: measured ${onClock(live, measured.fcp)}, ${
        lateBy === -Infinity
          ? 'and the failsafe was not seen to fire'
          : lateBy < 0
            ? `${ms(-lateBy)} before the failsafe was due`
            : `${ms(lateBy)} after the failsafe showed the wordmark`
      }`;

      if (played) intro = `played (${ms(took)})`;
      else intro = lateBy > 0 ? 'skipped by the late-script rule' : 'skipped, though the script was not late';
      if (said) intro += `; the page says data-live="${said}"`;

      if (Math.abs(lateBy) <= LATE_MARGIN_MS) {
        passed.push(`${line}; that close, the intro may play or be skipped`);
      } else if (lateBy > 0 && played) {
        failed.push(`${line}, budget: a late script skips the intro; it played (${ms(took)})`);
      } else if (lateBy < 0 && !played) {
        failed.push(`${line}, budget: a script on time plays the intro; hero:rest followed ${ms(took)} later`);
      } else {
        passed.push(`${line}; ${played ? 'on time, and the intro played' : 'late, and the intro was skipped'}`);
      }

      // The times of the marks. A late script answers to the failsafe's row instead.
      const moment = (name) => (name === 'navigation' ? 0 : name === 'fcp' ? measured.fcp : measured.marks[name]);
      for (const r of rows.filter((candidate) => candidate.from)) {
        const from = moment(r.from);
        const to = moment(r.to);
        const budgeted = `budget ${show(r.limit, r.unit)}`;
        if (lateBy > LATE_MARGIN_MS) notes.push(`${r.from} to ${r.to} is not asserted for a late script (${budgeted})`);
        else if (from === null || to === null) failed.push(`${r.from} to ${r.to}: measured nothing, first contentful paint was not reported, ${budgeted}`);
        else if (from === undefined || to === undefined) failed.push(`${r.from} to ${r.to}: measured nothing, a mark is missing, ${budgeted}`);
        else (to - from <= r.limit ? passed : failed).push(`${r.from} to ${r.to}: measured ${show(to - from, r.unit)}, ${budgeted}`);
      }
    }
  }

  // An animation that never started belongs to an element without a box, such as the form of
  // the wordmark that is not shown at this width. It is not asserted.
  const started = timed.filter((a) => typeof a.startTime === 'number');
  for (const r of rows.filter((candidate) => candidate.animation)) {
    const found = started.filter((a) => a.name === r.animation);
    // The budget cannot be asserted on the home page without the animation it is about.
    if (found.length === 0 && measured.isHome) {
      failed.push(`${r.on} ${r.animation}: measured no such animation, budget ${r.measured} of ${show(r.limit, r.unit)}`);
    }
    for (const a of found) {
      const value = READ[r.measured](a, measured.fcp);
      const line = `${a.target} ${a.name} ${r.measured}: measured ${show(value, r.unit)}, budget ${show(r.limit, r.unit)}`;
      if (Number.isFinite(value) && value <= r.limit + 0.01) passed.push(line);
      else failed.push(line);
    }
  }

  for (const animation of measured.unfinished) {
    failed.push(`${animation}: measured still running after ${ms(measured.waitedMs)}, budgeted to finish`);
  }

  if (measured.run === 'script blocked') {
    for (const art of measured.hero) {
      const line = `${art.target} opacity with the page's scripts blocked: measured ${art.opacity}, budget 1 once the failsafe has ended`;
      if (art.opacity === 1) passed.push(line);
      else failed.push(line);
    }
  }

  return { intro, passed, failed, notes };
}

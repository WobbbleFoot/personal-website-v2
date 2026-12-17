// Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animationLine, ASSEMBLE_MS, assembleFrames, budgetLines, FAILSAFE_ANIMATION, INTRO_BUDGET, judgeIntro, LATE_MARGIN_MS } from './motion-budget.mjs';

const limit = (id) => INTRO_BUDGET.find((row) => row.id === id).limit;

/** A time-based animation as the page reports it. It started with the first paint, at 100 ms. */
function animation(name, timing = {}) {
  return { target: `span.${name}`, name, timeline: 'document', playState: 'finished', startTime: 100, delay: 0, duration: 100, iterations: 1, endTime: 100, characters: 0, ...timing };
}

/** The intro's CSS as the spec has it: 29 characters at 30 a second, then four blinks. */
function css() {
  const typed = (29 * 1000) / 30;
  return [
    animation('tw-cover', { target: 'span.typewriter::after', duration: typed, endTime: typed, characters: 29 }),
    animation('tw-show', { target: 'span.cursor', delay: typed, duration: 1, endTime: typed + 1 }),
    animation('blink', { target: 'span.cursor', delay: typed, duration: 1000, iterations: 4, endTime: typed + 4000 }),
  ];
}

/** The failsafe as a late script leaves it: started with the first paint, fired after its delay. */
const failsafe = (over = {}) => animation(FAILSAFE_ANIMATION, { target: 'pre.art.art-narrow', delay: 600, duration: 1, endTime: 601, ...over });

/**
 * One load of the home page, first contentful paint at 100 ms: the hero script live 20 ms
 * before it, at rest 700 ms after it.
 */
function load(over = {}) {
  return {
    run: 'unthrottled',
    isHome: true,
    fcp: 100,
    marks: { 'hero:live': 80, 'hero:rest': 800 },
    animations: css(),
    unfinished: [],
    waitedMs: 20_000,
    hero: [{ target: 'pre.art.art-narrow', opacity: 1, live: 'intro' }],
    ...over,
  };
}

test('the intro of the spec passes, and is reported as played', () => {
  const verdict = judgeIntro(load());
  assert.deepEqual(verdict.failed, []);
  assert.equal(verdict.intro, 'played (720 ms); the page says data-live="intro"');
  assert.deepEqual(verdict.passed, [
    'hero:live: measured 80 ms after navigation start (first contentful paint - 20 ms), and the failsafe was not seen to fire; on time, and the intro played',
    'fcp to hero:live: measured -20 ms, budget 100 ms',
    'fcp to hero:rest: measured 700 ms, budget 800 ms',
    'span.typewriter::after tw-cover end after first contentful paint: measured 966.7 ms, budget 1000 ms',
    'span.cursor blink iteration duration: measured 1000 ms, budget 1000 ms',
    'span.cursor blink iterations: measured 4 blinks, budget 4 blinks',
    'span.cursor blink end after first contentful paint: measured 4966.7 ms, budget 5000 ms',
  ]);
});

test('each time of the first second fails past its budget, with the measured and budgeted value', () => {
  const slowToShow = judgeIntro(load({ marks: { 'hero:live': 100 + limit('wordmark-visible') + 1, 'hero:rest': 800 } }));
  assert.deepEqual(slowToShow.failed, ['fcp to hero:live: measured 101 ms, budget 100 ms']);

  const slowToRest = judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 100 + limit('wordmark-at-rest') + 1 } }));
  assert.deepEqual(slowToRest.failed, ['fcp to hero:rest: measured 801 ms, budget 800 ms']);
  assert.deepEqual(judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 100 + limit('wordmark-at-rest') } })).failed, []);

  const animations = css();
  animations[0] = { ...animations[0], delay: 400, duration: 29 * 40, endTime: 400 + 29 * 40 }; // the first edition's typewriter
  const slowToType = judgeIntro(load({ animations }));
  assert.deepEqual(slowToType.failed, ['span.typewriter::after tw-cover end after first contentful paint: measured 1560 ms, budget 1000 ms']);
});

test('the times count from first contentful paint, wherever that falls', () => {
  // everything 1300 ms later, as on a slow connection: the same intro, the same verdict
  const later = (animations) => animations.map((a) => ({ ...a, startTime: a.startTime + 1300 }));
  const verdict = judgeIntro(load({ run: 'throttled', fcp: 1400, marks: { 'hero:live': 1380, 'hero:rest': 2100 }, animations: later(css()) }));
  assert.deepEqual(verdict.failed, []);
  assert.equal(verdict.passed[2], 'fcp to hero:rest: measured 700 ms, budget 800 ms');
});

test("the script is late once the failsafe has shown the wordmark, by the failsafe's own clock", () => {
  // the failsafe started at 100 ms with a delay of 600 ms: it fired at 700 ms
  const at = (live, took) => load({ animations: [...css(), failsafe()], marks: { 'hero:live': live, 'hero:rest': live + took } });

  const lateSkipped = judgeIntro(at(1000, 0));
  assert.deepEqual(lateSkipped.failed, []);
  assert.match(lateSkipped.intro, /^skipped by the late-script rule/);
  assert.match(lateSkipped.passed[0], /300 ms after the failsafe showed the wordmark; late, and the intro was skipped$/);
  assert.deepEqual(lateSkipped.notes, [
    'fcp to hero:live is not asserted for a late script (budget 100 ms)',
    'fcp to hero:rest is not asserted for a late script (budget 800 ms)',
  ]);

  const latePlayed = judgeIntro(at(1000, 700));
  assert.match(latePlayed.intro, /^played \(700 ms\)/);
  assert.deepEqual(latePlayed.failed, [
    'hero:live: measured 1000 ms after navigation start (first contentful paint + 900 ms), 300 ms after the failsafe showed the wordmark, budget: a late script skips the intro; it played (700 ms)',
  ]);

  // held back 300 ms, as in the spec's own measurement: on time, so it plays, but it showed late
  const heldBack = judgeIntro(at(400, 480));
  assert.match(heldBack.passed[0], /300 ms before the failsafe was due; on time, and the intro played$/);
  assert.deepEqual(heldBack.failed, ['fcp to hero:live: measured 300 ms, budget 100 ms']);
});

test('a failsafe with another delay moves the late line with it', () => {
  const slow = failsafe({ delay: 1500, endTime: 1501 }); // fires at 1600 ms
  const verdict = judgeIntro(load({ animations: [...css(), slow], marks: { 'hero:live': 1000, 'hero:rest': 1000 } }));
  assert.match(verdict.failed[0], /600 ms before the failsafe was due, budget: a script on time plays the intro; hero:rest followed 0 ms later$/);
});

test('a script that goes live within a frame of the failsafe may play or skip', () => {
  for (const live of [700 - LATE_MARGIN_MS, 700 + LATE_MARGIN_MS]) {
    for (const took of [0, 60]) {
      const verdict = judgeIntro(load({ animations: [...css(), failsafe()], marks: { 'hero:live': live, 'hero:rest': live + took } }));
      assert.match(verdict.passed[0], /that close, the intro may play or be skipped$/, `${live} ${took}`);
      assert.equal(verdict.failed.filter((line) => line.startsWith('hero:live:')).length, 0);
    }
  }
});

test('the failsafe of the hidden wordmark never started, so it does not count', () => {
  const hidden = failsafe({ target: 'pre.art.art-wide', startTime: null, cancelledAt: 30 });
  const verdict = judgeIntro(load({ animations: [...css(), hidden] }));
  assert.deepEqual(verdict.failed, []);
  assert.match(verdict.passed[0], /the failsafe was not seen to fire; on time, and the intro played$/);
});

test('an intro skipped by a script that was on time fails', () => {
  const verdict = judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 81 }, hero: [{ target: 'pre.art.art-narrow', opacity: 1, live: 'session' }] }));
  assert.equal(verdict.intro, 'skipped, though the script was not late; the page says data-live="session"');
  assert.deepEqual(verdict.failed, [
    'hero:live: measured 80 ms after navigation start (first contentful paint - 20 ms), and the failsafe was not seen to fire, budget: a script on time plays the intro; hero:rest followed 1 ms later',
  ]);
});

test('a page that names no path in data-live is judged by its marks alone', () => {
  const verdict = judgeIntro(load({ hero: [{ target: 'pre.art.art-narrow', opacity: 1, live: '' }] }));
  assert.equal(verdict.intro, 'played (720 ms)');
  assert.deepEqual(verdict.failed, []);
});

test('missing hero marks fail on the home page', () => {
  const verdict = judgeIntro(load({ marks: {} }));
  assert.deepEqual(verdict.failed, [
    'hero:live: measured no mark, budgeted one on the home page',
    'hero:rest: measured no mark, budgeted one on the home page',
  ]);
  assert.match(verdict.intro, /^unknown/);
});

test('a hero that never comes to rest fails on the one missing mark', () => {
  const verdict = judgeIntro(load({ marks: { 'hero:live': 80 } }));
  assert.deepEqual(verdict.failed, ['hero:rest: measured no mark, budgeted one on the home page']);
});

test('on another route the marks are not looked for, and an absent animation is no failure', () => {
  const verdict = judgeIntro(load({ isHome: false, marks: {}, animations: [] }));
  assert.deepEqual(verdict, { intro: 'not looked for', passed: [], failed: [], notes: [] });
});

test('on another route an animation that is there is still held to the budget', () => {
  const endless = animation('blink', { target: 'span.cursor', duration: 1000, iterations: Infinity, endTime: Infinity });
  const verdict = judgeIntro(load({ isHome: false, marks: {}, animations: [endless] }));
  assert.deepEqual(verdict.failed, [
    'span.cursor blink iterations: measured endless blinks, budget 4 blinks',
    'span.cursor blink end after first contentful paint: measured endless ms, budget 5000 ms',
  ]);
});

test('the home page must have the animations the budget is about', () => {
  const verdict = judgeIntro(load({ animations: [] }));
  assert.deepEqual(verdict.failed, [
    '.typewriter::after tw-cover: measured no such animation, budget end after first contentful paint of 1000 ms',
    '.cursor blink: measured no such animation, budget iteration duration of 1000 ms',
    '.cursor blink: measured no such animation, budget iterations of 4 blinks',
    '.cursor blink: measured no such animation, budget end after first contentful paint of 5000 ms',
  ]);
});

test('a scroll-driven animation of a budgeted name is not judged by time', () => {
  const animations = [...css(), { ...animation('blink'), timeline: 'ViewTimeline', startTime: '0%', duration: '50%', endTime: '50%' }];
  assert.deepEqual(judgeIntro(load({ animations })).failed, []);
});

test('an animation still running when the wait ran out fails', () => {
  const verdict = judgeIntro(load({ unfinished: ['span.cursor blink'] }));
  assert.deepEqual(verdict.failed, ['span.cursor blink: measured still running after 20000 ms, budgeted to finish']);
});

test("the throttled load asserts the times of the first second, not the cursor's design", () => {
  const animations = css();
  animations[2] = { ...animations[2], duration: 1200, iterations: 3, endTime: animations[2].delay + 3600 };
  assert.deepEqual(judgeIntro(load({ run: 'throttled', animations })).failed, []);
  assert.deepEqual(judgeIntro(load({ run: 'unthrottled', animations })).failed, ['span.cursor blink iteration duration: measured 1200 ms, budget 1000 ms']);
});

test('with the scripts blocked the failsafe and the tagline are asserted, and the marks are not', () => {
  const blocked = (over) => load({ run: 'script blocked', marks: {}, animations: [...css(), failsafe()], hero: [{ target: 'pre.art.art-narrow', opacity: 1, live: null }], ...over });

  const good = judgeIntro(blocked());
  assert.deepEqual(good.failed, []);
  assert.deepEqual(good.passed, [
    'span.typewriter::after tw-cover end after first contentful paint: measured 966.7 ms, budget 1000 ms',
    'pre.art.art-narrow art-failsafe end time: measured 601 ms, budget 601 ms',
    "pre.art.art-narrow opacity with the page's scripts blocked: measured 1, budget 1 once the failsafe has ended",
  ]);
  assert.equal(good.intro, 'not looked for');

  const slow = judgeIntro(blocked({ animations: [...css(), failsafe({ delay: 1500, endTime: 1501 })] }));
  assert.deepEqual(slow.failed, ['pre.art.art-narrow art-failsafe end time: measured 1501 ms, budget 601 ms']);

  const hidden = judgeIntro(blocked({ hero: [{ target: 'pre.art.art-narrow', opacity: 0, live: null }] }));
  assert.deepEqual(hidden.failed, ["pre.art.art-narrow opacity with the page's scripts blocked: measured 0, budget 1 once the failsafe has ended"]);

  const none = judgeIntro(blocked({ animations: css() }));
  assert.deepEqual(none.failed, ['.art[data-hero] art-failsafe: measured no such animation, budget end time of 601 ms']);

  const onlyTheHiddenOne = judgeIntro(blocked({ animations: [...css(), failsafe({ target: 'pre.art.art-wide', startTime: null, cancelledAt: 30 })] }));
  assert.deepEqual(onlyTheHiddenOne.failed, ['.art[data-hero] art-failsafe: measured no such animation, budget end time of 601 ms']);
});

test('without first contentful paint and without an animation that started, nothing can be placed, which fails', () => {
  const verdict = judgeIntro(load({ fcp: null, animations: [] }));
  assert.deepEqual(verdict.failed.slice(0, 2), [
    'fcp to hero:live: measured nothing, first contentful paint was not reported, budget 100 ms',
    'fcp to hero:rest: measured nothing, first contentful paint was not reported, budget 800 ms',
  ]);
  assert.deepEqual(verdict.notes, []);
  assert.match(verdict.passed[0], /^hero:live: measured 80 ms after navigation start, and the failsafe was not seen to fire/);
});

test('when the engine reports no first contentful paint, the start of the first animation stands in and the verdict says so', () => {
  // WebKit with the page's scripts blocked, as on the macOS runner: the animations ran from
  // 64 ms and the paint entry never came (run 50157939412, 360 px).
  const at = (animations) => animations.map((a) => ({ ...a, startTime: 64 }));
  const blocked = judgeIntro(
    load({ run: 'script blocked', fcp: null, marks: {}, animations: at([...css(), failsafe()]), hero: [{ target: 'pre.art.art-narrow', opacity: 1, live: null }] }),
  );
  assert.deepEqual(blocked.failed, []);
  assert.equal(blocked.passed[0], 'span.typewriter::after tw-cover end after first contentful paint: measured 966.7 ms (counted from the start of the first animation), budget 1000 ms');
  assert.deepEqual(blocked.notes, [
    "the engine reported no first contentful paint in this load; the start of the page's first animation, 64 ms after navigation start, stands in for it. An animation starts in the frame that first paints its element, so no time is understated",
  ]);

  // The marks are counted from it too. The earliest start counts, and one that never started does not.
  const early = css();
  early[2] = { ...early[2], startTime: 90 };
  const marks = judgeIntro(load({ fcp: null, animations: [...early, failsafe({ target: 'pre.art.art-wide', startTime: null, cancelledAt: 30 })] }));
  assert.deepEqual(marks.failed, []);
  assert.ok(marks.passed.includes('fcp to hero:live: measured -10 ms (counted from the start of the first animation), budget 100 ms'));
  assert.ok(marks.passed.includes('fcp to hero:rest: measured 710 ms (counted from the start of the first animation), budget 800 ms'));
  const late = judgeIntro(load({ fcp: null, animations: early, marks: { 'hero:live': 80, 'hero:rest': 900 } }));
  assert.deepEqual(late.failed, ['fcp to hero:rest: measured 810 ms (counted from the start of the first animation), budget 800 ms']);

  // A reported paint is used as it is.
  assert.deepEqual(judgeIntro(load()).notes, []);
});

/** A frame every `every` ms from `from` to `to`, both included. */
const frames = (from, to, every = 1000 / 60) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => from + i * every);

test('the frames of an assemble: its first frame, the frame it is due on, the longest wait', () => {
  assert.equal(assembleFrames([], 80, 800), null);
  assert.equal(assembleFrames([10, 20, 900], 80, 800), null, 'no frame between the marks');
  const steady = assembleFrames(frames(0, 2000, 20), 85, 805);
  assert.deepEqual(steady, { count: 36, first: 100, due: 800, longest: 20, from: 100, to: 120 });
  // Two frames, 1,240 ms apart, as WebKitGTK gave a first load on 2026-12-17.
  assert.deepEqual(assembleFrames([96, 1336, 2335], 75, 1337), { count: 2, first: 96, due: 1336, longest: 1240, from: 96, to: 1336 });
  assert.equal(assembleFrames([96, 400], 75, 500).due, null, 'no frame came after the 700 ms');
  assert.equal(ASSEMBLE_MS, 700);
});

test('a wordmark that rests late says why: its frames, the page or the script', () => {
  // On time: the frames are counted and nothing more is said.
  const onTime = judgeIntro(load({ frames: frames(100, 3000) }));
  assert.deepEqual(onTime.failed, []);
  assert.deepEqual(onTime.notes, ['43 animation frames from hero:live to hero:rest; the longest wait for one was 20 ms (80 ms to 100 ms after navigation start)']);

  // Frames held back at the end: WebKit's first load on the macOS runner had these marks.
  const held = judgeIntro(load({ fcp: 157, marks: { 'hero:live': 101, 'hero:rest': 1449 }, frames: [...frames(157, 800), 1448, ...frames(1465, 3000)] }));
  assert.deepEqual(held.failed, ['fcp to hero:rest: measured 1292 ms, budget 800 ms']);
  assert.match(held.notes[0], /^40 animation frames from hero:live to hero:rest; the longest wait for one was 6\d\d(\.\d)? ms/);
  assert.match(held.notes[1], /^why hero:rest was late: frames were held back, and the page was on time by its clock: it waited 56 ms for its first frame after hero:live; the assemble's clock started with the frame at 157 ms; the first frame at or after its 700 ms came 591 ms late, at 1448 ms, and the wordmark rested on it$/);

  // Frames held back at the start: nothing between going live and a first frame 600 ms on.
  const lateStart = judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 1400 }, frames: frames(680, 3000, 20) }));
  assert.match(lateStart.notes[1], /^why hero:rest was late: frames were held back, and the page was on time by its clock: it waited 600 ms for its first frame/);

  // Frames all along and a wordmark still assembling: that is the page.
  const page = judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 1400 }, frames: frames(100, 3000, 20) }));
  assert.deepEqual(page.failed, ['fcp to hero:rest: measured 1300 ms, budget 800 ms']);
  assert.equal(page.notes[1], "why hero:rest was late: the page: the assemble's clock started with the frame at 100 ms, a frame came at 800 ms, at or after its 700 ms, and the wordmark was not at rest until 1400 ms");

  // Frames all along, an assemble of 700 ms, and a script that went live long after the paint.
  const script = judgeIntro(load({ marks: { 'hero:live': 300, 'hero:rest': 1020 }, frames: frames(100, 3000, 20) }));
  assert.deepEqual(script.failed, ['fcp to hero:live: measured 200 ms, budget 100 ms', 'fcp to hero:rest: measured 920 ms, budget 800 ms']);
  assert.equal(script.notes[1], 'why hero:rest was late: the script: hero:live came 200 ms after first paint, and the assemble took its 700 ms from the next frame');

  // Without the frames the verdict is what it was.
  assert.deepEqual(judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 1400 } })).notes, []);
});

test('the budget can be edited: other moments, other measures, a row removed', () => {
  const one = (row) => [{ unit: 'ms', runs: ['unthrottled'], ...row }];
  assert.deepEqual(judgeIntro(load(), one({ id: 'a', from: 'hero:live', to: 'hero:rest', limit: 700 })).failed, ['hero:live to hero:rest: measured 720 ms, budget 700 ms']);
  assert.deepEqual(judgeIntro(load(), one({ id: 'b', from: 'navigation', to: 'hero:live', limit: 60 })).failed, ['navigation to hero:live: measured 80 ms, budget 60 ms']);
  assert.deepEqual(judgeIntro(load(), one({ id: 'c', from: 'hero:live', to: 'hero:done', limit: 60 })).failed, ['hero:live to hero:done: measured nothing, a mark is missing, budget 60 ms']);
  assert.deepEqual(judgeIntro(load(), one({ id: 'd', on: '.typewriter::after', animation: 'tw-cover', measured: 'delay', limit: 0 })).failed, []);
  assert.deepEqual(judgeIntro(load(), one({ id: 'e', on: '.typewriter::after', animation: 'tw-cover', measured: 'duration per character', limit: 30 })).failed, [
    'span.typewriter::after tw-cover duration per character: measured 33.3 ms, budget 30 ms',
  ]);
  const noText = css();
  noText[0] = { ...noText[0], characters: 0 };
  assert.deepEqual(judgeIntro(load({ animations: noText }), one({ id: 'f', on: '.typewriter::after', animation: 'tw-cover', measured: 'duration per character', limit: 40 })).failed, [
    'span.typewriter::after tw-cover duration per character: measured nothing, budget 40 ms',
  ]);
  assert.deepEqual(judgeIntro(load({ marks: { 'hero:live': 80, 'hero:rest': 9000 } }), INTRO_BUDGET.filter((row) => row.id !== 'wordmark-at-rest')).failed, []);
});

test('the table and an animation print as lines', () => {
  assert.equal(budgetLines().length, INTRO_BUDGET.length);
  assert.match(budgetLines()[0], /^fcp to hero:live\s+100 ms  time between the two$/);
  assert.match(budgetLines()[2], /^\.typewriter::after tw-cover\s+1000 ms  end after first contentful paint$/);
  assert.equal(
    animationLine(animation('blink', { delay: 967, duration: 1000, iterations: 4, endTime: 4967, startTime: 88 }), 108),
    'span.blink blink: delay 967 ms, duration 1000 ms x 4, end time 4967 ms, ends 5055 ms after navigation start (first contentful paint + 4947 ms), finished',
  );
  assert.equal(
    animationLine(animation('blink', { duration: 1000, iterations: Infinity, endTime: Infinity, playState: 'running' }), null),
    'span.blink blink: delay 0 ms, duration 1000 ms x endless, no end, running',
  );
  assert.equal(
    animationLine(animation('art-failsafe', { delay: 600, duration: 1, endTime: 601, startTime: null, cancelledAt: 40 }), 108),
    'span.art-failsafe art-failsafe: delay 600 ms, duration 1 ms, end time 601 ms, cancelled',
  );
  assert.equal(
    animationLine({ target: 'section.reveal', name: 'reveal', timeline: 'ViewTimeline', playState: 'running' }, null),
    'section.reveal reveal: scroll-driven (ViewTimeline), running',
  );
});

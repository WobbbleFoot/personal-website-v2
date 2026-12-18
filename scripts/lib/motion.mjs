// Motion mode of `npm run shots` (DL-14, DL-15): everything here runs with reduced motion off.
//
//   intro budget   A page is loaded and watched until its time-based animations have finished.
//                  What is judged is data, not pixels: first contentful paint, the computed
//                  timing of every CSS animation the page ran, and the hero's `hero:live` and
//                  `hero:rest` marks (lib/motion-budget.mjs holds the budget). The home page is
//                  loaded three times: unthrottled, throttled, and with its own scripts
//                  blocked, which is the load the wordmark's failsafe exists for. Other routes
//                  are loaded once; the hero's marks are not looked for there. The time of
//                  every animation frame is kept too: it says whether a late wordmark was the
//                  page or the engine's frames (DL-30).
//   warm-up        One load before the judged ones. The first page a browser draws after it
//                  starts pays for the start: on the macOS runner WebKit's first load put the
//                  wordmark at rest 1,292 ms after first paint, and its next load of the home
//                  page 731 ms (run 50157939412). The warm-up is measured and printed, not
//                  judged.
//   filmstrip      Frames of the home page at fixed times after navigation start. Evidence
//                  for people; nothing is asserted from it.
//   at rest        A page is scrolled a viewport at a time, at two viewport heights. At every
//                  stop, once the animations have finished, what is inside the viewport must
//                  be on the grid and at full opacity (lib/grid-audit.mjs, `atRest`).
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { newPage, visit } from './browser.mjs';
import { installGridTools } from './grid-audit.mjs';
import { animationLine, BUDGET_STATUS, budgetLines, judgeIntro, WATCH_AT_LEAST_MS } from './motion-budget.mjs';
import { BASE, routeName } from './site.mjs';
import { list } from './shots-flags.mjs';

/**
 * DL-14, and spec 5.7 since UL-28: the intro budget and the filmstrip are taken at these
 * widths unless `--width` is given: a phone, the column, and the sheet at both cells.
 */
export const INTRO_WIDTHS = [360, 1440, 1920, 2560];
/** Spec 5.7 measures the sheet on screens of 1920 x 1080 and 2560 x 1440; anything else is 900 tall. */
export const introHeight = (width) => (width === 1920 ? 1080 : width === 2560 ? 1440 : 900);
/** DL-14: frames at these times after navigation start. */
export const FILM_FRAMES_MS = [0, 250, 500, 1000, 1500];
/** DL-15: two viewport heights, a small phone and a tall window. */
export const REST_HEIGHTS = [640, 1000];
/**
 * The throttled load, in Chromium through the DevTools protocol: Lighthouse's mobile preset as
 * DevTools applies it (slow 4G, a CPU four times slower).
 */
export const THROTTLE = { latencyMs: 562.5, downloadKbps: 1474.56, uploadKbps: 675, cpuSlowdown: 4 };
/** How long a load may take to finish its animations before they count as unfinished. */
const INTRO_WAIT_MS = 20_000;
/** How long after navigation start a page may take to report its first contentful paint. */
const PAINT_WAIT_MS = 5_000;
/** How long a scroll stop may take to come to rest. */
const REST_WAIT_MS = 15_000;
const MAX_STOPS = 200;
/** Animation frames kept per load: more than a minute at 120 a second. */
const MAX_FRAMES = 8000;
/** Elements listed per failed check at a scroll stop before the rest are only counted. */
const LIST_LIMIT = 8;

// Runs in the page before any of its own code. `document.getAnimations()` forgets an animation
// once it has finished without a fill, or was cancelled, so every one is noted when first seen.
function recordMotion(maxFrames) {
  const log = { fcp: null, animations: [], frames: [] };
  const seen = new Map();
  try {
    new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries()) if (entry.name === 'first-contentful-paint') log.fcp = entry.startTime;
    }).observe({ type: 'paint', buffered: true });
  } catch {
    // an engine without paint timing: first contentful paint stays unknown
  }
  // A scroll-driven animation reports its times as percentages of its range, not as numbers.
  const plain = (value) => (typeof value === 'number' || value === null || value === undefined ? (value ?? null) : String(value));
  const describe = (el) => {
    const id = el.id ? `#${el.id}` : '';
    const classes = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
    return `${el.tagName.toLowerCase()}${id}${classes}`;
  };
  function look() {
    for (const animation of document.getAnimations()) {
      const target = animation.effect?.target;
      if (!target) continue;
      let record = seen.get(animation);
      if (!record) {
        record = {
          target: `${describe(target)}${animation.effect.pseudoElement ?? ''}`,
          name: animation.animationName ?? animation.transitionProperty ?? animation.id ?? '',
          timeline: animation.timeline instanceof DocumentTimeline ? 'document' : (animation.timeline?.constructor.name ?? 'none'),
          characters: [...(target.textContent ?? '')].length,
        };
        seen.set(animation, record);
        log.animations.push(record);
        animation.finished.then(
          () => (record.playState = 'finished'),
          () => (record.cancelledAt = performance.now()),
        );
      }
      const timing = animation.effect.getComputedTiming();
      record.playState = animation.playState;
      record.startTime = plain(animation.startTime);
      record.delay = timing.delay;
      record.duration = plain(timing.duration);
      record.iterations = timing.iterations;
      record.endTime = plain(timing.endTime);
    }
  }
  const everyFrame = (now) => {
    // The frame's own time, on the clock of the marks.
    if (log.frames.length < maxFrames) log.frames.push(now);
    look();
    requestAnimationFrame(everyFrame);
  };
  requestAnimationFrame(everyFrame);
  document.addEventListener('DOMContentLoaded', look);
  window.__motion = { log, look, describe };
}

// Runs in the page: true once the intro is over. On a page with the hero that is not before
// `watchUntilMs`, so a script that starts late is still seen. First contentful paint can come
// after the load event, so it is waited for, for a while.
function introOver({ watchUntilMs, paintWaitMs }) {
  if (performance.now() < watchUntilMs) return false;
  if (window.__motion.log.fcp === null && performance.now() < paintWaitMs) return false;
  const marked = (name) => performance.getEntriesByName(name).length > 0;
  if (marked('hero:live') && !marked('hero:rest')) return false;
  return !document.getAnimations().some((a) => a.timeline instanceof DocumentTimeline && a.playState !== 'finished');
}

// Runs in the page: what the load measured.
function readMotion() {
  const { log, look, describe } = window.__motion;
  look();
  const marks = {};
  for (const mark of performance.getEntriesByType('mark')) {
    if (mark.name.startsWith('hero:') && !(mark.name in marks)) marks[mark.name] = mark.startTime;
  }
  const opacity = (el) => {
    let value = 1;
    for (let node = el; node; node = node.parentElement) value *= parseFloat(getComputedStyle(node).opacity);
    return value;
  };
  return {
    fcp: log.fcp ?? performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
    frames: log.frames,
    marks,
    animations: log.animations,
    unfinished: document
      .getAnimations()
      .filter((a) => a.timeline instanceof DocumentTimeline && a.playState !== 'finished' && a.effect?.target)
      .map((a) => `${describe(a.effect.target)}${a.effect.pseudoElement ?? ''} ${a.animationName ?? 'animation'}`),
    hero: [...document.querySelectorAll('[data-hero]')]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => ({ target: describe(el), opacity: opacity(el), live: el.getAttribute('data-live') })),
  };
}

/** Chromium only: the DevTools protocol has no counterpart in Firefox or WebKit. */
async function throttle(page) {
  const devtools = await page.context().newCDPSession(page);
  await devtools.send('Network.enable');
  await devtools.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: THROTTLE.latencyMs,
    downloadThroughput: (THROTTLE.downloadKbps * 1024) / 8,
    uploadThroughput: (THROTTLE.uploadKbps * 1024) / 8,
  });
  await devtools.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE.cpuSlowdown });
}

/**
 * Keep the page's own scripts from running, while scripting itself stays on, so
 * `@media (scripting: enabled)` still matches: the case of a hero script that never arrives.
 */
async function blockPageScripts(context) {
  await context.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    return route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': "script-src 'none'" } });
  });
}

const untilTimeout = (waiting) =>
  waiting.then(
    () => true,
    (error) => {
      if (error.name === 'TimeoutError') return false;
      throw error;
    },
  );

/** One load of one page, watched until its intro is over. */
async function measureIntro(browser, url, { run, isHome, width, dpr, blockFonts }) {
  const { context, page } = await newPage(browser, { width, height: introHeight(width), dpr, motion: true, blockFonts });
  try {
    await page.addInitScript(recordMotion, MAX_FRAMES);
    if (run === 'throttled') await throttle(page);
    if (run === 'script blocked') await blockPageScripts(context);
    await visit(page, url);
    const over = await untilTimeout(
      page.waitForFunction(introOver, { watchUntilMs: isHome ? WATCH_AT_LEAST_MS : 0, paintWaitMs: PAINT_WAIT_MS }, { timeout: INTRO_WAIT_MS, polling: 100 }),
    );
    const measured = await page.evaluate(readMotion);
    return { ...measured, run, isHome, unfinished: over ? [] : measured.unfinished, waitedMs: INTRO_WAIT_MS };
  } finally {
    await context.close();
  }
}

/** Frames of one load at fixed times. Returns when each was really taken, in ms. */
async function filmstrip(browser, url, fileFor, { width, dpr, blockFonts }) {
  const { context, page } = await newPage(browser, { width, height: introHeight(width), dpr, motion: true, blockFonts });
  try {
    await visit(page, url, 'commit');
    const taken = [];
    for (const at of FILM_FRAMES_MS) {
      const now = await page.evaluate(() => performance.now());
      if (now < at) await sleep(at - now);
      taken.push(Math.round(await page.evaluate(() => performance.now())));
      await page.screenshot({ path: fileFor(at) });
    }
    return taken;
  } finally {
    await context.close();
  }
}

/**
 * DL-15 for one page at one viewport size. `fileFor` is null when no captures are wanted.
 * Each of `problems` is one failed check at one scroll stop, with the elements it is about.
 */
async function checkAtRest(browser, url, fileFor, { width, height, dpr, blockFonts }) {
  const { context, page } = await newPage(browser, { width, height, dpr, motion: true, blockFonts });
  const result = { stops: 0, checked: 0, entering: 0, captures: 0, problems: [] };
  const problem = (scrollY, what, lines) => {
    if (lines.length > 0) result.problems.push({ scrollY, what, lines });
  };
  try {
    await visit(page, url);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(installGridTools);
    await page.evaluate(() => window.__grid.showGrid());
    let top = 0;
    let before = -1;
    while (result.stops < MAX_STOPS) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
      const still = await page.evaluate((wait) => window.__grid.comeToRest(wait), REST_WAIT_MS);
      const rest = await page.evaluate((options) => window.__grid.atRest(options), { fallback: blockFonts });
      if (rest.scrollY <= before) break; // the page would not scroll further
      before = rest.scrollY;
      if (fileFor) {
        await page.screenshot({ path: fileFor(rest.scrollY) });
        result.captures++;
      }
      result.stops++;
      if (!still) {
        // A page that never comes to rest cannot be judged at rest, here or further down.
        const what = rest.running.length > 0 ? rest.running : ['the hero has not marked hero:rest'];
        problem(rest.scrollY, `not at rest after ${REST_WAIT_MS} ms`, what);
        break;
      }
      result.checked += rest.checked;
      result.entering += rest.entering;
      problem(rest.scrollY, 'off the grid at rest', rest.offGrid);
      problem(rest.scrollY, 'below full opacity at rest', rest.belowFullOpacity);
      if (rest.scrollY >= rest.maxScrollY) break;
      top = Math.min(rest.scrollY + height, rest.maxScrollY);
    }
    return result;
  } finally {
    await context.close();
  }
}

const shown = (value) => (value === undefined || value === null ? 'none' : `${Math.round(value * 10) / 10} ms`);

/** One load as lines. A load that is not judged prints `over` where a judged one prints `FAIL`. */
function printIntro(heading, measured, verdict, judged = true) {
  console.log(heading);
  const marks = measured.isHome && measured.run !== 'script blocked'
    ? `; hero:live ${shown(measured.marks['hero:live'])}, hero:rest ${shown(measured.marks['hero:rest'])}`
    : '';
  console.log(`  first contentful paint ${measured.fcp === null ? 'not reported' : shown(measured.fcp)}${marks}  (after navigation start)`);
  if (measured.isHome && measured.run !== 'script blocked') console.log(`  hero intro: ${verdict.intro}`);
  for (const animation of measured.animations) console.log(`  animation  ${animationLine(animation, measured.fcp)}`);
  if (measured.animations.length === 0) console.log('  animation  none');
  for (const note of verdict.notes) console.log(`  note  ${note}`);
  for (const line of verdict.passed) console.log(`  ok    ${line}`);
  for (const line of verdict.failed) console.log(`  ${judged ? 'FAIL' : 'over'}  ${line}`);
}

/**
 * @param {{
 *   browser: import('playwright').Browser,
 *   origin: string,
 *   routes: string[],          with the base, as from `listRoutes()`
 *   widths: number[],          for the at-rest check
 *   introWidths: number[],     for the intro budget and the filmstrip
 *   dpr: number,
 *   blockFonts: boolean,
 *   outDir: string | null,     where the filmstrip and the captures go; null for none
 *   suffix: string,            the run's variant, for file names
 * }} options
 * @returns {Promise<{ failures: string[], summary: string[] }>}
 */
export async function runMotion({ browser, origin, routes, widths, introWidths, dpr, blockFonts, outDir, suffix }) {
  const failures = [];
  const engine = browser.browserType().name();
  const canThrottle = engine === 'chromium';
  const shared = { dpr, blockFonts };
  const label = (route) => route.slice(BASE.length);
  if (outDir) mkdirSync(outDir, { recursive: true });

  console.log(`intro budget, ${BUDGET_STATUS}:`);
  for (const line of budgetLines()) console.log(`  ${line}`);
  console.log(
    canThrottle
      ? `throttled load: ${THROTTLE.latencyMs} ms latency, ${THROTTLE.downloadKbps} kbit/s down, CPU ${THROTTLE.cpuSlowdown}x slower\n`
      : `${engine} cannot throttle (the script throttles through Chromium's DevTools protocol): unthrottled loads only\n`,
  );

  // The browser's first page, at the first width that will be judged.
  const first = routes[0];
  const warmUp = await measureIntro(browser, origin + first, { run: 'unthrottled', isHome: first === `${BASE}/`, width: introWidths[0], ...shared });
  printIntro(`warm-up, measured and not judged: the browser's first page, ${label(first)} at ${introWidths[0]} x ${introHeight(introWidths[0])} px`, warmUp, judgeIntro(warmUp), false);

  let loads = 0;
  for (const route of routes) {
    const isHome = route === `${BASE}/`;
    const runs = isHome ? ['unthrottled', ...(canThrottle ? ['throttled'] : []), 'script blocked'] : ['unthrottled'];
    for (const width of introWidths) {
      for (const run of runs) {
        const measured = await measureIntro(browser, origin + route, { run, isHome, width, ...shared });
        const verdict = judgeIntro(measured);
        const heading = `${label(route)} at ${width} x ${introHeight(width)} px, ${run}`;
        printIntro(`intro: ${heading}`, measured, verdict);
        for (const line of verdict.failed) failures.push(`intro, ${heading}: ${line}`);
        loads++;
      }
      if (isHome && outDir) {
        const fileFor = (at) => join(outDir, `${routeName(route)}.${width}.film-${String(at).padStart(4, '0')}ms${suffix}.png`);
        const taken = await filmstrip(browser, origin + route, fileFor, { width, ...shared });
        console.log(`filmstrip: ${label(route)} at ${width} px, frames taken at ${list(taken)} ms (evidence only)`);
      } else if (isHome) {
        console.log(`filmstrip: ${label(route)} at ${width} px, not taken (--no-screenshots)`);
      }
    }
  }

  console.log('');
  let stops = 0;
  let checked = 0;
  let entering = 0;
  let captures = 0;
  for (const route of routes) {
    for (const width of widths) {
      for (const height of REST_HEIGHTS) {
        const name = `${routeName(route)}.${width}x${height}`;
        const fileFor = outDir ? (y) => join(outDir, `${name}.y${String(y).padStart(5, '0')}.rest${suffix}.png`) : null;
        const rest = await checkAtRest(browser, origin + route, fileFor, { width, height, ...shared });
        const failed = rest.problems.reduce((count, each) => count + each.lines.length, 0);
        console.log(
          `at rest: ${name}: ${rest.stops} scroll stop${rest.stops === 1 ? '' : 's'}, ${rest.checked} elements in view, ` +
            `${rest.entering} left out as still entering, ${failed} failed`,
        );
        for (const { scrollY, what, lines } of rest.problems) {
          for (const line of lines.slice(0, LIST_LIMIT)) console.log(`  FAIL  scroll ${scrollY}: ${what}: ${line}`);
          if (lines.length > LIST_LIMIT) console.log(`        ... and ${lines.length - LIST_LIMIT} more at scroll ${scrollY}`);
          const more = lines.length > 1 ? ` (and ${lines.length - 1} more)` : '';
          failures.push(`at rest, ${label(route)} at ${width} x ${height} px, scroll ${scrollY}: ${what}: ${lines[0]}${more}`);
        }
        stops += rest.stops;
        checked += rest.checked;
        entering += rest.entering;
        captures += rest.captures;
      }
    }
  }

  return {
    failures,
    summary: [
      `intro: ${loads} page loads at ${list(introWidths)} px (${canThrottle ? 'unthrottled, throttled and script-blocked' : 'unthrottled and script-blocked; no throttled load in ' + engine}), after one warm-up load`,
      `at rest: ${stops} scroll stops at ${list(widths)} px wide and ${list(REST_HEIGHTS)} px tall, ${checked} elements checked, ${entering} left out as still entering, ${captures} captures`,
    ],
  };
}

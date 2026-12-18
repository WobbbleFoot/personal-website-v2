// Behaviour only a running browser can show (DL-24, DL-25), in Chromium.
//
//   npm run build && npm run check:browser [-- --dist <dir>] [--cpu <n>]
//
// `--cpu <n>` slows the CPU of the hero checks' pages n times (Chromium's DevTools protocol).
// The checks wait for what must happen and do not count on the clock, so they hold on a
// busy machine; `--cpu 6` shows that they do.
//
// Page transitions (spec 5.1):
//   - on every route, at each of the nav bar's three forms, exactly one rendered element
//     carries `view-transition-name: site-nav`. Two would make the browser skip the transition;
//   - going from one page to another runs a view transition that finishes;
//   - with reduced motion on, the same navigation runs none (T4).
// Without JavaScript (done-when: "reads completely with JavaScript off and with reduced motion
// on"): with reduced motion on, every route looks the same with JavaScript off as with it on,
// pixel for pixel, at 360 and 1440 px. The page with JavaScript on is the one the grid audit
// measures, so a page equal to it is complete.
//
// Table arrow (spec 4.7): a table wider than its region shows the arrow until it is scrolled to
// its end, and a table that fits never shows it. This is a check on the build as much as on
// the CSS: a minifier that folds `animation-timeline` into the `animation` shorthand makes a
// rule browsers drop, and the arrow is then gone without any error.
//
// Hero (spec 6.3 to 6.7, DL-24), from the texts written to the wordmark's `textContent`:
//   - the intro plays once, ends at the resting text, and then nothing is written;
//   - under the pointer there is at most one write a frame, and the loop stops by itself;
//   - every frame written under the pointer takes quarters of a cell away and adds none, and
//     holds no shade character (spec 6.5, DL-31); a still pointer changes the cell under it
//     and none further away than the form's reach (DL-35), at both cells;
//   - off screen and with the tab hidden the resting text is back and input writes nothing;
//   - a second visit in the tab and reduced motion start at rest;
//   - the assemble ends on the clock: with the screen at half and at a quarter of its frame
//     rate the wordmark rests on the first frame it is given after its 700 ms (spec 6.4, DL-30);
//   - a tap's ring starts on the tapped cell, takes one quarter from the cells it passes and
//     none beyond its reach (spec 6.6, DL-35), at both cells;
//   - exactly three idle hops are drawn in a page view and the idle timer is set three times
//     and not again (the 6 s wait is shortened for the check); only the b's columns change;
//   - another form of the wordmark takes over at rest;
//   - with JavaScript off the wordmark is simply there.
import { EXIT_FAIL, EXIT_UNMEASURED, intFlag, readFlags } from './lib/args.mjs';
import { engineName, launch, newPage, Unmeasured, visit } from './lib/browser.mjs';
import { BASE, listRoutes, requireBuild, serveDist, setDist } from './lib/site.mjs';

const USAGE = 'usage: npm run check:browser [-- --dist <dir>] [--cpu <n>]';
const { values } = readFlags({ dist: { type: 'string' }, cpu: { type: 'string' } }, { usage: USAGE });
setDist(values.dist);
requireBuild();
/** `--cpu 6`: the CPU of every page of the hero checks is slowed six times. 1 is as it is. */
const cpuRate = intFlag(values.cpu, 'cpu', { fallback: 1, min: 1, usage: USAGE });

/** One viewport width inside each form of the nav bar (spec 4.3): 7, 5 and 3 rows. */
const NAV_FORMS = [
  { width: 320, rows: 7 },
  { width: 400, rows: 5 },
  { width: 1440, rows: 3 },
];
const ROW_PX = 22;
/** Old page 120 ms, new page 240 ms after 60 ms (spec 5.1). The limit is for a transition that never ends, not for a slow one. */
const TRANSITION_LIMIT_MS = 10_000;

const failures = [];
const fail = (line) => {
  failures.push(line);
  console.log(`  FAIL ${line}`);
};

/** Runs in the page before its own scripts: records what the page reveal carried. */
function recordPageReveal() {
  window.__reveal = { state: 'no pagereveal event' };
  addEventListener('pagereveal', (event) => {
    if (!event.viewTransition) {
      window.__reveal = { state: 'none' };
      return;
    }
    const started = performance.now();
    window.__reveal = { state: 'running' };
    event.viewTransition.finished.then(
      () => (window.__reveal = { state: 'finished', ms: Math.round(performance.now() - started) }),
      (error) => (window.__reveal = { state: 'failed', error: String(error) }),
    );
  });
}

/** Rendered elements whose computed `view-transition-name` is `site-nav`. */
function namedSiteNav() {
  return [...document.querySelectorAll('*')]
    .filter((el) => getComputedStyle(el).viewTransitionName === 'site-nav' && el.getClientRects().length > 0)
    .map((el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : ''));
}

async function checkNames(browser, origin, routes) {
  for (const { width, rows } of NAV_FORMS) {
    const { context, page } = await newPage(browser, { width });
    for (const route of routes) {
      await visit(page, origin + route);
      const named = await page.evaluate(namedSiteNav);
      if (named.length !== 1) {
        fail(`${route} at ${width} px: ${named.length} rendered elements carry view-transition-name: site-nav (${named.join(', ') || 'none'}), expected 1`);
      }
      const navRows = await page.evaluate(() => document.querySelector('.nav')?.getBoundingClientRect().height ?? 0);
      if (navRows !== rows * ROW_PX) {
        fail(`${route} at ${width} px: the nav bar is ${navRows / ROW_PX} rows, expected the ${rows}-row form`);
      }
    }
    await context.close();
    console.log(`  ${width} px (${rows}-row nav): one site-nav on each of ${routes.length} routes checked`);
  }
}

async function navigate(browser, origin, { width, motion, from, to }) {
  const { context, page } = await newPage(browser, { width, motion });
  await context.addInitScript(recordPageReveal);
  await visit(page, origin + from);
  await page.click(`.nav a[href="${to}"]`);
  await page.waitForURL(`**${to}`);
  // The reveal event comes with the new page's first frame, after `load`, and the transition
  // is over when its promise settles. Wait for both, not for a fixed time.
  await page
    .waitForFunction(() => ['none', 'finished', 'failed'].includes(window.__reveal?.state), null, { timeout: TRANSITION_LIMIT_MS })
    .catch(() => {});
  const reveal = await page.evaluate(() => window.__reveal);
  await context.close();
  return reveal;
}

async function checkTransitions(browser, origin) {
  const home = `${BASE}/`;
  const about = `${BASE}/about/`;
  for (const { width } of NAV_FORMS) {
    for (const [from, to] of [[home, about], [about, home]]) {
      const reveal = await navigate(browser, origin, { width, motion: true, from, to });
      if (reveal.state === 'finished') console.log(`  ${width} px ${from} -> ${to}: transition finished in ${reveal.ms} ms`);
      else fail(`${width} px ${from} -> ${to}: expected a view transition that finishes, got "${reveal.state}"${reveal.error ? ` (${reveal.error})` : ''}`);
    }
  }
  const still = await navigate(browser, origin, { width: 1440, motion: false, from: home, to: about });
  if (still.state === 'none') console.log('  reduced motion: the same navigation runs no transition');
  else fail(`reduced motion: expected no view transition, got "${still.state}"`);
}

// ---------- without JavaScript ----------

async function checkWithoutScript(browser, origin, routes) {
  let same = 0;
  for (const width of [360, 1440]) {
    const shots = [];
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce', javaScriptEnabled });
      const page = await context.newPage();
      const taken = [];
      for (const route of routes) {
        await visit(page, origin + route);
        await page.waitForLoadState('networkidle');
        taken.push(await page.screenshot({ fullPage: true }));
      }
      shots.push(taken);
      await context.close();
    }
    routes.forEach((route, i) => {
      if (shots[0][i].equals(shots[1][i])) same++;
      else fail(`${route} at ${width} px, reduced motion: the page with JavaScript off is not the page with it on (the screenshots differ)`);
    });
  }
  console.log(`  ${same} of ${routes.length * 2} pages (${routes.length} routes at 360 and 1440 px) are pixel for pixel the same with JavaScript off, with reduced motion on`);
}

// ---------- table arrow ----------

async function checkTableArrow(browser, origin) {
  const { context, page } = await newPage(browser, { width: 360 });
  await visit(page, `${origin}${BASE}/styleguide/`);
  const read = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.scroll-x')].map((el) => ({
        label: el.getAttribute('aria-label'),
        overflows: el.scrollWidth > el.clientWidth,
        opacity: getComputedStyle(el, '::after').opacity,
      })),
    );
  const atStart = await read();
  await page.evaluate(() => document.querySelectorAll('.scroll-x').forEach((el) => (el.scrollLeft = el.scrollWidth)));
  await page.waitForTimeout(150);
  const atEnd = await read();
  await context.close();
  if (!atStart.some((table) => table.overflows) || !atStart.some((table) => !table.overflows)) {
    fail('table arrow: the styleguide at 360 px needs one table that overflows and one that fits, to show both states');
  }
  atStart.forEach((table, i) => {
    const expected = table.overflows ? ['1', '0'] : ['0', '0'];
    const actual = [table.opacity, atEnd[i].opacity];
    if (actual.join() !== expected.join()) {
      fail(`table arrow, "${table.label}" (${table.overflows ? 'wider than its region' : 'fits'}): opacity ${actual[0]} at the start and ${actual[1]} at the end, expected ${expected[0]} and ${expected[1]}`);
    }
  });
  console.log(`  ${atStart.filter((t) => t.overflows).length} tables that scroll show the arrow until their end; ${atStart.filter((t) => !t.overflows).length} that fit never show it`);
}

// ---------- hero ----------
//
// Every wait below is for something to have happened, with a long limit, and never for a
// fixed time in which it should have (DL-37): on a busy machine a frame can be a third of a
// second late, and a check that counts on the clock then fails for no fault of the site.
// `--cpu <n>` slows the pages' CPU n times, to see that this holds.

/**
 * The idle wait of spec 6.7; what the check shortens it to where it looks at the hops; and
 * what it stretches it to everywhere else, so that no hop starts in the middle of another
 * check when the machine is slow enough for one to take six seconds.
 */
const HOP_INTERVAL_MS = 6000;
const HOP_INTERVAL_IN_CHECK_MS = 150;
const NO_HOPS_MS = 600_000;
const HOP_MS = 360;
const HOP_CAP = 3;
const FRAME_MS = 33;
/** Spec 6.4. */
const ASSEMBLE_MS = 700;
/** How long the check waits for something that must happen, before it says it did not. */
const LIMIT_MS = 30_000;
/** Spec 6.5: a block's place in this string is its quarters as bits. */
const QUARTERS = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█';
/** The first edition's pointer effect, which the seam guard drew as solid blocks. */
const SHADES = '░▒▓';
/**
 * The three forms of the wordmark in the order of the markup (spec 6.1), with what the check
 * needs of each: the viewport from which it shows, the multiplier of its distances (spec 6.3)
 * and the columns of its three b's (spec 6.7). Its columns and rows are read from the art.
 */
const FORMS = [
  { name: 'double-size', from: 1500, scale: 2, hop: [32, 71] },
  { name: 'wide', from: 750, scale: 1, hop: [16, 35] },
  { name: 'narrow', from: 0, scale: 1, hop: [11, 24] },
];
const formIndex = (width) => FORMS.findIndex((form) => width >= form.from);
/** Spec 6.5 and 6.6, in columns of the form: the pointer's radius, and the tap ring's reach and width. */
const POINTER_RADIUS_COLS = 4;
const RIPPLE_COLS = 8;
const RIPPLE_WIDTH_COLS = 2;
/** A quarter is taken from an energy of 0.25 (spec 6.5); the ring's centre line has 0.5 (spec 6.6). */
const FIRST_LEVEL = 0.25;
const RIPPLE_ENERGY = 0.5;

/**
 * Runs in the page before its own scripts. Keeps every text written to the wordmark and when,
 * counts how often the idle timer is set, tells when the hero is on screen, lets the check
 * hide the tab, sets the idle wait (short, so three hops do not take 18 seconds, or long, so
 * none starts), and can make the screen slower.
 */
function instrumentHero({ interval, idleWait, frameEvery = 1 }) {
  // Each write with the time it was made, its text, and the time of the animation frame it
  // was made in (null outside one). A frame's own time is what the script's 33 ms rule is
  // about; when its callback ran says how busy the machine was.
  window.__writes = [];
  window.__texts = [];
  window.__writeFrames = [];
  let frameNow = null;
  const text = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', {
    configurable: true,
    get: text.get,
    set(value) {
      if (this instanceof HTMLElement && this.matches('pre[data-hero]')) {
        window.__writes.push(performance.now());
        window.__texts.push(value);
        window.__writeFrames.push(frameNow);
      }
      text.set.call(this, value);
    },
  });
  // Every animation frame callback of the page runs through here. With `frameEvery` above 1
  // the screen is slower: a callback runs on every `frameEvery`-th frame only, and each one
  // is noted with its own time and whether the wordmark was at rest when it returned.
  window.__slowFrames = [];
  const request = window.requestAnimationFrame.bind(window);
  const cancel = window.cancelAnimationFrame.bind(window);
  const waiting = new Map(); // the id the page holds -> the real request behind it now
  let ids = 0;
  window.requestAnimationFrame = (callback) => {
    const id = ++ids;
    let left = frameEvery;
    const tick = (now) => {
      if (--left > 0) return waiting.set(id, request(tick));
      waiting.delete(id);
      frameNow = now;
      try {
        callback(now);
      } finally {
        frameNow = null;
      }
      if (frameEvery > 1) window.__slowFrames.push({ now, rested: performance.getEntriesByName('hero:rest').length > 0 });
    };
    waiting.set(id, request(tick));
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    cancel(waiting.get(id));
    waiting.delete(id);
  };
  let hidden = false;
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
  window.__setHidden = (value) => {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
  };
  // The only thing that starts a hop is the idle timer, so its count is the script's own
  // count of the hops it meant to start.
  window.__idleTimers = 0;
  const realSetTimeout = window.setTimeout;
  window.setTimeout = (handler, delay, ...rest) => {
    if (delay === interval) window.__idleTimers++;
    return realSetTimeout(handler, delay === interval ? idleWait : delay, ...rest);
  };
  // Observers are told in one task, in the order they were made. This one is made first, so
  // when it has said that the hero left the screen, the page's own has been told too.
  window.__heroSeen = null;
  const watcher = new IntersectionObserver((entries) => (window.__heroSeen = entries.at(-1).isIntersecting));
  document.addEventListener('DOMContentLoaded', () => {
    const hero = document.querySelector('#hero');
    if (hero) watcher.observe(hero);
  });
}

const heroState = () => {
  const pres = [...document.querySelectorAll('pre[data-hero]')];
  const visible = pres.find((pre) => getComputedStyle(pre).display !== 'none');
  return {
    live: pres.map((pre) => pre.getAttribute('data-live')),
    text: visible?.textContent ?? null,
    opacity: visible ? getComputedStyle(visible).opacity : null,
    writes: window.__writes?.length ?? 0,
    rest: performance.getEntriesByName('hero:rest').length,
    noIntro: document.documentElement.classList.contains('no-intro'),
  };
};

/**
 * Wait until `test` is true in the page, looking every 50 ms on a timer. (Playwright's own
 * default looks on animation frames, which would put its callbacks among the page's.)
 * @returns {Promise<boolean>} false when LIMIT_MS ran out first
 */
function until(page, test, arg) {
  return page.waitForFunction(test, arg, { polling: 50, timeout: LIMIT_MS }).then(
    () => true,
    () => false,
  );
}

/** Wait until the wordmark shows `rest` and nothing has been written to it for `quiet` ms. */
async function untilAtRest(page, rest, quiet = 300) {
  const reached = await until(
    page,
    ({ rest, quiet }) => {
      const visible = [...document.querySelectorAll('pre[data-hero]')].find((pre) => getComputedStyle(pre).display !== 'none');
      return visible?.textContent === rest && performance.now() - (window.__writes.at(-1) ?? 0) > quiet;
    },
    { rest, quiet },
  );
  return { reached, ...(await page.evaluate(heroState)) };
}

/** Wait until more has been written to the wordmark than `count` texts. */
const untilWritten = (page, count) => until(page, (n) => window.__writes.length > n, count);

/**
 * Where the visible wordmark's text is and how large its cell is, measured as the hero script
 * measures it: the element gives the corner and the height, the text gives the width, since
 * the element is as wide as its column and the art may be narrower. With it, the centre of
 * the full block nearest the middle of the art, in px of the viewport: a point that has ink
 * under it in every form.
 */
async function artGeometry(page, width, rest) {
  const rows = rest.split('\n');
  const cols = rows[0].length;
  const text = await page
    .locator('pre[data-hero]')
    .nth(formIndex(width))
    .evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = el.getBoundingClientRect();
      return { x: box.left, y: box.top, width: range.getBoundingClientRect().width, height: box.height };
    });
  const cell = { width: text.width / cols, height: text.height / rows.length };
  const centreOf = (column, row) => ({ x: text.x + (column + 0.5) * cell.width, y: text.y + (row + 0.5) * cell.height });
  let onInk = null;
  rows.forEach((line, row) => {
    [...line].forEach((char, column) => {
      if (char !== '█') return;
      const away = Math.hypot(column - cols / 2, (row - rows.length / 2) * 2.2);
      if (onInk === null || away < onInk.away) onInk = { ...centreOf(column, row), column, row, away };
    });
  });
  /** Every cell of `frame` that differs from the resting text, with its distance from a point in px. */
  const changedFrom = (frame, point) =>
    [...frame].flatMap((char, i) => {
      if (char === rest[i] || char === '\n') return [];
      const at = centreOf(i % (cols + 1), Math.floor(i / (cols + 1)));
      return [{ char, was: rest[i], column: i % (cols + 1), away: Math.hypot(at.x - point.x, at.y - point.y) }];
    });
  const viewport = page.viewportSize();
  if (onInk === null || text.y < 0 || text.y + text.height > viewport.height) {
    throw new Unmeasured(`the wordmark at ${width} px`, new Error(`the art reaches from ${text.y} to ${text.y + text.height} px in a viewport ${viewport.height} px tall, so the check cannot put a pointer on all of it`));
  }
  return { cols, cell, onInk, changedFrom };
}

/**
 * A viewport tall enough to show the whole wordmark, so a pointer can be put on any cell of
 * it, and short enough that scrolling to the end of the home page takes the whole hero off
 * screen. On the sheet the page is 39 rows, the wordmark ends in row 16 and the hero in row
 * 18; a row is 22 px there, and 33 px from 2240 px.
 */
const heroViewportHeight = (width) => (width >= 2240 ? 600 : width >= 1500 ? 400 : 500);

/** With `--cpu`, slow the page's CPU through Chromium's DevTools protocol. */
async function slowCpu(context, page) {
  if (cpuRate === 1) return;
  const devtools = await context.newCDPSession(page);
  await devtools.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
}

async function heroPage(browser, origin, { width = 1440, height = heroViewportHeight(width), motion = true, shortHops = false, frameEvery = 1, touch = false } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: 'dark',
    reducedMotion: motion ? 'no-preference' : 'reduce',
    hasTouch: touch,
  });
  await context.addInitScript(instrumentHero, { interval: HOP_INTERVAL_MS, idleWait: shortHops ? HOP_INTERVAL_IN_CHECK_MS : NO_HOPS_MS, frameEvery });
  const page = await context.newPage();
  await slowCpu(context, page);
  await visit(page, `${origin}${BASE}/`);
  return { context, page };
}

/** The wordmark as the server wrote it, read with JavaScript off. */
async function restingText(browser, origin, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, javaScriptEnabled: false, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await visit(page, `${origin}${BASE}/`);
  // Nothing can be evaluated in a page without JavaScript; read the DOM through locators.
  const pre = page.locator('pre[data-hero]').nth(formIndex(width));
  const text = await pre.textContent();
  const visible = await pre.isVisible();
  await context.close();
  return { text, visible };
}

/** Put the pointer on a point of the page. Two moves, so the second is a move on the hero. */
async function pointAt(page, point) {
  await page.mouse.move(point.x - 1, point.y);
  await page.mouse.move(point.x, point.y);
}

async function checkHero(browser, origin) {
  if (cpuRate !== 1) console.log(`  (the CPU of every page below is slowed ${cpuRate} times)`);
  for (const width of [2560, 1920, 1440, 360]) {
    const at = `${width} px`;
    const form = FORMS[formIndex(width)];
    const noScript = await restingText(browser, origin, width);
    if (noScript.visible && noScript.text && noScript.text.trim() !== '') console.log(`  ${at}, JavaScript off: the wordmark is there (${noScript.text.split('\n').length} rows)`);
    else fail(`${at}, JavaScript off: the wordmark is not visible`);
    const rest = noScript.text;

    // First visit: the intro, then rest and silence.
    let { context, page } = await heroPage(browser, origin, { width });
    const rested = await until(page, () => performance.getEntriesByName('hero:rest').length > 0);
    let state = await untilAtRest(page, rest);
    if (!rested) fail(`${at} first visit: no hero:rest mark in ${LIMIT_MS / 1000} s`);
    if (state.live.join() !== 'intro,intro,intro') fail(`${at} first visit: data-live is "${state.live}", expected "intro" on all three pre`);
    if (state.text !== rest) fail(`${at} first visit: after the intro the wordmark is not the resting text`);
    if (state.rest !== 1) fail(`${at} first visit: ${state.rest} hero:rest marks, expected 1`);
    // Frame 0 and the resting text at the least; some thirty frames on an idle machine.
    if (state.writes < 2) fail(`${at} first visit: ${state.writes} writes during the intro, expected an assemble`);
    console.log(`  ${at} first visit: path intro, ${state.writes} writes, then the resting text and no more writes`);

    // Under the pointer: at most one write a frame, and the loop stops by itself.
    const { cell, onInk, changedFrom } = await artGeometry(page, width, rest);
    const box = await page.locator('pre[data-hero]').nth(formIndex(width)).boundingBox();
    const before = state.writes;
    for (let i = 0; i <= 12; i++) {
      await page.mouse.move(box.x + (box.width * i) / 12, box.y + box.height / 2);
      await page.waitForTimeout(25);
    }
    const wrote = await untilWritten(page, before);
    state = await untilAtRest(page, rest);
    // Spec 6.3: at most one write a frame, and a frame is 33 ms. Judged by the frames' own
    // times, as the script judges it; when a callback ran depends on how busy the machine is.
    const frameTimes = (await page.evaluate((from) => window.__writeFrames.slice(from), before)).filter((time) => time !== null);
    const gaps = frameTimes.slice(1).map((time, i) => time - frameTimes[i]);
    const tooSoon = gaps.filter((gap) => gap <= FRAME_MS - 2).length;
    if (!wrote) fail(`${at} pointer: moving over the wordmark wrote nothing`);
    if (tooSoon > 0) fail(`${at} pointer: ${tooSoon} of ${gaps.length + 1} writes were in a frame ${FRAME_MS - 2} ms or less after the frame of the write before (spec 6.3: a frame is 33 ms)`);
    if (!state.reached) fail(`${at} pointer: the trail did not heal back to the resting text`);
    else if (wrote) console.log(`  ${at} pointer: ${frameTimes.length} writes, the closest two ${gaps.length ? Math.round(Math.min(...gaps) * 10) / 10 : 'n/a'} ms apart by their frames, then rest and no more writes`);

    // What those frames held (spec 6.5): quarters taken away from the resting art, none added.
    const drawn = await page.evaluate((from) => window.__texts.slice(from), before);
    const thinned = new Set();
    let wrong = null;
    for (const frame of drawn) {
      if (frame.length !== rest.length) wrong ??= `a frame of ${frame.length} characters, the resting text has ${rest.length}`;
      [...frame].forEach((char, i) => {
        if (char === rest[i] || wrong) return;
        const had = QUARTERS.indexOf(rest[i]);
        const has = QUARTERS.indexOf(char);
        if (SHADES.includes(char)) wrong = `the shade "${char}", which the seam guard draws as a solid block`;
        else if (has < 0 || had < 0) wrong = `"${rest[i]}" drawn as "${char}", which is not a block of quarters`;
        else if ((has & ~had) !== 0) wrong = `"${rest[i]}" drawn as "${char}", which adds a quarter`;
        else thinned.add(`${rest[i]} to ${char === ' ' ? 'a space' : char}`);
      });
    }
    if (wrong) fail(`${at} pointer: a frame under the pointer held ${wrong} (spec 6.5: energy takes quarters away and never adds one)`);
    else if (thinned.size === 0) fail(`${at} pointer: no cell changed under the pointer in ${drawn.length} frames`);
    else console.log(`  ${at} pointer: every changed cell lost quarters and none gained one: ${[...thinned].sort().join(', ')}`);

    // The pointer's reach (spec 6.5): 4 columns of the form, doubled in the double-size form,
    // in px of the cell as it is at this width. A quarter goes from an energy of 0.25. The
    // pointer rests on the centre of an inked cell, so that cell must be among the changed:
    // the frame after a move takes the pointer where it is, however late that frame comes.
    const writesAtRest = state.writes;
    await pointAt(page, onInk);
    await untilWritten(page, writesAtRest);
    const reached = changedFrom((await page.evaluate((from) => window.__texts.slice(from), writesAtRest)).at(0) ?? rest, onInk);
    const reach = POINTER_RADIUS_COLS * form.scale * cell.width * (1 - FIRST_LEVEL);
    const furthest = Math.max(0, ...reached.map((each) => each.away));
    const nearest = Math.min(Infinity, ...reached.map((each) => each.away));
    const size = `a cell of ${cell.width} x ${cell.height} px`;
    if (reached.length === 0) fail(`${at} reach: a pointer on the inked cell in column ${onInk.column}, row ${onInk.row} changed no cell`);
    else if (nearest > 1.5) fail(`${at} reach: the cell under the pointer did not change; the nearest that did is ${nearest.toFixed(1)} px away (the effect is not where the pointer is)`);
    else if (furthest > reach + 1.5) fail(`${at} reach: a cell ${furthest.toFixed(1)} px from the pointer changed; the ${form.name} form reaches ${reach} px at ${size} (spec 6.5)`);
    else console.log(`  ${at} reach: ${reached.length} cells changed, the cell under the pointer among them, the furthest ${furthest.toFixed(1)} px away; the ${form.name} form reaches ${reach} px at ${size}`);
    state = await untilAtRest(page, rest);

    // Off screen: the resting text is back, and input does nothing.
    await pointAt(page, onInk);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const gone = await until(page, () => window.__heroSeen === false);
    const stillOnScreen = await page.evaluate(() => document.querySelector('#hero').getBoundingClientRect().bottom > 0);
    if (stillOnScreen || !gone) {
      fail(`${at} off screen: the check could not scroll the hero out of a ${heroViewportHeight(width)} px viewport, so it proved nothing`);
    } else {
      const offScreen = await page.evaluate(heroState);
      // A pointer cannot be put on what is not on screen, so the move is made up.
      await page.evaluate(({ x, y }) => {
        const init = { bubbles: true, pointerType: 'mouse', clientX: x, clientY: y - window.scrollY };
        document.querySelector('#hero').dispatchEvent(new PointerEvent('pointermove', init));
      }, onInk);
      await page.waitForTimeout(300);
      state = await page.evaluate(heroState);
      if (offScreen.text !== rest) fail(`${at} off screen: the wordmark is not the resting text`);
      else if (state.writes !== offScreen.writes) fail(`${at} off screen: ${state.writes - offScreen.writes} writes after a pointer move while the hero was off screen`);
      else console.log(`  ${at} off screen: the resting text is back, and a pointer move writes nothing`);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await until(page, () => window.__heroSeen === true);

    // Tab hidden: the same. The check hides the tab itself, so the script hears of it at once.
    await page.mouse.move(box.x + box.width / 4, box.y + box.height / 3);
    await pointAt(page, onInk);
    await page.evaluate(() => window.__setHidden(true));
    const hiddenAt = await page.evaluate(heroState);
    await page.mouse.move(box.x + box.width / 4, box.y + box.height / 3);
    await pointAt(page, onInk);
    await page.waitForTimeout(300);
    state = await page.evaluate(heroState);
    if (hiddenAt.text !== rest) fail(`${at} tab hidden: the wordmark is not the resting text`);
    else if (state.writes !== hiddenAt.writes) fail(`${at} tab hidden: ${state.writes - hiddenAt.writes} writes after a pointer move while the tab was hidden`);
    else console.log(`  ${at} tab hidden: the resting text is back, and a pointer move writes nothing`);

    // Second visit in the tab: at rest from the first paint (spec 5.6).
    await page.evaluate(() => window.__setHidden(false));
    await page.reload();
    await until(page, () => performance.getEntriesByName('hero:rest').length > 0);
    await page.waitForTimeout(300);
    state = await page.evaluate(heroState);
    if (state.live.join() !== 'session,session,session' || !state.noIntro || state.writes !== 0 || state.text !== rest) {
      fail(`${at} second visit: expected path "session", no-intro on the root and no writes; got "${state.live}", no-intro ${state.noIntro}, ${state.writes} writes`);
    } else console.log(`  ${at} second visit in the tab: path session, no writes`);
    await context.close();

    // Reduced motion: nothing moves, ever.
    ({ context, page } = await heroPage(browser, origin, { width, motion: false }));
    await until(page, () => performance.getEntriesByName('hero:rest').length > 0);
    await pointAt(page, onInk);
    await page.waitForTimeout(400);
    state = await page.evaluate(heroState);
    if (state.live.join() !== 'reduced,reduced,reduced' || state.writes !== 0 || state.text !== rest || state.rest !== 1) {
      fail(`${at} reduced motion: expected path "reduced", no writes and one hero:rest mark; got "${state.live}", ${state.writes} writes, ${state.rest} marks`);
    } else console.log(`  ${at} reduced motion: path reduced, no writes, also under the pointer`);
    await context.close();
  }

  // A slower screen (DL-30): the assemble is on a clock, so it ends when its 700 ms are over,
  // on the first frame it is given, however few frames came before. Judged by the times the
  // frames themselves carry, which a busy machine does not change.
  for (const frameEvery of [2, 4]) {
    const slow = await heroPage(browser, origin, { width: 360, frameEvery });
    await until(slow.page, () => window.__slowFrames.some((frame) => frame.rested));
    const state = await slow.page.evaluate(heroState);
    const frames = await slow.page.evaluate(() => window.__slowFrames);
    const first = frames[0]?.now;
    const restAt = frames.findIndex((frame) => frame.rested);
    const what = `1 frame in ${frameEvery}`;
    if (restAt < 1) fail(`slow screen, ${what}: the wordmark did not come to rest on an animation frame after its first (${frames.length} frames)`);
    else {
      const took = frames[restAt].now - first;
      const before = frames[restAt - 1].now - first;
      // The last cell resolves 500 to 700 ms in; the frame before the one at rest must be
      // earlier than the assemble's end, or the wordmark was given a frame and did not rest.
      if (before >= ASSEMBLE_MS) fail(`slow screen, ${what}: a frame came ${Math.round(before)} ms after the first, past the ${ASSEMBLE_MS} ms of the assemble, and the wordmark was not at rest until the frame at ${Math.round(took)} ms`);
      else if (took < ASSEMBLE_MS - 200) fail(`slow screen, ${what}: at rest ${Math.round(took)} ms after the first frame, so the assemble did not play`);
      else if (state.rest !== 1) fail(`slow screen, ${what}: ${state.rest} hero:rest marks`);
      else console.log(`  slow screen, ${what}: at rest on the frame ${Math.round(took)} ms after the first; the frame before it came at ${Math.round(before)} ms; ${state.writes} writes`);
    }
    await slow.context.close();
  }

  // A tap (spec 6.6): the ring starts on the cell that was tapped, takes one quarter from the
  // cells it passes, and none beyond its reach.
  for (const width of [2560, 1920, 360]) {
    const form = FORMS[formIndex(width)];
    const { context, page } = await heroPage(browser, origin, { width, height: 900, touch: true });
    const rest = (await restingText(browser, origin, width)).text;
    await until(page, () => performance.getEntriesByName('hero:rest').length > 0);
    const state = await untilAtRest(page, rest);
    const { cell, onInk: tap, changedFrom } = await artGeometry(page, width, rest);
    await page.touchscreen.tap(tap.x, tap.y);
    await untilWritten(page, state.writes);
    const after = await untilAtRest(page, rest);
    const frames = await page.evaluate((from) => window.__texts.slice(from), state.writes);
    // On the ring's centre line a cell has an energy of 0.5; a quarter goes down to 0.25,
    // which is half the ring's width away from the line.
    const reach = (RIPPLE_COLS + RIPPLE_WIDTH_COLS * (1 - FIRST_LEVEL / RIPPLE_ENERGY)) * form.scale * cell.width;
    let furthest = 0;
    let wrong = null;
    const touched = new Set();
    frames.forEach((frame) => {
      for (const each of changedFrom(frame, tap)) {
        const lost = QUARTERS.indexOf(each.was) & ~QUARTERS.indexOf(each.char);
        const gained = QUARTERS.indexOf(each.char) & ~QUARTERS.indexOf(each.was);
        if (QUARTERS.indexOf(each.char) < 0 || gained !== 0 || ![1, 2, 4, 8].includes(lost)) wrong ??= `"${each.was}" drawn as "${each.char}"`;
        furthest = Math.max(furthest, each.away);
        touched.add(`${each.column},${each.away}`);
      }
    });
    // The ring's clock starts with its first frame, so that frame holds the tapped cell.
    const firstFrame = frames.length > 0 ? changedFrom(frames[0], tap) : [];
    const what = `${width} px tap`;
    if (touched.size === 0) fail(`${what}: a tap on the wordmark changed no cell in ${frames.length} frames`);
    else if (!firstFrame.some((each) => each.away < 1.5)) fail(`${what}: the ring's first frame did not change the cell that was tapped; it changed ${firstFrame.length} cells, the nearest ${Math.min(Infinity, ...firstFrame.map((each) => each.away)).toFixed(1)} px away`);
    else if (wrong) fail(`${what}: ${wrong}; a tap takes exactly one quarter of a cell (spec 6.6)`);
    else if (furthest > reach + 1.5) fail(`${what}: a cell ${furthest.toFixed(1)} px from the tap changed; the ring of the ${form.name} form reaches ${reach} px at a cell of ${cell.width} px (spec 6.6)`);
    else if (!after.reached) fail(`${what}: the wordmark did not come back to rest`);
    else console.log(`  ${what}: the tapped cell first, then ${touched.size} cells lost one quarter each, the furthest ${furthest.toFixed(1)} px away; the ring of the ${form.name} form reaches ${reach} px; then rest`);
    await context.close();
  }

  // Idle hops, with the wait shortened: three, then none, and only the b's move (spec 6.7).
  // A hop is counted where the wordmark comes back to rest, not by the clock. The idle timer
  // is the one thing that starts a hop, so its count is the cap as the script keeps it.
  for (const width of [1920, 1440]) {
    const form = FORMS[formIndex(width)];
    const { context, page } = await heroPage(browser, origin, { width, shortHops: true });
    const rest = (await restingText(browser, origin, width)).text;
    const cols = rest.split('\n')[0].length;
    await until(page, () => performance.getEntriesByName('hero:rest').length > 0);
    const started = Date.now();
    // The assemble ends with a write of the resting text; every hop ends with one more.
    await until(page, ({ rest, cap }) => window.__texts.filter((text) => text === rest).length - 1 >= cap, { rest, cap: HOP_CAP });
    // Then as long again as the three took, and at least the time of three more on an idle
    // machine: a fourth would have come by then.
    await page.waitForTimeout(Math.max(Date.now() - started, 3 * (HOP_INTERVAL_IN_CHECK_MS + HOP_MS)));
    const hops = await page.evaluate((rest) => {
      const afterTheIntro = window.__texts.indexOf(rest) + 1;
      return { seen: window.__texts.filter((text) => text === rest).length - 1, timers: window.__idleTimers, texts: window.__texts.slice(afterTheIntro) };
    }, rest);
    const columns = hops.texts.flatMap((frame) => [...frame].flatMap((char, i) => (char === rest[i] ? [] : [i % (cols + 1)])));
    const outside = columns.filter((column) => column < form.hop[0] || column > form.hop[1]).length;
    const what = `${width} px idle`;
    if (hops.timers !== HOP_CAP) fail(`${what}: the idle timer was set ${hops.timers} times, expected exactly ${HOP_CAP}: one for each hop of the cap, and none after the last (spec 6.7)`);
    else if (hops.seen !== HOP_CAP) fail(`${what}: ${hops.seen} hops were drawn and the idle timer was set ${hops.timers} times, expected ${HOP_CAP} of each: a hop was started and not shown, or shown twice`);
    else if (columns.length === 0 || outside > 0) fail(`${what}: ${outside} of ${columns.length} changed cells were outside columns ${form.hop[0]} to ${form.hop[1]}, where the three b's are (spec 6.7)`);
    else console.log(`  ${what}: ${hops.seen} hops drawn, the idle timer set ${hops.timers} times and not again; every changed cell in columns ${Math.min(...columns)} to ${Math.max(...columns)}`);

    if (width !== 1440) {
      await context.close();
      continue;
    }
    // Another form takes over at rest, with no assemble: narrower, then the sheet.
    for (const [to, query] of [[360, '46.875rem'], [1920, '93.75rem']]) {
      const writesBefore = (await page.evaluate(heroState)).writes;
      await page.setViewportSize({ width: to, height: 900 });
      await page.waitForTimeout(400);
      const now = await page.evaluate(heroState);
      const wanted = (await restingText(browser, origin, to)).text;
      const name = FORMS[formIndex(to)].name;
      // One write per query crossed at most: each puts the form it leaves back at rest.
      if (now.text !== wanted || now.writes - writesBefore > 2) {
        fail(`crossing ${query}: the ${name} wordmark is ${now.text === wanted ? '' : 'not '}at rest, ${now.writes - writesBefore} writes`);
      } else console.log(`  crossing ${query}: the ${name} wordmark shows at rest, with no assemble`);
    }
    await context.close();
  }
}

const routes = listRoutes();
const server = await serveDist();
let browser;
try {
  browser = await launch('chromium');
  console.log(`${engineName(browser)}\n`);
  console.log('Page transitions (spec 5.1)');
  await checkNames(browser, server.origin, routes);
  await checkTransitions(browser, server.origin);
  console.log('\nWithout JavaScript, reduced motion on');
  await checkWithoutScript(browser, server.origin, routes);
  console.log('\nTable arrow (spec 4.7)');
  await checkTableArrow(browser, server.origin);
  console.log('\nHero (spec 6.3)');
  await checkHero(browser, server.origin);
} catch (error) {
  if (!(error instanceof Unmeasured)) throw error;
  console.error(`\nCOULD NOT MEASURE: ${error.message}`);
  console.error(`cause: ${error.cause instanceof Error ? error.cause.message : String(error.cause)}`);
  process.exitCode = EXIT_UNMEASURED;
} finally {
  await browser?.close();
  await server.close();
}

if (process.exitCode === EXIT_UNMEASURED) process.exit();
if (failures.length > 0) {
  console.error(`\nFAIL: ${failures.length} check${failures.length === 1 ? '' : 's'} failed`);
  process.exit(EXIT_FAIL);
}
console.log('\nPASS: page transitions, the pages without JavaScript, the table arrow and the hero behave as specified');

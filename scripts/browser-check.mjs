// Behaviour only a running browser can show (DL-24, DL-25), in Chromium.
//
//   npm run build && npm run check:browser [-- --dist <dir>]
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
// Hero (spec 6.3, DL-24), by counting the writes to the wordmark's `textContent`:
//   - the intro plays once, ends at the resting text, and then nothing is written;
//   - the assemble ends on the clock: with the screen at half and at a quarter of its frame
//     rate it is at rest within 700 ms and one slow frame of its first frame (spec 6.4, DL-30);
//   - under the pointer there is at most one write a frame, and the loop stops by itself;
//   - every frame written under the pointer takes quarters of a cell away and adds none, and
//     holds no shade character (spec 6.5, DL-31); a still pointer changes no cell further
//     away than the form's reach, and a tap takes one quarter from cells inside its ring's
//     reach and no other (spec 6.5, 6.6, DL-35), at both cells;
//   - the loop stops and the resting text is back when the hero is off screen and when the tab
//     is hidden;
//   - at most three idle hops in a page view (the 6 s wait is shortened for the check);
//   - a second visit in the tab, reduced motion and another form of the wordmark start at
//     rest; in a hop only the columns of the three b's change;
//   - with JavaScript off the wordmark is simply there.
import { EXIT_FAIL, EXIT_UNMEASURED, readFlags } from './lib/args.mjs';
import { engineName, launch, newPage, Unmeasured, visit } from './lib/browser.mjs';
import { BASE, listRoutes, requireBuild, serveDist, setDist } from './lib/site.mjs';

const USAGE = 'usage: npm run check:browser [-- --dist <dir>]';
const { values } = readFlags({ dist: { type: 'string' } }, { usage: USAGE });
setDist(values.dist);
requireBuild();

/** One viewport width inside each form of the nav bar (spec 4.3): 7, 5 and 3 rows. */
const NAV_FORMS = [
  { width: 320, rows: 7 },
  { width: 400, rows: 5 },
  { width: 1440, rows: 3 },
];
const ROW_PX = 22;
/** Old page 120 ms, new page 240 ms after 60 ms (spec 5.1), with room for a slow machine. */
const TRANSITION_LIMIT_MS = 2000;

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

/** The idle wait of spec 6.7, and what the check shortens it to. */
const HOP_INTERVAL_MS = 6000;
const HOP_INTERVAL_IN_CHECK_MS = 150;
const HOP_MS = 360;
const HOP_CAP = 3;
const FRAME_MS = 33;
/** Spec 6.4. */
const ASSEMBLE_MS = 700;
/** Spec 6.5: a block's place in this string is its quarters as bits. */
const QUARTERS = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█';
/** The first edition's pointer effect, which the seam guard drew as solid blocks. */
const SHADES = '░▒▓';
/**
 * The three forms of the wordmark in the order of the markup (spec 6.1), with what the check
 * needs of each: the viewport from which it shows, its columns and rows, the multiplier of
 * its distances (spec 6.3) and the columns of its three b's (spec 6.7).
 */
const FORMS = [
  { name: 'double-size', from: 1500, cols: 146, rows: 11, scale: 2, hop: [32, 71] },
  { name: 'wide', from: 750, cols: 73, rows: 6, scale: 1, hop: [16, 35] },
  { name: 'narrow', from: 0, cols: 32, rows: 9, scale: 1, hop: [11, 24] },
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
 * Runs in the page before its own scripts. Counts every write to the wordmark, lets the check
 * hide the tab, and shortens the idle wait so three hops do not take 18 seconds.
 */
function instrumentHero({ interval, shortInterval, frameEvery = 1 }) {
  window.__writes = [];
  window.__texts = [];
  const text = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', {
    configurable: true,
    get: text.get,
    set(value) {
      if (this instanceof HTMLElement && this.matches('pre[data-hero]')) {
        window.__writes.push(performance.now());
        window.__texts.push(value);
      }
      text.set.call(this, value);
    },
  });
  // A slower screen: an animation frame callback runs on every `frameEvery`-th frame only.
  window.__slowFrames = [];
  if (frameEvery > 1) {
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
        window.__slowFrames.push(now);
        callback(now);
      };
      waiting.set(id, request(tick));
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      cancel(waiting.get(id));
      waiting.delete(id);
    };
  }
  let hidden = false;
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
  window.__setHidden = (value) => {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
  };
  const realSetTimeout = window.setTimeout;
  window.setTimeout = (handler, delay, ...rest) => realSetTimeout(handler, delay === interval ? shortInterval : delay, ...rest);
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
 * Where the visible wordmark's text is and how large its cell is, measured from the text
 * itself: the element is as wide as its column, and the wide and narrow forms are narrower
 * than that. With it, the centre of the full block nearest the middle of the art, in px of
 * the viewport: a point that has ink under it in every form.
 */
async function artGeometry(page, width, rest) {
  const form = FORMS[formIndex(width)];
  const text = await page
    .locator('pre[data-hero]')
    .nth(formIndex(width))
    .evaluate((el) => {
      // The element for the corner and the height, the text for the width, as the hero script does.
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = el.getBoundingClientRect();
      return { x: box.left, y: box.top, width: range.getBoundingClientRect().width, height: box.height };
    });
  const cell = { width: text.width / form.cols, height: text.height / form.rows };
  const centreOf = (column, row) => ({ x: text.x + (column + 0.5) * cell.width, y: text.y + (row + 0.5) * cell.height });
  let onInk = null;
  rest.split('\n').forEach((line, row) => {
    [...line].forEach((char, column) => {
      if (char !== '█') return;
      const away = Math.hypot(column - form.cols / 2, (row - form.rows / 2) * 2.2);
      if (onInk === null || away < onInk.away) onInk = { ...centreOf(column, row), column, row, away };
    });
  });
  /** Every cell of `frame` that differs from the resting text, with its distance from a point in px. */
  const changedFrom = (frame, point) =>
    [...frame].flatMap((char, i) => {
      if (char === rest[i] || char === '\n') return [];
      const at = centreOf(i % (form.cols + 1), Math.floor(i / (form.cols + 1)));
      return [{ char, was: rest[i], column: i % (form.cols + 1), away: Math.hypot(at.x - point.x, at.y - point.y) }];
    });
  return { form, cell, onInk, changedFrom };
}

/** Wait until nothing has been written to the wordmark for `quiet` ms. Returns the state then. */
async function untilQuiet(page, quiet = 400, limit = 6000) {
  await page.waitForFunction((ms) => performance.now() - (window.__writes.at(-1) ?? 0) > ms, quiet, { timeout: limit }).catch(() => {});
  return page.evaluate(heroState);
}

/**
 * A viewport short enough that scrolling to the end of the home page takes the whole hero off
 * screen. On the sheet the page is 34 rows, so the viewport must be shorter still.
 */
const heroViewportHeight = (width) => (width >= 2240 ? 400 : width >= 1500 ? 300 : 500);

async function heroPage(browser, origin, { width = 1440, motion = true, shortHops = false, frameEvery = 1, url = `${BASE}/` } = {}) {
  const { context, page } = await newPage(browser, { width, height: heroViewportHeight(width), motion });
  await context.addInitScript(instrumentHero, { interval: HOP_INTERVAL_MS, shortInterval: shortHops ? HOP_INTERVAL_IN_CHECK_MS : HOP_INTERVAL_MS, frameEvery });
  await visit(page, origin + url);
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
  const opacity = await pre.evaluate((el) => getComputedStyle(el).opacity).catch(() => null);
  const visible = await pre.isVisible();
  await context.close();
  return { text, opacity, visible };
}

async function checkHero(browser, origin) {
  for (const width of [2560, 1920, 1440, 360]) {
    const at = `${width} px`;
    const form = FORMS[formIndex(width)];
    const noScript = await restingText(browser, origin, width);
    if (noScript.visible && noScript.text && noScript.text.trim() !== '') console.log(`  ${at}, JavaScript off: the wordmark is there (${noScript.text.split('\n').length} rows)`);
    else fail(`${at}, JavaScript off: the wordmark is not visible`);
    const rest = noScript.text;

    // First visit: the intro, then rest and silence.
    let { context, page } = await heroPage(browser, origin, { width });
    let state = await untilQuiet(page);
    if (state.live.join() !== 'intro,intro,intro') fail(`${at} first visit: data-live is "${state.live}", expected "intro" on all three pre`);
    if (state.text !== rest) fail(`${at} first visit: after the intro the wordmark is not the resting text`);
    if (state.rest !== 1) fail(`${at} first visit: ${state.rest} hero:rest marks, expected 1`);
    if (state.writes < 5) fail(`${at} first visit: ${state.writes} writes during the intro, expected an assemble`);
    console.log(`  ${at} first visit: path intro, ${state.writes} writes, then the resting text and no more writes`);

    // Under the pointer: at most one write a frame, and the loop stops by itself.
    const box = await page.locator('pre[data-hero]').nth(formIndex(width)).boundingBox();
    const before = state.writes;
    for (let i = 0; i <= 12; i++) {
      await page.mouse.move(box.x + (box.width * i) / 12, box.y + box.height / 2);
      await page.waitForTimeout(25);
    }
    const moving = await page.evaluate(heroState);
    const gaps = await page.evaluate((from) => window.__writes.slice(from).map((time, i, all) => (i ? time - all[i - 1] : Infinity)), before);
    const tooSoon = gaps.filter((gap) => gap < FRAME_MS - 8).length;
    if (moving.writes === before) fail(`${at} pointer: moving over the wordmark wrote nothing`);
    if (tooSoon > 0) fail(`${at} pointer: ${tooSoon} of ${gaps.length} writes came less than ${FRAME_MS - 8} ms after the one before (spec 6.3: a frame is 33 ms)`);
    state = await untilQuiet(page);
    if (state.text !== rest) fail(`${at} pointer: the trail did not heal back to the resting text`);
    console.log(`  ${at} pointer: ${moving.writes - before} writes while moving, shortest gap ${Math.round(Math.min(...gaps))} ms, then rest and no more writes`);

    // What those frames held (spec 6.5): quarters taken away from the resting art, none added.
    const drawn = await page.evaluate((from) => window.__texts.slice(from), before);
    const thinned = new Map(); // "█ to ▚" -> how often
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
        else thinned.set(`${rest[i]} to ${char === ' ' ? 'a space' : char}`, (thinned.get(`${rest[i]} to ${char === ' ' ? 'a space' : char}`) ?? 0) + 1);
      });
    }
    if (wrong) fail(`${at} pointer: a frame under the pointer held ${wrong} (spec 6.5: energy takes quarters away and never adds one)`);
    else if (thinned.size === 0) fail(`${at} pointer: no cell changed under the pointer in ${drawn.length} frames`);
    else console.log(`  ${at} pointer: ${drawn.length} frames, every changed cell lost quarters and none gained one: ${[...thinned.keys()].sort().join(', ')}`);

    // The pointer's reach (spec 6.5): 4 columns of the form, doubled in the double-size form,
    // in px of the cell as it is at this width. A quarter goes from an energy of 0.25. The
    // pointer rests on the centre of an inked cell, so that cell must be among the changed.
    const { cell, onInk, changedFrom } = await artGeometry(page, width, rest);
    const writesAtRest = state.writes;
    await page.mouse.move(onInk.x - 1, onInk.y);
    await page.mouse.move(onInk.x, onInk.y);
    await page.waitForTimeout(60);
    const reached = changedFrom((await page.evaluate((from) => window.__texts.slice(from), writesAtRest)).at(0) ?? rest, onInk);
    const reach = POINTER_RADIUS_COLS * form.scale * cell.width * (1 - FIRST_LEVEL);
    const furthest = Math.max(0, ...reached.map((each) => each.away));
    const nearest = Math.min(Infinity, ...reached.map((each) => each.away));
    const size = `a cell of ${cell.width} x ${cell.height} px`;
    if (reached.length === 0) fail(`${at} reach: a pointer on the inked cell in column ${onInk.column}, row ${onInk.row} changed no cell`);
    else if (nearest > 1.5) fail(`${at} reach: the cell under the pointer did not change; the nearest that did is ${nearest.toFixed(1)} px away (the effect is not where the pointer is)`);
    else if (furthest > reach + 1.5) fail(`${at} reach: a cell ${furthest.toFixed(1)} px from the pointer changed; the ${form.name} form reaches ${reach} px at ${size} (spec 6.5)`);
    else console.log(`  ${at} reach: ${reached.length} cells changed, the cell under the pointer among them, the furthest ${furthest.toFixed(1)} px away; the ${form.name} form reaches ${reach} px at ${size}`);
    state = await untilQuiet(page);

    // Off screen: stop at once, resting text back.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width / 3, box.y + box.height / 2);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(150);
    const stillOnScreen = await page.evaluate(() => document.querySelector('#hero').getBoundingClientRect().bottom > 0);
    if (stillOnScreen) fail(`${at} off screen: the check could not scroll the hero out of a ${heroViewportHeight(width)} px viewport, so it proved nothing`);
    const offScreen = await page.evaluate(heroState);
    await page.waitForTimeout(500);
    state = await page.evaluate(heroState);
    if (state.writes !== offScreen.writes) fail(`${at} off screen: ${state.writes - offScreen.writes} writes in 500 ms after the hero left the viewport`);
    if (state.text !== rest) fail(`${at} off screen: the wordmark is not the resting text`);
    else console.log(`  ${at} off screen: the loop stopped and the resting text is back`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);

    // Tab hidden: the same.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
    await page.mouse.move(box.x + box.width / 4, box.y + box.height / 3);
    await page.evaluate(() => window.__setHidden(true));
    await page.waitForTimeout(100);
    const hiddenAt = await page.evaluate(heroState);
    await page.waitForTimeout(500);
    state = await page.evaluate(heroState);
    if (state.writes !== hiddenAt.writes) fail(`${at} tab hidden: ${state.writes - hiddenAt.writes} writes in 500 ms after the tab was hidden`);
    if (state.text !== rest) fail(`${at} tab hidden: the wordmark is not the resting text`);
    else console.log(`  ${at} tab hidden: the loop stopped and the resting text is back`);

    // Second visit in the tab: at rest from the first paint (spec 5.6).
    await page.evaluate(() => window.__setHidden(false));
    await page.reload();
    state = await untilQuiet(page, 300);
    if (state.live.join() !== 'session,session,session' || !state.noIntro || state.writes !== 0 || state.text !== rest) {
      fail(`${at} second visit: expected path "session", no-intro on the root and no writes; got "${state.live}", no-intro ${state.noIntro}, ${state.writes} writes`);
    } else console.log(`  ${at} second visit in the tab: path session, no writes`);
    await context.close();

    // Reduced motion: nothing moves, ever.
    ({ context, page } = await heroPage(browser, origin, { width, motion: false }));
    const reducedBox = await page.locator('pre[data-hero]').nth(formIndex(width)).boundingBox();
    await page.mouse.move(reducedBox.x + 40, reducedBox.y + 40);
    await page.mouse.move(reducedBox.x + 80, reducedBox.y + 40);
    await page.waitForTimeout(400);
    state = await page.evaluate(heroState);
    if (state.live.join() !== 'reduced,reduced,reduced' || state.writes !== 0 || state.text !== rest || state.rest !== 1) {
      fail(`${at} reduced motion: expected path "reduced", no writes and one hero:rest mark; got "${state.live}", ${state.writes} writes, ${state.rest} marks`);
    } else console.log(`  ${at} reduced motion: path reduced, no writes, also under the pointer`);
    await context.close();
  }

  // A slower screen (DL-30): the assemble is on a clock, so it ends when its 700 ms are over,
  // on the first frame it is given, however few frames came before.
  for (const frameEvery of [2, 4]) {
    const slow = await heroPage(browser, origin, { width: 360, frameEvery });
    // Polled on a timer: Playwright's default polls on animation frames, which would put its
    // own callbacks among the slowed ones.
    await slow.page.waitForFunction(() => performance.getEntriesByName('hero:rest').length > 0, null, { polling: 50, timeout: 6000 }).catch(() => {});
    await slow.page.waitForTimeout(400);
    const state = await slow.page.evaluate(heroState);
    const timing = await slow.page.evaluate(() => ({
      first: window.__slowFrames[0],
      rest: performance.getEntriesByName('hero:rest')[0]?.startTime,
      frames: window.__slowFrames.length,
      gaps: window.__slowFrames.slice(1, 12).map((time, i) => time - window.__slowFrames[i]),
    }));
    const every = timing.gaps.reduce((sum, gap) => sum + gap, 0) / timing.gaps.length;
    const took = timing.rest - timing.first;
    const what = `1 frame in ${frameEvery} (one every ${Math.round(every)} ms)`;
    // One slow frame past the 700 ms, and half of one more for a machine that is busy.
    if (!(took <= ASSEMBLE_MS + 1.5 * every)) fail(`slow screen, ${what}: at rest ${Math.round(took)} ms after the first frame, expected within ${ASSEMBLE_MS} ms and a frame`);
    else if (took < ASSEMBLE_MS - 200) fail(`slow screen, ${what}: at rest after ${Math.round(took)} ms, so the assemble did not play`);
    else if (state.text === null || state.rest !== 1) fail(`slow screen, ${what}: ${state.rest} hero:rest marks`);
    else console.log(`  slow screen, ${what}: at rest ${Math.round(took)} ms after the first frame, in ${state.writes} writes`);
    await slow.context.close();
  }

  // A tap (spec 6.6): one quarter from the cells its ring passes, and none beyond its reach.
  for (const width of [2560, 1920, 360]) {
    const form = FORMS[formIndex(width)];
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, reducedMotion: 'no-preference', colorScheme: 'dark' });
    await context.addInitScript(instrumentHero, { interval: HOP_INTERVAL_MS, shortInterval: HOP_INTERVAL_MS });
    const page = await context.newPage();
    await visit(page, `${origin}${BASE}/`);
    const state = await untilQuiet(page);
    const rest = state.text;
    const { cell, onInk: tap, changedFrom } = await artGeometry(page, width, rest);
    await page.touchscreen.tap(tap.x, tap.y);
    // The ring's first frame comes with the next animation frame; only then can it be quiet.
    await page.waitForTimeout(150);
    const after = await untilQuiet(page);
    const frames = await page.evaluate((from) => window.__texts.slice(from), state.writes);
    // On the ring's centre line a cell has an energy of 0.5; a quarter goes down to 0.25,
    // which is half the ring's width away from the line.
    const reach = (RIPPLE_COLS + (RIPPLE_WIDTH_COLS * (1 - FIRST_LEVEL / RIPPLE_ENERGY))) * form.scale * cell.width;
    let furthest = 0;
    let wrong = null;
    const touched = new Set();
    let underTheFinger = false;
    for (const frame of frames) {
      for (const each of changedFrom(frame, tap)) {
        const lost = QUARTERS.indexOf(each.was) & ~QUARTERS.indexOf(each.char);
        const gained = QUARTERS.indexOf(each.char) & ~QUARTERS.indexOf(each.was);
        if (QUARTERS.indexOf(each.char) < 0 || gained !== 0 || ![1, 2, 4, 8].includes(lost)) wrong ??= `"${each.was}" drawn as "${each.char}"`;
        furthest = Math.max(furthest, each.away);
        if (each.away < 1.5) underTheFinger = true;
        touched.add(`${each.column},${each.away}`);
      }
    }
    const what = `${width} px tap`;
    if (touched.size === 0) fail(`${what}: a tap on the wordmark changed no cell in ${frames.length} frames`);
    else if (!underTheFinger) fail(`${what}: the cell under the finger never changed, so the ring did not start where the tap was`);
    else if (wrong) fail(`${what}: ${wrong}; a tap takes exactly one quarter of a cell (spec 6.6)`);
    else if (furthest > reach + 1.5) fail(`${what}: a cell ${furthest.toFixed(1)} px from the tap changed; the ring of the ${form.name} form reaches ${reach} px at a cell of ${cell.width} px (spec 6.6)`);
    else if (after.text !== rest) fail(`${what}: the wordmark did not come back to rest`);
    else console.log(`  ${what}: ${touched.size} cells lost one quarter each, the furthest ${furthest.toFixed(1)} px away; the ring of the ${form.name} form reaches ${reach} px; then rest`);
    await context.close();
  }

  // Idle hops, with the wait shortened: three, then none, and only the b's move (spec 6.7).
  for (const width of [1920, 1440]) {
    const form = FORMS[formIndex(width)];
    const { context, page } = await heroPage(browser, origin, { width, shortHops: true });
    await page.waitForFunction(() => performance.getEntriesByName('hero:rest').length > 0, null, { timeout: 5000 }).catch(() => {});
    const rest = (await restingText(browser, origin, width)).text;
    await page.waitForTimeout(HOP_CAP * (HOP_INTERVAL_IN_CHECK_MS + HOP_MS) + 3 * (HOP_INTERVAL_IN_CHECK_MS + HOP_MS));
    const hops = await page.evaluate((gap) => {
      const rested = performance.getEntriesByName('hero:rest')[0].startTime;
      const from = window.__writes.findIndex((time) => time > rested + 1);
      const after = from < 0 ? [] : window.__writes.slice(from);
      // A hop is a burst of writes; bursts are separated by the idle wait.
      return { bursts: after.filter((time, i) => i === 0 || time - after[i - 1] > gap).length, writes: after.length, texts: from < 0 ? [] : window.__texts.slice(from) };
    }, HOP_INTERVAL_IN_CHECK_MS - 40);
    const columns = hops.texts.flatMap((frame) => [...frame].flatMap((char, i) => (char === rest[i] ? [] : [i % (form.cols + 1)])));
    const outside = columns.filter((column) => column < form.hop[0] || column > form.hop[1]).length;
    if (hops.bursts !== HOP_CAP) fail(`${width} px idle: ${hops.bursts} hops in the time for ${HOP_CAP + 3}, expected exactly ${HOP_CAP} (${hops.writes} writes)`);
    else if (columns.length === 0 || outside > 0) fail(`${width} px idle: ${outside} of ${columns.length} changed cells were outside columns ${form.hop[0]} to ${form.hop[1]}, where the three b's are (spec 6.7)`);
    else console.log(`  ${width} px idle: ${hops.bursts} hops (${hops.writes} writes) and then none, in the time for ${HOP_CAP + 3}; every changed cell in columns ${Math.min(...columns)} to ${Math.max(...columns)}`);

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

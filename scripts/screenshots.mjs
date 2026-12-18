// The grid audit (spec 1.7) on the built site, with screenshots as evidence.
//
//   npm run build && npm run shots [-- flags]
//
// Without a mode flag every route is loaded at every width with reduced motion on, so the page
// is at rest. Per page: the overlay goes on through `body.show-grid`; every block-level box
// must start on a whole column and row and be whole columns wide and whole rows tall; the
// page must be the column or the sheet that spec 1.2 gives its width, and a post on the
// sheet must keep to its two columns (the four sheet checks of spec 1.7); the text must be
// set in the web font, so a font file the browser cannot read fails the audit (DL-40); the
// skip link is focused with Tab and must be on the grid too (spec 4.12); and a full-page
// screenshot is saved. The home page must also have the character's band as spec 6.9 places it (the six
// band checks of spec 1.7), and is audited in eight more windows for it: 519, 520, 749 and
// 750 px wide, and 1920 x 857, 1920 x 858, 2560 x 1286 and 2560 x 1287 px, each side of the
// 39 rows her large size needs. With --width, only the widths given are audited.
//
//   --block-fonts     the same, with every woff2 request aborted: the audit must pass on the
//                     fallback font (DL-13), where a box may be a fortieth of a cell from its
//                     column and its width that or 0.2 % off (spec 2.4). In every mode the
//                     cell must be within a thousandth of 0.625 em
//   --motion          reduced motion off: the intro budget, a filmstrip and the at-rest check
//                     (DL-14, DL-15; see lib/motion.mjs and lib/motion-budget.mjs). The budget
//                     and the filmstrip are taken at 360, 1440, 1920 and 2560 px (the last
//                     two as screens of 1920 x 1080 and 2560 x 1440) and the at-rest check
//                     at every default width but 1499 and 2239 px; with --width, all three
//                     at the widths given
//
//   --browser <name>  chromium (default), firefox or webkit
//   --width <list>    viewport widths in px; default 320,360,390,412,768,1440,1499,1500,
//                     1920,2239,2240,2560
//   --route <list>    site paths without the base, such as /,/about/,/404.html; default all
//   --dpr <n>         device pixel ratio; default 1
//   --dist <dir>      the build to measure; default dist/
//   --out <dir>       where the screenshots go; default reports/screenshots/
//   --no-screenshots  audit only
//
// Exit 1 when a check failed, 2 for a wrong flag or a missing build, 3 when the script could
// not measure (the browser would not start, a page would not load).
import { mkdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { listFlag, readFlags, unmeasured, usageError } from './lib/args.mjs';
import { engineName, launch, newPage, Unmeasured, visit } from './lib/browser.mjs';
import { installGridTools } from './lib/grid-audit.mjs';
import { INTRO_WIDTHS, runMotion } from './lib/motion.mjs';
import { auditWindows, BAND_ROUTE, list, parseBrowser, parseDpr, parseWidths, pickRoutes, REST_WIDTHS, variant } from './lib/shots-flags.mjs';
import { BASE, listRoutes, requireBuild, ROOT, routeName, serveDist, setDist } from './lib/site.mjs';

const USAGE = `usage: npm run shots -- [--browser chromium|firefox|webkit] [--width 320,360] [--route /,/about/]
                        [--dpr <n>] [--dist <dir>] [--out <dir>] [--no-screenshots]
                        [--block-fonts] [--motion]`;
/** Off-grid boxes listed per page before the rest are only counted. */
const LIST_LIMIT = 8;

const { values } = readFlags(
  {
    browser: { type: 'string' },
    width: { type: 'string', multiple: true },
    route: { type: 'string', multiple: true },
    dpr: { type: 'string' },
    dist: { type: 'string' },
    out: { type: 'string' },
    'no-screenshots': { type: 'boolean' },
    'block-fonts': { type: 'boolean' },
    motion: { type: 'boolean' },
  },
  { usage: USAGE },
);

function checked(read) {
  try {
    return read();
  } catch (error) {
    return usageError(error.message, USAGE);
  }
}

const browserName = checked(() => parseBrowser(values.browser));
const widthsGiven = listFlag(values.width);
const widths = checked(() => parseWidths(widthsGiven));
const dpr = checked(() => parseDpr(values.dpr));
const blockFonts = values['block-fonts'] === true;
setDist(values.dist);
requireBuild();
const routes = checked(() => pickRoutes(listFlag(values.route), listRoutes(), BASE));
const outDir = values['no-screenshots'] ? null : resolve(values.out ?? join(ROOT, 'reports/screenshots'));
const suffix = variant({ browser: browserName, dpr, blockFonts });
const label = (route) => route.slice(BASE.length);
const shownDir = (dir) => (relative(ROOT, dir).startsWith('..') ? dir : relative(ROOT, dir) || dir);

/**
 * Tab from the top of the page must land on the skip link. WebKit may keep Tab for form
 * controls (Safari's default), so there the link is focused by script when Tab misses it.
 */
async function focusSkipLink(page) {
  await page.keyboard.press('Tab');
  const skip = await page.evaluate((options) => window.__grid.skipLink(options), { fallback: blockFonts });
  if (!skip.problem || browserName !== 'webkit') return skip;
  const byScript = await page.evaluate((options) => {
    document.querySelector('.skip-link')?.focus();
    return window.__grid.skipLink(options);
  }, { fallback: blockFonts });
  return byScript.problem ? byScript : { ...byScript, focusedByScript: true };
}

/** The audit, with reduced motion on. Returns its failed checks and summary lines. */
async function runAudit(browser, origin) {
  const failed = new Map(); // "route: what failed" -> the windows it failed in
  const fail = (route, tag, what) => {
    const key = `${label(route)}: ${what}`;
    failed.set(key, [...(failed.get(key) ?? []), tag]);
  };
  const faces = new Set();
  const overlays = new Set();
  const aborted = new Set();
  let pages = 0;
  let boxes = 0;
  let offGrid = 0;
  let sheetFailed = 0;
  let bandFailed = 0;
  let bandWindows = 0;
  let extraWindows = 0;
  let partCell = false;

  for (const route of routes) {
    const windows = auditWindows({ widths, given: widthsGiven.length > 0, route: label(route) });
    extraWindows += windows.length - widths.length;
    for (const { width, height, tag } of windows) {
      const { context, page, blocked } = await newPage(browser, { width, height, dpr, blockFonts });
      try {
        await visit(page, origin + route);
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(installGridTools);
        const overlay = await page.evaluate(() => window.__grid.showGrid());
        await page.waitForTimeout(150);
        const audit = await page.evaluate((options) => window.__grid.audit(options), { fallback: blockFonts });
        const fonts = await page.evaluate(() => window.__grid.fonts());
        const sheet = await page.evaluate((options) => window.__grid.sheet(options), { fallback: blockFonts });
        const band = await page.evaluate((options) => window.__grid.band(options), { fallback: blockFonts });
        // The home page without its band is a failed check, not a page with nothing to check.
        const bandProblems = band ? band.problems : label(route) === BAND_ROUTE ? ['band: the page has no .band (spec 6.9)'] : [];
        const name = `${routeName(route)}.${tag.replace(' x ', 'x')}`;
        if (outDir) await page.screenshot({ path: join(outDir, `${name}.grid${suffix}.png`), fullPage: true });
        if (sheet.contentsShown) {
          // Spec 4.13: the contents block is not sticky. It scrolls away with the page.
          const { moved, scrolled } = await page.evaluate(() => window.__grid.contentsScroll());
          if (scrolled === 0) sheet.problems.push('contents: the page is too short to scroll, so the check could not see whether the contents block scrolls away');
          else if (Math.abs(moved - scrolled) > 0.5) sheet.problems.push(`contents: the page scrolled ${scrolled} px and the contents block moved ${moved} px`);
        }
        const skip = await focusSkipLink(page);

        pages++;
        boxes += audit.boxes;
        offGrid += audit.offGrid.length;
        sheetFailed += sheet.problems.length;
        bandFailed += bandProblems.length;
        if (band) bandWindows++;
        faces.add(fonts.rendered);
        overlays.add(overlay);
        for (const url of blocked) aborted.add(url);
        if (!Number.isInteger(audit.cellWidth) || !Number.isInteger(audit.cellHeight)) partCell = true;

        const skipText = skip.problem
          ? `skip link: ${skip.problem}`
          : `skip link ${skip.columns} x ${skip.rows} cells, ${skip.onGrid ? 'on the grid' : 'OFF the grid'}${skip.focusedByScript ? ' (focused by script: Tab did not reach it)' : ''}`;
        console.log(
          `${name}: cell ${audit.cellWidth} x ${audit.cellHeight}, ${audit.columns} columns, ${audit.rows} rows, ` +
            `${audit.boxes} boxes, ${audit.offGrid.length} off grid` +
            `${sheet.rightColumn > 0 ? `, ${sheet.rightColumn} in the right column` : ''}; ${skipText}`,
        );
        for (const line of audit.offGrid.slice(0, LIST_LIMIT)) console.log(`   ${line}`);
        if (audit.offGrid.length > LIST_LIMIT) console.log(`   ... and ${audit.offGrid.length - LIST_LIMIT} more`);
        if (band) console.log(`   band: ${band.text}`);
        for (const line of sheet.problems) console.log(`   ${line}`);
        for (const line of bandProblems) console.log(`   ${line}`);
        if (!skip.problem && !skip.onGrid) console.log(`   ${skip.text} (focused)`);

        if (audit.offGrid.length > 0) fail(route, tag, `${audit.offGrid.length} box${audit.offGrid.length === 1 ? '' : 'es'} off the grid`);
        for (const line of [...sheet.problems, ...bandProblems]) fail(route, tag, line);
        if (!audit.cellOk) fail(route, tag, `the cell is ${audit.cellWidth} px wide, more than a thousandth from ${audit.cellExpected} px (0.625 em, spec 1.1 and 2.4)`);
        if (overlay === 'script') fail(route, tag, 'no overlay for body.show-grid (spec 1.7), so the script drew its own');
        if (skip.problem) fail(route, tag, `skip link: ${skip.problem}`);
        else if (!skip.onGrid) fail(route, tag, `the focused skip link is off the grid: ${skip.text}`);
        if (blockFonts && fonts.webLoaded.length > 0) fail(route, tag, `a web font loaded with woff2 blocked: ${fonts.webLoaded.join(', ')}`);
        // Since DL-40 the font file in public/fonts is the original, and no guard compares it
        // with another copy: a file the browser cannot read would otherwise pass on the fallback.
        if (!blockFonts && fonts.webFamilies.length > 0 && !fonts.rendered.endsWith('(web font)')) {
          fail(route, tag, `the text is set in ${fonts.rendered}, not in the web font: its file did not load or is not a font the browser can read`);
        }
      } finally {
        await context.close();
      }
    }
  }

  const summary = [
    `${pages} page${pages === 1 ? '' : 's'} audited (${routes.length} route${routes.length === 1 ? '' : 's'} x ${widths.length} width${widths.length === 1 ? '' : 's'}` +
      `${extraWindows > 0 ? `, and the home page in ${extraWindows} more windows for the character's band` : ''}), ` +
      `${boxes} boxes, ${offGrid} off grid, ${sheetFailed} sheet check${sheetFailed === 1 ? '' : 's'} failed, ` +
      `${bandFailed} band check${bandFailed === 1 ? '' : 's'} failed in ${bandWindows} window${bandWindows === 1 ? '' : 's'}${outDir ? `, screenshots in ${shownDir(outDir)}` : ', no screenshots'}`,
    `grid overlay drawn by: ${[...overlays].map((who) => (who === 'site' ? 'the site' : 'this script')).join(' and ')}`,
    `font: ${[...faces].join('; ')}`,
  ];
  if (blockFonts) {
    summary.push(
      aborted.size > 0
        ? `woff2 blocked: ${aborted.size} file${aborted.size === 1 ? '' : 's'} asked for and aborted (${[...aborted].map((url) => url.split('/').pop()).join(', ')})`
        : 'woff2 blocked: no page asked for a woff2 file, so there was no web font to block',
    );
  }
  if (partCell) summary.push('note: the cell is not a whole number of px on at least one page');
  return {
    failures: [...failed].map(([what, at]) => `${what} (at ${list(at)} px)`),
    summary,
    passed:
      `every box and the focused skip link on the grid, every page on its column or sheet, at ${list(widths)} px` +
      (bandWindows > 0 ? `; the character's band in its place in ${bandWindows} window${bandWindows === 1 ? '' : 's'}` : '') +
      (blockFonts ? ', on the fallback font (a box within a fortieth of a cell of its column, a width within that or 0.2 %, the cell within a thousandth; spec 2.4)' : ''),
  };
}

async function runMotionMode(browser, origin) {
  const result = await runMotion({
    browser,
    origin,
    routes,
    widths: widthsGiven.length > 0 ? widths : REST_WIDTHS,
    introWidths: widthsGiven.length > 0 ? widths : INTRO_WIDTHS,
    dpr,
    blockFonts,
    outDir: outDir && join(outDir, 'motion'),
    suffix,
  });
  if (outDir) result.summary.push(`filmstrip and captures in ${shownDir(join(outDir, 'motion'))}`);
  return { ...result, passed: 'motion on: the intro is inside its budget, and every page rests on the grid at full opacity' };
}

if (outDir) {
  try {
    mkdirSync(outDir, { recursive: true });
  } catch (error) {
    usageError(`--out: ${error.message}`, USAGE);
  }
}
let server;
let browser;
let engine = browserName;
let result;
let stopped;
try {
  server = await serveDist();
  browser = await launch(browserName);
  engine = engineName(browser);
  console.log(
    `${engine}, ${routes.length} route${routes.length === 1 ? '' : 's'}, device pixel ratio ${dpr}` +
      `${blockFonts ? ', woff2 blocked' : ''}${values.motion ? ', motion on' : ', reduced motion'}\n`,
  );
  result = values.motion ? await runMotionMode(browser, server.origin) : await runAudit(browser, server.origin);
} catch (error) {
  stopped = error;
} finally {
  await browser?.close().catch(() => {});
  await server?.close();
}

if (stopped instanceof Unmeasured) unmeasured(stopped.message, stopped.cause);
if (stopped) {
  console.error(stopped);
  unmeasured('the run stopped on an error', stopped);
}

console.log('');
for (const line of result.summary) console.log(line);
if (result.failures.length > 0) {
  console.error(`\nFAIL: ${engine}: ${result.failures.length} failed check${result.failures.length === 1 ? '' : 's'}`);
  for (const line of result.failures) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`\nPASS: ${engine}: ${result.passed}`);

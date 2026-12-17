// Lighthouse, mobile, for the home page and the styleguide (T7): performance and
// accessibility at 95 or above, and zero layout shift.
//
//   npm run build && npm run lighthouse [-- --runs <n>] [--dist <dir>] [--out <dir>]
//
// Each page is run several times (default 3) and the median performance run is reported,
// because one run's score moves with whatever else the machine is doing. Reports are saved
// as JSON under reports/lighthouse/, or under --out. Lighthouse talks only to the local server.
//
// Exit 1 when a score or the layout shift fails, 2 for a wrong flag or a build without the two
// pages, 3 when the script could not measure: no Chrome would start, or Lighthouse reported a
// runtime error instead of scores.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';
import { intFlag, readFlags, unmeasured, usageError } from './lib/args.mjs';
import { Unmeasured } from './lib/browser.mjs';
import { BASE, listRoutes, requireBuild, ROOT, routeName, serveDist, setDist } from './lib/site.mjs';

const USAGE = 'usage: npm run lighthouse -- [--runs <n>] [--dist <dir>] [--out <dir>]';
const PAGES = [`${BASE}/`, `${BASE}/styleguide/`];
const CATEGORIES = ['performance', 'accessibility'];
const MIN_SCORE = 95;

const { values } = readFlags({ runs: { type: 'string' }, dist: { type: 'string' }, out: { type: 'string' } }, { usage: USAGE });
const RUNS = intFlag(values.runs, 'runs', { fallback: 3, min: 1, usage: USAGE });
const outDir = resolve(values.out ?? join(ROOT, 'reports/lighthouse'));
setDist(values.dist);
requireBuild();
const built = listRoutes();
for (const page of PAGES) {
  if (!built.includes(page)) usageError(`The build has no ${page} page.`);
}
try {
  mkdirSync(outDir, { recursive: true });
} catch (error) {
  usageError(`--out: ${error.message}`, USAGE);
}

const firstLine = (error) => String(error instanceof Error ? error.message : error).split('\n')[0];

/**
 * The installed Chrome, or else the Chromium that Playwright downloaded for `npm run shots`.
 * When neither starts, the first error is the stated cause: it says why the usual Chrome
 * failed, which is the one to fix.
 */
async function launchChrome() {
  const chromeFlags = ['--headless=new', '--no-first-run', '--disable-extensions'];
  let first;
  try {
    return await chromeLauncher.launch({ chromeFlags });
  } catch (error) {
    first = error;
  }
  const chromePath = chromium.executablePath();
  let second;
  try {
    if (!existsSync(chromePath)) throw new Error(`it is not installed at ${chromePath}`);
    const chrome = await chromeLauncher.launch({ chromeFlags, chromePath });
    console.log(`note: the installed Chrome would not start (${firstLine(first)}); using Playwright's Chromium\n`);
    return chrome;
  } catch (error) {
    second = error;
  }
  throw new Unmeasured(`no Chrome would start for Lighthouse; Playwright's Chromium was tried next and failed too (${firstLine(second)})`, first);
}

/** One Lighthouse run. Anything short of scores is `Unmeasured`. */
async function measure(url, page, port) {
  let result;
  try {
    // Lighthouse's default settings are the mobile ones: a phone-sized screen, a slow 4G
    // connection and a 4x slower CPU, both simulated.
    result = await lighthouse(url, { port, output: 'json', logLevel: 'error', onlyCategories: CATEGORIES });
  } catch (error) {
    throw new Unmeasured(`Lighthouse could not run on ${page}`, error);
  }
  const lhr = result?.lhr;
  if (!lhr || lhr.runtimeError) {
    throw new Unmeasured(`Lighthouse could not measure ${page}`, new Error(lhr?.runtimeError?.message ?? 'it returned no result'));
  }
  for (const id of CATEGORIES) {
    if (typeof lhr.categories[id]?.score !== 'number') {
      throw new Unmeasured(`Lighthouse could not measure ${page}`, new Error(`it gave no ${id} score`));
    }
  }
  return lhr;
}

const score = (lhr, id) => Math.round(lhr.categories[id].score * 100);
const metric = (lhr, id) => lhr.audits[id]?.numericValue ?? NaN;
const ms = (v) => `${Math.round(v).toLocaleString('en-US')} ms`;

const problems = [];
let server;
let chrome;
let stopped;
try {
  server = await serveDist();
  chrome = await launchChrome();
  for (const page of PAGES) {
    const results = [];
    for (let i = 0; i < RUNS; i++) results.push(await measure(server.origin + page, page, chrome.port));
    results.sort((a, b) => score(a, 'performance') - score(b, 'performance'));
    const lhr = results[Math.floor((results.length - 1) / 2)];
    const perfAll = results.map((r) => score(r, 'performance'));
    const a11y = Math.min(...results.map((r) => score(r, 'accessibility')));
    const cls = Math.max(...results.map((r) => metric(r, 'cumulative-layout-shift')));
    const perf = score(lhr, 'performance');

    const file = join(outDir, `${routeName(page)}.json`);
    writeFileSync(file, JSON.stringify(lhr, null, 2));

    console.log(`${page}  (Lighthouse ${lhr.lighthouseVersion}, ${lhr.configSettings.formFactor}, ${RUNS} run${RUNS === 1 ? '' : 's'})`);
    console.log(`  performance    ${perf}   (all runs: ${perfAll.join(', ')})`);
    console.log(`  accessibility  ${a11y}`);
    console.log(`  layout shift   ${cls}   (worst run)`);
    console.log(`  FCP ${ms(metric(lhr, 'first-contentful-paint'))}, LCP ${ms(metric(lhr, 'largest-contentful-paint'))}, TBT ${ms(metric(lhr, 'total-blocking-time'))}, Speed Index ${ms(metric(lhr, 'speed-index'))}`);
    const failedAudits = (lhr.categories.accessibility?.auditRefs ?? [])
      .map((ref) => lhr.audits[ref.id])
      .filter((audit) => audit && audit.score !== null && audit.score < 1);
    for (const audit of failedAudits) console.log(`  accessibility audit failed: ${audit.id}: ${audit.title}`);
    console.log(`  report: ${relative(ROOT, file).startsWith('..') ? file : relative(ROOT, file)}\n`);

    if (perf < MIN_SCORE) problems.push(`${page} performance ${perf} is below ${MIN_SCORE}`);
    if (a11y < MIN_SCORE) problems.push(`${page} accessibility ${a11y} is below ${MIN_SCORE}`);
    if (!(cls === 0)) problems.push(`${page} layout shift is ${cls}, not 0`);
  }
} catch (error) {
  stopped = error;
} finally {
  chrome?.kill();
  await server?.close();
}

if (stopped instanceof Unmeasured) unmeasured(stopped.message, stopped.cause);
if (stopped) {
  console.error(stopped);
  unmeasured('the run stopped on an error', stopped);
}
if (problems.length > 0) {
  console.error(`FAIL: ${problems.join('; ')}`);
  process.exit(1);
}
console.log(`PASS: performance and accessibility at ${MIN_SCORE} or above, no layout shift`);

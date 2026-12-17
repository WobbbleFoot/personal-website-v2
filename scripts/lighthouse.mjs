// Lighthouse, mobile, for the home page and the styleguide (T7): performance and
// accessibility at 95 or above, and zero layout shift.
//
//   npm run build && npm run lighthouse [-- --runs <n>]
//
// Each page is run several times (default 3) and the median performance run is reported,
// because one run's score moves with whatever else the machine is doing. Reports are saved
// as JSON under reports/lighthouse/. Lighthouse talks only to the local server.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';
import { BASE, listRoutes, requireBuild, ROOT, routeName, serveDist } from './lib/site.mjs';

const PAGES = [`${BASE}/`, `${BASE}/styleguide/`];
const MIN_SCORE = 95;
const outDir = join(ROOT, 'reports/lighthouse');

const runsFlag = process.argv.indexOf('--runs');
const RUNS = runsFlag === -1 ? 3 : Number(process.argv[runsFlag + 1]);
if (!Number.isInteger(RUNS) || RUNS < 1) {
  console.error('--runs takes a whole number, 1 or more');
  process.exit(2);
}

requireBuild();
const built = listRoutes();
for (const page of PAGES) {
  if (!built.includes(page)) {
    console.error(`The build has no ${page} page.`);
    process.exit(2);
  }
}
mkdirSync(outDir, { recursive: true });

async function launchChrome() {
  const chromeFlags = ['--headless=new', '--no-first-run', '--disable-extensions'];
  try {
    return await chromeLauncher.launch({ chromeFlags });
  } catch {
    // No installed Chrome: use the Chromium that Playwright downloaded for `npm run shots`.
    return chromeLauncher.launch({ chromeFlags, chromePath: chromium.executablePath() });
  }
}

const score = (lhr, id) => Math.round((lhr.categories[id]?.score ?? 0) * 100);
const metric = (lhr, id) => lhr.audits[id]?.numericValue ?? NaN;
const ms = (v) => `${Math.round(v).toLocaleString('en-US')} ms`;

const server = await serveDist();
const chrome = await launchChrome();
const problems = [];

try {
  for (const page of PAGES) {
    const url = server.origin + page;
    const results = [];
    for (let i = 0; i < RUNS; i++) {
      // Lighthouse's default settings are the mobile ones: a phone-sized screen, a slow 4G
      // connection and a 4x slower CPU, both simulated.
      const result = await lighthouse(url, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility'],
      });
      if (!result || result.lhr.runtimeError) {
        throw new Error(`Lighthouse failed on ${page}: ${result?.lhr.runtimeError?.message ?? 'no result'}`);
      }
      results.push(result.lhr);
    }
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
    console.log(`  report: ${relative(ROOT, file)}\n`);

    if (perf < MIN_SCORE) problems.push(`${page} performance ${perf} is below ${MIN_SCORE}`);
    if (a11y < MIN_SCORE) problems.push(`${page} accessibility ${a11y} is below ${MIN_SCORE}`);
    if (!(cls === 0)) problems.push(`${page} layout shift is ${cls}, not 0`);
  }
} finally {
  chrome.kill();
  await server.close();
}

if (problems.length > 0) {
  console.error(`FAIL: ${problems.join('; ')}`);
  process.exit(1);
}
console.log(`PASS: performance and accessibility at ${MIN_SCORE} or above, no layout shift`);

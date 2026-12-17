// Gzipped JavaScript shipped to the home page, against two budgets:
//   - every script: under 10 KB (T7);
//   - every script but Astro's prefetch script: at most 3,000 B (spec 6.3 as amended for
//     UL-23; DL-16, DL-31). Those are the hero script, the head script and the reveal script.
//
//   npm run build && npm run size [-- --dist <dir>]
//
// Counts inline scripts, script files, module preloads and every module they import, each
// gzipped on its own at level 9. Inline scripts really travel inside the HTML's gzip stream,
// so this slightly overstates them. Also fails on a third-party script (T6) or a missing file.
//
// Exit 1 when a budget is broken, 2 for a wrong flag or a missing build, 3 when the build
// could not be read.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { readFlags, unmeasured } from './lib/args.mjs';
import { collectPageJs, sizeReport } from './lib/page-js.mjs';
import { BASE, DIST, readUrl, requireBuild, setDist } from './lib/site.mjs';

/** T7: "under 10 KB". Taken as 10,000 bytes, the stricter of the two readings of KB. */
const BUDGET_BYTES = 10_000;
/** Spec 6.3: "at most 3,000 B gzipped" (2,500 until the quarter-block table of spec 6.5). */
const OWN_BUDGET_BYTES = 3_000;

const { values } = readFlags({ dist: { type: 'string' } }, { usage: 'usage: npm run size -- [--dist <dir>]' });
setDist(values.dist);
requireBuild();

const pageUrl = `${BASE}/`;
let report;
try {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const found = collectPageJs(html, pageUrl, readUrl);
  report = sizeReport(found, (code) => gzipSync(code, { level: 9 }).length, { total: BUDGET_BYTES, own: OWN_BUDGET_BYTES });
} catch (error) {
  unmeasured('the build could not be read', error);
}

const num = (n) => n.toLocaleString('en-US').padStart(7);
const blank = ' '.repeat(7);

console.log(`JavaScript shipped to ${pageUrl}\n`);
console.log(`${'gzip B'.padStart(7)} ${'raw B'.padStart(7)}  source`);
for (const row of report.rows) console.log(`${num(row.gzip)} ${num(row.raw)}  ${row.name}${row.prefetch ? "  (Astro's prefetch script)" : ''}`);
if (report.rows.length === 0) console.log(`${num(0)} ${num(0)}  (no JavaScript)`);
console.log('');
console.log(`${num(report.total)} ${blank}  every script, budget ${BUDGET_BYTES.toLocaleString('en-US')}`);
console.log(
  report.prefetchFound
    ? `${num(report.prefetch)} ${blank}  Astro's prefetch script, told by the data-astro-prefetch attribute it reads`
    : `${num(0)} ${blank}  Astro's prefetch script: no script reads data-astro-prefetch, so nothing is subtracted`,
);
console.log(`${num(report.own)} ${blank}  every script but the prefetch script, budget ${OWN_BUDGET_BYTES.toLocaleString('en-US')}`);

if (report.problems.length > 0) {
  console.error(`\nFAIL: ${report.problems.join('; ')}`);
  process.exit(1);
}
const share = (bytes, budget) => `${((bytes / budget) * 100).toFixed(1)}%`;
console.log(
  `\nPASS: ${share(report.total, BUDGET_BYTES)} of the budget for every script, ` +
    `${share(report.own, OWN_BUDGET_BYTES)} of the budget without the prefetch script`,
);

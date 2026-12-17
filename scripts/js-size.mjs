// Gzipped JavaScript shipped to the home page (T7). Fails above the budget.
//
//   npm run build && npm run size
//
// Counts inline scripts, script files, module preloads and every module they import, each
// gzipped on its own at level 9. Inline scripts really travel inside the HTML's gzip stream,
// so this slightly overstates them. Also fails on a third-party script (T6) or a missing file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { collectPageJs } from './lib/page-js.mjs';
import { BASE, DIST, readUrl, requireBuild } from './lib/site.mjs';

/** T7: "under 10 KB". Taken as 10,000 bytes, the stricter of the two readings of KB. */
const BUDGET_BYTES = 10_000;

requireBuild();

const pageUrl = `${BASE}/`;
const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const found = collectPageJs(html, pageUrl, readUrl);

const gz = (code) => gzipSync(code, { level: 9 }).length;
const rows = [
  ...found.inline.map((script, i) => ({
    name: `inline script ${i + 1}`,
    raw: Buffer.byteLength(script.code),
    gzip: gz(script.code),
  })),
  ...found.files.map((file) => ({
    name: file.url,
    raw: Buffer.byteLength(file.code),
    gzip: gz(file.code),
  })),
];
const total = rows.reduce((sum, row) => sum + row.gzip, 0);
const num = (n) => n.toLocaleString('en-US').padStart(7);

console.log(`JavaScript shipped to ${pageUrl}\n`);
console.log(`${'gzip B'.padStart(7)} ${'raw B'.padStart(7)}  source`);
for (const row of rows) console.log(`${num(row.gzip)} ${num(row.raw)}  ${row.name}`);
if (rows.length === 0) console.log('      0       0  (no JavaScript)');
console.log(`${num(total)}          total gzipped, budget ${BUDGET_BYTES.toLocaleString('en-US')}`);

const problems = [];
if (total > BUDGET_BYTES) problems.push(`over budget by ${(total - BUDGET_BYTES).toLocaleString('en-US')} B`);
for (const url of found.thirdParty) problems.push(`third-party script: ${url}`);
for (const url of found.missing) problems.push(`script not in the build: ${url}`);

if (problems.length > 0) {
  console.error(`\nFAIL: ${problems.join('; ')}`);
  process.exit(1);
}
console.log(`\nPASS: ${((total / BUDGET_BYTES) * 100).toFixed(1)}% of the budget`);

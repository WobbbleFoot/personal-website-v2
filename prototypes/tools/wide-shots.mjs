// Screenshot the wide-screen prototype pages (UL-26) and audit the grid on each.
// usage: node prototypes/tools/wide-shots.mjs <output dir> [--audit-only]      (needs playwright)
// For each direction (a, b, c) and page (home, post): a screenshot of the viewport at
// 1920 x 1080 and 2560 x 1440, as a reader sees it, plus one with the grid overlay. Then the
// grid audit of shots.mjs at those widths, at each direction's breakpoints (one pixel below and
// at each), and at 360 and 1440 px, where nothing may have changed.
// Exits 1 if any box is off the grid, 2 on wrong usage.
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const auditOnly = args.includes('--audit-only');
const outDir = args.find((a) => !a.startsWith('--'));
if (!outDir) { console.error('usage: node prototypes/tools/wide-shots.mjs <output dir> [--audit-only]'); process.exit(2); }
const wide = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'wide');

// The audit of shots.mjs: every block-level box starts on a whole column and row, measured from
// the top left of <body>, and is a whole number of rows tall.
const audit = `(() => {
  const body = document.body, o = body.getBoundingClientRect();
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(body).lineHeight), off = [], near = (v, u) => Math.abs(v / u - Math.round(v / u)) * u < 0.05;
  let n = 0;
  for (const el of body.querySelectorAll('*')) {
    const d = getComputedStyle(el).display;
    if (d === 'inline' || d === 'none' || d === 'contents' || el.closest('.vh') || el.matches('.vh, .skip-link:not(:focus), tr, thead, tbody, img, script')) continue;
    const r = el.getBoundingClientRect(); n++;
    if (!near(r.left - o.left, cw) || !near(r.top - o.top, lh) || !near(r.height, lh) || !near(r.width, cw))
      off.push(el.tagName.toLowerCase() + '.' + el.className + ' x=' + (r.left - o.left).toFixed(2) + ' y=' + (r.top - o.top).toFixed(2) + ' w=' + r.width.toFixed(2) + ' h=' + r.height.toFixed(2));
  }
  const de = document.documentElement;
  return { cell: cw + ' x ' + lh, columns: o.width / cw, left: o.left / cw, right: (de.clientWidth - o.right) / cw, rows: o.height / lh, boxes: n, offGrid: off, scrollsSideways: de.scrollWidth > de.clientWidth };
})()`;

const SHOTS = [[1920, 1080], [2560, 1440]];
// one pixel below and at each breakpoint of wide.css, plus two widths that must not change
const EDGES = { a: [1599, 1600, 2399, 2400], b: [1199, 1200, 2239, 2240], c: [1479, 1480, 2239, 2240] };
const SAME = [360, 1440];

let offGrid = 0;
const browser = await chromium.launch();
async function run(dir, page, width, height, shoot) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const url = pathToFileURL(path.join(wide, `${dir}-${page}.html`)).href;
  await p.goto(url);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(100);
  const a = await p.evaluate(audit);
  const name = `wide.${dir}.${page}.${width}`;
  console.log(`${name}: cell ${a.cell}, ${a.columns} columns (${a.left.toFixed(1)} left, ${a.right.toFixed(1)} right), ${a.rows} rows, ${a.boxes} boxes, ${a.offGrid.length} off grid${a.scrollsSideways ? ', SCROLLS SIDEWAYS' : ''}`);
  for (const line of a.offGrid) console.log('   ' + line);
  offGrid += a.offGrid.length + (a.scrollsSideways ? 1 : 0);
  if (shoot && !auditOnly) {
    await p.screenshot({ path: path.join(outDir, name + '.png') });
    if (page === 'post') await p.screenshot({ path: path.join(outDir, name + '.full.png'), fullPage: true });
    await p.goto(url + '?grid');
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(outDir, name + '.grid.png') });
  }
  await ctx.close();
}
for (const dir of ['a', 'b', 'c']) {
  for (const page of ['home', 'post']) {
    for (const [width, height] of SHOTS) await run(dir, page, width, height, true);
    for (const width of [...EDGES[dir], ...SAME]) await run(dir, page, width, 900, false);
  }
}
await browser.close();
console.log(offGrid ? `FAIL  ${offGrid} boxes off the grid` : 'PASS  no box off the grid');
process.exit(offGrid ? 1 : 0);

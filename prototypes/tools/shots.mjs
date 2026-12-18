// Screenshot prototypes/index.html for the spec, and audit the grid.
// usage: node shots.mjs <prototypes dir> <output dir>      (needs playwright)
// The audit checks that every block-level box starts on a whole column and row, is a whole
// number of columns wide and a whole number of rows tall, measured from the top left of <body>.
// Exempt: anything clipped to nothing (.vh, and the skip link while it does not have focus).
// Widths: 320, 360, 768 and 1440 px, and the wide sheet of spec 1.2 at 1920 px (cell 10 x 22)
// and 2560 px (cell 15 x 33). Exits 1 if any box is off the grid.
import { chromium, firefox } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , protoDir, outDir] = process.argv;
if (!protoDir || !outDir) { console.error('usage: node shots.mjs <prototypes dir> <output dir>'); process.exit(2); }
let offGrid = 0;
const url = pathToFileURL(path.resolve(protoDir, 'index.html')).href;
const audit = `(() => {
  const body = document.body, o = body.getBoundingClientRect();
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(body).lineHeight), off = [], near = (v, u) => Math.abs(v / u - Math.round(v / u)) * u < 0.05;
  let n = 0;
  for (const el of body.querySelectorAll('*')) {
    const d = getComputedStyle(el).display;
    if (d === 'inline' || d === 'none' || d === 'contents' || el.closest('.vh') || el.matches('.vh, .skip-link:not(:focus), tr, thead, tbody, img')) continue;
    const r = el.getBoundingClientRect(); n++;
    const active = el.closest('.btn.is-active'); // a pressed button rests 1px down by design, with every box inside it
    if (!near(r.left - o.left, cw) || !near(r.top - o.top - (active ? 1 : 0), lh) || !near(r.height, lh) || !near(r.width, cw))
      off.push(el.tagName.toLowerCase() + '.' + el.className + ' x=' + (r.left - o.left).toFixed(2) + ' y=' + (r.top - o.top).toFixed(2) + ' w=' + r.width.toFixed(2) + ' h=' + r.height.toFixed(2));
  }
  return { cell: cw + ' x ' + lh, columns: o.width / cw, rows: o.height / lh, boxes: n, offGrid: off };
})()`;

async function shoot(browser, name, { width, grid = true, skip = false }) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  if (grid) await page.evaluate(() => { document.getElementById('grid').checked = true; });
  await page.waitForTimeout(150);
  if (skip) await page.keyboard.press('Tab'); // focus the skip link so the audit measures it shown
  const a = await page.evaluate(audit);
  await page.screenshot({ path: path.join(outDir, name + '.png'), fullPage: true });
  console.log(`${name}: cell ${a.cell}, ${a.columns} columns, ${a.rows} rows, ${a.boxes} boxes, ${a.offGrid.length} off grid`);
  for (const line of a.offGrid) console.log('   ' + line);
  offGrid += a.offGrid.length;
  await ctx.close();
}

const browser = await chromium.launch();
// the reference widths plus the smallest supported one, grid overlay on
for (const width of [320, 360, 768, 1440, 1920, 2560]) await shoot(browser, `proto.${width}.grid`, { width });
// the same page as a reader sees it
for (const width of [360, 1440]) await shoot(browser, `proto.${width}`, { width, grid: false });
// with the skip link focused: it must sit on the grid too
for (const width of [360, 1440]) await shoot(browser, `proto.${width}.skip-link`, { width, grid: true, skip: true });
await browser.close();
// Firefox, as a cross-engine check of the border technique
const ff = await firefox.launch();
for (const width of [360, 1440, 2560]) await shoot(ff, `proto.${width}.grid.firefox`, { width });
await ff.close();
console.log(offGrid ? `FAIL  ${offGrid} boxes off the grid` : 'PASS  no box off the grid');
process.exit(offGrid ? 1 : 0);

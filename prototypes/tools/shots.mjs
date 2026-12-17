// Screenshot prototypes/index.html for the spec and the checkpoint, and audit the grid.
// usage: node shots.mjs <prototypes dir> <output dir>      (needs playwright)
// The audit checks that every block-level box starts on a whole column and row and is a whole
// number of rows tall, measured from the top left of <body>.
import { chromium, firefox } from 'playwright';
import path from 'node:path';

const [, , protoDir, outDir] = process.argv;
const url = 'file://' + path.resolve(protoDir, 'index.html');
const FONTS = { inconsolata: 'f-inc', 'jetbrains-mono': 'f-jbm', 'one-mono': 'f-one' };
const ACCENTS = { amber: 'a-amber', cobalt: 'a-cobalt', coral: 'a-coral' };

const audit = `(() => {
  const body = document.body, o = body.getBoundingClientRect();
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(body).lineHeight), off = [], near = (v, u) => Math.abs(v / u - Math.round(v / u)) * u < 0.05;
  let n = 0;
  for (const el of body.querySelectorAll('*')) {
    const d = getComputedStyle(el).display;
    if (d === 'inline' || d === 'none' || d === 'contents' || el.closest('.vh') || el.matches('.vh, tr, thead, tbody, img')) continue;
    const r = el.getBoundingClientRect(); n++;
    const active = el.matches('.btn.is-active'); // pressed buttons rest 1px down by design
    if (!near(r.left - o.left, cw) || !near(r.top - o.top - (active ? 1 : 0), lh) || !near(r.height, lh))
      off.push(el.tagName.toLowerCase() + '.' + el.className + ' x=' + (r.left - o.left).toFixed(2) + ' y=' + (r.top - o.top).toFixed(2) + ' h=' + r.height.toFixed(2));
  }
  return { cell: cw + ' x ' + lh, columns: o.width / cw, rows: o.height / lh, boxes: n, offGrid: off };
})()`;

async function shoot(browser, name, { width, scheme, checks = [], clipHeight, dpr = 1 }) {
  const ctx = await browser.newContext({ viewport: { width, height: clipHeight || 900 }, deviceScaleFactor: dpr, colorScheme: scheme, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  for (const id of checks) await page.evaluate(i => { document.getElementById(i).checked = true; }, id);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const a = await page.evaluate(audit);
  await page.screenshot({ path: path.join(outDir, name + '.png'), fullPage: !clipHeight });
  console.log(`${name}: cell ${a.cell}, ${a.columns} columns, ${a.rows} rows, ${a.boxes} boxes, ${a.offGrid.length} off grid`);
  for (const line of a.offGrid) console.log('   ' + line);
  await ctx.close();
}

const browser = await chromium.launch();
// 1. the recommended system at the three reference widths, both themes, grid overlay on
for (const width of [360, 768, 1440])
  for (const scheme of ['dark', 'light'])
    await shoot(browser, `proto.${width}.${scheme}.grid`, { width, scheme, checks: ['grid'] });
// 2. checkpoint: each font, top of the page, no overlay
for (const [font, id] of Object.entries(FONTS)) {
  await shoot(browser, `font.${font}.1440.dark`, { width: 1440, scheme: 'dark', checks: [id], clipHeight: 1560 });
  await shoot(browser, `font.${font}.360.light`, { width: 360, scheme: 'light', checks: [id], clipHeight: 1560, dpr: 2 });
}
// 3. checkpoint: each accent, both themes
for (const [accent, id] of Object.entries(ACCENTS))
  for (const scheme of ['dark', 'light'])
    await shoot(browser, `accent.${accent}.${scheme}`, { width: 768, scheme, checks: [id], clipHeight: 2000 });
await browser.close();
// 4. the recommended system in Firefox, as a cross-engine check of the border technique
const ff = await firefox.launch();
await shoot(ff, 'proto.1440.dark.grid.firefox', { width: 1440, scheme: 'dark', checks: ['grid'] });
await shoot(ff, 'proto.360.light.grid.firefox', { width: 360, scheme: 'light', checks: ['grid'] });
await ff.close();

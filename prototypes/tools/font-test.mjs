// Screenshot prototypes/font-test.html in Chromium and Firefox at three pixel ratios and record
// where each test block sits, for tools/analyze-joins.py.
// usage: node font-test.mjs <prototypes dir> <output dir>      (needs playwright)
import { chromium, firefox } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , protoDir, outDir] = process.argv;
const url = 'file://' + path.resolve(protoDir, 'font-test.html');
export const collect = `(() => [...document.querySelectorAll('.ft')].flatMap(sec => {
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  sec.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(sec).lineHeight);
  return [...sec.querySelectorAll('pre[data-cols]')].map(pre => { const b = pre.getBoundingClientRect();
    return { font: sec.dataset.font, test: pre.dataset.test, cols: +pre.dataset.cols, rows: +pre.dataset.rows, x: b.x, y: b.y, cw, lh }; });
}))()`;

const results = [];
for (const [name, engine] of Object.entries({ chromium, firefox })) {
  const browser = await engine.launch();
  for (const dpr of [1, 1.5, 2]) {
    const ctx = await browser.newContext({ viewport: { width: 720, height: 900 }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(outDir, `font-test.${name}.${dpr}x.png`);
    await page.screenshot({ path: png, fullPage: true });
    for (const r of await page.evaluate(collect)) results.push({ ...r, engine: name, version: browser.version(), dpr, png: path.basename(png) });
    await ctx.close();
  }
  await browser.close();
}
fs.writeFileSync(path.join(outDir, 'font-test.geometry.json'), JSON.stringify(results, null, 1));
console.log(`${results.length} test blocks recorded`);

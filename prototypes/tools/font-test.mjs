// Screenshot prototypes/font-test.html in Chromium and Firefox at three device pixel ratios and
// record where each test block sits, for tools/analyze-joins.py.
// usage: node font-test.mjs <prototypes dir> <output dir>      (needs playwright)
import { chromium, firefox } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , protoDir, outDir] = process.argv;
const url = 'file://' + path.resolve(protoDir, 'font-test.html');
const collect = `(() => {
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  document.body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(document.body).lineHeight);
  return [...document.querySelectorAll('pre[data-test="lattice"], pre[data-test="art"]')].map(pre => { const b = pre.getBoundingClientRect();
    return { test: pre.dataset.test, name: pre.dataset.name || '', variant: (pre.closest('section').dataset.variant || ''),
             cols: +pre.dataset.cols || 0, rows: +pre.dataset.rows || 0, text: pre.textContent, x: b.x + scrollX, y: b.y + scrollY, cw, lh }; });
})()`;

const results = [];
for (const [name, engine] of Object.entries({ chromium, firefox })) {
  const browser = await engine.launch();
  for (const dpr of [1, 1.5, 2]) {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 900 }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(outDir, `font-test.${name}.${dpr}x.png`);
    await page.screenshot({ path: png, fullPage: true });
    for (const r of await page.evaluate(collect)) results.push({ ...r, engine: name, version: browser.version(), dpr, scale: dpr, png: path.basename(png) });
    await ctx.close();
  }
  await browser.close();
}
fs.writeFileSync(path.join(outDir, 'font-test.geometry.json'), JSON.stringify(results, null, 1));
console.log(`${results.length} test blocks recorded`);

// Screenshot prototypes/pointer-test.html for UL-23 and UL-30 (spec 6.5): the pointer effect
// frozen at its start, drawn five ways. Writes one screenshot per device pixel ratio and the geometry that
// pointer-ink.py needs to count the ink inside the pointer's radius.
// usage: node prototypes/tools/pointer-test.mjs <output dir>      (needs playwright)
import { chromium, firefox } from 'playwright';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const outDir = process.argv[2];
if (!outDir) { console.error('usage: node prototypes/tools/pointer-test.mjs <output dir>'); process.exit(2); }
const url = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'pointer-test.html')).href;
const RUNS = [['chromium', chromium, [1, 1.25, 1.5, 2]], ['firefox', firefox, [1, 1.5]]];
const geometry = {};
for (const [engine, type, ratios] of RUNS) {
  const browser = await type.launch();
  for (const dpr of ratios) {
    const ctx = await browser.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: dpr, colorScheme: 'dark', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    const name = `pointer-test.${engine}.${dpr}x`;
    geometry[name] = { dpr, blocks: await page.evaluate(() => [...document.querySelectorAll('pre[data-draw]')].map((pre) => {
      const r = pre.getBoundingClientRect();
      return { draw: pre.dataset.draw + (pre.classList.contains('plain') ? ', guard lifted' : ''), x: r.left + scrollX, y: r.top + scrollY };
    })) };
    await page.screenshot({ path: path.join(outDir, name + '.png'), fullPage: true });
    console.log(name);
    await ctx.close();
  }
  await browser.close();
}
writeFileSync(path.join(outDir, 'pointer-test.geometry.json'), JSON.stringify(geometry, null, 1) + '\n');

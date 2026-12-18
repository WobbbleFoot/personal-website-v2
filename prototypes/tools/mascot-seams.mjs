// Screenshot the owner's character (UL-31) at a list of device pixel ratios, with and without
// the seam guard of spec 6.1, and record where she is, for tools/mascot-seams.py.
// usage: node prototypes/tools/mascot-seams.mjs <output dir>      (needs playwright)
// Chromium and Firefox. Each size in the window that shows it: 360 px (30 x 13), 820 px
// (44 x 16), 1920 px (72 x 31) and 2560 px (72 x 31 at the 15 x 33 px cell). Ratios 1, 1.25,
// 1.5, 1.75 and 2; in Chromium also 2.625, 2.75, 3 and 3.5 for the two small sizes, which is
// where phones are. Writes mascot-seams.<engine>.<width>.<ratio>x.{guard,plain}.png and
// mascot-seams.geometry.json.
import { chromium, firefox } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const outDir = process.argv[2];
if (!outDir) { console.error('usage: node prototypes/tools/mascot-seams.mjs <output dir>'); process.exit(2); }
const url = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'mascot', 'home.html')).href;
const DESK = [1, 1.25, 1.5, 1.75, 2], PHONE = [2.625, 2.75, 3, 3.5];
const PLAN = { chromium: [[360, [...DESK, ...PHONE]], [820, [...DESK, ...PHONE]], [1920, DESK], [2560, DESK]], firefox: [[360, DESK], [820, DESK], [1920, DESK], [2560, DESK]] };
const TYPES = { chromium, firefox };
const runs = [];
for (const [engine, plan] of Object.entries(PLAN)) {
  const browser = await TYPES[engine].launch();
  for (const [width, ratios] of plan) for (const dpr of ratios) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: dpr, colorScheme: 'dark', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    const g = await page.evaluate(() => {
      const fig = [...document.querySelectorAll('.mascot > div')].find((d) => getComputedStyle(d).display !== 'none');
      const r = fig.getBoundingClientRect(), layers = [...fig.querySelectorAll('pre')];
      const lh = parseFloat(getComputedStyle(document.body).lineHeight);
      return { form: fig.className, x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, lh, cw: r.width / layers[0].textContent.split('\n')[0].length,
               layers: layers.map((p) => ({ name: p.className.replace('art ', ''), colour: getComputedStyle(p).color, text: p.textContent })), dpr: devicePixelRatio };
    });
    for (const variant of ['guard', 'plain']) {
      if (variant === 'plain') await page.addStyleTag({ content: '.mascot pre { text-shadow: none !important; }' });
      const png = `mascot-seams.${engine}.${width}.${dpr}x.${variant}.png`;
      await page.screenshot({ path: path.join(outDir, png), fullPage: true, clip: { x: g.x, y: g.y, width: g.width, height: g.height } });
      runs.push({ engine, width, dpr, variant, png, form: g.form, cw: g.cw, lh: g.lh, layers: g.layers });
    }
    await ctx.close();
  }
  await browser.close();
}
fs.writeFileSync(path.join(outDir, 'mascot-seams.geometry.json'), JSON.stringify(runs));
console.log(`${runs.length} screenshots`);

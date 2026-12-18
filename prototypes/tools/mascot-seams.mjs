// Screenshot the character (spec 6.9) at a list of device pixel ratios, with and without
// the seam guard of spec 6.1, and record where she is, for tools/mascot-seams.py.
// usage: node prototypes/tools/mascot-seams.mjs <output dir> [--engine <list>]
//        (needs playwright: `npm ci`, then `npx playwright install chromium firefox`)
// Each size in a window that shows it, at both cells:
//    360 x  800   small, 30 x 13
//    820 x  900   middle, 44 x 16
//   1920 x 1080   large, 72 x 31
//   2560 x 1440   large, at the 15 x 33 px cell
//   2560 x  900   middle, at the 15 x 33 px cell (a window under 39 rows keeps the middle size)
// Without --engine: Chromium and Firefox. Ratios 1, 1.25, 1.5, 1.75 and 2; in Chromium also
// 2.625, 2.75, 3 and 3.5 for the two windows under 1500 px, which is where phones are.
// Writes mascot-seams.<engine>.<window>.<ratio>x.{guard,plain}.png and mascot-seams.geometry.json.
// --engine <list>: only these engines, a comma-separated list of chromium, firefox and webkit
//   (for webkit: `npx playwright install webkit`). WebKit runs at ratios 1, 2 and 3 (Mac
//   displays and iPhone) and is recorded as playwright-webkit, as font-test.mjs records it.
//   The geometry then goes to mascot-seams.geometry.<list>.json, so a run of one engine does
//   not overwrite another's; mascot-seams.py reads every geometry file in the directory.
// Exits 2 on wrong usage, 3 if an engine does not start.
import { chromium, firefox, webkit } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = 'usage: node prototypes/tools/mascot-seams.mjs <output dir> [--engine <list>]\n       <list>: chromium, firefox, webkit, separated by commas';
const args = process.argv.slice(2);
const at = args.indexOf('--engine');
const named = at >= 0 ? args.splice(at, 2)[1] : null;
const outDir = args[0];
const TYPES = { chromium, firefox, webkit };
const RECORDED_AS = { chromium: 'chromium', firefox: 'firefox', webkit: 'playwright-webkit' };
const engines = named ? named.split(',') : ['chromium', 'firefox'];
if (!outDir || args.length !== 1 || (at >= 0 && !named) || engines.some((e) => !TYPES[e])) { console.error(USAGE); process.exit(2); }
const url = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'wide', 'c-home.html')).href;
const DESK = [1, 1.25, 1.5, 1.75, 2], PHONE = [2.625, 2.75, 3, 3.5], MAC = [1, 2, 3];
// [width, height, the size that window must show]
const WINDOWS = [[360, 800, 'mascot-s'], [820, 900, 'mascot-m'], [1920, 1080, 'mascot-l'], [2560, 1440, 'mascot-l'], [2560, 900, 'mascot-m']];
const ratios = (engine, width) => (engine === 'webkit' ? MAC : engine === 'chromium' && width < 1500 ? [...DESK, ...PHONE] : DESK);
fs.mkdirSync(outDir, { recursive: true });
const runs = [];
for (const engine of engines) {
  let browser;
  try { browser = await TYPES[engine].launch(); }
  catch { console.error(`${engine} did not start. Install it with \`npx playwright install ${engine}\`.`); process.exit(3); }
  for (const [width, height, want] of WINDOWS) for (const dpr of ratios(engine, width)) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, colorScheme: 'dark', reducedMotion: 'reduce' });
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
    if (g.form !== want) { console.error(`${engine} ${width} x ${height}: the page shows ${g.form}, this window is here to measure ${want}`); await browser.close(); process.exit(1); }
    if (Math.abs(g.dpr - dpr) > 0.001) console.error(`warning: ${engine} gave a device pixel ratio of ${g.dpr}, not the ${dpr} asked for`);
    for (const variant of ['guard', 'plain']) {
      if (variant === 'plain') await page.addStyleTag({ content: '.mascot pre { text-shadow: none !important; }' });
      const png = `mascot-seams.${RECORDED_AS[engine]}.${width}x${height}.${dpr}x.${variant}.png`;
      await page.screenshot({ path: path.join(outDir, png), fullPage: true, clip: { x: g.x, y: g.y, width: g.width, height: g.height } });
      runs.push({ engine: RECORDED_AS[engine], width, height, dpr: g.dpr, variant, png, form: g.form, cw: g.cw, lh: g.lh, layers: g.layers });
    }
    await ctx.close();
  }
  await browser.close();
}
fs.writeFileSync(path.join(outDir, named ? `mascot-seams.geometry.${engines.join('-')}.json` : 'mascot-seams.geometry.json'), JSON.stringify(runs));
console.log(`${runs.length} screenshots`);

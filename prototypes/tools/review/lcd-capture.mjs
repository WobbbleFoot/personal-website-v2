// Her figure with subpixel (LCD) text rendering forced on in Chromium, as Windows draws text, in the
// format mascot-seams.py reads (UL-37). Linux only: it works through fontconfig (fonts-lcd.conf).
// usage: node prototypes/tools/review/lcd-capture.mjs <out dir> lcd      (leave out "lcd" for a control run)
//        then: python prototypes/tools/mascot-seams.py <out dir> [--margin 5]
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [, , outDir, lcd] = process.argv; fs.mkdirSync(outDir, { recursive: true });
const url = pathToFileURL(path.resolve(here, '..', '..', 'wide', 'c-home.html')).href;
const b = await chromium.launch(lcd === 'lcd' ? { args: ['--enable-lcd-text', '--enable-font-antialiasing'], env: { ...process.env, FONTCONFIG_FILE: path.join(here, 'fonts-lcd.conf') } } : {});
const runs = [];
for (const [width, height] of [[360, 800], [820, 900], [1920, 1080]]) for (const dpr of [1, 1.25, 1.5, 2, 2.625]) {
  const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, colorScheme: 'dark', reducedMotion: 'reduce' });
  const page = await ctx.newPage(); await page.goto(url); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100);
  const g = await page.evaluate(() => { const fig = [...document.querySelectorAll('.mascot > div')].find((d) => getComputedStyle(d).display !== 'none'); const r = fig.getBoundingClientRect(), layers = [...fig.querySelectorAll('pre')]; const lh = parseFloat(getComputedStyle(document.body).lineHeight);
    return { form: fig.className, x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, lh, cw: r.width / layers[0].textContent.split('\n')[0].length, layers: layers.map((p) => ({ name: p.className.replace('art ', ''), colour: getComputedStyle(p).color, text: p.textContent })), dpr: devicePixelRatio }; });
  for (const variant of ['guard', 'plain']) { if (variant === 'plain') await page.addStyleTag({ content: '.mascot pre { text-shadow: none !important; }' });
    const png = `mascot-seams.chromium.${width}x${height}.${dpr}x.${variant}.png`;
    await page.screenshot({ path: path.join(outDir, png), fullPage: true, clip: { x: g.x, y: g.y, width: g.width, height: g.height } });
    runs.push({ engine: 'chromium', width, height, dpr: g.dpr, variant, png, form: g.form, cw: g.cw, lh: g.lh, layers: g.layers }); }
  await ctx.close(); }
await b.close(); fs.writeFileSync(path.join(outDir, 'mascot-seams.geometry.json'), JSON.stringify(runs)); console.log(runs.length, 'screenshots', lcd || 'grey');

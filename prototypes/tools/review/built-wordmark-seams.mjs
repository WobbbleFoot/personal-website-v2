// The built home page's wordmark at each device pixel ratio of UL-13, with and without the seam
// guard, in the geometry format tools/mascot-seams.py reads (one layer: the wordmark).
// usage: node prototypes/tools/review/built-wordmark-seams.mjs <base url of a served build> <out dir> <dir for the screenshots to keep>
//        then: python prototypes/tools/mascot-seams.py <out dir>   (its table says "character": here the one layer is the wordmark)
import { chromium, firefox } from 'playwright';
import fs from 'node:fs'; import path from 'node:path';
const [, , base, outDir, keepDir] = process.argv; fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(keepDir, { recursive: true });
const DESK = [1, 1.25, 1.5, 1.75, 2], PHONE = [2.625, 2.75, 3, 3.5];
const WINDOWS = [[360, 800, 'narrow'], [1440, 900, 'wide'], [1920, 1080, 'xl'], [2560, 1440, 'xl']];
const runs = [];
for (const [engine, type] of [['chromium', chromium], ['firefox', firefox]]) {
  const b = await type.launch();
  for (const [width, height, form] of WINDOWS) for (const dpr of (engine === 'chromium' && width < 1500 ? [...DESK, ...PHONE] : DESK)) {
    const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, colorScheme: 'dark', reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(base.replace(/\/$/, '') + '/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const g = await p.evaluate(() => { const e = [...document.querySelectorAll('pre[data-hero]')].find((x) => getComputedStyle(x).display !== 'none'); const r = e.getBoundingClientRect(); const rows = e.textContent.replace(/^\n/, '').replace(/\n$/, '').split('\n'); const w = Math.max(...rows.map((x) => x.length));
      return { cls: e.className, x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, lh: parseFloat(getComputedStyle(document.body).lineHeight), rows: rows.map((x) => x.padEnd(w, ' ')), colour: getComputedStyle(e).color, shadow: getComputedStyle(e).textShadow !== 'none', dpr: devicePixelRatio }; });
    const cw = g.lh * 10 / 22;
    for (const variant of ['guard', 'plain']) {
      if (variant === 'plain') await p.addStyleTag({ content: 'pre[data-hero] { text-shadow: none !important; }' });
      const png = `built-wordmark.${engine}.${width}x${height}.${dpr}x.${variant}.png`;
      await p.screenshot({ path: path.join(outDir, png), fullPage: true, clip: { x: g.x, y: g.y, width: g.rows[0].length * cw, height: g.rows.length * g.lh } });
      if (variant === 'guard' && width === 1440) fs.copyFileSync(path.join(outDir, png), path.join(keepDir, `built-wordmark.${engine}.${dpr}x.png`));
      runs.push({ engine, width, height, dpr: g.dpr, variant, png, form: 'mascot-' + form, cw, lh: g.lh, layers: [{ name: 'wordmark', colour: g.colour, text: g.rows.join('\n') }], guard: g.shadow });
    }
    await ctx.close();
  }
  await b.close();
}
fs.writeFileSync(path.join(outDir, 'mascot-seams.geometry.json'), JSON.stringify(runs));
console.log(runs.length, 'screenshots; the guard is on in the page as built:', runs.filter((r) => r.variant === 'guard').every((r) => r.guard));

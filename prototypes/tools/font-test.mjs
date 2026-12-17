// Screenshot prototypes/font-test.html at a list of device pixel ratios and record where each
// test block sits, for tools/analyze-joins.py.
// usage: node font-test.mjs <prototypes dir> <output dir> [--forced-colors | --engine <list>]
//        (needs playwright: run `npm ci` in the repo root, then `npx playwright install chromium firefox`)
// With no option: Chromium and Firefox, into font-test.geometry.json.
// --engine <list>: only these engines, a comma-separated list of chromium, firefox and webkit
//   (for webkit: `npx playwright install webkit`). Each engine named this way writes its own
//   font-test.geometry.<engine>.json, so a run adds to a directory without replacing the others.
//   Playwright's WebKit is recorded as playwright-webkit: font-test-webkit.py, which drives
//   WebKitGTK, already records its runs as webkit.
// --forced-colors: Chromium only, with forced colours on (spec 3.4), into font-test.geometry.forced.json.
// Exits 2 on wrong usage, 3 when an engine does not start or does not give the ratio asked for.
import { chromium, firefox, webkit } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Whole-number ratios, the fractional desktop ratios (Windows 125, 150 and 175 % scaling), and in
// Chromium the common phone ratios (2.625 and 2.75: Pixel; 3: iPhone and Galaxy; 3.5: Galaxy).
const RATIOS = {
  chromium: [1, 1.25, 1.5, 1.75, 2, 2.625, 2.75, 3, 3.5],
  firefox: [1, 1.25, 1.5, 1.75, 2],
  webkit: [1, 2, 3], // Mac displays (1 and 2) and iPhone (2 and 3)
};
const TYPES = { chromium, firefox, webkit };
const RECORDED_AS = { chromium: 'chromium', firefox: 'firefox', webkit: 'playwright-webkit' };
const USAGE = 'usage: node font-test.mjs <prototypes dir> <output dir> [--forced-colors | --engine <list>]\n' +
  '       <list>: chromium, firefox, webkit, separated by commas';
const FORCED_RATIOS = [1, 1.25, 1.5, 1.75, 2];

const args = process.argv.slice(2);
const forced = args.includes('--forced-colors');
let engines = null;
const at = args.indexOf('--engine');
if (at >= 0) engines = (args.splice(at, 2)[1] || '').split(',').filter(Boolean);
const [protoDir, outDir] = args.filter(a => !a.startsWith('--'));
if (!protoDir || !outDir || args.some(a => a.startsWith('--') && a !== '--forced-colors') ||
    (engines && (forced || !engines.length || engines.some(e => !TYPES[e])))) {
  console.error(USAGE);
  process.exit(2);
}
const url = pathToFileURL(path.resolve(protoDir, 'font-test.html')).href;
const collect = `(() => {
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  document.body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(document.body).lineHeight);
  const ink = getComputedStyle(document.querySelector('pre[data-test="art"]')).color;
  return [...document.querySelectorAll('pre[data-test="lattice"], pre[data-test="art"]')].map(pre => { const b = pre.getBoundingClientRect();
    return { test: pre.dataset.test, name: pre.dataset.name || '', variant: (pre.closest('section').dataset.variant || ''),
             cols: +pre.dataset.cols || 0, rows: +pre.dataset.rows || 0, text: pre.textContent, x: b.x + scrollX, y: b.y + scrollY, cw, lh,
             measuredDpr: devicePixelRatio, shadow: getComputedStyle(pre).textShadow === 'none' ? 'none' : 'kept', ink }; });
})()`;

const results = [];
const plan = forced ? { chromium: FORCED_RATIOS }
  : Object.fromEntries((engines || ['chromium', 'firefox']).map(e => [e, RATIOS[e]]));
for (const [name, ratios] of Object.entries(plan)) {
  let browser;
  try { browser = await TYPES[name].launch(); }
  catch { console.error(`${name} did not start. Install it with \`npx playwright install ${name}\`; on Linux it may also need system libraries (\`npx playwright install-deps ${name}\`).`); process.exit(3); }
  for (const dpr of ratios) {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 900 }, deviceScaleFactor: dpr, ...(forced ? { forcedColors: 'active' } : {}) });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(outDir, `font-test.${name}${forced ? '.forced' : ''}.${dpr}x.png`);
    await page.screenshot({ path: png, fullPage: true });
    for (const r of await page.evaluate(collect)) {
      if (Math.abs(r.measuredDpr - dpr) > 0.001) { console.error(`${name}: asked for ratio ${dpr}, the page reports ${r.measuredDpr}`); process.exit(3); }
      results.push({ ...r, engine: RECORDED_AS[name] + (forced ? '-forced' : ''), version: browser.version(), dpr, scale: dpr, png: path.basename(png) });
    }
    await ctx.close();
  }
  await browser.close();
}
const write = (file, rows) => fs.writeFileSync(path.join(outDir, file), JSON.stringify(rows, null, 1));
if (forced) write('font-test.geometry.forced.json', results);
else if (!engines) write('font-test.geometry.json', results);
else for (const e of engines) write(`font-test.geometry.${RECORDED_AS[e]}.json`, results.filter(r => r.engine === RECORDED_AS[e]));
console.log(`${results.length} test blocks recorded`);

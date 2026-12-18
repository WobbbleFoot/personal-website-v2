// Screenshot the home page with the owner's character (UL-31) and audit it.
// usage: node prototypes/tools/mascot-shots.mjs <output dir> [--audit-only] [--engine chromium|firefox]
//        (needs playwright: `npm ci`, then `npx playwright install chromium firefox`)
// Screenshots, Chromium: the page as a reader first sees it at 360 x 800, 1440 x 900, 1920 x 1080
// and 2560 x 1440, the whole page at each, and the figure alone; the first screen again in the
// three other colourings that were tried (?tone=site, ?tone=d3, ?tone=grey).
// Audit at 320, 360, 459, 460, 768, 819, 820, 1440, 1499, 1500, 1920, 2239, 2240 and 2560 px:
//   grid     every block-level box starts on a whole column and row and is whole columns wide
//            and whole rows tall;
//   size     exactly one of the three sizes shows, and it is the one for the width;
//   layers   its nine layers have one box: the same column, row, width and height;
//   rule     she stands on a rule: the row under her last row is a titled rule or the footer's
//            rule, and that rule spans her width;
//   fits     she lies inside the page's column and the page does not scroll sideways.
// Exits 1 if any check fails, 2 on wrong usage, 3 if the engine does not start.
import { chromium, firefox } from 'playwright';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = 'usage: node prototypes/tools/mascot-shots.mjs <output dir> [--audit-only] [--engine chromium|firefox]';
const args = process.argv.slice(2);
const auditOnly = args.includes('--audit-only');
const at = args.indexOf('--engine');
const engine = at >= 0 ? args.splice(at, 2)[1] : 'chromium';
const outDir = args.find((a) => !a.startsWith('--'));
const ENGINES = { chromium, firefox };
if (!outDir || !ENGINES[engine] || args.some((a) => a.startsWith('--') && a !== '--audit-only')) { console.error(USAGE); process.exit(2); }
const url = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'mascot', 'home.html')).href;

const audit = `(() => {
  const body = document.body, o = body.getBoundingClientRect(), de = document.documentElement;
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(20); probe.style.cssText = 'position:absolute;visibility:hidden';
  body.append(probe); const cw = probe.getBoundingClientRect().width / 20; probe.remove();
  const lh = parseFloat(getComputedStyle(body).lineHeight), bad = [], near = (v, u) => Math.abs(v / u - Math.round(v / u)) * u < 0.05;
  const name = (el) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ').join('.') : '');
  let n = 0;
  for (const el of body.querySelectorAll('*')) {
    const d = getComputedStyle(el).display;
    if (d === 'inline' || d === 'none' || d === 'contents' || el.closest('.vh') || el.matches('.vh, .skip-link:not(:focus), tr, thead, tbody, img, script')) continue;
    if (el.closest('.mascot') && getComputedStyle(el.closest('.mascot > div') || el).display === 'none') continue;
    const r = el.getBoundingClientRect(); n++;
    if (!near(r.left - o.left, cw) || !near(r.top - o.top, lh) || !near(r.height, lh) || !near(r.width, cw))
      bad.push('grid: ' + name(el) + ' x=' + (r.left - o.left).toFixed(2) + ' y=' + (r.top - o.top).toFixed(2) + ' w=' + r.width.toFixed(2) + ' h=' + r.height.toFixed(2));
  }
  const columns = o.width / cw;
  const shown = [...document.querySelectorAll('.mascot > div')].filter((d) => getComputedStyle(d).display !== 'none');
  const want = columns >= 146 ? 'mascot-l' : columns >= 44 ? 'mascot-m' : 'mascot-s';
  if (shown.length !== 1 || shown[0].className !== want) bad.push('size: ' + shown.map((d) => d.className).join(', ') + ' shown at ' + columns + ' columns, expected ' + want);
  let fig = null;
  if (shown.length === 1) {
    const f = shown[0], r = f.getBoundingClientRect();
    fig = { x: (r.left - o.left) / cw, y: (r.top - o.top) / lh, w: r.width / cw, h: r.height / lh };
    for (const pre of f.querySelectorAll('pre')) { const q = pre.getBoundingClientRect();
      if (Math.abs(q.left - r.left) > 0.05 || Math.abs(q.top - r.top) > 0.05 || Math.abs(q.width - r.width) > 0.05 || Math.abs(q.height - r.height) > 0.05) bad.push('layers: ' + pre.className + ' does not share the box of the figure'); }
    if (fig.x < -0.01 || fig.x + fig.w > columns + 0.01) bad.push('fits: the figure runs from column ' + fig.x + ' to ' + (fig.x + fig.w) + ' of ' + columns);
    // the rule she stands on: a titled rule or the footer's rule whose top is her bottom
    const rules = [...document.querySelectorAll('main .rule-title, footer > hr')].map((el) => ({ el, r: el.getBoundingClientRect() }));
    const under = rules.find(({ r: q }) => Math.abs(q.top - r.bottom) < 0.05 && q.left <= r.left + 0.05 && q.right >= r.right - 0.05);
    if (!under) bad.push('rule: no rule lies under her last row across her width (her last row ends at row ' + (fig.y + fig.h) + ')');
    else fig.on = under.el.textContent.trim() || 'the footer';
  }
  if (de.scrollWidth > de.clientWidth) bad.push('fits: the page scrolls sideways');
  return { cell: cw + ' x ' + lh, columns, rows: o.height / lh, boxes: n, bad, fig };
})()`;

const SHOTS = [[360, 800], [1440, 900], [1920, 1080], [2560, 1440]];
const WIDTHS = [320, 459, 460, 768, 819, 820, 1499, 1500, 2239, 2240];
let failed = 0;
let browser;
try { browser = await ENGINES[engine].launch(); }
catch { console.error(`${engine} did not start. Install it with \`npx playwright install ${engine}\`.`); process.exit(3); }
const tag = engine === 'chromium' ? '' : `.${engine}`;

async function run(width, height, shoot) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(url);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(100);
  const a = await p.evaluate(audit);
  const f = a.fig;
  console.log(`mascot.home.${width}${tag}: cell ${a.cell}, ${a.columns} columns, ${a.rows} rows, ${a.boxes} boxes; ` + (f ? `figure ${f.w} x ${f.h} at column ${f.x}, rows ${f.y} to ${f.y + f.h - 1}, on the rule of ${f.on || '?'}; ` : '') + `${a.bad.length} failed`);
  for (const line of a.bad) console.log('   ' + line);
  failed += a.bad.length;
  if (shoot && !auditOnly) {
    for (const [tone, query] of [['', ''], ['.site', '?tone=site'], ['.d3', '?tone=d3'], ['.grey', '?tone=grey']]) {
      if (query) { await p.goto(url + query); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100); }
      const name = `mascot.home.${width}${tone}${tag}`;
      await p.screenshot({ path: path.join(outDir, name + '.png') });
      if (engine === 'chromium' && !tone) {
        await p.screenshot({ path: path.join(outDir, name + '.full.png'), fullPage: true });
        const r = await p.evaluate(() => { const el = [...document.querySelectorAll('.mascot > div')].find((d) => getComputedStyle(d).display !== 'none'); const q = el.getBoundingClientRect(); return { x: q.x + scrollX, y: q.y + scrollY, width: q.width, height: q.height }; });
        await p.screenshot({ path: path.join(outDir, `mascot.figure.${width}.png`), fullPage: true, clip: r });
        await p.goto(url + '?grid'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
        await p.screenshot({ path: path.join(outDir, name + '.grid.png'), fullPage: true });
      }
    }
  }
  await ctx.close();
}
for (const [width, height] of SHOTS) await run(width, height, engine === 'chromium' || width === 1920);
for (const width of WIDTHS) await run(width, 900, false);
await browser.close();
console.log(failed ? `FAIL  ${failed} checks failed (${engine})` : `PASS  ${engine}: on the grid, one size shown, on a rule, at every width`);
process.exit(failed ? 1 : 0);

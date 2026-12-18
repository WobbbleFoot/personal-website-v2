// Screenshot the home page prototype with the character's band (spec 6.9, 7.1) and audit it.
// usage: node prototypes/tools/mascot-shots.mjs <output dir> [--audit-only] [--engine chromium|firefox]
//        (needs playwright: `npm ci`, then `npx playwright install chromium firefox`)
// Screenshots, Chromium: the page as a reader first sees it at 360 x 800, 1440 x 900, 1920 x 1080
// and 2560 x 1440, the whole page at each, the same with the grid overlay, and the figure alone;
// and the first screen of a short window, 1536 x 730.
// With --engine firefox: the first screen at each of the five, named *.firefox.png.
// Audit at 320, 360, 519, 520, 600, 749, 750, 768, 1440, 1499, 1500, 1920, 2239, 2240 and 2560 px,
// and on the sheet at the window heights each side of 39 rows (1920 x 857 and 858, 2560 x 1286
// and 1287):
//   grid     every block-level box starts on a whole column and row and is whole columns wide
//            and whole rows tall;
//   size     exactly one of the three sizes shows, and it is the one for the width, and on
//            the sheet for the window's height: large from 39 rows, middle below;
//   layers   its nine layers have one box: the same column, row, width and height;
//   rule     she stands on the band's rule: it is one row, it is the row under her last row,
//            and it runs across the page;
//   place    she starts at column 0 below 73 columns, and from 73 columns she ends on the
//            page's last column;
//   quote    it starts at column 0 at every width. Below 73 columns it is under her: two
//            rows under her last row, four rows, a blank row and the name. From 73 columns
//            it is at her left: five rows under her first row, the same six rows, its text
//            ending two columns or more before her. On the sheet it is in the left column:
//            two rows, a blank row and the name, 14 rows under the first row of the large
//            size and 6 under that of the middle size;
//   band     the band starts one row under the tagline and the first section two rows under
//            the band's rule; on the sheet the four sections stand two by two;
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
const url = pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'wide', 'c-home.html')).href;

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
  const want = columns >= 146 ? (innerHeight / lh >= 39 ? 'mascot-l' : 'mascot-m') : columns >= 50 ? 'mascot-m' : 'mascot-s';
  if (shown.length !== 1 || shown[0].className !== want) bad.push('size: ' + shown.map((d) => d.className).join(', ') + ' shown at ' + columns + ' columns, expected ' + want);
  let fig = null;
  if (shown.length === 1) {
    const f = shown[0], r = f.getBoundingClientRect();
    fig = { x: (r.left - o.left) / cw, y: (r.top - o.top) / lh, w: r.width / cw, h: r.height / lh };
    for (const pre of f.querySelectorAll('pre')) { const q = pre.getBoundingClientRect();
      if (Math.abs(q.left - r.left) > 0.05 || Math.abs(q.top - r.top) > 0.05 || Math.abs(q.width - r.width) > 0.05 || Math.abs(q.height - r.height) > 0.05) bad.push('layers: ' + pre.className + ' does not share the box of the figure'); }
    if (fig.x < -0.01 || fig.x + fig.w > columns + 0.01) bad.push('fits: the figure runs from column ' + fig.x + ' to ' + (fig.x + fig.w) + ' of ' + columns);
    // the rule she stands on: the band's own, one row, under her last row, across the page
    const band = document.querySelector('.band'), br = band.getBoundingClientRect(), rule = getComputedStyle(band, '::after');
    const quote = band.querySelector('.quote'), qr = quote.getBoundingClientRect();
    const mode = columns >= 146 ? 'left column' : columns >= 73 ? 'left' : 'under';
    if (rule.content === 'none' || Math.abs(parseFloat(rule.height) - lh) > 0.05 || Math.abs(parseFloat(rule.width) - br.width) > 0.05) bad.push('rule: the band has no rule of one row across the page (' + rule.height + ' x ' + rule.width + ')');
    const ruleTop = mode === 'under' ? qr.top - 2 * lh : br.bottom - lh;
    if (Math.abs(ruleTop - r.bottom) > 0.05) bad.push('rule: the rule is not the row under her last row (rule row ' + (ruleTop - o.top) / lh + ', her last row ends at ' + (fig.y + fig.h) + ')');
    if (Math.abs(br.width - o.width) > 0.05) bad.push('rule: the band is ' + br.width / cw + ' columns, the page ' + columns);
    if (mode === 'under' && Math.abs(br.bottom - qr.bottom) > 0.05) bad.push('rule: the band does not end with the quote');
    // her place: column 0 below 73 columns; from 73 she ends on the page's last column
    const place = mode === 'under' ? 0 : columns - fig.w;
    if (Math.abs(fig.x - place) > 0.01) bad.push('place: she starts at column ' + fig.x + ', expected ' + place);
    // the quote: under her below 73 columns, at her left from 73, in the left column on the sheet
    const halves = [...quote.querySelectorAll('p:first-child > span')].map((e) => e.getBoundingClientRect()), who = quote.querySelector('p + p').getBoundingClientRect();
    const lines = [...quote.querySelectorAll('span > span')].map((e) => e.getBoundingClientRect());
    const col = (v) => (v - o.left) / cw, row = (v) => (v - o.top) / lh;
    const rows = mode === 'left column' ? 4 : 6, at = 0;
    const down = mode === 'under' ? fig.h + 2 : mode === 'left' ? 5 : fig.h > 20 ? 14 : 6;
    // on the sheet a half of the sentence is one row and its two parts are inline; below it each part is a row
    if ((rows === 6 && lines.some((l) => Math.abs(l.height - lh) > 0.05)) || halves.some((h) => Math.abs(h.height - (rows === 4 ? 1 : 2) * lh) > 0.05)) bad.push('quote: its rows are not ' + (rows - 2) + ' rows');
    if (Math.abs(qr.height / lh - rows) > 0.01) bad.push('quote: ' + qr.height / lh + ' rows, expected ' + rows);
    if (Math.abs(col(qr.left) - at) > 0.01) bad.push('quote: it starts at column ' + col(qr.left) + ', expected ' + at);
    if (Math.abs(qr.top - (r.top + down * lh)) > 0.05) bad.push('quote: it starts at row ' + row(qr.top) + ', expected ' + (fig.y + down));
    const text = Math.max(...lines.map((l) => l.right), who.right);
    if (text > o.right + 0.05) bad.push('quote: its text runs past the page, to column ' + col(text));
    if (mode !== 'under' && (text > r.left - 2 * cw + 0.05 || qr.bottom > r.bottom + 0.05)) bad.push('quote: it is not beside her, two columns clear: its text ends at column ' + col(text) + ', she starts at ' + fig.x);
    fig.quote = { y: row(qr.top), h: qr.height / lh, cols: at + ' to ' + (col(text) - 1) };
    fig.rule = row(ruleTop); fig.mode = mode;
    // the band's place: one row under the tagline, and the first section two rows under the rule
    const tag = document.querySelector('.hero > p').getBoundingClientRect(), secs = [...document.querySelectorAll('main > section:not(.hero)')].map((el) => el.getBoundingClientRect());
    if (Math.abs(br.top - tag.bottom - lh) > 0.05) bad.push('band: it starts ' + (br.top - tag.bottom) / lh + ' rows under the tagline');
    if (Math.abs(secs[0].top - br.bottom - 2 * lh) > 0.05) bad.push('band: the first section starts ' + (secs[0].top - br.bottom) / lh + ' rows under the band');
    if (columns >= 146 && !(secs.length === 4 && secs[0].top === secs[1].top && secs[2].top === secs[3].top && Math.abs(secs[0].left - o.left) < 0.05 && Math.abs(secs[1].left - o.left - 74 * cw) < 0.05 && Math.abs(secs[2].left - o.left) < 0.05 && Math.abs(secs[3].left - o.left - 74 * cw) < 0.05)) bad.push('band: the four sections do not stand two by two on the sheet');
    fig.band = { y: (br.top - o.top) / lh, h: br.height / lh }; fig.first = (secs[0].top - o.top) / lh; fig.tag = (tag.top - o.top) / lh;
  }
  if (de.scrollWidth > de.clientWidth) bad.push('fits: the page scrolls sideways');
  return { cell: cw + ' x ' + lh, columns, rows: o.height / lh, boxes: n, bad, fig };
})()`;

const SHOTS = [[360, 800], [1440, 900], [1920, 1080], [2560, 1440]];
const WIDTHS = [320, 519, 520, 600, 749, 750, 768, 1499, 1500, 2239, 2240];
let failed = 0;
let browser;
try { browser = await ENGINES[engine].launch(); }
catch { console.error(`${engine} did not start. Install it with \`npx playwright install ${engine}\`.`); process.exit(3); }
const tag = engine === 'chromium' ? '' : `.${engine}`;

async function run(width, height, shoot, suffix = '', firstScreenOnly = false) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(url);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(100);
  const a = await p.evaluate(audit);
  const f = a.fig;
  console.log(`mascot.home.${width}${suffix}${tag}: cell ${a.cell}, ${a.columns} columns, ${a.rows} rows, ${a.boxes} boxes; ` + (f ? `tagline row ${f.tag}; band rows ${f.band.y} to ${f.band.y + f.band.h - 1}; figure ${f.w} x ${f.h} at column ${f.x}, rows ${f.y} to ${f.y + f.h - 1}; rule row ${f.rule}; quote ${f.mode === 'under' ? 'under her' : 'at her left' + (f.mode === 'left column' ? ', in the left column' : '')}, rows ${f.quote.y} to ${f.quote.y + f.quote.h - 1}, columns ${f.quote.cols}; first section row ${f.first}; ${(height / parseFloat(a.cell.split(' x ')[1])).toFixed(1)} rows on a screen of ${height} px; ` : '') + `${a.bad.length} failed`);
  for (const line of a.bad) console.log('   ' + line);
  failed += a.bad.length;
  if (shoot && !auditOnly) {
    const name = `mascot.home.${width}${suffix}${tag}`;
    await p.screenshot({ path: path.join(outDir, name + '.png') });
    if (engine === 'chromium' && !firstScreenOnly) {
      await p.screenshot({ path: path.join(outDir, name + '.full.png'), fullPage: true });
      const r = await p.evaluate(() => { const el = [...document.querySelectorAll('.mascot > div')].find((d) => getComputedStyle(d).display !== 'none'); const q = el.getBoundingClientRect(); return { x: q.x + scrollX, y: q.y + scrollY, width: q.width, height: q.height }; });
      await p.screenshot({ path: path.join(outDir, `mascot.figure.${width}.png`), fullPage: true, clip: r });
      await p.goto(url + '?grid'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
      await p.screenshot({ path: path.join(outDir, name + '.grid.png'), fullPage: true });
    }
  }
  await ctx.close();
}
for (const [width, height] of SHOTS) await run(width, height, true);
for (const width of WIDTHS) await run(width, 900, false);
for (const [width, height] of [[1920, 857], [1920, 858], [2560, 1286], [2560, 1287]]) await run(width, height, false, `x${height}`);
await run(1536, 730, true, 'x730', true);
await browser.close();
console.log(failed ? `FAIL  ${failed} checks failed (${engine})` : `PASS  ${engine}: on the grid, one size shown, on her rule, in her place, the quote in its place, at every width`);
process.exit(failed ? 1 : 0);

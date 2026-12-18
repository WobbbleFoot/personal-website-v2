// Screenshot the prototype pages of the wide-screen layout (spec 1.2) and audit each of them.
// usage: node prototypes/tools/wide-shots.mjs <output dir> [--audit-only] [--engine chromium|firefox]
//        (needs playwright: `npm ci`, then `npx playwright install chromium firefox`)
// Screenshots, Chromium: each page at 1920 x 1080 and 2560 x 1440 as a reader first sees it, the
// same with the grid overlay, and each post whole. With --engine firefox: the home page and the
// first post at 1920 x 1080 only, named *.firefox.png.
// Audit, at 1920 and 2560 px, one pixel below and at each breakpoint (1499, 1500, 2239, 2240),
// and at 320, 360, 768 and 1440 px, where the wide layout must change nothing:
//   grid      every block-level box starts on a whole column and row and is whole columns wide
//             and whole rows tall (the audit of shots.mjs, plus the width);
//   sheet     the page is as many columns wide as spec 1.2 says, with a gutter of at least one
//             character each side, and does not scroll sideways;
//   columns   from 1500 px every child of a post's article is in the left column (from column 0,
//             at most 72 wide) or the right one (from column 74, exactly 72 wide), and no two
//             of them overlap;
//   sections  from 1500 px every h2 after the first starts below everything before it, with two
//             blank rows above its text;
//   contents  the contents block scrolls away with the page: 600 px down, it has moved 600 px.
// Exits 1 if any check fails, 2 on wrong usage, 3 if the engine does not start.
import { chromium, firefox } from 'playwright';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = 'usage: node prototypes/tools/wide-shots.mjs <output dir> [--audit-only] [--engine chromium|firefox]';
const args = process.argv.slice(2);
const auditOnly = args.includes('--audit-only');
const at = args.indexOf('--engine');
const engine = at >= 0 ? args.splice(at, 2)[1] : 'chromium';
const outDir = args.find((a) => !a.startsWith('--'));
const ENGINES = { chromium, firefox };
if (!outDir || !ENGINES[engine] || args.some((a) => a.startsWith('--') && a !== '--audit-only')) { console.error(USAGE); process.exit(2); }
const wide = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'wide');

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
    const r = el.getBoundingClientRect(); n++;
    if (!near(r.left - o.left, cw) || !near(r.top - o.top, lh) || !near(r.height, lh) || !near(r.width, cw))
      bad.push('grid: ' + name(el) + ' x=' + (r.left - o.left).toFixed(2) + ' y=' + (r.top - o.top).toFixed(2) + ' w=' + r.width.toFixed(2) + ' h=' + r.height.toFixed(2));
  }
  // the sheet (spec 1.2)
  const columns = o.width / cw, left = o.left / cw, right = (de.clientWidth - o.right) / cw, vw = innerWidth;
  const rem = parseFloat(getComputedStyle(de).fontSize);
  const want = vw >= 93.75 * rem ? 146 : Math.min(80, Math.floor(de.clientWidth / cw) - 2);
  const cell = vw >= 140 * rem ? '15 x 33' : '10 x 22';
  if (Math.abs(columns - want) > 0.01) bad.push('sheet: ' + columns + ' columns, expected ' + want);
  if (cw + ' x ' + lh !== cell) bad.push('sheet: cell ' + cw + ' x ' + lh + ', expected ' + cell);
  if (left < 0.999 || right < 0.999) bad.push('sheet: gutters ' + left.toFixed(2) + ' and ' + right.toFixed(2) + ' characters, each must be at least 1');
  if (de.scrollWidth > de.clientWidth) bad.push('sheet: the page scrolls sideways');
  // a post on the wide sheet
  const article = document.querySelector('article');
  let exhibits = 0;
  if (article && columns === 146) {
    const kids = [...article.children].filter((el) => getComputedStyle(el).display !== 'none').map((el) => {
      const r = el.getBoundingClientRect();
      return { el, x: (r.left - o.left) / cw, w: r.width / cw, top: (r.top - o.top) / lh, bottom: (r.bottom - o.top) / lh };
    });
    for (const k of kids) {
      const inLeft = Math.abs(k.x) < 0.01 && k.w <= 72.01, inRight = Math.abs(k.x - 74) < 0.01 && Math.abs(k.w - 72) < 0.01;
      k.right = inRight; if (inRight) exhibits++;
      if (!inLeft && !inRight) bad.push('columns: ' + name(k.el) + ' starts at column ' + k.x.toFixed(2) + ' and is ' + k.w.toFixed(2) + ' wide');
    }
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i], b = kids[j];
      if (a.right === b.right && a.top < b.bottom - 0.01 && b.top < a.bottom - 0.01) bad.push('columns: ' + name(a.el) + ' and ' + name(b.el) + ' overlap');
    }
    const heads = kids.filter((k) => k.el.tagName === 'H2');
    heads.slice(1).forEach((h) => {
      const before = kids.slice(0, kids.indexOf(h)), low = Math.max(...before.map((k) => k.bottom));
      // the heading's box holds its two blank rows as padding: the box starts where the last thing above ends
      const pad = parseFloat(getComputedStyle(h.el).paddingTop) / lh;
      if (h.top < low - 0.01 || Math.abs(pad - 2) > 0.01) bad.push('sections: ' + (h.el.id || h.el.textContent) + ' starts at row ' + h.top.toFixed(2) + ' with ' + pad + ' rows of padding; everything before it ends at row ' + low.toFixed(2));
    });
  }
  const toc = document.querySelector('.toc');
  const tocShown = !!toc && getComputedStyle(toc).display !== 'none';
  if (toc && tocShown !== (columns === 146)) bad.push('contents: ' + (tocShown ? 'shown' : 'hidden') + ' at ' + columns + ' columns');
  return { cell: cw + ' x ' + lh, columns, left, right, rows: o.height / lh, boxes: n, bad, exhibits, tocShown, tocTop: tocShown ? toc.getBoundingClientRect().top + scrollY : null };
})()`;

const PAGES = ['home', 'post', 'post-plain', 'post-bare', 'post-stack'];
const SHOTS = [[1920, 1080], [2560, 1440]];
const EDGES = [1499, 1500, 2239, 2240];   // one pixel below and at each breakpoint of spec 1.2
const SAME = [320, 360, 768, 1440];       // the wide layout changes nothing here
const file = (page) => (page === 'home' ? 'c-home.html' : `c-${page}.html`);

let failed = 0;
let browser;
try { browser = await ENGINES[engine].launch(); }
catch { console.error(`${engine} did not start. Install it with \`npx playwright install ${engine}\`.`); process.exit(3); }
const tag = engine === 'chromium' ? '' : `.${engine}`;

async function run(page, width, height, shoot) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const url = pathToFileURL(path.join(wide, file(page))).href;
  await p.goto(url);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(100);
  const a = await p.evaluate(audit);
  if (a.tocShown) {
    // the contents block is not sticky: it scrolls away with the page
    const moved = await p.evaluate(() => { const t = document.querySelector('.toc'), before = t.getBoundingClientRect().top; scrollTo(0, 600); const d = before - t.getBoundingClientRect().top; const y = scrollY; scrollTo(0, 0); return [d, y]; });
    if (moved[1] > 0 && Math.abs(moved[0] - moved[1]) > 0.5) a.bad.push(`contents: scrolled ${moved[1]}px, the contents block moved ${moved[0]}px`);
  }
  const name = `wide.c.${page}.${width}${tag}`;
  console.log(`${name}: cell ${a.cell}, ${a.columns} columns (${a.left.toFixed(1)} left, ${a.right.toFixed(1)} right), ${a.rows} rows, ${a.boxes} boxes, ${a.exhibits} in the right column, ${a.bad.length} failed`);
  for (const line of a.bad) console.log('   ' + line);
  failed += a.bad.length;
  if (shoot && !auditOnly) {
    await p.screenshot({ path: path.join(outDir, name + '.png') });
    if (engine === 'chromium') {
      if (page !== 'home') await p.screenshot({ path: path.join(outDir, name + '.full.png'), fullPage: true });
      await p.goto(url + '?grid');
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(100);
      await p.screenshot({ path: path.join(outDir, name + '.grid.png') });
    }
  }
  await ctx.close();
}
for (const page of PAGES) {
  for (const [width, height] of SHOTS) await run(page, width, height, engine === 'chromium' || (width === 1920 && (page === 'home' || page === 'post')));
  for (const width of [...EDGES, ...SAME]) await run(page, width, 900, false);
}
await browser.close();
console.log(failed ? `FAIL  ${failed} checks failed (${engine})` : `PASS  ${engine}: every box on the grid, every page on its sheet`);
process.exit(failed ? 1 : 0);

// Screenshot every route of the built site at the three reference widths with the grid
// overlay on, and audit the grid (spec 1.7).
//
//   npm run build && npm run shots [-- --out <dir>]
//
// The audit is UI Lead's, from prototypes/tools/shots.mjs: every block-level box must start
// on a whole column and row and be a whole number of rows tall, measured from the top left
// of <body>. Exits 1 if any box is off the grid.
import { mkdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { chromium } from 'playwright';
import { listRoutes, requireBuild, ROOT, routeName, serveDist } from './lib/site.mjs';

const WIDTHS = [360, 768, 1440];
/** Off-grid boxes listed per screenshot before the rest are only counted. */
const LIST_LIMIT = 8;

const outFlag = process.argv.indexOf('--out');
if (outFlag !== -1 && !process.argv[outFlag + 1]) {
  console.error('--out takes a directory');
  process.exit(2);
}
const outDir = resolve(outFlag === -1 ? join(ROOT, 'reports/screenshots') : process.argv[outFlag + 1]);

// Turn the site's own overlay on (spec 1.7: `body.show-grid::after`). Until the site has
// one, draw the same overlay from the measured cell so the screenshots still show the grid.
function showGrid() {
  const body = document.body;
  body.classList.add('show-grid');
  if (getComputedStyle(body, '::after').backgroundImage !== 'none') return 'site';
  const probe = document.createElement('div');
  probe.textContent = '0'.repeat(20);
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;margin:0;padding:0;border:0';
  body.append(probe);
  const box = probe.getBoundingClientRect();
  probe.remove();
  const style = document.createElement('style');
  style.textContent = `
    body { position: relative; }
    body.show-grid::after {
      content: ""; position: absolute; inset: 0; z-index: 10; pointer-events: none;
      background-image: linear-gradient(to right, rgb(255 255 255 / 0.18) 1px, transparent 1px),
                        linear-gradient(to bottom, rgb(255 255 255 / 0.18) 1px, transparent 1px);
      background-size: ${box.width / 20}px ${box.height}px;
    }`;
  document.head.append(style);
  return 'script';
}

// Runs in the page. Kept close to prototypes/tools/shots.mjs so the two can be compared.
// One difference: the row height comes from a measured line, because the computed
// `line-height` is the word "normal" until the spec's tokens set it.
function auditGrid() {
  const body = document.body;
  const o = body.getBoundingClientRect();
  const probe = document.createElement('div');
  probe.textContent = '0'.repeat(20);
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;margin:0;padding:0;border:0';
  body.append(probe);
  const box = probe.getBoundingClientRect();
  probe.remove();
  const cw = box.width / 20;
  const lh = parseFloat(getComputedStyle(body).lineHeight) || box.height;
  const near = (v, u) => Math.abs(v / u - Math.round(v / u)) * u < 0.05;
  const off = [];
  let n = 0;
  for (const el of body.querySelectorAll('*')) {
    const d = getComputedStyle(el).display;
    if (d === 'inline' || d === 'none' || d === 'contents' || el.closest('.vh') || el.matches('.vh, tr, thead, tbody, img')) continue;
    const r = el.getBoundingClientRect();
    n++;
    const active = el.matches('.btn.is-active'); // pressed buttons rest 1px down by design
    if (!near(r.left - o.left, cw) || !near(r.top - o.top - (active ? 1 : 0), lh) || !near(r.height, lh)) {
      const cls = typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '';
      off.push(`${el.tagName.toLowerCase()}${cls} x=${(r.left - o.left).toFixed(2)} y=${(r.top - o.top).toFixed(2)} h=${r.height.toFixed(2)}`);
    }
  }
  const round = (v) => Math.round(v * 1000) / 1000;
  return { cellWidth: round(cw), cellHeight: round(lh), columns: round(o.width / cw), rows: round(o.height / lh), boxes: n, offGrid: off };
}

requireBuild();
mkdirSync(outDir, { recursive: true });

const routes = listRoutes();
const server = await serveDist();
const browser = await chromium.launch();
console.log(`${browser.browserType().name()} ${browser.version()}, ${routes.length} routes x ${WIDTHS.length} widths`);
console.log(`screenshots: ${relative(ROOT, outDir) || outDir}\n`);

let shots = 0;
let boxes = 0;
let offGrid = 0;
const wholeCell = new Set();
const overlays = new Set();

try {
  for (const route of routes) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        deviceScaleFactor: 1,
        colorScheme: 'dark',
        reducedMotion: 'reduce', // animations may leave the grid; at rest they are on it
      });
      const page = await context.newPage();
      const response = await page.goto(server.origin + route, { waitUntil: 'load' });
      const is404 = route.endsWith('/404.html');
      if (!response || (response.status() !== 200 && !is404)) {
        throw new Error(`${route} answered ${response?.status()}`);
      }
      await page.evaluate(() => document.fonts.ready);
      overlays.add(await page.evaluate(showGrid));
      await page.waitForTimeout(150);
      const audit = await page.evaluate(auditGrid);
      const name = `${routeName(route)}.${width}.grid`;
      await page.screenshot({ path: join(outDir, `${name}.png`), fullPage: true });
      await context.close();

      shots++;
      boxes += audit.boxes;
      offGrid += audit.offGrid.length;
      wholeCell.add(Number.isInteger(audit.cellWidth) && Number.isInteger(audit.cellHeight));
      console.log(
        `${name}: cell ${audit.cellWidth} x ${audit.cellHeight}, ${audit.columns} columns, ` +
          `${audit.rows} rows, ${audit.boxes} boxes, ${audit.offGrid.length} off grid`,
      );
      for (const line of audit.offGrid.slice(0, LIST_LIMIT)) console.log(`   ${line}`);
      if (audit.offGrid.length > LIST_LIMIT) console.log(`   ... and ${audit.offGrid.length - LIST_LIMIT} more`);
    }
  }
} finally {
  await browser.close();
  await server.close();
}

console.log(`\n${shots} screenshots, ${boxes} boxes audited, ${offGrid} off grid`);
console.log(`grid overlay drawn by: ${[...overlays].join(', ')}${overlays.has('script') ? ' (the site has no `body.show-grid` overlay yet)' : ''}`);
if (wholeCell.has(false)) console.log('note: the cell is not a whole number of pixels, so the grid tokens are not in place');
if (offGrid > 0) {
  console.error(`\nFAIL: ${offGrid} boxes are off the grid`);
  process.exit(1);
}
console.log('\nPASS: every box is on the grid');

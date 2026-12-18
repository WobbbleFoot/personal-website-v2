// Check prototypes/index.html at rest with motion on (spec 5.5 and 4.7).
// usage: node rest-test.mjs <prototypes dir> <output dir>      (needs playwright)
// 1. Scroll reveals: at load, and at every stop while scrolling down the page, nothing that is
//    inside the viewport may be below full opacity or moved off its row once animations have
//    finished. At the bottom no section may still be waiting.
// 2. The table arrow: shown while a table has more to the right, hidden otherwise.
// 3. Nav links with a coarse pointer: each takes taps half a row above and below itself (spec 4.11).
// Writes rest-test.results.txt. Exits 1 on a failure.
import { chromium, firefox } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , protoDir, outDir] = process.argv;
if (!protoDir || !outDir) { console.error('usage: node rest-test.mjs <prototypes dir> <output dir>'); process.exit(2); }
const url = pathToFileURL(path.resolve(protoDir, 'index.html')).href;
const lines = [], failures = [];
const say = s => { lines.push(s); console.log(s); };
const fail = s => { failures.push(s); say('   FAIL ' + s); };

// every .reveal section: where it is and how it is drawn
const look = () => [...document.querySelectorAll('.reveal')].map(el => {
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  return { id: el.id, top: r.top, bottom: r.bottom, inView: r.bottom > 0 && r.top < innerHeight, opacity: +cs.opacity, moved: cs.transform !== 'none',
           waiting: el.classList.contains('is-waiting'), running: el.getAnimations().some(a => a.playState === 'running') };
});
const settle = page => page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.animationName === 'blink' || a.animationName === 'more-right'), null, { timeout: 5000 });

for (const [engineName, engine] of Object.entries({ chromium, firefox })) {
  const browser = await engine.launch();
  say(`${engineName}: scroll reveals`);
  // 1920 and 2560: the wide sheet of spec 1.2, where the sections stand two by two
  for (const width of [360, 1440, 1920, 2560]) for (const height of [500, 900, 1400]) {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);                          // let the observer report once
    let s = await page.evaluate(look);
    const atLoad = s.filter(x => x.inView), below = s.filter(x => !x.inView);
    for (const x of atLoad) if (x.opacity < 1 || x.moved || x.waiting) fail(`${engineName} ${width}x${height} at load: #${x.id} is in the viewport with opacity ${x.opacity}${x.moved ? ', moved' : ''}`);
    for (const x of below) if (!x.waiting) fail(`${engineName} ${width}x${height} at load: #${x.id} is below the viewport but not waiting`);
    let stops = 0, seenRunning = 0;
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(height * 0.37)) {
      await page.mouse.wheel(0, Math.round(height * 0.37));
      await page.waitForTimeout(60);
      seenRunning += (await page.evaluate(look)).filter(x => x.running).length;
      await settle(page); stops++;
      s = await page.evaluate(look);
      for (const x of s.filter(x => x.inView)) if (x.opacity < 1 || x.moved) fail(`${engineName} ${width}x${height} at scroll stop ${stops}: #${x.id} rests at opacity ${x.opacity}${x.moved ? ', moved' : ''}`);
    }
    s = await page.evaluate(look);
    for (const x of s) if (x.waiting) fail(`${engineName} ${width}x${height} at the bottom: #${x.id} is still waiting`);
    say(`   ${String(width).padStart(4)} x ${String(height).padEnd(4)}  at load: ${atLoad.length} in view, all at rest; ${below.length} waiting below.  ${stops} scroll stops, reveals seen running ${seenRunning}, 0 left waiting`);
    await ctx.close();
  }
  say(`${engineName}: table arrow`);
  for (const width of [320, 360, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const read = () => page.evaluate(() => { const w = document.querySelector('.scroll-x'), cs = getComputedStyle(w, '::after');
      return { overflow: w.scrollWidth - w.clientWidth, left: w.scrollLeft, opacity: +cs.opacity, timeline: CSS.supports('animation-timeline: scroll()') }; });
    const a = await read();
    await page.evaluate(() => { const w = document.querySelector('.scroll-x'); w.scrollLeft = 40; });
    await page.waitForTimeout(100);
    const mid = await read();
    await page.evaluate(() => { const w = document.querySelector('.scroll-x'); w.scrollLeft = w.scrollWidth; });
    await page.waitForTimeout(100);
    const b = await read();
    say(`   ${String(width).padStart(4)}px  scroll() timelines ${a.timeline ? 'yes' : 'no'}; table overflows by ${a.overflow}px; arrow opacity at start ${a.opacity}, part way ${mid.opacity}, at the end ${b.opacity}`);
    if (a.timeline && a.overflow > 0 && !(a.opacity === 1 && mid.opacity === 1 && b.opacity === 0)) fail(`${engineName} ${width}px: the arrow should show until the table is scrolled to its end`);
    if (a.overflow === 0 && a.opacity !== 0) fail(`${engineName} ${width}px: the arrow shows on a table that fits`);
    if (width === 360) {
      const box = await page.evaluate(() => { const r = document.querySelector('.scroll-x').getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; });
      await page.evaluate(() => { const w = document.querySelector('.scroll-x'); w.scrollLeft = 0; });
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(outDir, `table-arrow.${engineName}.png`), fullPage: true, clip: { x: 0, y: box.y - 22, width: 360, height: box.height + 44 } });
    }
    await ctx.close();
  }
  if (engineName === 'chromium') {       // a coarse pointer can only be emulated in Chromium
    say('chromium: nav hit area, coarse pointer');
    for (const width of [320, 360, 1440]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.goto(url);
      const r = await page.evaluate(() => {
        const hit = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('a'); };
        return { coarse: matchMedia('(pointer: coarse)').matches, links: [...document.querySelectorAll('.nav a:not([aria-current])')].map(a => { const b = a.getBoundingClientRect(), x = b.left + b.width / 2;
          return { label: a.textContent, h: b.height, above: hit(x, b.top - 10) === a, below: hit(x, b.bottom + 10) === a, beyond: hit(x, b.top - 12) === a || hit(x, b.bottom + 12) === a }; }) };
      });
      const ok = r.coarse && r.links.every(l => l.h === 22 && l.above && l.below && !l.beyond);
      say(`   ${String(width).padStart(4)}px  pointer coarse ${r.coarse}; ${r.links.length} links, each 22px tall, taking taps 10px above and below: ${r.links.every(l => l.above && l.below)}; taking taps 12px away: ${r.links.some(l => l.beyond)}`);
      if (!ok) fail(`chromium ${width}px: nav hit area is not 44px: ${JSON.stringify(r.links)}`);
      await ctx.close();
    }
  }
  await browser.close();
}
say('');
say(failures.length ? `FAIL  ${failures.length}` : 'PASS  nothing in the viewport rests hidden or moved; the table arrow follows the overflow; nav links take taps over 44px');
fs.writeFileSync(path.join(outDir, 'rest-test.results.txt'), lines.join('\n') + '\n');
process.exit(failures.length ? 1 : 0);

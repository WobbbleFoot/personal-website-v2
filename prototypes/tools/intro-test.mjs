// Measure the first second on prototypes/intro-test.html: the typewriter's timing against first
// contentful paint (spec 5.2), the session rule (5.6), the failsafe (6.2) and the late rule (6.3).
// Also the page transition between two pages of the prototype (5.1).
// usage: node intro-test.mjs <prototypes dir> <output dir>      (needs playwright)
// Serves the prototype over http on a free local port, so that a stylesheet can be made slow.
// Writes intro-test.results.txt. Exits 1 if a run is outside its budget, 2 if it cannot measure.
import { chromium, firefox } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const [, , protoDir, outDir] = process.argv;
if (!protoDir || !outDir) { console.error('usage: node intro-test.mjs <prototypes dir> <output dir>'); process.exit(2); }
const BUDGET = { art: 100, tagline: 1000, failsafe: 600 };   // ms after first contentful paint (spec 5.7)
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
let cssDelay = 0;
const server = http.createServer((req, res) => {
  const file = path.join(path.resolve(protoDir), decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const send = () => fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  });
  if (file.endsWith('.css') && cssDelay) setTimeout(send, cssDelay); else send();
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/intro-test.html`;

// Runs in the page from the start: one sample per frame of what the reader can see.
const sampler = () => {
  window.__samples = [];
  const tick = () => {
    const pre = [...document.querySelectorAll('pre[data-hero]')].find(p => getComputedStyle(p).display !== 'none');
    if (pre) window.__samples.push([performance.now(), getComputedStyle(pre).opacity, pre.getAttribute('data-live')]);
    if (performance.now() < 2600) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const collect = () => {
  const fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime;
  const mark = n => (performance.getEntriesByName(n)[0] || {}).startTime;
  const anims = document.getAnimations().map(a => ({ name: a.animationName, pseudo: a.effect.pseudoElement || '', start: a.startTime, end: a.effect.getComputedTiming().endTime, state: a.playState }));
  const tw = document.querySelector('.typewriter'), cur = document.querySelector('.cursor');
  return { fcp, live: mark('hero:live'), rest: mark('hero:rest'), anims, samples: window.__samples, cls: document.documentElement.className,
           cover: getComputedStyle(tw, '::after').transform, coverAnim: getComputedStyle(tw, '::after').animationName,
           cursorOpacity: getComputedStyle(cur).opacity, cursorAnim: getComputedStyle(cur).animationName, scriptAt: performance.getEntriesByName('hero:live').length ? mark('hero:live') : null };
};

const lines = [], failures = [];
const say = s => { lines.push(s); console.log(s); };
const ms = v => (v == null || Number.isNaN(v) ? '   -' : String(Math.round(v)).padStart(4));

async function run(engineName, browser, label, { query = '', delay = 0, reduced = false, width = 1440, height = 900, reuse = null, throttle = 0 } = {}) {
  const ctx = reuse ? null : await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = reuse || await ctx.newPage();
  if (!reuse) await page.addInitScript(sampler);
  if (throttle) { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle }); }
  cssDelay = delay;
  await page.goto(base + query);
  await page.waitForTimeout(2700);
  cssDelay = 0;
  const r = await page.evaluate(collect);
  const first = r.samples.find(s => s[1] === '1'), hidden = r.samples.filter(s => s[1] === '0');
  const path_ = (r.samples.findLast(s => s[2]) || [])[2] || 'no script';
  const cover = r.anims.find(a => a.name === 'tw-cover'), show = r.anims.find(a => a.name === 'tw-show');
  const art = first ? first[0] - r.fcp : NaN;                       // wordmark visible, after FCP
  const tag = cover ? cover.start + cover.end - r.fcp : NaN;        // tagline cover fully left, after FCP
  const cursor = show ? show.start + show.end - r.fcp : NaN;        // cursor appears, after FCP
  const hid = hidden.length ? hidden[hidden.length - 1][0] - hidden[0][0] : 0;
  // The failsafe's own clock starts when the hero is first styled, which can be well before the
  // paint entry is stamped (spec 5.7, UL-29). How long after the failsafe fired was the wordmark seen?
  const safe = r.anims.find(a => a.name === 'art-failsafe');
  const afterSafe = first && safe ? first[0] - (safe.start + BUDGET.failsafe) : NaN;
  say(`${engineName.padEnd(8)} ${label.padEnd(34)} path ${path_.padEnd(9)} FCP ${ms(r.fcp)}  script ${ms(r.live)}  wordmark seen ${ms(art)}  hidden for ${ms(hid)}  tagline done ${ms(tag)}  cursor ${ms(cursor)}  html class "${r.cls}"`);
  return { page, ctx, r, path: path_, art, tag, hid, cover, afterSafe };
}
const expect = (ok, what) => { if (!ok) { failures.push(what); say('   FAIL ' + what); } };

say('Times in ms. FCP and script are since navigation start; the rest are after FCP.');
say(`Budgets: wordmark seen ${BUDGET.art} when the intro plays, ${BUDGET.failsafe} + one frame by the failsafe; tagline done ${BUDGET.tagline}.`);
for (const [engineName, engine] of Object.entries({ chromium, firefox })) {
  const browser = await engine.launch();
  say('');
  let a = await run(engineName, browser, 'first visit, 1440px');
  expect(a.path === 'intro', `${engineName}: first visit should play the intro, got ${a.path}`);
  expect(a.art <= BUDGET.art, `${engineName}: wordmark seen ${Math.round(a.art)}ms after FCP, budget ${BUDGET.art}`);
  expect(a.tag <= BUDGET.tagline, `${engineName}: tagline done ${Math.round(a.tag)}ms after FCP, budget ${BUDGET.tagline}`);
  // same tab again: the session rule
  let b = await run(engineName, browser, 'same tab, second visit', { reuse: a.page });
  expect(b.path === 'session' && b.r.cls === 'no-intro', `${engineName}: second visit should rest, got ${b.path}`);
  expect(b.r.coverAnim === 'none' && b.r.cursorAnim === 'none' && b.r.cursorOpacity === '1' && b.hid === 0, `${engineName}: second visit is not at rest from the first frame`);
  say(`   at rest: cover transform ${b.r.cover}, cover animation ${b.r.coverAnim}, cursor opacity ${b.r.cursorOpacity}, cursor animation ${b.r.cursorAnim}`);
  let c = await run(engineName, browser, 'same tab, ?intro=1 (replay)', { reuse: a.page, query: '?intro=1' });
  expect(c.path === 'intro', `${engineName}: ?intro=1 should replay, got ${c.path}`);
  await a.ctx.close();

  a = await run(engineName, browser, 'first visit, 360px', { width: 360 });
  expect(a.path === 'intro' && a.tag <= BUDGET.tagline, `${engineName}: 360px first visit outside budget`); await a.ctx.close();
  // the wide sheet of spec 1.2: the double-size wordmark, at both cells
  for (const [width, height] of [[1920, 1080], [2560, 1440]]) {
    a = await run(engineName, browser, `first visit, ${width}px`, { width, height });
    expect(a.path === 'intro' && a.art <= BUDGET.art && a.tag <= BUDGET.tagline, `${engineName}: ${width}px first visit outside budget`);
    const form = await a.page.evaluate(() => { const p = [...document.querySelectorAll('pre[data-hero]')].filter(x => getComputedStyle(x).display !== 'none'); return p.length + ' shown: ' + p.map(x => x.className).join(', '); });
    say(`   ${form}`);
    expect(form === '1 shown: art art-xl', `${engineName}: at ${width}px the double-size wordmark alone should show, got ${form}`);
    await a.ctx.close();
  }
  a = await run(engineName, browser, 'stylesheet 1500ms slow', { delay: 1500 });
  expect(a.path === 'intro' && a.art <= BUDGET.art && a.tag <= BUDGET.tagline, `${engineName}: slow stylesheet run outside budget`); await a.ctx.close();
  if (engineName === 'chromium') {
    a = await run(engineName, browser, 'CPU slowed 4x', { throttle: 4 });
    expect(a.path === 'intro' && a.tag <= BUDGET.tagline, `${engineName}: throttled run outside budget`); await a.ctx.close();
    a = await run(engineName, browser, 'CPU slowed 4x, 2560px', { throttle: 4, width: 2560, height: 1440 });
    expect(a.path === 'intro' && a.art <= BUDGET.art && a.tag <= BUDGET.tagline, `${engineName}: throttled run at 2560px outside budget`); await a.ctx.close();
  }
  a = await run(engineName, browser, 'script 300ms late (?hold=300)', { query: '?hold=300' });
  expect(a.path === 'intro', `${engineName}: a script 300ms late should still play the intro, got ${a.path}`); await a.ctx.close();
  a = await run(engineName, browser, 'script 900ms late (?hold=900)', { query: '?hold=900' });
  expect(a.path === 'late', `${engineName}: a script 900ms late should rest, got ${a.path}`);
  expect(a.art <= BUDGET.failsafe + 50, `${engineName}: failsafe showed the wordmark after ${Math.round(a.art)}ms`); await a.ctx.close();
  a = await run(engineName, browser, 'script never runs (?nohero=1)', { query: '?nohero=1' });
  say(`   the failsafe fired ${Math.round(BUDGET.failsafe - (a.art - a.afterSafe))}ms before ${BUDGET.failsafe}ms after FCP; the wordmark was seen ${Math.round(a.afterSafe)}ms after it fired`);
  expect(a.art <= BUDGET.failsafe + 50, `${engineName}: failsafe showed the wordmark ${Math.round(a.art)}ms after FCP, budget ${BUDGET.failsafe} and one frame`);
  expect(a.afterSafe >= -2 && a.afterSafe <= 50, `${engineName}: the wordmark was seen ${Math.round(a.afterSafe)}ms after the failsafe fired, expected within 50ms of it`);
  expect(a.tag <= BUDGET.tagline, `${engineName}: tagline without the script outside budget`); await a.ctx.close();
  a = await run(engineName, browser, 'reduced motion', { reduced: true });
  expect(a.path === 'reduced' && a.hid === 0 && !a.cover, `${engineName}: reduced motion should show everything at once`); await a.ctx.close();

  // Page transition (spec 5.1): going from one page to another, the page fades and the nav does not animate.
  for (const reduced of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    await page.addInitScript(() => addEventListener('pagereveal', e => {
      window.__vt = { ran: !!e.viewTransition, anims: [], done: false };
      if (!e.viewTransition) return;
      e.viewTransition.ready.then(() => { window.__vt.anims = document.getAnimations().map(a => (a.effect.pseudoElement || '') + ' ' + (a.animationName || 'default')); });
      e.viewTransition.finished.then(() => { window.__vt.done = true; });
    }));
    await page.goto(base.replace('intro-test.html', 'index.html'));
    await page.waitForTimeout(300);
    await page.evaluate(() => { location.href = 'index.html?page=2'; });
    await page.waitForURL('**/index.html?page=2');
    await page.waitForTimeout(900);
    const vt = await page.evaluate(() => window.__vt || { ran: false, anims: [], done: false, unsupported: !('onpagereveal' in window) });
    const navAnims = vt.anims.filter(x => x.includes('site-nav')), rootAnims = vt.anims.filter(x => x.includes('(root)'));
    say(`${engineName.padEnd(8)} page transition, ${reduced ? 'reduced motion' : 'motion on'}:      ran ${vt.ran}, finished ${vt.done}; page animations: ${rootAnims.join(', ') || 'none'}; nav animations: ${navAnims.join(', ') || 'none'}${vt.unsupported ? ' (no pagereveal event in this engine)' : ''}`);
    if (!vt.unsupported) {
      if (reduced) expect(!vt.ran, `${engineName}: a page transition ran with reduced motion`);
      else expect(vt.ran && vt.done && rootAnims.some(x => x.includes('vt-in')) && rootAnims.some(x => x.includes('vt-out')) && navAnims.length === 0, `${engineName}: page transition should fade the page and leave the nav still`);
    }
    await ctx.close();
  }
  await browser.close();
}
server.close();
say('');
say(failures.length ? `FAIL  ${failures.length} outside budget` : 'PASS  every run inside its budget');
fs.writeFileSync(path.join(outDir, 'intro-test.results.txt'), lines.join('\n') + '\n');
process.exit(failures.length ? 1 : 0);

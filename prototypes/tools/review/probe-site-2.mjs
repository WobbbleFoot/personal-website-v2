// Review probes on the built site, 2 of 4: the easing of the scramble and the reveal as their
// keyframes carry it, the page-transition rules printed, and every page with JavaScript off
// against the same page with it on, both with reduced motion, pixel for pixel.
// usage: node prototypes/tools/review/probe-site-2.mjs <base url of a served build>
import { chromium } from 'playwright';
const U = process.argv[2].replace(/\/$/, '');
const out = (ok, what, detail = '') => console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}${detail ? ': ' + detail : ''}`);
const b = await chromium.launch();
const open = async (path, opts = {}) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', ...opts }); const p = await ctx.newPage(); await p.goto(U + path); await p.evaluate(() => document.fonts.ready); return [ctx, p]; };
{ const [ctx, p] = await open('/about/'); await p.locator('.nav-links a').nth(1).hover(); await p.waitForTimeout(30);
  const a = await p.evaluate(() => document.getAnimations().filter((x) => (x.animationName || '').startsWith('sc-')).map((x) => ({ name: x.animationName, dur: x.effect.getTiming().duration, key: [...new Set(x.effect.getKeyframes().map((k) => k.easing))].join('|'), target: x.effect.pseudoElement || x.effect.target.tagName })));
  out(a.length === 3 && a.every((x) => x.dur === 240 && /^steps\(1/.test(x.key)), 'scramble: each keyframe steps once (steps(1, end)), 240ms', JSON.stringify(a)); await ctx.close(); }
{ const [ctx, p] = await open('/styleguide/'); await p.waitForTimeout(300); await p.evaluate(() => scrollBy(0, 900)); await p.waitForTimeout(40);
  const a = await p.evaluate(() => document.getAnimations().filter((x) => x.animationName === 'reveal').map((x) => [...new Set(x.effect.getKeyframes().map((k) => k.easing))].join('|')));
  out(a.length > 0 && a.every((x) => x === 'cubic-bezier(0, 0, 0.2, 1)'), 'reveal: ease-out cubic-bezier(0, 0, 0.2, 1) on its keyframes', JSON.stringify(a)); await ctx.close(); }
{ const [ctx, p] = await open('/about/');
  const r = await p.evaluate(() => { const txt = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch (e) { return []; } }).map((x) => x.cssText).join('\n'); return (txt.match(/[^\n]*view-transition[^\n]*/g) || []).concat((txt.match(/@keyframes vt-(out|in)[^\n]*(\n[^\n@]*){0,3}/g) || [])); });
  console.log(r.join('\n').slice(0, 1400));
  const off = await p.evaluate(() => [...document.querySelectorAll('[src],[href]')].map((e) => [e.tagName, e.rel || '', e.getAttribute('href') || e.getAttribute('src')]).filter(([, , u]) => /^https?:/.test(u)));
  console.log('absolute URLs on /about/:', JSON.stringify(off)); await ctx.close(); }
for (const path of ['/', '/about/', '/blog/sample-post/', '/styleguide/', '/404.html']) for (const w of [360, 1440, 1920]) {
  const [c1, p1] = await open(path, { viewport: { width: w, height: 900 }, javaScriptEnabled: false, reducedMotion: 'reduce' }); await p1.waitForTimeout(250); const s1 = await p1.screenshot({ fullPage: true });
  const [c2, p2] = await open(path, { viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }); await p2.waitForTimeout(250); const s2 = await p2.screenshot({ fullPage: true });
  out(Buffer.compare(s1, s2) === 0, `JavaScript off against on, reduced motion, ${path} at ${w}px: the same pixels`, `${s1.length} bytes`); await c1.close(); await c2.close(); }
await b.close();

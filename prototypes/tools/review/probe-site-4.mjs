// Review probes on the built site, 4 of 4: the intro once a session (spec 5.6), and axe-core on
// five pages at three widths. axe-core arrives with Lighthouse; without it the tool says so.
// usage: node prototypes/tools/review/probe-site-4.mjs <base url of a served build>
import { chromium } from 'playwright';
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
const U = process.argv[2].replace(/\/$/, '');
const out = (ok, what, detail = '') => console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}${detail ? ': ' + detail : ''}`);
const b = await chromium.launch();
// the intro plays once per session (5.6)
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' }); const p = await ctx.newPage();
  const visit = async (path) => { await p.goto(U + path); await p.waitForTimeout(150); return p.evaluate(() => ({ live: document.querySelector('pre[data-hero].art-wide').getAttribute('data-live'), noIntro: document.documentElement.classList.contains('no-intro'), typing: document.getAnimations().some((a) => a.animationName === 'tw-cover' && a.playState === 'running') })); };
  const first = await visit('/'); await p.waitForTimeout(1200); const second = await visit('/'); const about = await visit('/about/').catch(() => null); const third = await visit('/'); const replay = await visit('/?intro=1');
  out(first.live === 'intro' && first.typing && !first.noIntro && second.live === 'session' && second.noIntro && !second.typing && third.live === 'session' && replay.live === 'intro' && replay.typing, 'the intro plays on the first visit of a session, not on the second, and again with ?intro=1', JSON.stringify({ first, second, third, replay }));
  await ctx.close(); }
// axe-core on the built pages
let axe = null; try { axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { console.log('note  axe-core is not installed here; not run'); }
if (axe) for (const path of ['/', '/styleguide/', '/blog/sample-post/', '/about/', '/404.html']) for (const [w, h] of [[360, 800], [1440, 900], [1920, 1080]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: 'dark', reducedMotion: 'reduce' }); const p = await ctx.newPage(); await p.goto(U + path); await p.evaluate(() => document.fonts.ready); await p.addScriptTag({ content: axe });
  const r = await p.evaluate(async () => { const x = await window.axe.run(document, { resultTypes: ['violations'] }); return x.violations.map((v) => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')); });
  out(r.length === 0, `axe-core, ${path} at ${w}px`, r.length ? r.join('; ').slice(0, 300) : '0 violations'); await ctx.close(); }
await b.close();

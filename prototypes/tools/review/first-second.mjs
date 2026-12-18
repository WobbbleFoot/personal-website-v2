// The home prototype with and without the character's band: when the tagline is readable after
// first contentful paint, the layout shift of the load, and the time of the first paint.
// usage: node prototypes/tools/review/first-second.mjs <a COPY of the prototypes dir>
//        It writes a temporary page into <dir>/wide/, so give it a copy, never the repo's folder.
import { chromium, firefox } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const proto = process.argv[2];
const home = path.join(proto, 'wide', 'c-home.html');
const html = fs.readFileSync(home, 'utf8');
const i = html.indexOf('<div class="band">'), j = html.indexOf('<section class="flow reveal" aria-labelledby="about">');
const bare = path.join(proto, 'wide', 'c-home.noband.tmp.html');
fs.writeFileSync(bare, html.slice(0, i) + html.slice(j));
const measure = `new Promise((done) => {
  let cls = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { cls = null; }
  setTimeout(() => {
    const fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime;
    const a = document.getAnimations().find((x) => x.animationName === 'tw-cover');
    const t = a ? a.startTime + a.effect.getComputedTiming().endTime : null;
    done({ fcp, tagline: t != null && fcp != null ? t - fcp : null, cls });
  }, 1600);
})`;
for (const [name, type] of [['chromium', chromium], ['firefox', firefox]]) {
  const b = await type.launch();
  for (const [w, h] of [[360, 800], [1440, 900], [1920, 1080], [2560, 1440]]) for (const [label, file, slow] of [['with her', home, 1], ['without', bare, 1], ['with her, CPU 4x slower', home, 4]]) {
    if (slow > 1 && name !== 'chromium') continue;
    const runs = [];
    for (let k = 0; k < 3; k++) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: 'dark' });
      const p = await ctx.newPage();
      if (slow > 1) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: slow }); }
      await p.goto(pathToFileURL(file).href);
      runs.push(await p.evaluate(measure));
      await ctx.close();
    }
    const f = (k) => runs.map((r) => (r[k] == null ? 'none' : k === 'cls' ? r[k].toFixed(4) : Math.round(r[k]))).join(', ');
    console.log(`${name} ${w} ${label}: first paint at ${f('fcp')} ms; tagline readable ${f('tagline')} ms after it; layout shift ${f('cls')}`);
  }
  await b.close();
}
fs.unlinkSync(bare);

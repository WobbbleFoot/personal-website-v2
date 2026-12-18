// The home prototype's rows with and without the character's band and the credit, at four window sizes.
// usage: node prototypes/tools/review/rows.mjs <a COPY of the prototypes dir>   (it writes <dir>/wide/bare.html)
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const proto = process.argv[2]; const home = path.join(proto, 'wide', 'c-home.html'); const html = fs.readFileSync(home, 'utf8');
const i = html.indexOf('<div class="band">'), j = html.indexOf('<section class="flow reveal" aria-labelledby="about">');
const bare = path.join(proto, 'wide', 'bare.html');
fs.writeFileSync(bare, (html.slice(0, i) + html.slice(j)).replace('\n<p><small>Hitori Gotoh of Bocchi the Rock!, after a picture signed "vb.o".</small></p>', ''));
const b = await chromium.launch();
for (const [w, h] of [[360, 800], [1440, 900], [1920, 1080], [2560, 1440]]) for (const [label, file] of [['with', home], ['without', bare]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: 'dark', reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(pathToFileURL(file).href); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => { const lh = parseFloat(getComputedStyle(document.body).lineHeight), o = document.body.getBoundingClientRect(); const s = document.querySelector('main > section:not(.hero)').getBoundingClientRect(); return { rows: o.height / lh, first: (s.top - o.top) / lh, screen: innerHeight / lh, foot: document.querySelector('footer').getBoundingClientRect().height / lh }; });
  console.log(w + 'x' + h, label, 'page', r.rows, 'rows; first section row', r.first, '; footer', r.foot, 'rows; screen', r.screen.toFixed(1), 'rows');
  await ctx.close();
}
await b.close();

// Count what Chromium's accessibility tree holds under the character's image (spec 6.9, UL-36).
// usage: node prototypes/tools/review/ax-tree.mjs <dir>   where <dir>/wide/ holds without.html and with.html:
//        two copies of the home page to compare (the art, fonts and CSS beside them as in prototypes/)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const dir = process.argv[2];
const b = await chromium.launch();
for (const file of ['without.html', 'with.html']) for (const [w, h] of [[360, 800], [1440, 900], [1920, 1080]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(pathToFileURL(dir + '/wide/' + file).href); await p.evaluate(() => document.fonts.ready);
  const c = await ctx.newCDPSession(p); await c.send('Accessibility.enable');
  const { nodes } = await c.send('Accessibility.getFullAXTree');
  const by = new Map(nodes.map((n) => [n.nodeId, n]));
  const img = nodes.find((n) => n.role && n.role.value === 'image' && n.name && /Block drawing/.test(n.name.value));
  const under = []; const walk = (id) => { for (const k of (by.get(id).childIds || [])) { under.push(by.get(k)); walk(k); } };
  if (img) walk(img.nodeId);
  const blocks = nodes.filter((n) => !n.ignored && n.name && /[\u2580-\u259f]/.test(n.name.value || ''));
  console.log(file.padEnd(13), w, '| image:', img ? JSON.stringify(img.name.value) : 'MISSING', '| nodes under it:', under.length, 'not ignored:', under.filter((n) => !n.ignored).length, '| nodes anywhere whose name holds a block character:', blocks.length);
  await ctx.close();
}
await b.close();

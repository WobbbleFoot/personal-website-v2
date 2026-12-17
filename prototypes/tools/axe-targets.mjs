// Run axe-core on prototypes/index.html: the target-size rule (the one behind Lighthouse's
// target-size audit) and, for context, every other rule.
// usage: node axe-targets.mjs <prototypes dir> <output dir>      (needs playwright and axe-core)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [, , protoDir, outDir] = process.argv;
const axeSource = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const url = 'file://' + path.resolve(protoDir, 'index.html');
const lines = [];
const browser = await chromium.launch();
for (const width of [320, 360, 768, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const r = await page.evaluate(async () => {
    const res = await axe.run(document, { rules: { 'target-size': { enabled: true } } });
    const pick = list => list.filter(x => x.id === 'target-size').flatMap(x => x.nodes.map(n => n.target.join(' ') + (n.any[0] ? '  (' + n.any.map(a => a.id).join(', ') + ')' : '')));
    return { version: axe.version, pass: pick(res.passes), fail: pick(res.violations), incomplete: pick(res.incomplete),
             other: res.violations.filter(x => x.id !== 'target-size').map(x => `${x.id} [${x.impact}] x${x.nodes.length}: ${x.nodes[0].target.join(' ')}`) };
  });
  lines.push(`width ${width}px, axe-core ${r.version}: target-size passes ${r.pass.length}, fails ${r.fail.length}, needs review ${r.incomplete.length}`);
  for (const f of r.fail) lines.push('   FAIL ' + f);
  for (const f of r.incomplete) lines.push('   REVIEW ' + f);
  lines.push(`   other axe violations: ${r.other.length ? '' : 'none'}`);
  for (const o of r.other) lines.push('      ' + o);
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(outDir, 'axe.results.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));

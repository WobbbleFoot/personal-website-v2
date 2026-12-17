// Run axe-core on prototypes/index.html: the target-size rule (the one behind Lighthouse's
// target-size audit) and, for context, every other rule.
// usage: node axe-targets.mjs <prototypes dir> <output dir>      (needs playwright and axe-core)
// Exits 1 on any violation, 2 on wrong usage or when axe-core is not installed.
// axe-core is not a dependency of this repo by name: it arrives with Lighthouse. If that ever
// changes, this tool says so and stops; it does not report a pass it did not measure.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const [, , protoDir, outDir] = process.argv;
if (!protoDir || !outDir) { console.error('usage: node axe-targets.mjs <prototypes dir> <output dir>'); process.exit(2); }
let failed = 0;
let axeSource;
try { axeSource = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8'); }
catch { console.error('axe-core is not installed. Run `npm ci` in the repo root; if it is still missing, add it: npm install --save-dev axe-core'); process.exit(2); }
const url = pathToFileURL(path.resolve(protoDir, 'index.html')).href;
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
  failed += r.fail.length + r.other.length;
  for (const f of r.incomplete) lines.push('   REVIEW ' + f);
  lines.push(`   other axe violations: ${r.other.length ? '' : 'none'}`);
  for (const o of r.other) lines.push('      ' + o);
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(outDir, 'axe.results.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(failed ? 1 : 0);

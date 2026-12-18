// Build guard (DL-10): the built site holds the site's fonts and art unchanged, shows the
// character as one labelled image in her own colours and uses those colours nowhere else,
// pads its images from their own size, preloads the font file it uses, and fetches nothing
// from another origin.
//
//   npm run build && npm run guard [-- --dist <dir>]
//
// Prints one line per failed check: the path in the build, the expected and the actual value
// and a likely cause. Exits 1 on a mismatch and 2 when there is no build. The checks
// themselves are in scripts/lib/build-guard.mjs.
import { relative, sep } from 'node:path';
import config from '../astro.config.mjs';
import { EXIT_FAIL, readFlags, unmeasured } from './lib/args.mjs';
import { FONT_DIR, formatFailure, runBuildGuard } from './lib/build-guard.mjs';
import { BASE, DIST, requireBuild, ROOT, setDist } from './lib/site.mjs';

const USAGE = 'usage: npm run guard [-- --dist <dir>]';
// What the build is compared with: the site's own fonts and art. Until the first pass was
// signed off they were the copies in prototypes/ (P13); since DL-40 src/ is the authority and
// prototypes/ is archived evidence that no guard reads.
const FONTS_FROM = 'public/fonts';
const ART_FROM = 'src/art';

const { values } = readFlags({ dist: { type: 'string' } }, { usage: USAGE });
setDist(values.dist);
requireBuild();

const inRepo = relative(ROOT, DIST);
const distName = inRepo === '' || inRepo.startsWith('..') ? DIST : inRepo.split(sep).join('/');

console.log(`build guard: ${distName}/ against ${FONTS_FROM}/ and ${ART_FROM}/`);
console.log(`fonts and licence text: ${distName}/${FONT_DIR}/\n`);

let result;
try {
  result = runBuildGuard({
    dist: DIST,
    base: BASE,
    origin: new URL(/** @type {string} */ (config.site)).origin,
    root: ROOT,
    fontsFrom: FONTS_FROM,
    artFrom: ART_FROM,
  });
} catch (error) {
  unmeasured('the build could not be compared', error);
}

const failed = new Set(result.failures.map((failure) => failure.check));
for (const { name, summary } of result.summaries) {
  if (failed.has(name)) {
    for (const failure of result.failures.filter((f) => f.check === name)) console.log(formatFailure(failure, distName));
  } else {
    console.log(`ok   ${name.padEnd(9)} ${summary}`);
  }
}

const checks = result.summaries.length;
if (failed.size > 0) {
  console.error(`\nFAIL: ${failed.size} of ${checks} checks failed, ${result.failures.length} ${result.failures.length === 1 ? 'line' : 'lines'} above`);
  process.exit(EXIT_FAIL);
}
console.log(`\nPASS: ${checks} checks (${result.summaries.map((s) => s.name).join(', ')})`);

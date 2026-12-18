// Live check (DL-17): after a deploy, the site on GitHub Pages is the commit that was pushed
// and it works. Every route answers 200, and an unknown URL gets the site's own 404 page,
// whose stylesheet, font and home link work from any depth.
//
//   npm run build && npm run check:live -- <url> [--sha <sha>] [--timeout <seconds>] [--dist <dir>]
//   npm run check:live -- https://wobbblefoot.github.io/personal-website-v2
//
// <url> is the deployed site's root, base path included. The routes asked for are those of the
// local build, so build the commit that was pushed. The commit waited for is `origin/main`,
// else `HEAD`, unless --sha names one. Uses fetch and parse5; no browser.
//
// Exit 1: the commit did not go live in time, or the live site is broken. Exit 2: wrong usage
// or no local build. Exit 3: the site gave no answer at all.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXIT_FAIL, intFlag, readFlags, unmeasured, usageError } from './lib/args.mjs';
import { check404, checkRoutes, makeGet, shaMatches, siteRoot, waitForSha } from './lib/live.mjs';
import { BASE, DIST, listRoutes, requireBuild, ROOT, setDist } from './lib/site.mjs';

const DEFAULT_TIMEOUT_S = 120;
const USAGE = `usage: npm run check:live -- <url> [--sha <sha>] [--timeout <seconds>] [--dist <dir>]
  <url>      the deployed site's root, such as https://wobbblefoot.github.io${BASE}
  --sha      the commit the deploy must carry (default: origin/main, else HEAD)
  --timeout  seconds to wait for that commit to be live (default: ${DEFAULT_TIMEOUT_S})
  --dist     the local build whose routes are asked for (default: dist)`;

/** The full SHA of a git ref in this repo, or null. */
function gitSha(ref) {
  try {
    const out = execFileSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.trim() || null;
  } catch {
    return null;
  }
}

/** The commit the deploy must carry, and where that came from. */
function wantedCommit(flag) {
  if (flag !== undefined) {
    if (!/^[0-9a-f]{7,40}$/i.test(flag)) usageError(`--sha takes a commit SHA of 7 to 40 hex characters, not "${flag}"`, USAGE);
    return { sha: flag, from: '--sha' };
  }
  for (const ref of ['origin/main', 'HEAD']) {
    const sha = gitSha(ref);
    if (sha !== null) return { sha, from: ref };
  }
  return usageError('no commit to wait for: git has no origin/main and no HEAD here. Pass --sha <sha>.', USAGE);
}

/** The commit the local build was made from, or null when it carries no stamp. */
function localStamp() {
  const file = join(DIST, 'version.json');
  if (!existsSync(file)) return null;
  try {
    const sha = JSON.parse(readFileSync(file, 'utf8')).sha;
    return typeof sha === 'string' ? sha : null;
  } catch {
    return null;
  }
}

const { values, positionals } = readFlags(
  { sha: { type: 'string' }, timeout: { type: 'string' }, dist: { type: 'string' } },
  { usage: USAGE, positionals: true },
);
if (positionals.length !== 1) usageError(positionals.length === 0 ? 'no URL given' : `one URL is wanted, ${positionals.length} were given`, USAGE);
let root = '';
try {
  root = siteRoot(positionals[0]);
} catch (error) {
  usageError(/** @type {Error} */ (error).message, USAGE);
}
if (new URL(root).pathname.replace(/\/+$/, '') !== BASE) {
  usageError(`the URL must be the site's root, ending in the base path "${BASE}" of astro.config.mjs; got ${root}`, USAGE);
}
const timeout = intFlag(values.timeout, 'timeout', { fallback: DEFAULT_TIMEOUT_S, min: 0, usage: USAGE });
const wanted = wantedCommit(values.sha);
setDist(values.dist);
requireBuild();

console.log(`live check: ${root}`);
console.log(`commit:     ${wanted.sha} (${wanted.from})`);
const builtFrom = localStamp();
if (builtFrom !== null && !shaMatches(builtFrom, wanted.sha)) {
  console.log(`note:       the local build is of ${builtFrom}; its routes may not be the routes of the commit waited for`);
}

const get = makeGet();
const waited = await waitForSha({ root, wanted: wanted.sha, timeoutMs: timeout * 1000, get });
if (!waited.live) {
  if (!waited.answered) unmeasured(`${root}/version.json gave no answer in ${timeout} s`, waited.firstError);
  console.error(`\nFAIL: ${root}/version.json did not show the wanted commit within ${timeout} s.`);
  console.error(`  wanted: ${wanted.sha}`);
  console.error(`  found:  ${waited.found ?? `none (${waited.why})`}`);
  console.error(
    'A push that changes only docs/, prototypes/ or the Markdown files at the repo root starts no deploy (paths-ignore in\n' +
      '.github/workflows/deploy.yml), so such a commit never goes live. Otherwise the deploy is still running or it\n' +
      'failed: look at the Actions tab.',
  );
  process.exit(EXIT_FAIL);
}
console.log(`live:       version.json shows ${waited.found} (request ${waited.attempts})`);

const routes = listRoutes();
const routeFailures = await checkRoutes({ root, base: BASE, routes, get });
console.log(`routes:     ${routes.length - routeFailures.length} of ${routes.length} answer 200`);
const notFound = await check404({ root, get });
console.log(`404 page:   ${notFound.failures.length === 0 ? 'ok' : `${notFound.failures.length} wrong`}, asked for ${notFound.url}`);

const failures = [...routeFailures, ...notFound.failures];
if (failures.length > 0) {
  console.error('');
  for (const line of failures) console.error(`FAIL ${line}`);
  console.error(`\nFAIL: the deploy completed, and the live site is broken in ${failures.length === 1 ? 'the one way' : `the ${failures.length} ways`} listed above.`);
  console.error('Recovery, in this order:');
  console.error('  1. Re-run the last green run of the "Deploy to GitHub Pages" workflow (Actions tab, open that run,');
  console.error('     "Re-run all jobs"). It builds and publishes the last good commit again. Runs can be re-run for 30 days.');
  console.error('  2. Then revert the bad commit on main and push, so that main and the live site agree.');
  process.exit(EXIT_FAIL);
}
console.log(
  `\nPASS: ${wanted.sha.slice(0, 12)} is live; ${routes.length} routes answer 200; an unknown URL gets the site's 404 page, ` +
    'and its stylesheets, font and home link work from there',
);

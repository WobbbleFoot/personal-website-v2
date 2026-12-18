// Run with `npm test`. Runs `scripts/check-live.mjs` itself against a stand-in build served
// by `serveDist()`, which answers under the base path and gives unknown URLs the 404 page
// with status 404, as GitHub Pages does.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { BASE, ROOT, serveDist, setDist } from './lib/site.mjs';
import { makeDist, page } from './lib/test-dist.mjs';

const CHECK = fileURLToPath(new URL('./check-live.mjs', import.meta.url));
const SITE = { base: BASE, origin: 'https://wobbblefoot.github.io', root: ROOT, fontsFrom: 'public/fonts', artFrom: 'src/art' };
const SHA = '0123456789abcdef0123456789abcdef01234567';

// `live` is what the server has; `local` is the build the check takes its routes from.
const live = makeDist(SITE, { sha: SHA });
const local = makeDist(SITE, { sha: SHA });
/** @type {Awaited<ReturnType<typeof serveDist>>} */
let server;
let url = '';

before(async () => {
  setDist(live.dir);
  server = await serveDist();
  url = `${server.origin}${BASE}`;
});
after(async () => {
  await server.close();
  live.cleanup();
  local.cleanup();
});

/** @returns {Promise<{ code: number, stdout: string, stderr: string }>} */
function check(...args) {
  return new Promise((done) => {
    execFile(process.execPath, [CHECK, ...args], (error, stdout, stderr) => {
      done({ code: error ? Number(error.code) : 0, stdout, stderr });
    });
  });
}

/** Change one file of the live site for the length of one check. */
async function withLive(file, change, run) {
  const kept = live.read(file);
  live.write(file, change(kept));
  try {
    return await run();
  } finally {
    live.write(file, kept);
  }
}

const RECOVERY = [
  'Recovery, in this order:',
  '  1. Re-run the last green run of the "Deploy to GitHub Pages" workflow (Actions tab, open that run,',
  '     "Re-run all jobs"). It builds and publishes the last good commit again. Runs can be re-run for 30 days.',
  '  2. Then revert the bad commit on main and push, so that main and the live site agree.',
  '',
].join('\n');

test('exit 0: the commit is live, every route answers, the 404 page works from two levels down', async () => {
  const { code, stdout, stderr } = await check(url, '--sha', SHA, '--timeout', '2', '--dist', local.dir);
  assert.equal(stderr, '');
  assert.equal(code, 0, stdout);
  const lines = stdout.split('\n');
  assert.equal(lines[0], `live check: ${url}`);
  assert.equal(lines[1], `commit:     ${SHA} (--sha)`);
  assert.equal(lines[2], `live:       version.json shows ${SHA} (request 1)`);
  assert.equal(lines[3], 'routes:     4 of 4 answer 200');
  assert.match(lines[4], new RegExp(`^404 page:   ok, asked for ${url}/check-live-[0-9a-z]+/no-such-page/$`));
  assert.equal(lines[6], "PASS: 0123456789ab is live; 4 routes answer 200; an unknown URL gets the site's 404 page, and its stylesheets, font and home link work from there");
});

test('a trailing slash on the URL and a short SHA are fine', async () => {
  const { code, stdout } = await check(`${url}/`, '--sha', SHA.slice(0, 7), '--timeout', '2', '--dist', local.dir);
  assert.equal(code, 0, stdout);
});

test('exit 1 when the commit does not go live: both SHAs, and the note about docs-only pushes', async () => {
  const wanted = 'f'.repeat(40);
  const { code, stdout, stderr } = await check(url, '--sha', wanted, '--timeout', '1', '--dist', local.dir);
  assert.equal(code, 1);
  assert.match(stdout, new RegExp(`^note: {7}the local build is of ${SHA}; its routes may not be the routes of the commit waited for$`, 'm'));
  assert.equal(
    stderr,
    [
      '',
      `FAIL: ${url}/version.json did not show the wanted commit within 1 s.`,
      `  wanted: ${wanted}`,
      `  found:  ${SHA}`,
      'A push that changes only docs/, prototypes/ or the Markdown files at the repo root starts no deploy (paths-ignore in',
      '.github/workflows/deploy.yml), so such a commit never goes live. Otherwise the deploy is still running or it',
      'failed: look at the Actions tab.',
      '',
    ].join('\n'),
  );
  assert.doesNotMatch(stderr, /Recovery/);
});

test('exit 1 when the live site has no build stamp', async () => {
  const stamp = live.read('version.json');
  live.remove('version.json');
  try {
    const { code, stderr } = await check(url, '--sha', SHA, '--timeout', '0', '--dist', local.dir);
    assert.equal(code, 1);
    // The 404 page answers in its place, with status 404.
    assert.match(stderr, /\n {2}found: {2}none \(version\.json answered 404\)\n/);
  } finally {
    live.write('version.json', stamp);
  }
});

test('exit 1 on a route the live site does not have, with the recovery', async () => {
  local.write('projects/index.html', page(SITE, '<h1>Projects</h1>'));
  try {
    const { code, stdout, stderr } = await check(url, '--sha', SHA, '--timeout', '2', '--dist', local.dir);
    assert.equal(code, 1);
    assert.match(stdout, /^routes: {5}4 of 5 answer 200$/m);
    assert.equal(
      stderr,
      `\nFAIL route ${url}/projects/: expected 200, got 404\n\nFAIL: the deploy completed, and the live site is broken in the one way listed above.\n${RECOVERY}`,
    );
  } finally {
    local.remove('projects/index.html');
  }
});

test('exit 1 on a 404 page whose stylesheet and home link only work at the root', async () => {
  const broken = (html) => html.replace(`href="${BASE}/_astro/site.css"`, 'href="_astro/site.css"').replaceAll(`href="${BASE}/"`, 'href="/"');
  const { code, stdout, stderr } = await withLive('404.html', broken, () => check(url, '--sha', SHA, '--timeout', '2', '--dist', local.dir));
  assert.equal(code, 1);
  assert.match(stdout, /^404 page: {3}3 wrong, asked for /m);
  const lines = stderr.split('\n');
  assert.match(lines[1], new RegExp(`^FAIL 404 page stylesheet ${url}/check-live-[0-9a-z]+/no-such-page/_astro/site\\.css: expected 200, got 404$`));
  assert.equal(lines[2], `FAIL 404 page link href="/": expected a URL under ${url}/, got ${server.origin}/; it is relative or lacks the base path, and the 404 page is served from any depth`);
  assert.equal(lines[3], `FAIL 404 page: expected a link home, to ${url}/, got none`);
  assert.equal(lines[5], 'FAIL: the deploy completed, and the live site is broken in the 3 ways listed above.');
  assert.equal(lines.slice(6).join('\n'), RECOVERY);
});

test('exit 1 when unknown URLs do not get the site page', async () => {
  const kept = live.read('404.html');
  live.remove('404.html');
  try {
    const { code, stderr } = await check(url, '--sha', SHA, '--timeout', '2', '--dist', local.dir);
    assert.equal(code, 1);
    assert.match(stderr, /FAIL route .*\/404\.html: expected 200, got 404\n/);
    assert.match(stderr, /FAIL unknown path .*: expected the site's own 404 page, got another page \(no pre\.art, no h1\); 404\.html is not in the deploy, or is not at its root\n/);
    assert.match(stderr, /Recovery, in this order:/);
  } finally {
    live.write('404.html', kept);
  }
});

test('exit 3 when the site gives no answer at all', async () => {
  // A port that was just in use and is closed again: nothing listens there.
  const gone = await serveDist();
  await gone.close();
  const { code, stderr } = await check(`${gone.origin}${BASE}`, '--sha', SHA, '--timeout', '0', '--dist', local.dir);
  assert.equal(code, 3);
  assert.equal(stderr, `COULD NOT MEASURE: ${gone.origin}${BASE}/version.json gave no answer in 0 s\ncause: ECONNREFUSED\n`);
});

test('exit 2 on wrong usage, and when there is no local build', async () => {
  const usage = 'usage: npm run check:live -- <url> [--sha <sha>] [--timeout <seconds>] [--dist <dir>]';
  const cases = [
    { args: [], says: 'no URL given\n' },
    { args: [url, url], says: 'one URL is wanted, 2 were given\n' },
    { args: ['wobbblefoot.github.io'], says: 'not a URL: wobbblefoot.github.io\n' },
    { args: [server.origin], says: `the URL must be the site's root, ending in the base path "${BASE}" of astro.config.mjs; got ${server.origin}\n` },
    { args: [url, '--sha', 'main'], says: '--sha takes a commit SHA of 7 to 40 hex characters, not "main"\n' },
    { args: [url, '--timeout', 'soon'], says: '--timeout takes a whole number, 0 or more\n' },
    { args: [url, '--retry'], says: "Unknown option '--retry'" },
  ];
  const answers = await Promise.all(cases.map(({ args }) => check(...args)));
  for (const [i, { code, stderr }] of answers.entries()) {
    assert.equal(code, 2, cases[i].args.join(' '));
    assert.ok(stderr.startsWith(cases[i].says), stderr);
    assert.ok(stderr.includes(usage), stderr);
  }

  const empty = mkdtempSync(join(tmpdir(), 'wf-no-build-'));
  try {
    const { code, stderr } = await check(url, '--sha', SHA, '--dist', empty);
    assert.equal(code, 2);
    assert.match(stderr, /^No build found in /);
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
});

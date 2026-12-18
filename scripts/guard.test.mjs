// Run with `npm test`. Runs `scripts/guard.mjs` itself on a stand-in build made from the real
// originals, so the flags, the exit codes and the printed text are the ones `npm run guard` has.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { makeDist } from './lib/test-dist.mjs';
import { BASE, ROOT } from './lib/site.mjs';

const GUARD = fileURLToPath(new URL('./guard.mjs', import.meta.url));
// The stand-in build uses the real base path and origin, and the fonts and art of prototypes/.
const SITE = { base: BASE, origin: 'https://wobbblefoot.github.io', root: ROOT, fontsFrom: 'prototypes/fonts', artFrom: 'prototypes/art' };

const dist = makeDist(SITE);
after(() => dist.cleanup());

/** @returns {Promise<{ code: number, stdout: string, stderr: string }>} */
function guard(...args) {
  return new Promise((done) => {
    execFile(process.execPath, [GUARD, ...args], (error, stdout, stderr) => {
      done({ code: error ? Number(error.code) : 0, stdout, stderr });
    });
  });
}

test('exit 0 on a sound build, with what was checked and where the fonts are', async () => {
  const { code, stdout, stderr } = await guard('--dist', dist.dir);
  assert.equal(stderr, '');
  assert.equal(code, 0, stdout);
  assert.equal(
    stdout,
    [
      `build guard: ${dist.dir}/ against prototypes/fonts/ and prototypes/art/`,
      `fonts and licence text: ${dist.dir}/fonts/`,
      '',
      'ok   fonts    fonts/jetbrains-mono-wf.woff2, fonts/jetbrains-mono-italic-wf.woff2 and fonts/OFL-JetBrainsMono.txt equal prototypes/fonts/ by sha256; no other woff2 file',
      'ok   art      3 pre.art in index.html, 1 pre.art in 404.html; each has exactly the text of its file in prototypes/art/',
      'ok   media    1 figure.media, each --ar equal to its img width / height and --w to its width; 1 img in articles, none outside a figure.media',
      `ok   preload  4 pages, each with one font preload, ${BASE}/fonts/jetbrains-mono-wf.woff2, which is the URL of its upright @font-face rule and a file in the build`,
      'ok   origin   4 HTML files and 1 CSS file, 19 fetched URLs, none off https://wobbblefoot.github.io',
      '',
      'PASS: 5 checks (fonts, art, media, preload, origin)',
      '',
    ].join('\n'),
  );
});

test('exit 1 on a mismatch, with one line for each', async () => {
  const home = dist.read('index.html');
  try {
    // The real wide wordmark starts with a row of spaces as wide as the art; a formatter that
    // trims it is the classic break. The width is read from the art, which the owner may
    // have redrawn (71 columns since DL-38, 73 before).
    const wide = readFileSync(join(ROOT, 'prototypes/art/wordmark-wide.txt'), 'utf8').split('\n')[0].length;
    assert.ok(home.includes(`\n${' '.repeat(wide)}\n`), 'the fixture holds the wide wordmark with its blank first row');
    dist.write('index.html', home.replace(`\n${' '.repeat(wide)}\n`, '\n').replace('</head>', '<link rel="preconnect" href="https://fonts.gstatic.com"></head>'));
    const { code, stdout, stderr } = await guard('--dist', dist.dir);
    assert.equal(code, 1);
    const lines = stdout.split('\n').filter((line) => line.startsWith('FAIL '));
    assert.equal(lines.length, 2, stdout);
    assert.match(
      lines[0],
      new RegExp(`^FAIL art: ${dist.dir}/index\\.html: expected pre\\.art\\.art-wide with the text of prototypes/art/wordmark-wide\\.txt, row 1 of 6: " {${wide}}" \\(${wide} characters\\); actual row 1 of 5: "██ ██ ██ .*" \\(${wide} characters\\)\\. Likely cause: only whitespace differs`),
    );
    assert.match(lines[1], new RegExp(`^FAIL origin: ${dist.dir}/index\\.html: .*; actual <link href> is https://fonts\\.gstatic\\.com\\. Likely cause: `));
    assert.match(stdout, /^ok {3}fonts /m);
    assert.equal(stderr, '\nFAIL: 2 of 5 checks failed, 2 lines above\n');
  } finally {
    dist.write('index.html', home);
  }
});

test('exit 2 when there is no build, and on a flag it does not know', async () => {
  const empty = mkdtempSync(join(tmpdir(), 'wf-no-build-'));
  try {
    const none = await guard('--dist', empty);
    assert.equal(none.code, 2);
    assert.match(none.stderr, /^No build found in .*Run `npm run build` first, or pass --dist <dir>\./);
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }
  const unknown = await guard('--fix');
  assert.equal(unknown.code, 2);
  assert.match(unknown.stderr, /Unknown option '--fix'[\s\S]*usage: npm run guard \[-- --dist <dir>\]/);
  const stray = await guard('dist');
  assert.equal(stray.code, 2);
  const noValue = await guard('--dist');
  assert.equal(noValue.code, 2);
});

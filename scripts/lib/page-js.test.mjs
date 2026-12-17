// Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectPageJs, isPrefetchScript, sizeReport } from './page-js.mjs';

const PAGE = '/base/';

/** A fake built site: URL path -> file text. */
function site(files) {
  return (url) => files[url] ?? null;
}

test('counts inline scripts and leaves data blocks out', () => {
  const html = `
    <script>var a = 1;</script>
    <script type="module">let b = 2;</script>
    <script type="application/ld+json">{"@type":"Person"}</script>
    <script type="speculationrules">{"prefetch":[]}</script>`;
  const found = collectPageJs(html, PAGE, site({}));
  assert.deepEqual(
    found.inline.map((s) => s.code),
    ['var a = 1;', 'let b = 2;'],
  );
  assert.deepEqual(found.files, []);
});

test('counts external scripts, resolved against the page', () => {
  const html = `<script type="module" src="/base/_astro/page.js"></script><script src="./local.js"></script>`;
  const found = collectPageJs(
    html,
    PAGE,
    site({ '/base/_astro/page.js': 'console.log(1)', '/base/local.js': 'console.log(2)' }),
  );
  assert.deepEqual(
    found.files.map((f) => f.url),
    ['/base/_astro/page.js', '/base/local.js'],
  );
  assert.equal(found.files[0].code, 'console.log(1)');
});

test('counts modulepreload links', () => {
  const html = `<link rel="modulepreload" href="/base/_astro/chunk.js"><link rel="stylesheet" href="/base/a.css">`;
  const found = collectPageJs(html, PAGE, site({ '/base/_astro/chunk.js': 'export{}' }));
  assert.deepEqual(
    found.files.map((f) => f.url),
    ['/base/_astro/chunk.js'],
  );
});

test('follows static and dynamic imports, each file once', () => {
  const html = `<script type="module" src="/base/_astro/a.js"></script><script type="module">import"/base/_astro/c.js";</script>`;
  const found = collectPageJs(
    html,
    PAGE,
    site({
      '/base/_astro/a.js': 'import{x}from"./b.js";import("./c.js");export*from"./b.js";',
      '/base/_astro/b.js': 'export const x=1;import"./a.js";',
      '/base/_astro/c.js': 'export default 3;',
    }),
  );
  assert.deepEqual(found.files.map((f) => f.url).sort(), [
    '/base/_astro/a.js',
    '/base/_astro/b.js',
    '/base/_astro/c.js',
  ]);
});

test('reports third-party scripts instead of counting them', () => {
  const html = `<script src="https://cdn.example.com/lib.js"></script><script src="//cdn.example.com/x.js"></script>`;
  const found = collectPageJs(html, PAGE, site({}));
  assert.deepEqual(found.thirdParty, ['https://cdn.example.com/lib.js', '//cdn.example.com/x.js']);
  assert.deepEqual(found.files, []);
});

test('reports a script the build does not contain', () => {
  const found = collectPageJs(`<script src="/base/gone.js"></script>`, PAGE, site({}));
  assert.deepEqual(found.missing, ['/base/gone.js']);
});

test('text that only looks like an import of an absent file is not an error', () => {
  const html = `<script type="module" src="/base/a.js"></script>`;
  const found = collectPageJs(
    html,
    PAGE,
    site({ '/base/a.js': 'const help = `write: import x from "./example.js"`;' }),
  );
  assert.deepEqual(found.missing, []);
  assert.deepEqual(
    found.files.map((f) => f.url),
    ['/base/a.js'],
  );
});

test('a page with no JavaScript is empty, not an error', () => {
  const found = collectPageJs('<p>hello</p>', PAGE, site({}));
  assert.deepEqual(found, { inline: [], files: [], thirdParty: [], missing: [] });
});

// A piece of Astro 7.5.2's prefetch script as it is built, and stand-ins for the site's own.
const PREFETCH = 'function l(e,t){if(e?.tagName!==`A`)return!1;let n=e.dataset.astroPrefetch;return n===`false`?!1:n===t}';
const HERO = 'const art=document.querySelector("[data-hero]");performance.mark("hero:live");';
const BUDGET = { total: 10_000, own: 3_000 };
/** Stands in for gzip: every character is one byte, so a test can set a size exactly. */
const length = (code) => code.length;
const found = (over) => ({ inline: [], files: [], thirdParty: [], missing: [], ...over });

test('the prefetch script is known by the attribute it reads, whatever its file is called', () => {
  assert.equal(isPrefetchScript(PREFETCH), true);
  assert.equal(isPrefetchScript('document.querySelectorAll("a[data-astro-prefetch]")'), true);
  assert.equal(isPrefetchScript(HERO), false);
  assert.equal(isPrefetchScript('link.rel = "prefetch"; // not Astro, only the word'), false);
});

test('the prefetch script is subtracted from the second budget, as a file or inline', () => {
  const asFile = sizeReport(found({ inline: [{ code: HERO }], files: [{ url: '/base/_astro/page.X1.js', code: PREFETCH }] }), length, BUDGET);
  assert.equal(asFile.total, HERO.length + PREFETCH.length);
  assert.equal(asFile.prefetch, PREFETCH.length);
  assert.equal(asFile.own, HERO.length);
  assert.equal(asFile.prefetchFound, true);
  assert.deepEqual(
    asFile.rows.map((row) => [row.name, row.prefetch]),
    [
      ['inline script 1', false],
      ['/base/_astro/page.X1.js', true],
    ],
  );
  assert.deepEqual(asFile.problems, []);

  const inline = sizeReport(found({ inline: [{ code: PREFETCH }, { code: HERO }] }), length, BUDGET);
  assert.equal(inline.own, HERO.length);
});

test('with no prefetch script nothing is subtracted, and the report says so', () => {
  const report = sizeReport(found({ files: [{ url: '/base/_astro/hero.js', code: HERO }] }), length, BUDGET);
  assert.equal(report.prefetchFound, false);
  assert.equal(report.prefetch, 0);
  assert.equal(report.own, report.total);
});

test('the scripts without the prefetch script may be 3,000 B and no more', () => {
  const files = (bytes) => [
    { url: '/base/_astro/page.js', code: PREFETCH },
    { url: '/base/_astro/hero.js', code: 'x'.repeat(bytes) },
  ];
  assert.deepEqual(sizeReport(found({ files: files(3_000) }), length, BUDGET).problems, []);
  assert.deepEqual(sizeReport(found({ files: files(3_001) }), length, BUDGET).problems, [
    "the scripts without Astro's prefetch script are 3,001 B gzipped, 1 B over the budget of 3,000 B",
  ]);
});

test('a prefetch script does not hide a total over 10,000 B', () => {
  const big = `${PREFETCH}${'x'.repeat(10_001 - PREFETCH.length)}`;
  const report = sizeReport(found({ files: [{ url: '/base/_astro/page.js', code: big }] }), length, BUDGET);
  assert.equal(report.own, 0);
  assert.deepEqual(report.problems, ['all scripts are 10,001 B gzipped, 1 B over the budget of 10,000 B']);
});

test('third-party and missing scripts are problems of the report', () => {
  const report = sizeReport(found({ thirdParty: ['https://cdn.example.com/lib.js'], missing: ['/base/gone.js'] }), length, BUDGET);
  assert.deepEqual(report.problems, ['third-party script: https://cdn.example.com/lib.js', 'script not in the build: /base/gone.js']);
  assert.deepEqual(report.rows, []);
});

test('raw bytes are counted as UTF-8', () => {
  const report = sizeReport(found({ inline: [{ code: '"█"' }] }), length, BUDGET);
  assert.equal(report.rows[0].raw, 5);
});

// Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectPageJs } from './page-js.mjs';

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

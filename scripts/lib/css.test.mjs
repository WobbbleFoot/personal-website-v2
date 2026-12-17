// Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cssUrls, fontFaces } from './css.mjs';

test('url() in each of its three spellings', () => {
  const css = `a{background:url(/a.png)} b{background:url( "/b.png" )} c{background:URL('/c.png')}`;
  assert.deepEqual(
    cssUrls(css).map((u) => u.value),
    ['/a.png', '/b.png', '/c.png'],
  );
});

test('@import as a string and as url(), with and without a space', () => {
  const css = `@import "https://x.example/a.css";@import url(https://x.example/b.css) screen;@import'c.css';`;
  assert.deepEqual(cssUrls(css), [
    { kind: '@import', value: 'https://x.example/a.css' },
    { kind: '@import', value: 'https://x.example/b.css' },
    { kind: '@import', value: 'c.css' },
  ]);
});

test('text in a comment or an ordinary string is not a URL', () => {
  const css = `/* url(https://x.example/no.png) */ a::after{content:"url(https://x.example/no.png)"} b{content:'/* '}c{background:url(/yes.png)}/* open`;
  assert.deepEqual(cssUrls(css), [{ kind: 'url()', value: '/yes.png' }]);
});

test('a bare url() may hold what looks like a comment, and escapes are undone', () => {
  assert.deepEqual(
    cssUrls(`a{background:url(//x.example/*/a.png)}b{background:url(a\\29 b.png)}c{background:url("\\2f\\2f x.example/c.png")}`).map((u) => u.value),
    ['//x.example/*/a.png', 'a)b.png', '//x.example/c.png'],
  );
});

test('a word that only ends in url is not url()', () => {
  assert.deepEqual(cssUrls(`a{background:my-url(/a.png)}`), []);
});

test('font faces: family with or without quotes, style, and the url() of src', () => {
  const css = `
    @font-face { font-family: "JetBrains Mono WF"; src: url("/base/fonts/up.woff2") format("woff2"); font-weight: 400 700; font-style: normal; font-display: swap; }
    @font-face{font-family:JetBrains Mono WF;src:url(/base/fonts/it.woff2)format("woff2");font-style:italic}
    @font-face { font-family: "WF Fallback Menlo"; src: local("Menlo Regular"), local("Menlo"); size-adjust: 103.81%; }
    @font-face { font-family: 'No Style'; src: local("x"), url(a.woff2), url(b.woff) }`;
  assert.deepEqual(fontFaces(css), [
    { family: 'JetBrains Mono WF', style: 'normal', urls: ['/base/fonts/up.woff2'] },
    { family: 'JetBrains Mono WF', style: 'italic', urls: ['/base/fonts/it.woff2'] },
    { family: 'WF Fallback Menlo', style: 'normal', urls: [] },
    { family: 'No Style', style: 'normal', urls: ['a.woff2', 'b.woff'] },
  ]);
});

test('a font face in a comment is not a font face', () => {
  assert.deepEqual(fontFaces(`/* @font-face { font-family: "X"; src: url(x.woff2) } */ a{color:red}`), []);
});

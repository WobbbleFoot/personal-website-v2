// Run with `npm test`. Plain node:test, no dependencies: Node imports the .ts file directly.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildHref } from './href.ts';

const BASE = '/personal-website-v2/';

test('home is the base with a trailing slash', () => {
  assert.equal(buildHref(BASE, '/'), '/personal-website-v2/');
  assert.equal(buildHref(BASE, ''), '/personal-website-v2/');
});

test('pages get the base and a trailing slash', () => {
  assert.equal(buildHref(BASE, '/about'), '/personal-website-v2/about/');
  assert.equal(buildHref(BASE, '/about/'), '/personal-website-v2/about/');
  assert.equal(buildHref(BASE, 'about'), '/personal-website-v2/about/');
  assert.equal(buildHref(BASE, '/blog/sample-post'), '/personal-website-v2/blog/sample-post/');
});

test('files keep their name', () => {
  assert.equal(buildHref(BASE, '/feed.xml'), '/personal-website-v2/feed.xml');
  assert.equal(buildHref(BASE, '/img/a.b.png'), '/personal-website-v2/img/a.b.png');
});

test('a fragment or query is carried through', () => {
  assert.equal(buildHref(BASE, '/about#team'), '/personal-website-v2/about/#team');
  assert.equal(buildHref(BASE, '/blog?page=2'), '/personal-website-v2/blog/?page=2');
  assert.equal(buildHref(BASE, '/#top'), '/personal-website-v2/#top');
  assert.equal(buildHref(BASE, '/a?b=1#c'), '/personal-website-v2/a/?b=1#c');
});

test('the base may come with or without its trailing slash', () => {
  assert.equal(buildHref('/personal-website-v2', '/about'), '/personal-website-v2/about/');
  assert.equal(buildHref('/personal-website-v2', '/'), '/personal-website-v2/');
});

test('a root deploy (base "/") needs no other change', () => {
  assert.equal(buildHref('/', '/'), '/');
  assert.equal(buildHref('/', '/about'), '/about/');
  assert.equal(buildHref('/', '/feed.xml'), '/feed.xml');
});

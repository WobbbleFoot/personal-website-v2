// Run with `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { auditWindows, DEFAULT_WIDTHS, list, parseBrowser, parseDpr, parseWidths, pickRoutes, variant } from './shots-flags.mjs';

test('the default widths are the six of DL-12', () => {
  assert.deepEqual(parseWidths([]), [320, 360, 390, 412, 768, 1440, 1499, 1500, 1920, 2239, 2240, 2560]);
  assert.equal(parseWidths([]), DEFAULT_WIDTHS);
});

test('--width takes whole numbers, each once', () => {
  assert.deepEqual(parseWidths(['320', '1440', '320']), [320, 1440]);
});

test('--width rejects anything that is not a whole number of px', () => {
  for (const bad of ['wide', '360px', '12.5', '0', '-320', '']) {
    assert.throws(() => parseWidths(['320', bad]), /--width takes whole numbers/, bad);
  }
});

test('--browser is one of the three engines, Chromium by default', () => {
  assert.equal(parseBrowser(undefined), 'chromium');
  assert.equal(parseBrowser('webkit'), 'webkit');
  assert.throws(() => parseBrowser('safari'), /--browser takes one of chromium, firefox, webkit; got "safari"/);
});

test('--dpr is a ratio above 0, 1 by default', () => {
  assert.equal(parseDpr(undefined), 1);
  assert.equal(parseDpr('1.25'), 1.25);
  assert.equal(parseDpr('2'), 2);
  for (const bad of ['0', 'two', '1,5', '9', '1.']) assert.throws(() => parseDpr(bad), /--dpr takes a number/, bad);
});

const BUILT = ['/base/', '/base/about/', '/base/blog/sample-post/', '/base/404.html'];

test('--route picks routes by their path without the base, in the build order', () => {
  assert.deepEqual(pickRoutes([], BUILT, '/base'), BUILT);
  assert.deepEqual(pickRoutes(['/404.html', '/'], BUILT, '/base'), ['/base/', '/base/404.html']);
  assert.deepEqual(pickRoutes(['/about/'], ['/', '/about/'], ''), ['/about/']);
});

test('--route rejects a route the build does not have, and lists the ones it has', () => {
  assert.throws(() => pickRoutes(['/about'], BUILT, '/base'), /the build has no \/about\. Its routes are \/, \/about\/, \/blog\/sample-post\/, \/404\.html/);
  assert.throws(() => pickRoutes(['/base/about/'], BUILT, '/base'), /the build has no \/base\/about\//);
});

test('a run that is not the reference run marks its files', () => {
  assert.equal(variant({}), '');
  assert.equal(variant({ browser: 'chromium', dpr: 1, blockFonts: false }), '');
  assert.equal(variant({ browser: 'firefox' }), '.firefox');
  assert.equal(variant({ browser: 'webkit', dpr: 1.5, blockFonts: true }), '.webkit.dpr1.5.nofont');
});

test('lists read as a sentence', () => {
  assert.equal(list([320]), '320');
  assert.equal(list([320, 360]), '320 and 360');
  assert.equal(list([320, 360, 768]), '320, 360 and 768');
});

test('the home page is audited in eight more windows for the character\'s band, other pages are not', () => {
  const home = auditWindows({ widths: DEFAULT_WIDTHS, given: false, route: '/' });
  assert.deepEqual(home.slice(0, 12), DEFAULT_WIDTHS.map((width) => ({ width, height: 900, tag: String(width) })));
  assert.deepEqual(
    home.slice(12).map((window) => window.tag),
    ['519', '520', '749', '750', '1920 x 857', '1920 x 858', '2560 x 1286', '2560 x 1287'],
  );
  assert.deepEqual(home.at(-1), { width: 2560, height: 1287, tag: '2560 x 1287' });
  assert.equal(auditWindows({ widths: DEFAULT_WIDTHS, given: false, route: '/about/' }).length, 12);
});

test('with --width only the widths given are audited, on the home page too', () => {
  assert.deepEqual(auditWindows({ widths: [360, 1920], given: true, route: '/' }), [
    { width: 360, height: 900, tag: '360' },
    { width: 1920, height: 900, tag: '1920' },
  ]);
});

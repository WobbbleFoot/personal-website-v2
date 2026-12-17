// Run with `npm test`. The parts of the live check that need no server: a fake `get` answers.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { check404, checkRoutes, makeGet, read404Page, shaMatches, siteRoot, waitForSha } from './live.mjs';

const ROOT = 'https://site.example/base';
const SHA = '0123456789abcdef0123456789abcdef01234567';
const ok = (text = '') => ({ status: 200, text, error: null });
const status = (code, text = '') => ({ status: code, text, error: null });
const dead = (why = 'ECONNREFUSED') => ({ status: 0, text: '', error: new Error(why) });

/** A `get` that answers from a table of URL to answer; anything else is a 404 with `fallback`. */
function site(table, fallback = '') {
  const asked = [];
  const get = async (url) => {
    asked.push(url);
    return table[url] ?? status(404, fallback);
  };
  return { get, asked };
}

describe('siteRoot and shaMatches', () => {
  test('the root loses its trailing slash, query and fragment', () => {
    assert.equal(siteRoot('https://site.example/base/'), ROOT);
    assert.equal(siteRoot('https://site.example/base'), ROOT);
    assert.equal(siteRoot('https://site.example/base//?x=1#top'), ROOT);
    assert.equal(siteRoot('http://127.0.0.1:4321/base'), 'http://127.0.0.1:4321/base');
    assert.equal(siteRoot('https://site.example'), 'https://site.example');
  });

  test('only an http or https URL is a site', () => {
    assert.throws(() => siteRoot('site.example/base'), /not a URL: site\.example\/base/);
    assert.throws(() => siteRoot('file:///tmp/dist'), /not an http or https URL/);
  });

  test('a SHA matches itself, in any case, or a prefix of 7 or more', () => {
    assert.equal(shaMatches(SHA, SHA), true);
    assert.equal(shaMatches(SHA.toUpperCase(), SHA), true);
    assert.equal(shaMatches(SHA, '0123456'), true);
    assert.equal(shaMatches(SHA, '012345'), false);
    assert.equal(shaMatches(SHA, `${SHA.slice(0, 39)}0`), false);
    assert.equal(shaMatches(null, SHA), false);
    assert.equal(shaMatches('', ''), false);
  });
});

describe('makeGet', () => {
  test('asks past every cache and does not follow redirects', async () => {
    const calls = [];
    const get = makeGet(async (url, init) => {
      calls.push({ url: String(url), init });
      return new Response('moved', { status: 301, headers: { location: '/elsewhere/' } });
    }, 'stamp');
    const answer = await get('https://site.example/base/about/?a=1');
    assert.deepEqual({ status: answer.status, text: answer.text, error: answer.error }, { status: 301, text: 'moved', error: null });
    assert.equal(calls[0].url, 'https://site.example/base/about/?a=1&check-live=stamp');
    assert.equal(calls[0].init.cache, 'no-store');
    assert.equal(calls[0].init.redirect, 'manual');
  });

  test('a request that gets no answer is status 0 with the cause, not an exception', async () => {
    const get = makeGet(async () => {
      throw new TypeError('fetch failed', { cause: Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:1'), { code: 'ECONNREFUSED' }) });
    });
    const answer = await get('http://127.0.0.1:1/base/');
    assert.equal(answer.status, 0);
    assert.equal(answer.error?.message, 'ECONNREFUSED');
  });
});

describe('waitForSha', () => {
  /** A clock that only moves when the check sleeps, and a `get` that plays a list of answers. */
  function world(answers) {
    let time = 0;
    const asked = [];
    return {
      asked,
      now: () => time,
      sleep: async (ms) => {
        time += ms;
      },
      get: async (url) => {
        asked.push(url);
        return answers[Math.min(asked.length, answers.length) - 1];
      },
    };
  }
  const stamp = (sha) => ok(JSON.stringify({ sha }));

  test('live on the first request', async () => {
    const w = world([stamp(SHA)]);
    const result = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 120_000, ...w });
    assert.deepEqual(result, { live: true, found: SHA, why: '', answered: true, firstError: null, attempts: 1 });
    assert.deepEqual(w.asked, [`${ROOT}/version.json?try=1`]);
  });

  test('the old build first, then the new one', async () => {
    const w = world([stamp('f'.repeat(40)), status(404), dead(), stamp(SHA)]);
    const result = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 120_000, ...w });
    assert.equal(result.live, true);
    assert.equal(result.attempts, 4);
    assert.equal(w.now(), 15_000);
    assert.equal(w.asked[3], `${ROOT}/version.json?try=4`);
  });

  test('time runs out on another commit: the SHA found is reported', async () => {
    const old = 'f'.repeat(40);
    const w = world([stamp(old)]);
    const result = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 12_000, ...w });
    assert.deepEqual(result, { live: false, found: old, why: '', answered: true, firstError: null, attempts: 4 });
    assert.equal(w.now(), 12_000);
  });

  test('time runs out with no stamp at all: the reason is reported', async () => {
    const none = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 0, ...world([status(404)]) });
    assert.deepEqual([none.live, none.found, none.why, none.answered, none.attempts], [false, null, 'version.json answered 404', true, 1]);
    const html = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 0, ...world([ok('<!doctype html>')]) });
    assert.equal(html.why, 'version.json is not JSON');
    const empty = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 0, ...world([ok('{}')]) });
    assert.equal(empty.why, 'version.json has no "sha"');
  });

  test('a site that never answers was not measured', async () => {
    const result = await waitForSha({ root: ROOT, wanted: SHA, timeoutMs: 5000, ...world([dead('ENOTFOUND')]) });
    assert.equal(result.live, false);
    assert.equal(result.answered, false);
    assert.equal(result.firstError?.message, 'ENOTFOUND');
    assert.equal(result.why, 'no answer (ENOTFOUND)');
  });
});

describe('checkRoutes', () => {
  test('each route is asked for under the root, and every answer but 200 is a line', async () => {
    const { get, asked } = site({
      [`${ROOT}/`]: ok(),
      [`${ROOT}/about/`]: status(301),
      [`${ROOT}/blog/`]: dead('UND_ERR_CONNECT_TIMEOUT'),
      [`${ROOT}/404.html`]: ok(),
    });
    const failures = await checkRoutes({ root: ROOT, base: '/local', routes: ['/local/', '/local/about/', '/local/blog/', '/local/gone/', '/local/404.html'], get });
    assert.deepEqual(asked, [`${ROOT}/`, `${ROOT}/about/`, `${ROOT}/blog/`, `${ROOT}/gone/`, `${ROOT}/404.html`]);
    assert.deepEqual(failures, [
      `route ${ROOT}/about/: expected 200, got 301`,
      `route ${ROOT}/blog/: expected 200, got no answer (UND_ERR_CONNECT_TIMEOUT)`,
      `route ${ROOT}/gone/: expected 200, got 404`,
    ]);
  });
});

const UNKNOWN = `${ROOT}/check-live-t/no-such-page/`;
const CSS = '@font-face{font-family:JetBrains Mono WF;src:url(/base/fonts/up.woff2)format("woff2")}@font-face{font-family:JetBrains Mono WF;src:url(../fonts/it.woff2);font-style:italic}@font-face{font-family:WF Fallback Menlo;src:local("Menlo")}';
function notFoundPage({ head, body } = {}) {
  return `<!doctype html><html><head>
    ${head ?? '<link rel="preload" href="/base/fonts/up.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/base/_astro/site.css">'}
    </head><body><nav><a href="/base/">WobbbleFoot</a> <a href="/base/about/">about</a> <a href="https://github.com/">GitHub</a> <a href="#main">Skip</a></nav>
    <pre class="art" aria-hidden="true">██  ██</pre><h1>Page not found</h1>
    ${body ?? '<a class="btn" href="/base/">Go home</a>'}</body></html>`;
}
const GOOD = {
  [`${ROOT}/_astro/site.css`]: ok(CSS),
  [`${ROOT}/fonts/up.woff2`]: ok(),
  [`${ROOT}/fonts/it.woff2`]: ok(),
  [`${ROOT}/`]: ok(),
};

describe('read404Page', () => {
  test('the site page: art, h1, absolute URLs, and which links go home', () => {
    const page = read404Page(notFoundPage({ body: '<a href="/">Home</a> <a href="about/">About</a> <a href="../../">Up</a> <a href="https://site.example/">Owner</a>' }), UNKNOWN, ROOT);
    assert.equal(page.isSitePage, true);
    assert.deepEqual(page.stylesheets, [`${ROOT}/_astro/site.css`]);
    assert.deepEqual(page.fontPreloads, [`${ROOT}/fonts/up.woff2`]);
    // `../../` lands on the root from this depth only, so it is not a home link.
    assert.deepEqual(page.homeLinks, ['/base/']);
    assert.deepEqual(page.strayLinks, [
      { href: '/', resolved: 'https://site.example/' },
      { href: 'about/', resolved: `${UNKNOWN}about/` },
      { href: '../../', resolved: `${ROOT}/` },
    ]);
  });

  test('another page: GitHub\'s own 404 has neither the art nor our markup', () => {
    const page = read404Page('<!doctype html><title>Page not found</title><h1>404</h1><p>File not found</p>', UNKNOWN, ROOT);
    assert.deepEqual([page.isSitePage, page.hasArt, page.hasH1], [false, false, true]);
  });
});

describe('check404', () => {
  const run = (table, html) => check404({ root: ROOT, stamp: 't', ...site(table, html) });

  test('the site page with everything in place', async () => {
    const { get, asked } = site(GOOD, notFoundPage());
    const result = await check404({ root: ROOT, get, stamp: 't' });
    assert.deepEqual(result, { url: UNKNOWN, failures: [] });
    assert.deepEqual(asked, [UNKNOWN, `${ROOT}/_astro/site.css`, `${ROOT}/fonts/up.woff2`, `${ROOT}/fonts/it.woff2`, `${ROOT}/`]);
  });

  test('an unknown URL that answers 200', async () => {
    const result = await run({ ...GOOD, [UNKNOWN]: ok(notFoundPage()) });
    assert.deepEqual(result.failures, [`unknown path ${UNKNOWN}: expected 404, got 200`]);
  });

  test('a 404 that is not the site page', async () => {
    const result = await run(GOOD, '<h1>404</h1><p>There isn\'t a GitHub Pages site here.</p>');
    assert.deepEqual(result.failures, [
      `unknown path ${UNKNOWN}: expected the site's own 404 page, got another page (no pre.art); 404.html is not in the deploy, or is not at its root`,
    ]);
  });

  test('a relative stylesheet, which is under the unknown path', async () => {
    const head = '<link rel="preload" href="/base/fonts/up.woff2" as="font" crossorigin><link rel="stylesheet" href="_astro/site.css">';
    const result = await run(GOOD, notFoundPage({ head }));
    assert.deepEqual(result.failures, [`404 page stylesheet ${UNKNOWN}_astro/site.css: expected 200, got 404`]);
  });

  test('a font the stylesheet names but the site does not have, and no preload', async () => {
    const { [`${ROOT}/fonts/it.woff2`]: gone, ...rest } = GOOD;
    assert.ok(gone);
    const result = await run(rest, notFoundPage({ head: '<link rel="stylesheet" href="/base/_astro/site.css">' }));
    assert.deepEqual(result.failures, ['404 page: expected a font preload, got none', `404 page font ${ROOT}/fonts/it.woff2: expected 200, got 404`]);
  });

  test('inline CSS with a relative font URL breaks at depth', async () => {
    const head = `<link rel="preload" href="/base/fonts/up.woff2" as="font" crossorigin><style>@font-face{font-family:"JetBrains Mono WF";src:url(fonts/up.woff2)}</style>`;
    const result = await run(GOOD, notFoundPage({ head }));
    assert.deepEqual(result.failures, [`404 page font ${UNKNOWN}fonts/up.woff2: expected 200, got 404`]);
  });

  test('no stylesheet of any kind', async () => {
    const result = await run(GOOD, notFoundPage({ head: '<link rel="preload" href="/base/fonts/up.woff2" as="font" crossorigin>' }));
    assert.deepEqual(result.failures, ['404 page: expected a stylesheet, got none, linked or inline']);
  });

  test('a home link without the base path, and no working home link', async () => {
    const result = await run(GOOD, notFoundPage({ body: '<a class="btn" href="/">Go home</a>' }).replace('<a href="/base/">WobbbleFoot</a>', ''));
    assert.deepEqual(result.failures, [
      `404 page link href="/": expected a URL under ${ROOT}/, got https://site.example/; it is relative or lacks the base path, and the 404 page is served from any depth`,
      `404 page: expected a link home, to ${ROOT}/, got none`,
    ]);
  });

  test('a home link that is right, to a home page that is down', async () => {
    const result = await run({ ...GOOD, [`${ROOT}/`]: status(500) }, notFoundPage());
    assert.deepEqual(result.failures, [`404 page home link ${ROOT}/: expected 200, got 500`]);
  });

  test('a site that stops answering', async () => {
    const result = await check404({ root: ROOT, stamp: 't', get: async () => dead('ECONNRESET') });
    assert.deepEqual(result.failures, [`unknown path ${UNKNOWN}: expected 404, got no answer (ECONNRESET)`]);
  });
});

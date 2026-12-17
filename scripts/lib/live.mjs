// The live check (DL-17), without its command line: wait for a commit to be live, then ask
// the deployed site for every route and for its 404 page. Everything takes the function that
// fetches, so the tests can run it without a network. scripts/check-live.mjs is the command.
import { FONT_FAMILY } from './build-guard.mjs';
import { fontFaces } from './css.mjs';
import { attr, elements, hasWord, is, parseHtml, textContent } from './html.mjs';

/** How long one request may take before it counts as unanswered. */
const REQUEST_TIMEOUT_MS = 15_000;

/**
 * @typedef {{ status: number, text: string, error: Error | null }} Answer
 *   `status` is 0 and `error` is set when the request got no answer at all.
 * @typedef {(url: string) => Promise<Answer>} Get
 */

/**
 * The deployed site's root from the command line, without a trailing slash.
 * @returns {string}
 * @throws {Error} when it is not an http(s) URL
 */
export function siteRoot(input) {
  let url;
  try {
    url = new URL(input);
  } catch {
    throw new Error(`not a URL: ${input}`);
  }
  if (!/^https?:$/.test(url.protocol)) throw new Error(`not an http or https URL: ${input}`);
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
}

/** True when the live build is the wanted commit. A short SHA, 7 characters or more, also matches. */
export function shaMatches(found, wanted) {
  if (typeof found !== 'string' || found === '' || wanted === '') return false;
  const a = found.toLowerCase();
  const b = wanted.toLowerCase();
  return a === b || (b.length >= 7 && a.startsWith(b));
}

/**
 * A `Get` over `fetch`. Every request carries a query that no cache has seen, asks for no
 * cached copy, and does not follow redirects: a route that redirects is not a route that works.
 * @param {typeof fetch} [fetchImpl]
 * @param {string} [stamp]   the cache-busting value
 * @returns {Get}
 */
export function makeGet(fetchImpl = fetch, stamp = Date.now().toString(36)) {
  return async (url) => {
    const busted = new URL(url);
    busted.searchParams.set('check-live', stamp);
    try {
      const response = await fetchImpl(busted, {
        cache: 'no-store',
        redirect: 'manual',
        headers: { 'cache-control': 'no-cache' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      return { status: response.status, text: await response.text(), error: null };
    } catch (error) {
      const cause = /** @type {any} */ (error)?.cause;
      const why = cause?.code ?? cause?.message ?? /** @type {Error} */ (error).message;
      return { status: 0, text: '', error: new Error(String(why)) };
    }
  };
}

/** What `version.json` says: the SHA, or a short reason there is none. */
function readStamp(answer) {
  if (answer.error) return { sha: null, why: `no answer (${answer.error.message})` };
  if (answer.status !== 200) return { sha: null, why: `version.json answered ${answer.status}` };
  try {
    const sha = JSON.parse(answer.text).sha;
    return typeof sha === 'string' && sha !== '' ? { sha, why: '' } : { sha: null, why: 'version.json has no "sha"' };
  } catch {
    return { sha: null, why: 'version.json is not JSON' };
  }
}

/**
 * Ask `<root>/version.json` for the build's commit until it is the wanted one or time is up.
 * @param {object} options
 * @param {string} options.root        the site root, without a trailing slash
 * @param {string} options.wanted      the commit SHA the deploy should carry
 * @param {number} options.timeoutMs
 * @param {number} [options.intervalMs]
 * @param {Get} options.get
 * @param {(ms: number) => Promise<unknown>} [options.sleep]
 * @param {() => number} [options.now]
 * @returns {Promise<{ live: boolean, found: string | null, why: string, answered: boolean, firstError: Error | null, attempts: number }>}
 *   `found` is the last SHA seen; `why` says why there is none; `answered` is false when no
 *   request ever got an HTTP answer, which is "could not measure" and not a failed check.
 */
export async function waitForSha({ root, wanted, timeoutMs, intervalMs = 5000, get, sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), now = Date.now }) {
  const deadline = now() + timeoutMs;
  let found = null;
  let why = '';
  let answered = false;
  let firstError = null;
  for (let attempts = 1; ; attempts++) {
    // A new query each time: a CDN that cached the old stamp under one URL cannot hide the new one.
    const answer = await get(`${root}/version.json?try=${attempts}`);
    if (answer.error) firstError ??= answer.error;
    else answered = true;
    const stamp = readStamp(answer);
    // An HTTP answer replaces what was known. No answer at all keeps the last SHA seen.
    if (answer.error === null) ({ sha: found, why } = stamp);
    else if (found === null) why = stamp.why;
    if (shaMatches(stamp.sha, wanted)) return { live: true, found, why, answered, firstError, attempts };
    const left = deadline - now();
    if (left <= 0) return { live: false, found, why, answered, firstError, attempts };
    await sleep(Math.min(intervalMs, left));
  }
}

/**
 * Every route of the local build answers 200 on the deployed site.
 * @param {object} options
 * @param {string} options.root       the site root, without a trailing slash
 * @param {string} options.base       the base path the routes carry, without a trailing slash
 * @param {string[]} options.routes   URL paths with the base, as `listRoutes()` gives them
 * @param {Get} options.get
 * @returns {Promise<string[]>}   one line per route that did not answer 200
 */
export async function checkRoutes({ root, base, routes, get }) {
  const failures = [];
  for (const route of routes) {
    const url = root + route.slice(base.length);
    const answer = await get(url);
    if (answer.status !== 200) failures.push(`route ${url}: expected 200, got ${describeAnswer(answer)}`);
  }
  return failures;
}

function describeAnswer(answer) {
  return answer.error ? `no answer (${answer.error.message})` : String(answer.status);
}

/** True when a URL as written has no scheme and no host, so the page's own URL decides where it goes. */
function isLocal(href) {
  return !/^([a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(href.trim());
}

/**
 * What the check needs from the page an unknown URL answered with.
 * @param {string} html
 * @param {string} pageUrl   the unknown URL that was asked for
 * @param {string} root      the site root, without a trailing slash
 * @returns {{
 *   isSitePage: boolean, hasArt: boolean, hasH1: boolean,
 *   stylesheets: string[], inlineCss: string[], fontPreloads: string[],
 *   homeLinks: string[], strayLinks: { href: string, resolved: string }[],
 * }}
 *   URLs are absolute. `homeLinks` are the hrefs of links that land on the site root.
 *   `strayLinks` are links written without a host that do not start at the base path: a
 *   relative URL, or a missing base path. Each href is listed once.
 */
export function read404Page(html, pageUrl, root) {
  const doc = parseHtml(html);
  const all = [...elements(doc)];
  const absolute = (href) => {
    try {
      return new URL(href, pageUrl).href;
    } catch {
      return null;
    }
  };
  const hrefs = (test) => all.filter(test).map((el) => absolute(attr(el, 'href') ?? '')).filter((url) => url !== null);

  const site = new URL(`${root}/`);
  const homeLinks = [];
  const strayLinks = [];
  for (const el of all) {
    const href = attr(el, 'href')?.trim() ?? '';
    if (el.tagName !== 'a' || href === '' || href.startsWith('#')) continue;
    const resolved = absolute(href);
    if (resolved === null) continue;
    const url = new URL(resolved);
    // Written without a host, a link must start at the base path: a relative one works at one
    // depth only, and one from `/` without the base path leaves the site.
    if (isLocal(href) && (!href.startsWith('/') || !url.pathname.startsWith(site.pathname))) {
      if (!strayLinks.some((link) => link.href === href)) strayLinks.push({ href, resolved });
    } else if (url.origin === site.origin && url.pathname === site.pathname) homeLinks.push(href);
  }

  const hasArt = all.some((el) => is(el, 'pre', 'art'));
  const hasH1 = all.some((el) => el.tagName === 'h1');
  return {
    isSitePage: hasArt && hasH1,
    hasArt,
    hasH1,
    stylesheets: hrefs((el) => el.tagName === 'link' && hasWord(el, 'rel', 'stylesheet')),
    inlineCss: all.filter((el) => el.tagName === 'style').map(textContent),
    fontPreloads: hrefs((el) => el.tagName === 'link' && hasWord(el, 'rel', 'preload') && (attr(el, 'as') ?? '').toLowerCase() === 'font'),
    homeLinks,
    strayLinks,
  };
}

/** The absolute URLs of the web font's files, as a stylesheet at `from` names them. */
function fontUrls(css, from) {
  return fontFaces(css)
    .filter((face) => face.family.toLowerCase() === FONT_FAMILY.toLowerCase() && face.urls.length > 0 && URL.canParse(face.urls[0], from))
    .map((face) => new URL(face.urls[0], from).href);
}

/**
 * An unknown two-segment path answers 404 with the site's own page; that page's stylesheets
 * and font files answer 200; and its links, the home link among them, resolve under the base
 * path. Two segments, because a relative URL on the 404 page works one level deep by luck.
 * @param {object} options
 * @param {string} options.root   the site root, without a trailing slash
 * @param {Get} options.get
 * @param {string} [options.stamp]   makes the unknown path one no cache has seen
 * @returns {Promise<{ url: string, failures: string[] }>}
 */
export async function check404({ root, get, stamp = Date.now().toString(36) }) {
  const url = `${root}/check-live-${stamp}/no-such-page/`;
  const failures = [];
  const answer = await get(url);
  if (answer.error) return { url, failures: [`unknown path ${url}: expected 404, got ${describeAnswer(answer)}`] };
  if (answer.status !== 404) failures.push(`unknown path ${url}: expected 404, got ${answer.status}`);

  const page = read404Page(answer.text, url, root);
  if (!page.isSitePage) {
    const missing = [page.hasArt ? null : 'no pre.art', page.hasH1 ? null : 'no h1'].filter(Boolean).join(', ');
    failures.push(`unknown path ${url}: expected the site's own 404 page, got another page (${missing}); 404.html is not in the deploy, or is not at its root`);
    return { url, failures };
  }

  const sheets = page.inlineCss.map((css) => ({ css, from: url }));
  if (page.stylesheets.length === 0 && page.inlineCss.length === 0) failures.push(`404 page: expected a stylesheet, got none, linked or inline`);
  for (const sheet of page.stylesheets) {
    const got = await get(sheet);
    if (got.status === 200) sheets.push({ css: got.text, from: sheet });
    else failures.push(`404 page stylesheet ${sheet}: expected 200, got ${describeAnswer(got)}`);
  }

  if (page.fontPreloads.length === 0) failures.push('404 page: expected a font preload, got none');
  const fonts = new Set([...page.fontPreloads, ...sheets.flatMap((sheet) => fontUrls(sheet.css, sheet.from))]);
  for (const font of fonts) {
    const got = await get(font);
    if (got.status !== 200) failures.push(`404 page font ${font}: expected 200, got ${describeAnswer(got)}`);
  }

  for (const { href, resolved } of page.strayLinks) {
    failures.push(`404 page link href="${href}": expected a URL under ${root}/, got ${resolved}; it is relative or lacks the base path, and the 404 page is served from any depth`);
  }
  if (page.homeLinks.length === 0) {
    failures.push(`404 page: expected a link home, to ${root}/, got none`);
  } else {
    const got = await get(`${root}/`);
    if (got.status !== 200) failures.push(`404 page home link ${root}/: expected 200, got ${describeAnswer(got)}`);
  }
  return { url, failures };
}

// Find every piece of JavaScript a built page ships, and size it against the budgets. Pure:
// the caller supplies the HTML, a function that reads a file of the built site by its URL
// path, and a function that gzips.

const JS_TYPES = new Set(['', 'module', 'text/javascript', 'application/javascript']);
const SCRIPT_TAG = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const LINK_TAG = /<link\b([^>]*)>/gi;
// import"./a.js"  import{x}from"./a.js"  export*from"./a.js"  import("./a.js")
const IMPORT = /\b(?:import|from)\s*\(?\s*["'`]([^"'`\s]+)["'`]/g;

function attr(attrs, name) {
  const match = attrs.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3]) : null;
}

function isThirdParty(specifier) {
  return /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(specifier);
}

/** Resolve a specifier against the URL path it appears in. Returns a site URL path. */
function resolve(specifier, fromUrl) {
  return new URL(specifier, new URL(fromUrl, 'http://site.invalid')).pathname;
}

/**
 * @param {string} html      the built page
 * @param {string} pageUrl   its URL path, such as `/personal-website-v2/`
 * @param {(url: string) => string | null} read   text of a built file by URL path, or null
 * @returns {{
 *   inline: { code: string }[],
 *   files: { url: string, code: string }[],
 *   thirdParty: string[],
 *   missing: string[],
 * }}
 *   `inline` and `files` are the JavaScript the page loads: inline scripts, script files,
 *   module preloads, and every module those import, statically or dynamically. Each file is
 *   listed once. Data blocks such as JSON-LD are not JavaScript and are left out.
 *   `thirdParty` lists scripts from another origin; `missing` lists files the build lacks.
 */
export function collectPageJs(html, pageUrl, read) {
  const inline = [];
  const files = [];
  const thirdParty = [];
  const missing = [];
  const seen = new Set();

  // `fromHtml`: named by a tag in the page, so its absence is a real fault. A path found by
  // scanning code may be text that only looks like an import, so an absent one is skipped.
  function addFile(specifier, fromUrl, fromHtml) {
    if (isThirdParty(specifier)) {
      if (!thirdParty.includes(specifier)) thirdParty.push(specifier);
      return;
    }
    const url = resolve(specifier, fromUrl);
    if (seen.has(url)) return;
    seen.add(url);
    const code = read(url);
    if (code === null) {
      if (fromHtml) missing.push(url);
      return;
    }
    files.push({ url, code });
    followImports(code, url);
  }

  function followImports(code, fromUrl) {
    for (const match of code.matchAll(IMPORT)) {
      const specifier = match[1];
      // Only paths and URLs can be fetched by a browser; a bare word is not an import here.
      if (/^(?:\.{0,2}\/|[a-z][a-z0-9+.-]*:)/i.test(specifier)) addFile(specifier, fromUrl, false);
    }
  }

  for (const [, attrs, body] of html.matchAll(SCRIPT_TAG)) {
    const type = (attr(attrs, 'type') ?? '').trim().toLowerCase();
    if (!JS_TYPES.has(type)) continue;
    const src = attr(attrs, 'src');
    if (src !== null) {
      addFile(src, pageUrl, true);
    } else if (body.trim() !== '') {
      const code = body.trim();
      inline.push({ code });
      followImports(code, pageUrl);
    }
  }

  for (const [, attrs] of html.matchAll(LINK_TAG)) {
    if ((attr(attrs, 'rel') ?? '').toLowerCase() !== 'modulepreload') continue;
    const linkHref = attr(attrs, 'href');
    if (linkHref !== null) addFile(linkHref, pageUrl, true);
  }

  return { inline, files, thirdParty, missing };
}

/**
 * Astro's prefetch script, told by what it does and not by its hashed file name: it is the
 * script that reads each link's `data-astro-prefetch` attribute, which minified code spells
 * `dataset.astroPrefetch`.
 */
export function isPrefetchScript(code) {
  return /\bastroPrefetch\b|data-astro-prefetch/.test(code);
}

/**
 * The sizes of a page's JavaScript against its two budgets (T7 and DL-16).
 * @param {ReturnType<typeof collectPageJs>} found
 * @param {(code: string) => number} gzipSize   bytes of `code` once gzipped
 * @param {{ total: number, own: number }} budget   in gzipped bytes: every script, and every
 *   script but Astro's prefetch script
 * @returns {{
 *   rows: { name: string, raw: number, gzip: number, prefetch: boolean }[],
 *   total: number, prefetch: number, own: number, prefetchFound: boolean, problems: string[],
 * }}
 *   `own` is `total` minus the prefetch script. When no script is the prefetch script,
 *   `prefetchFound` is false and nothing is subtracted.
 */
export function sizeReport(found, gzipSize, budget) {
  const row = (name, code) => ({ name, raw: Buffer.byteLength(code), gzip: gzipSize(code), prefetch: isPrefetchScript(code) });
  const rows = [
    ...found.inline.map((script, i) => row(`inline script ${i + 1}`, script.code)),
    ...found.files.map((file) => row(file.url, file.code)),
  ];
  const sum = (some) => some.reduce((bytes, r) => bytes + r.gzip, 0);
  const total = sum(rows);
  const prefetch = sum(rows.filter((r) => r.prefetch));
  const own = total - prefetch;
  const bytes = (n) => `${n.toLocaleString('en-US')} B`;

  const problems = [];
  if (total > budget.total) problems.push(`all scripts are ${bytes(total)} gzipped, ${bytes(total - budget.total)} over the budget of ${bytes(budget.total)}`);
  if (own > budget.own) {
    problems.push(`the scripts without Astro's prefetch script are ${bytes(own)} gzipped, ${bytes(own - budget.own)} over the budget of ${bytes(budget.own)}`);
  }
  for (const url of found.thirdParty) problems.push(`third-party script: ${url}`);
  for (const url of found.missing) problems.push(`script not in the build: ${url}`);
  return { rows, total, prefetch, own, prefetchFound: rows.some((r) => r.prefetch), problems };
}

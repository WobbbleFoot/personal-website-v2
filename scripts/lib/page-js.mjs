// Find every piece of JavaScript a built page ships. Pure: the caller supplies the HTML and
// a function that reads a file of the built site by its URL path.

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

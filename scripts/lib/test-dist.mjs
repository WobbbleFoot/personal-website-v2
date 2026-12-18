// A small built site in a temp directory, for the tests of the build guard and the live
// check. It holds what those look at and nothing more: the fonts and their licence, a home
// page with the three wordmarks, an about page, a post with an image, the 404 page, one
// stylesheet and the build stamp.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const FONT_FILES = ['jetbrains-mono-wf.woff2', 'jetbrains-mono-italic-wf.woff2', 'OFL-JetBrainsMono.txt'];

/** Stand-in art with the hard cases of the real files: a blank first row, trailing spaces. */
const STAND_IN_ART = {
  'wordmark-xl.txt': `${' '.repeat(8)}\n████  ██\n████████\n`,
  'wordmark-xl-hop.txt': `      ██\n████  ██\n██████  \n`,
  'wordmark-wide.txt': `${' '.repeat(12)}\n██ ▄█▀▀█▄   \n▀█ ▀█▄▄█▀ ▀▄\n`,
  'wordmark-wide-hop.txt': `    ▄▄      \n██ ▄█▀▀█▄   \n▀█ ▀█▄▄█▀ ▀▄\n`,
  'wordmark-narrow.txt': `▄   ▄ \n█ █ █ \n      \n▀▄▀▄▀ \n`,
  'wordmark-narrow-hop.txt': `▄   █ \n█ █ █ \n      \n▀▄▀▄▀ \n`,
  '404.txt': `██  ██\n██▄▄██\n    ██\n`,
};

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

/**
 * Stand-in originals in a temp directory, so a test does not depend on prototypes/.
 * @returns {{ root: string, fontsFrom: string, artFrom: string, cleanup: () => void }}
 */
export function makeOriginals() {
  const root = mkdtempSync(join(tmpdir(), 'wf-originals-'));
  mkdirSync(join(root, 'fonts'));
  mkdirSync(join(root, 'art'));
  writeFileSync(join(root, 'fonts', FONT_FILES[0]), Buffer.from('upright font'));
  writeFileSync(join(root, 'fonts', FONT_FILES[1]), Buffer.from('italic font'));
  writeFileSync(join(root, 'fonts', FONT_FILES[2]), 'The licence text.\n');
  for (const [name, text] of Object.entries(STAND_IN_ART)) writeFileSync(join(root, 'art', name), text);
  return { root, fontsFrom: 'fonts', artFrom: 'art', cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

/** A `pre.art` holding exactly `text`. The parser drops the newline after the start tag. */
export function artPre(text, className = '') {
  return `<pre class="${`art ${className}`.trim()}" aria-hidden="true">\n${escapeHtml(text)}</pre>`;
}

/**
 * A page as the base layout writes it: canonical link, favicon, font preload, stylesheet,
 * skip link and nav.
 * @param {{ base: string, origin: string }} site
 * @param {string} body
 * @param {{ head?: string, preload?: string, stylesheet?: string }} [parts]   `preload` and
 *   `stylesheet` replace the two default tags; pass `''` to leave one out
 */
export function page(site, body, parts = {}) {
  const { base, origin } = site;
  const preload = parts.preload ?? `<link rel="preload" href="${base}/fonts/jetbrains-mono-wf.woff2" as="font" type="font/woff2" crossorigin>`;
  const stylesheet = parts.stylesheet ?? `<link rel="stylesheet" href="${base}/_astro/site.css">`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Page</title>
<link rel="canonical" href="${origin}${base}/">
<link rel="icon" href="${base}/favicon.svg" type="image/svg+xml">
${preload}
${stylesheet}
${parts.head ?? ''}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<nav><a href="${base}/">WobbbleFoot</a> <a href="${base}/about/">about</a> <a href="https://github.com/">elsewhere</a></nav>
<main id="main">
${body}
</main>
</body>
</html>
`;
}

/** The stylesheet of the stand-in site, as a minifier leaves it. */
export function stylesheet(base) {
  return [
    `@font-face{font-family:JetBrains Mono WF;src:url(${base}/fonts/jetbrains-mono-wf.woff2)format("woff2");font-weight:400 700;font-style:normal;font-display:swap}`,
    `@font-face{font-family:JetBrains Mono WF;src:url(${base}/fonts/jetbrains-mono-italic-wf.woff2)format("woff2");font-weight:400 700;font-style:italic;font-display:swap}`,
    `@font-face{font-family:WF Fallback Menlo;src:local("Menlo Regular"),local("Menlo");size-adjust:103.81%}`,
    `body{font:400 1rem/1.375rem "JetBrains Mono WF","WF Fallback Menlo",monospace}`,
    `.media{container-type:inline-size}`,
  ].join('');
}

/**
 * Write the stand-in build.
 * @param {{ base: string, origin: string, root: string, fontsFrom: string, artFrom: string }} site
 *   the base path and origin its URLs use, and where its fonts and art are copied from
 * @param {{ sha?: string }} [options]   the commit the build stamp names
 * @returns {{
 *   dir: string,
 *   write: (file: string, content: string | Buffer) => void,
 *   read: (file: string) => string,
 *   remove: (file: string) => void,
 *   cleanup: () => void,
 * }}
 */
export function makeDist(site, { sha = 'a'.repeat(40) } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'wf-dist-'));
  const write = (file, content) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), content);
  };
  const art = (name) => readFileSync(join(site.root, site.artFrom, name), 'utf8').replace(/\n$/, '');
  const { base } = site;

  mkdirSync(join(dir, 'fonts'));
  for (const name of FONT_FILES) cpSync(join(site.root, site.fontsFrom, name), join(dir, 'fonts', name));
  write('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
  write('version.json', JSON.stringify({ sha }));
  write('_astro/site.css', stylesheet(base));
  write('_astro/sample.png', Buffer.from('png'));
  write(
    'index.html',
    page(
      site,
      `<h1 class="vh">WobbbleFoot</h1>\n${artPre(art('wordmark-xl.txt'), 'art-xl')}\n${artPre(art('wordmark-wide.txt'), 'art-wide')}\n${artPre(art('wordmark-narrow.txt'), 'art-narrow')}`,
    ),
  );
  write('about/index.html', page(site, '<h1>About</h1>\n<p>One plain line.</p>'));
  write(
    'blog/sample-post/index.html',
    page(
      site,
      `<article><h1>Sample post</h1>\n<figure class="media" style="--ar: calc(640 / 370); --w: 640"><img src="${base}/_astro/sample.png" width="640" height="370" alt="A sample" loading="lazy" decoding="async"></figure></article>`,
    ),
  );
  write(
    '404.html',
    page(site, `${artPre(art('404.txt'))}\n<h1>Page not found</h1>\n<p>Nothing lives at this address.</p>\n<p><a class="btn" href="${base}/">Go home</a></p>`),
  );

  return {
    dir,
    write,
    read: (file) => readFileSync(join(dir, file), 'utf8'),
    remove: (file) => rmSync(join(dir, file), { force: true }),
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

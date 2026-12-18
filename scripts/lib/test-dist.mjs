// A small built site in a temp directory, for the tests of the build guard and the live
// check. It holds what those look at and nothing more: the fonts and their licence, a home
// page with the three wordmarks and the character, an about page, a post with an image, the
// 404 page, one stylesheet and the build stamp.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { MASCOT_COLOURS, MASCOT_CREDIT, MASCOT_LAYERS, MASCOT_QUOTE, MASCOT_SIZES } from './build-guard.mjs';

const FONT_FILES = ['jetbrains-mono-wf.woff2', 'jetbrains-mono-italic-wf.woff2', 'OFL-JetBrainsMono.txt'];

const QUARTERS = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█';
/** Stand-in art with the hard cases of the real files: a blank first row, trailing spaces. */
const STAND_IN_ART = {
  'wordmark-xl.txt': `${' '.repeat(8)}\n████  ██\n████████\n`,
  'wordmark-xl-hop.txt': `      ██\n████  ██\n██████  \n`,
  'wordmark-wide.txt': `${' '.repeat(12)}\n██ ▄█▀▀█▄   \n▀█ ▀█▄▄█▀ ▀▄\n`,
  'wordmark-wide-hop.txt': `    ▄▄      \n██ ▄█▀▀█▄   \n▀█ ▀█▄▄█▀ ▀▄\n`,
  'wordmark-narrow.txt': `▄   ▄ \n█ █ █ \n      \n▀▄▀▄▀ \n`,
  'wordmark-narrow-hop.txt': `▄   █ \n█ █ █ \n      \n▀▄▀▄▀ \n`,
  '404.txt': `██  ██\n██▄▄██\n    ██\n`,
  // The character: 27 small files, no two alike, each with trailing spaces.
  ...Object.fromEntries(
    MASCOT_SIZES.flatMap((size, s) =>
      MASCOT_LAYERS.map((layer, l) => [`mascot-${size}-${layer}.txt`, `${QUARTERS[l + 1]}${QUARTERS[s + 1]}  \n  ${QUARTERS[15 - l]} \n`]),
    ),
  ),
};

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

/**
 * Stand-in fonts and art in a temp directory, so a test does not depend on the site's own.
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
 * The character as the home page writes her (spec 6.9): one labelled image holding three
 * sizes of nine layers each.
 * @param {(name: string) => string} art   the text of an art file
 */
export function mascot(art) {
  const size = (name) => `<div class="mascot-${name}">\n${MASCOT_LAYERS.map((layer) => artPre(art(`mascot-${name}-${layer}.txt`), `m-${layer}`)).join('\n')}\n</div>`;
  return `<div class="mascot" role="img" aria-label="Block drawing of the character.">\n${MASCOT_SIZES.map(size).join('\n')}\n</div>`;
}

/**
 * A page as the base layout writes it: canonical link, favicon, font preload, stylesheet,
 * skip link and nav.
 * @param {{ base: string, origin: string }} site
 * @param {string} body
 * @param {{ head?: string, preload?: string, stylesheet?: string, footer?: string }} [parts]   `preload` and
 *   `stylesheet` replace the two default tags; pass `''` to leave one out. `footer` is a
 *   second line of the footer, as the home page has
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
<footer><hr><p><small>© 2026 WobbbleFoot</small></p>${parts.footer ? `<p><small>${escapeHtml(parts.footer)}</small></p>` : ''}</footer>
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
    `.art{color:var(--fg)}`,
    ...Object.entries(MASCOT_COLOURS).map(([layer, colour]) => `.m-${layer}{color:${colour}}`),
    `.m-pale{color:var(--fg)}`,
  ].join('');
}

/** The quote as the home page writes it: a row a span, two rows to a half of the sentence, one space between two spans. */
const QUOTE =
  '<blockquote class="quote"><p><span><span>I chose to program</span> <span>not because it was easy,</span></span> ' +
  `<span><span>but because I thought</span> <span>it was easy.</span></span></p><p>${MASCOT_QUOTE[1]}</p></blockquote>`;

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
      `<h1 class="vh">WobbbleFoot</h1>\n${artPre(art('wordmark-xl.txt'), 'art-xl')}\n${artPre(art('wordmark-wide.txt'), 'art-wide')}\n${artPre(art('wordmark-narrow.txt'), 'art-narrow')}\n` +
        `<div class="band">\n${mascot(art)}\n${QUOTE}\n</div>`,
      { footer: MASCOT_CREDIT },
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

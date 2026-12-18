// Build guard (DL-10): what must be true of a built site. Each check takes the build and
// returns its failures and one summary line; scripts/guard.mjs prints them.
//
// HTML is read with parse5 and compared as parsed values, never as raw markup.
//
// Until Phase 3 sign-off the originals are in prototypes/ (P13). At sign-off, point
// `fontsFrom` and `artFrom` in scripts/guard.mjs at the site's own copies and drop the exact
// counts in `checkFonts` and `checkArt`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { firstDifference, readText, sha256File } from './compare.mjs';
import { cssUrls, fontFaces } from './css.mjs';
import { ancestor, attr, describe, elements, hasWord, is, parseHtml, textContent } from './html.mjs';

/**
 * @typedef {object} Build
 * @property {string} dist       the build directory, absolute
 * @property {string} base       the base path without a trailing slash; `''` for a root deploy
 * @property {string} origin     the site's own origin, such as `https://example.com`
 * @property {string} root       the directory `fontsFrom` and `artFrom` are read from
 * @property {string} fontsFrom  where the original fonts and licence are, from `root`
 * @property {string} artFrom    where the original art is, from `root`
 *
 * @typedef {object} Failure
 * @property {string} check     which check failed: fonts, art, character, media, preload or origin
 * @property {string} file      the file in the build, as a path from `dist`
 * @property {string} expected
 * @property {string} actual
 * @property {string} cause     the likely cause, as a phrase without a full stop
 *
 * @typedef {{ failures: Failure[], summary: string }} Result
 */

/** Where the build keeps the fonts and their licence: `dist/fonts/`, copied from `public/fonts/`. */
export const FONT_DIR = 'fonts';
export const FONTS = ['jetbrains-mono-wf.woff2', 'jetbrains-mono-italic-wf.woff2'];
export const LICENCE = 'OFL-JetBrainsMono.txt';
/** The family of the web font's `@font-face` rules (spec 2.4). */
export const FONT_FAMILY = 'JetBrains Mono WF';

/** The character's sizes, in the order they come in the page, and her layers, bottom to top (spec 6.9). */
export const MASCOT_SIZES = ['l', 'm', 's'];
export const MASCOT_LAYERS = ['shade', 'deep', 'suit', 'mouth', 'hair', 'pale', 'yellow', 'blue', 'line'];
/**
 * Her own colours, a layer each (spec 3.1, owner decision Q32). D3 has this one exception:
 * they are used in her and nowhere else. The `pale` layer is `--fg` and is not one of them.
 */
export const MASCOT_COLOURS = {
  shade: '#c1aea4',
  deep: '#dd8792',
  suit: '#f5b5b9',
  mouth: '#e5b09f',
  hair: '#f48494',
  yellow: '#eed36c',
  blue: '#a3d9e0',
  line: '#3ebbee',
};

/**
 * The art each page shows, and the file it must equal. `className` picks the `pre.art` on a
 * page that has several, and `within` the class of the element it must be inside. On the home
 * page they must also come in this order: the hero script takes the three forms of the
 * wordmark by their place in the page (spec 6.1, 6.3), and the character's layers lie on the
 * first one of their size (spec 6.9).
 */
export const ART = [
  {
    page: 'index.html',
    art: [
      { className: 'art-xl', file: 'wordmark-xl.txt' },
      { className: 'art-wide', file: 'wordmark-wide.txt' },
      { className: 'art-narrow', file: 'wordmark-narrow.txt' },
      ...MASCOT_SIZES.flatMap((size) => MASCOT_LAYERS.map((layer) => ({ className: `m-${layer}`, within: `mascot-${size}`, file: `mascot-${size}-${layer}.txt` }))),
    ],
  },
  { page: '404.html', art: [{ className: null, file: '404.txt' }] },
];
/** The page the character is on, and the class of the element that makes her one image. */
export const MASCOT_PAGE = 'index.html';
const MASCOT = 'mascot';
/**
 * The owner's words under her, from the first site, letter for letter (spec 6.9, Q37), and
 * the credit the owner publishes her with (spec 7.1, Q34 and Q38): the artist's mark and
 * nothing else.
 */
export const MASCOT_QUOTE = ['I chose to program not because it was easy, but because I thought it was easy.', '— Me'];
export const MASCOT_CREDIT = 'Drawing after a picture by the artist who signs "vb.o".';

/** GitHub Pages serves 404.html from every unknown URL, so its URLs are resolved from one. */
const UNKNOWN_URL = 'no-such-directory/no-such-page/';
/** A plain-number `--ar` must equal width / height to three decimal places. */
const RATIO_TOLERANCE = 0.0005;
const CALC_RATIO = /^calc\(\s*(\d*\.?\d+)\s*\/\s*(\d*\.?\d+)\s*\)$/;
const PLAIN_NUMBER = /^\d*\.?\d+$/;

/** Every file under `dir`, as paths from it with forward slashes, sorted. */
export function listFiles(dir) {
  const files = [];
  (function walk(at, prefix) {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(at, entry.name), `${prefix}${entry.name}/`);
      else files.push(`${prefix}${entry.name}`);
    }
  })(dir, '');
  return files.sort();
}

/** The URL path a built file is served at. `about/index.html` is `/base/about/`. */
export function pageUrl(base, file) {
  if (file === '404.html') return `${base}/${UNKNOWN_URL}`;
  return `${base}/${file.replace(/(^|\/)index\.html$/, '$1')}`;
}

/**
 * Where a URL written in a page or a stylesheet points.
 * @param {string} value    the URL as written
 * @param {string} from     the URL path of the page or stylesheet it is written in
 * @param {string} origin   the site's own origin
 * @returns {{ on: 'site', path: string, search: string } | { on: 'data' | 'none' | 'elsewhere' }}
 *   `site`: this origin, by a relative, root-relative or absolute URL. `data`: a `data:` URL.
 *   `none`: empty. `elsewhere`: anything else, protocol-relative URLs included.
 */
export function locate(value, from, origin) {
  const url = value.trim();
  if (url === '') return { on: 'none' };
  if (/^data:/i.test(url)) return { on: 'data' };
  if (/^[\\/]{2}/.test(url)) return { on: 'elsewhere' };
  let resolved;
  try {
    resolved = new URL(url, new URL(from, origin));
  } catch {
    return { on: 'elsewhere' };
  }
  // `blob:` and `filesystem:` URLs report the origin inside them; only http(s) is a site URL.
  if (resolved.origin !== origin || !/^https?:$/.test(resolved.protocol)) return { on: 'elsewhere' };
  return { on: 'site', path: resolved.pathname, search: resolved.search };
}

/** The file in the build behind a site path, or null. `/base/about/` is `about/index.html`. */
export function distFile(dist, base, path) {
  let decoded;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    return null;
  }
  if (decoded !== base && !decoded.startsWith(`${base}/`)) return null;
  const root = resolve(dist);
  let file = resolve(root, `.${decoded.slice(base.length) || '/'}`);
  if (file !== root && !file.startsWith(root + sep)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

/** The URLs of a `srcset`: each candidate is a URL, then an optional width or density. */
export function srcsetUrls(value) {
  const urls = [];
  let rest = value;
  for (;;) {
    rest = rest.replace(/^[\s,]+/, '');
    if (rest === '') return urls;
    const run = /** @type {RegExpMatchArray} */ (rest.match(/^\S+/))[0];
    rest = rest.slice(run.length);
    const url = run.replace(/,+$/, '');
    if (url !== '') urls.push(url);
    if (url === run) {
      const comma = rest.indexOf(',');
      rest = comma === -1 ? '' : rest.slice(comma + 1);
    }
  }
}

function parsedPages(build) {
  return listFiles(build.dist)
    .filter((file) => file.endsWith('.html'))
    .map((file) => ({
      file,
      url: pageUrl(build.base, file),
      doc: parseHtml(readFileSync(join(build.dist, file), 'utf8')),
    }));
}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** The text or sha256 of an original. An original that is gone cannot be compared with. */
function original(build, path, read) {
  const value = read(join(build.root, path));
  if (value === null) throw new Error(`${path} is missing, so the build has nothing to be compared with`);
  return value;
}

/**
 * The build holds exactly two woff2 files, the two of `fontsFrom` by sha256, and the licence
 * text beside them.
 * @param {Build} build
 * @returns {Result}
 */
export function checkFonts(build) {
  /** @type {Failure[]} */
  const failures = [];
  const fail = (file, expected, actual, cause) => failures.push({ check: 'fonts', file, expected, actual, cause });

  for (const name of [...FONTS, LICENCE]) {
    const file = `${FONT_DIR}/${name}`;
    const from = `${build.fontsFrom}/${name}`;
    const expected = original(build, from, sha256File);
    const actual = sha256File(join(build.dist, file));
    if (actual === null) {
      fail(file, `the file in ${from}, sha256 ${expected}`, 'no such file', `public/${file} is missing or was renamed, so the build copied nothing here`);
    } else if (actual !== expected) {
      fail(file, `the file in ${from}, sha256 ${expected}`, `sha256 ${actual}`, `public/${file} is not a byte-for-byte copy of ${from}: re-subset, re-saved, or its line endings changed on checkout`);
    }
  }

  const wanted = FONTS.map((name) => `${FONT_DIR}/${name}`);
  for (const file of listFiles(build.dist)) {
    if (!file.toLowerCase().endsWith('.woff2') || wanted.includes(file)) continue;
    fail(
      file,
      `exactly ${FONTS.length} woff2 files in the build, ${wanted.join(' and ')}`,
      'one more woff2 file',
      'a stylesheet reaches a font through the bundler, which emits a hashed copy (give @font-face the URL of the file in public/fonts/), or another font was added',
    );
  }

  return {
    failures,
    summary: `${wanted.join(', ')} and ${FONT_DIR}/${LICENCE} equal ${build.fontsFrom}/ by sha256; no other woff2 file`,
  };
}

function artCause(build, piece, expected, actual) {
  if (actual.includes('\r')) {
    return 'carriage returns in the text: the art file was checked out with CRLF line endings (.gitattributes must keep `*.txt eol=lf`)';
  }
  const others = readdirSync(join(build.root, build.artFrom)).filter((name) => name.endsWith('.txt') && name !== piece.file);
  const other = others.find((name) => readText(join(build.root, build.artFrom, name)) === actual);
  if (other) return `this is the text of ${other}: the page renders another art file`;
  const loose = (text) => text.split('\n').map((row) => row.trimEnd()).join('\n').trim();
  if (loose(actual) === loose(expected)) {
    return 'only whitespace differs: a blank row or trailing spaces were lost on the way into the page. The HTML parser drops one newline straight after <pre>, and Astro drops whitespace between elements (DL-4)';
  }
  return `src/art/${piece.file} is not ${build.artFrom}/${piece.file} (the source guard in \`npm test\` names the line), or the component changes the text`;
}

/** `pre.art.art-wide`, or `.mascot-l pre.art.m-shade` for a piece that has to be inside something. */
function pieceName(piece) {
  return `${piece.within ? `.${piece.within} ` : ''}pre.art${piece.className ? `.${piece.className}` : ''}`;
}

function isPiece(pre, piece) {
  if (piece.className !== null && !hasWord(pre, 'class', piece.className)) return false;
  return !piece.within || ancestor(pre, (el) => hasWord(el, 'class', piece.within)) !== null;
}

/**
 * Each page of `ART` has exactly its `pre.art`, in the order of `ART`, and the `textContent`
 * of each equals its art file with one trailing newline removed.
 * @param {Build} build
 * @returns {Result}
 */
export function checkArt(build) {
  /** @type {Failure[]} */
  const failures = [];
  const fail = (file, expected, actual, cause) => failures.push({ check: 'art', file, expected, actual, cause });

  for (const { page, art } of ART) {
    const pageFile = join(build.dist, page);
    if (!existsSync(pageFile)) {
      fail(
        page,
        `the page, with ${art.length} pre.art`,
        'no such file',
        page === '404.html'
          ? 'src/pages/404.astro is missing or was renamed; without 404.html GitHub Pages shows its own 404 page'
          : 'the build did not write this page',
      );
      continue;
    }
    const pres = [...elements(parseHtml(readFileSync(pageFile, 'utf8')))].filter((el) => is(el, 'pre', 'art'));
    // Which piece each `pre.art` is, by its place in `art`; -1 for one that is none of them.
    const which = pres.map((pre) => art.findIndex((piece) => isPiece(pre, piece)));
    const strangers = pres.filter((_, i) => which[i] === -1).map(describe);
    if (pres.length !== art.length) {
      const missing = art.filter((_, i) => !which.includes(i)).map(pieceName);
      fail(
        page,
        `exactly ${art.length} pre.art`,
        pres.length === 0
          ? 'none'
          : `${pres.length}${strangers.length > 0 ? `; not one of them: ${strangers.join(', ')}` : ''}${missing.length > 0 ? `; missing: ${missing.join(', ')}` : ''}`,
        pres.length > art.length
          ? 'an extra piece of art is rendered as markup (hop frames belong in the hero script, not in the page), or the page shows art that is not its own'
          : 'the art was dropped from the page, or its element lost the `art` class',
      );
    }
    art.forEach((piece, index) => {
      const name = pieceName(piece);
      const from = `${build.artFrom}/${piece.file}`;
      const expected = original(build, from, readText);
      const found = pres.filter((_, i) => which[i] === index);
      if (found.length !== 1) {
        // A wrong total is already reported above; this is the right total with the wrong classes.
        if (pres.length === art.length) {
          fail(
            page,
            `one ${name}`,
            `${found.length}${strangers.length > 0 ? `; the page has ${strangers.join(', ')} instead` : ''}`,
            `the \`${piece.className}\` class was renamed or put on the wrong element${piece.within ? `, or the element is no longer inside \`.${piece.within}\`` : ''}`,
          );
        }
        return;
      }
      const actual = textContent(found[0]);
      const where = firstDifference(expected, actual, 'row');
      if (where) fail(page, `${name} with the text of ${from}, ${where.expected}`, where.actual, artCause(build, piece, expected, actual));
    });
    // The right pieces in the wrong order: each is found by its class above, so only this sees it.
    const complete = which.length === art.length && art.every((_, i) => which.filter((each) => each === i).length === 1);
    if (complete && which.some((each, i) => each !== i)) {
      const loose = art.map((piece, i) => (piece.within ? null : i)).filter((i) => i !== null);
      const looseGot = which.filter((each) => loose.includes(each));
      if (looseGot.join() !== loose.join()) {
        fail(
          page,
          `the pre.art in the order ${loose.map((i) => art[i].className).join(', ')}`,
          looseGot.map((i) => art[i].className).join(', '),
          'the hero script takes the forms of the wordmark by their place in the page (spec 6.3), so in another order it would animate the wrong one',
        );
      } else {
        const at = which.findIndex((each, i) => each !== i);
        fail(
          page,
          `the pre.art in the order of spec 6.9, with ${pieceName(art[at])} as number ${at + 1} of ${art.length}`,
          `${pieceName(art[which[at]])} in that place`,
          'the character comes after the wordmarks, a size after a size (l, m, s), and the layers of a size bottom to top: the first is the one in the flow and the others lie on it',
        );
      }
    }
  }

  const counted = ART.map(({ page, art }) => `${art.length} pre.art in ${page}`).join(', ');
  return { failures, summary: `${counted}; each has exactly the text of its file in ${build.artFrom}/` };
}

/** Rules of a stylesheet as `selector` and `declarations`, innermost blocks only; comments dropped. */
function cssRules(css) {
  return [...css.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, ' ').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, declarations]) => ({
    selector: selector.trim().replace(/\s+/g, ' '),
    declarations: declarations.trim().replace(/\s+/g, ' ').replace(/;$/, ''),
  }));
}

/**
 * The character of the home page (spec 6.9, 3.1; owner decision Q32):
 *   image    her `pre.art` are all inside one element with `role="img"` and a label, and
 *            each is `aria-hidden`, so a screen reader meets one image and none of her block
 *            characters; none of them carries `data-hero`;
 *   colours  the home page's CSS gives each of her layers its colour, and in the CSS of every
 *            page no other rule names one of her eight colours (D3: used in her and nowhere
 *            else). A `style` attribute may not name one either.
 *   words    the quote beside her reads as the owner wrote it, and the home page's footer
 *            has the credit line; no other page has that line.
 * @param {Build} build
 * @returns {Result}
 */
export function checkCharacter(build) {
  /** @type {Failure[]} */
  const failures = [];
  const fail = (file, expected, actual, cause) => failures.push({ check: 'character', file, expected, actual, cause });
  const layers = Object.keys(MASCOT_COLOURS).length;
  const rule = (layer) => `.m-${layer}{color:${MASCOT_COLOURS[layer]}}`;
  const layerOf = (text) => Object.keys(MASCOT_COLOURS).filter((layer) => text.toLowerCase().includes(MASCOT_COLOURS[layer]));
  let pages = 0;

  for (const { file, url, doc } of parsedPages(build)) {
    pages++;
    const all = [...elements(doc)];
    const sheets = pageCss(build, doc, url);
    const rules = sheets.flatMap((sheet) => cssRules(sheet.css));

    for (const { selector, declarations } of rules) {
      for (const layer of layerOf(declarations)) {
        if (selector === `.m-${layer}` && declarations.toLowerCase().replace(/\s/g, '') === `color:${MASCOT_COLOURS[layer]}`) continue;
        fail(
          file,
          `${MASCOT_COLOURS[layer]} in the rule ${rule(layer)} and in no other`,
          `${selector}{${declarations}}`,
          `the colour is the character's own, of her \`${layer}\` layer (spec 3.1). D3 allows her colours in her and nowhere else: use a token of the palette`,
        );
      }
    }
    for (const el of all) {
      for (const layer of layerOf(attr(el, 'style') ?? '')) {
        fail(file, `${MASCOT_COLOURS[layer]} in the rule ${rule(layer)} and in no other`, `${describe(el)} style="${attr(el, 'style')}"`, `the colour is the character's own, of her \`${layer}\` layer (spec 3.1). D3 allows her colours in her and nowhere else`);
      }
    }
    const credits = all.filter((el) => el.tagName === 'small' && textContent(el).trim() === MASCOT_CREDIT);
    if (file !== MASCOT_PAGE) {
      if (credits.length > 0) fail(file, 'no credit line for the character: she is on the home page only', `"${MASCOT_CREDIT}"`, 'the credit is given to every page by the layout, not by the home page alone (spec 7.1)');
      continue;
    }

    const inFooter = credits.filter((el) => ancestor(el, (parent) => parent.tagName === 'footer') !== null);
    if (credits.length !== 1 || inFooter.length !== 1) {
      fail(
        file,
        `one line in the footer that reads "${MASCOT_CREDIT}"`,
        credits.length === 0 ? 'no such line' : `${credits.length}, ${inFooter.length} of them in the footer`,
        'the owner publishes the character with a credit (Q34), naming the artist\'s mark and nothing else (Q38); the text is in spec 7.1',
      );
    }
    const quotes = all.filter((el) => is(el, 'blockquote', 'quote'));
    const said = quotes.length === 1 ? quotes[0].childNodes.filter((node) => node.tagName === 'p').map((node) => textContent(node)) : [];
    if (said.length !== MASCOT_QUOTE.length || said.some((text, i) => text !== MASCOT_QUOTE[i])) {
      fail(
        file,
        `one blockquote.quote of two paragraphs: "${MASCOT_QUOTE.join('" and "')}"`,
        quotes.length === 1 ? `"${said.join('" and "')}"` : `${quotes.length} blockquote.quote`,
        'the words are the owner\'s, letter for letter (spec 6.9, Q37). Each row is a span, with one space between two: on the sheet two rows stand on one line, and without the space their words run together',
      );
    }

    for (const layer of Object.keys(MASCOT_COLOURS)) {
      const own = rules.filter(({ selector }) => selector === `.m-${layer}`);
      if (own.length === 1 && own[0].declarations.toLowerCase().replace(/\s/g, '') === `color:${MASCOT_COLOURS[layer]}`) continue;
      fail(
        file,
        `the rule ${rule(layer)}, once`,
        own.length === 0 ? `no rule for .m-${layer}` : own.map(({ selector, declarations }) => `${selector}{${declarations}}`).join(' '),
        `without its own rule the \`${layer}\` layer takes the colour of .art, the page's text colour; the values are in spec 3.1`,
      );
    }
    const pieces = (ART.find((entry) => entry.page === file)?.art ?? []).filter((piece) => piece.within);
    const hers = all.filter((el) => is(el, 'pre', 'art') && pieces.some((piece) => isPiece(el, piece)));
    const images = all.filter((el) => hasWord(el, 'class', MASCOT));
    const labelled = images.filter((el) => attr(el, 'role') === 'img' && (attr(el, 'aria-label') ?? '').trim() !== '');
    const outside = hers.filter((pre) => ancestor(pre, (el) => el === labelled[0]) === null);
    if (images.length !== 1 || labelled.length !== 1 || outside.length > 0) {
      fail(
        file,
        `one .${MASCOT} with role="img" and an aria-label, holding all ${hers.length} of her pre.art`,
        images.length === 0
          ? `no .${MASCOT}`
          : `${images.map((el) => `${describe(el)}${attr(el, 'role') === null ? '' : ` role="${attr(el, 'role')}"`}${attr(el, 'aria-label') === null ? ', no aria-label' : ''}`).join(' and ')}` +
              `${labelled.length === 1 && outside.length > 0 ? `, with ${outside.length} of her pre.art outside it` : ''}`,
        'without the role and the label a screen reader reads 27 blocks of quarter-block characters, one after another (spec 6.9)',
      );
    }
    const read = hers.filter((pre) => attr(pre, 'aria-hidden') !== 'true');
    if (read.length > 0) {
      fail(
        file,
        `all ${hers.length} of her pre.art with aria-hidden="true"`,
        `${read.length} without it: ${[...new Set(read.map(describe))].join(', ')}`,
        'Chromium keeps the text of a pre under an image in its accessibility tree, so without the attribute her block characters can be read out one by one (DL-36)',
      );
    }
    const live = hers.filter((pre) => attr(pre, 'data-hero') !== null);
    if (live.length > 0) {
      fail(
        file,
        'none of her pre.art with data-hero',
        `${live.length}: ${live.map(describe).join(', ')}`,
        'the hero script takes every pre[data-hero] as a form of the wordmark, by its place in the page (spec 6.3); she is still, and no script reads or writes her',
      );
    }
  }

  return {
    failures,
    summary:
      `her ${MASCOT_SIZES.length * MASCOT_LAYERS.length} pre.art in ${MASCOT_PAGE} are one image with a label, each aria-hidden, none with data-hero; ${layers} layers have their own colour there, ` +
      `and no other rule in the CSS of ${plural(pages, 'page')} names one; the quote reads letter for letter, and the credit line is in that page's footer and in no other page`,
  };
}

/** True, false, or null when `--ar` is neither `calc(W / H)` nor a plain number. */
function sameRatio(written, width, height) {
  const calc = written.match(CALC_RATIO);
  if (calc) {
    const a = Number(calc[1]) * height;
    const b = Number(calc[2]) * width;
    return Math.abs(a - b) <= 1e-9 * Math.max(a, b);
  }
  if (PLAIN_NUMBER.test(written)) return Math.abs(Number(written) - width / height) < RATIO_TOLERANCE;
  return null;
}

function imgTag(img) {
  const show = (name) => (attr(img, name) === null ? '' : ` ${name}="${attr(img, name)}"`);
  return `<img${show('src')}${show('width')}${show('height')}>`;
}

/**
 * Every `figure.media` has an `--ar` equal to its `img` width over height and a `--w` equal to
 * its width, and no `img` in an `article` sits outside a `figure.media` (spec 1.6).
 * @param {Build} build
 * @returns {Result}
 */
export function checkMedia(build) {
  /** @type {Failure[]} */
  const failures = [];
  const fail = (file, expected, actual, cause) => failures.push({ check: 'media', file, expected, actual, cause });
  let figures = 0;
  let withoutImg = 0;
  let articleImages = 0;

  for (const { file, doc } of parsedPages(build)) {
    for (const el of elements(doc)) {
      if (is(el, 'figure', 'media')) {
        figures++;
        const images = [...elements(el)].filter((child) => child.tagName === 'img');
        if (images.length === 0) withoutImg++;
        const written = (attr(el, 'style') ?? '').match(/(?:^|;)\s*--ar\s*:\s*([^;]*)/)?.[1].trim() ?? null;
        const wide = (attr(el, 'style') ?? '').match(/(?:^|;)\s*--w\s*:\s*([^;]*)/)?.[1].trim() ?? null;
        for (const img of images) {
          const width = Number(attr(img, 'width'));
          const height = Number(attr(img, 'height'));
          if (!(width > 0 && height > 0)) {
            fail(
              file,
              'an img with its width and height in a figure.media',
              imgTag(img),
              'the Markdown image plugin did not read the size of this image (DL-3 fails the build for that), or a page writes a raw <img> without them',
            );
            continue;
          }
          const wanted = `--ar: calc(${width} / ${height}), from ${imgTag(img)}`;
          const same = written === null ? null : sameRatio(written, width, height);
          if (written === null) {
            fail(file, wanted, `no --ar in the figure's style`, 'the figure was not written by the image component or the Markdown plugin, which set --ar from the image (spec 1.6)');
          } else if (same === null) {
            fail(file, wanted, `--ar: ${written}`, '--ar must be calc(W / H) or a plain number; the row rounding of spec 1.6 divides by it');
          } else if (!same) {
            fail(
              file,
              wanted,
              `--ar: ${written}`,
              sameRatio(written, height, width)
                ? 'width and height are swapped between the two: an EXIF-rotated photo measured before its rotation (DL-3)'
                : '--ar and the img attributes come from different sizes: the image was replaced or resized, or one of the two is written by hand',
            );
          } else if (wide === null || !PLAIN_NUMBER.test(wide) || Number(wide) !== width) {
            fail(
              file,
              `--w: ${width}, from ${imgTag(img)}`,
              wide === null ? `no --w in the figure's style` : `--w: ${wide}`,
              '--w is the image\'s own width in px, without a unit, and keeps it from being drawn wider than its pixels (spec 1.6); the figure was written by hand or by markup older than that rule',
            );
          }
        }
      }
      if (el.tagName === 'img' && ancestor(el, (node) => node.tagName === 'article')) {
        articleImages++;
        if (!ancestor(el, (node) => is(node, 'figure', 'media'))) {
          fail(
            file,
            'every img in an article inside a figure.media',
            `${imgTag(el)} in <${el.parentNode.tagName}>`,
            'the Markdown image plugin left this image as it was (inside a link, a list item or a line of text?), or the page writes a raw <img>',
          );
        }
      }
    }
  }

  const bare = withoutImg === 0 ? '' : ` (${withoutImg} without an img, not compared)`;
  return {
    failures,
    summary: `${figures} figure.media${bare}, each --ar equal to its img width / height and --w to its width; ${plural(articleImages, 'img')} in articles, none outside a figure.media`,
  };
}

/**
 * The CSS a page loads, each piece with the URL path its relative URLs start from: the page
 * for an inline `style` element, the file for a linked stylesheet.
 */
function pageCss(build, doc, url) {
  const sheets = [];
  for (const el of elements(doc)) {
    if (el.tagName === 'style') {
      sheets.push({ from: url, css: textContent(el), inPage: true });
    } else if (el.tagName === 'link' && hasWord(el, 'rel', 'stylesheet')) {
      const at = locate(attr(el, 'href') ?? '', url, build.origin);
      const file = at.on === 'site' ? distFile(build.dist, build.base, at.path) : null;
      if (file !== null && at.on === 'site') sheets.push({ from: at.path, css: readFileSync(file, 'utf8'), inPage: false });
    }
  }
  return sheets;
}

/** The site URL a font URL resolves to (null when it leaves the site), and whether the build has it. */
function fontTarget(build, value, from) {
  const at = locate(value, from, build.origin);
  if (at.on !== 'site') return { url: null, exists: false };
  return { url: at.path + at.search, exists: distFile(build.dist, build.base, at.path) !== null };
}

/** `inPage`: the URL is written in the page itself, not in a stylesheet file. */
function missingFontCause(build, file, value, target, inPage) {
  if (inPage && file === '404.html' && !/^([a-z][a-z0-9+.-]*:|\/)/i.test(value.trim())) {
    return `404.html is served from every unknown URL, so a relative URL points somewhere else each time; write it from the base path ${build.base || '/'}`;
  }
  if (target.url !== null && build.base !== '' && !target.url.startsWith(`${build.base}/`)) {
    return `the URL lacks the base path ${build.base}`;
  }
  return 'the font file moved or was renamed, or the URL carries a hash the build did not write';
}

/**
 * On every page, the one font preload has the URL of the upright `@font-face` rule in the
 * page's CSS, and both resolve to files in the build (DL-5).
 * @param {Build} build
 * @returns {Result}
 */
export function checkFontPreload(build) {
  /** @type {Failure[]} */
  const failures = [];
  const fail = (file, expected, actual, cause) => failures.push({ check: 'preload', file, expected, actual, cause });
  const pages = parsedPages(build);
  const preloaded = new Set();

  for (const { file, url, doc } of pages) {
    const preloads = [...elements(doc)].filter(
      (el) => el.tagName === 'link' && hasWord(el, 'rel', 'preload') && (attr(el, 'as') ?? '').toLowerCase() === 'font',
    );
    const sheets = pageCss(build, doc, url);
    const faces = sheets.flatMap((sheet) =>
      fontFaces(sheet.css)
        .filter((face) => face.family.toLowerCase() === FONT_FAMILY.toLowerCase())
        .map((face) => ({ style: face.style, value: face.urls[0] ?? '', target: fontTarget(build, face.urls[0] ?? '', sheet.from), inPage: sheet.inPage })),
    );
    const upright = faces.filter((face) => face.style === 'normal');

    if (preloads.length !== 1) {
      fail(
        file,
        'exactly one <link rel="preload" as="font">',
        preloads.length === 0 ? 'none' : `${preloads.length}: ${preloads.map((el) => attr(el, 'href')).join(', ')}`,
        preloads.length === 0
          ? 'the page does not use the base layout, or the layout lost its preload'
          : 'more than the upright file is preloaded; DL-5 preloads the upright file only',
      );
    }
    if (upright.length === 0) {
      fail(
        file,
        `an upright @font-face rule for "${FONT_FAMILY}" in the page's CSS`,
        `none in ${plural(sheets.length, 'stylesheet')} (linked files and inline style elements)`,
        'the rule moved to a stylesheet this page does not load, the family was renamed, or the fonts come from Astro\'s Fonts API (T6: hand-written rules)',
      );
    }

    for (const el of preloads) {
      const value = attr(el, 'href') ?? '';
      const target = fontTarget(build, value, url);
      if (!target.exists) {
        fail(file, 'a preload href that is a file in the build', `href="${value}", which is ${target.url ?? 'not on this site'}`, missingFontCause(build, file, value, target, true));
      }
    }
    for (const face of faces) {
      if (!face.target.exists) {
        fail(
          file,
          `an @font-face URL (${face.style}) that is a file in the build`,
          face.value === '' ? 'no url() in src' : `url(${face.value}), which is ${face.target.url ?? 'not on this site'}`,
          missingFontCause(build, file, face.value, face.target, face.inPage),
        );
      }
    }

    if (preloads.length !== 1) continue;
    const preload = fontTarget(build, attr(preloads[0], 'href') ?? '', url);
    if (preload.url !== null) preloaded.add(preload.url);
    const other = upright.find((face) => face.target.url !== preload.url);
    if (other && preload.url !== null && other.target.url !== null) {
      fail(
        file,
        `the preload href and the upright @font-face URL to be one URL`,
        `preload ${preload.url}, @font-face ${other.target.url}`,
        'one of the two is written by hand and the other through the base-path helper, or one carries a query or a hash; the browser then downloads the font twice',
      );
    }
    if (attr(preloads[0], 'crossorigin') === null) {
      fail(
        file,
        'crossorigin on the font preload (spec 2.4)',
        'no crossorigin attribute',
        'fonts are fetched in CORS mode even from the same origin, so a preload without crossorigin is not reused and the font downloads twice',
      );
    }
  }

  return {
    failures,
    summary: `${plural(pages.length, 'page')}, each with one font preload, ${[...preloaded].join(', ') || 'none'}, which is the URL of its upright @font-face rule and a file in the build`,
  };
}

/** The URLs an element makes the browser fetch without the reader asking. `<a href>` is not one. */
function fetchedByElement(el) {
  const found = [];
  const tag = el.tagName;
  for (const { name, value } of el.attrs ?? []) {
    if (name === 'src' || name === 'poster') found.push({ what: `<${tag} ${name}>`, value });
    else if (name === 'srcset' || name === 'imagesrcset') {
      for (const url of srcsetUrls(value)) found.push({ what: `<${tag} ${name}>`, value: url });
    } else if (name === 'href' && ['link', 'image', 'use', 'feImage'].includes(tag)) found.push({ what: `<${tag} href>`, value });
    else if (name === 'data' && tag === 'object') found.push({ what: '<object data>', value });
    else if (name === 'style') {
      for (const url of cssUrls(value)) found.push({ what: `${url.kind} in a style attribute`, value: url.value });
    }
  }
  if (tag === 'style') {
    for (const url of cssUrls(textContent(el))) found.push({ what: `${url.kind} in a style element`, value: url.value });
  }
  return found;
}

function offOriginCause(what) {
  if (what.startsWith('<link')) return 'a stylesheet, font, icon or preconnect from another host was added to the head (T6: no third-party requests of any kind)';
  if (what.startsWith('<script')) return 'a third-party script was added (T6)';
  if (what.startsWith('<')) return 'a remote image or embed in a page or post; keep the file in the repo (DL-3 fails the build on a remote Markdown image, so this one came another way)';
  return 'a stylesheet loads a font, image or stylesheet from another host (T6); self-host the file';
}

/**
 * Nothing in the build's HTML or CSS fetches from another origin: `src`, `srcset`, `link href`,
 * `url()` and `@import`. Links the reader follows (`<a href>`) are exempt.
 * @param {Build} build
 * @returns {Result}
 */
export function checkOrigin(build) {
  /** @type {Failure[]} */
  const failures = [];
  let urls = 0;
  const see = (file, from, what, value) => {
    urls++;
    if (locate(value, from, build.origin).on !== 'elsewhere') return;
    failures.push({
      check: 'origin',
      file,
      expected: `every fetched URL on ${build.origin}, relative, or a data: URL`,
      actual: `${what} is ${value}`,
      cause: offOriginCause(what),
    });
  };

  const pages = parsedPages(build);
  for (const { file, url, doc } of pages) {
    for (const el of elements(doc, { templates: true })) {
      for (const { what, value } of fetchedByElement(el)) see(file, url, what, value);
    }
  }
  const sheets = listFiles(build.dist).filter((file) => file.endsWith('.css'));
  for (const file of sheets) {
    for (const { kind, value } of cssUrls(readFileSync(join(build.dist, file), 'utf8'))) see(file, `${build.base}/${file}`, kind, value);
  }

  return {
    failures,
    summary: `${plural(pages.length, 'HTML file')} and ${plural(sheets.length, 'CSS file')}, ${plural(urls, 'fetched URL')}, none off ${build.origin}`,
  };
}

/** The checks in the order of DL-10, each with the name its lines carry. */
export const CHECKS = [
  { name: 'fonts', run: checkFonts },
  { name: 'art', run: checkArt },
  { name: 'character', run: checkCharacter },
  { name: 'media', run: checkMedia },
  { name: 'preload', run: checkFontPreload },
  { name: 'origin', run: checkOrigin },
];

/**
 * One failure for each thing that is wrong: the same fault on every page, such as a link in
 * the shared layout, is reported for the first file with a count of the others.
 * @param {Failure[]} failures
 * @returns {Failure[]}
 */
function oncePerFault(failures) {
  /** @type {Map<string, { failure: Failure, files: Set<string> }>} */
  const faults = new Map();
  for (const failure of failures) {
    const key = [failure.check, failure.expected, failure.actual, failure.cause].join('\n');
    if (!faults.has(key)) faults.set(key, { failure, files: new Set() });
    /** @type {{ files: Set<string> }} */ (faults.get(key)).files.add(failure.file);
  }
  return [...faults.values()].map(({ failure, files }) =>
    files.size === 1 ? failure : { ...failure, actual: `${failure.actual} (and in ${plural(files.size - 1, 'more file')})` },
  );
}

/**
 * Run every check.
 * @param {Build} build
 * @returns {{ failures: Failure[], summaries: { name: string, summary: string }[] }}
 */
export function runBuildGuard(build) {
  const failures = [];
  const summaries = [];
  for (const { name, run } of CHECKS) {
    const result = run(build);
    failures.push(...oncePerFault(result.failures));
    summaries.push({ name, summary: result.summary });
  }
  return { failures, summaries };
}

/**
 * One line for one failed check: the path in the build, expected, actual and the likely cause.
 * @param {Failure} failure
 * @param {string} distName   how the build directory is shown, such as `dist`
 */
export function formatFailure(failure, distName) {
  return `FAIL ${failure.check}: ${distName}/${failure.file}: expected ${failure.expected}; actual ${failure.actual}. Likely cause: ${failure.cause}.`;
}

// Run with `npm test`. Each test builds a small `dist` in a temp directory, breaks one thing
// and reads the line the guard prints for it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { distFile, formatFailure, locate, pageUrl, runBuildGuard, srcsetUrls } from './build-guard.mjs';
import { artPre, makeDist, makeOriginals, page, stylesheet } from './test-dist.mjs';

const originals = makeOriginals();
after(() => originals.cleanup());

const SITE = { base: '/base', origin: 'https://site.example', ...originals };
const FONT = '/base/fonts/jetbrains-mono-wf.woff2';

/**
 * Build the stand-in site, let `change` break it, and return the lines the guard prints.
 * @param {(dist: ReturnType<typeof makeDist>) => void} [change]
 */
function guard(change = () => {}) {
  const dist = makeDist(SITE);
  try {
    change(dist);
    const { failures, summaries } = runBuildGuard({ ...SITE, dist: dist.dir });
    return { lines: failures.map((failure) => formatFailure(failure, 'dist')), summaries };
  } finally {
    dist.cleanup();
  }
}

/** The one line a broken build prints. Fails the test when there are none or several. */
function oneLine(change) {
  const { lines } = guard(change);
  assert.equal(lines.length, 1, `expected one line, got:\n${lines.join('\n')}`);
  return lines[0];
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function post(body) {
  return page(SITE, `<article><h1>Post</h1>\n${body}</article>`);
}

test('a sound build passes, and the summary says what was checked', () => {
  const { lines, summaries } = guard();
  assert.deepEqual(lines, []);
  assert.deepEqual(summaries, [
    {
      name: 'fonts',
      summary:
        'fonts/OFL-JetBrainsMono.txt, fonts/jetbrains-mono-italic-wf.woff2, fonts/jetbrains-mono-wf.woff2: the 3 files of fonts/, byte for byte by sha256, ' +
        'the licence text among them; no other woff2 file in the build (2 fonts)',
    },
    {
      name: 'art',
      summary:
        '31 pre.art in 2 pages, each with exactly the text of a file in art/ (34 files); index.html has its 30 pieces, each once and in their order; ' +
        '404.html has the art of 404.txt',
    },
    {
      name: 'character',
      summary:
        'her 27 pre.art in index.html are one image with a label, each aria-hidden, none with data-hero; 8 layers have their own colour there, and no other rule in the CSS of 4 pages names one; ' +
        'the quote reads letter for letter, and the credit line is in that page\'s footer and in no other page',
    },
    { name: 'media', summary: '1 figure.media, each --ar equal to its img width / height and --w to its width; 1 img in articles, none outside a figure.media' },
    {
      name: 'preload',
      summary: `4 pages, each with one font preload, ${FONT}, which is the URL of its upright @font-face rule and a file in the build`,
    },
    { name: 'origin', summary: '4 HTML files and 1 CSS file, 19 fetched URLs, none off https://site.example' },
  ]);
});

describe('fonts: every file of the site\'s fonts is in the build byte for byte, and no other woff2 file', () => {
  /** The guard's lines for a site with fonts of its own: `change` may alter the fonts and the build. */
  function withOwnFonts(change) {
    const own = makeOriginals();
    const dist = makeDist({ ...SITE, ...own });
    try {
      change(own, dist);
      return runBuildGuard({ ...SITE, ...own, dist: dist.dir }).failures.map((failure) => formatFailure(failure, 'dist'));
    } finally {
      dist.cleanup();
      own.cleanup();
    }
  }

  test('a font in the build that is not the site\'s font', () => {
    assert.equal(
      oneLine((dist) => dist.write('fonts/jetbrains-mono-wf.woff2', 'another font')),
      `FAIL fonts: dist/fonts/jetbrains-mono-wf.woff2: expected the file in fonts/jetbrains-mono-wf.woff2, sha256 ${sha256('upright font')}; ` +
        `actual sha256 ${sha256('another font')}. Likely cause: the build changed fonts/jetbrains-mono-wf.woff2 on the way, or it is older than the file: run \`npm run build\`.`,
    );
  });

  test('a font changed in the site after the build: the build is stale', () => {
    const lines = withOwnFonts((own) => writeFileSync(join(own.root, 'fonts/jetbrains-mono-wf.woff2'), 'a new upright font'));
    assert.deepEqual(lines, [
      `FAIL fonts: dist/fonts/jetbrains-mono-wf.woff2: expected the file in fonts/jetbrains-mono-wf.woff2, sha256 ${sha256('a new upright font')}; ` +
        `actual sha256 ${sha256('upright font')}. Likely cause: the build changed fonts/jetbrains-mono-wf.woff2 on the way, or it is older than the file: run \`npm run build\`.`,
    ]);
  });

  test('a font that is not in the build', () => {
    const line = oneLine((dist) => {
      dist.remove('fonts/jetbrains-mono-italic-wf.woff2');
      dist.write('_astro/site.css', stylesheet('/base').replace(/@font-face\{[^}]*italic[^}]*\}/, ''));
    });
    assert.match(line, /^FAIL fonts: dist\/fonts\/jetbrains-mono-italic-wf\.woff2: expected the file in fonts\/jetbrains-mono-italic-wf\.woff2, sha256 [0-9a-f]{64}; actual no such file\. Likely cause: the build did not copy fonts\//);
  });

  test('a woff2 file anywhere in the build that is not one of the site\'s', () => {
    assert.equal(
      oneLine((dist) => dist.write('_astro/jetbrains-mono-wf.D3adB33f.woff2', 'upright font')),
      'FAIL fonts: dist/_astro/jetbrains-mono-wf.D3adB33f.woff2: expected every woff2 file of the build to be a file of fonts/, at fonts/; actual a woff2 file that is not. ' +
        'Likely cause: a stylesheet reaches a font through the bundler, which emits a hashed copy (give @font-face the URL of the file in fonts/), or a font was added outside fonts/.',
    );
  });

  test('a font added to the site\'s fonts is held like the others, with no list to edit', () => {
    assert.deepEqual(
      withOwnFonts((own, dist) => {
        writeFileSync(join(own.root, 'fonts/another-face.woff2'), 'a third font');
        dist.write('fonts/another-face.woff2', 'a third font');
      }),
      [],
    );
    const lines = withOwnFonts((own) => writeFileSync(join(own.root, 'fonts/another-face.woff2'), 'a third font'));
    assert.equal(lines.length, 1);
    assert.match(lines[0], /^FAIL fonts: dist\/fonts\/another-face\.woff2: expected the file in fonts\/another-face\.woff2, sha256 [0-9a-f]{64}; actual no such file\./);
  });

  test('the licence text changed in the build, and missing from it', () => {
    assert.match(
      oneLine((dist) => dist.write('fonts/OFL-JetBrainsMono.txt', 'The licence text.\r\n')),
      /^FAIL fonts: dist\/fonts\/OFL-JetBrainsMono\.txt: expected the file in fonts\/OFL-JetBrainsMono\.txt, sha256 [0-9a-f]{64}; actual sha256 [0-9a-f]{64}\. Likely cause: the build changed /,
    );
    assert.match(
      oneLine((dist) => dist.remove('fonts/OFL-JetBrainsMono.txt')),
      /^FAIL fonts: dist\/fonts\/OFL-JetBrainsMono\.txt: expected .*; actual no such file\./,
    );
  });

  test('the licence text missing from the site\'s fonts', () => {
    assert.deepEqual(
      withOwnFonts((own) => rmSync(join(own.root, 'fonts/OFL-JetBrainsMono.txt'))),
      [
        'FAIL fonts: dist/fonts/OFL-JetBrainsMono.txt: expected the licence text of the web font, from fonts/OFL-JetBrainsMono.txt; actual fonts/ has no such file. ' +
          'Likely cause: the SIL Open Font License asks that its text travels with the font files; restore the file from git.',
      ],
    );
  });

  test('the site\'s fonts gone stops the guard instead of passing', () => {
    const lonely = makeOriginals();
    const dist = makeDist({ ...SITE, ...lonely });
    try {
      lonely.cleanup();
      assert.throws(() => runBuildGuard({ ...SITE, ...lonely, dist: dist.dir }), /fonts is missing, so the build has nothing to be compared with/);
    } finally {
      dist.cleanup();
    }
  });
});

describe('art: every pre.art has the text of an art file of the site; the home page has the three wordmarks and the character, in their order, and the 404 page its digits', () => {
  const home = (dist) => dist.read('index.html');

  test('a pre.art whose text is no art file', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('</main>', `${artPre('▄▄', 'art-extra')}</main>`))),
      'FAIL art: dist/index.html: expected pre.art.art-extra with exactly the text of a file in art/; actual 1 row, the text of no file; row 1: "▄▄" (2 characters). ' +
        'Likely cause: the page holds art that is not a file of art/, or the build is older than the file: put the art there and import it, so the build can be held to it.',
    );
  });

  test('one more pre.art with the text of an art file passes: the guard does not count the art of a page', () => {
    const { lines } = guard((dist) => dist.write('index.html', home(dist).replace('</main>', `${artPre('██  ██\n██▄▄██\n    ██', 'art-extra')}</main>`)));
    assert.deepEqual(lines, []);
  });

  test('a frame of the hero script written into the page', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('</main>', `${artPre('    ▄▄      \n██ ▄█▀▀█▄   \n▀█ ▀█▄▄█▀ ▀▄', 'art-hop')}</main>`))),
      'FAIL art: dist/index.html: expected pre.art.art-hop with exactly the text of a file in art/; actual the text of wordmark-wide-hop.txt. ' +
        'Likely cause: that file is a frame the hero script draws: hop frames belong in the script, not in the page (spec 6.3).',
    );
  });

  test('art on a page the list does not name is held to the files too', () => {
    // The about page shows the 404 digits with the trailing spaces of their last row lost.
    const about = (dist) => dist.read('about/index.html').replace('</main>', `${artPre('██  ██\n██▄▄██\n    ██'.replace('██▄▄██', '██▄▄██  ').trimEnd() + '\n')}</main>`);
    assert.match(
      oneLine((dist) => dist.write('about/index.html', about(dist))),
      /^FAIL art: dist\/about\/index\.html: expected pre\.art with exactly the text of a file in art\/; actual 4 rows, the text of no file; row 1: "██ {2}██" \(6 characters\)\. Likely cause: only whitespace differs from 404\.txt: a blank row or trailing spaces were lost/,
    );
  });

  test('no pre.art on the 404 page', () => {
    assert.equal(
      oneLine((dist) => dist.write('404.html', dist.read('404.html').replace('class="art"', 'class="digits"'))),
      'FAIL art: dist/404.html: expected a pre.art with the text of art/404.txt; actual none. Likely cause: the art was dropped from the page, or its element lost the `art` class.',
    );
  });

  test('no 404 page', () => {
    assert.equal(
      oneLine((dist) => dist.remove('404.html')),
      'FAIL art: dist/404.html: expected the page, with its art (404.txt); actual no such file. Likely cause: src/pages/404.astro is missing or was renamed; ' +
        'without 404.html GitHub Pages shows its own 404 page.',
    );
  });

  test('a form of the wordmark under another class', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('art art-narrow', 'art art-small'))),
      'FAIL art: dist/index.html: expected one pre.art.art-narrow; actual none; its text is in pre.art.art-small. Likely cause: the art was dropped from the page, ' +
        'or the `art-narrow` class was renamed or put on the wrong element.',
    );
  });

  test('a form of the wordmark twice', () => {
    const twice = (dist) => {
      const [narrow] = home(dist).match(/<pre class="art art-narrow"[^]*?<\/pre>/);
      return home(dist).replace(narrow, `${narrow}\n${narrow}`);
    };
    assert.equal(
      oneLine((dist) => dist.write('index.html', twice(dist))),
      'FAIL art: dist/index.html: expected one pre.art.art-narrow; actual 2. Likely cause: the page renders the piece 2 times; the hero script and the stylesheet expect it once.',
    );
  });

  test('a layer of the character dropped', () => {
    // The last layer of the last size.
    const dropped = (dist) => {
      const layers = home(dist).match(/<pre class="art m-line"[^>]*>[^]*?<\/pre>\n/g);
      return home(dist).replace(layers[2], '');
    };
    assert.equal(
      oneLine((dist) => dist.write('index.html', dropped(dist))),
      'FAIL art: dist/index.html: expected one .mascot-s pre.art.m-line; actual none. Likely cause: the art was dropped from the page, ' +
        'or the `m-line` class was renamed or put on the wrong element, or the element is no longer inside `.mascot-s`.',
    );
  });

  test('a layer of the character outside its size', () => {
    // The last layer of the large size, moved in front of the element that holds that size.
    const moved = (dist) => {
      const [layer] = home(dist).match(/<pre class="art m-line"[^>]*>[^]*?<\/pre>\n/);
      return home(dist).replace(layer, '').replace('<div class="mascot-l">', `${layer}<div class="mascot-l">`);
    };
    assert.equal(
      oneLine((dist) => dist.write('index.html', moved(dist))),
      'FAIL art: dist/index.html: expected one .mascot-l pre.art.m-line; actual none; its text is in pre.art.m-line. Likely cause: the art was dropped from the page, ' +
        'or the `m-line` class was renamed or put on the wrong element, or the element is no longer inside `.mascot-l`.',
    );
  });

  test('two layers of the character the other way round', () => {
    const swapped = (dist) => {
      const [shade, deep] = home(dist).match(/<pre class="art m-(?:shade|deep)"[^>]*>[^]*?<\/pre>/g);
      return home(dist).replace(shade, 'SHADE').replace(deep, shade).replace('SHADE', deep);
    };
    assert.equal(
      oneLine((dist) => dist.write('index.html', swapped(dist))),
      'FAIL art: dist/index.html: expected the pre.art in the order of spec 6.9, with .mascot-l pre.art.m-shade as number 4 of 30; actual .mascot-l pre.art.m-deep ' +
        'in that place. Likely cause: the character comes after the wordmarks, a size after a size (l, m, s), and the layers of a size bottom to top: the first is ' +
        'the one in the flow and the others lie on it.',
    );
  });

  test('a layer of the character with the text of another size', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace('<div class="mascot-m">\n<pre class="art m-shade" aria-hidden="true">\n▗▖  \n', '<div class="mascot-m">\n<pre class="art m-shade" aria-hidden="true">\n▗▗  \n'))),
      /^FAIL art: dist\/index\.html: expected \.mascot-m pre\.art\.m-shade with the text of art\/mascot-m-shade\.txt, row 1 of 2: "▗▖ {2}" \(4 characters\); actual row 1 of 2: "▗▗ {2}" \(4 characters\)\. Likely cause: this is the text of mascot-l-shade\.txt: the page renders another art file\.$/,
    );
  });

  test('the three forms in another order', () => {
    const swapped = (dist) => {
      const [xl, wide] = home(dist).match(/<pre class="art art-(?:xl|wide)"[^]*?<\/pre>/g);
      return home(dist).replace(xl, 'XL').replace(wide, xl).replace('XL', wide);
    };
    assert.equal(
      oneLine((dist) => dist.write('index.html', swapped(dist))),
      'FAIL art: dist/index.html: expected the pre.art in the order art-xl, art-wide, art-narrow; actual art-wide, art-xl, art-narrow. Likely cause: the hero ' +
        'script takes the forms of the wordmark by their place in the page (spec 6.3), so in another order it would animate the wrong one.',
    );
  });

  test('the blank first row lost', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace(`\n${' '.repeat(12)}\n`, '\n'))),
      'FAIL art: dist/index.html: expected pre.art.art-wide with the text of art/wordmark-wide.txt, row 1 of 3: "            " (12 characters); ' +
        'actual row 1 of 2: "██ ▄█▀▀█▄   " (12 characters). Likely cause: only whitespace differs: a blank row or trailing spaces were lost on the way ' +
        'into the page. The HTML parser drops one newline straight after <pre>, and Astro drops whitespace between elements (DL-4).',
    );
  });

  test('trailing spaces lost', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace('██ ▄█▀▀█▄   \n', '██ ▄█▀▀█▄\n'))),
      /^FAIL art: dist\/index\.html: expected pre\.art\.art-wide with the text of art\/wordmark-wide\.txt, row 2 of 3: "██ ▄█▀▀█▄ {3}" \(12 characters\); actual row 2 of 3: "██ ▄█▀▀█▄" \(9 characters\)\. Likely cause: only whitespace differs/,
    );
  });

  test('the newline after <pre> not doubled, so the parser eats a real one', () => {
    // 404 art that starts with a blank row, written without the extra newline.
    const line = oneLine((dist) => dist.write('404.html', dist.read('404.html').replace('aria-hidden="true">\n', 'aria-hidden="true">\n\n')));
    assert.match(line, /^FAIL art: dist\/404\.html: expected pre\.art with the text of art\/404\.txt, row 1 of 3: "██ {2}██" \(6 characters\); actual row 1 of 4: "" \(0 characters\)\./);
  });

  test('another art file in the element', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace('▄   ▄ \n', '▄   █ \n'))),
      /^FAIL art: dist\/index\.html: expected pre\.art\.art-narrow with the text of art\/wordmark-narrow\.txt, row 1 of 4: "▄ {3}▄ " \(6 characters\); actual row 1 of 4: "▄ {3}█ " \(6 characters\)\. Likely cause: this is the text of wordmark-narrow-hop\.txt: the page renders another art file\.$/,
    );
  });

  test('changed text', () => {
    assert.match(
      oneLine((dist) => dist.write('404.html', dist.read('404.html').replace('██▄▄██', '██▄▄█▀'))),
      /^FAIL art: dist\/404\.html: expected pre\.art with the text of art\/404\.txt, row 2 of 3: "██▄▄██" \(6 characters\); actual row 2 of 3: "██▄▄█▀" \(6 characters\)\. Likely cause: the component or the build changes the text of art\/404\.txt on its way into the page, or the build is older than the file: run `npm run build`\.$/,
    );
  });

  test('an art file changed in the site after the build: the build is stale', () => {
    const own = makeOriginals();
    const dist = makeDist({ ...SITE, ...own });
    try {
      writeFileSync(join(own.root, 'art/404.txt'), '██  ██\n██▄▄██\n   ▄██\n');
      const lines = runBuildGuard({ ...SITE, ...own, dist: dist.dir }).failures.map((failure) => formatFailure(failure, 'dist'));
      assert.equal(lines.length, 1, lines.join('\n'));
      assert.match(
        lines[0],
        /^FAIL art: dist\/404\.html: expected pre\.art with the text of art\/404\.txt, row 3 of 3: " {3}▄██" \(6 characters\); actual row 3 of 3: " {4}██" \(6 characters\)\. Likely cause: the component or the build changes the text of art\/404\.txt on its way into the page, or the build is older than the file/,
      );
    } finally {
      dist.cleanup();
      own.cleanup();
    }
  });

  test('the site\'s art gone stops the guard instead of passing', () => {
    const lonely = makeOriginals();
    const dist = makeDist({ ...SITE, ...lonely });
    try {
      rmSync(join(lonely.root, 'art'), { recursive: true });
      assert.throws(() => runBuildGuard({ ...SITE, ...lonely, dist: dist.dir }), /art is missing, so the build has nothing to be compared with/);
    } finally {
      dist.cleanup();
      lonely.cleanup();
    }
  });

  test('text is compared after parsing: entities and attribute order do not matter', () => {
    const { lines } = guard((dist) =>
      dist.write('404.html', dist.read('404.html').replace('<pre class="art" aria-hidden="true">', '<pre aria-hidden=true class=art>').replaceAll('█', '&#x2588;')),
    );
    assert.deepEqual(lines, []);
  });
});

describe('character: one labelled image, never the hero script\'s, in her own colours and nothing else in them', () => {
  const home = (dist) => dist.read('index.html');
  const css = (dist) => dist.read('_astro/site.css');

  test('the role lost', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace(' role="img"', ''))),
      'FAIL character: dist/index.html: expected one .mascot with role="img" and an aria-label, holding all 27 of her pre.art; actual div.mascot. Likely cause: ' +
        'without the role and the label a screen reader reads 27 blocks of quarter-block characters, one after another (spec 6.9).',
    );
  });

  test('an empty label', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace(/aria-label="[^"]*"/, 'aria-label=" "'))),
      /^FAIL character: dist\/index\.html: expected one \.mascot with role="img" and an aria-label, holding all 27 of her pre\.art; actual div\.mascot role="img"\. Likely cause: /,
    );
  });

  test('a size outside the image', () => {
    const moved = (dist) => {
      const [size] = home(dist).match(/<div class="mascot-s">[^]*?<\/div>\n/);
      // After the image has closed, so the sizes keep their order in the page.
      return home(dist).replace(size, '').replace('<blockquote', `${size}<blockquote`);
    };
    assert.match(
      oneLine((dist) => dist.write('index.html', moved(dist))),
      /^FAIL character: dist\/index\.html: expected one \.mascot with role="img" and an aria-label, holding all 27 of her pre\.art; actual div\.mascot role="img", with 9 of her pre\.art outside it\. Likely cause: /,
    );
  });

  test('a layer a screen reader could read', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('<pre class="art m-blue" aria-hidden="true">', '<pre class="art m-blue">'))),
      'FAIL character: dist/index.html: expected all 27 of her pre.art with aria-hidden="true"; actual 1 without it: pre.art.m-blue. Likely cause: Chromium keeps the text of a pre ' +
        'under an image in its accessibility tree, so without the attribute her block characters can be read out one by one (DL-36).',
    );
  });

  test('a layer the hero script would take', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('<pre class="art m-hair" aria-hidden="true">', '<pre class="art m-hair" aria-hidden="true" data-hero>'))),
      'FAIL character: dist/index.html: expected none of her pre.art with data-hero; actual 1: pre.art.m-hair. Likely cause: the hero script takes every pre[data-hero] ' +
        'as a form of the wordmark, by its place in the page (spec 6.3); she is still, and no script reads or writes her.',
    );
  });

  test('a layer without its colour', () => {
    assert.equal(
      oneLine((dist) => dist.write('_astro/site.css', css(dist).replace('.m-hair{color:#f48494}', ''))),
      'FAIL character: dist/index.html: expected the rule .m-hair{color:#f48494}, once; actual no rule for .m-hair. Likely cause: without its own rule the `hair` layer ' +
        'takes the colour of .art, the page\'s text colour; the values are in spec 3.1.',
    );
  });

  test('one of her colours in another rule, on any page', () => {
    assert.equal(
      oneLine((dist) => dist.write('_astro/site.css', `${css(dist)}@media (hover:hover){a:hover{color:#F48494;text-decoration:none}}`)),
      'FAIL character: dist/404.html: expected #f48494 in the rule .m-hair{color:#f48494} and in no other; actual a:hover{color:#F48494;text-decoration:none} (and in 3 more files). ' +
        'Likely cause: the colour is the character\'s own, of her `hair` layer (spec 3.1). D3 allows her colours in her and nowhere else: use a token of the palette.',
    );
  });

  test('one of her colours in a style attribute', () => {
    const about = (dist) => dist.read('about/index.html').replace('<p>One plain line.</p>', '<p style="color: #3ebbee">One plain line.</p>');
    assert.match(
      oneLine((dist) => dist.write('about/index.html', about(dist))),
      /^FAIL character: dist\/about\/index\.html: expected #3ebbee in the rule \.m-line\{color:#3ebbee\} and in no other; actual p style="color: #3ebbee"\. Likely cause: /,
    );
  });

  test('the credit line lost', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace(/<p><small>Drawing[^<]*<\/small><\/p>/, ''))),
      'FAIL character: dist/index.html: expected one line in the footer that reads "Drawing after a picture by the artist who signs "vb.o"."; actual no such line. ' +
        'Likely cause: the owner publishes the character with a credit (Q34), naming the artist\'s mark and nothing else (Q38); the text is in spec 7.1.',
    );
  });

  test('the credit line reworded', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace('Drawing after a picture by', 'Drawing of a character, after a picture by'))),
      /^FAIL character: dist\/index\.html: expected one line in the footer that reads "Drawing after a picture by the artist who signs "vb\.o"\."; actual no such line\. /,
    );
  });

  test('the credit line on a page without her', () => {
    const about = (dist) => dist.read('about/index.html').replace('</small></p>', '</small></p><p><small>Drawing after a picture by the artist who signs &quot;vb.o&quot;.</small></p>');
    assert.equal(
      oneLine((dist) => dist.write('about/index.html', about(dist))),
      'FAIL character: dist/about/index.html: expected no credit line for the character: she is on the home page only; actual "Drawing after a picture by the artist who signs "vb.o"."' +
        '. Likely cause: the credit is given to every page by the layout, not by the home page alone (spec 7.1).',
    );
  });

  test('a space lost between two rows of the quote', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('program</span> <span>not', 'program</span><span>not'))),
      'FAIL character: dist/index.html: expected one blockquote.quote of two paragraphs: "I chose to program not because it was easy, but because I thought it was easy." and "— Me"; ' +
        'actual "I chose to programnot because it was easy, but because I thought it was easy." and "— Me". Likely cause: the words are the owner\'s, letter for letter (spec 6.9, Q37). ' +
        'Each row is a span, with one space between two: on the sheet two rows stand on one line, and without the space their words run together.',
    );
  });

  test('the quote reworded', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace('not because it was easy,', "not because it's easy,"))),
      /^FAIL character: dist\/index\.html: expected one blockquote\.quote of two paragraphs: .*; actual "I chose to program not because it's easy, but because I thought it was easy\." and "— Me"\. /,
    );
  });

  test('a comment that names one of her colours is not a rule', () => {
    const { lines } = guard((dist) => dist.write('_astro/site.css', `/* her hair is #f48494 */${css(dist)}`));
    assert.deepEqual(lines, []);
  });
});

describe('media: --ar equals the img width over height, and article images sit in a figure.media', () => {
  const write = (dist, body) => dist.write('blog/sample-post/index.html', post(body));
  const img = '<img src="/base/_astro/sample.png" width="640" height="370" alt="">';

  test('--ar as a plain number, and a figure.media around a link', () => {
    const { lines, summaries } = guard((dist) =>
      write(
        dist,
        `<figure class="media" style="--ar: 1.7297; --w: 640"><a href="https://elsewhere.example/">${img}</a><figcaption>Caption</figcaption></figure>
         <figure class="media" style="color: red; --ar:calc(64 / 37) ; --w:640">${img}</figure>
         <figure class="media" style="--ar: calc(16 / 9)"><video></video></figure>`,
      ),
    );
    assert.deepEqual(lines, []);
    assert.match(summaries[3].summary, /^3 figure\.media \(1 without an img, not compared\), .* 2 imgs in articles/);
  });

  test('--ar from another size', () => {
    assert.equal(
      oneLine((dist) => write(dist, `<figure class="media" style="--ar: calc(640 / 480)">${img}</figure>`)),
      'FAIL media: dist/blog/sample-post/index.html: expected --ar: calc(640 / 370), from <img src="/base/_astro/sample.png" width="640" height="370">; ' +
        'actual --ar: calc(640 / 480). Likely cause: --ar and the img attributes come from different sizes: the image was replaced or resized, or one ' +
        'of the two is written by hand.',
    );
  });

  test('--ar with width and height swapped', () => {
    assert.match(
      oneLine((dist) => write(dist, `<figure class="media" style="--ar: calc(370 / 640)">${img}</figure>`)),
      /actual --ar: calc\(370 \/ 640\)\. Likely cause: width and height are swapped between the two: an EXIF-rotated photo/,
    );
  });

  test('a plain number that is not the ratio to three places', () => {
    // 640 / 370 is 1.7297...: 1.73 is that to three places, 1.72 is not.
    assert.deepEqual(guard((dist) => write(dist, `<figure class="media" style="--ar: 1.73; --w: 640">${img}</figure>`)).lines, []);
    assert.match(oneLine((dist) => write(dist, `<figure class="media" style="--ar: 1.72">${img}</figure>`)), /^FAIL media: .*; actual --ar: 1\.72\./);
  });

  test('--ar that is a ratio, not a number', () => {
    assert.match(
      oneLine((dist) => write(dist, `<figure class="media" style="--ar: 640 / 370">${img}</figure>`)),
      /actual --ar: 640 \/ 370\. Likely cause: --ar must be calc\(W \/ H\) or a plain number/,
    );
  });

  test('no --w, and a --w that is not the width of the img', () => {
    assert.match(
      oneLine((dist) => write(dist, `<figure class="media" style="--ar: calc(640 / 370)">${img}</figure>`)),
      /^FAIL media: dist\/blog\/sample-post\/index\.html: expected --w: 640, from <img [^>]*>; actual no --w in the figure's style\. Likely cause: --w is the image's own width in px/,
    );
    assert.match(
      oneLine((dist) => write(dist, `<figure class="media" style="--ar: calc(640 / 370); --w: 800">${img}</figure>`)),
      /; actual --w: 800\. Likely cause/,
    );
    assert.match(oneLine((dist) => write(dist, `<figure class="media" style="--ar: calc(640 / 370); --w: 640px">${img}</figure>`)), /; actual --w: 640px\./);
  });

  test('no --ar', () => {
    assert.match(
      oneLine((dist) => write(dist, `<figure class="media">${img}</figure>`)),
      /^FAIL media: dist\/blog\/sample-post\/index\.html: expected --ar: calc\(640 \/ 370\), from <img [^>]*>; actual no --ar in the figure's style\./,
    );
  });

  test('an img without its size', () => {
    assert.match(
      oneLine((dist) => write(dist, `<figure class="media" style="--ar: calc(640 / 370)"><img src="/base/_astro/sample.png" alt=""></figure>`)),
      /^FAIL media: dist\/blog\/sample-post\/index\.html: expected an img with its width and height in a figure\.media; actual <img src="\/base\/_astro\/sample\.png">\. Likely cause: the Markdown image plugin did not read the size/,
    );
  });

  test('an img in an article outside a figure.media', () => {
    assert.equal(
      oneLine((dist) => write(dist, `<p>Text <a href="/base/"><img src="/base/_astro/sample.png" width="640" height="370" alt=""></a> text.</p>`)),
      'FAIL media: dist/blog/sample-post/index.html: expected every img in an article inside a figure.media; actual ' +
        '<img src="/base/_astro/sample.png" width="640" height="370"> in <a>. Likely cause: the Markdown image plugin left this image as it was ' +
        '(inside a link, a list item or a line of text?), or the page writes a raw <img>.',
    );
  });

  test('an img outside any article is not this check\'s business', () => {
    const { lines } = guard((dist) => dist.write('about/index.html', page(SITE, '<p><img src="/base/_astro/sample.png" alt=""></p>')));
    assert.deepEqual(lines, []);
  });
});

describe('preload: its href is the upright @font-face URL, and both are files in the build', () => {
  const about = (dist, parts) => dist.write('about/index.html', page(SITE, '<h1>About</h1>', parts));

  test('the preload and the rule name different URLs', () => {
    assert.equal(
      oneLine((dist) => about(dist, { preload: `<link rel="preload" href="${FONT}?v=2" as="font" type="font/woff2" crossorigin>` })),
      `FAIL preload: dist/about/index.html: expected the preload href and the upright @font-face URL to be one URL; actual preload ${FONT}?v=2, ` +
        `@font-face ${FONT}. Likely cause: one of the two is written by hand and the other through the base-path helper, or one carries a query or a ` +
        'hash; the browser then downloads the font twice.',
    );
  });

  test('the italic file preloaded in place of the upright one', () => {
    assert.match(
      oneLine((dist) => about(dist, { preload: '<link rel="preload" href="/base/fonts/jetbrains-mono-italic-wf.woff2" as="font" crossorigin>' })),
      /actual preload \/base\/fonts\/jetbrains-mono-italic-wf\.woff2, @font-face \/base\/fonts\/jetbrains-mono-wf\.woff2\./,
    );
  });

  test('a preload without the base path, which is no file in the build', () => {
    const { lines } = guard((dist) => about(dist, { preload: '<link rel="preload" href="/fonts/jetbrains-mono-wf.woff2" as="font" crossorigin>' }));
    assert.equal(
      lines[0],
      'FAIL preload: dist/about/index.html: expected a preload href that is a file in the build; actual href="/fonts/jetbrains-mono-wf.woff2", which is ' +
        '/fonts/jetbrains-mono-wf.woff2. Likely cause: the URL lacks the base path /base.',
    );
    assert.match(lines[1], /expected the preload href and the upright @font-face URL to be one URL/);
    assert.equal(lines.length, 2);
  });

  test('an @font-face URL that is no file in the build', () => {
    const { lines } = guard((dist) => dist.write('_astro/site.css', stylesheet('/base').replace('jetbrains-mono-wf.woff2', 'jetbrains-mono-wf.abc123.woff2')));
    // The stylesheet is shared, so every page has the fault: one line for each fault, not for each page.
    assert.equal(lines.length, 2, lines.join('\n'));
    assert.equal(
      lines[0],
      'FAIL preload: dist/404.html: expected an @font-face URL (normal) that is a file in the build; actual url(/base/fonts/jetbrains-mono-wf.abc123.woff2), ' +
        'which is /base/fonts/jetbrains-mono-wf.abc123.woff2 (and in 3 more files). Likely cause: the font file moved or was renamed, or the URL carries a ' +
        'hash the build did not write.',
    );
    assert.match(lines[1], /^FAIL preload: dist\/404\.html: expected the preload href and the upright @font-face URL to be one URL; actual .* \(and in 3 more files\)\./);
  });

  test('a relative URL in a stylesheet is resolved from the stylesheet', () => {
    const { lines } = guard((dist) => dist.write('_astro/site.css', stylesheet('/base').replaceAll('url(/base/fonts/', 'url(../fonts/')));
    assert.deepEqual(lines, []);
    // One that is wrong is wrong on every page alike; the 404 page's own rule about relative URLs is not the cause.
    const wrong = guard((dist) => dist.write('_astro/site.css', stylesheet('/base').replaceAll('url(/base/fonts/', 'url(fonts/')));
    assert.match(wrong.lines[0], /^FAIL preload: dist\/404\.html: .*actual url\(fonts\/jetbrains-mono-wf\.woff2\), which is \/base\/_astro\/fonts\/jetbrains-mono-wf\.woff2 \(and in 3 more files\)\. Likely cause: the font file moved/);
  });

  test('the rules in an inline style element, as Astro inlines small stylesheets', () => {
    const { lines } = guard((dist) => about(dist, { stylesheet: `<style>${stylesheet('/base')}</style>` }));
    assert.deepEqual(lines, []);
  });

  test('a relative URL on the 404 page, which is served from every unknown URL', () => {
    const { lines } = guard((dist) =>
      dist.write('404.html', dist.read('404.html').replace('href="/base/fonts/jetbrains-mono-wf.woff2"', 'href="fonts/jetbrains-mono-wf.woff2"')),
    );
    assert.equal(
      lines[0],
      'FAIL preload: dist/404.html: expected a preload href that is a file in the build; actual href="fonts/jetbrains-mono-wf.woff2", which is ' +
        '/base/no-such-directory/no-such-page/fonts/jetbrains-mono-wf.woff2. Likely cause: 404.html is served from every unknown URL, so a relative URL ' +
        'points somewhere else each time; write it from the base path /base.',
    );
  });

  test('no preload, two preloads, and no @font-face rule', () => {
    assert.equal(
      oneLine((dist) => about(dist, { preload: '' })),
      'FAIL preload: dist/about/index.html: expected exactly one <link rel="preload" as="font">; actual none. Likely cause: the page does not use the base ' +
        'layout, or the layout lost its preload.',
    );
    const both = `<link rel="preload" href="${FONT}" as="font" crossorigin><link rel="preload" href="/base/fonts/jetbrains-mono-italic-wf.woff2" as="font" crossorigin>`;
    assert.match(
      oneLine((dist) => about(dist, { preload: both })),
      /expected exactly one <link rel="preload" as="font">; actual 2: \/base\/fonts\/jetbrains-mono-wf\.woff2, \/base\/fonts\/jetbrains-mono-italic-wf\.woff2\. Likely cause: more than the upright file is preloaded/,
    );
    assert.match(
      oneLine((dist) => about(dist, { stylesheet: '<style>body{margin:0}</style>' })),
      /^FAIL preload: dist\/about\/index\.html: expected an upright @font-face rule for "JetBrains Mono WF" in the page's CSS; actual none in 1 stylesheet /,
    );
  });

  test('a preload without crossorigin is fetched twice', () => {
    assert.equal(
      oneLine((dist) => about(dist, { preload: `<link rel="preload" href="${FONT}" as="font" type="font/woff2">` })),
      'FAIL preload: dist/about/index.html: expected crossorigin on the font preload (spec 2.4); actual no crossorigin attribute. Likely cause: fonts are ' +
        'fetched in CORS mode even from the same origin, so a preload without crossorigin is not reused and the font downloads twice.',
    );
  });
});

describe('origin: nothing is fetched from another origin', () => {
  const about = (dist, body, parts) => dist.write('about/index.html', page(SITE, body, parts));

  test('an image from another host', () => {
    assert.equal(
      oneLine((dist) => about(dist, '<p><img src="https://images.example/cat.png" alt=""></p>')),
      'FAIL origin: dist/about/index.html: expected every fetched URL on https://site.example, relative, or a data: URL; actual <img src> is ' +
        'https://images.example/cat.png. Likely cause: a remote image or embed in a page or post; keep the file in the repo (DL-3 fails the build on a ' +
        'remote Markdown image, so this one came another way).',
    );
  });

  test('a stylesheet link from another host, once for all the pages that carry it', () => {
    const link = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono">';
    const line = oneLine((dist) => {
      for (const file of ['index.html', 'about/index.html', '404.html']) dist.write(file, dist.read(file).replace('</head>', `${link}</head>`));
    });
    assert.equal(
      line,
      'FAIL origin: dist/404.html: expected every fetched URL on https://site.example, relative, or a data: URL; actual <link href> is ' +
        'https://fonts.googleapis.com/css2?family=JetBrains+Mono (and in 2 more files). Likely cause: a stylesheet, font, icon or preconnect from another ' +
        'host was added to the head (T6: no third-party requests of any kind).',
    );
  });

  test('url() in a CSS file, and @import in a style element', () => {
    assert.equal(
      oneLine((dist) => dist.write('_astro/extra.css', 'body{background:url("https://images.example/bg.png")}')),
      'FAIL origin: dist/_astro/extra.css: expected every fetched URL on https://site.example, relative, or a data: URL; actual url() is ' +
        'https://images.example/bg.png. Likely cause: a stylesheet loads a font, image or stylesheet from another host (T6); self-host the file.',
    );
    assert.match(
      oneLine((dist) => about(dist, '<p>Text</p>', { head: '<style>@import "https://fonts.example/a.css";</style>' })),
      /^FAIL origin: dist\/about\/index\.html: .*; actual @import in a style element is https:\/\/fonts\.example\/a\.css\./,
    );
  });

  test('a protocol-relative URL, a srcset, a script, a style attribute, and the plain http form of the site', () => {
    const one = (body) => oneLine((dist) => about(dist, body));
    assert.match(one('<script src="//cdn.example/lib.js"></script>'), /actual <script src> is \/\/cdn\.example\/lib\.js\. Likely cause: a third-party script/);
    assert.match(
      one('<img src="/base/_astro/sample.png" srcset="/base/_astro/sample.png 1x, https://images.example/cat@2x.png 2x" alt="">'),
      /actual <img srcset> is https:\/\/images\.example\/cat@2x\.png\./,
    );
    assert.match(one('<div style="background: url(https://images.example/bg.png)">x</div>'), /actual url\(\) in a style attribute is https:\/\/images\.example\/bg\.png\./);
    assert.match(one('<img src="http://site.example/base/_astro/sample.png" alt="">'), /actual <img src> is http:\/\/site\.example\/base\/_astro\/sample\.png\./);
    assert.match(one('<noscript><img src="https://tracker.example/pixel.gif" alt=""></noscript>'), /actual <img src> is https:\/\/tracker\.example\/pixel\.gif\./);
    assert.match(one('<template><img src="https://images.example/later.png" alt=""></template>'), /actual <img src> is https:\/\/images\.example\/later\.png\./);
  });

  test('allowed: the site by its full URL, relative and data: URLs, and any link the reader follows', () => {
    const { lines } = guard((dist) =>
      about(
        dist,
        `<p><a href="https://elsewhere.example/">Elsewhere</a> <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="">
         <img src="https://site.example/base/_astro/sample.png" srcset="../_astro/sample.png 2x, data:image/gif;base64,R0lGODlhAQABAAAAACw= 3x" alt=""></p>
         <svg><use href="#mark"></use><a href="https://elsewhere.example/"><text>x</text></a></svg>
         <p>Write <code>url(https://example.com/x.png)</code> in your CSS.</p>`,
        { head: '<style>a::after{content:"url(https://example.com/no.png)"} /* @import "https://example.com/no.css" */</style>' },
      ),
    );
    assert.deepEqual(lines, []);
  });
});

describe('the helpers', () => {
  test('pageUrl: where a built file is served', () => {
    assert.equal(pageUrl('/base', 'index.html'), '/base/');
    assert.equal(pageUrl('/base', 'blog/sample-post/index.html'), '/base/blog/sample-post/');
    assert.equal(pageUrl('', 'about/index.html'), '/about/');
    assert.equal(pageUrl('/base', '404.html'), '/base/no-such-directory/no-such-page/');
  });

  test('locate: on the site, a data: URL, nothing, or elsewhere', () => {
    const at = (value) => locate(value, '/base/about/', 'https://site.example');
    assert.deepEqual(at('../fonts/a.woff2?v=1#x'), { on: 'site', path: '/base/fonts/a.woff2', search: '?v=1' });
    assert.deepEqual(at('/base/a.css'), { on: 'site', path: '/base/a.css', search: '' });
    assert.deepEqual(at('https://site.example/base/'), { on: 'site', path: '/base/', search: '' });
    assert.deepEqual(at('#main'), { on: 'site', path: '/base/about/', search: '' });
    assert.deepEqual(at(' DATA:text/plain,hi '), { on: 'data' });
    assert.deepEqual(at('  '), { on: 'none' });
    for (const value of ['//site.example/base/', '\\\\cdn.example/a.js', 'https://cdn.example/a.js', 'http://site.example/', 'https://site.example:8443/', 'blob:https://site.example/1', 'http://[bad'])
      assert.deepEqual(at(value), { on: 'elsewhere' }, value);
  });

  test('distFile: the file behind a site path, never outside the build', () => {
    const dist = makeDist(SITE);
    try {
      assert.match(distFile(dist.dir, '/base', '/base/') ?? '', /index\.html$/);
      assert.match(distFile(dist.dir, '/base', '/base/about/') ?? '', /about[\\/]index\.html$/);
      assert.match(distFile(dist.dir, '/base', '/base/fonts/jetbrains-mono-wf.woff2') ?? '', /jetbrains-mono-wf\.woff2$/);
      assert.equal(distFile(dist.dir, '/base', '/fonts/jetbrains-mono-wf.woff2'), null);
      assert.equal(distFile(dist.dir, '/base', '/base/fonts/gone.woff2'), null);
      assert.equal(distFile(dist.dir, '/base', '/base/../../etc/passwd'), null);
      assert.equal(distFile(dist.dir, '/base', '/base/%E0%A4%A'), null);
    } finally {
      dist.cleanup();
    }
  });

  test('srcsetUrls: the URL of each candidate, commas in data: URLs kept', () => {
    assert.deepEqual(srcsetUrls('a.png 1x, b.png 2x'), ['a.png', 'b.png']);
    assert.deepEqual(srcsetUrls(' /a.png 640w,/b.png 750w ,  c.png'), ['/a.png', '/b.png', 'c.png']);
    assert.deepEqual(srcsetUrls('data:image/gif;base64,AAAA 1x, b.png'), ['data:image/gif;base64,AAAA', 'b.png']);
    assert.deepEqual(srcsetUrls('a.png, b.png'), ['a.png', 'b.png']);
    assert.deepEqual(srcsetUrls(''), []);
  });
});

// Run with `npm test`. Each test builds a small `dist` in a temp directory, breaks one thing
// and reads the line the guard prints for it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
        'fonts/jetbrains-mono-wf.woff2, fonts/jetbrains-mono-italic-wf.woff2 and fonts/OFL-JetBrainsMono.txt equal fonts/ by sha256; no other woff2 file',
    },
    { name: 'art', summary: '3 pre.art in index.html, 1 pre.art in 404.html; each has exactly the text of its file in art/' },
    { name: 'media', summary: '1 figure.media, each --ar equal to its img width / height and --w to its width; 1 img in articles, none outside a figure.media' },
    {
      name: 'preload',
      summary: `4 pages, each with one font preload, ${FONT}, which is the URL of its upright @font-face rule and a file in the build`,
    },
    { name: 'origin', summary: '4 HTML files and 1 CSS file, 19 fetched URLs, none off https://site.example' },
  ]);
});

describe('fonts: exactly the two woff2 files and the licence of the originals', () => {
  test('a font that is not the original', () => {
    assert.equal(
      oneLine((dist) => dist.write('fonts/jetbrains-mono-wf.woff2', 'another font')),
      `FAIL fonts: dist/fonts/jetbrains-mono-wf.woff2: expected the file in fonts/jetbrains-mono-wf.woff2, sha256 ${sha256('upright font')}; ` +
        `actual sha256 ${sha256('another font')}. Likely cause: public/fonts/jetbrains-mono-wf.woff2 is not a byte-for-byte copy of ` +
        'fonts/jetbrains-mono-wf.woff2: re-subset, re-saved, or its line endings changed on checkout.',
    );
  });

  test('a font that is not in the build', () => {
    const line = oneLine((dist) => {
      dist.remove('fonts/jetbrains-mono-italic-wf.woff2');
      dist.write('_astro/site.css', stylesheet('/base').replace(/@font-face\{[^}]*italic[^}]*\}/, ''));
    });
    assert.match(line, /^FAIL fonts: dist\/fonts\/jetbrains-mono-italic-wf\.woff2: expected the file in fonts\/jetbrains-mono-italic-wf\.woff2, sha256 [0-9a-f]{64}; actual no such file\. Likely cause: public\/fonts\//);
  });

  test('a third woff2 file anywhere in the build', () => {
    assert.equal(
      oneLine((dist) => dist.write('_astro/jetbrains-mono-wf.D3adB33f.woff2', 'upright font')),
      'FAIL fonts: dist/_astro/jetbrains-mono-wf.D3adB33f.woff2: expected exactly 2 woff2 files in the build, fonts/jetbrains-mono-wf.woff2 and ' +
        'fonts/jetbrains-mono-italic-wf.woff2; actual one more woff2 file. Likely cause: a stylesheet reaches a font through the bundler, which emits ' +
        'a hashed copy (give @font-face the URL of the file in public/fonts/), or another font was added.',
    );
  });

  test('the licence text changed, and the licence text missing', () => {
    assert.match(
      oneLine((dist) => dist.write('fonts/OFL-JetBrainsMono.txt', 'The licence text.\r\n')),
      /^FAIL fonts: dist\/fonts\/OFL-JetBrainsMono\.txt: expected the file in fonts\/OFL-JetBrainsMono\.txt, sha256 [0-9a-f]{64}; actual sha256 [0-9a-f]{64}\. Likely cause: .*line endings/,
    );
    assert.match(
      oneLine((dist) => dist.remove('fonts/OFL-JetBrainsMono.txt')),
      /^FAIL fonts: dist\/fonts\/OFL-JetBrainsMono\.txt: expected .*; actual no such file\./,
    );
  });

  test('an original that is gone stops the guard instead of passing', () => {
    const lonely = makeOriginals();
    const dist = makeDist({ ...SITE, ...lonely });
    try {
      lonely.cleanup();
      assert.throws(() => runBuildGuard({ ...SITE, ...lonely, dist: dist.dir }), /fonts\/jetbrains-mono-wf\.woff2 is missing/);
    } finally {
      dist.cleanup();
    }
  });
});

describe('art: three pre.art on the home page, in their order, one on the 404 page, each with the text of its file', () => {
  const home = (dist) => dist.read('index.html');

  test('a fourth pre.art on the home page', () => {
    assert.equal(
      oneLine((dist) => dist.write('index.html', home(dist).replace('</main>', `${artPre('▄▄', 'art-hop')}</main>`))),
      'FAIL art: dist/index.html: expected exactly 3 pre.art; actual 4: pre.art.art-xl, pre.art.art-wide, pre.art.art-narrow, pre.art.art-hop. Likely cause: an extra ' +
        'piece of art is rendered as markup (hop frames belong in the hero script, not in the page), or the page shows art that is not its own.',
    );
  });

  test('no pre.art on the 404 page', () => {
    assert.equal(
      oneLine((dist) => dist.write('404.html', dist.read('404.html').replace('class="art"', 'class="digits"'))),
      'FAIL art: dist/404.html: expected exactly 1 pre.art; actual none. Likely cause: the art was dropped from the page, or its element lost the `art` class.',
    );
  });

  test('no 404 page', () => {
    assert.equal(
      oneLine((dist) => dist.remove('404.html')),
      'FAIL art: dist/404.html: expected the page, with 1 pre.art; actual no such file. Likely cause: src/pages/404.astro is missing or was renamed; ' +
        'without 404.html GitHub Pages shows its own 404 page.',
    );
  });

  test('three pre.art, but not one of each kind', () => {
    assert.match(
      oneLine((dist) => dist.write('index.html', home(dist).replace('art art-narrow', 'art art-small'))),
      /^FAIL art: dist\/index\.html: expected one pre\.art\.art-narrow; actual 0; the page has pre\.art\.art-xl, pre\.art\.art-wide, pre\.art\.art-small\. Likely cause: the `art-narrow` class/,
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
      /^FAIL art: dist\/404\.html: expected pre\.art with the text of art\/404\.txt, row 2 of 3: "██▄▄██" \(6 characters\); actual row 2 of 3: "██▄▄█▀" \(6 characters\)\. Likely cause: src\/art\/404\.txt is not art\/404\.txt/,
    );
  });

  test('text is compared after parsing: entities and attribute order do not matter', () => {
    const { lines } = guard((dist) =>
      dist.write('404.html', dist.read('404.html').replace('<pre class="art" aria-hidden="true">', '<pre aria-hidden=true class=art>').replaceAll('█', '&#x2588;')),
    );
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
    assert.match(summaries[2].summary, /^3 figure\.media \(1 without an img, not compared\), .* 2 imgs in articles/);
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

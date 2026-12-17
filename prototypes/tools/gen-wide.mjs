// Build the six wide-screen prototype pages (UL-26) from the sources in prototypes/wide/src/.
// usage: node prototypes/tools/gen-wide.mjs
// One home page and one post page per direction. The pages differ only in data-dir on the root,
// which picks that direction's block of prototypes/wide/wide.css; the markup is the same, and it
// is the site's markup. The wordmarks are read from the art files, never retyped.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const proto = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (name) => readFileSync(path.join(proto, 'wide', 'src', name), 'utf8');
const art = (file) => readFileSync(path.join(proto, file), 'utf8').replace(/\n$/, '');

const DIRECTIONS = { a: 'Magnify', b: 'Rail', c: 'Wide' };
const CASES = {
  a: 'The 80-column sheet stays as it is and the cell grows: 15 x 33 px from 1600 px, 20 x 44 px from 2400 px.',
  b: 'From 1200 px the phone header and the narrow wordmark stand as a rail beside the 80-column column.',
  c: 'From 1480 px the sheet is 146 columns: a double-size wordmark across it and two columns of 72 below.',
};
const PAGES = { home: 'WobbbleFoot', post: 'Notes on a character grid' };
const ART = {
  __ART_XL__: art('wide/art/wordmark-xl.txt'),
  __ART_WIDE__: art('art/wordmark-wide.txt'),
  __ART_NARROW__: art('art/wordmark-narrow.txt'),
};

for (const [dir, name] of Object.entries(DIRECTIONS)) {
  for (const [page, title] of Object.entries(PAGES)) {
    let html = src('head.html') + src(`${page}.html`) + src('foot.html');
    html = html
      .replaceAll('__DIR__', dir)
      .replaceAll('__LETTER__', dir.toUpperCase())
      .replaceAll('__NAME__', name)
      .replaceAll('__TITLE__', title)
      .replaceAll('__BLOG_CURRENT__', page === 'post' ? ' aria-current="page"' : '');
    for (const [key, text] of Object.entries(ART)) html = html.replaceAll(key, text);
    writeFileSync(path.join(proto, 'wide', `${dir}-${page}.html`), html);
    console.log(`wide/${dir}-${page}.html`);
  }
}

// An index of the six pages, for whoever opens the folder.
const rows = Object.entries(DIRECTIONS).map(([dir, name]) => `<section class="flow">
<p class="rule-title">${dir.toUpperCase()}. ${name}</p>
<p>${CASES[dir]}</p>
<ul>
  <li><a class="solo" href="${dir}-home.html">Home page</a></li>
  <li><a class="solo" href="${dir}-post.html">Blog post</a></li>
</ul>
</section>`).join('\n');
writeFileSync(path.join(proto, 'wide', 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>Wide-screen directions · WobbbleFoot prototype</title>
<link rel="stylesheet" href="../runs.css">
<link rel="stylesheet" href="../proto.css">
</head>
<body class="flow">
<main class="flow">
<h1>Wide-screen directions</h1>
<p>Three ways the site could use a screen wider than its 80-column sheet. Open each page in a window at least 1920 px wide. Below 82 columns all six are the site as it is now. Add <code>?grid</code> to a page's address for the grid overlay.</p>
${rows}
</main>
</body>
</html>
`);
console.log('wide/index.html');

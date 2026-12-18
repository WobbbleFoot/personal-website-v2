// Build the prototype pages of the wide-screen layout (spec 1.2, 7.1, 7.4) from the sources in
// prototypes/wide/src/.
// usage: node prototypes/tools/gen-wide.mjs
// The markup is the site's. Every page uses ../proto.css alone: the wide layout is in it, so
// below 150 columns each page is the site as it was. The wordmarks are read from the art files,
// never retyped. The file names keep the letter of the direction the owner picked (C, Q25):
// both briefs name wide/c-home.html and wide/c-post.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const proto = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (name) => readFileSync(path.join(proto, 'wide', 'src', name), 'utf8');
const art = (file) => readFileSync(path.join(proto, 'art', file), 'utf8').replace(/\n$/, '');

// file name: [source, page title, what it shows]
const PAGES = {
  'c-home': ['home.html', 'WobbbleFoot', 'The home page: the double-size wordmark, then the sections two by two.'],
  'c-post': ['post.html', 'Notes on a character grid', 'A post: prose at the left; the contents, code, a table and an image at the right.'],
  'c-post-plain': ['post-plain.html', 'A post with words only', 'A post with no code, table or image: the right column holds the contents and nothing else.'],
  'c-post-bare': ['post-bare.html', 'A short note', 'A post with one section and nothing to show: no contents block, an empty right column.'],
  'c-post-stack': ['post-stack.html', 'A post with a lot to show', 'A post with several blocks in a row, one much taller than its text, and two wider than the column.'],
};
const ART = {
  __ART_XL__: art('wordmark-xl.txt'),
  __ART_WIDE__: art('wordmark-wide.txt'),
  __ART_NARROW__: art('wordmark-narrow.txt'),
};

for (const [name, [source, title]] of Object.entries(PAGES)) {
  let html = src('head.html') + src(source) + src('foot.html');
  html = html
    .replaceAll('__TITLE__', title)
    .replaceAll('__BLOG_CURRENT__', name === 'c-home' ? '' : ' aria-current="page"');
  for (const [key, text] of Object.entries(ART)) html = html.replaceAll(key, text);
  if (/__[A-Z_]+__/.test(html)) throw new Error(`${name}: a placeholder was left in the page`);
  writeFileSync(path.join(proto, 'wide', `${name}.html`), html);
  console.log(`wide/${name}.html`);
}

// The home page with the owner's character on it (UL-31, waiting for the owner): the same
// sources, the layout class of mascot/mascot.css in place of the sheet's, and the figure after
// the hero. Each size is nine layers, bottom to top, read from the art files.
{
  const layer = (form, tone) => `<pre class="art m-${tone}">\n${art(`mascot-${form}-${tone}.txt`)}</pre>`;
  const figure = (form) => `<div class="mascot-${form}">\n${['shade', 'deep', 'suit', 'mouth', 'hair', 'pale', 'yellow', 'blue', 'line'].map((tone) => layer(form, tone)).join('\n')}\n</div>`;
  const mascot = `<div class="mascot" aria-hidden="true">\n${['l', 'm', 's'].map(figure).join('\n')}\n</div>\n`;
  let html = src('head.html') + src('home.html') + src('foot.html');
  html = html
    .replaceAll('__TITLE__', 'WobbbleFoot, with the character')
    .replaceAll('__BLOG_CURRENT__', '')
    .replace('<link rel="stylesheet" href="../proto.css">', '<link rel="stylesheet" href="../proto.css">\n<link rel="stylesheet" href="mascot.css">')
    .replace('<main class="flow cols" id="main">', '<main class="flow home" id="main">')
    .replace('</script>\n</section>\n', `</script>\n</section>\n\n${mascot}`)
    .replaceAll('href="c-home.html"', 'href="home.html"')
    .replaceAll('href="c-post.html"', 'href="../wide/c-post.html"');
  for (const [key, text] of Object.entries(ART)) html = html.replaceAll(key, text);
  if (/__[A-Z_]+__/.test(html) || !html.includes('class="mascot"')) throw new Error('mascot/home.html: the page was not put together');
  writeFileSync(path.join(proto, 'mascot', 'home.html'), html);
  console.log('mascot/home.html');
}

// An index of the pages, for whoever opens the folder.
const rows = Object.entries(PAGES).map(([name, [, title, shows]]) => `  <li><a class="solo" href="${name}.html">${title}</a><br>${shows}</li>`).join('\n');
writeFileSync(path.join(proto, 'wide', 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>Wide-screen layout · WobbbleFoot prototype</title>
<link rel="stylesheet" href="../runs.css">
<link rel="stylesheet" href="../proto.css">
</head>
<body class="flow">
<main class="flow">
<h1>Wide-screen layout</h1>
<p>The site on a screen of 1500 px or more (spec 1.2): a sheet of 146 characters under a double-size wordmark, and from 2240 px the same sheet at a cell of 15 x 33 px. Open each page in a window at least 1920 px wide. Below 1500 px every page is the site as it was. Add <code>?grid</code> to a page's address for the grid overlay.</p>
<ul class="posts">
${rows}
</ul>
<p>The owner chose this direction from three (Q25). The other two, Magnify and Rail, are in the screenshots <code>docs/design/screenshots/wide/wide.{a,b}.*.png</code> and in commit <code>aa72577</code>.</p>
</main>
</body>
</html>
`);
console.log('wide/index.html');

// The Markdown fixtures of DL-3, run through the same pipeline the build uses: Astro's
// highlighter first, then the site's plugins. No Astro build is needed.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { satteriCreateHighlightFn, satteriHighlightPlugin } from '@astrojs/markdown-satteri';
import { parseFragment } from 'parse5';
import { markdownToHtml } from 'satteri';
import { hastPlugins, shikiConfig, syntaxHighlight } from './index.ts';

// A Markdown file that does not exist, beside the image fixtures: only its location matters.
const POST = new URL('./fixtures/post.md', import.meta.url);

const highlight = await satteriCreateHighlightFn(syntaxHighlight, shikiConfig);

async function render(markdown) {
  const { html } = await markdownToHtml(markdown, {
    hastPlugins: [satteriHighlightPlugin(highlight, syntaxHighlight.excludeLangs), ...hastPlugins],
    features: { gfm: true, smartPunctuation: true },
    fileURL: POST,
  });
  return { html, tree: parseFragment(html) };
}

/** Every element in a parse5 tree, with its chain of ancestors' tag names. */
function elements(node, ancestors = []) {
  const found = [];
  for (const child of node.childNodes ?? []) {
    if (!child.tagName) continue;
    found.push({ el: child, ancestors });
    found.push(...elements(child, [...ancestors, child.tagName]));
  }
  return found;
}
const attr = (el, name) => el.attrs.find((a) => a.name === name)?.value;
const all = (tree, tag) => elements(tree).filter(({ el }) => el.tagName === tag);
const text = (node) => (node.value ?? '') + (node.childNodes ?? []).map(text).join('');

/** One figure.media around every image, with its ratio and width, and no figure inside a paragraph. */
function assertFigures(tree, ratios) {
  const figures = all(tree, 'figure');
  assert.deepEqual(figures.map(({ el }) => attr(el, 'style')), ratios.map((r) => `--ar: calc(${r}); --w: ${r.split(' ')[0]}`));
  for (const { el, ancestors } of figures) {
    assert.equal(attr(el, 'class'), 'media');
    assert.ok(!ancestors.includes('p'), 'a figure is inside a paragraph');
  }
  for (const { ancestors } of all(tree, 'img')) assert.ok(ancestors.includes('figure'), 'an image is outside a figure');
  assert.equal(all(tree, 'img').length, ratios.length);
}

test('a plain image becomes a figure with its own ratio', async () => {
  const { tree } = await render('![A grey card](./plain.png)\n');
  assertFigures(tree, ['64 / 37']);
  assert.equal(all(tree, 'p').length, 0);
  assert.equal(attr(all(tree, 'img')[0].el, 'alt'), 'A grey card');
});

test('an EXIF-rotated JPEG is measured the right way up', async () => {
  // The file is stored 40 x 30 with orientation 6, so it shows as 30 x 40.
  const { tree } = await render('![Rotated card](./rotated.jpg)\n');
  assertFigures(tree, ['30 / 40']);
});

test('an SVG is measured from its width and height', async () => {
  const { tree } = await render('![Vector card](./vector.svg)\n');
  assertFigures(tree, ['640 / 370']);
});

test('an image inside a link keeps its link, inside the figure', async () => {
  const { tree } = await render('[![Linked card](./plain.png)](https://example.com/)\n');
  assertFigures(tree, ['64 / 37']);
  const [{ el: link, ancestors }] = all(tree, 'a');
  assert.deepEqual(ancestors, ['figure']);
  assert.equal(attr(link, 'href'), 'https://example.com/');
  assert.equal(link.childNodes[0].tagName, 'img');
});

test('an image in a list item, alone and after text', async () => {
  const { tree } = await render('- ![Alone](./plain.png)\n- Text first ![Then the card](./vector.svg)\n');
  assertFigures(tree, ['64 / 37', '640 / 370']);
  for (const { ancestors } of all(tree, 'figure')) assert.deepEqual(ancestors, ['ul', 'li']);
  assert.match(text(all(tree, 'li')[1].el), /^Text first/);
});

test('an image among text splits the paragraph around it', async () => {
  const { tree } = await render('Before the card ![A grey card](./plain.png) and after it.\n');
  assertFigures(tree, ['64 / 37']);
  assert.deepEqual(tree.childNodes.filter((n) => n.tagName).map((n) => n.tagName), ['p', 'figure', 'p']);
  assert.deepEqual(all(tree, 'p').map(({ el }) => text(el)), ['Before the card', 'and after it.']);
});

test('two images in one paragraph make two figures', async () => {
  const { tree } = await render('![One](./plain.png)\n![Two](./rotated.jpg)\n');
  assertFigures(tree, ['64 / 37', '30 / 40']);
  assert.equal(all(tree, 'p').length, 0);
});

test('an image title becomes the caption', async () => {
  const { tree } = await render('![A grey card](./plain.png "Its box is rounded up to whole rows.")\n');
  assertFigures(tree, ['64 / 37']);
  const [{ el: caption, ancestors }] = all(tree, 'figcaption');
  assert.deepEqual(ancestors, ['figure']);
  assert.equal(text(caption), 'Its box is rounded up to whole rows.');
  assert.equal(attr(all(tree, 'img')[0].el, 'title'), undefined);
});

const REJECTED = [
  ['an image whose size cannot be read', '![Broken](./broken.png)', './broken.png', /size that cannot be read/],
  ['an image that is not there', '![Missing](./missing.png)', './missing.png', /cannot be read at/],
  ['a remote image', '![Remote](https://example.com/a.png)', 'https://example.com/a.png', /remote image/],
  ['a protocol-relative image', '![Remote](//example.com/a.png)', '//example.com/a.png', /remote image/],
  ['an absolute path', '![Public](/a.png)', '/a.png', /absolute path/],
  ['missing alt text', '![](./plain.png)', './plain.png', /no alt text/],
  ['an image inside emphasis', '*![Card](./plain.png)*', './plain.png', /cannot land on the grid/],
  ['an image in a heading', '## Title ![Card](./plain.png)', './plain.png', /cannot land on the grid/],
  ['an image in a table cell', '| a |\n|---|\n| ![Card](./plain.png) |', './plain.png', /cannot land on the grid/],
];
for (const [name, markdown, src, problem] of REJECTED) {
  test(`the build stops on ${name}, naming the file, the image and the edit`, async () => {
    await assert.rejects(render(`${markdown}\n`), (error) => {
      assert.match(error.message, /fixtures\/post\.md/);
      assert.ok(error.message.includes(`image "${src}"`), error.message);
      assert.match(error.message, problem);
      assert.match(error.message, /\n  Edit to make: \S/);
      return true;
    });
  });
}

test('a table gets the scrolling region, labelled by its headings', async () => {
  const { tree } = await render('| Cell | Value |\n|:--|--:|\n| Width | 1ch |\n');
  const [{ el: table, ancestors }] = all(tree, 'table');
  assert.deepEqual(ancestors, ['div']);
  const wrapper = tree.childNodes.find((n) => n.tagName === 'div');
  assert.equal(attr(wrapper, 'class'), 'scroll-x');
  assert.equal(attr(wrapper, 'tabindex'), '0');
  assert.equal(attr(wrapper, 'role'), 'region');
  assert.equal(attr(wrapper, 'aria-label'), 'Table: Cell, Value');
  assert.ok(table);
  // Alignment stays inline (spec 4.7); the stylesheet turns centre back to left.
  assert.deepEqual(all(tree, 'th').map(({ el }) => attr(el, 'style')), ['text-align: left', 'text-align: right']);
});

test('a code block is pre.code with three token groups and no inline colour', async () => {
  const { html, tree } = await render('```css title="grid.css"\n/* one cell */\nbody {\n  width: 80ch;\n}\n```\n');
  const [{ el: pre }] = all(tree, 'pre');
  assert.equal(attr(pre, 'class'), 'code');
  assert.equal(attr(pre, 'data-title'), 'grid.css');
  assert.equal(pre.childNodes.length, 1);
  assert.equal(pre.childNodes[0].tagName, 'code');
  assert.equal(text(pre), '/* one cell */\nbody {\n  width: 80ch;\n}');
  assert.ok(!/style=|#[0-9a-f]{3,8}\b|tabindex/i.test(html), html);
  const classes = new Set(all(tree, 'span').map(({ el }) => attr(el, 'class')));
  assert.deepEqual([...classes].sort(), ['tok-c', 'tok-k']);
  const byClass = (name) => all(tree, 'span').filter(({ el }) => attr(el, 'class') === name).map(({ el }) => text(el).trim());
  assert.ok(byClass('tok-c').includes('/* one cell */'));
  assert.ok(byClass('tok-c').includes('{'));
  assert.ok(byClass('tok-k').includes('body'));
  assert.ok(!byClass('tok-k').includes('ch'), 'a unit is not a keyword');
});

test('keywords are bold, operators and comments dim, strings plain', async () => {
  const { tree } = await render('```js\nconst a = typeof b === "c" ? 1 : new D(); // note\n```\n');
  const byClass = (name) => all(tree, 'span').filter(({ el }) => attr(el, 'class') === name).map(({ el }) => text(el).trim());
  assert.deepEqual(byClass('tok-k'), ['const', 'typeof', 'new']);
  for (const dim of ['=', '===', '?', ':', '// note']) assert.ok(byClass('tok-c').includes(dim), dim);
  assert.ok(!all(tree, 'span').some(({ el }) => text(el).includes('"c"')), 'a string is plain text');
});

test('the title falls back to the language, and plain text has none', async () => {
  const { tree } = await render('```js\nlet a;\n```\n\n```\nplain\n```\n\n```text\nplain\n```\n');
  assert.deepEqual(all(tree, 'pre').map(({ el }) => attr(el, 'data-title')), ['js', undefined, undefined]);
  for (const { el } of all(tree, 'pre')) assert.equal(attr(el, 'class'), 'code');
});

test('nowrap keeps long lines and lets the code scroll with the keyboard', async () => {
  const { tree } = await render('```text nowrap title=diagram\n+--+\n```\n');
  const [{ el: pre }] = all(tree, 'pre');
  assert.equal(attr(pre, 'class'), 'code nowrap');
  assert.equal(attr(pre, 'data-title'), 'diagram');
  assert.equal(attr(pre.childNodes[0], 'tabindex'), '0');
});

test('a title longer than 24 characters is cut to 23 and an ellipsis', async () => {
  const { tree } = await render('```css title="a-file-name-longer-than-the-frame.css"\nbody {}\n```\n\n```css title="exactly-24-characters.cs"\nbody {}\n```\n');
  assert.deepEqual(all(tree, 'pre').map(({ el }) => attr(el, 'data-title')), ['a-file-name-longer-than…', 'exactly-24-characters.cs']);
});

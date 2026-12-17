// Build-time shaping of Markdown for the grid (DL-3), as plugins for Astro 7's Markdown
// processor, Sätteri. Used by astro.config.mjs; unit-tested in markdown.test.mjs.
//
//   images       -> <figure class="media" style="--ar: calc(W / H); --w: W"> (spec 1.6), never
//                   inside a <p>
//   tables       -> wrapped in the sideways-scrolling region (spec 4.7)
//   code blocks  -> <pre class="code" data-title="..."> with three token groups as classes, no
//                   inline colours, and a title of at most 24 characters (spec 4.8)
import { readFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Element, ElementContent, Nodes, Root } from 'hast';
import type { HastPluginDefinition, HastVisitorContext } from 'satteri';
import type { ShikiTransformer, ThemeRegistration } from 'shiki';

// ---------- images ----------

const isElement = (node: Nodes | undefined, tagName?: string): node is Element =>
  node?.type === 'element' && (tagName === undefined || node.tagName === tagName);

const isBlank = (node: Nodes) => node.type === 'text' && node.value.trim() === '';

/** The image a paragraph child stands for: the `img` itself, or the only thing inside a link. */
function imageOf(child: ElementContent): Element | null {
  if (child.type !== 'element') return null;
  if (child.tagName === 'img') return child;
  if (child.tagName !== 'a') return null;
  const solid = child.children.filter((node) => !isBlank(node));
  const only = solid.length === 1 ? solid[0] : undefined;
  return only?.type === 'element' && only.tagName === 'img' ? only : null;
}

/** A plain copy of a node, safe to hand back to the processor as new content. */
function copy<N extends ElementContent>(node: N): N {
  if (node.type !== 'element') return { ...node };
  return {
    type: 'element',
    tagName: node.tagName,
    properties: { ...node.properties },
    children: node.children.map(copy),
  } as N;
}

function documentName(ctx: HastVisitorContext): string {
  return ctx.fileURL ? relative(process.cwd(), fileURLToPath(ctx.fileURL)) : 'Markdown file';
}

/** Stop the build, naming the Markdown file, the image and the edit that fixes it. */
function reject(ctx: HastVisitorContext, src: string, problem: string, edit: string): never {
  throw new Error(`${documentName(ctx)}: image "${src}" ${problem}\n  Edit to make: ${edit}`);
}

/**
 * Width and height of a local image, read from the file. Astro fills in `width` and `height`
 * after the plugins have run, so the plugin cannot wait for them. It uses Astro's own reader,
 * which already turns an EXIF-rotated JPEG the right way up, so `--ar` agrees with the
 * attributes Astro writes.
 */
async function readSize(src: string, ctx: HastVisitorContext) {
  if (URL.canParse(src) || src.startsWith('//')) {
    reject(ctx, src, 'is a remote image, and the site makes no third-party requests (T6).',
      'save the image beside the Markdown file and link it as ./name.png');
  }
  if (src.startsWith('/')) {
    reject(ctx, src, 'is an absolute path, which the build cannot measure or optimise.',
      'put the image beside the Markdown file and link it as ./name.png');
  }
  if (!ctx.fileURL) throw new Error(`image "${src}": the processor did not say which file it is in`);
  const file = fileURLToPath(new URL(src, ctx.fileURL));
  let data: Buffer;
  try {
    data = await readFile(file);
  } catch {
    reject(ctx, src, `cannot be read at ${relative(process.cwd(), file)}.`,
      'fix the path, which is relative to the Markdown file');
  }
  try {
    const { imageMetadata } = await import('astro/assets/utils');
    const { width, height } = await imageMetadata(data, file);
    if (!(width > 0 && height > 0)) throw new Error('empty');
    return { width, height };
  } catch {
    reject(ctx, src, 'has a size that cannot be read.',
      'export it again as PNG, JPEG, WebP, AVIF, GIF, or as an SVG with width and height attributes');
  }
}

/**
 * `<figure class="media" style="--ar: calc(W / H); --w: W">`, holding the image or its link.
 * `--ar` is width over height and `--w` the width in px: the image is never drawn wider than
 * its own pixels (spec 1.6).
 */
async function figure(unit: ElementContent, img: Element, ctx: HastVisitorContext): Promise<Element> {
  const src = decodeURI(String(img.properties.src ?? ''));
  const alt = img.properties.alt;
  if (typeof alt !== 'string' || alt.trim() === '') {
    reject(ctx, src, 'has no alt text.', `write what it shows between the brackets: ![a short description](${src})`);
  }
  const { width, height } = await readSize(src, ctx);
  const children: ElementContent[] = [copy(unit)];
  // ![alt](src "title"): the title is the caption, one row under the image (spec 1.6).
  const title = img.properties.title;
  if (typeof title === 'string' && title.trim() !== '') {
    const inner = imageOf(children[0]) as Element;
    delete inner.properties.title;
    children.push({ type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: title }] });
  }
  return {
    type: 'element',
    tagName: 'figure',
    properties: { className: ['media'], style: `--ar: calc(${width} / ${height}); --w: ${width}` },
    children,
  };
}

/** Drop whitespace at the two ends of a run of inline nodes. */
function trimRun(run: ElementContent[]): ElementContent[] {
  const out = [...run];
  const first = out[0];
  if (first?.type === 'text') out[0] = { ...first, value: first.value.trimStart() };
  const last = out[out.length - 1];
  if (last?.type === 'text') out[out.length - 1] = { ...last, value: last.value.trimEnd() };
  return out.filter((node) => !(node.type === 'text' && node.value === ''));
}

/**
 * Images become grid figures. A paragraph is split around each image, so no figure is left
 * inside a `p`: text before and after becomes its own paragraph. In a list item the figure
 * simply takes the image's place. Supported positions: alone, inside a link, in a list item,
 * inline among text. Anywhere else the build stops with the edit to make.
 */
export function mediaPlugin(): HastPluginDefinition {
  return {
    name: 'wf-media',
    element: {
      filter: ['p', 'li'],
      async visit(node, ctx) {
        if (!node.children.some((child) => imageOf(child) !== null)) return;
        const out: ElementContent[] = [];
        let run: ElementContent[] = [];
        const flush = () => {
          const kept = trimRun(run);
          run = [];
          if (kept.length === 0) return;
          if (node.tagName === 'p') out.push({ type: 'element', tagName: 'p', properties: { ...node.properties }, children: kept });
          else out.push(...kept);
        };
        for (const child of node.children) {
          const img = imageOf(child);
          if (img === null) {
            run.push(copy(child));
            continue;
          }
          flush();
          out.push(await figure(child, img, ctx));
        }
        flush();
        if (node.tagName === 'p') ctx.replaceNode(node, out);
        else ctx.setField(node, 'children', out);
      },
    },
    after(root, ctx) {
      (function walk(node: Root | Element, parent: Root | Element | null, grandparent: Root | Element | null) {
        if (isElement(node, 'img')) {
          const holder = isElement(parent ?? undefined, 'a') ? grandparent : parent;
          const framed = isElement(holder ?? undefined, 'figure') && String((holder as Element).properties.className ?? '').includes('media');
          if (!framed) {
            reject(ctx, String(node.properties.src ?? ''), 'sits where an image cannot land on the grid (inside emphasis, a heading, a table cell, or a link with other text).',
              'give the image a paragraph of its own, with a blank line before and after');
          }
        }
        for (const child of node.children) if (child.type === 'element') walk(child, node, parent);
      })(root as Root, null, null);
    },
  };
}

// ---------- tables ----------

/**
 * A table wider than the column scrolls sideways inside a focusable, labelled region (spec
 * 4.7). The label is the table's column headings.
 */
export const tablePlugin: HastPluginDefinition = {
  name: 'wf-table',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      const head = node.children.find((child) => isElement(child, 'thead'));
      const row = isElement(head) ? head.children.find((child) => isElement(child, 'tr')) : undefined;
      const names = isElement(row)
        ? row.children.filter((cell) => isElement(cell, 'th')).map((cell) => ctx.textContent(cell).trim()).filter(Boolean)
        : [];
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['scroll-x'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: names.length > 0 ? `Table: ${names.join(', ')}` : 'Table',
        },
        children: [],
      });
    },
  },
};

// ---------- code ----------

// The theme has no real colours. It sorts tokens into the spec's three groups (4.8) with two
// marker values, and the transformer below turns the markers into classes. Nothing the
// reader's browser receives carries a colour.
const MARK_DIM = '#000001';
const MARK_BOLD = '#000002';
const MARK_PLAIN = '#000000';

export const codeTheme: ThemeRegistration = {
  name: 'wf-three-groups',
  type: 'dark',
  colors: { 'editor.foreground': MARK_PLAIN, 'editor.background': '#ffffff' },
  tokenColors: [
    // comments, punctuation and operators
    { scope: ['comment', 'punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: MARK_DIM } },
    // keywords and storage words; operators spelled as words (new, typeof, in) read as keywords
    {
      scope: ['keyword', 'storage', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.wordlike', 'keyword.operator.word', 'entity.name.tag'],
      settings: { foreground: MARK_BOLD },
    },
    // a string's quotes are punctuation in most grammars; keep the string one piece.
    // Units (ch, %, px) are "keywords" to the CSS grammar and are neither.
    { scope: ['string', 'punctuation.definition.string', 'keyword.other.unit'], settings: { foreground: MARK_PLAIN } },
    // the anchors and quantifiers inside a regular expression are part of one literal
    { scope: ['string.regexp keyword', 'string.regexp punctuation', 'string.regexp constant'], settings: { foreground: MARK_PLAIN } },
  ],
};

const CLASS_OF: Record<string, string> = { [MARK_DIM]: 'tok-c', [MARK_BOLD]: 'tok-k' };

/** `title="grid.css"` or `title=grid.css` in the text after the language of a code fence. */
function titleOf(meta: string): string | undefined {
  const match = meta.match(/(?:^|\s)title=(?:"([^"]*)"|'([^']*)'|(\S+))/);
  return match ? (match[1] ?? match[2] ?? match[3]) : undefined;
}

const UNTITLED = new Set(['', 'plaintext', 'plain', 'text', 'txt']);

/** The frame draws the title as generated content, which cannot end in an ellipsis by itself. */
const TITLE_MAX = 24;

/** A title of at most 24 characters: a longer one is cut to 23 and `…` (spec 4.8). */
export function fitTitle(title: string): string {
  const chars = [...title];
  return chars.length > TITLE_MAX ? `${chars.slice(0, TITLE_MAX - 1).join('')}…` : title;
}

/**
 * Rewrites Shiki's output into the spec's markup: `pre.code` with `data-title` (the file
 * name given as `title=`, else the language, cut to 24 characters), token groups as `tok-c`
 * and `tok-k` classes, and no inline styles. The word `nowrap` after the language keeps long lines unwrapped and
 * lets the block scroll sideways (for diagrams).
 */
export const codeTransformer: ShikiTransformer = {
  name: 'wf-code',
  pre(node) {
    const meta = String(this.options.meta?.__raw ?? '');
    const lang = String(this.options.lang ?? '');
    const title = titleOf(meta) ?? (UNTITLED.has(lang) ? undefined : lang);
    const nowrap = /(?:^|\s)nowrap(?:\s|$)/.test(meta);
    node.properties = { class: nowrap ? 'code nowrap' : 'code' };
    if (title) node.properties['data-title'] = fitTitle(title);
  },
  code(node) {
    const meta = String(this.options.meta?.__raw ?? '');
    if (/(?:^|\s)nowrap(?:\s|$)/.test(meta)) node.properties.tabindex = '0';
    // Shiki wraps every line in a span. The text's own newlines already make the rows.
    node.children = node.children.flatMap((child) =>
      child.type === 'element' && child.properties.class === 'line' ? child.children : [child],
    );
  },
  line(node) {
    // A token in the default group needs no element at all.
    node.children = node.children.flatMap((child) =>
      child.type === 'element' && child.properties.class === undefined ? child.children : [child],
    );
  },
  span(node) {
    const colour = String(node.properties.style ?? '').match(/color:\s*(#[0-9a-f]{6})/i)?.[1]?.toLowerCase();
    delete node.properties.style;
    const name = colour ? CLASS_OF[colour] : undefined;
    if (name) node.properties.class = name;
  },
};

// ---------- for astro.config.mjs ----------

/** The Markdown processor's plugins, in order. */
export const hastPlugins = [mediaPlugin(), tablePlugin];

/** Syntax highlighting on, every language, through the three-group theme. */
export const syntaxHighlight = { type: 'shiki' as const, excludeLangs: [] as string[] };
export const shikiConfig = { theme: codeTheme, wrap: null, transformers: [codeTransformer] };

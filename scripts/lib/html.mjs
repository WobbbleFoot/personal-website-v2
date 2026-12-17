// Read HTML with parse5, for the build guard (DL-10) and the live check (DL-17). The guards
// compare parsed values, never raw markup.
import { parse } from 'parse5';

/**
 * Parse a page as a browser without JavaScript does, so the contents of `noscript` are
 * elements and get checked like the rest.
 */
export function parseHtml(html) {
  return parse(html, { scriptingEnabled: false });
}

/**
 * Every element under `node`, in document order. The contents of `template` elements are not
 * in the document, so they are left out unless `templates` is set.
 */
export function* elements(node, { templates = false } = {}) {
  for (const child of node.childNodes ?? []) {
    if (!child.tagName) continue;
    yield child;
    yield* elements(child, { templates });
    if (templates && child.content) yield* elements(child.content, { templates });
  }
}

/** The value of an attribute, or null when the element does not have it. */
export function attr(el, name) {
  return el.attrs?.find((a) => a.name === name)?.value ?? null;
}

/** True when a space-separated attribute such as `class` or `rel` holds the word. */
export function hasWord(el, name, word) {
  return (attr(el, name) ?? '').toLowerCase().split(/\s+/).includes(word.toLowerCase());
}

/** True for `<tag class="... className ...">`. Tag names are lower case in parse5. */
export function is(el, tag, className) {
  return el.tagName === tag && (className === undefined || hasWord(el, 'class', className));
}

/** The nearest ancestor that passes `test`, or null. */
export function ancestor(el, test) {
  for (let node = el.parentNode; node; node = node.parentNode) {
    if (node.tagName && test(node)) return node;
  }
  return null;
}

/** `textContent` as the DOM defines it: the text of every descendant, in order. */
export function textContent(node) {
  if (node.nodeName === '#text') return node.value;
  return (node.childNodes ?? []).map(textContent).join('');
}

/** A short description of an element for a failure line: `pre.art.art-wide`. */
export function describe(el) {
  const classes = (attr(el, 'class') ?? '').split(/\s+/).filter(Boolean);
  return [el.tagName, ...classes].join('.');
}

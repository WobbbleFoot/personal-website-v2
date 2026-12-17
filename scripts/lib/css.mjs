// The two things the guards need from CSS: which URLs a stylesheet makes the browser fetch,
// and its `@font-face` rules. Not a CSS parser. Comments, strings and `url()` tokens are set
// aside first, so the patterns below never match text inside one.

const HOLE = '\u0000';
const HOLES = /\u0000(\d+)\u0000/g;
// A comment, a `url(...)` token (quoted or bare), or a string.
const TOKEN =
  /\/\*[\s\S]*?(?:\*\/|$)|(?<![\w-])url\(\s*(?:"((?:[^"\\]|\\[\s\S])*)"|'((?:[^'\\]|\\[\s\S])*)'|((?:[^"'()\\\s]|\\(?:[0-9a-f]{1,6}[ \t\n\r\f]?|[\s\S]))*))\s*\)|"((?:[^"\\]|\\[\s\S])*)"|'((?:[^'\\]|\\[\s\S])*)'/gi;
const ESCAPE = /\\(?:([0-9a-f]{1,6})[ \t\n\r\f]?|(\r\n|[\n\r\f])|([\s\S]))/gi;

/** Undo CSS escapes: `\2f` is `/`, `\"` is `"`, and a backslash before a newline is nothing. */
function unescape(text) {
  return text.replace(ESCAPE, (_, hex, newline, char) => {
    if (newline) return '';
    if (char) return char;
    const point = parseInt(hex, 16);
    return point === 0 || point > 0x10ffff ? '\ufffd' : String.fromCodePoint(point);
  });
}

/**
 * Drop comments and replace every string and `url()` token with a numbered hole.
 * @returns {{ text: string, parts: { type: 'url' | 'string', value: string }[] }}
 */
function setAside(css) {
  /** @type {{ type: 'url' | 'string', value: string }[]} */
  const parts = [];
  const hole = (type, value) => `${HOLE}${parts.push({ type, value: unescape(value) }) - 1}${HOLE}`;
  const text = css.replaceAll(HOLE, '\ufffd').replace(TOKEN, (match, urlDouble, urlSingle, urlBare, double, single) => {
    if (match.startsWith('/*')) return ' ';
    const url = urlDouble ?? urlSingle ?? urlBare;
    return url === undefined ? hole('string', double ?? single) : hole('url', url);
  });
  return { text, parts };
}

/**
 * Every URL a stylesheet makes the browser fetch: `url(...)` anywhere, and `@import` in
 * either of its forms. Also right for the value of a `style` attribute.
 * @param {string} css
 * @returns {{ kind: 'url()' | '@import', value: string }[]}
 */
export function cssUrls(css) {
  const { text, parts } = setAside(css);
  const found = [];
  for (const match of text.matchAll(/(@import\s*)?\u0000(\d+)\u0000/gi)) {
    const part = parts[Number(match[2])];
    if (match[1]) found.push({ kind: /** @type {const} */ ('@import'), value: part.value });
    else if (part.type === 'url') found.push({ kind: /** @type {const} */ ('url()'), value: part.value });
  }
  return found;
}

/**
 * The `@font-face` rules of a stylesheet.
 * @param {string} css
 * @returns {{ family: string, style: string, urls: string[] }[]}
 *   `family` without quotes; `style` is `normal` when the rule does not say; `urls` are the
 *   `url()` values of `src` in order, so a rule built from `local()` alone has none.
 */
export function fontFaces(css) {
  const { text, parts } = setAside(css);
  const fill = (value) => value.replace(HOLES, (_, n) => parts[Number(n)].value);
  const faces = [];
  for (const [, body] of text.matchAll(/@font-face\s*\{([^{}]*)/gi)) {
    const face = { family: '', style: 'normal', urls: /** @type {string[]} */ ([]) };
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':');
      if (colon === -1) continue;
      const name = declaration.slice(0, colon).trim().toLowerCase();
      const value = declaration.slice(colon + 1).trim();
      if (name === 'font-family') face.family = fill(value).replace(/\s+/g, ' ').trim();
      else if (name === 'font-style') face.style = value.toLowerCase().split(/\s+/)[0] || 'normal';
      else if (name === 'src') {
        face.urls = [...value.matchAll(HOLES)]
          .map((match) => parts[Number(match[1])])
          .filter((part) => part.type === 'url')
          .map((part) => part.value);
      }
    }
    faces.push(face);
  }
  return faces;
}

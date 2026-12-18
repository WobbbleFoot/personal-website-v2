// The values of the `npm run shots` flags, checked. Pure: each function returns the value or
// throws an Error whose message is the usage problem (exit 2 in the script).

/**
 * DL-12, and spec 1.7 since UL-28: a box off the grid at any of these fails. 1499 and 1500 px
 * are one pixel below and at the breakpoint of the sheet, 2239 and 2240 px the same for the
 * larger cell, and 1920 and 2560 px the two wide screens "Done when" names.
 */
export const DEFAULT_WIDTHS = [320, 360, 390, 412, 768, 1440, 1499, 1500, 1920, 2239, 2240, 2560];
/**
 * Motion mode's at-rest check scrolls every page at two heights, so it leaves out the two
 * widths that sit one pixel below a breakpoint: 1440 and 1920 px show the same layouts.
 */
export const REST_WIDTHS = [320, 360, 390, 412, 768, 1440, 1500, 1920, 2240, 2560];
export const BROWSERS = ['chromium', 'firefox', 'webkit'];

/** `--browser`, one engine. */
export function parseBrowser(value = 'chromium') {
  if (!BROWSERS.includes(value)) throw new Error(`--browser takes one of ${BROWSERS.join(', ')}; got "${value}"`);
  return value;
}

/** `--width 320,360`: whole numbers of CSS px. `fallback` when the flag was not given. */
export function parseWidths(items, fallback = DEFAULT_WIDTHS) {
  if (items.length === 0) return fallback;
  const bad = items.filter((item) => !/^[1-9]\d*$/.test(item));
  if (bad.length > 0) throw new Error(`--width takes whole numbers of px, such as 320,360; got "${bad.join('", "')}"`);
  return [...new Set(items.map(Number))];
}

/** `--dpr 1.5`: the device pixel ratio. */
export function parseDpr(value) {
  if (value === undefined) return 1;
  const dpr = Number(value);
  if (!/^\d+(\.\d+)?$/.test(value) || !(dpr > 0 && dpr <= 4)) throw new Error(`--dpr takes a number above 0, up to 4; got "${value}"`);
  return dpr;
}

/**
 * `--route /about/`: site paths without the base. Returns the build's routes (with the base)
 * that were asked for, in the build's order; all of them when none was asked for.
 * @param {string[]} wanted
 * @param {string[]} built   as from `listRoutes()`
 * @param {string} base
 */
export function pickRoutes(wanted, built, base) {
  if (wanted.length === 0) return built;
  const known = built.map((route) => route.slice(base.length));
  const unknown = wanted.filter((route) => !known.includes(route));
  if (unknown.length > 0) {
    throw new Error(`--route: the build has no ${unknown.join(', ')}. Its routes are ${known.join(', ')}`);
  }
  return built.filter((route) => wanted.includes(route.slice(base.length)));
}

/**
 * What tells one run's files from another's: nothing for the reference run (Chromium, 1x,
 * web font), otherwise `.firefox`, `.dpr1.5`, `.nofont`, in that order.
 */
export function variant({ browser = 'chromium', dpr = 1, blockFonts = false }) {
  return `${browser === 'chromium' ? '' : `.${browser}`}${dpr === 1 ? '' : `.dpr${dpr}`}${blockFonts ? '.nofont' : ''}`;
}

/** `320, 360 and 1440` */
export function list(items) {
  const all = items.map(String);
  return all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`;
}

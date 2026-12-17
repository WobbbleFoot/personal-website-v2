// Browsers for `npm run shots`: starting one by name, and opening pages of the built site the
// same way in every mode.
import { chromium, firefox, webkit } from 'playwright';

export const ENGINES = { chromium, firefox, webkit };

const WOFF2 = /\.woff2(?:[?#].*)?$/i;

/**
 * Nothing could be measured: a browser would not start or a page would not load. The script
 * ends with exit 3 and prints `cause`, the first error met.
 */
export class Unmeasured extends Error {
  constructor(message, cause) {
    super(message, { cause });
    this.name = 'Unmeasured';
  }
}

/** @param {keyof typeof ENGINES} name */
export async function launch(name) {
  try {
    return await ENGINES[name].launch();
  } catch (error) {
    throw new Unmeasured(`${name} would not start`, error);
  }
}

/** `chromium 160.0.8195.19` */
export function engineName(browser) {
  return `${browser.browserType().name()} ${browser.version()}`;
}

/**
 * A fresh context with one page. Reduced motion is on unless `motion` is set, so a page is
 * audited at rest. With `blockFonts` every woff2 request is aborted (DL-13); `blocked` lists
 * the ones that were.
 */
export async function newPage(browser, { width, height = 900, dpr = 1, motion = false, blockFonts = false }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    colorScheme: 'dark',
    reducedMotion: motion ? 'no-preference' : 'reduce',
  });
  const blocked = [];
  if (blockFonts) {
    await context.route(WOFF2, (route) => {
      blocked.push(new URL(route.request().url()).pathname);
      return route.abort();
    });
  }
  return { context, page: await context.newPage(), blocked };
}

/** Go to a page of the build. Anything but the page itself is `Unmeasured`. */
export async function visit(page, url, waitUntil = 'load') {
  let response;
  try {
    response = await page.goto(url, { waitUntil });
  } catch (error) {
    throw new Unmeasured(`${new URL(url).pathname} would not load`, error);
  }
  const status = response?.status();
  const is404Page = new URL(url).pathname.endsWith('/404.html');
  if (status !== 200 && !(is404Page && status === 404)) {
    throw new Unmeasured(`${new URL(url).pathname} would not load`, new Error(`the server answered ${status}`));
  }
}

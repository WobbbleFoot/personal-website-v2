// Every internal link goes through `href()`. The base path is set once in
// astro.config.mjs; nothing else in src/ spells it out.
import { buildHref } from './href';

/** `href('/about')` -> `/personal-website-v2/about/`. See ./href for the rules. */
export function href(path: string): string {
  return buildHref(import.meta.env.BASE_URL, path);
}

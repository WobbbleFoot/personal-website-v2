/**
 * Build an internal URL from the site's base and a site-absolute path.
 *
 *   buildHref('/base/', '/')            -> '/base/'
 *   buildHref('/base/', '/about')       -> '/base/about/'
 *   buildHref('/base/', '/blog/a-post') -> '/base/blog/a-post/'
 *   buildHref('/base/', '/feed.xml')    -> '/base/feed.xml'
 *
 * Pages get a trailing slash (trailingSlash: 'always'); files keep their name.
 * A `#fragment` or `?query` is carried through unchanged.
 *
 * Pure, so `npm test` can run it without Astro. Pages use `href()` from ./paths.
 */
export function buildHref(baseUrl: string, path: string): string {
  const base = baseUrl.replace(/\/+$/, '');

  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const suffix = cut === -1 ? '' : path.slice(cut);

  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (clean === '') return `${base}/${suffix}`;

  const lastSegment = clean.slice(clean.lastIndexOf('/') + 1);
  const isFile = lastSegment.includes('.');
  return `${base}/${clean}${isFile ? '' : '/'}${suffix}`;
}

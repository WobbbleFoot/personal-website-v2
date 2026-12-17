// The built site, for the measurement scripts: where it is, which routes it has, and a small
// static server that serves `dist/` under the base path the way GitHub Pages does.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import config from '../../astro.config.mjs';

export const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
/**
 * The build being measured. `dist/` unless a script was given `--dist <dir>` (DL-11): UI Lead
 * and Master build into their own directory (P14). A live binding: importers see the change.
 */
export let DIST = join(ROOT, 'dist');
/** Point every helper in this file at another build directory. Call it before anything else. */
export function setDist(dir) {
  if (dir) DIST = resolve(dir);
}
/** The base path from astro.config.mjs, without a trailing slash. `''` for a root deploy. */
export const BASE = (config.base ?? '/').replace(/\/+$/, '');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.svg']);

/** Stop with a clear message when there is no build to measure. */
export function requireBuild() {
  if (!existsSync(join(DIST, 'index.html'))) {
    const inRepo = relative(ROOT, DIST);
    const shown = inRepo === '' || inRepo.startsWith('..') ? DIST : inRepo;
    console.error(`No build found in ${shown}/. Run \`npm run build\` first, or pass --dist <dir>.`);
    process.exit(2);
  }
}

/**
 * The file in `dist/` behind a URL path, or null. `/base/about/` is `about/index.html`.
 * Paths outside the base, or outside `dist/`, are null.
 */
export function fileForUrl(urlPath) {
  let path;
  try {
    path = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  } catch {
    return null;
  }
  if (path !== BASE && !path.startsWith(`${BASE}/`)) return null;
  let file = resolve(DIST, `.${path.slice(BASE.length) || '/'}`);
  if (file !== DIST && !file.startsWith(DIST + sep)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) return null; // Pages redirects here; our links never need it
    file = join(file, 'index.html');
  }
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

/** Text of a built file by URL path, or null. For `collectPageJs`. */
export function readUrl(urlPath) {
  const file = fileForUrl(urlPath);
  return file === null ? null : readFileSync(file, 'utf8');
}

/**
 * Every page in the build, as URL paths with the base. Home first, then by name, with the
 * 404 page (when there is one) last.
 */
export function listRoutes() {
  const routes = [];
  let has404 = false;
  (function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'index.html') {
        const rel = relative(DIST, dir).split(sep).join('/');
        routes.push(rel === '' ? `${BASE}/` : `${BASE}/${rel}/`);
      } else if (entry.name === '404.html' && dir === DIST) has404 = true;
    }
  })(DIST);
  routes.sort((a, b) => (a === `${BASE}/` ? -1 : b === `${BASE}/` ? 1 : a.localeCompare(b)));
  if (has404) routes.push(`${BASE}/404.html`);
  return routes;
}

/** A short file-safe name for a route: `home`, `about`, `blog-sample-post`, `404`. */
export function routeName(route) {
  const rel = route.slice(BASE.length).replace(/^\/+|\/+$/g, '').replace(/\.html$/, '');
  return rel === '' ? 'home' : rel.replaceAll('/', '-');
}

/**
 * Serve `dist/` on a free local port. Text is gzipped when the client accepts it, and an
 * unknown URL gets `404.html` with status 404, both as on GitHub Pages.
 * @returns {Promise<{ origin: string, close: () => Promise<void> }>}
 */
export function serveDist() {
  const server = createServer((req, res) => {
    const file = fileForUrl(req.url ?? '/');
    const notFound = join(DIST, '404.html');
    const target = file ?? (existsSync(notFound) ? notFound : null);
    if (target === null) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    const ext = extname(target).toLowerCase();
    const headers = { 'content-type': TYPES[ext] ?? 'application/octet-stream' };
    let body;
    try {
      body = readFileSync(target);
    } catch (error) {
      // A file that cannot be read is the server's fault, and must not end the script.
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(`Cannot read ${req.url}: ${error.code ?? error.message}`);
      return;
    }
    if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
      body = gzipSync(body);
      headers['content-encoding'] = 'gzip';
      headers.vary = 'Accept-Encoding';
    }
    headers['content-length'] = body.length;
    res.writeHead(file === null ? 404 : 200, headers).end(req.method === 'HEAD' ? undefined : body);
  });
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => {
      const { port } = /** @type {import('node:net').AddressInfo} */ (server.address());
      ok({
        origin: `http://127.0.0.1:${port}`,
        close: () =>
          new Promise((done) => {
            server.closeAllConnections();
            server.close(() => done());
          }),
      });
    });
  });
}

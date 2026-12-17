// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { heroScript } from './src/hero/plugin.mjs';
import { hastPlugins, shikiConfig, syntaxHighlight } from './src/lib/markdown/index.ts';

// The deploy target lives here and nowhere else. Internal links read it through
// `href()` in src/lib/paths.ts, so moving the site is a change to these two lines.
const site = 'https://wobbblefoot.github.io';
const base = '/personal-website-v2';

export default defineConfig({
  site,
  base,
  output: 'static',
  // GitHub Pages serves `about/index.html` at `/about/`, so links always end in a slash.
  trailingSlash: 'always',
  // The stylesheet is small (about 4 KB gzipped), so it travels inside each page: the first
  // paint needs one request, not two, and a page transition never waits on a stylesheet.
  build: { format: 'directory', inlineStylesheets: 'always' },
  // T1: prefetch internal links on hover. No client router.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Markdown is shaped for the grid at build time (src/lib/markdown): images become
  // figures with their aspect ratio, tables get a scroll region, and code is highlighted
  // into three token groups as classes, with no inline colours (spec 1.6, 4.7, 4.8).
  markdown: {
    processor: satteri({ hastPlugins }),
    syntaxHighlight,
    shikiConfig,
  },
  // The hero script is bundled into one classic script and handed to the home page as text
  // to inline (spec 6.3): `import code from 'virtual:hero-script'`.
  vite: { plugins: [heroScript()] },
});

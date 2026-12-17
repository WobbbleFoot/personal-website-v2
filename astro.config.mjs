// @ts-check
import { defineConfig } from 'astro/config';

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
  build: { format: 'directory' },
  // T1: prefetch internal links on hover. No client router.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Phase 1 has one foreground colour per theme. Code colours come with the spec in Phase 2.
  markdown: { syntaxHighlight: false },
});

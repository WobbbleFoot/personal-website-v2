# Phase 1: Skeleton, shell & ASCII engine

**Goal:** a deployable, navigable, empty site with the persistent shell and a working ASCII renderer
that every later phase builds on.

**Leads:** Dev Lead (driver). UI Lead builds tokens and the shell's visuals from DESIGN.md.

## Dev Lead
1. Astro scaffold, static output, TS strict, ESLint, Prettier, path aliases. Scripts: `dev`,
   `build`, `preview`, `check`, `test`, `test:e2e`, `size`, `new:post`.
2. Routes as stubs: `/`, `/projects`, `/projects/[slug]`, `/writing`, `/writing/[slug]`, `/about`,
   `/play`, `/play/[program]`, `/404`.
3. `Shell.astro` holds the nav and status line with `transition:persist`. Turn on View Transitions
   and prefetch (hover + viewport). Keyboard: `1`–`5` jump to sections, `?` shows shortcuts, and
   focus is managed on route change.
4. **ASCII renderer v1** (`src/lib/ascii/`):
   - `program.ts`: a `Program` type `{ meta, setup?(ctx), frame(ctx, buf, t), pointer?, key? }`.
   - `grid.ts`: fit cols×rows to the container from the font cell metrics in DESIGN.md, and
     handle resize.
   - `buffer.ts`: typed-array cell buffer (char code + color index). No per-frame allocation.
   - `loop.ts`: one shared rAF loop, fps cap per program, pause on hidden/offscreen.
   - `render-canvas.ts`: Canvas 2D, DPR aware, glyph atlas cache, dirty-row redraw.
   - `a11y.ts`: reduced motion → render frame 0 once. Provide an `aria-label`/text fallback.
   - `AsciiCanvas.astro`: island wrapper, `client:visible`, survives View Transitions.
   - Unit tests: grid fit, buffer writes, ramp mapping, loop pause/resume.
   - One test program (a plain noise field) to prove the pipeline.
5. CI (GitHub Actions): check, unit, build, Playwright smoke (every route returns 200 and has an
   `h1`), size-limit, and Lighthouse CI against the CF preview URL.
6. Cloudflare: `_headers` (hashed assets immutable, HTML `no-cache`, security headers, CSP) and
   `_redirects`.

## UI Lead
1. `src/styles/tokens.css` generated from DESIGN.md, plus `base.css` (reset, type, focus ring).
2. Self-host the fonts: subset (Latin + box-drawing + blocks + the dot ramp), woff2, preload,
   `font-display: block` for the pixel face (it's tiny), and license files next to them.
3. Nav and status line visuals. The status line shows route, a fake signal strength, local time,
   and the sound toggle slot.

## Exit criteria
- [ ] Preview deploy on `lead/dev` merged → `main` preview is green on CI
- [ ] Route changes feel instant (no blank frame), the shell never re-mounts, and the canvas keeps
      running across pages
- [ ] Test program runs at the fps cap on a mid-tier phone profile, and pauses when the tab is hidden
- [ ] Reduced motion shows a static frame
- [ ] JS budgets green

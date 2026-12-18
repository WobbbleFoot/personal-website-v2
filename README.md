# WobbbleFoot

The personal site of WobbbleFoot: a static site set on a strict character grid, built with
Astro and deployed to GitHub Pages.

Live: https://wobbblefoot.github.io/personal-website-v2/

**Status:** under construction. The first pass (the grid design system, the home page and a
styleguide) is being built, and the pages hold placeholder text.

## Run it

Needs Node 22.23.4 or later; CI uses Node 22.

```sh
npm ci
npm run dev
```

Then open http://localhost:4321/personal-website-v2/.

| Command | What it does |
|---|---|
| `npm run dev` | local dev server |
| `npm run check` | type and template checks (`astro check`) |
| `npm test` | unit tests |
| `npm run build` | static build into `dist/` |
| `npm run preview` | serve the built site |

## Add a blog post

Create `src/content/blog/<slug>.md`:

```md
---
title: The title
description: One sentence for search results and link previews.
pubDate: 2026-12-17
---

The post, in Markdown.
```

Optional fields: `updatedDate` (a date) and `draft: true`, which keeps the post out of the
built site while still showing it in `npm run dev`. The post appears at `/blog/<slug>/`.
Pushing to `main` redeploys the site.

## Measurements

Each runs against a build, so run `npm run build` first.

| Command | What it checks |
|---|---|
| `npm run size` | gzipped JavaScript on the home page; fails above 10,000 B |
| `npm run shots` | screenshots of every route with a grid overlay, and an audit that every box sits on the grid |
| `npm run lighthouse` | Lighthouse mobile performance and accessibility for the home page and styleguide |

`npm run shots` needs a Playwright browser once: `npx playwright install chromium`.

## How it is put together

- `docs/design/spec.md` is the design system: grid metrics, font, colour, components, motion.
- `prototypes/` is the static prototype the spec was measured on.
- `docs/master-log.md` records the decisions and where the project stands.

## Font

The site is set in JetBrains Mono, licensed under the SIL Open Font License 1.1. The files in
`prototypes/fonts/` are a subset built by `prototypes/tools/build-fonts.py`; the licence text
is `prototypes/fonts/OFL-JetBrainsMono.txt`.

## Credits

The character on the home page is block art drawn after a picture signed "vb.o", of Hitori
Gotoh from the series *Bocchi the Rock!*. The original picture is not in this repository.

# Phase 3: Content sections

**Goal:** the site carries real content. Projects, About/Now, Writing (empty but ready), contact
links, and a 404 page with character.

**Leads:** Dev Lead (collections, routes, post flow). UI Lead (layouts, ASCII thumbnails, copy).

## Projects
- Collection schema: `title, slug, summary, year, status, role, links{repo,live?}, tags, ascii
  (program id or static art), order, draft`.
- Launch entries: **Project Hercules (Athena)**, **Askretes**, **RANDAO-VDF**. Research Lead
  drafts the factual summaries from the public repos. The owner approves the copy before merge.
- Index: a scannable list, not a card grid. Each row shows title, one-liner, year, status, and an
  ASCII glyph.
- Case-study page: problem, what it does, how it works, what I learned, links. Each has its own
  small ASCII header.
- No tech-stack bragging section. Tags are fine.

## About / Now
- About: short bio (handle only), what I care about, and contact links (GitHub, LinkedIn, X,
  Instagram, StackOverflow, MonkeyType) plus a lightly obfuscated email.
- Now: a dated block (building / listening / reading) in a single file that's easy to edit.

## Writing
- Collection schema: `title, date, summary, tags, draft`.
- **Empty state** at launch: a styled "no transmissions yet" panel, on-brand and not sad.
- `npm run new:post -- "Title"` creates `src/content/writing/YYYY-MM-DD-slug.md` with frontmatter.
- RSS at `/writing/rss.xml` (valid with zero items).
- `docs/BLOG.md` is kept accurate.

## 404
An ASCII "signal lost" scene with a way home. A hidden egg is allowed.

## Exit criteria
- [ ] Three project pages live, copy approved by the owner
- [ ] Writing renders the empty state with zero posts, and a single test post renders correctly
      (added then removed in a test)
- [ ] break-ui pass on project rows and post list (long titles, missing links, 0/1/50 items)
- [ ] e2e covers every route. Budgets green.

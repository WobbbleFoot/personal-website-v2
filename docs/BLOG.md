# Publishing a post

Works once Phase 3 ships. Until then, this page describes the target flow.

## Fastest way
```bash
npm run new:post -- "My post title"
# → src/content/writing/2026-12-02-my-post-title.md with frontmatter filled in
```
Write the post in Markdown, then:
```bash
npm run dev          # preview at http://localhost:4321/writing
git add src/content/writing && git commit -m "post: my post title" && git push
```
Cloudflare Pages builds and publishes it in about a minute. The RSS feed updates too.

## By hand
Create `src/content/writing/YYYY-MM-DD-slug.md`:
```md
---
title: "My post title"
date: 2026-12-02
summary: "One line shown in the list and in link previews."
tags: [notes]
draft: false        # true = hidden in production, visible in dev
---

Your post here.
```

## Or ask an agent
Tell Master (or tell Chat, which forwards it): "new post: <title>", along with the text or notes.
Master logs it and hands it to a lead.

If there are no posts (or only drafts), `/writing` shows the "no transmissions yet" empty state.

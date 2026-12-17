---
title: Notes on a character grid
description: A placeholder post that uses every prose element, so the prose styles can be proven against it.
pubDate: 2026-12-16
noindex: true
---

This post is a fixture. It contains each element a real post can contain, so that the prose
styles in Phase 2 are checked against all of them at once. This paragraph has **strong text**,
_emphasised text_, `inline code` and [a link to the Astro docs](https://docs.astro.build/).

## Headings

The post title above is the only first-level heading. Posts start at the second level.

### A third-level heading

Text under a third-level heading.

#### A fourth-level heading

Text under a fourth-level heading.

## Lists

An unordered list, with a nested list:

- The first item
- The second item, which is long enough to wrap onto a second line at most widths, so the
  hanging indent of a wrapped list item can be checked
  - A nested item
  - Another nested item
- The third item

An ordered list:

1. Read the brief
2. Build the thing
3. Write the log entry

## Table

| Element    | Markdown        | Aligned right |
| :--------- | :-------------- | ------------: |
| Heading    | `## Heading`    |             1 |
| List item  | `- item`        |            22 |
| Blockquote | `> quoted text` |           333 |

## Code

Inline code sits in a sentence: run `npm run build` to build the site into `dist/`.

A code block, with one line long enough to overflow a narrow screen:

```ts
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+|\/+$/g, '')}/`; // this comment runs on so the line overflows at 360 px wide
}
```

## Blockquote

> A blockquote holds text quoted from somewhere else. This one is long enough to wrap, so the
> mark that sets it apart can be checked across more than one line.
>
> It also has a second paragraph.

## Image

![A flat grey rectangle, twice as wide as it is tall, standing in for a real image.](./sample-post-image.png "Image: its box is rounded up to whole rows.")

The paragraph after the image shows whether the text lands back on the grid.

### Images in other places

A photo saved sideways by a phone, which the build turns the right way up:

![A tall grey rectangle, three wide by four high.](./sample-post-rotated.jpg)

An image that is a link:

[![A grey test card drawn as a vector image.](./sample-post-vector.svg)](https://docs.astro.build/)

- A list item with text first, then
  ![the same grey rectangle, inside a list.](./sample-post-image.png)
- A list item after it

An image in the middle of a sentence ![the vector card again, between two halves of a sentence](./sample-post-vector.svg) splits the paragraph around it.

## Divider

Text before the divider.

---

Text after the divider.

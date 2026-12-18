// The grid audit (spec 1.7) and the checks built on it, as code that runs inside the page.
//
// `installGridTools` is handed to Playwright's `page.evaluate`, so it stands alone: it cannot
// see anything else in this file, and it leaves its functions on `window.__grid`. Call it once
// per page, after the page has loaded.
//
// The audit is UI Lead's, from prototypes/tools/shots.mjs: every block-level box must start on
// a whole column and row, be a whole number of columns wide and a whole number of rows tall,
// measured from the top left of <body> (the width since UL-28). `sheet` holds the four checks
// of spec 1.7 that belong to the page as a whole, from prototypes/tools/wide-shots.mjs, and
// `band` the six of the character's band on the home page, from prototypes/tools/mascot-shots.mjs.
// Three differences from those tools, none of them an exemption:
//   - the row height falls back to a measured line when computed `line-height` is not in px;
//   - an element with no box at all (`display: none`, its own or an ancestor's, or
//     `display: contents`) is not a box, so it is not counted;
//   - a pressed button may sit on its row or 1px below it, where the tool required 1px below,
//     and so may every box inside it (spec 1.7, UL-25). With motion on, the label's `.scramble`
//     is an inline-block (spec 5.4), so it is a box of its own, and it moves with its button.
//
// Limits. With the web font a box is on the grid within 0.05px (spec 1.7). In a fallback font
// (`{ fallback: true }`, the font-blocked audit) the limits are parts of the cell, so they
// hold at both cells (spec 2.4, UL-27 and UL-29): a box within a fortieth of a cell of its
// column (0.25px at the 10px cell, 0.375px at the 15px cell), and its width within that or
// 0.2 % of the width, whichever is more, because a bold run is a hundredth of a pixel a cell
// off. Rows keep 0.05px: a row is `--lh` and does not depend on the font. With either font
// the cell must be within a thousandth of 0.625em wide: 10px at 16px, 15px at 24px. A gutter
// of the page is one character or more: within a thousandth of a character with the web
// font, and within a fortieth of a cell on a fallback font, as a box's column is (DL-39).

export function installGridTools() {
  // Spec 1.7, and no others. Not audited: `.vh` and its descendants, the skip link until it
  // has focus, inline boxes, `tr`, `thead`, `tbody` and `img`.
  const CLIPPED = '.vh';
  const UNFOCUSED_SKIP_LINK = '.skip-link:not(:focus)';
  const NOT_AUDITED = `${UNFOCUSED_SKIP_LINK}, tr, thead, tbody, img`;
  // Spec 1.7: a pressed button may sit 1px low. What is inside it is pressed with it.
  const PRESSED = '.btn:active, .btn.is-active';
  const TOLERANCE_PX = 0.05;
  // Spec 2.4: the limits for text set in a fallback font, as parts of the cell and of a
  // width, and the cell's own limit and size in em.
  const FALLBACK_COLUMN_CELLS = 1 / 40;
  const FALLBACK_WIDTH_RATE = 0.002;
  const CELL_TOLERANCE = 1 / 1000;
  // With the web font a gutter may measure this part of a character under one (spec 1.7).
  const GUTTER_TOLERANCE = 1 / 1000;
  const CELL_EM = 0.625;
  const ROW_EM = 1.375;
  // Spec 1.2: the sheet, its two columns and the two breakpoints that belong to it.
  const SHEET_COLUMNS = 146;
  const COLUMN_MAX = 80;
  const MEASURE = 72;
  const RIGHT_COLUMN_AT = 74;
  // Spec 6.9: where the character changes size, where the quote moves from under her to
  // beside her, and the window her large size needs.
  const MIDDLE_FROM_COLUMNS = 50;
  const BESIDE_FROM_COLUMNS = 73;
  const LARGE_FROM_ROWS = 39;
  const SHEET_QUERY = '(min-width: 93.75rem)';
  const LARGE_CELL_QUERY = '(min-width: 140rem)';

  const off = (value, unit) => Math.abs(value / unit - Math.round(value / unit)) * unit;
  const near = (value, unit, tolerance = TOLERANCE_PX) => off(value, unit) < tolerance;
  /** How far a box may be from its column, in px. */
  const columnLimit = (options, cellWidth) => (options?.fallback ? cellWidth * FALLBACK_COLUMN_CELLS : TOLERANCE_PX);
  /** How far a width may be from whole columns, in px. */
  const widthLimit = (options, cellWidth, width) =>
    options?.fallback ? Math.max(cellWidth * FALLBACK_COLUMN_CELLS, width * FALLBACK_WIDTH_RATE) : TOLERANCE_PX;
  const round = (value) => Math.round(value * 1000) / 1000;
  const boxless = (el) => el.getClientRects().length === 0;
  const exempt = (el) =>
    getComputedStyle(el).display === 'inline' || el.closest(CLIPPED) !== null || el.matches(NOT_AUDITED);

  /** `section#links.flow.reveal` */
  function describe(el) {
    const id = el.id ? `#${el.id}` : '';
    const classes = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
    return `${el.tagName.toLowerCase()}${id}${classes}`;
  }

  /** One cell in px, measured from the text itself. */
  function cell() {
    const probe = document.createElement('div');
    probe.textContent = '0'.repeat(20);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;margin:0;padding:0;border:0';
    document.body.append(probe);
    const box = probe.getBoundingClientRect();
    probe.remove();
    return { width: box.width / 20, height: parseFloat(getComputedStyle(document.body).lineHeight) || box.height };
  }

  function grid() {
    const origin = document.body.getBoundingClientRect();
    return { left: origin.left, top: origin.top, width: origin.width, height: origin.height, cell: cell() };
  }

  /** Where a box is, and whether that is on the grid. `options` are the audit's. */
  function place(el, g, options) {
    const rect = el.getBoundingClientRect();
    const x = rect.left - g.left;
    const y = rect.top - g.top;
    const onRow = near(y, g.cell.height) || (el.closest(PRESSED) !== null && near(y - 1, g.cell.height));
    const onColumn = near(x, g.cell.width, columnLimit(options, g.cell.width));
    const wholeColumns = near(rect.width, g.cell.width, widthLimit(options, g.cell.width, rect.width));
    return {
      rect,
      onGrid: onColumn && wholeColumns && onRow && near(rect.height, g.cell.height),
      text: `${describe(el)} x=${x.toFixed(2)} y=${y.toFixed(2)} w=${rect.width.toFixed(2)} h=${rect.height.toFixed(2)}`,
    };
  }

  /**
   * The audit over the whole page.
   * @param {{ fallback?: boolean }} [options]  `fallback`: the text is set in a fallback font
   */
  function audit(options) {
    const g = grid();
    const offGrid = [];
    let boxes = 0;
    for (const el of document.body.querySelectorAll('*')) {
      if (boxless(el) || exempt(el)) continue;
      boxes++;
      const at = place(el, g, options);
      if (!at.onGrid) offGrid.push(at.text);
    }
    const cellExpected = parseFloat(getComputedStyle(document.body).fontSize) * CELL_EM;
    return {
      cellWidth: round(g.cell.width),
      cellExpected: round(cellExpected),
      cellOk: Math.abs(g.cell.width - cellExpected) <= cellExpected * CELL_TOLERANCE,
      cellHeight: round(g.cell.height),
      columns: round(g.width / g.cell.width),
      rows: round(g.height / g.cell.height),
      boxes,
      offGrid,
    };
  }

  /**
   * The checks of spec 1.7 that belong to the page as a whole (UL-28):
   *   sheet     146 columns from 1500px and the column of spec 1.2 below; the cell 15 x 33px
   *             from 2240px and 10 x 22px below; a gutter of at least one character each
   *             side, judged on a fallback font with the limit of a box's column; no
   *             sideways scroll;
   *   columns   on the sheet every child of a post's article starts in column 0 and is at
   *             most 72 wide, or starts in column 74 and is exactly 72 wide; no two overlap;
   *   sections  on the sheet every h2 of a post after the first starts below everything
   *             before it, with two rows of padding above its text;
   *   contents  the contents block shows on the sheet and not below it. (That it scrolls
   *             away with the page is `contentsScroll`.)
   * @returns {{ columns: number, expectedColumns: number, rightColumn: number, contentsShown: boolean, problems: string[] }}
   *   `rightColumn` counts the article's children in the right column. Each of `problems` is
   *   one failed check, starting with the name of its row above.
   */
  function sheet(options) {
    const g = grid();
    const root = document.documentElement;
    const cw = g.cell.width;
    const lh = g.cell.height;
    const problems = [];
    const onSheet = matchMedia(SHEET_QUERY).matches;
    const columnPx = columnLimit(options, cw);
    const widthPx = (width) => widthLimit(options, cw, width);

    // the sheet
    const columns = g.width / cw;
    const expectedColumns = onSheet ? SHEET_COLUMNS : Math.min(COLUMN_MAX, Math.floor(root.clientWidth / cw) - 2);
    if (Math.abs(g.width - expectedColumns * cw) >= widthPx(expectedColumns * cw)) {
      problems.push(`sheet: the page is ${round(columns)} columns wide, expected ${expectedColumns}`);
    }
    const fontSize = matchMedia(LARGE_CELL_QUERY).matches ? 24 : 16;
    const cell = { width: fontSize * CELL_EM, height: fontSize * ROW_EM };
    if (Math.abs(cw - cell.width) > cell.width * CELL_TOLERANCE || Math.abs(lh - cell.height) >= TOLERANCE_PX) {
      problems.push(`sheet: the cell is ${round(cw)} x ${round(lh)} px, expected ${cell.width} x ${cell.height}`);
    }
    // A gutter is at least one character. With the web font it may measure a thousandth of a
    // character less. On a fallback font it has the limit of a box's column, a fortieth of a
    // cell (spec 1.7 and 2.4, DL-39): the engine stores a margin in 64ths of a pixel, rounded
    // down, so where a fallback's character is 9.996px wide (Consolas on Windows) a margin of
    // one character is 9.984px, 0.9988 of one.
    const left = g.left;
    const right = root.clientWidth - g.left - g.width;
    const short = options?.fallback ? columnPx : cw * GUTTER_TOLERANCE;
    if (left < cw - short || right < cw - short) {
      problems.push(`sheet: the gutters are ${(left / cw).toFixed(3)} and ${(right / cw).toFixed(3)} characters, each must be at least 1`);
    }
    if (root.scrollWidth > root.clientWidth) problems.push(`sheet: the page scrolls sideways (${root.scrollWidth} px in a viewport of ${root.clientWidth})`);

    // a post on the sheet
    const article = document.querySelector('article');
    let rightColumn = 0;
    if (article && onSheet) {
      const kids = [...article.children]
        .filter((el) => !boxless(el))
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return { el, x: rect.left - g.left, width: rect.width, top: (rect.top - g.top) / lh, bottom: (rect.bottom - g.top) / lh, right: false };
        });
      for (const kid of kids) {
        const inLeft = Math.abs(kid.x) < columnPx && kid.width < MEASURE * cw + widthPx(kid.width);
        kid.right = Math.abs(kid.x - RIGHT_COLUMN_AT * cw) < columnPx && Math.abs(kid.width - MEASURE * cw) < widthPx(kid.width);
        if (kid.right) rightColumn++;
        if (!inLeft && !kid.right) {
          problems.push(`columns: ${describe(kid.el)} starts at column ${(kid.x / cw).toFixed(2)} and is ${(kid.width / cw).toFixed(2)} wide`);
        }
      }
      for (let i = 0; i < kids.length; i++) {
        for (let j = i + 1; j < kids.length; j++) {
          const a = kids[i];
          const b = kids[j];
          if (a.right === b.right && a.top < b.bottom - 0.01 && b.top < a.bottom - 0.01) problems.push(`columns: ${describe(a.el)} and ${describe(b.el)} overlap`);
        }
      }
      const headings = kids.filter((kid) => kid.el.tagName === 'H2');
      for (const heading of headings.slice(1)) {
        const lowest = Math.max(...kids.slice(0, kids.indexOf(heading)).map((kid) => kid.bottom));
        // The heading's box holds its two blank rows as padding: the box starts where the
        // last thing above it ends.
        const padding = parseFloat(getComputedStyle(heading.el).paddingTop) / lh;
        if (heading.top < lowest - 0.01 || Math.abs(padding - 2) > 0.01) {
          problems.push(
            `sections: h2 "${heading.el.textContent.trim()}" starts at row ${heading.top.toFixed(2)} with ${round(padding)} rows of padding; ` +
              `everything before it ends at row ${lowest.toFixed(2)}`,
          );
        }
      }
    }

    // the contents block
    const contents = document.querySelector('.toc');
    const contentsShown = contents !== null && !boxless(contents);
    if (contents !== null && contentsShown !== onSheet) {
      problems.push(`contents: the contents block is ${contentsShown ? 'shown' : 'hidden'} at ${round(columns)} columns`);
    }
    return { columns: round(columns), expectedColumns, rightColumn, contentsShown, problems };
  }

  /**
   * The character's band on the home page (spec 1.7, 6.9, 7.1; UL-33 to UL-35):
   *   size     exactly one of her three sizes shows: the small one below 50 columns, the
   *            middle one from 50, and on the sheet the large one in a window of 39 rows or
   *            more and the middle one in a shorter window;
   *   layers   the nine layers of that size have one box: the same column, row, width and
   *            height;
   *   rule     the band's rule is one row, the row under her last row, and as wide as the
   *            page;
   *   place    she starts in column 0 below 73 columns; from 73 columns she ends on the
   *            page's last column (she starts in column 36 of the 80-column page; on the
   *            sheet in column 74, or 102 for the middle size);
   *   quote    it starts in column 0 at every width. Below 73 columns it is under her: two
   *            rows under her last row; four rows, a blank row and the name. From 73 columns
   *            it is at her left: five rows under her first row; the same six rows; its text
   *            ends two columns or more before her. On the sheet it is in the left column:
   *            two rows, a blank row and the name; 14 rows under the first row of the large
   *            size, 6 under that of the middle size;
   *   band     the band starts one row under the tagline and the first section two rows
   *            under the band's rule; on the sheet the four sections stand two by two.
   * @returns {null | { size: string, text: string, problems: string[] }}
   *   null on a page without a band. `size` is the size that shows, `text` one line on where
   *   she and the quote stand. Each of `problems` is one failed check, starting with the name
   *   of its row above.
   */
  function band(options) {
    const el = document.querySelector('.band');
    if (el === null) return null;
    const g = grid();
    const cw = g.cell.width;
    const lh = g.cell.height;
    const problems = [];
    const columnPx = columnLimit(options, cw);
    const col = (px) => (px - g.left) / cw;
    const row = (px) => (px - g.top) / lh;
    const columns = Math.round(g.width / cw);
    const windowRows = window.innerHeight / lh;

    // size
    const sizes = [...el.querySelectorAll('.mascot > div')];
    const shown = sizes.filter((size) => !boxless(size));
    const expected = columns >= SHEET_COLUMNS ? (windowRows >= LARGE_FROM_ROWS ? 'mascot-l' : 'mascot-m') : columns >= MIDDLE_FROM_COLUMNS ? 'mascot-m' : 'mascot-s';
    if (sizes.length !== 3 || shown.length !== 1 || shown[0].className !== expected) {
      problems.push(
        `size: ${shown.length === 0 ? 'no size' : shown.map((size) => size.className).join(' and ')} shows at ${columns} columns in a window of ${round(windowRows)} rows, expected ${expected}`,
      );
    }
    if (shown.length !== 1) return { size: 'none', text: 'the character does not show', problems };

    const figure = shown[0];
    const box = figure.getBoundingClientRect();
    const fig = { x: col(box.left), y: row(box.top), width: box.width / cw, height: box.height / lh };
    const large = figure.className === 'mascot-l';

    // layers
    const layers = [...figure.querySelectorAll('pre')];
    if (layers.length !== 9) problems.push(`layers: the size that shows has ${layers.length} layers, expected 9`);
    for (const layer of layers) {
      const at = layer.getBoundingClientRect();
      if ([at.left - box.left, at.top - box.top, at.width - box.width, at.height - box.height].some((d) => Math.abs(d) > TOLERANCE_PX)) {
        problems.push(`layers: ${describe(layer)} does not share the box of the figure`);
      }
    }

    // rule
    const quote = el.querySelector('.quote');
    const bandBox = el.getBoundingClientRect();
    const quoteBox = quote.getBoundingClientRect();
    const mode = columns >= SHEET_COLUMNS ? 'in the left column' : columns >= BESIDE_FROM_COLUMNS ? 'at her left' : 'under her';
    const rule = getComputedStyle(el, '::after');
    if (rule.content === 'none' || Math.abs(parseFloat(rule.height) - lh) > TOLERANCE_PX || Math.abs(parseFloat(rule.width) - bandBox.width) > widthLimit(options, cw, bandBox.width)) {
      problems.push(`rule: the band has no rule of one row across the page (it is ${rule.width} x ${rule.height})`);
    }
    // The rule is the band's second row: the last one where the quote stands beside her, and
    // two rows above the quote where the quote stands under her.
    const ruleTop = mode === 'under her' ? quoteBox.top - 2 * lh : bandBox.bottom - lh;
    if (Math.abs(ruleTop - box.bottom) > TOLERANCE_PX) problems.push(`rule: the rule is on row ${round(row(ruleTop))}, and her last row ends at ${round(fig.y + fig.height)}`);
    if (Math.abs(bandBox.width - g.width) > widthLimit(options, cw, g.width)) problems.push(`rule: the band is ${round(bandBox.width / cw)} columns wide, the page ${columns}`);
    if (mode === 'under her' && Math.abs(bandBox.bottom - quoteBox.bottom) > TOLERANCE_PX) problems.push('rule: the band does not end with the quote');

    // place: column 0 where the quote is under her; where it is beside her she ends on the page's last column
    const startColumn = mode === 'under her' ? 0 : columns - fig.width;
    if (Math.abs(box.left - g.left - startColumn * cw) > columnPx) problems.push(`place: she starts in column ${round(fig.x)}, expected ${round(startColumn)}`);
    if (fig.x < -0.01 || fig.x + fig.width > columns + 0.01) problems.push(`place: she runs from column ${round(fig.x)} to ${round(fig.x + fig.width)} of ${columns}`);

    // quote
    const halves = [...quote.querySelectorAll('p:first-child > span')].map((half) => half.getBoundingClientRect());
    const parts = [...quote.querySelectorAll('span > span')].map((part) => part.getBoundingClientRect());
    const name = quote.querySelector('p + p').getBoundingClientRect();
    const onSheet = mode === 'in the left column';
    const rows = onSheet ? 4 : 6;
    const down = mode === 'under her' ? fig.height + 2 : onSheet ? (large ? 14 : 6) : 5;
    // On the sheet a half of the sentence is one row and its two parts are inline; below it each part is a row.
    if (halves.length !== 2 || parts.length !== 4 || halves.some((half) => Math.abs(half.height - (onSheet ? 1 : 2) * lh) > TOLERANCE_PX) || (!onSheet && parts.some((part) => Math.abs(part.height - lh) > TOLERANCE_PX))) {
      problems.push(`quote: its sentence is not ${rows - 2} rows`);
    }
    if (Math.abs(quoteBox.height / lh - rows) > 0.01) problems.push(`quote: it is ${round(quoteBox.height / lh)} rows, expected ${rows}`);
    if (Math.abs(name.top - (halves.at(-1)?.bottom ?? NaN) - lh) > TOLERANCE_PX) problems.push('quote: the name is not one blank row under the sentence');
    if (Math.abs(quoteBox.left - g.left) > columnPx) problems.push(`quote: it starts in column ${round(col(quoteBox.left))}, expected 0`);
    if (Math.abs(quoteBox.top - (box.top + down * lh)) > TOLERANCE_PX) problems.push(`quote: it starts on row ${round(row(quoteBox.top))}, expected ${round(fig.y + down)}`);
    const textEnd = Math.max(...parts.map((part) => part.right), name.right);
    if (textEnd > g.left + g.width + columnPx) problems.push(`quote: its text runs past the page, to column ${round(col(textEnd))}`);
    if (mode !== 'under her' && (textEnd > box.left - 2 * cw + columnPx || quoteBox.bottom > box.bottom + TOLERANCE_PX)) {
      problems.push(`quote: it is not beside her with two columns clear: its text ends in column ${round(col(textEnd) - 1)}, and she starts in column ${round(fig.x)}`);
    }

    // band
    const tagline = document.querySelector('.hero > p')?.getBoundingClientRect();
    const sections = [...document.querySelectorAll('main > section:not(.hero)')].map((section) => section.getBoundingClientRect());
    if (!tagline || Math.abs(bandBox.top - tagline.bottom - lh) > TOLERANCE_PX) {
      problems.push(`band: it starts ${tagline ? round((bandBox.top - tagline.bottom) / lh) : 'no tagline;'} rows under the tagline, expected 1`);
    }
    if (sections.length === 0 || Math.abs(sections[0].top - bandBox.bottom - 2 * lh) > TOLERANCE_PX) {
      problems.push(`band: the first section starts ${sections.length === 0 ? 'nowhere:' : round((sections[0].top - bandBox.bottom) / lh)} rows under the band, expected 2`);
    }
    if (onSheet) {
      const left = (section) => Math.abs(section.left - g.left) < columnPx;
      const right = (section) => Math.abs(section.left - g.left - RIGHT_COLUMN_AT * cw) < columnPx;
      // In source order: one in the left column, the next beside it in the right one. The home
      // page has four today, and two when it has no projects and no posts (spec 7.1).
      const twoByTwo = sections.every((section, i) => (i % 2 === 0 ? left(section) : right(section) && section.top === sections[i - 1].top));
      if (!twoByTwo) problems.push(`band: the ${sections.length} sections do not stand two by two on the sheet`);
    }

    return {
      size: figure.className,
      text:
        `her ${round(fig.width)} x ${round(fig.height)} from column ${round(fig.x)}, rows ${round(fig.y)} to ${round(fig.y + fig.height - 1)}; ` +
        `quote ${mode}, from column ${round(col(quoteBox.left))}, rows ${round(row(quoteBox.top))} to ${round(row(quoteBox.bottom) - 1)}; ` +
        `first section row ${sections.length > 0 ? round(row(sections[0].top)) : 'none'}`,
      problems,
    };
  }

  /**
   * Spec 4.13: the contents block is not sticky. Scroll the page 600px and see how far the
   * block moved; then scroll back. `scrolled` is 0 on a page too short to scroll.
   */
  function contentsScroll() {
    const contents = document.querySelector('.toc');
    const before = contents.getBoundingClientRect().top;
    window.scrollTo({ top: 600, behavior: 'instant' });
    const moved = before - contents.getBoundingClientRect().top;
    const scrolled = window.scrollY;
    window.scrollTo({ top: 0, behavior: 'instant' });
    return { moved, scrolled };
  }

  /**
   * Turn the site's own overlay on (spec 1.7: `body.show-grid::after`). A page that draws none
   * gets the same overlay from the measured cell, so its screenshot still shows the grid; the
   * caller counts that as a failed check.
   * @returns {'site' | 'script'} who drew it
   */
  function showGrid() {
    const body = document.body;
    body.classList.add('show-grid');
    const after = getComputedStyle(body, '::after');
    if (after.content !== 'none' && after.backgroundImage !== 'none') return 'site';
    const c = cell();
    const style = document.createElement('style');
    style.textContent = `
      body { position: relative; }
      body.show-grid::after {
        content: ""; position: absolute; inset: 0; z-index: 10; pointer-events: none;
        background-image: linear-gradient(to right, rgb(255 255 255 / 0.18) 1px, transparent 1px),
                          linear-gradient(to bottom, rgb(255 255 255 / 0.18) 1px, transparent 1px);
        background-size: ${c.width}px ${c.height}px;
      }`;
    document.head.append(style);
    return 'script';
  }

  /** Spec 4.12, after a Tab from the top of the page: the focused skip link, on the grid. */
  function skipLink(options) {
    if (document.querySelector('.skip-link') === null) return { problem: 'the page has no .skip-link' };
    const el = document.activeElement;
    if (el === null || !el.matches('.skip-link')) {
      const got = el === null || el === document.body ? 'nothing' : describe(el);
      return { problem: `Tab from the top of the page focused ${got}, not the skip link` };
    }
    const g = grid();
    const at = place(el, g, options);
    return {
      onGrid: at.onGrid,
      text: at.text,
      columns: round(at.rect.width / g.cell.width),
      rows: round(at.rect.height / g.cell.height),
    };
  }

  /**
   * Which face the body text is set in: the first family of the font stack that is there.
   * A family is there when text set in it is not as wide as the same text in a generic family.
   * @returns {{ rendered: string, webFamilies: string[], webLoaded: string[] }}
   *   `webFamilies` are the `@font-face` families with a `url()` source; `webLoaded` lists the
   *   faces of those that did load.
   */
  function fonts() {
    const GENERIC = ['serif', 'sans-serif', 'monospace'];
    const KEYWORDS = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|math|emoji|fangsong)$/;
    const unquote = (name) => name.trim().replace(/^(["'])(.*)\1$/, '$2');

    const sources = new Map(); // family -> { web: boolean, locals: string[] }
    (function walk(rules) {
      for (const rule of rules) {
        if (rule instanceof CSSFontFaceRule) {
          const family = unquote(rule.style.getPropertyValue('font-family'));
          const src = rule.style.getPropertyValue('src');
          const entry = sources.get(family) ?? { web: false, locals: [] };
          if (/\burl\(/.test(src)) entry.web = true;
          for (const [, a, b, c] of src.matchAll(/\blocal\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g)) {
            const name = (a ?? b ?? c).trim();
            if (!entry.locals.includes(name)) entry.locals.push(name);
          }
          sources.set(family, entry);
        } else if (rule.cssRules) walk(rule.cssRules);
      }
    })(
      [...document.styleSheets].flatMap((sheet) => {
        try {
          return [...sheet.cssRules];
        } catch {
          return []; // a sheet from another origin cannot be read
        }
      }),
    );

    const probe = document.createElement('span');
    probe.textContent = 'mmmmmmmmmmlliWW';
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font-size:16px;font-weight:400;font-style:normal';
    document.body.append(probe);
    const width = (family) => {
      probe.style.fontFamily = family;
      return probe.getBoundingClientRect().width;
    };
    const base = GENERIC.map((generic) => width(generic));
    const there = (family) => GENERIC.some((generic, i) => width(`"${family}", ${generic}`) !== base[i]);

    let rendered = 'unknown';
    for (const item of getComputedStyle(document.body).fontFamily.split(',')) {
      const family = unquote(item);
      const source = sources.get(family);
      if (!source && KEYWORDS.test(item.trim())) {
        rendered = `${family} (the system's default)`; // a generic family is always there
        break;
      }
      if (!there(family)) continue;
      const local = source?.locals.find(there);
      rendered = source?.web ? `${family} (web font)` : source ? `${family} (local font${local ? `: ${local}` : ''})` : `${family} (installed font)`;
      break;
    }
    probe.remove();

    const webFamilies = [...sources].filter(([, source]) => source.web).map(([family]) => family);
    const webLoaded = [...document.fonts]
      .filter((face) => webFamilies.includes(unquote(face.family)) && face.status === 'loaded')
      .map((face) => `${unquote(face.family)} ${face.style} ${face.weight}`);
    return { rendered, webFamilies, webLoaded };
  }

  /** Time-based animations that have not finished, as `span.cursor blink is running`. */
  function running() {
    return document
      .getAnimations()
      .filter((a) => a.timeline instanceof DocumentTimeline && a.playState !== 'finished' && a.effect?.target)
      .map((a) => `${describe(a.effect.target)}${a.effect.pseudoElement ?? ''} ${a.animationName ?? a.transitionProperty ?? 'animation'} is ${a.playState}`);
  }

  /**
   * Wait for the page to come to rest after a scroll: three frames in a row with the scroll
   * position unchanged, every time-based animation finished, and the hero (if its script
   * started) back at rest. A frame and a task pass between looks, so an observer that reacts
   * to the scroll has had its turn. Resolves false when `timeoutMs` runs out first.
   */
  async function comeToRest(timeoutMs) {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const task = () => new Promise((done) => setTimeout(done, 0));
    const marked = (name) => performance.getEntriesByName(name).length > 0;
    const deadline = performance.now() + timeoutMs;
    let y = NaN;
    for (let still = 0; still < 3; ) {
      if (performance.now() > deadline) return false;
      await frame();
      await task();
      const moving = window.scrollY !== y || running().length > 0 || (marked('hero:live') && !marked('hero:rest'));
      y = window.scrollY;
      still = moving ? 0 : still + 1;
    }
    return true;
  }

  /**
   * The at-rest check with motion on (DL-15), for what is inside the viewport now.
   *
   * Inside the viewport: every element with a box that overlaps it, except `.vh` and its
   * descendants and the skip link without focus. Each must be at full opacity, its own and
   * every ancestor's, and each box the audit covers must be on the grid.
   *
   * One thing is left out and counted as `entering`: an element that is itself animated on a
   * view timeline (`animation-timeline: view()`), is part-way through its range and is not
   * fully inside the viewport, with everything in it. That is a scroll reveal on its way in;
   * it is not at rest until it is fully in view, and then it is checked like anything else.
   */
  function atRest(options) {
    const viewWidth = document.documentElement.clientWidth;
    const viewHeight = window.innerHeight;
    const inView = (r) => r.bottom > 0 && r.top < viewHeight && r.right > 0 && r.left < viewWidth;
    const fullyInView = (r) => r.top >= 0 && r.bottom <= viewHeight && r.left >= 0 && r.right <= viewWidth;

    const entering = new Set();
    for (const animation of document.getAnimations()) {
      const target = animation.effect?.target;
      const onViewTimeline = typeof ViewTimeline === 'function' && animation.timeline instanceof ViewTimeline;
      if (!target || !onViewTimeline || animation.effect.pseudoElement || animation.playState === 'finished') continue;
      const { progress } = animation.effect.getComputedTiming();
      if (typeof progress !== 'number' || progress === 1) continue; // not in effect, or at its end
      if (!fullyInView(target.getBoundingClientRect())) entering.add(target);
    }
    const isEntering = (el) => {
      for (let node = el; node; node = node.parentElement) if (entering.has(node)) return true;
      return false;
    };

    const g = grid();
    const ownOpacity = new Map();
    const opacity = (el) => {
      if (!ownOpacity.has(el)) ownOpacity.set(el, parseFloat(getComputedStyle(el).opacity));
      return ownOpacity.get(el);
    };
    const dimmedBy = new Map(); // the element that carries an opacity below 1 -> what it dims in view
    const offGrid = [];
    let checked = 0;
    let enteringCount = 0;
    for (const el of document.body.querySelectorAll('*')) {
      if (boxless(el) || el.closest(CLIPPED) !== null || el.matches(UNFOCUSED_SKIP_LINK)) continue;
      if (!inView(el.getBoundingClientRect())) continue;
      if (isEntering(el)) {
        enteringCount++;
        continue;
      }
      checked++;
      for (let node = el; node; node = node.parentElement) {
        if (opacity(node) < 1) {
          dimmedBy.set(node, (dimmedBy.get(node) ?? 0) + 1);
          break;
        }
      }
      if (!exempt(el)) {
        const at = place(el, g, options);
        if (!at.onGrid) offGrid.push(at.text);
      }
    }
    return {
      scrollY: Math.round(window.scrollY),
      maxScrollY: Math.max(0, Math.round(document.documentElement.scrollHeight - viewHeight)),
      running: running(),
      checked,
      entering: enteringCount,
      offGrid,
      belowFullOpacity: [...dimmedBy].map(([el, count]) => `${describe(el)} opacity ${opacity(el)} (dims ${count} element${count === 1 ? '' : 's'} in the viewport)`),
    };
  }

  window.__grid = { audit, sheet, band, contentsScroll, showGrid, skipLink, fonts, comeToRest, atRest };
}

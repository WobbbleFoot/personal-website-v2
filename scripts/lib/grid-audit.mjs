// The grid audit (spec 1.7) and the checks built on it, as code that runs inside the page.
//
// `installGridTools` is handed to Playwright's `page.evaluate`, so it stands alone: it cannot
// see anything else in this file, and it leaves its functions on `window.__grid`. Call it once
// per page, after the page has loaded.
//
// The audit is UI Lead's, from prototypes/tools/shots.mjs: every block-level box must start on
// a whole column and row and be a whole number of rows tall, measured from the top left of
// <body>. Three differences from that tool, none of them an exemption:
//   - the row height falls back to a measured line when computed `line-height` is not in px;
//   - an element with no box at all (`display: none`, its own or an ancestor's, or
//     `display: contents`) is not a box, so it is not counted;
//   - a pressed button may sit on its row or 1px below it, where the tool required 1px below,
//     and so may every box inside it (spec 1.7, UL-25). With motion on, the label's `.scramble`
//     is an inline-block (spec 5.4), so it is a box of its own, and it moves with its button.
//
// Limits. With the web font a box is on the grid within 0.05px (spec 1.7). In a fallback font
// (`{ fallback: true }`, the font-blocked audit) a box may be 0.25px from its column, because
// Menlo and Consolas are that far off in single items; rows keep 0.05px, since a row is
// `--lh` and does not depend on the font (spec 2.4, UL-27). In both cases the cell must be
// within 0.01px of 0.625em wide: 10px at 16px, 15px at 24px.

export function installGridTools() {
  // Spec 1.7, and no others. Not audited: `.vh` and its descendants, the skip link until it
  // has focus, inline boxes, `tr`, `thead`, `tbody` and `img`.
  const CLIPPED = '.vh';
  const UNFOCUSED_SKIP_LINK = '.skip-link:not(:focus)';
  const NOT_AUDITED = `${UNFOCUSED_SKIP_LINK}, tr, thead, tbody, img`;
  // Spec 1.7: a pressed button may sit 1px low. What is inside it is pressed with it.
  const PRESSED = '.btn:active, .btn.is-active';
  const TOLERANCE_PX = 0.05;
  // Spec 2.4: the two limits for text set in a fallback font, and the cell's width in em.
  const FALLBACK_COLUMN_PX = 0.25;
  const CELL_TOLERANCE_PX = 0.01;
  const CELL_EM = 0.625;

  const near = (value, unit, tolerance = TOLERANCE_PX) => Math.abs(value / unit - Math.round(value / unit)) * unit < tolerance;
  const columnLimit = (options) => (options?.fallback ? FALLBACK_COLUMN_PX : TOLERANCE_PX);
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

  /** Where a box is, and whether that is on the grid. `columnPx` is how far it may be from its column. */
  function place(el, g, columnPx = TOLERANCE_PX) {
    const rect = el.getBoundingClientRect();
    const x = rect.left - g.left;
    const y = rect.top - g.top;
    const onRow = near(y, g.cell.height) || (el.closest(PRESSED) !== null && near(y - 1, g.cell.height));
    return {
      rect,
      onGrid: near(x, g.cell.width, columnPx) && onRow && near(rect.height, g.cell.height),
      text: `${describe(el)} x=${x.toFixed(2)} y=${y.toFixed(2)} h=${rect.height.toFixed(2)}`,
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
      const at = place(el, g, columnLimit(options));
      if (!at.onGrid) offGrid.push(at.text);
    }
    const cellExpected = parseFloat(getComputedStyle(document.body).fontSize) * CELL_EM;
    return {
      cellWidth: round(g.cell.width),
      cellExpected: round(cellExpected),
      cellOk: Math.abs(g.cell.width - cellExpected) <= CELL_TOLERANCE_PX,
      columnLimit: columnLimit(options),
      cellHeight: round(g.cell.height),
      columns: round(g.width / g.cell.width),
      rows: round(g.height / g.cell.height),
      boxes,
      offGrid,
    };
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
    const at = place(el, g, columnLimit(options));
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
        const at = place(el, g, columnLimit(options));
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

  window.__grid = { audit, showGrid, skipLink, fonts, comeToRest, atRest };
}

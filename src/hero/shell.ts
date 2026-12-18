// The hero's shell (spec 6.3, DL-20): it owns the element, the clock and the events, and asks
// the core (core.ts) for each frame. Bundled by plugin.mjs into one classic script that is
// inlined as the last child of the hero section, so it runs during parsing, before the first
// paint. What it holds of the three forms arrives as build-time constants.
import { create, FRAME_MS, type Hero, HOP_CAP, HOP_INTERVAL_MS, type Patch } from './core.ts';

declare const __HOP_XL__: Patch;
declare const __HOP_WIDE__: Patch;
declare const __HOP_NARROW__: Patch;

(() => {
  // ---------- the first statements: these calls, in this order (spec 6.3) ----------
  const doc = document;
  const perf = performance;
  const root = doc.documentElement;
  // The three forms in the order of the markup: double size, wide, narrow (spec 6.1).
  const pres = doc.querySelectorAll<HTMLElement>('pre[data-hero]');
  const sheet = matchMedia('(min-width: 93.75rem)');
  const wide = matchMedia('(min-width: 46.875rem)');
  /** Which form the page shows now. */
  const form = () => (sheet.matches ? 0 : wide.matches ? 1 : 2);
  let pre = pres[form()];
  let late = false;
  try {
    // The only animation the wordmark can have is the failsafe of spec 6.2. Past 600 ms it has
    // fired, and the reader has already seen the wordmark at rest.
    late = pre.getAnimations().some((animation) => (animation.currentTime as number) >= 600);
  } catch {}
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const path = !motion.matches ? 'reduced' : root.classList.contains('no-intro') ? 'session' : late ? 'late' : 'intro';
  for (let i = 0; i < pres.length; i++) pres[i].setAttribute('data-live', path);
  perf.mark('hero:live');
  // From here on the wordmark is visible whatever happens.

  // ---------- everything else ----------
  const rest = [0, 1, 2].map((index) => pres[index].textContent || '');
  let hero!: Hero;
  let shown: string;
  let raf = 0;
  let timer: ReturnType<typeof setTimeout>;
  let drawn = -99;
  let seen = true;
  let rested = false;
  let dead = false;
  let measured = false;
  let left = 0;
  let top = 0;
  let down: PointerEvent | null = null;

  /** Run `work`. On any error put the resting text back and stop for good. */
  const guard = (work: () => void) => {
    try {
      if (!dead) work();
    } catch {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      rest.forEach((text, index) => (pres[index].textContent = text));
      atRest();
    }
  };

  const atRest = () => {
    if (!rested) perf.mark('hero:rest');
    rested = true;
  };

  /** On screen, tab showing, motion allowed. */
  const active = () => seen && !doc.hidden && motion.matches;

  /** At most one write a frame, and only when the text changed. */
  const write = (text: string) => {
    if (text != shown) pre.textContent = shown = text;
  };

  /** Nothing is moving: show the resting text and wait for the next hop, if any are left. */
  const settle = () => {
    raf = 0;
    write(hero.rest);
    atRest();
    clearTimeout(timer);
    if (active() && hero.hops < HOP_CAP) {
      timer = setTimeout(() => guard(() => active() && hero.hop(perf.now()) && kick()), HOP_INTERVAL_MS);
    }
  };

  const step = (now: number) =>
    guard(() => {
      raf = 0;
      // 30 frames a second, whatever the screen's rate.
      if (now - drawn > FRAME_MS - 2) write(hero.frame((drawn = now)));
      hero.busy ? (raf = requestAnimationFrame(step)) : settle();
    });

  const kick = () => {
    clearTimeout(timer);
    if (!raf && active()) raf = requestAnimationFrame(step);
  };

  /**
   * Input at a point of the page. The art's place and cell size are measured, never assumed,
   * and only when input first needs them (and again after a resize). The element gives the
   * art's top left corner and its height. Its width does not give the cell: the element is as
   * wide as the column, and the wide and narrow forms are narrower than that. The text's own
   * width does, and every form has a row inked in its last column.
   */
  const input = (event: PointerEvent, isTap?: boolean) => {
    if (!active()) return;
    if (!measured) {
      const box = pre.getBoundingClientRect();
      const text = doc.createRange();
      text.selectNodeContents(pre);
      left = box.left + scrollX;
      top = box.top + scrollY;
      hero.cw = text.getBoundingClientRect().width / hero.cols;
      hero.ch = box.height / hero.rows;
      measured = true;
    }
    isTap ? hero.tap(event.pageX - left, event.pageY - top, perf.now()) : hero.move(event.pageX - left, event.pageY - top);
    kick();
  };

  /** Take up the form that is showing, at rest or, on the first load only, assembling. */
  const setup = (intro?: boolean) => {
    cancelAnimationFrame(raf);
    raf = 0;
    const index = form();
    const hops = hero ? hero.hops : 0;
    if (hero) write(hero.rest);
    pre = pres[index];
    shown = rest[index];
    hero = create(rest[index], [__HOP_XL__, __HOP_WIDE__, __HOP_NARROW__][index], intro && !doc.hidden ? path : '', (Math.random() * 1e9) | 0);
    hero.hops = hops;
    measured = false;
    if (hero.busy) {
      // Frame 0, before the first paint. The assemble's clock starts with the first animation
      // frame, which shows this same frame again.
      write(hero.frame(-1));
      kick();
    } else settle();
  };

  /** The hero went off screen or came back, the tab was hidden or shown, or the motion setting changed. */
  const check = () =>
    guard(() => {
      if (active()) raf || settle();
      else {
        cancelAnimationFrame(raf);
        hero.sleep();
        settle();
      }
    });

  guard(() => {
    setup(true);
    const section = pre.parentNode as HTMLElement;
    const on = (type: string, handler: (event: PointerEvent) => void) =>
      section.addEventListener(type, (event) => guard(() => handler(event as PointerEvent)), { passive: true });
    on('pointermove', (event) => event.pointerType != 'touch' && input(event));
    // A touch is a tap only if it ends where it began. A scroll that starts on the hero is
    // taken over by the browser, which cancels the pointer, and starts nothing (spec 6.6).
    on('pointerdown', (event) => {
      if (event.pointerType == 'touch') {
        down = event;
        hero.touch();
        kick();
      }
    });
    on('pointerup', (event) => {
      if (down && Math.hypot(event.pageX - down.pageX, event.pageY - down.pageY) < 10) input(down, true);
      down = null;
    });
    on('pointercancel', () => (down = null));
    new IntersectionObserver((entries) => {
      seen = entries.pop()!.isIntersecting;
      check();
    }).observe(section);
    doc.addEventListener('visibilitychange', check);
    motion.addEventListener('change', check);
    // Another form took over: start it from rest. Crossing 140rem changes the cell and not
    // the form, and the resize listener below has the next input measure it again.
    sheet.addEventListener('change', () => guard(setup));
    wide.addEventListener('change', () => guard(setup));
    addEventListener('resize', () => (measured = false));
  });
})();

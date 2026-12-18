// The hero's pure core (spec 6.3 to 6.7, DL-20): state and time in, a frame of text out.
// No DOM, no clock, no Math.random: the shell (shell.ts) owns the element, the clock and the
// events, and hands every time and position in. Unit-tested in hero.test.mjs.
//
// One clock (DL-37): the only time the core is given is a frame's. A hop and a tap's ring
// start with the first frame after they were asked for, as the assemble does, and not at a
// time read elsewhere. A frame's time can be earlier than a timer's or an event's that ran
// before it, and a hop timed from the timer was then over before it began: counted, never
// drawn.

// ---------- the numbers to tune (DL-21) ----------
/** How long the assemble lasts (spec 6.4). Inside the first-second budget of spec 5.7. */
export const ASSEMBLE_MS = 700;
/** What an unresolved cell shows while the wordmark assembles. */
export const GLYPHS = '░▒▓█▀▄';
/**
 * How far from the pointer a cell still reacts, in columns of the form (spec 6.5; the owner
 * asked for a subtler effect, Q27). Doubled in the double-size form, like every distance here.
 */
export const POINTER_RADIUS_COLS = 4;
/** A cell's energy halves in this time, so a cell is whole again after about 240 ms. */
export const HALF_LIFE_MS = 120;
/** The wait before the three b's hop, and before each hop after that. */
export const HOP_INTERVAL_MS = 6000;
/** Hops per page view. After the last one the wordmark moves only when touched (WCAG 2.2.2). */
export const HOP_CAP = 3;

// ---------- the rest of the spec's numbers ----------
/** 30 frames a second. */
export const FRAME_MS = 33;
/** A cell resolves at RESOLVE_FIRST + RESOLVE_SWEEP * easeOut(column) + up to RESOLVE_JITTER. */
const RESOLVE_FIRST_MS = 60;
const RESOLVE_SWEEP_MS = 440;
const RESOLVE_JITTER_MS = 200;
/** Noise is re-rolled every second frame. */
const REROLL_MS = 66;
/** How often an empty cell shows a light block while the wordmark assembles. */
const EMPTY_NOISE = 0.12;
/** Below this a cell is at rest; when every cell is, the loop stops. */
const ENERGY_FLOOR = 0.02;
/**
 * Energy takes quarters of a cell away and never adds one (spec 6.5). A block's place in
 * QUARTERS is its quarters as bits: upper left 8, upper right 4, lower left 2, lower right 1.
 * KEEP is the quarters that stay at each level: all, all but the upper right, upper left and
 * lower right. The levels start at an energy of 0.25 and 0.60; a cell never loses three.
 */
export const QUARTERS = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█';
const KEEP = [15, 11, 9];
/**
 * The touch ripple (spec 6.6): a ring that grows to RIPPLE_COLS columns over RIPPLE_MS,
 * RIPPLE_WIDTH_COLS either side of its centre line, where a cell gets RIPPLE_ENERGY: enough
 * to take one quarter and never two.
 */
export const RIPPLE_COLS = 8;
export const RIPPLE_MS = 400;
export const RIPPLE_WIDTH_COLS = 2;
export const RIPPLE_ENERGY = 0.5;
/** A hop: letter k is up from k * HOP_STAGGER_MS for HOP_UP_MS; 360 ms in all. */
const HOP_STAGGER_MS = 90;
const HOP_UP_MS = 180;
export const HOP_MS = 2 * HOP_STAGGER_MS + HOP_UP_MS;
/** Stands for the time of the next frame, in place of a start time. */
const PENDING = -2;

/**
 * What the script holds of one form (patch.ts). The cells that differ in the hop frame, cut
 * from the hop art: the three b's are one glyph, so `rows` holds the columns of one raised b,
 * and letter k starts at column `x + k * pitch`. And `scale`, the multiplier for distances:
 * 2 in the double-size form, whose pixels are twice as large, 1 in the other two.
 */
export interface Patch {
  x: number;
  pitch: number;
  rows: string[];
  scale: number;
}

/** A wordmark for one page view. Made by `create`; every time and position is handed in. */
export interface Hero {
  /** The resting text, rows joined by newlines. */
  rest: string;
  cols: number;
  rows: number;
  /** Cell size in px, as the shell measured it. */
  cw: number;
  ch: number;
  /** Hops started in this page view, cancelled ones included. */
  hops: number;
  /** True while another frame is needed. False means the last frame was the resting text. */
  busy: boolean;
  /** When each cell resolves, in ms on the assemble's clock. All 0 when there is no assemble. */
  resolve: number[];
  /** The pointer is at x, y, in px from the art's top left. */
  move(x: number, y: number): void;
  /** A tap at x, y: a ripple starts there, with the next frame. */
  tap(x: number, y: number): void;
  /** Any input at all cancels a hop in progress (spec 6.7). */
  touch(): void;
  /**
   * The idle wait is over: start a hop with the next frame, if this page view has any left. A
   * started hop counts even when input cancels it. Returns whether a hop started.
   */
  hop(): boolean;
  /** Stop where it stands and go to rest: off screen, tab hidden, or reduced motion (spec 6.3). */
  sleep(): void;
  /**
   * The frame at time `now`, in ms on the shell's clock. Decays the energy since the last
   * frame, takes in the pointer and the ripples, and sets `busy`. The assemble's clock starts
   * with the first call. A negative `now` gives frame 0 without starting it.
   */
  frame(now: number): string;
}

const easeOut = (u: number) => 1 - Math.pow(1 - Math.min(u, 1), 3);

/**
 * A number from 0 up to 1 that depends only on its two arguments: the fractional part of a
 * large sine, the usual one-line hash. It only has to look like noise.
 */
function noise(a: number, b: number): number {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * A wordmark at the start of a page view.
 * @param rest   the resting text, every row the same length
 * @param path   the path the first statements took (spec 6.3). Only `intro` assembles; `late`,
 *               `session` and `reduced` start at rest.
 * @param seed   any whole number; it picks the noise and each cell's resolve time
 */
export function create(rest: string, patch: Patch, path: string, seed: number): Hero {
  const lines = rest.split('\n');
  const cols = lines[0].length;
  /** The resting text without its newlines: one character per cell. */
  const cells = lines.join('');
  const resolve: number[] = [];
  /** One number per cell, 0 to 1 (spec 6.3). */
  const energy: number[] = [];
  /** The last pointer position, until a frame has used it. */
  let point: number[] | null = null;
  /** Ripples in flight: x, y, start time. The start is PENDING until a frame has taken it up. */
  let taps: number[][] = [];
  /**
   * Start of the assemble's clock, time of the frame before this one, start of the hop in
   * progress: -1 when there is none. A hop that was asked for and has had no frame yet is PENDING.
   */
  let t0 = -1;
  let last = -1;
  let hopAt = -1;

  for (let i = 0; i < cells.length; i++) {
    energy[i] = 0;
    resolve[i] = path == 'intro' ? RESOLVE_FIRST_MS + RESOLVE_SWEEP_MS * easeOut((i % cols) / (cols - 1)) + RESOLVE_JITTER_MS * noise(i, seed) : 0;
  }

  const hero: Hero = {
    rest,
    cols,
    rows: lines.length,
    cw: 10,
    ch: 22,
    hops: 0,
    busy: path == 'intro',
    resolve,
    move(x, y) {
      point = [x, y];
      hero.touch();
    },
    tap(x, y) {
      taps.push([x, y, PENDING]);
      hero.touch();
    },
    touch() {
      hopAt = -1;
      hero.busy = true;
    },
    hop() {
      if (hero.busy || hero.hops >= HOP_CAP) return false;
      hero.hops++;
      hopAt = PENDING;
      return (hero.busy = true);
    },
    sleep() {
      for (let i = 0; i < cells.length; i++) energy[i] = resolve[i] = 0;
      point = null;
      taps = [];
      hopAt = last = -1;
      hero.busy = false;
    },
    frame(now) {
      const t = now < 0 ? 0 : now - (t0 < 0 ? (t0 = now) : t0);
      const keep = last < 0 ? 1 : Math.pow(0.5, (now - last) / HALF_LIFE_MS);
      if (now >= 0) {
        last = now;
        // What was asked for since the last frame starts now.
        if (hopAt == PENDING) hopAt = now;
        for (const ring of taps) if (ring[2] == PENDING) ring[2] = now;
      }
      taps = taps.filter((ring) => now - ring[2] <= RIPPLE_MS);
      if (hopAt >= 0 && now - hopAt >= HOP_MS) hopAt = -1;
      const hopT = hopAt < 0 ? -1 : now - hopAt;
      const tick = (t / REROLL_MS) | 0;
      const out: string[] = [];
      let busy = hopT >= 0 || taps.length > 0;
      /** One column of the form's distances, in px: the measured cell times the form's multiplier. */
      const col = hero.cw * patch.scale;

      for (let i = 0; i < cells.length; i++) {
        const x = ((i % cols) + 0.5) * hero.cw;
        const y = (((i / cols) | 0) + 0.5) * hero.ch;
        let e = energy[i] * keep;
        if (point) e = Math.max(e, 1 - Math.hypot(x - point[0], y - point[1]) / (POINTER_RADIUS_COLS * col));
        for (const ring of taps) {
          const radius = RIPPLE_COLS * col * easeOut((now - ring[2]) / RIPPLE_MS);
          e = Math.max(e, RIPPLE_ENERGY * (1 - Math.abs(Math.hypot(x - ring[0], y - ring[1]) - radius) / (RIPPLE_WIDTH_COLS * col)));
        }
        energy[i] = e;
        if (e >= ENERGY_FLOOR) busy = true;

        if (t < resolve[i]) {
          busy = true;
          const roll = noise(i + tick * 977, seed);
          out[i] = cells[i] != ' ' ? GLYPHS[(roll * GLYPHS.length) | 0] : roll < EMPTY_NOISE ? '░' : ' ';
        } else {
          // An empty cell has no quarters, so it stays empty at every level.
          const level = +(e >= 0.25) + +(e >= 0.6);
          out[i] = QUARTERS[QUARTERS.indexOf(cells[i]) & KEEP[level]];
        }
      }
      point = null;

      for (let k = 0; k < 3; k++) {
        if (hopT < k * HOP_STAGGER_MS || hopT >= k * HOP_STAGGER_MS + HOP_UP_MS) continue;
        patch.rows.forEach((raised, row) => {
          for (let j = 0; j < raised.length; j++) out[row * cols + patch.x + k * patch.pitch + j] = raised[j];
        });
      }

      hero.busy = busy;
      let text = '';
      for (let i = 0; i < cells.length; i += cols) text += (i ? '\n' : '') + out.slice(i, i + cols).join('');
      return text;
    },
  };
  return hero;
}

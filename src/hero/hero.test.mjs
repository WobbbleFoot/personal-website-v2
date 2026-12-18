// The hero's core, without a browser (DL-23). Times are in ms on a clock the test owns.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ASSEMBLE_MS, create, GLYPHS, HALF_LIFE_MS, HOP_CAP, HOP_MS, POINTER_RADIUS_COLS, QUARTERS, RIPPLE_COLS, RIPPLE_ENERGY, RIPPLE_MS, RIPPLE_WIDTH_COLS } from './core.ts';
import { artText, hopPatch, LETTERS } from './patch.ts';

const art = (name) => readFileSync(new URL(`../art/${name}.txt`, import.meta.url), 'utf8');
const FORMS = ['xl', 'wide', 'narrow'].map((form) => ({
  form,
  rest: artText(art(`wordmark-${form}`)),
  hopArt: artText(art(`wordmark-${form}-hop`)),
  patch: hopPatch(form, art(`wordmark-${form}-hop`)),
  letters: LETTERS[form],
}));
const SEEDS = [0, 1, 7, 123456789, 2 ** 31 - 1];
const START = 5000; // the clock does not start at zero in a browser either

const shape = (text) => text.split('\n').map((row) => row.length);
/** Columns of letter k, as spec 6.7 lists them: 0-based, inclusive. */
const SPEC_COLUMNS = { xl: [[32, 43], [46, 57], [60, 71]], wide: [[16, 21], [23, 28], [30, 35]], narrow: [[11, 14], [16, 19], [21, 24]] };

for (const { form, rest, hopArt, patch, letters } of FORMS) {
  test(`${form}: the art files are rectangles, and the hop art differs only in the b columns`, () => {
    assert.equal(new Set(shape(rest)).size, 1, 'every row of the resting art has one length');
    assert.deepEqual(shape(hopArt), shape(rest));
    const restRows = rest.split('\n');
    const hopRows = hopArt.split('\n');
    const inB = (col) => SPEC_COLUMNS[form].some(([from, to]) => col >= from && col <= to);
    let differing = 0;
    restRows.forEach((row, r) => {
      [...row].forEach((char, c) => {
        if (char === hopRows[r][c]) return;
        differing++;
        assert.ok(inB(c) && r < letters.rows, `row ${r} column ${c} differs outside the b's`);
      });
    });
    assert.ok(differing > 0);
    // The shell measures the cell's width as the text's width over the art's columns, so the
    // art's widest line must reach its last column in ink, whatever an engine does with
    // spaces at the end of a line.
    assert.ok(restRows.some((row) => row.at(-1) !== ' '), 'a row of the resting art is inked in its last column');
    // The table the script is built from says the same as the spec's column list.
    assert.deepEqual([0, 1, 2].map((k) => [letters.x + k * letters.pitch, letters.x + k * letters.pitch + letters.width - 1]), SPEC_COLUMNS[form]);
  });

  test(`${form}: with no energy and no assemble the frame is the resting text`, () => {
    for (const path of ['late', 'session', 'reduced']) {
      const hero = create(rest, patch, path, 42);
      assert.equal(hero.busy, false, `${path} starts at rest`);
      assert.equal(hero.frame(START), rest);
      assert.equal(hero.frame(START + 33), rest);
      assert.equal(hero.busy, false);
    }
  });

  test(`${form}: the assemble starts as noise in the wordmark's shape and ends as the resting text, exactly`, () => {
    for (const seed of SEEDS) {
      const hero = create(rest, patch, 'intro', seed);
      assert.equal(hero.busy, true);
      const first = hero.frame(-1);
      assert.equal(hero.frame(START), first, 'the first animation frame shows frame 0 again: the clock starts there');
      assert.notEqual(first, rest);
      assert.deepEqual(shape(first), shape(rest));
      // Frame 0: every cell unresolved. A filled cell shows a glyph, an empty one a space or ░.
      [...rest].forEach((char, i) => {
        if (char === '\n') return assert.equal(first[i], '\n');
        if (char === ' ') assert.ok(first[i] === ' ' || first[i] === '░', `empty cell shows "${first[i]}"`);
        else assert.ok(GLYPHS.includes(first[i]), `filled cell shows "${first[i]}"`);
      });
      // The last cell resolves between 500 and 700 ms, wherever the seed puts it.
      const lastCell = Math.max(...hero.resolve);
      assert.ok(lastCell >= 500 && lastCell < ASSEMBLE_MS);
      let unresolved = Infinity;
      for (let t = 33; t < ASSEMBLE_MS; t += 33) {
        const text = hero.frame(START + t);
        assert.deepEqual(shape(text), shape(rest), `the frame at ${t} ms keeps the shape`);
        assert.equal(hero.busy, t < lastCell, `assembling until the last cell resolves, at ${t} ms`);
        const left = [...text].filter((char, i) => char !== rest[i]).length;
        // An unresolved cell shows its resting character by chance now and then, so the count
        // wobbles with each re-roll: by a few dozen cells, more in the larger form.
        assert.ok(left <= unresolved + Math.max(40, rest.length / 16), 'cells settle, they do not come apart again');
        unresolved = Math.min(unresolved, left);
      }
      for (const t of [ASSEMBLE_MS, ASSEMBLE_MS + 1, ASSEMBLE_MS + 33, 60_000]) {
        assert.equal(hero.frame(START + t), rest, `at ${t} ms the frame is the resting text`);
      }
      assert.equal(hero.busy, false, 'and the loop may stop');
    }
  });

  test(`${form}: the wordmark settles from left to right`, () => {
    const hero = create(rest, patch, 'intro', 3);
    const cols = hero.cols;
    const leftmost = hero.resolve.filter((_, i) => i % cols === 0);
    const rightmost = hero.resolve.filter((_, i) => i % cols === cols - 1);
    assert.ok(Math.min(...leftmost) >= 60 && Math.max(...leftmost) < 260, 'left column: 60 to 260 ms');
    assert.ok(Math.min(...rightmost) >= 500 && Math.max(...rightmost) < ASSEMBLE_MS, 'right column: 500 to 700 ms');
  });

  test(`${form}: the pointer thins the wordmark, the trail heals, and every frame keeps the shape`, () => {
    const hero = create(rest, patch, 'session', 1);
    hero.frame(START);
    // On a filled cell: the first b's first column, second row.
    hero.move((letters.x + 0.5) * hero.cw, 1.5 * hero.ch);
    assert.equal(hero.busy, true);
    const hit = hero.frame(START + 33);
    assert.deepEqual(shape(hit), shape(rest));
    const changed = [...hit].flatMap((char, i) => (char === rest[i] ? [] : [[rest[i], char]]));
    assert.ok(changed.length > 0, 'cells near the pointer change');
    for (const [was, now] of changed) {
      assert.ok(QUARTERS.includes(now), `"${was}" became "${now}", which is not a block of quarters`);
      const lost = QUARTERS.indexOf(was) & ~QUARTERS.indexOf(now);
      const gained = QUARTERS.indexOf(now) & ~QUARTERS.indexOf(was);
      assert.ok(lost > 0 && gained === 0, `"${was}" became "${now}": quarters are taken away, never added`);
    }
    [...rest].forEach((char, i) => char === ' ' && assert.equal(hit[i], ' ', 'empty cells do not change'));
    assert.equal(hit.split('\n')[1][letters.x], '▚', 'under the pointer two quarters stay, never fewer');
    const quarters = (char) => QUARTERS.indexOf(char).toString(2).replaceAll('0', '').length;
    for (const [was, now] of changed) {
      assert.ok(quarters(was) - quarters(now) <= 2, `"${was}" became "${now}": at most two quarters are taken`);
      if (was === '█') assert.ok(quarters(now) >= 2, `"█" became "${now}": a full cell keeps two quarters`);
    }
    let text = hit;
    let t = 33;
    while (hero.busy && t < 5000) text = hero.frame(START + (t += 33));
    assert.equal(text, rest);
    // Energy 1 is below 0.02 after log2(50) half-lives: 677 ms at 120 ms.
    const expected = Math.log2(50) * HALF_LIFE_MS;
    assert.ok(t > expected && t < expected + 100, `the loop ran ${t} ms; energy 1 falls below 0.02 after ${Math.round(expected)} ms`);
  });

  test(`${form}: a tap sends a small ring outwards for ${RIPPLE_MS} ms that takes one quarter and never two, then the wordmark rests`, () => {
    const hero = create(rest, patch, 'session', 1);
    // On the first b, as the pointer test: there is ink all round it.
    hero.tap((letters.x + 0.5) * hero.cw, 1.5 * hero.ch);
    const first = hero.frame(START);
    assert.equal(first.split('\n')[1][letters.x], '▙', 'the ring starts with its first frame, on the cell that was tapped');
    const early = hero.frame(START + 100);
    const later = hero.frame(START + 300);
    assert.notEqual(early, rest);
    assert.notEqual(later, early);
    assert.deepEqual(shape(later), shape(rest));
    for (const frame of [early, later]) {
      [...frame].forEach((char, i) => {
        if (char === rest[i]) return;
        const lost = QUARTERS.indexOf(rest[i]) & ~QUARTERS.indexOf(char);
        assert.ok([1, 2, 4, 8].includes(lost), `"${rest[i]}" became "${char}": a tap takes one quarter of a cell`);
      });
    }
    let t = 300;
    while (hero.busy && t < 5000) hero.frame(START + (t += 33));
    assert.ok(t >= RIPPLE_MS, `the ring itself keeps the loop going for ${RIPPLE_MS} ms`);
    assert.equal(hero.frame(START + t + 33), rest);
  });

  test(`${form}: in a hop each b shows its columns of the hop art for 180 ms, 90 ms apart`, () => {
    const hero = create(rest, patch, 'session', 1);
    assert.equal(hero.hop(), true);
    const restRows = rest.split('\n');
    const hopRows = hopArt.split('\n');
    // [ms into the hop, which letters are up]
    for (const [at, up] of [[0, [0]], [89, [0]], [90, [0, 1]], [179, [0, 1]], [180, [1, 2]], [269, [1, 2]], [270, [2]], [359, [2]]]) {
      const rows = hero.frame(START + at).split('\n');
      assert.equal(hero.busy, true);
      rows.forEach((row, r) => {
        [...row].forEach((char, c) => {
          const letter = SPEC_COLUMNS[form].findIndex(([from, to]) => c >= from && c <= to);
          const expected = up.includes(letter) ? hopRows[r][c] : restRows[r][c];
          assert.equal(char, expected, `${at} ms, row ${r}, column ${c}`);
        });
      });
    }
    assert.equal(hero.frame(START + HOP_MS), rest, 'a hop takes 360 ms in all');
    assert.equal(hero.busy, false);
  });

  test(`${form}: at most ${HOP_CAP} hops in a page view, and a hop that input cancels counts`, () => {
    const hero = create(rest, patch, 'late', 1);
    let now = START;
    const finish = () => {
      while (hero.busy) hero.frame((now += 33));
    };
    assert.equal(hero.hop(), true);
    assert.equal(hero.hop(), false, 'no second hop while one is in progress');
    finish();
    now += 6000;
    assert.equal(hero.hop(), true);
    assert.notEqual(hero.frame((now += 33)), rest, 'the first b is up');
    hero.touch(); // input during the second hop cancels it
    assert.equal(hero.frame((now += 33)), rest, 'and the b is down in the next frame');
    finish();
    now += 6000;
    assert.equal(hero.hop(), true);
    finish();
    assert.equal(hero.hops, HOP_CAP);
    now += 6000;
    assert.equal(hero.hop(), false, 'the fourth does not start');
    assert.equal(hero.frame((now += 33)), rest, 'and nothing moves');
    now += 60_000;
    assert.equal(hero.hop(), false, 'nor any later one');
    assert.equal(hero.busy, false);
    // The wordmark still answers the pointer after the last hop.
    hero.move((letters.x + 0.5) * hero.cw, 1.5 * hero.ch);
    assert.notEqual(hero.frame((now += 33)), rest);
  });

  test(`${form}: sleep ends an assemble for good and puts everything at rest`, () => {
    const hero = create(rest, patch, 'intro', 9);
    hero.frame(START);
    hero.frame(START + 200);
    hero.move(50, 30);
    hero.sleep();
    assert.equal(hero.busy, false);
    assert.equal(hero.frame(START + 233), rest, 'the assemble does not resume');
    assert.equal(hero.busy, false);
  });
}

test('energy takes quarters away as the table of spec 6.5 says, for the pointer and for the ring', () => {
  // One row of the three resting characters and a space, each 20 cells from the next, so one
  // pointer position gives every cell of a kind the same energy.
  const SPEC = [
    // energy, what █ ▀ ▄ and a space become
    [0, '█▀▄ '],
    [0.249, '█▀▄ '],
    [0.251, '▙▘▄ '],
    [0.599, '▙▘▄ '],
    [0.601, '▚▘▗ '],
    [1, '▚▘▗ '],
  ];
  assert.equal(QUARTERS.length, 16);
  [...QUARTERS].forEach((char, bits) => {
    // The string is in the order of the bits: the name of each block says which quarters it has.
    const quarters = { '▘': 8, '▝': 4, '▖': 2, '▗': 1, '▀': 12, '▄': 3, '▌': 10, '▐': 5, '▚': 9, '▞': 6, '▛': 14, '▜': 13, '▙': 11, '▟': 7, '█': 15, ' ': 0 };
    assert.equal(quarters[char], bits, `"${char}" is at ${bits}`);
  });
  for (const { rest } of FORMS) {
    for (const char of rest) assert.ok(char === '\n' || QUARTERS.includes(char), `the art's "${char}" is in the table`);
  }
  const patch = { x: 0, pitch: 0, rows: [], scale: 1 };
  for (const [energy, expected] of SPEC) {
    [...'█▀▄ '].forEach((char, k) => {
      const hero = create(char, patch, 'session', 1);
      hero.frame(START);
      // The cell's centre is at 5, 11. A pointer this far to its right gives it `energy`.
      hero.move(5 + (1 - energy) * POINTER_RADIUS_COLS * hero.cw, 11);
      assert.equal(hero.frame(START + 1), expected[k], `"${char}" at energy ${energy}`);
    });
  }
  // The ring of a tap draws with the same table (spec 6.6). At its start the ring is a point,
  // and on its centre line a cell gets an energy of 0.5: one quarter gone.
  assert.equal(RIPPLE_ENERGY, 0.5);
  const tapped = create('█', patch, 'session', 1);
  tapped.tap(5, 11);
  assert.equal(tapped.frame(START), '▙');
});

test('a hop and a ring start with their first frame, whatever time that frame carries (DL-37)', () => {
  // The shell asks for a hop from a timer and for a ring from an event. The frame that follows
  // may carry a time earlier than theirs, or one much later on a busy machine. Timed from the
  // timer, a hop was over before its first frame, or negative, and was counted without being
  // drawn. The core has one clock now: the frame's.
  const { rest, patch, hopArt } = FORMS[1];
  for (const firstFrame of [0, 3, START, START + 5000]) {
    const hero = create(rest, patch, 'session', 1);
    assert.equal(hero.hop(), true);
    assert.equal(hero.busy, true);
    const up = hero.frame(firstFrame);
    assert.notEqual(up, rest, `first frame at ${firstFrame}: the first b is up`);
    assert.equal(up.split('\n')[0].slice(16, 22), hopArt.split('\n')[0].slice(16, 22));
    assert.equal(hero.busy, true);
    assert.notEqual(hero.frame(firstFrame + HOP_MS - 1), rest, 'and the hop lasts its 360 ms from there');
    assert.equal(hero.frame(firstFrame + HOP_MS), rest);
    assert.equal(hero.busy, false);
    assert.equal(hero.hops, 1);

    const tapped = create(rest, patch, 'session', 1);
    tapped.tap(16.5 * tapped.cw, 1.5 * tapped.ch);
    assert.equal(tapped.frame(firstFrame).split('\n')[1][16], '▙', `first frame at ${firstFrame}: the tapped cell is the first to lose a quarter`);
    assert.equal(tapped.busy, true);
    assert.equal(tapped.frame(firstFrame + RIPPLE_MS + 1000), rest, 'and the ring is over 400 ms and a decay later');
  }
});

test('distances are in columns of the form, doubled in the double-size form, at either cell', () => {
  // One row of full blocks. Which columns does a pointer over column 20 change, and how far
  // has a tap's ring come when it is done?
  const row = '█'.repeat(81);
  const changed = (frame) => [...frame].flatMap((char, column) => (char === '█' ? [] : [column]));
  for (const [scale, cw] of [[1, 10], [2, 10], [2, 15]]) {
    const ch = cw * 2.2;
    const reach = POINTER_RADIUS_COLS * scale;
    const hero = create(row, { x: 0, pitch: 0, rows: [], scale }, 'session', 1);
    hero.cw = cw;
    hero.ch = ch;
    hero.frame(START);
    hero.move(40.5 * cw, ch / 2);
    const columns = changed(hero.frame(START + 1));
    // A quarter goes from an energy of 0.25: within three quarters of the radius.
    const far = Math.floor(reach * 0.75);
    assert.deepEqual([columns[0], columns.at(-1)], [40 - far, 40 + far], `pointer, multiplier ${scale}, cell ${cw} px: columns ${40 - far} to ${40 + far}`);

    const tapped = create(row, { x: 0, pitch: 0, rows: [], scale }, 'session', 1);
    tapped.cw = cw;
    tapped.ch = ch;
    tapped.tap(40.5 * cw, ch / 2);
    tapped.frame(START);
    const ring = changed(tapped.frame(START + RIPPLE_MS));
    // At its end the ring's centre line is RIPPLE_COLS away, and a quarter goes within half
    // its width of that line (energy 0.25 of the 0.5 on the line).
    const out = RIPPLE_COLS * scale;
    const half = (RIPPLE_WIDTH_COLS * scale) / 2;
    assert.deepEqual([ring[0], ring.at(-1)], [40 - out - half, 40 + out + half], `tap, multiplier ${scale}, cell ${cw} px`);
    assert.ok(!ring.includes(40), 'the ring has left its centre');
  }
});

test('the assemble ends on the clock, however few frames the screen gives it', () => {
  // A phone at half the frame rate, a quarter, and an engine that holds frames back for most
  // of a second: the first frame at or after 700 ms is the resting text every time.
  const { rest, patch } = FORMS[0];
  for (const everyMs of [1000 / 120, 1000 / 60, 1000 / 30, 1000 / 15, 100, 250, 699, 1300]) {
    const hero = create(rest, patch, 'intro', 11);
    const lastCell = Math.max(...hero.resolve);
    hero.frame(-1);
    hero.frame(START);
    let t = 0;
    let frames = 1;
    while (t + everyMs < ASSEMBLE_MS) {
      hero.frame(START + (t += everyMs));
      frames++;
      assert.equal(hero.busy, t < lastCell, `assembling until ${Math.round(lastCell)} ms and no longer, a frame every ${Math.round(everyMs)} ms`);
    }
    const last = Math.max(t + everyMs, ASSEMBLE_MS);
    assert.equal(hero.frame(START + last), rest, `at rest at ${Math.round(last)} ms after ${frames} frames`);
    assert.equal(hero.busy, false);
  }
});

test('the late-script branch: a script that ran after the failsafe starts at rest, hops and answers input', () => {
  const { rest, patch } = FORMS[0];
  const intro = create(rest, patch, 'intro', 5);
  const late = create(rest, patch, 'late', 5);
  assert.notEqual(intro.frame(START), rest, 'on time: frame 0 is noise');
  assert.equal(late.frame(START), rest, 'late: the reader already saw the wordmark, so no assemble');
  assert.equal(late.busy, false);
  assert.ok(late.resolve.every((time) => time === 0));
  assert.equal(late.hop(), true, 'idle hops still run');
});

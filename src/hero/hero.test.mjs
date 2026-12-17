// The hero's core, without a browser (DL-23). Times are in ms on a clock the test owns.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ASSEMBLE_MS, create, GLYPHS, HOP_CAP, HOP_MS } from './core.ts';
import { artText, hopPatch, LETTERS } from './patch.ts';

const art = (name) => readFileSync(new URL(`../art/${name}.txt`, import.meta.url), 'utf8');
const FORMS = ['wide', 'narrow'].map((form) => ({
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
const SPEC_COLUMNS = { wide: [[16, 21], [23, 28], [30, 35]], narrow: [[11, 14], [16, 19], [21, 24]] };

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
        assert.ok(left <= unresolved + 40, 'cells settle, they do not come apart again');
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
    const changed = [...hit].filter((char, i) => char !== rest[i]);
    assert.ok(changed.length > 0, 'cells near the pointer change');
    assert.ok(changed.every((char) => '░▒▓'.includes(char)), 'to a lighter block');
    [...rest].forEach((char, i) => char === ' ' && assert.equal(hit[i], ' ', 'empty cells do not change'));
    assert.equal(hit.split('\n')[1][letters.x], '░', 'the cell under the pointer is the lightest');
    let text = hit;
    let t = 33;
    while (hero.busy && t < 5000) text = hero.frame(START + (t += 33));
    assert.equal(text, rest);
    assert.ok(t > 700 && t < 1500, `energy 1 falls below 0.02 in about 1.2 s at a 220 ms half-life, took ${t} ms`);
  });

  test(`${form}: a tap sends a ring outwards for 600 ms, then the wordmark rests`, () => {
    const hero = create(rest, patch, 'session', 1);
    hero.tap(0, 0, START);
    const early = hero.frame(START + 100);
    const later = hero.frame(START + 400);
    assert.notEqual(early, rest);
    assert.notEqual(later, early);
    assert.deepEqual(shape(later), shape(rest));
    let t = 400;
    while (hero.busy && t < 5000) hero.frame(START + (t += 33));
    assert.ok(t >= 600, 'the ring itself keeps the loop going for 600 ms');
    assert.equal(hero.frame(START + t + 33), rest);
  });

  test(`${form}: in a hop each b shows its columns of the hop art for 180 ms, 90 ms apart`, () => {
    const hero = create(rest, patch, 'session', 1);
    assert.equal(hero.hop(START), true);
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
    assert.equal(hero.hop(now), true);
    assert.equal(hero.hop(now + 1), false, 'no second hop while one is in progress');
    finish();
    assert.equal(hero.hop((now += 6000)), true);
    assert.notEqual(hero.frame((now += 33)), rest, 'the first b is up');
    hero.touch(); // input during the second hop cancels it
    assert.equal(hero.frame((now += 33)), rest, 'and the b is down in the next frame');
    finish();
    assert.equal(hero.hop((now += 6000)), true);
    finish();
    assert.equal(hero.hops, HOP_CAP);
    assert.equal(hero.hop((now += 6000)), false, 'the fourth does not start');
    assert.equal(hero.hop((now += 60_000)), false, 'nor any later one');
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

test('the late-script branch: a script that ran after the failsafe starts at rest, hops and answers input', () => {
  const { rest, patch } = FORMS[0];
  const intro = create(rest, patch, 'intro', 5);
  const late = create(rest, patch, 'late', 5);
  assert.notEqual(intro.frame(START), rest, 'on time: frame 0 is noise');
  assert.equal(late.frame(START), rest, 'late: the reader already saw the wordmark, so no assemble');
  assert.equal(late.busy, false);
  assert.ok(late.resolve.every((time) => time === 0));
  assert.equal(late.hop(START + 6000), true, 'idle hops still run');
});

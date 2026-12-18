// Run with `npm test`. The border runs of src/styles/runs.css, read for what they must be in
// themselves: since DL-40 the file is the original, and nothing compares it with another copy.
// A run is one box-drawing character repeated; a box cuts it to its own length with
// `overflow: hidden`, so it has to be longer than the widest thing the site draws.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const css = readFileSync(fileURLToPath(new URL('./runs.css', import.meta.url)), 'utf8');
/** The sheet is 146 columns (spec 1.2). The same is asked of a vertical run, in rows. */
const SHEET_COLUMNS = 146;
const RUNS = { '--run-h': '─', '--run-h-heavy': '━', '--run-h-double': '═', '--run-h-dash': '┄', '--run-v': '│', '--run-v-dash': '┆' };

test('each border run is its one character, repeated further than the sheet is wide', () => {
  const found = Object.fromEntries([...css.matchAll(/(--run-[\w-]+):\s*"((?:[^"\\]|\\.)*)"\s*;/g)].map(([, name, value]) => [name, value]));
  assert.deepEqual(Object.keys(found).sort(), Object.keys(RUNS).sort());
  for (const [name, character] of Object.entries(RUNS)) {
    const vertical = name.startsWith('--run-v');
    // A vertical run is the character and a line break (`\A`), in turn.
    const pieces = vertical ? found[name].split('\\A') : [...found[name]];
    if (vertical) assert.equal(pieces.pop(), '', `${name} ends with a line break`);
    assert.deepEqual([...new Set(pieces)], [character], `${name} holds "${character}" and nothing else`);
    assert.ok(pieces.length > SHEET_COLUMNS, `${name} is ${pieces.length} long, more than the ${SHEET_COLUMNS} columns of the sheet`);
  }
});

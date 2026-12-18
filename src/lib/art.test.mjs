// Run with `npm test`. The art files of the site, read for what they must be in themselves.
// Since DL-40 they are the originals: nothing compares them with another copy, so these tests
// are what notices an editor that trimmed trailing spaces, a checkout with CRLF line endings,
// or a layer of the character that no longer fits the others.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ART = fileURLToPath(new URL('../art/', import.meta.url));
// A quarter block is four sub-cells, and its place in this row says which of them it inks.
const QUARTERS = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█';
const files = readdirSync(ART).filter((name) => name.endsWith('.txt')).sort();
/** The rows of an art file, without the one newline the file ends with. */
const rowsOf = (name) => readFileSync(`${ART}${name}`, 'utf8').slice(0, -1).split('\n');

test('every art file is a rectangle of block characters and spaces that ends with one newline', () => {
  assert.ok(files.length > 0, 'src/art holds art files');
  for (const name of files) {
    const text = readFileSync(`${ART}${name}`, 'utf8');
    assert.ok(!text.includes('\r'), `src/art/${name} has no carriage return (.gitattributes keeps \`*.txt eol=lf\`)`);
    assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'), `src/art/${name} ends with one newline`);
    const rows = rowsOf(name);
    const widths = [...new Set(rows.map((row) => [...row].length))];
    assert.equal(widths.length, 1, `every row of src/art/${name} has the same number of characters, trailing spaces included; found ${widths.join(' and ')}`);
    const strange = [...new Set([...rows.join('')].filter((character) => !QUARTERS.includes(character)))];
    assert.deepEqual(strange, [], `src/art/${name} holds only quarter blocks and spaces`);
  }
});

test('the character: three sizes of nine layers, each size one box, and no quarter of a cell inked by two layers (spec 6.9)', () => {
  const LAYERS = ['shade', 'deep', 'suit', 'mouth', 'hair', 'pale', 'yellow', 'blue', 'line'];
  const boxes = { l: [72, 31], m: [44, 16], s: [30, 13] };
  assert.deepEqual(
    files.filter((name) => name.startsWith('mascot-')),
    Object.keys(boxes).flatMap((size) => LAYERS.map((layer) => `mascot-${size}-${layer}.txt`)).sort(),
  );
  for (const [size, [columns, rowCount]] of Object.entries(boxes)) {
    const inked = Array.from({ length: columns * rowCount }, () => 0);
    for (const layer of LAYERS) {
      const name = `mascot-${size}-${layer}.txt`;
      const rows = rowsOf(name);
      assert.deepEqual([rows.length, [...rows[0]].length], [rowCount, columns], `src/art/${name} is ${columns} x ${rowCount}`);
      [...rows.join('')].forEach((character, cell) => {
        const quarters = QUARTERS.indexOf(character);
        assert.equal(inked[cell] & quarters, 0, `src/art/${name} inks a quarter of cell ${cell % columns}, ${Math.floor(cell / columns)} that a layer under it inks too`);
        inked[cell] |= quarters;
      });
    }
  }
});

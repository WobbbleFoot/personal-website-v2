// Source guard (DL-9): the site's copies of the fonts, the favicon, the art and the border
// runs equal the originals in prototypes/. Run with `npm test`.
//
// When a copy differs, the failed test prints the file, the expected and the actual value and
// the one safe repair. Retire this file with scripts/lib/source-guard.mjs at Phase 3 sign-off.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MASCOT_LAYERS, MASCOT_SIZES } from './lib/build-guard.mjs';
import { COPIES, compareCopy } from './lib/source-guard.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

function sha256(bytes) {
  return createHash('sha256').update(Buffer.from(bytes)).digest('hex');
}

/** Fail with exactly this text and no stack trace, so the repair is the last thing printed. */
function failWith(text) {
  const error = new Error(text);
  error.stack = text;
  throw error;
}

describe('the site copies equal prototypes/', () => {
  for (const copy of COPIES) {
    test(`${copy.site} equals ${copy.original}`, () => {
      const problem = compareCopy(copy, ROOT);
      if (problem !== null) failWith(problem);
    });
  }
});

describe('what the guard prints when a copy differs', () => {
  const root = mkdtempSync(join(tmpdir(), 'wf-source-guard-'));
  after(() => rmSync(root, { recursive: true, force: true }));

  /** Write a file of the small stand-in repo that lives in `root`. */
  function write(path, content) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  const font = { site: 'public/fonts/a.woff2', original: 'prototypes/fonts/a.woff2', by: /** @type {const} */ ('sha256') };
  const art = { site: 'src/art/a.txt', original: 'prototypes/art/a.txt', by: /** @type {const} */ ('text') };
  const ART = '      \n██ ▄█  \n▀█▄▄█▀\n';

  test('equal copies pass, and one trailing newline is ignored', () => {
    write(font.original, Buffer.from([1, 2, 3]));
    write(font.site, Buffer.from([1, 2, 3]));
    write(art.original, ART);
    write(art.site, ART.slice(0, -1));
    assert.equal(compareCopy(font, root), null);
    assert.equal(compareCopy(art, root), null);
  });

  test('two trailing newlines are not one', () => {
    write(art.original, ART);
    write(art.site, `${ART}\n`);
    assert.match(compareCopy(art, root) ?? '', /expected no line 4 \(3 lines\)\n {2}actual {3}line 4 of 4: "" \(0 characters\)/);
  });

  test('a changed font: the file, both sha256 values, the cp command, the rule', () => {
    write(font.original, Buffer.from([1, 2, 3]));
    write(font.site, Buffer.from([1, 2, 4]));
    assert.equal(
      compareCopy(font, root),
      [
        'public/fonts/a.woff2 is not the file in prototypes/fonts/a.woff2.',
        `  expected sha256: ${sha256([1, 2, 3])}`,
        `  actual sha256:   ${sha256([1, 2, 4])}`,
        'The one safe repair is to copy the original into the site:',
        '  cp prototypes/fonts/a.woff2 public/fonts/a.woff2',
        'Never edit prototypes/ to make this pass: until Phase 3 sign-off it is the authority (P13).',
      ].join('\n'),
    );
  });

  test('changed art: the first row that differs, with its spaces shown', () => {
    write(art.original, ART);
    write(art.site, ART.replace('██ ▄█  ', '██ ▄█'));
    assert.equal(
      compareCopy(art, root),
      [
        'src/art/a.txt differs from prototypes/art/a.txt.',
        '  expected line 2 of 3: "██ ▄█  " (7 characters)',
        '  actual   line 2 of 3: "██ ▄█" (5 characters)',
        'The one safe repair is to copy the original into the site:',
        '  cp prototypes/art/a.txt src/art/a.txt',
        'Never edit prototypes/ to make this pass: until Phase 3 sign-off it is the authority (P13).',
      ].join('\n'),
    );
  });

  test('a missing copy says so and gives the same repair', () => {
    write(art.original, ART);
    rmSync(join(root, art.site), { force: true });
    const problem = compareCopy(art, root) ?? '';
    assert.match(problem, /^src\/art\/a\.txt is missing\./);
    assert.match(problem, /actual: {3}no such file/);
    assert.match(problem, /\n {2}cp prototypes\/art\/a\.txt src\/art\/a\.txt\nNever edit prototypes\//);
  });

  test('a missing original is restored from git, never from the site copy', () => {
    write(art.site, ART);
    rmSync(join(root, art.original), { force: true });
    const problem = compareCopy(art, root) ?? '';
    assert.match(problem, /^prototypes\/art\/a\.txt is missing/);
    assert.match(problem, /git restore prototypes\/art\/a\.txt\nNever edit prototypes\//);
    assert.doesNotMatch(problem, /\bcp\b/);
  });

  test('the list is the nine files DL-9 names, the two of the double-size wordmark and the 27 of the character, each compared the way it says', () => {
    assert.deepEqual(
      COPIES.map((copy) => `${copy.by} ${copy.site}`),
      [
        'sha256 public/fonts/jetbrains-mono-wf.woff2',
        'sha256 public/fonts/jetbrains-mono-italic-wf.woff2',
        'sha256 public/favicon.svg',
        'text src/art/wordmark-wide.txt',
        'text src/art/wordmark-narrow.txt',
        'text src/art/wordmark-wide-hop.txt',
        'text src/art/wordmark-narrow-hop.txt',
        'text src/art/wordmark-xl.txt',
        'text src/art/wordmark-xl-hop.txt',
        'text src/art/404.txt',
        ...['l', 'm', 's'].flatMap((size) =>
          ['shade', 'deep', 'suit', 'mouth', 'hair', 'pale', 'yellow', 'blue', 'line'].map((layer) => `text src/art/mascot-${size}-${layer}.txt`),
        ),
        'text src/styles/runs.css',
      ],
    );
    assert.equal(COPIES.length, 38);
  });

  test('the character: a size is one box, and no quarter of a cell is inked by two layers (spec 6.9)', () => {
    // A quarter block is four sub-cells, and its place in this row says which of them it inks.
    const QUARTERS = ' ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█';
    const boxes = { l: [72, 31], m: [44, 16], s: [30, 13] };
    for (const size of MASCOT_SIZES) {
      const [columns, rowCount] = boxes[size];
      const inked = Array.from({ length: columns * rowCount }, () => 0);
      for (const layer of MASCOT_LAYERS) {
        const file = `src/art/mascot-${size}-${layer}.txt`;
        const text = readFileSync(join(ROOT, file), 'utf8');
        assert.ok(text.endsWith('\n') && !text.endsWith('\n\n'), `${file} ends with one newline`);
        const rows = text.slice(0, -1).split('\n');
        assert.deepEqual([rows.length, ...new Set(rows.map((row) => [...row].length))], [rowCount, columns], `${file} is ${columns} x ${rowCount}, trailing spaces included`);
        [...rows.join('')].forEach((character, cell) => {
          const quarters = QUARTERS.indexOf(character);
          assert.notEqual(quarters, -1, `${file} holds "${character}", which is not a quarter block or a space`);
          assert.equal(inked[cell] & quarters, 0, `${file} inks a quarter of cell ${cell % columns}, ${Math.floor(cell / columns)} that a layer under it inks too`);
          inked[cell] |= quarters;
        });
      }
    }
  });

  test('a real file that drifts is caught: a copy of the repo with one space removed', () => {
    const copyRoot = mkdtempSync(join(tmpdir(), 'wf-source-guard-real-'));
    try {
      for (const copy of COPIES) {
        for (const path of [copy.site, copy.original]) {
          mkdirSync(dirname(join(copyRoot, path)), { recursive: true });
          cpSync(join(ROOT, path), join(copyRoot, path));
        }
      }
      const wide = /** @type {typeof COPIES[number]} */ (COPIES.find((copy) => copy.site === 'src/art/wordmark-wide.txt'));
      assert.equal(compareCopy(wide, copyRoot), null);
      // One space short of the art's blank first row, whatever its width is (71 since DL-38).
      const columns = readFileSync(join(ROOT, wide.original), 'utf8').split('\n')[0].length;
      writeFileSync(join(copyRoot, wide.site), `${' '.repeat(columns - 1)}\n`);
      const problem = compareCopy(wide, copyRoot) ?? '';
      assert.match(problem, new RegExp(`expected line 1 of 6: " {${columns}}" \\(${columns} characters\\)`));
      assert.match(problem, new RegExp(`actual {3}line 1 of 1: " {${columns - 1}}" \\(${columns - 1} characters\\)`));
    } finally {
      rmSync(copyRoot, { recursive: true, force: true });
    }
  });
});

// Comparing a copy with its original, for the source guard (DL-9) and the build guard (DL-10):
// by sha256 for binary files, by exact text for art and CSS.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

/** Lines longer than this are shown as a window around the first difference. */
const LONG_LINE = 100;
const WINDOW = 60;

/** The sha256 of a file as hex, or null when there is no such file. */
export function sha256File(file) {
  if (!existsSync(file)) return null;
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

/**
 * The text of an art or CSS file as the guards compare it: exactly one trailing newline is
 * ignored. Nothing else is trimmed; rows keep their trailing spaces.
 */
export function stripOneNewline(text) {
  return text.endsWith('\n') ? text.slice(0, -1) : text;
}

/** The text of a file with one trailing newline removed, or null when there is no such file. */
export function readText(file) {
  return existsSync(file) ? stripOneNewline(readFileSync(file, 'utf8')) : null;
}

function quoteLine(line, at) {
  const chars = [...line];
  if (chars.length <= LONG_LINE) return `${JSON.stringify(line)} (${chars.length} characters)`;
  const from = Math.max(0, at - WINDOW / 2);
  const piece = chars.slice(from, from + WINDOW).join('');
  const before = from > 0 ? '…' : '';
  const after = from + WINDOW < chars.length ? '…' : '';
  return `${before}${JSON.stringify(piece)}${after} (from column ${from + 1}; ${chars.length} characters)`;
}

function firstDifferentColumn(a, b) {
  const x = [...a];
  const y = [...b];
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  return i;
}

/**
 * Where two texts first differ, as two one-line descriptions, or null when they are equal.
 * Lines are quoted as JSON so spaces, tabs and carriage returns can be seen.
 * @param {string} expected
 * @param {string} actual
 * @param {string} [unit]   what a line is called: `row` for art, `line` for CSS
 * @returns {{ expected: string, actual: string } | null}
 */
export function firstDifference(expected, actual, unit = 'line') {
  if (expected === actual) return null;
  const want = expected.split('\n');
  const got = actual.split('\n');
  let i = 0;
  while (i < want.length && i < got.length && want[i] === got[i]) i++;
  const describe = (lines, other) =>
    i < lines.length
      ? `${unit} ${i + 1} of ${lines.length}: ${quoteLine(lines[i], firstDifferentColumn(lines[i], other[i] ?? ''))}`
      : `no ${unit} ${i + 1} (${lines.length} ${unit}s)`;
  return { expected: describe(want, got), actual: describe(got, want) };
}

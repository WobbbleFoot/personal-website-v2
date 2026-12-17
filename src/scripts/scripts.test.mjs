// The two small inline scripts are literal text from the spec (5.5 and 5.6). If the spec's
// code changes, or a file here drifts from it, this says which.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const spec = readFileSync(new URL('../../docs/design/spec.md', import.meta.url), 'utf8');
const inSpec = [...spec.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map((match) => match[1]);

for (const [file, section] of [['intro-session.js', '5.6'], ['reveal.js', '5.5']]) {
  test(`${file} is the script of spec ${section}, character for character`, () => {
    const mine = readFileSync(new URL(`./${file}`, import.meta.url), 'utf8');
    assert.ok(
      inSpec.includes(mine),
      `src/scripts/${file} is not one of the <script> blocks in docs/design/spec.md. Copy the block of section ${section} into the file; do not edit the spec to match.`,
    );
  });
}

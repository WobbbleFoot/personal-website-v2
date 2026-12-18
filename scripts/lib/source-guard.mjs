// Source guard (DL-9). Until Phase 3 sign-off `prototypes/` is the authority for the fonts,
// the favicon, the art and the border runs (P13), and the site's copies must equal it. The
// guard itself is scripts/source-guard.test.mjs, which `npm test` runs.
//
// Retire this file and its test at Phase 3 sign-off, in the change that repoints the build
// guard from prototypes/ to src/.
import { join } from 'node:path';
import { MASCOT_LAYERS, MASCOT_SIZES } from './build-guard.mjs';
import { firstDifference, readText, sha256File } from './compare.mjs';

/** Her 27 art files: `mascot-l-shade.txt` and so on, a size after a size, a layer after a layer. */
export const MASCOT_FILES = MASCOT_SIZES.flatMap((size) => MASCOT_LAYERS.map((layer) => `mascot-${size}-${layer}.txt`));

/**
 * Every copy the site keeps of a prototype file. `by` is how the two are compared: `sha256`
 * for binary files, `text` for exact text with one trailing newline ignored.
 * @type {{ site: string, original: string, by: 'sha256' | 'text' }[]}
 */
export const COPIES = [
  { site: 'public/fonts/jetbrains-mono-wf.woff2', original: 'prototypes/fonts/jetbrains-mono-wf.woff2', by: 'sha256' },
  { site: 'public/fonts/jetbrains-mono-italic-wf.woff2', original: 'prototypes/fonts/jetbrains-mono-italic-wf.woff2', by: 'sha256' },
  { site: 'public/favicon.svg', original: 'prototypes/art/favicon.svg', by: 'sha256' },
  { site: 'src/art/wordmark-wide.txt', original: 'prototypes/art/wordmark-wide.txt', by: 'text' },
  { site: 'src/art/wordmark-narrow.txt', original: 'prototypes/art/wordmark-narrow.txt', by: 'text' },
  { site: 'src/art/wordmark-wide-hop.txt', original: 'prototypes/art/wordmark-wide-hop.txt', by: 'text' },
  { site: 'src/art/wordmark-narrow-hop.txt', original: 'prototypes/art/wordmark-narrow-hop.txt', by: 'text' },
  // The double-size wordmark of the sheet and its hop frame (spec 6.1, UL-28).
  { site: 'src/art/wordmark-xl.txt', original: 'prototypes/art/wordmark-xl.txt', by: 'text' },
  { site: 'src/art/wordmark-xl-hop.txt', original: 'prototypes/art/wordmark-xl-hop.txt', by: 'text' },
  { site: 'src/art/404.txt', original: 'prototypes/art/404.txt', by: 'text' },
  // The character of the home page: three sizes, nine layers each (spec 6.9).
  ...MASCOT_FILES.map((file) => /** @type {const} */ ({ site: `src/art/${file}`, original: `prototypes/art/${file}`, by: 'text' })),
  { site: 'src/styles/runs.css', original: 'prototypes/runs.css', by: 'text' },
];

const NEVER = 'Never edit prototypes/ to make this pass: until Phase 3 sign-off it is the authority (P13).';

function repair(copy) {
  return [
    'The one safe repair is to copy the original into the site:',
    `  cp ${copy.original} ${copy.site}`,
    NEVER,
  ];
}

function originalMissing(copy) {
  return [
    `${copy.original} is missing, so ${copy.site} has nothing to be compared with.`,
    `  expected: the original, as committed`,
    `  actual:   no such file`,
    'Restore it from git; do not rebuild it from the site copy:',
    `  git restore ${copy.original}`,
    NEVER,
  ].join('\n');
}

/**
 * Compare one site copy with its original.
 * @param {{ site: string, original: string, by: 'sha256' | 'text' }} copy   paths from the repo root
 * @param {string} root   the repo root
 * @returns {string | null}   null when the copy equals the original, else the text to show:
 *   the file, the expected and the actual value, the repair, and the rule about prototypes/
 */
export function compareCopy(copy, root) {
  const read = copy.by === 'sha256' ? sha256File : readText;
  const expected = read(join(root, copy.original));
  const actual = read(join(root, copy.site));
  if (expected === null) return originalMissing(copy);
  if (actual === expected) return null;

  const lines = [];
  if (actual === null) {
    lines.push(`${copy.site} is missing. It is the site's copy of ${copy.original}.`);
    lines.push(copy.by === 'sha256' ? `  expected sha256: ${expected}` : '  expected: the text of the original');
    lines.push('  actual:   no such file');
  } else if (copy.by === 'sha256') {
    lines.push(`${copy.site} is not the file in ${copy.original}.`);
    lines.push(`  expected sha256: ${expected}`);
    lines.push(`  actual sha256:   ${actual}`);
  } else {
    const where = /** @type {{ expected: string, actual: string }} */ (firstDifference(expected, actual));
    lines.push(`${copy.site} differs from ${copy.original}.`);
    lines.push(`  expected ${where.expected}`);
    lines.push(`  actual   ${where.actual}`);
  }
  return [...lines, ...repair(copy)].join('\n');
}

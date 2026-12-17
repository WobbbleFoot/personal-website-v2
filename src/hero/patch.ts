// Build time only: the part of a hop frame the hero script has to carry. The hop art differs
// from the resting art in the columns of the three b's and nowhere else, and the three raised
// b's are the same glyph (hero.test.mjs proves both against the art files). So the script
// holds the columns of one raised b as strings and takes everything else from the page.
import type { Patch } from './core.ts';

/** Where the three b's are, from spec 6.7: first column, columns from one b to the next, width, rows. */
export const LETTERS = {
  wide: { x: 16, pitch: 7, width: 6, rows: 6 },
  narrow: { x: 11, pitch: 5, width: 4, rows: 4 },
} as const;

export type Form = keyof typeof LETTERS;

/** The art file's text without its one trailing newline. */
export const artText = (file: string) => file.replace(/\n$/, '');

/** The rows of the first raised b, cut from the hop frame. */
export function hopPatch(form: Form, hopArt: string): Patch {
  const { x, pitch, width, rows } = LETTERS[form];
  return {
    x,
    pitch,
    rows: artText(hopArt).split('\n').slice(0, rows).map((row) => row.slice(x, x + width)),
  };
}

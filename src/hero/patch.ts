// Build time only: what the hero script has to carry of each form. The hop art differs from
// the resting art in the columns of the three b's and nowhere else, and the three raised b's
// are the same glyph (hero.test.mjs proves both against the art files). So the script holds
// the columns of one raised b as strings and takes everything else from the page. With them
// goes the form's multiplier for distances (spec 6.3).
import type { Patch } from './core.ts';

/**
 * Where the three b's are, from spec 6.7: first column, columns from one b to the next, width,
 * rows. `scale` is how large a pixel of the form is against the other forms': distances are
 * in columns and doubled in the double-size form (spec 6.3, 6.5, 6.6).
 */
export const LETTERS = {
  xl: { x: 32, pitch: 14, width: 12, rows: 11, scale: 2 },
  wide: { x: 16, pitch: 7, width: 6, rows: 6, scale: 1 },
  narrow: { x: 11, pitch: 5, width: 4, rows: 4, scale: 1 },
} as const;

export type Form = keyof typeof LETTERS;

/** The art file's text without its one trailing newline. */
export const artText = (file: string) => file.replace(/\n$/, '');

/** The rows of the first raised b, cut from the hop frame. */
export function hopPatch(form: Form, hopArt: string): Patch {
  const { x, pitch, width, rows, scale } = LETTERS[form];
  return {
    x,
    pitch,
    scale,
    rows: artText(hopArt).split('\n').slice(0, rows).map((row) => row.slice(x, x + width)),
  };
}

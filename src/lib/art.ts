// The block art, exactly as in the text files: every row keeps its trailing spaces, and the
// wide and double-size wordmarks keep their blank first row. The files end with one newline,
// which is not art.
import notFound from '../art/404.txt?raw';
import narrow from '../art/wordmark-narrow.txt?raw';
import wide from '../art/wordmark-wide.txt?raw';
import xl from '../art/wordmark-xl.txt?raw';

const rows = (file: string) => file.replace(/\n$/, '');

export const art = {
  'wordmark-xl': rows(xl),
  'wordmark-wide': rows(wide),
  'wordmark-narrow': rows(narrow),
  '404': rows(notFound),
} as const;

export type ArtName = keyof typeof art;

// The character of the home page (spec 6.9): three sizes, each drawn in nine layers of one
// colour, one text file a layer.
const layerFiles = import.meta.glob<string>('../art/mascot-*.txt', { query: '?raw', import: 'default', eager: true });

/** Her sizes, in the order they come in the page. */
export const MASCOT_SIZES = ['l', 'm', 's'] as const;
/** Her layers, bottom to top. No quarter of a cell is inked by two, and the order is kept all the same. */
export const MASCOT_LAYERS = ['shade', 'deep', 'suit', 'mouth', 'hair', 'pale', 'yellow', 'blue', 'line'] as const;

export type MascotSize = (typeof MASCOT_SIZES)[number];
export type MascotLayer = (typeof MASCOT_LAYERS)[number];

/**
 * The nine layers of each size. The layers of a size lie on one another in one box, so they
 * must all have the same rows and columns: a file that does not stops the build.
 */
export const mascot = MASCOT_SIZES.map((size) => {
  const layers = MASCOT_LAYERS.map((layer) => {
    const file = layerFiles[`../art/mascot-${size}-${layer}.txt`];
    if (file === undefined) throw new Error(`src/art/mascot-${size}-${layer}.txt is missing.`);
    return { layer, text: rows(file) };
  });
  const shape = (text: string) => text.split('\n').map((row) => [...row].length).join(',');
  const odd = layers.find(({ text }) => shape(text) !== shape(layers[0].text));
  if (odd) throw new Error(`src/art/mascot-${size}-${odd.layer}.txt does not have the rows and columns of mascot-${size}-${layers[0].layer}.txt.`);
  return { size, layers };
});

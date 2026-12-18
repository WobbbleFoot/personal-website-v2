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

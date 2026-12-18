// Build step for the hero script (spec 6.3): bundles shell.ts and core.ts into one minified
// classic script and offers it to pages as the text of `virtual:hero-script`. The page inlines
// that text; nothing is fetched. Also used by the size test.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { hopPatch } from './patch.ts';

const ID = 'virtual:hero-script';
const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const SOURCES = ['./shell.ts', './core.ts', './patch.ts', '../art/wordmark-xl-hop.txt', '../art/wordmark-wide-hop.txt', '../art/wordmark-narrow-hop.txt'].map(here);

/** The hero script as one string: an immediately invoked function, no imports, no exports. */
export async function buildHeroScript() {
  const hopArt = (form) => readFileSync(here(`../art/wordmark-${form}-hop.txt`), 'utf8');
  const bundle = await rolldown({
    input: here('./shell.ts'),
    logLevel: 'warn',
    transform: {
      define: {
        __HOP_XL__: JSON.stringify(hopPatch('xl', hopArt('xl'))),
        __HOP_WIDE__: JSON.stringify(hopPatch('wide', hopArt('wide'))),
        __HOP_NARROW__: JSON.stringify(hopPatch('narrow', hopArt('narrow'))),
      },
    },
  });
  try {
    const { output } = await bundle.generate({ format: 'iife', minify: true });
    if (output.length !== 1) throw new Error(`the hero script must be one file, got ${output.length}`);
    const code = output[0].code.trim();
    // It is written into a <script> element as it is.
    if (code.includes('</script')) throw new Error('the hero script contains "</script", which would end its own element');
    return code;
  } finally {
    await bundle.close();
  }
}

/** @returns {import('vite').Plugin} */
export function heroScript() {
  return {
    name: 'wf-hero-script',
    resolveId(id) {
      if (id === ID) return `\0${ID}`;
    },
    async load(id) {
      if (id !== `\0${ID}`) return;
      for (const file of SOURCES) this.addWatchFile(file);
      return `export default ${JSON.stringify(await buildHeroScript())};`;
    },
  };
}

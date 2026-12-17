/// <reference path="../.astro/types.d.ts" />

// The hero script, bundled and minified by src/hero/plugin.mjs, as text to inline (spec 6.3).
declare module 'virtual:hero-script' {
  const code: string;
  export default code;
}

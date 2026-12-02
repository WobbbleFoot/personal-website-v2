# Phase 4: Playground & personality

**Goal:** the part people send to friends. A small set of original interactive ASCII programs, and
secrets for people who poke around.

**Leads:** UI Lead (driver: concepts, art, feel). Dev Lead (program API extensions, input, perf).
Research Lead (idea pool, technique references).

## Playground
- `/play` lists the programs. `/play/[program]` gives each one a full-bleed canvas, a title, a
  one-line description, controls, and keys (`←/→` to switch programs, `space` to pause, `r` to
  reseed).
- At least 4 **original** programs. Concepts are picked by UI Lead from the Research idea pool,
  then approved by Master. None may recreate an ertdfgcvb or ascii.rest piece.
- Each program declares its fps cap, an input map, a reduced-motion still, and a text description.
- Programs are code-split. Only the active one loads.

## Easter eggs (hidden, never in the way)
- Konami code → a secret program (fandom-themed, e.g. a bass-and-amp ASCII bit).
- Console greeting for devs who open DevTools.
- A rare loader quip, a 404 joke, and `?mode=` URL toggles (e.g. a CRT scanline overlay).
- Anything copyrighted (character art, logos) is not used. References are by wink, not by
  reproduction.

## Sound (opt-in)
- A toggle in the status line, off by default, remembered in `localStorage`.
- WebAudio synthesized bleeps (loader tick, nav hover, program events). The module is lazy-loaded
  only when sound is turned on.
- Sound never plays before a user gesture. Volume is low by default.

## Exit criteria
- [ ] ≥ 4 programs pass perf (fps cap held, pause offscreen) and have reduced-motion stills
- [ ] Eggs work and don't affect normal navigation
- [ ] Sound module adds 0 KB until enabled
- [ ] `/design-review` and micro-interaction polish pass

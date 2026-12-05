# Wayfarer · procedural worlds

**[Play Lantern Vale](https://rnaud.github.io/lantern-run-feel-lab/)** — a connected island with a world map, three villages, six house interiors and three five-room shrines. Explore, light braziers, push stones onto sockets, extend bridges, find three shrine relics and return to your home bell.

All five main demo pages now use the same world system with different seeds and terrain presets:

| Page | World |
| --- | --- |
| [Home](https://rnaud.github.io/lantern-run-feel-lab/) | Lantern Vale |
| [Lab](https://rnaud.github.io/lantern-run-feel-lab/lab/) | The Far Fields |
| [Rooms](https://rnaud.github.io/lantern-run-feel-lab/rooms/) | Hearthwood |
| [Dungeon](https://rnaud.github.io/lantern-run-feel-lab/dungeon/) | Rainbell Isles |
| [Conservatory](https://rnaud.github.io/lantern-run-feel-lab/conservatory/) | The Fivefold Wilds |

**[Read the visual quality review](https://rnaud.github.io/lantern-run-feel-lab/world/quality/)** for original/before/after views and a candid comparison. Terrain revision 2 fixes grass overlays, replaces detached cliff strips with stair-accessed terraces, and constrains bridges to real crossings. The original still has richer landmark and spatial variety.

The default **Zelda original art** renderer uses color tiles and sprites extracted from the supplied Link’s Awakening DX reference. Select **Procedural art** above the game to compare exactly the same layout, camera, collisions, player position and progression. Switching art does not regenerate or reset anything. The selected renderer is included in the share URL. These are generated worlds using reference graphics, not the original game's maps, mechanics or emulator.

Use arrows/WASD to move, Space/X or the on-screen A button to interact, M for the atlas, R to reset an unsolved stone puzzle, and Escape to pause. Face a building's front doorway to enter. Touch controls prevent text selection and release on cancellation. Journeys save locally by world and seed; no account is required.

The earlier controlled A/B games and room studies remain at each page's `classic.html`. Their simulations and rating keys are preserved. See [archived experiments](ARCHIVE.md); the world adventure does not replace those controlled tests as evidence of a skill's effect.

## Code and validation

The site is static HTML, CSS and JavaScript; no install or build step. Serve this directory with `python3 -m http.server 8765 --bind 127.0.0.1` and open `http://127.0.0.1:8765/`.

[World files, design constraints and tests](world/README.md) explain the generator, state machine, renderers and browser checks. `node world/test.mjs` exercises 250 generated worlds and complete progression routes. `node world/test-browser.mjs` exercises the actual keyboard/touch UI through an isolated Chrome DevTools endpoint (`CDP_URL`, default port 9337) and a local server (`WORLD_URL`, default port 8765).

The generator has a small, explicit vocabulary: three shrines reuse two required puzzle families and an optional water gallery. Automated completion proves routes and state transitions, not that a first-time player understands or enjoys them. Native iOS Safari and human preference remain untested.

Original Zelda graphics belong to Nintendo; they are credited reference assets, not procedurally authored assets. [Asset provenance, extraction coverage and adaptations](world/reference/README.md). No ROM is included.

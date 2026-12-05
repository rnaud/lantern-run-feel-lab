# Wayfarer · procedural worlds

**[Play Lantern Vale](https://rnaud.github.io/lantern-run-feel-lab/)** — a seeded world with a map, two to four villages, enterable houses and three branching shrines. Explore, light braziers, push stones onto sockets, extend bridges, find three shrine relics and return to your home bell.

All five main demo pages now use the same world system with different default seeds. The same seed produces the same geography on every page:

| Page | World |
| --- | --- |
| [Home](https://rnaud.github.io/lantern-run-feel-lab/) | Lantern Vale |
| [Lab](https://rnaud.github.io/lantern-run-feel-lab/lab/) | The Far Fields |
| [Rooms](https://rnaud.github.io/lantern-run-feel-lab/rooms/) | Hearthwood |
| [Dungeon](https://rnaud.github.io/lantern-run-feel-lab/dungeon/) | Rainbell Isles |
| [Conservatory](https://rnaud.github.io/lantern-run-feel-lab/conservatory/) | The Fivefold Wilds |

**[Compare eight generated worlds](https://rnaud.github.io/lantern-run-feel-lab/world/seeds/)**, or enter your own seed. Revision 4 adds meadow, woodland, wetland, desert and coastal biomes within each world. Coastlines, rivers/lakes/straits, settlement relationships, routes and dungeon branches vary by seed. Preview the same world before and after shrine restoration in the gallery. [Research and generation rules](world/generation.md) explain the approach. The [previous terrain review](https://rnaud.github.io/lantern-run-feel-lab/world/quality/) remains a historical visual comparison.

The default **Zelda original art** renderer uses color tiles and sprites extracted from the supplied Link’s Awakening DX reference. Select **Procedural art** above the game to compare exactly the same layout, camera, collisions, player position and progression. Switching art does not regenerate or reset anything. The selected renderer is included in the share URL. These are generated worlds using reference graphics, not the original game's maps, mechanics or emulator.

Use arrows/WASD to move, Space/X or the on-screen A button to interact, Z or on-screen B to swing the sword, M for the atlas, R to reset an unsolved stone puzzle, H for consumable homeward travel, and Escape to pause. Walk up into a building’s front doorway to enter. Pushed blocks slide alongside the player at the corrected original-scale walking pace. Tall grass covers Link’s lower body; Octoroks and Moblins roam outside settlements and fire original rock/arrow sprites. Sword attacks show the original directional body and blade poses. Touch controls prevent text selection and release on cancellation. Optional chests grant trail boots, reed sandals or homeward seeds. Restoring shrines changes their regions and wakes free return waystones. Action cuts grass and lifts/throws pots; optional footsteps follow the surface. Journeys save locally by world and seed; no account is required.

The earlier controlled A/B games and room studies remain at each page's `classic.html`. Their simulations and rating keys are preserved. See [archived experiments](ARCHIVE.md); the world adventure does not replace those controlled tests as evidence of a skill's effect.

## Code and validation

The site is static HTML, CSS and JavaScript; no install or build step. Serve this directory with `python3 -m http.server 8765 --bind 127.0.0.1` and open `http://127.0.0.1:8765/`.

[World files, design constraints and tests](world/README.md) explain the generator, state machine, renderers and browser checks. `node world/test.mjs` exercises 250 generated worlds and complete progression routes. `node world/test-living.mjs` checks 100 worlds for regional rewards, restoration, travel and persistent tactile actions. `node world/test-quality.mjs` checks terrain and assembly invariants; `node world/test-diversity.mjs` measures 1,000 seeds and tests relative placement and reward dependencies. `node world/test-browser.mjs` exercises the actual keyboard/touch UI through an isolated Chrome DevTools endpoint (`CDP_URL`, default port 9337) and a local server (`WORLD_URL`, default port 8765).

The generator has a small, explicit vocabulary: three shrines reuse two required puzzle families and an optional water gallery. Automated completion proves routes and state transitions, not that a first-time player understands or enjoys them. Native iOS Safari and human preference remain untested.

Original Zelda graphics belong to Nintendo; they are credited reference assets, not procedurally authored assets. [Asset provenance, extraction coverage and adaptations](world/reference/README.md). No ROM is included.

# Wayfarer · The Folded Vale

**[Play Lantern Vale](https://rnaud.github.io/lantern-run-feel-lab/)** — a compact, seed-generated 4×4-screen region with continuous movement, a feather that lets you jump gaps, a shrine counterweight puzzle, useful return shortcuts, and encounters composed around cover and open approaches.

Find the feather in the Wind Garden, jump to High Bell Shrine, take its relic and ring the home bell. An optional hidden orchard grants an extra heart. Open the atlas to see the complete region, or use **Compare eight seeds** below the game to compare layouts.

All five main pages run the same region system with different default seeds: [Lantern Vale](https://rnaud.github.io/lantern-run-feel-lab/), [The Far Fields](https://rnaud.github.io/lantern-run-feel-lab/lab/), [Hearthwood](https://rnaud.github.io/lantern-run-feel-lab/rooms/), [Rainbell Isles](https://rnaud.github.io/lantern-run-feel-lab/dungeon/), and [The Fivefold Wilds](https://rnaud.github.io/lantern-run-feel-lab/conservatory/). The same seed gives the same region and shares saved progress across those pages.

Arrows/WASD move; **Z / B** swings the sword; **X / Space / A** interacts; **C** jumps after finding the feather; **M** opens the atlas; **R** resets the shrine stone; Escape pauses. Walk through front doorways to enter buildings. Touch controls prevent text selection and cancel held input when interrupted.

[Region files, design and evidence](region/README.md) · [Full atlas](region/screenshots/atlas.png) · [Seed gallery](region/screenshots/seed-gallery.png)

The static site needs no build: serve the repository root with `python3 -m http.server 8765 --bind 127.0.0.1`. Run `node region/test-generation.mjs`, `node region/test-controller.mjs` and `node region/test-encounters.mjs`; the browser test uses a dedicated Chrome DevTools endpoint. Validation covers 200 seeded layouts, ten controller-driven complete journeys, and an actual keyboard/touch browser playthrough. Human preference and native iOS Safari still need playtesting.

## Previous larger worlds

The earlier 80×64-tile worlds, their three-shrine adventure, restoration, equipment, pot interactions and procedural/original art comparison remain at **[Previous large worlds](https://rnaud.github.io/lantern-run-feel-lab/world/legacy.html)**. Existing `wayfarer-4` saves are preserved. The compact region uses a separate `region-1` save namespace. The [older seed gallery](world/seeds/) opens those original layouts; [world documentation](world/README.md) covers their implementation and tests.

The controlled A/B games and room studies remain at each page’s `classic.html`; see [archived experiments](ARCHIVE.md). The new adventure is not a controlled test proving a skill’s effect.

Original Zelda graphics belong to Nintendo and are credited reference assets, not procedurally authored assets. [Asset provenance](world/reference/README.md) · [Sword, grass and enemy source study](world/action-study.md). No ROM is included.

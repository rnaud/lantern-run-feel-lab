# The Manyfold Isle

[Play](https://rnaud.github.io/lantern-run-feel-lab/) · [Compare every environment with its source](https://rnaud.github.io/lantern-run-feel-lab/island/quality/) · [Coverage and source study](biome-study.md)

Every seed contains 24 outdoor environment families, spread over **256 screens: 16×16 screens, or 160×128 logical tiles**, plus nine dungeon visual themes and three cave environments. This is an original procedural island using native reference graphics. Its layout is generated; it does not assemble copies of the original screens.

The overworld now matches the original map’s dimensions. Tile and screen sizes
are unchanged; the extra 160 screens contain generated terrain, routes and
encounters. The 24 geographic regions span the full map, with larger settlements,
forests, watersheds, shores and mountain plateaus. This matches the footprint,
not the original authored layout or its amount of unique content.

Old 96-screen journeys migrate automatically. Equipment, currency, dungeon
completion and resident relationships persist; claimed treasures are matched to
their new counterparts by purpose and biome. Outdoor discovery, cut vegetation
and defeated outdoor enemies reset for the new geography. An old surface
position returns to Hearthside; unchanged interior positions support explicit
resume. The original save is also kept locally under its key plus
`:layout-1-backup`, when browser storage permits.

Adventure pages now **start in Hearthside by default on every launch**, including
when loading an existing journey. Equipment, money, opened treasures, quests and
resident relationships are retained. Pending rewards can still be acknowledged.
An explicit `?start=resume` link restores the saved position; the focused vault
entry is `vault/?start=entrance`. Explicit biome survey links keep their survey
location. Combat-only modes retain their own arenas.

Find the feather in the forest, flippers in the waterfall temple, and the relic in the summit shrine. The shrine requires a jump and a sliding counterweight. Bring the relic to the home bell. All other region routes stay open for exploration; equipment adds water access and pit crossings. Caves connect elevations, villages offer rest, and chests contain persistent rewards.

[New: Rupee Rush survival mode](../survival/) · [Equipment coverage and remaining logic gaps](logic-audit.md)

[New: Tideglass Vault](../vault/) · [Procedural asset atelier](../atelier/) · [Journey and fidelity review](journey-quality.md)

[Village life: eight residents, routines and relationships](village-life.md).
Talk to Ada in the Hearthside inn to begin the bread-delivery errand. The residents
use the existing extracted NPC sprites and original palettes; their procedural
homes, activities and dialogue respond to your journey.

## Controls

WASD or arrows move. **J/Z** swings the sword, **K/X/Space** interacts, **L/C** jumps, **I/V** uses the equipped tool, **O** opens the equipment pack, **Q/E** cycles tools, **M** opens the atlas, **R** resets the shrine stone, and Escape pauses. Walk into doorways to enter with a movement-locked fade to black. Hold and release J/Z to charge a spin attack. Explore dungeon chests for all 13 item categories and three equipment upgrades; the pack lists locations. Village inns sell ammunition refills. Flippers let you walk straight into deep water. Rapids carry swimmers downstream; steer toward a bank. Quicksand pulls toward its center; keep moving or jump. Lava and chasms require a safe landing.

Touch controls retain selection, context-menu and interrupted-input guards. Browser touch emulation is tested; physical iOS Safari remains a device playtest.

## Main files

| File | Responsibility |
| --- | --- |
| `biomes.mjs` | Complete outdoor catalog, geographic bands, source contexts, design rules, interior themes. |
| `generate.mjs` | Seeded region widths and neighbors, shared screen routes, terrain masses, complete assemblies, landmarks, interiors, treasure and encounters. |
| `vault.mjs` | Eleven-room mission graph, layouts, gates, item lesson, encounters, shortcut and persistent completion. |
| `destinations.mjs` | Named biome destinations, safe roadside signs, legal reward stances and compatible encounter pairs. |
| `residents.mjs` | Village cast, households, reachable local routines, player reactions, dialogue, persistent errand and save migration. |
| `resident-art.mjs`, `reference/residents.*` | Existing extracted NPC frames and palettes, conversation panel, provenance and sprite contact sheet. |
| `common-enemies.mjs` | Twelve source-informed movement/attack profiles with separate warnings, commitment and recovery. |
| `../atelier/` | Editable procedural art recipes, palette/shape controls, renderer adapter and export UI. |
| `drainage.mjs` | Connects waterfall basin → rapids → lake → bay around solid footprints; preserves road crossings as bridges. |
| `physics.mjs` | Continuous movement, jumping, wading/swimming, currents, quicksand, cactus contact, sliding blocks, entrances and cave passages. |
| `equipment.mjs`, `weapons.mjs`, `weapon-art.mjs` | Item ownership, ammunition, active tools, projectile state and visible effects. |
| `transitions.mjs` | Fade-out, black-room swap, fade-in and input ownership. |
| `combat.mjs` | Existing native sword phases, bush cutting, native roster sprites, twelve refined common profiles, indoor room activation, grouped pressure, hit response, death effects and drops. |
| `save-layout.mjs` | Reconstructs the previous 96-screen layout for semantic save migration; separates campaign progress from changed terrain. |
| `model.mjs`, `interactions.mjs` | Save validation, inventory, progression and once-only chest rewards with acknowledgment. |
| `art.mjs` | Context-owned native color tiles and assemblies, reward sprites, swimming occlusion and map labels. |
| `render-core.mjs` | Terrain cache, depth order, camera, actors, effects and atlas drawing. |
| `app.mjs`, `style.css`, `index.html` | Controls, play/pause, accessible UI, map, seed comparison, save/load and responsive layout. |
| `reference/` | Extracted native tiles, 59 reference backgrounds, capture ledger and verified reward sprites. No ROM. |
| `quality/` | Live side-by-side comparison; two generated outdoor views per family, source scene, interiors and eight seeds. |
| `test-*.mjs`, `*-results.json` | Generation, watershed, traversal, interaction and browser evidence. |

All five main demos share this runtime and the same seed produces the same island. `island-1` saves are separate from the earlier `region-1` and `wayfarer-4` saves. [The previous compact adventure](../region/) and [earlier large worlds](../world/legacy.html) remain available. Survey links from the comparison page supply both traversal items and use their own save keys.

## Validation

Run from the repository root:

```sh
node island/test-biomes.mjs
node island/test-layout-migration.mjs
node island/test-residents.mjs
python3 -m http.server 8765 --bind 127.0.0.1
# With an isolated Chrome DevTools endpoint already running:
CDP_URL=http://127.0.0.1:9339 node island/test-browser.mjs
CDP_URL=http://127.0.0.1:9339 node island/test-interaction-browser.mjs
CDP_URL=http://127.0.0.1:9339 node island/test-biome-browser.mjs
CDP_URL=http://127.0.0.1:9339 SITE_URL=http://127.0.0.1:8765/ node island/test-world16-browser.mjs
CDP_URL=http://127.0.0.1:9339 node island/capture.mjs
```

Run browser tests sequentially; they share a tab. Generation tests check 100 seeds, every screen center, every environment, chest approaches, building entrances, continuous drainage, equipment and cave transitions. The full keyboard test completes the adventure with encounters active; focused interaction tests use validated prepared saves. Screenshots use the actual renderer and require visual review. Passing these checks establishes coverage and tested behavior, not equality with the original game's authored pacing or fun.

### Seed-generated world artwork

In **Mini Pixel Art · seeded world**, AnticPan’s M-P1 generates standalone props, residents, enemies, hero poses, weapons, items and sprite effects. Terrain, water, shorelines, foreground grass, tile assemblies and floor decorations use the original renderer. The island seed and asset identity determine the image. The game fits generated frames to their gameplay positions and keeps drawing movement, combat indicators and HUD text normally.

The game starts with built-in artwork and replaces assets as inference completes. New assets are requested when the renderer encounters them. The first run downloads the model and ONNX Runtime Web. A worker runs inference locally and the browser caches generated frames for the most recent seed when storage permits. The island defaults to seeded world art for new and returning players. Choosing another mode in the island’s Artwork menu saves an island-specific preference. An explicit art query parameter overrides the saved choice at startup.

> These notes describe the archived procedural-art experiments. [Play the new worlds](../README.md); [open this earlier demo](classic.html).

# The Fivefold Conservatory

[Explore the public showcase](https://rnaud.github.io/lantern-run-feel-lab/conservatory/classic.html).

Fifteen connected rooms exhibit the entire **current original Rainbell material and sprite set**. Five palette districts run north–south, with lateral connections making a network of loops. Each northern/middle room has a focal composition: garden arcade, pillar court, root passage, lily crossing, harbor, archive, or quiet watchers. The southern collection rooms intentionally repeat a common material arrangement so their palettes can be compared directly. The foundry adds a stone/socket treasury.

Find one pigment in each southern collection, then ring the bell in Lavender Belfry. You can keep exploring afterward. This is a peaceful exhibition: the watcher eyes respond to your position but cause no damage. A seed changes material detail, not room geometry. Progress lasts for the current page session; regenerating or reloading starts fresh.

## What is covered—and what is not

| Current generator | Coverage in the world |
| --- | --- |
| Five indexed material grammars | Floor, wall, hedge, water, roots |
| Sixteen atlas entries | Four floors, three walls, hedge, pillar, three water frames, roots, grate, door, path |
| Five authored palette groups | Garden, stone, root, water, bell; each separates ground, masonry, foliage, water, wood and path colors |
| Tile/palette combinations | All 80 present, counting the three water frames across time; these are not 80 independent designs |
| Eighteen code-drawn sprite types | Hero, amber, skiff, stone, socket, lantern, chest, hearth, bell, sign, keeper, spring, moth, fern, urn, lily, eye, mossling |

We have **not** procedurally recreated every extracted original texture. The reference study extracted 247 active graphics blocks containing 25,324 stored 8×8 tile instances, including sprites, UI, scenes, photos and repeated patterns. Only a small set of material principles informed this independently authored generator. There is no one-to-one mapping or coverage percentage between extracted graphics and our five material grammars. No extracted pixels or ROM data are loaded by the showcase.

`dungeon/palettes.mjs`, `dungeon/materials.mjs` and `dungeon/tiles.mjs` remain the single source of art. Ground and masonry colors vary by district, while plants, wood, metal and water retain material-specific palettes. The inspector displays these separate color rows. These are original color assignments, not a complete reconstruction of the source game’s tile-to-palette mapping. This showcase adds compositions and interactions, not additional material families. Most shapes are stable code-drawn rules; seeds vary floor clusters. The full 16×16 tiles are built on 8×8 subdivisions. The showcase uses a 256×192 canvas and is not hardware emulation.

## Controls and ways to explore

- Arrows / WASD move. Space / X / touch A interacts with the cell you face. Walk into the foundry stone to push it; R or the foundry’s Reset button restores its starting position while preserving earned progress.
- M or Atlas opens all fifteen room previews. Click a room to visit, or use the room selector. These gallery shortcuts are optional; every room has a normal walking route.
- I or Inspect shows the current atlas and names the ground beneath you and the object/tile in front. A white square marks the inspected cell.
- Escape pauses; M closes an open atlas. Pause and atlas views stop game input.
- Touch controls use the shared iOS selection/callout guards. Notes and the seed input retain native editing. Reduced-motion mode stops ambient animation and snaps walking poses.

## Files

- `world.mjs`: explicit room contracts, authored masses, connected door graph, collision, interactions and coverage audit.
- `render.mjs`: common art imports, tile composition, object depth order, ambient motion and inspection highlight.
- `app.mjs`: input, touch release, step timing, responsive integer canvas sizing, atlas UI and seed handling.
- `index.html`, `style.css`: playable exhibition and honest scope description.
- `route-tools.mjs`: test-only walking route finder and full tour, without teleporting or state edits.
- `test.mjs`, `test-results.json`: all-room completion, art coverage, foundry puzzle, root/hearth return states and occupied arrival recovery.
- `test-browser.mjs`, `browser-results.json`, `screenshots/`: real keyboard tour, gallery/inspect controls, mobile touch, pause and reduced motion.

## Validation

Run `node conservatory/test.mjs` from the site root. With the usual local server on port 8765 and an isolated Chrome debugging endpoint on 9337, run `node conservatory/test-browser.mjs`. The browser tour uses 394 real keyboard inputs to reach all fifteen rooms, collect five pigments and ring the bell. Simulation repeats the route with three material seeds and tests the optional foundry/root interactions separately.

The coverage audit counts every palette/tile entry placed in the rooms, including water frames displayed over time. It does not prove the original game's graphics are reproduced, that every possible state is recoverable without Reset, or that players will find the rooms readable or fun. Browser testing is desktop Chrome with emulated mobile touch; native iPhone Safari remains untested.

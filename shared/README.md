> These notes describe the archived procedural-art experiments. [Play the new worlds](../README.md); the old entry pages are now named `classic.html`.

# Shared Rainbell art

## Touch controls

Every demo also loads `controls.css` and `controls.mjs`. Game buttons and play surfaces disable text selection, iOS touch callouts and native dragging. Movement buttons use `touch-action: none`; ordinary buttons retain normal taps. Context menus, pointer cancellation and page hiding clear held inputs so a system gesture cannot leave movement repeating. Notes, seed fields and ordinary page links keep their native editing and selection behavior.

`node shared/test-controls.mjs` checks all five pages with mobile-emulated touch: long holds, release, interrupted input, selection/menu prevention, and editable text. `control-test-results.json` records the results. These are desktop Chrome checks; native Safari callouts still require a physical iPhone/iPad check.

## Art sources

Every demo uses the same original source pixels, not a separate imitation or downloaded game assets:

- `../dungeon/palettes.mjs`: material-specific ground, masonry, foliage, water, wood, metal, clay and path colors. Room themes combine several palettes; foliage no longer inherits purple or gray masonry colors.
- `../dungeon/tiles.mjs`: palettes, 16×16 environment atlas, hero, creatures and props. Amber and a skiff extend the set for the other games. Existing Rainbell sprite defaults are preserved.
- `../dungeon/materials.mjs`: seeded four-index floor, wall, foliage, root and animated-water generators.
- `art.mjs`: bounded atlas/sprite caches, nearest-neighbor drawing, clipped tile fields and platform surfaces. Actors are anchored at their feet; collision geometry stays in each simulation.

| Demo | Shared art |
| --- | --- |
| Lantern Run, both builds | Hero with lantern, moth lights, hearth checkpoints, bell beacon, stone platforms and ferns |
| Courier, all three comparisons | Same hero and world; the animation comparison retains distance-driven steps, stance contacts, lean and squash/stretch |
| Bell & blade, impact and audio comparisons | Hero, enlarged keeper sentinel, stone weapon and floor; attack warning, guard, hit pose and recovery cues remain |
| Tide circuit | Animated water, hedge island, lily buoys and a matching skiff |
| Little convoy | Five lantern heroes, socket docks, sign destination and shared floor tiles |
| Waking garden | Hero, ferns, sockets, hearths, spring landmark and bell arch |
| Room Workshop, all four roles | Seeded floor/wall/water tiles, hero, amber, stone, socket, gate, watcher eyes, lamps and ferns |

Room Workshop draws 16-pixel cells at 4× into an 832×704 backing canvas. Responsive CSS can scale that image to the available viewport. Side-view demos retain their existing world coordinates and use 2×–7× sprites; intentional body deformation and boat rotation can move pixels off the integer grid. The animation trial draws support boots in world space so body lean does not drag planted contacts.

## Comparison records

New runs identify the art as `rainbell-material-color-1`. Little Experiments is now `feel-lab-2.2-color`, with local key `little-feel-lab-color-v1`. Lantern Run uses `lantern-feel-ab-color-v1` and export version 2. Previous vector and muted-pixel records (`little-feel-lab-v2`, `lantern-feel-ab-v1`, `little-feel-lab-pixel-v1`, `lantern-feel-ab-pixel-v1`) are left untouched. Fresh mappings and ratings apply to the new presentation. The lab analyzer accepts the current study revision; keep older exports separate.

Both sides of each A/B comparison share this renderer and art. Documented animation, feedback and wayfinding differences still depend on the selected experiment. Art changes do not establish that players prefer either version.

## Validation

Run the existing engine, lab core/analysis, room and dungeon/material checks. Browser checks at the repository root, `lab/` and `rooms/` exercise both labels, all eight studies, all four room solutions, persistent state, pause and mobile touch. Screenshots beside those checks show the current art. Browser audio is muted; these checks do not establish listening quality, physical-device performance or player preference.

`node shared/test-render.mjs` uses the same isolated local server/Chrome setup as the browser checks. It compares 26 shared sprite frames pixel-for-pixel with their source, checks identical initial A/B presentation for movement/camera/audio, and samples 112 visible stance contacts during a short run. `render-review.json` records the results; `screenshots/` contains contact and combat-pose strips for visual review.

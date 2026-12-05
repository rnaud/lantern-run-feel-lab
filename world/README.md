# Seeded worlds and an art comparison

This is the previous larger-world engine, now available at [legacy.html](legacy.html). Its saves and features remain intact. The main pages run the [compact region experiment](../region/README.md).

Each seed generates an 80×64 world with two to four villages, two enterable houses per village, and three shrines containing five to seven rooms each. All five main demo pages share the engine; the same seed means the same geography. A seed changes the geographic family and its continuous parameters, landmark relationships, routes, vegetation and dungeon arrangement. The world atlas and shrine chart show the actual generated spaces.

[Compare seeds](seeds/) · [Research, generation rules and limits](generation.md)

## Main files

| File | Contents |
| --- | --- |
| `seed.mjs` | Stable hashing and deterministic named random streams. |
| `plan.mjs` | Four geography families, coast/channel/lake parameters, water-distance field, dry-footprint candidate search and relative landmark placement. |
| `routes.mjs` | Heap-based weighted pathfinding, spanning connections, alternative roads and atomic straight bridges between two banks. |
| `generate.mjs` | Settlement/terrace assemblies, reserved approaches, biome-aware terrain dressing, puzzle arrangements, main/optional dungeon branches and reciprocal exits. |
| `encounters.mjs`, `combat.mjs` | Seeded roaming encounters, fixed 60 Hz sword/enemy/projectile simulation, damage, deflection and safe recovery. |
| `action-data.mjs` | Generated directional sword bounds from the captured original blade sprites. |
| `biomes.mjs` | Seeded regional territories, terrain/vegetation kits, restoration habitats and exploration reward placement. |
| `audio.mjs` | Bounded surface footsteps and short action cues; optional audio also has visual feedback. |
| `terrain.mjs` | Shore joins and original grass-overlay quarter selection. |
| `motion.mjs` | Shared player/block slides, faster outdoor boots, slower carrying and reactive wildlife interpolation; presentation stays separate from grid collision and saves. |
| `game.mjs` | Pure state transitions, collision, pushing, gates, rewards, dialogue, return shortcuts and save validation. |
| `art.mjs` | Procedural drawing plus shared camera, depth order, cached terrain, effects, HUD and atlas. |
| `reference-art.mjs`, `reference/` | Curated original color graphics, palette contexts, native assemblies and asset provenance. Vertical bridges rotate the existing span tile. |
| `app.mjs`, `style.css` | Keyboard/touch input, queued turns, art switch, map, seed URLs, versioned saves, pause, audio, responsive layout and selection guards. |
| `metrics.mjs` | Structural descriptors; not a quality or fun score. |
| `seeds/` | Live comparison of eight seeds, custom seed generation, map and play-size previews. |
| `route-tools.mjs` | Test-only pathfinding, state-aware stone solver and complete adventure route, including optional branches. |
| `test-motion.mjs`, `test-feel-browser.mjs` | Walk-in entrances, exit safety, synchronized player/block movement, frame-rate checks and real rendered frame sequences. |
| `test-combat.mjs`, `test-action-browser.mjs`, `test-action-render.mjs` | Shore neighborhoods, combat timing/collision, original poses, real keyboard enemy defeat, native grass foreground and touch sword input. |
| `test-save-input-browser.mjs` | Previous-release save migration and held movement resuming after a sword swing. |
| `test-living.mjs`, `test-living-browser.mjs` | 100-world reward/restoration checks plus real inventory, grass, pot, wading, return travel and offline surface audio checks. |
| `test.mjs` | 250 deterministic worlds, entry reachability, complete progression, recovery and negative cases. |
| `test-quality.mjs` | 250-world road clearance, terrace ownership, bridge geometry, ground variation and sign-access checks. |
| `test-diversity.mjs` | 1,000-seed structural range, relative placement, cross-page consistency and bridge reward dependency. |
| `test-reference.mjs` | Reference graphics coverage and visible open/closed/lit states. |
| `browser-tools.mjs`, `test-browser.mjs` | Real keyboard/touch browser checks, renderer invariance, reload, all entry points and screenshots. |
| `test-gallery.mjs` | Live seed-gallery maps, custom generation, play links and responsive layout. |
| `quality/`, `capture-quality.mjs` | Frozen terrain-revision-2 comparison. Capture only against its historical generator versions. |

## Run and verify

No dependencies or build step. Serve this directory with `python3 -m http.server 8765 --bind 127.0.0.1`.

From the repository root:

```sh
node world/test.mjs
node world/test-motion.mjs
node world/test-combat.mjs
node world/test-living.mjs
node world/test-quality.mjs
node world/test-diversity.mjs
```

For browser checks, launch isolated Chrome with remote debugging, then run `test-browser.mjs`, `test-feel-browser.mjs`, `test-living-browser.mjs`, `test-action-browser.mjs`, `test-action-render.mjs`, `test-save-input-browser.mjs`, `test-reference.mjs` and `test-gallery.mjs` sequentially. `CDP_URL` selects the browser endpoint (default port 9337); `WORLD_URL` selects the game. Legacy interaction scripts default to `http://127.0.0.1:8765/world/legacy.html`; atlas/reference scripts use the repository root on port 8765. The browser test clears world saves in that test profile; use a dedicated profile. Desktop and mobile emulation are covered; native iOS Safari is not.

## Art, saves and limits

Original Zelda graphics are the default; procedural art is an alternate renderer. Switching art leaves the generated world, camera rules, collision and progression intact. Some roles use adapted source assemblies: instrument sprites represent relics, switches control bridges, and one-cell portals crop the original two-cell doorway. See [asset provenance](reference/README.md). No ROM is included.

Saves use `wayfarer:wayfarer-4:<preset>:<seed>`. Older version keys and archived A/B study ratings remain untouched. Runtime imports and asset requests use `combat-5`; bump all together on a runtime release.

The generator has a finite mission and building vocabulary. Three relics, two required puzzle families, optional bridge rewards and optional side caches support a small exploration prototype. Successful completion proves a route through the sampled worlds, not newcomer readability or fun. The [research and limitations](generation.md) identify the next design work.

Walking up into a front doorway enters houses and shrines automatically. Side walls remain solid. Ordinary steps and pushed blocks interpolate together over 16/60 seconds (about 267 ms); collision stays on whole tiles. Socket feedback lands at the end of the slide. Reset, room changes, maps and pause clean up transient movement. Revision 4 changes regional terrain and inventory, so revision-3 journeys remain stored under their old keys rather than being loaded into a different world.

## Living regions and exploration

Each world contains meadow, woodland, wetland, desert and coastal terrain. Shrine territories use warped nearest-site regions; a shore band follows the water mask, and the home region remains open meadow. Density, ground materials, props, shrine palette and optional activities follow the biome. This is a compact authored adventure grammar, not a climate simulation or the full original game's biome catalogue.

- **Useful rewards:** house chests grant trail boots (about 213 ms outdoor steps versus 267 ms normally). Water-gallery chests grant reed sandals to cross shallow garden water. Later gear duplicates and optional caches give consumable homeward seeds; H or the Homeward button spends one to return home. Deep water stays blocked.
- **Restoration:** a relic makes woodland glades bloom, drains its flooded gardens, or fills dry springs. Regional flowers return, woodland colors brighten, wildlife becomes less skittish and keeper dialogue acknowledges progress. Each shrine's awakened waystone provides a free return to its nearest village. The gallery's toggle previews these states without changing a saved journey.
- **Tactile actions:** face tall grass and use Action to cut it permanently. Face a pot to lift it, then Action to throw it; carrying slows movement and prevents block pushing until thrown. Nearby wildlife moves on player steps. Optional sound distinguishes grass, sand, water, wood and stone. Cut, carry and inventory state persist across reloads.

Mandatory routes do not require optional travel gear. A flooded cache offers two valid solutions: find sandals or restore its region. Forest and desert caches remain accessible before restoration; their regional changes are visual rewards plus return travel, not new mandatory gates.

## Sword, enemies, shores and original pacing

Z or the on-screen B button always swings the sword. A/Space/X retains contextual interaction and swings when cutting grass or facing empty ground. An attack has three original poses lasting 3, 3 and 8 simulation ticks; movement resumes after the committed swing. Grass cuts at the forward contact pose. Holding a movement direction through the attack resumes walking; brief movement presses during hurt recovery are buffered. Pots must be thrown before drawing the sword.

Seeded Octoroks and Moblins use original animated sprites, stones and arrows, with the disassembly's shared walk/pause/face/fire sequence adapted to this world. They roam at .5 native pixels/tick, projectiles move at 2 pixels/tick, and the game simulates 60 ticks/s independently of rendering. Villages and entrances are protected, distant enemies sleep, patrols stay near their homes and projectiles are bounded. Sword hits recoil/flash enemies, one swing hits each target at most once, and blades can deflect projectiles. Six half-hearts, one second of damage protection and returning home with progression intact are this prototype's balance/recovery rules.

The old 135 ms tile step was roughly twice original Link's ordinary pace. A debug runtime trace measured 16 native pixels over 16 original frames; the new nominal speed is 60 pixels/s, with gait tied to distance. Tall grass uses the original lower-body foreground sprite pair and reduces speed to 75%, matching the inspected ground-status branch. The browser still has grid-based player collision and four-directional movement, not the original continuous subpixel controller.

Water shorelines now use the native water-bank kit on land, composed by quarter from cardinal and diagonal neighbors. The previous map selected dry cliff objects on water; some diagonal IDs referenced unrelated graphics. Both inward bays and outward headlands are covered, with genuine shrine terrace cliffs kept separate. [Before/after corner fixtures](screenshots/shore-corners-before-after.png) · [Directional sword frames from real keyboard input](screenshots/sword-four-directions.png).

Revision-4 terrain and progression are preserved. Earlier saves gain full health and an empty defeated-enemy list on load; defeated enemies and health subsequently persist. Enemy patrol positions and transient attacks/projectiles reset on reload. [Source trace and adaptations](action-study.md).

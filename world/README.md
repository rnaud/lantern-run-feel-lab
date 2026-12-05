# Generated worlds and an art comparison

Each seed creates one continuous 60×48-tile island, three villages with two enterable houses each, and three five-room shrines. The same shared engine powers all five main demo pages. A world atlas marks buildings and player position; shrine maps show the actual connected room graph.

The design starts with destinations and connected roads, reserves their approaches, then places terrain and building assemblies. Trees occupy staggered coherent patches. Grass uses connected light-ground, lush and tall-grass fields; the reference renderer retains the original CGB grass overlay IDs. Every cliff face belongs to a grove-backed terrace with stairs. Roads reserve future house yards and village props, target stair aprons, prefer land, and cross water in short straight spans with two banks. Shoreline selection includes diagonal joins; one-cell water notches are resolved before routing. Outdoor camera boundaries do not add walls. Indoor rooms have explicit roles: safe threshold, light puzzle, push puzzle, optional bridge/chest gallery, reward and return shortcut. Puzzle state survives leaving, returning and reloading. A reset recovers a badly pushed stone.

## Main files

| File | Contents |
| --- | --- |
| `terrain.mjs` | Shared material-neighborhood rules, shoreline joins and original grass-overlay quarter selection. |
| `generate.mjs` | Seeded terrain, connected roads and shared crossings, settlement assemblies, room layouts, object footprints, reciprocal exits and five presets. |
| `game.mjs` | Pure state transitions, collision, pushing, gates, rewards, dialogue, return shortcuts, objectives and save validation. |
| `art.mjs` | Procedural tile/object drawing plus shared camera, depth order, cached terrain, effects, HUD and atlas. Accepts either art renderer without changing simulation. |
| `reference-art.mjs` | Curated original Zelda tile/sprite mappings, matching color contexts, native-size assemblies, directional hero frames and animated water/flowers. |
| `reference/` | Color tile atlas, actor atlas and context/provenance metadata. See its README for the distinction between extracted candidates and used assets. |
| `app.mjs` | Keyboard/touch input, 135ms grid steps with interpolation, bounded queued turns, art switch, map, seed URLs, local saves, pause, optional sound and read-only diagnostics. |
| `style.css` | Responsive page, integer-scaled game canvas, atlas, controls and selection guards. |
| `route-tools.mjs` | Test-only pathfinding, state-aware push solver and complete adventure route. Never loaded by the player app. |
| `test-quality.mjs` | Multi-seed terrace ownership, stair access, bridge geometry, river continuity, grass variation and fork-sign reachability. |
| `quality/`, `capture-quality.mjs` | Original/before/after visual review, native scene views, coordinates and source provenance. |
| `test.mjs` | 250 seeded worlds, connectivity, full progression, recovery and negative cases. Results in `test-results.json`. |
| `test-reference.mjs` | Reference coverage and visible open/closed/lit state checks in all three dungeon palettes. Results in `reference-results.json`. |
| `browser-tools.mjs`, `test-browser.mjs` | Actual browser keyboard/touch checks, art-toggle invariance, reload, all entry points, responsive layouts and screenshots. Results in `browser-results.json`. |

## Art comparison

Original Zelda art is the default. The procedural renderer remains available above the game. A switch replaces only the renderer and its terrain cache. It leaves the world object, state, camera rules, input and save data alone. URL `art=reference` or `art=procedural` selects presentation; `seed` fixes layout.

The reference art includes original palettes and multi-tile trees, roofs, house furniture, dungeon walls, props and actors. Some semantic roles use the closest source asset: the pet is a fox, bridge controls use switches, and shrine relics use instrument sprites. Our doors crop the inner halves of the original two-cell door macros to fit the existing one-cell collision. The 3×4 shrine facade is newly assembled from original facade tiles. These adaptations are documented so art and layout can be judged separately without claiming a pixel-identical recreation of the original game's assembly rules.

## Validation and limits

Run `node world/test.mjs` from the repository root. For UI checks, run the local server and isolated Chrome with remote debugging on port 9337, then `node world/test-browser.mjs` and `node world/test-reference.mjs`. The browser test clears only this demo's world saves in that test profile. Do not use a browser profile containing journeys you want to keep.

The 250-seed sample has 250 distinct overworld geometries and all 10 possible five-node shrine path shapes in the current grammar. It proves routes through all shrine puzzles and the final bell in that sample. The browser test completes the default seed’s full journey and enters a house in each of the other four worlds. Desktop and mobile-emulated views are inspected; native iOS Safari is not covered.

This is a small exploration prototype, not an unlimited dungeon generator. Shrine puzzles share a few templates. Long roads and repeated settlements remain visible layout hypotheses for human playtesting; terrain revision 2 makes their ground and elevation relationships more coherent. The art comparison does not establish which renderer players prefer, nor does automated completion establish fun. Local saves use `wayfarer:wayfarer-2:<preset>:<seed>`; archived A/B study ratings stay separate.

Terrain revision 2 changes geometry and starts a separate journey for each seed. Old revision-1 saves remain in local storage and are not loaded into incompatible terrain. The original art/procedural art switch still preserves state within the same revision. The source art is shared, but the original world remains the stronger reference for distinctive places; see the [visual quality review](quality/).

Runtime imports and atlas requests carry the same `terrain-2b` release key. Bump that key together when publishing runtime changes so cached modules cannot mix old geometry with a new renderer.

`capture-quality.mjs --before` requires a server running the earlier `8bee21c` commit (set `QUALITY_URL`); it rejects the wrong generator version. The committed before captures are frozen evidence. Run without `--before` against the current local server for revised views.

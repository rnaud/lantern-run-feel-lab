# A seed changes the journey

[Compare eight worlds, or enter your own seed](seeds/) · [Play](../)

Revision 4 builds on the terrain-first generator introduced in revision 3, which replaced the old fixed island, river and six anchor regions with a terrain-first placement system. The same seed now creates the same geography from any demo entry point. Original art remains the default so differences in layout can be judged using a consistent visual vocabulary.

## From intent to tiles

1. **Choose a world character.** Riverlands, lake country, deep woodland or straits. Each has continuous seeded parameters: coastline deformation, channel direction and bend, lake positions and radii, and field coverage. Regional biomes then determine vegetation density. These are generative families, not four saved maps.
2. **Find sites in that terrain.** Two to four villages and three shrines need complete dry footprints. A settlement cannot erase a lake to make room. After assembly, a collision flood fill checks every building approach and requires the frontier shrine to take at least eight more walking steps than the introductory shrine; the introductory walk is capped at 65 steps. These prototype tuning values are not universal design rules. Sites need separation, settlements prefer a relationship to water, the introductory shrine is near home, and the frontier is farther away. Failed proposals cause a deterministic retry, bounded at 256 attempts. There is no fallback to the old fixed anchors.
3. **Connect real approaches.** Reserve building yards, props and terraces before planning roads. A spanning tree establishes connectivity. Additional routes prefer new ground and need at least 12 new road cells. Bridges are atomic bank-to-bank connections: straight, at most seven wet cells, in either orientation. The route solver cannot turn or intersect another bridge while on water.
4. **Assemble readable places.** Houses have front paths and interiors. Shrines have a grove, an upper terrace, one coherent cliff face and stairs. Ground patches and trees are placed after routes and cannot block them. Terrain materials still use the original color overlays and diagonal shore joins.
5. **Generate a mission and its rooms.** A threshold leads through light and stone challenges, an optional water reward, and a relic with a return shortcut. Challenge order, room-map directions, stone axis, room enclosure, water-bridge axis and zero to two optional side chambers vary per shrine. Branches attach before the first gate or after both challenges, so they cannot bypass progression.
6. **Validate the actual game.** Tests traverse collision geometry, solve pushed stones using game state, collect rewards, return home and ring the bell. The water-gallery reward is now surrounded by water; it really requires its switch. The browser test uses actual keyboard events and checks mobile controls.

The generator uses separate named random streams for geography, roads, assemblies, surfaces and each dungeon. Changing decorative sampling need not move the towns. The version is part of the save namespace because changing the generator changes what a saved coordinate means.

## Regions that change how the world plays

Five biomes coexist within each generated world. Shrine sites anchor forest, wetland and desert regions, with the closest-to-water shrine assigned wetland. A home-centered meadow competes with those territories; low-frequency boundary warping avoids rigid straight divisions. A coastal band follows the actual land/water mask. Tree density and ground materials follow those regions; sand areas use grouped dune marks and quieter sand rather than independent tile noise. The region assignment is deterministic and is independent of the selected demo page.

Each shrine also owns one three-by-three habitat with a reserved walking ring and connection toward an existing road. Its sign communicates the change: sleeping glade to flowers, flooded garden to dry ground, or dry spring to water. All three habitats must fit before a world is accepted. The wetland chest is surrounded by shallow water and requires either wading gear or restoration; the other caches are accessible immediately. Restoration never floods a mandatory road. Flowers, woodland colors, wildlife reactions, dialogue and a free return waystone reinforce the regional state.

Optional rewards expand traversal: faster outdoor movement, shallow-water access and consumable returns home. Required puzzle gates remain independent of these abilities. Reward state is explicit and saved; a repeat visit cannot grant the same chest reward twice. A later chest offering already-owned gear grants a homeward seed instead.

The biome reference is the original disassembly's [named regional palette table](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/palettes/tables.asm), including forest, shore, desert, swamp and mountain contexts. Our inference is to give regions consistent visual and interaction vocabularies. The original is authored; this does not imply that it used our procedural regions, ecological rules or restoration system. Mountains and the complete original regional catalogue are not implemented here.

## Research behind these decisions

- **Constructive Generation Methods for Dungeons and Levels**, Shaker, Liapis, Togelius, Lopes and Bidarra: [author-hosted chapter](https://antoniosliapis.com/articles/pcgbook_dungeons.php). The discussion of mission, graph and shape grammars supports separating action dependencies from physical layout. Here that becomes a protected challenge sequence with optional reward branches, followed by room geometry.
- **Polygonal Map Generation for Games**, Amit Patel: [author’s article](https://theory.stanford.edu/~amitp/game-programming/polygon-map-generation/). Its geography layers and game-oriented terrain constraints inform the separation of water/land, sites and routes. Our small tile generator uses masks and distance fields rather than its polygon mesh or hydrology simulation.
- **WaveFunctionCollapse**, Maxim Gumin: [original implementation and explanation](https://github.com/mxgmn/WaveFunctionCollapse). Local pattern compatibility is useful for coherent tiles. Our design inference is that it cannot replace an explicit mission, placement and route layer: a plausible-looking neighborhood does not establish an accessible reward or a meaningful village–shrine relationship. We retain explicit material joins rather than adding WFC here.
- **Analyzing the Expressive Range of a Level Generator**, Gillian Smith and Jim Whitehead (2010): [paper](https://www.pcgworkshop.com/archive/smith2010analyzing.pdf). This motivates measuring the variety of outcomes rather than just the number of different outputs. We record relative landmark distances, landmasses, water share, trees, roads, room counts and side branches.

These are adaptations for this prototype, not claims that a cited algorithm or the original game uses our exact rules.

## Evidence

See [structural range results](diversity-results.json), [complete-route results](test-results.json), [terrain checks](quality-results.json), [browser results](browser-results.json), [gallery checks](gallery-results.json), [100-world living-region checks](living-results.json) and [living-region browser checks](living-browser-results.json). The seed gallery is generated live using the same modules as the game; it is not a set of curated screenshots.

The 1,000-seed range sample covers all four characters, two to four villages, one/two/four substantial landmasses, 28–47% water, 47–230 trees, 15–21 shrine rooms and zero to six side chambers. All 1,000 have different sorted pairwise landmark distances, a descriptor invariant to translation and quarter-turn rotation/reflection. The dungeon grammar produced 50 distinct map arrangements. A separate 250-world sample completes every adventure, including optional caches and bridge rewards, and checks every building approach, road, terrace and sign. Finite sampling is not a proof for every possible seed.

## What would improve it next?

More authored **place and encounter grammars**, not more independent tile noise. The current kit still repeats two-house plazas, grove terraces, lantern puzzles and stone puzzles. A fishing village should have different activities and approaches from a forest refuge; a flooded shrine should ask different questions from a weight-and-counterweight shrine. New mechanics need teaching, readable dependencies and recovery rules before being added to the generator.

Human playtests should compare navigation errors, moments of recognition, dull travel stretches and which seeds people want to revisit. Completion and structural variety do not prove fun. The original game's individually composed places remain a stronger reference for purposeful detail and distinctive identity.

## Compatibility

This release uses `wayfarer-4` saves and `living-4` runtime cache keys. Older journeys remain in storage under their old version; they are not loaded into changed terrain. Original/procedural art switching still preserves the exact world and state within this version. The [terrain revision 2 review](quality/) remains a historical original/before/after comparison, not screenshots of this generator.

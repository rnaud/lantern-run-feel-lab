# Environment coverage and source interpretation

The original game does not define a single canonical “biome” enum. This catalog covers its named outdoor regions and their materially distinct compositions. Closely related places share a family while retaining their landmarks; dungeon interiors and cave tilesets are tracked separately. Every generated seed includes all 24 outdoor entries below.

| Environment | Native reference room | Encoded composition / behavior |
| --- | --- | --- |
| Turtle Rock | `00` | Rocky upper shelf, cloud void, stair access and cave entrance. |
| Western Tal Tal Mountains | `04` | Complete elevated platforms, suspension bridges, cave shortcut. |
| Mount Tamaranch | `06` | Egg silhouette, summit platform, shrine crossing and relic. |
| Eastern Tal Tal Mountains | `0E` | Stone tower, rocky platform and bridge approach. |
| Tal Tal Heights | `20` | Grassy foothills and owned cliff terraces with stair openings. |
| Waterfall / Manbo's Pond family | `2B` | Cliff-framed falling water, collecting basin, temple and flippers. |
| Mysterious Woods | `40` | Dense complete canopy groups, branching routes and a quiet item clearing. |
| Goponga Swamp | `22` | Predominantly shallow water, clustered reeds and lily pads, slower wading. |
| Koholint Prairie | `54` | Open mixed grass, broad lush patches and sparse obstacles. |
| Tabahl Wasteland | `56` | Whole dead-tree assemblies, gravel patches and dirt; rock grotto. |
| Cemetery | `77` | Aligned graves with walking space, quiet encounters and a Color Dungeon entrance. |
| Rapids Ride | `2E` | Connected current channel, bridges and exit banks; downstream swimmer motion. |
| Mabe Village | `A1` | Enterable houses, dry arrival courts, common routes and a home bell. |
| Ukuku Prairie | `95` | Grassland connections, vegetation patches and a cave entrance. |
| Pothole Field | `C6` | Bushes and jumpable holes off protected routes. |
| Kanalet Castle | `69` | Moat, masonry entrance, dry grounds and bridge crossings. |
| Ancient Ruins / Face Shrine | `AC` | Paired stone monuments, courtyard and temple approach. |
| Lakes / reservoirs | `81` | Connected deep water, banks, crossings, swimming and a water cave. |
| Tail Cave lowlands | `93` | Tall grass, trees and the transition between settlement and coast. |
| Signpost Maze | `D4` | Ordered sign trail, bush groups and off-route pits. |
| Toronbo Shores | `F2` | Continuous sand, native palm assemblies and a single broad waterline. |
| Martha's Bay | `D9` | Inlet, grassy banks, bridges, temple entrance and watershed outlet. |
| Animal Village | `CC` | Distinct native settlement palette, houses, paving and shared green. |
| Yarna Desert | `CE` | Continuous sand, cactus groups and a complete converging quicksand basin. |

Interior reference contexts cover Tail Cave, Bottle Grotto, Key Cavern, Angler's Tunnel, Catfish's Maw, Face Shrine, Eagle's Tower, Turtle Rock, the Color Dungeon, and cave maps `0A`, `11`, `1F`. Seeded pool/pillar arrangements retain clear entrances and chest approaches. The summit counterweight layout stays fixed so its pushing stance and reset remain reliable. These are generated room studies, not full dungeon campaigns.

## Evidence

The pinned primary source is [LADX-Disassembly, commit 2a5c2c0](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03). The source's [room constants](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/constants/rooms.asm), [outdoor placements](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/rooms/overworld_b.asm), [object physics](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/objects/physics.asm), and [assembly macros](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/overworld_macros.asm) distinguish materials and whole structures. The [original-map overview](https://zeldacentral.com/games/links-awakening/maps/) helped cross-check named-region coverage; implementation decisions use the local source and native captures.

`reference/biomes.json` records 59 stable native background captures, ROM hash, source revision, RAM patches, active palettes, object grids and exact observed render cells. These are debug room reloads, not a normal-play route or a survey of every story state. Three reconstructed cells needed their exact observed background substituted. The atlas also includes previously verified dungeon contexts. Capturing a tileset does not make every unused numeric object a valid assembly; the generator uses an explicit kit.

The new flippers and rupee reward sprites use `ChestItemSpriteTable` (`94/15` and `A6/15`) and their shared VRAM bytes are checked against the supplied ROM. Native source assets remain native assets, not procedural artwork. No ROM or emulator save is distributed.

## Adaptations and limits

The region grammar, seeded watershed, fixed-tick movement, current strength, quicksand pull/recovery and cave links are new implementations informed by the source. They are not binary ports of the original engine. The inherited sword phases, effects and verified enemy graphics retain their earlier source studies. Combat currently uses Moblins and Octoroks; biome-specific bosses, the complete enemy roster, rafting, all original quest scripts, and each dungeon's special puzzles are outside this environment implementation.

The procedural island is more regular than the hand-authored original: it uses geological bands, seeded district widths and a screen graph. Seeds change extents, adjacency, paths, vegetation and interior arrangements within those constraints. Full environment coverage does not imply that its pacing and composition equal the original. The comparison page exposes that distinction for playtesting.

## Rules made reusable

- Define coverage before generation; assert that each required environment exists in every seed.
- Give each family a palette context, terrain grammar, assemblies, traversal behavior and reference scene.
- Connect the watershed and route network; a current must lead somewhere and a bridge must preserve a crossing.
- Reserve whole landmarks and their arrival spaces before secondary placement; repair terrain around them.
- Use complete trees, cliffs and hazards. A quicksand quadrant is part of a basin, not a decorative sand variant.
- Keep collision, rendering and state aligned: equipment gates water, cut bushes remain cut, hazards restore a safe position, and rewards persist exactly once.
- Test every screen and entrance, then inspect full maps and native-sized scenes. Reachability alone cannot judge composition.

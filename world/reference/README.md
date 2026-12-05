# Original Zelda reference graphics

These are original color pixels from the user-supplied English v1.2 **The Legend of Zelda: Link’s Awakening DX** reference, used at the user's request to separate art quality from generated-world design. Original graphics belong to Nintendo. They are not original procedural artwork, and the source disassembly's availability does not change that attribution. No ROM, save state or emulator is shipped here.

Source analysis: [zladx/LADX-Disassembly](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03), commit `2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03`. The local rebuilt ROM was verified byte-for-byte against the supplied file, SHA-256 `5dee5816ed9b46cfc4a2d94f275e555dd3c5080eca00ded975a41a881a6d4c06`.

## Files and coverage

- `tiles.png`: 5,461 unique 16×16 color tile candidates, stored in 32 columns. Reconstructed from 100 runtime room contexts, original object tables, active VRAM banks, flips and CGB palettes.
- `sprites.png`: 164 sprite records in 32×32 atlas slots. Metadata gives actual native dimensions. Includes runtime actors, walking hero frames and three original dungeon instruments.
- `atlas.json`: room contexts, 256 object lookups per context, observed cells, palettes, entity records, hero directions, animation frames and source hashes.

The capture checks cover 8,000 actual screen cells. All 8,000 object-table reconstructions now exactly match the native background. The first export mismatched 917 cells because it used the logical collision IDs for the overworld instead of the separate CGB color-overlay IDs. Version 2 retains both `grid` and `render_grid`; overlay IDs F5–FF remain distinct. Thus observed cells preserve the original runtime appearance. The unobserved object candidates in a room can contain unloaded graphics or inappropriate context palettes; **5,461 candidates does not mean 5,461 validated game assets, or every texture in the game**. The renderer uses a curated mapping rather than sampling arbitrary candidates.

Original 15-bit colors are expanded directly to RGB, with no display-emulation color filter. Pixel dimensions are preserved; there is no generative redraw or smoothing. The renderer uses whole native assemblies where footprints match, and documents the one-cell door crop and smaller shrine facade in the world README. Actor frames have original transparency; the pet crop removes unused vertical space.

The extraction is reproducible in the parent game-skills workspace with `scripts/export_ladx_reference_skin.py`, the supplied byte-verified ROM, the 100-screen capture ledger and PyBoy/Pillow. Captures use documented debug room loads from an emulated gameplay state; they are not presented as normal-play visits to every room. The exporter and source-study notes remain in that workspace; this public demo contains only the resulting atlases and metadata.

## Regional art adaptations in revision 4

The renderer uses the existing validated room contexts rather than adding a new extraction: `ow-00-40` for woodland/wetland ground and brown woodland canopies, `ow-00-ce` for desert, `ow-00-f0` for coast, and `ow-00-a1` for meadow and restored woodland. Desert ground groups object 08 dunes among quieter object 04 ground; dry springs use object 09. Shallow gardens and filled springs adapt object 1B from the water-shrine context. Paths and plazas deliberately retain their known outdoor context because the same numeric object ID in a forest context can refer to different graphics.

Outdoor chests use the root-shrine closed/open chest pair; waystones adapt its unlit/lit brazier pair. These are new gameplay roles for existing graphics, not claims that the original game used those objects in these ways. The restoration gallery and `screenshots/living-restoration.png` show matched before/after renderings.

## Action sprites and shoreline correction

`actions.png` / `actions.json` add 47 original body, blade, enemy, projectile and grass-foreground layers, with frame traces and extraction provenance. `banks.png` contains native water-bank outlines from context `ow-00-b5`; only its short-grass fill and flecks are transparent so it can overlay each biome. The shoreline no longer uses dry cliff objects or arbitrary unobserved corner IDs. See the [action source study](../action-study.md) for original routines, exact capture conditions and browser-specific adaptations.

## Quality correction: explicit graphics identity and foreground ownership

The compact region no longer uses arbitrary context-wide substitutions. Meadow, forest and wetland use the compatible A1 grass/vegetation family. Coast and desert use verified CE ground (04/08), with rocks for narrow arid boundaries. The generator no longer puts tall grass into arid garden roles. Biome identity here comes primarily from terrain and vegetation density; separate forest/wetland color palettes are deferred until a complete compatible kit is verified.

`scenery.png` / `scenery.json` contain six complete foreground assemblies from A1: tree, bush, rock, well, sign and flowers. `scripts/build-scenery.py` reproduces them from the shipped atlas. Only border-connected background fill becomes transparent; interior source pixels are preserved. Ground, grass boundaries and water banks render first; complete foreground objects render afterward. A two-by-two tree is placed only when its entire collision footprint exists. Narrow remnants become whole shrubs or rocks, never isolated canopy quarters.

The original Moblin action sheet accidentally contained a human NPC because debug-loading room 40 retained a stale graphics slot. The corrected exporter uses room 42, explicitly loads sheet 7C through the native VBlank loader and checks the bytes against the ROM. Octorok sheet E3 is checked the same way. This correction does not turn the earlier 8,000-cell **background** verification into a verification of every captured actor. See the [review page](../../region/quality/) for the corrected directional sprites and multiple rendered seeds. The retained legacy world's terrain palette rules are unchanged; it receives the corrected action sprites.

## Interaction layers and semantic tile audit

`interactions.png` / `interactions.json` add native death, leaf and item graphics. The extraction resolves symbol addresses against the supplied ROM revision. See the [interaction audit](../../region/logic-study.md) for source traces and behavior timing. Compact boundary shrubs were replaced with permanent rocks; cuttable bushes now exist as actual game objects on passable ground. Desert/coast use verified ordinary sand 08 throughout their assigned areas. CE's CF–D2 quicksand artwork is excluded from ordinary decoration. This supersedes the earlier compact-region mixed 04/08 arid texture rule.

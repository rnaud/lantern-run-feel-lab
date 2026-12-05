# From a verified ROM to original procedural materials

## Color follow-up

The initial adaptation used a subdued room-wide ramp too broadly. The extracted reference palette data includes strongly separated greens, violets, reds, warm wood colors and blues within the same dungeon palette group. The original game resolves those palettes through tile attributes; the neutral extracted sheets alone do not show their final colors.

`palettes.mjs` now defines separate color roles for ground, masonry, foliage, water, wood, metal, clay and paths. Green leaves retain their identity in the lavender district; brown roots stand apart from teal walls; blue water has its own shadows and highlights; warm pots, gold objects and pink flowers provide local accents. Ground detail remains lower-contrast than object silhouettes. The Tile Garden and Conservatory display the material palette rows.

These are independently authored color assignments informed by the reference. This update does **not** claim that every original tile-to-palette assignment has been reconstructed. The five material grammars, sixteen tile entries and eighteen sprite types remain the current scope; this is a color pass, not additional source-graphics coverage. Every shared-art demo receives it. A/B presentations are versioned separately from earlier muted-pixel records.

**[Try the Tile Garden](https://rnaud.github.io/lantern-run-feel-lab/dungeon/materials.html)** · **[Play updated Rainbell](https://rnaud.github.io/lantern-run-feel-lab/dungeon/)**

The supplied English v1.2 reference rebuilt byte for byte from [LADX-Disassembly at commit 2a5c2c0](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03), using RGBDS 1.0.4. The rebuilt image was run in CGB mode using PyBoy 2.9.0, through the intro, file creation, dialogue and movement in the starting house. This validates the build and sampled early runtime, not the entire game.

Local extraction recovered all 247 active source-referenced 2bpp blocks: 25,324 stored 8×8 tile instances, or 12,028 unique index patterns before coloring. Temporary labels established the ROM ranges; every extracted block matched its compiled source and survived byte-exact decode/re-encode checks. There are also 1,600 cataloged palette rows, of which 1,574 have matching byte sequences in this ROM. A repeated palette sequence need not identify a unique address or usage.

A second supplied image has an unrecognized checksum and an internal revision inconsistent with its filename. It boots into early gameplay, but was not treated as a verified revision. Its complete storage was decoded separately as raw bank views, including non-graphic bytes.

All ROMs, extracted artwork and original-game screenshots stay in the local study cache. None are served by this site.

## The useful lessons

- **Think in combinations.** The indoor object table composes four small tile indices into each object. Palette, bank and flip attributes then affect the result. A grayscale tile sheet alone is not the finished material. [Object table](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/objects_tilemaps/indoor.cgb.asm), [attributes](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/object_attributes/indoors_a.asm).
- **Give marks a structure.** In the inspected sheets, leaf groups, bevels, joints and repeating motifs carry material identity. Independent random speckles do not reproduce those relationships.
- **Choose where detail belongs.** The source contains both quiet and busy floors. Detail density should support the room's hierarchy, rather than use one universal noise setting.
- **Use palette relationships.** Dark outlines, bright highlights and distinct middle hues do different jobs. Regional palette changes can alter a familiar tile's character. [Dungeon palettes](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/palettes/dungeons.asm).
- **Animate a motif.** Coherent movement of a ripple or highlight makes the material feel stable while it moves. Randomizing its pattern every frame causes noise.

These are design interpretations from the visual/source study, not recovered artist instructions or proof of what players prefer.

## What is original here

`materials.mjs` builds floor, wall, foliage, water and root patterns as 16×16 arrays of four palette indices. It contains drawing rules, not extracted pixel masks. `tiles.mjs` maps those indices to independently chosen Rainbell palettes and retains the game's original props and sprites. No original-game palette tables, tilemaps, sprite silhouettes or ROM data are loaded by the site.

Floors use two small clusters with at least 75% base pixels in the tested cases. Wall variants share boundary bands. Foliage uses overlapping stepped masses. Water has a three-frame cycle. The tile preview shows the 8×8 construction grid and exports a native 256×80 PNG containing all five palettes.

Seeds vary the floor clusters. Structural wall families, foliage and animation cycles stay stable; the preview is not an unlimited generator of new material types. Gameplay, collision and progression use independent simulation modules. The same art is now shared across the demos, with separate versioned A/B records for the material-color presentation.

## Checks

`node dungeon/test-materials.mjs` covers 3,200 material cases: palette-index limits, determinism, quiet-floor occupancy, matching wall bands and water-cycle behavior. `test-material-browser.mjs` checks rendered determinism, opacity, a real PNG download, mobile overflow and runtime errors. The complete nine-screen browser playthrough was rerun after the art change.

[Material results](material-test-results.json) · [Preview/download results](material-browser-results.json) · [Game browser results](browser-results.json)

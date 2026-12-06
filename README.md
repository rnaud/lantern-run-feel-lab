[Play Tideglass Vault — the complete dungeon](https://rnaud.github.io/lantern-run-feel-lab/vault/) · [Open the procedural asset atelier](https://rnaud.github.io/lantern-run-feel-lab/atelier/) · [Journey changes and fidelity notes](island/journey-quality.md)

[Play the new Field Guide — 108 encounter entries](https://rnaud.github.io/lantern-run-feel-lab/bestiary/) · [Current enemy fidelity audit](island/enemy-fidelity.md)

[Play Rupee Rush — the new survival mode](https://rnaud.github.io/lantern-run-feel-lab/survival/) · [Equipment and logic audit](island/logic-audit.md)

# Wayfarer · The Manyfold Isle

**[Play the procedural island](https://rnaud.github.io/lantern-run-feel-lab/)** · **[Compare all environments with their original references](https://rnaud.github.io/lantern-run-feel-lab/island/quality/)**

Every seed contains 24 outdoor environment families across **256 screens (16 × 16)**, matching the original overworld’s dimensions: two villages, prairies, forest, swamp, wasteland, cemetery, castle grounds, ruins, desert, beach, bay, lakes, rapids, foothills and distinct mountain regions. Nine dungeon visual themes and three cave environments extend the island indoors. Tail Cave now leads into the eleven-room Tideglass Vault: a stone lesson, shield fight, miniboss, hookshot, traversal trial, mixed encounter, boss and persistent return shortcut.

Find the forest feather, collect flippers from the waterfall temple, cross the summit shrine and bring its relic home. Walk through doors, cut bushes, swim, navigate currents, avoid quicksand and explore cave shortcuts. Region sizes, neighbors, paths and scenery vary by seed while all environments remain present. Every biome has a named destination and approach instructions; choose one to trace a traversable atlas route. Forty-four enemy entries now have individual source-informed corrections, alongside twelve earlier common profiles. Fifty-two entries still use legacy adaptations; the Field Guide labels the status for each creature.

All five main pages share this generator with different default seeds: [Lantern Vale](https://rnaud.github.io/lantern-run-feel-lab/), [The Far Fields](https://rnaud.github.io/lantern-run-feel-lab/lab/), [Hearthwood](https://rnaud.github.io/lantern-run-feel-lab/rooms/), [Rainbell Isles](https://rnaud.github.io/lantern-run-feel-lab/dungeon/), and [The Fivefold Wilds](https://rnaud.github.io/lantern-run-feel-lab/conservatory/).

**WASD/arrows** move · **J/Z** sword · **K/X/Space** action · **L/C** jump · **I/V** equipped tool · **O** inventory · **Q/E** cycle tools · **M** atlas · **R** reset shrine stone · **Escape** pause. Touch buttons prevent text selection and release interrupted inputs.

[Main files, controls and tests](island/README.md) · [Coverage, sources and limits](island/biome-study.md) · [Generated atlas](island/quality/lantern-valley-atlas.png)

The static site needs no build. Serve the repository root with `python3 -m http.server 8765 --bind 127.0.0.1`. Run `node island/test-biomes.mjs`; browser test commands are in the island README. Validation includes 100 seeded islands, complete keyboard progression, focused terrain/combat interactions, responsive layout and emulated touch. Human preference and physical iOS Safari still need playtesting.

## Asset direction and enemy checks

The optional **PixelLab · selected batch** asset pack replaces 11 static roles and adds a four-direction animated Octorok. Select it in the Artwork menu, [play with the pack](https://rnaud.github.io/lantern-run-feel-lab/island/?art=pixellab), or [review the assets and animation](atelier/pixellab-expansion/). The original reference artwork remains the default for new visitors. Unconverted roles retain reference art; the generated hero walk is a preview until its other directions and combat poses are complete. [Coverage and validation](atelier/pixellab-expansion/README.md).

The atelier includes a [Higgsfield Moss & Copper reference board](atelier/references/moss-copper.webp), with its prompt and model recorded in [provenance](atelier/references/provenance.json). The palette and hero/tree/bush/house recipes draw on that direction; the concept image is not a runtime sprite sheet. Shapes remain editable Canvas constructions.

Run `node island/test-source-enemies.mjs` for actual tail hits, swallowed bombs, capture/escape, mirrored teleport and thrown-ball collision. `CDP_URL=http://127.0.0.1:9339 node bestiary/test-source-browser.mjs` records eight live animation sequences; these complement, rather than replace, the full roster and progression checks.

## Preserved experiments and saves

The [previous compact adventure](region/) retains its `region-1` saves. [Earlier large worlds](world/legacy.html) retain `wayfarer-4` saves. The new island uses `island-1`, with separate survey saves for the comparison page's direct environment links. Controlled A/B games and room studies remain in [archived experiments](ARCHIVE.md).

Original Zelda graphics belong to Nintendo and are credited reference assets. Layouts are procedural. The reference mode uses extracted source art; the optional procedural first batch uses new editable recipes for common actors, terrain, props, icons and effects, retaining native fallback for unconverted assets. [Original asset provenance](world/reference/README.md) · [New biome study](island/biome-study.md). No ROM is included. This environment implementation is not a full port of the original game or a controlled experiment proving a skill's effect.

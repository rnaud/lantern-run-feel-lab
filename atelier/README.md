# Editable procedural asset atelier

[Open the atelier](https://rnaud.github.io/lantern-run-feel-lab/atelier/) · [Play Tideglass Vault](https://rnaud.github.io/lantern-run-feel-lab/vault/?art=recipes)

Original pixel recipes generate the first replacement batch at runtime. They have no image, ROM, sprite-atlas or traced-mask inputs. The design takes inspiration from Jumpman's `tools/texgen/characters.js` and `monsters.js`: explicit shape recipes, asset-specific controls, palette slots, deterministic variations, animation samples and exports. This is a new 2D implementation; Jumpman's Three.js model code is not bundled.

## Art direction

The [Moss & Copper concept board](references/moss-copper.webp) was generated through
Higgsfield as a visual reference. [Provenance](references/provenance.json) records
its prompt, model, job and limits. No pixels from the board are sampled by recipes.
The first interpretation adds teal ink/sage/copper colors, stepped leaf clusters,
connected shadows, visible trunks, structured roofs and a scarfed traveller.
Only hero, tree, bush and house constructions changed; the remaining recipe art
still needs this review. The concept board has more detail than a 160×144 scene.

## What is ready

- 13 character recipes: traveller, Moblin, Octorok, Tektite, Leever, Keese, two Stalfos, Zol, Gel, Hardhat Beetle, Iron Mask and Spiked Beetle.
- 21 terrain materials: grass/lush/tallgrass clusters, connected path surfaces, sand/dirt/rock, paving, water/current/shallows, bridge, wall/floor/pit/cliff/stairs, lava/quicksand/waterfall/void. The game supplies terrain topology; recipes do not change collision or scatter path tiles.
- 17 common prop recipes, including full trees/houses, chests, anchors, signs, stones and gates.
- 16 equipment/pickup icons plus shared sword, projectile, pickup and defeat effects.
- Shape/material sliders where a recipe actually supports them; global controls; seven palette slots; five looks; per-asset overrides; seeded variation; four direction/animation samples.
- Versioned JSON import/export and a native-resolution 4×4 PNG sheet for the selected recipe. For static assets the sheet is a set of material/time samples, not sixteen distinct animated poses.
- A scene preview using the actual island renderer. Compare against reference art without changing layout. Apply saves the recipe and artwork choice for the current island demos, vault, bestiary and survival; open tabs update through storage events.

This is **a first replacement batch**, not a finished replacement of all game art. Bosses, the other monster types, special building/ruin assemblies and several uncommon effects still use original reference art. Both the editor and game selector disclose the mixed mode. Reference remains the default until the player applies or selects the new style. Archived older demos keep their previous renderer.

## Files

| File | Contents |
| --- | --- |
| `cluster-art.mjs` | New editable hero, foliage and house constructions derived from the visual direction |
| `references/` | Higgsfield concept board, web preview and generation provenance |
| `recipes.mjs` | Pure drawing recipes, catalog, bounded parameter schema, palettes, deterministic variation and serialization |
| `skin.mjs` | Shared renderer adapter, native fallback for unconverted entries, revision-based floor cache invalidation and artwork selector |
| `app.mjs` | Live controls, same-layout comparison, scene previews, import/export and apply action |
| `index.html`, `style.css` | Responsive editor; native-resolution previews and touch-safe controls |
| `test-browser.mjs` | All-recipe rendering, visible slider edits, preset/export validation, game integration and narrow layouts |

World seeds and art seeds are independent. A palette or proportion edit cannot move a doorway, change a monster's health, enlarge its collision, or invalidate a world save. Sliders intentionally bound pixel silhouettes; larger silhouettes need collision review before becoming shipping defaults.

## Next replacement passes

1. Review current recipes at gameplay resolution against the reference, especially feet, attack-facing poses and shoreline joins.
2. Add species-specific palettes, more authored pose controls, and the remaining monster families.
3. Replace special structures as complete semantic assemblies, then bosses and their multipart animation.
4. Remove native fallback only when the coverage manifest and browser captures establish that a category is complete. No blanket “all assets replaced” claim at this stage.

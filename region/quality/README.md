# Visual correction review

The [interactive review](index.html) renders the actual skin and renderer. The committed PNGs are the exact canvas pixels captured by `../capture-quality.mjs`, without resampling. `*-screens.png` lays sixteen native 160×144 views into a 4×4 sheet; `*-atlas.png` is the 640×512 world map.

Reviewed eight seeds: lantern-valley, fern-fold, salt-garden, amber-crossing, moss-return, wren-hollow, quiet-reeds, little-frontier. Checked entire sheets for split trees, overlays on tree silhouettes, blue/unloaded vegetation tiles, ground/prop background boxes and human-looking enemies. Corrected Moblin and Octorok frames were inspected in all directions. Matching prior atlas/actions are retained as `before-*`.

Source causes:

- Wall trees previously chose quarters by global x/y parity. Paths could erase half of an assembly, and cached-floor tree pixels were subsequently overpainted by shoreline overlays.
- Numeric object IDs are not globally valid artwork: CE's apparent tall-grass/tree entries use graphics that are absent from that room context. Separate source ground palettes also made props appear to sit on colored squares.
- Room 40's enemy slot is KEEP_CURRENT. A debug warp inherited a human NPC sheet, although the entity and OAM metadata named a Moblin. Correct extraction now explicitly loads sheet 7C and verifies its ROM bytes.

The automated checks cover geometry/material contracts and an exact 933-pixel tree/shore overlap fixture. Manual image review covers appearance. A separate keyboard test covers the feather, jumping, shrine entrance, sliding block, relic and return. These checks do not establish subjective enjoyment or native iOS Safari behavior.

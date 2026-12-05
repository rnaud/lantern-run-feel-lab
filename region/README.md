# The Folded Vale

[Play](https://rnaud.github.io/lantern-run-feel-lab/) · [Interaction/source audit](logic-study.md) · [Before/after and eight-seed scenery review](quality/) · [Full atlas](screenshots/atlas.png) · [Eight seed previews](screenshots/seed-gallery.png) · [Previous large worlds and saves](../world/legacy.html)

A complete, compact 4×4-screen adventure: leave a village, find a feather, jump broken paths, enter an elevated shrine, push a counterweight onto its socket, take the relic and return to ring the village bell. An optional gated orchard grants an extra heart. All five main pages run this version with different default seeds. The original color assets and three-pose sword are retained.

This is a deliberately smaller playable region, with one shrine and one inn. The previous 80×64-tile worlds, three-shrine adventure, restoration, pot interactions, equipment and art comparison remain available through `world/legacy.html`; their save keys are unchanged. This region has a separate `wayfarer:region-1:<seed>` save namespace. A matching seed shares a journey across the five new pages.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move continuously; diagonals supported | Arrows / WASD | Hold D-pad directions |
| Sword | J / Z | B |
| Interact | K / X / Space | A |
| Jump after acquiring the feather | L / C | C / Jump |
| Atlas | M | Open atlas |
| Pause | Escape | Pause |
| Reset the shrine stone | R | Reset stone |

For two-handed play, use **WASD** to move and **J / K / L** for sword / action / jump. The original shortcuts remain available.

Walk upward into a front doorway to enter. Walk through the inn/shrine's bottom doorway to leave. Hold a direction during a jump to cross one-tile gaps. A missed landing returns to the last safe position and costs half a heart; a combat defeat restores you at home while preserving discoveries. Rest at the inn or a well to recover health. Sound is optional and initially off. Controls prevent text selection and clear held input on cancellation, blur and overlays.

## Generation: relationships before tiles

1. Create a seeded spanning tree across sixteen screen cells. Pick a home, a frontier shrine with a meaningful detour, and a feather garden on the route before the first mandatory gap. A bounded search rejects graphs without room for a useful return loop.
2. Add a gated optional leaf reward and select two or three extra connections that reduce travel back toward home. The connections and gates vary by seed; this is not one fixed route with different decoration.
3. Assign cell roles and clustered biome territories: village, feather garden, summit, guarded clearing, crossing, fork, rest, garden, overlook and secret. A cell is a composition unit; two neighboring cells share the same opening coordinates, and terrain crosses the boundary.
4. Carve clearings and two-cell traversable approaches out of connected forest/water masses. A narrower path texture leaves maneuvering room. Reserve actual building footprints, approaches, gap banks and encounter lanes before adding trees or undergrowth. The elevated shrine has a cliff face and stair connection.
5. Place encounters in their designated clearings: sentries hold a firing lane; patrols remain in a bounded arena. Each has a rock for cover, a clear arrival and a lower bypass lane. Safe building approaches remain protected. Native animated Octorok/Moblin sprites, rocks, arrows and sword layers are reused.

The vocabulary and coarse 4×4 embedding are authored constraints. Terrain still shows some regularity at atlas scale; this is a first dense-region grammar, not the full complexity or content variety of Koholint. The complete [DX overworld map](https://www.linkshideaway.com/links-awakening/overworld-map/) was inspected as a composition reference. Compact region relationships and loops are our interpretation, not recovered original designer intent. No original room layout is copied into the generator.

## Continuous controller and action ownership

The controller runs at 60 fixed ticks/s. Walking is 60 native pixels/s, normalized on diagonals, with immediate stopping and reversal. Position is continuous; there is no one-tile movement queue. A 10×8-pixel feet collider resolves the two axes separately, permitting wall sliding without teleporting around corners. Tall grass reduces walking speed to 75%; its foreground tufts still cover the lower body.

A jump lasts 32 ticks (about 533 ms), reaches a 12-pixel visual apex, retains horizontal steering and crosses a single 16-pixel gap. Walls, trees and deep water remain solid. Jump permission is consumed until landing. A fresh jump press buffers for six ticks; holding the button does not repeat it. Gaps block walking, so this top-down controller does not need platformer-style coyote time. Failed landings restore the safe takeoff region/position. The sprite is raised above a ground shadow; this is an original jump implementation using the existing hero artwork, not a port of the original jump routine.

Priority is push → accepted jump/sword → walking. Sword and hurt recovery intentionally gate movement; jumping and sword attacks cannot overlap. Pushing requires six ticks of pressure, then slides player and block together for sixteen ticks; socket confirmation occurs on arrival. Room transitions and recovery clear transient actions. Pausing freezes the same jump/attack rather than completing it offscreen. Saves taken airborne store the safe grounded pose; a block slide waits to save until its destination is committed.

Combat retains the prior [source-derived timing and artwork](../world/action-study.md), with new space-aware constraints. Entering the visible area gives a sentry 45 ticks before its earliest shot; the visible warning occupies the final part of that pause. Solid cover blocks firing, projectiles are capped at two, and enemies cannot leave their arena. Jump height above five pixels clears low contact/projectile damage. These are prototype rules, not original-engine parity.

## Files

| File | Responsibility |
| --- | --- |
| `generate.mjs` | Mission graph, packing, shared exits, biomes, geometry, buildings, gap gates and encounter contracts |
| `physics.mjs` | Feet collision, continuous movement, jump buffer/arc/landing, sliding blocks and automatic doors |
| `model.mjs`, `interactions.mjs` | Inventory, chest/relic presentation, pickups, healing, saved acknowledgment and migration |
| `combat.mjs` | Original-sprite sword and enemy simulation adapted to continuous positions, cover and patrol bounds |
| `art.mjs`, `visual-rules.mjs` | Verified terrain kits, complete foreground assemblies, coherent grass fields, jumping presentation and atlas labels |
| `app.mjs`, `style.css` | Fixed clock, keyboard/touch controls, saves, map, seed comparison, responsive UI and audio routing |
| `route-tools.mjs` | Test-only state-aware pathfinding with explicit jump edges |
| `test-generation.mjs` | 200 seeded graphs, prerequisite checks, optional rewards, reachability and actual shortcut distances |
| `test-controller.mjs` | Ten full controller tours, movement measurements, successful/failed jumps and render-rate invariance |
| `test-encounters.mjs` | Sentry delay, cover, arena limits, airborne damage and fractional-position sword hits |
| `test-browser.mjs` | Actual keyboard full journey, save/reload, pause, seed gallery, touch jump and mobile layout |

## Verification

Serve the repository root on port 8765, then run:

```sh
node region/test-generation.mjs
node region/test-controller.mjs
node region/test-encounters.mjs
node region/test-interactions.mjs
node region/test-visual-rules.mjs
CDP_URL=http://127.0.0.1:9339 node region/capture-quality.mjs
CDP_URL=http://127.0.0.1:9339 node region/test-browser.mjs
CDP_URL=http://127.0.0.1:9339 node region/test-interaction-browser.mjs
```

Use a dedicated Chrome profile for browser tests: they reset their test-seed save. `WORLD_URL` can select another served entry point. Browser checks share one tab and must run sequentially.

[Generation results](generation-results.json): 200 distinct graphs; feather reachable before jumping; shrine and optional reward inaccessible before the feather and reachable afterward; all sixteen cells accessible after unlock. Extra connections save **26–72 traversable tile steps** compared with the same generated terrain with those shortcuts closed. This is a route-length comparison, not measured player travel time or a fun score.

[Controller results](controller-results.json) · [Encounter results](encounter-results.json) · [Browser results](browser-results.json). Native iOS Safari, audio listening quality, first-time wayfinding and human preferences remain untested. Continuous movement and dense layouts are implemented hypotheses to judge in play, not proof that the skills improve enjoyment.

## Visual release check

The previous functional checks missed visible defects. This revision corrects a stale Moblin graphics slot, incomplete tree assemblies, shoreline overlays on vegetation and incompatible biome graphics contexts. See [quality review](quality/), [render assertions](quality/render-results.json) and [200-seed assembly checks](quality/rule-results.json).

The review covers all sixteen screens in each of eight fixed seeds (128 rendered screens), plus all directional enemy frames and a matched default atlas. A shoreline fixture verifies that all 933 opaque tree pixels survive the final render. Static render fixtures do not replace the keyboard journey test. Future visual changes must regenerate and **inspect** these images at native/integer-scaled size; successful generation tests alone do not establish art quality.

Remaining design limitations: many clearing outlines and obstacle bands still reveal the coarse screen grid; the two temperate biomes share a color kit; cliffs and buildings use a limited vocabulary. Those are opportunities for further layout/art direction work, not claims of original-game quality.

## Stateful interactions

Cuttable bushes are real objects on clear ground. Z cuts them, plays native leaves and opens their collision footprint; trees and rocks remain permanent barriers. Native death frames replace instantaneous disappearance. Optional dropped hearts and rupees bounce before collection. Every chest has an assigned reward: face upward from below, press A, watch its item rise, then press A to acknowledge. Reopening confirms the item already collected. Pending acknowledgment and loot survive reload. See the [source and coverage audit](logic-study.md) for exact timing, adaptations and systems that are not implemented.

Road centerlines are restored after secondary grass placement; isolated road tiles are rejected. Sand belongs to whole biome areas. Quicksand graphics are excluded from decoration because the corresponding hazard is not implemented.

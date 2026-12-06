# Tideglass Vault

[Play the dungeon](https://rnaud.github.io/lantern-run-feel-lab/vault/) · [Asset atelier](https://rnaud.github.io/lantern-run-feel-lab/atelier/)

An eleven-room dungeon connected to the island through Tail Cave's northern doorway. The direct demo starts at its vestibule with sword and shield, in a separate save. Walk through doors; WASD/arrows move, J/Z swings, I/V uses the equipped tool, K/X/Space interacts, O opens the equipment pack, M opens the room map, and R resets the movable stone.

## Progression contract

| Beat | Player action | Consequence / return state |
| --- | --- | --- |
| Vestibule | Observe, read, optionally rest | Safe arrival and recovery point |
| Counterweight | Push the stone onto its socket | Northern gate permanently opens; reset cannot trap the player |
| Compass hall | Choose the keeper route or optional alcove | Return shortcut is visible before it is usable |
| Shield walk | Face the spiked beetle with the shield; strike after the flip | Gate to the keeper opens after defeat |
| Gatekeeper | Sidestep the committed charge; punish recovery | Hookshot chest becomes reachable |
| Chain well | Open the chest and equip the hookshot | Permanent item reward; recovery checkpoint |
| Broken causeway | Hook a far anchor across the three-tile gap | Actual hook use and arrival latch the compass shortcut |
| Crossfire gallery | Use the two cover lanes against a shooter and a hopping skeleton | Boss gate requires this clear, the item collection, and the hook trial |
| Tideglass Eye | Dodge the scuttle, hook the open eye, avoid its shot | Northern treasury opens |
| Treasury | Collect the heart container | Dungeon completion persists; return through the shorter compass route |
| Lantern alcove | Optional rest and a rupee chest | Quiet relief; no mandatory consumable grind |

The seed mirrors the mission loop, changes the stone's pushing distance and the gallery's cover positions, and attaches the optional alcove to the foyer, hub or item room. This is a constrained mission grammar, not arbitrary room noise. The core learning sequence remains consistent. The graph, room geometry, gates, encounter placement, return route and save predicates are explicit in `../island/vault.mjs`.

The twelve common enemy profiles are source-informed adaptations. The keeper and eye encounters use native sprites and selected counterplay rules; their arena scripts, hitboxes and complete movement routines are not exact assembly ports. See [fidelity notes](../island/journey-quality.md).

## Checks

- `node vault/test-engine.mjs`: 100 seeds; reciprocal doors, negative gate checks, actual stone movement and hook traversal, shortcut/reward persistence and committed shooter aim.
- `node vault/test-playthrough.mjs [seed]`: observation-driven simulation controller completes the actual route, fights, chest interactions and return path. Normal health, damage and item rules apply. This controller reads state; it is not a measure of human readability or enjoyment.
- `CDP_URL=http://127.0.0.1:9339 node vault/test-browser.mjs`: keyboard event handlers and visible equipment UI complete the dungeon; verifies map and reload. It never grants items, edits enemies or writes progression flags to complete the route.

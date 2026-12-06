# Village life

Eight residents now live in the two generated villages. Their routes, homes and
workplaces are fitted to each seed's actual walkable layout. They use **existing
extracted NPC graphics and original color palettes**: 43 source sprite variants,
with no procedural replacement character art. This is a procedural cast and
routine system, not a complete port of the original game's named NPC cast or
story scripts.

## Playtest

Start at [Hearthside](https://rnaud.github.io/lantern-run-feel-lab/?seed=lantern-valley&art=reference).
Walk into the inn and face Ada. Press **K / X / Space** or the touch **A** button
to talk; press it again to advance. Finishing her conversation accepts a loaf for
Nell, the orange-haired gardener outside. Find Nell, deliver lunch, and return
to Ada for 20 rupees. The journal records each step and the reward is paid once.
Escape closes a conversation without committing its final offer.

The atlas destination menu also points to **The Evening Green**, where Bera,
Tansy, Moss and Rue live. The journey sidebar lists residents, roles and homes.
Existing saves acquire residents automatically, without a campaign reset.

## The five additions

| Addition | Implemented behavior |
| --- | --- |
| Purposeful activities | Inn hosts work near a bread board; gardeners tend visible herb beds; Iva sweeps a lane; children play on chalk courts; Moss watches the edge of the village. Source idle/action frames animate these activities; native sprites have limited action poses. |
| Local routes | Residents walk between their home doorstep, work station and common, with pauses. Routes follow the generated collision graph; the gardener stands beside the plants. Iva and Pip share a home. |
| Player reactions | Residents yield when approached, turn toward the player for conversation where their source sprites support the heading, stop, and resume their unfinished route afterward. They are non-solid and cannot lock the player in a doorway. |
| Persistent changes | Feather, flippers, shrine relic and restored bell change dialogue. The children practice hops after the feather; homecoming changes outdoor routes toward gathering places and celebration. The bread errand persists as not accepted → carrying → delivered → thanked. |
| Identities and relationships | Each resident has a stable ID, name, role, household, distinct dialogue and relationships. The two village hosts heal after a completed conversation. |

All six shared adventure entries (main, lab, rooms, dungeon, conservatory and
vault) use this system. The vault starts underground; its overworld has the same
residents. Survival and the encounter field guide remain combat modes.

## Source art and behavioral evidence

The atlas uses the earlier extraction's VRAM and OBJ palettes, selected by the
disassembly's actual sprite tables. **All 29 relevant cached sprite-sheet
comparisons match the supplied ROM bytes.** NPCs never borrow combat sprites.
The export script, frame indices, source IDs, sheet hashes, context and palette
records are committed with the atlas; ROMs and emulator saves remain local.

| Resident | Extracted sprite source |
| --- | --- |
| Ada | Madam MeowMeow, entity `79`, 8 variants |
| Nell | Marin, entity `3E`, 8 variants |
| Iva | Grandma Ulrira, entity `75`, 3 variants |
| Pip | Village child, entity `70`, 4 variants |
| Bera | Animal `D1`, 4 variants |
| Tansy | Village bunny `D3`, 8 variants |
| Moss | Animal `D2`, 4 variants |
| Rue | Singing-circle bunny `D0`, 4 variants |

Limited source tables keep their real poses; we do not invent missing back views
or replace the characters when the terrain's procedural art mode is selected.
See the [sprite contact sheet](reference/residents-contact.png) and
[provenance manifest](reference/residents.json).

Behavioral references are pinned to source revision
`2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03`:

- [Grandma Ulrira](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_grandma_ulrira.asm): repeated work animation, instrument-dependent presence, trade-item checks and a staged exchange.
- [Village children](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_kid_70_73.asm): dialogue depends on instruments, the trading sequence and Marin's location/follower state.
- [Madam MeowMeow](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_madam_meow_meow.asm): faces the player, uses direction-specific native variants, changes behavior with a story event.
- [Village bunny](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_bunny_d3.asm): player-facing and hopping behavior, with story-dependent presence.

The adaptation uses a fixed simulation clock and story events, not a claim that
the original game had modern daily schedules. Pauses, conversations and reward
acknowledgment freeze routines. Time away from the page does not advance them.

## Files and verification

- `residents.mjs`: cast, seeded placement, collision-graph routes, yielding,
  activities, dialogue, relationship quest and save migration.
- `resident-art.mjs`: native atlas loading, source frame selection, dialogue
  presentation and small workplace props.
- `scripts/export_resident_atlas.py`: reproducible packing from existing local
  captures. Set `LADX_SOURCE` to the pinned disassembly/build and `LADX_STUDY` to
  the earlier extraction cache; run with Python and Pillow.
- `test-residents.mjs` / `resident-results.json`: 100 seeds, 2,200 activity stops,
  ten two-minute simulations, clearance/separation, conversation, save migration,
  quest ordering, exactly-once rewards and homecoming routes.
- `test-resident-browser.mjs` / `resident-browser-results.json`: actual keyboard
  travel through the full delivery errand, conversation input ownership,
  save/reload, native-art screenshots, and a 390px emulated touch long press.

The broader biome, equipment, source-enemy, survival, vault and shared-page
checks are also run for this release. Touch verification uses Chrome emulation;
native iOS Safari still requires a device playtest. Automated coverage establishes
behavior and reachability, not whether the towns feel sufficiently lively to a
new player.

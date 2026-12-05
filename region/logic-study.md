# Interaction and placement audit

This is a browser adaptation of the mechanics used by this small adventure, not a complete port of Link's Awakening DX. The source study uses [LADX-Disassembly at 2a5c2c0](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03) and the byte-verified supplied English v1.2 ROM. Assembly address comments refer to a different revision in some places: new graphics extraction resolves labels through `azle-r2.sym`, rather than treating comment addresses as offsets into the v1.2 ROM.

## Complete visible-object contracts

| Object/system | Before | Current behavior and practical limits |
| --- | --- | --- |
| Bush | Some bushes were pictures of permanent walls; sword did nothing | Actual bushes are solid objects on passable ground. A forward active sword hit removes the bush, reveals ground, plays eight native leaf frames, and may spawn a pickup. Removal and collision persist together. Permanent barriers use whole trees or rocks. |
| Tall grass | One rounded forward cell was cut | Visible blade bounds cut overlapping grass after the forward phase. Native debris plays, slowdown/foreground tufts stop on cleared cells, and cuts persist. Terrain blocks cuts through obstacles. |
| Enemy damage | Hit flash/recoil existed; fatal hit hid the sprite immediately | Nonfatal hit stuns/recoils once per swing. Fatal hit stops AI/contact damage, shows a 12-tick recoil/flicker phase followed by the source's four poof/spark frames over 32 ticks, then removes the effect. The initial 12-tick presentation is our adaptation. |
| Enemy/plant loot | Absent | Seeded drops appear after the defeat effect or plant cut, bounce, collect on grounded contact and expire after 480 active-area ticks. Hearts heal one heart; blue rupees add five to the wallet. Pending drops survive saves. Enemy drop chance is a simplified 50% with a low-health heart preference; plant chance is 1/8. This is not the full source enemy-specific drop table. Rupees are currently a collectible count; no shop economy is implemented. |
| Chest | Inventory changed silently; repeat interaction said “empty” | Every generated closed chest has an explicit feather or heart-container reward. Open from the front. Item appears above the lid, rises for sixteen ticks, and shows its description at tick 38. A fresh A acknowledges it. Inventory, opened state and pending presentation save atomically. An opened chest acknowledges the item already taken; it does not grant it twice. |
| Shrine relic | Invisible inventory change on A | Uses the same persistent reward presentation after the block puzzle is solved. Its native instrument sprite appears above its pedestal. |
| Damage/recovery | Health/invulnerability existed; player didn't physically recoil | Collision-limited recoil, hurt flash, invulnerability, safe-area protection and home recovery. Jump height clears low contact/projectiles. This is a continuous browser controller, not a byte-for-byte original collision implementation. |
| Sword | Native poses/timing plus prototype damage | Four directions and three native poses; 3/3/8-tick swing, facing commitment, one hit per target per swing, grass/bush cutting and projectile deflection. No spin attack, sword beams or shield button. |
| Movement, jumps, doors | Already implemented | 60 native pixels/s; normalized diagonals; grass slowdown; wall sliding; feather prerequisite, jump arc and failed landing recovery; walk into doorways. Jump physics remain an adaptation. |
| Push block/puzzle | Already implemented | Pressure before movement, sixteen-tick slide, collision checks, socket completion and manual reset. Required routes and reward gate remain tested. |
| NPCs, signs, rest, bell | Already implemented | Friendly NPCs are not combat targets. Facing/A reads their message; bed/well restores health; bell requires the relic. Dialogue is text in the page's message panel, not the original paged dialogue engine. |
| Persistence/pause | Partial interaction coverage | Cuts, defeated enemies, chest contents, pending rewards, pending loot and wallet are saved. Reward acknowledgment suspends movement/combat; pause suspends the fixed clock. Old saves gain missing fields and clear only a newly placed bush overlapping their saved standing position. |

Bush removal is **not** a cosmetic change to the collision map. We deliberately place cuttable plants outside protected route/gate geometry. Across 200 seeds, even cutting every bush cannot bypass the feather prerequisite. Friendly characters, whole trees and rocks are never consumed by the sword-cut handler.

## Source traces

- [CheckStaticSwordCollision, bank0](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/bank0.asm): recognizes bush `$5C`, hidden-stairs bush `$D3` and grass `$0A`; reveals underlying terrain, starts smashed-plant animation and rolls a roughly 1/8 heart/rupee drop. Hidden stairs are not generated here.
- [LiftableRockStartSmashingAnimation](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_liftable_rock.asm) and [CutLeavesSpriteRect](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank19.asm): plant countdown starts at `$1F`; eight source-defined four-piece leaf poses. Browser displays them in four-tick groups.
- [EntityDeathHandler, Data_003_5488 and SpawnEnemyDrop](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank3.asm): death is a state with a countdown and effect poses, followed by removal/drop handling. Damage and death presentation are separate responsibilities.
- [ChestWithItemEntityHandler](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_chest_with_item.asm) and `EntityInitChestWithItem` in bank3: item entity, movement lock, initial eight-pixel lift, `$FC` quarter-pixel upward velocity, stop at sixteen ticks, reward dialog at `$26` ticks. Our feather and heart-container rewards both use this sequence; the original heart container has its own pickup handler.
- [Object physics table](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/objects/physics.asm): artwork identity alone does not define collision. Grass, removable obstacles, deep water and permanent solids have distinct behaviors.

`world/reference/interactions.png` contains sixteen native layers: four death, eight leaf, feather, heart container, heart pickup and rupee pickup. Its JSON records source labels, resolved ROM bank/addresses, palettes/VRAM provenance and OAM pieces. The parent workspace's `scripts/export_ladx_interaction_skin.py` reproduces them using the existing local ROM, symbols and capture ledger. No ROM is published. The frames were visually inspected, including every death/leaf pose and each reward icon.

## Placement: authored meaning before tile variation

The original layouts are authored, not procedurally generated. The following rules are our interpretation of their room records and captured backgrounds, not recovered designer instructions.

[OverworldA1, CE and F0 room records](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/rooms/overworld_b.asm) demonstrate different scales of ownership: a floor material, runs/assemblies of objects, connected approaches and special terrain with a gameplay role. A1's path runs serve entrances and screen connections. F0 uses sand `$08` as a continuous surface. CE's `$CF–$D2` patterned area belongs to the quicksand arena; those tiles are excluded from our ordinary decoration because we do not implement that hazard.

Applied rules:

1. **Road ownership:** every path tile belongs to an edge route joining two places. Side-lane grass cannot overwrite the centerline, including zero-length segment junctions. Buildings, gates and stairs retain precedence. Unsupported isolated path/paving fragments are removed. Tests require every path tile to continue into a path, plaza, bridge, stair or intentional gap.
2. **Material ownership:** the biome selects the ground. Coastal/desert clearings use ordinary sand throughout, rather than scattered sine-selected sand pixels among orange grass. No terrain variant can introduce a different biome.
3. **Semantic ownership:** quicksand is not a decorative dune; a permanent wall cannot wear a cuttable bush sprite; a chest cannot exist without a reward. Special-looking tiles must have their behavior or stay outside the kit.
4. **Assembly ownership:** complete trees and foreground props are placed after ground/shoreline composition. Cutting a real plant changes its object state, not the structural boundary under a cosmetic tile.
5. **Progression ownership:** vegetation is optional, protected connections remain traversable, and clearing plants cannot skip an ability gate. Every chest remains approachable from its opening side.

The world still uses a coarse 4×4 clearing grammar. Regular obstacle bands, limited landmarks and small biome vocabulary remain design limitations; correctness checks are not a claim of original-world quality.

## Evidence

- [Interaction tests](interaction-results.json): four-direction cuts, collision/persistence, permanent objects, reward duplication/reload, death lifetime, loot and 200 placement/gate seeds.
- [Keyboard interaction tests](interaction-browser-results.json): generated-object fixtures loaded through valid saves, then real sword/action/movement input; rendered leaves, defeat frames, reward ascent and reload acknowledgment.
- [Full keyboard journey](browser-results.json): natural progression from home through feather, jump, shrine/block/relic and homecoming, with combat active.
- [Visual review](quality/): all sixteen views in eight seeds, actual interaction captures and a tree/shoreline pixel regression.

Not implemented: the full inventory/equipment system, shields, bombs, lifting/throwing with the bracelet, swimming/diving, keys/locked doors, switches beyond the counterweight, hidden cave transitions, quicksand/current physics, bosses, all enemy families, original audio or a full shop/quest economy. These are additional game systems, not present-but-empty objects in this demo. The legacy large-world page retains its previous mechanics; all five main demos use the updated compact runtime.

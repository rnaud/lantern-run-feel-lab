# Gameplay coverage audit

This demo is an independently implemented browser adaptation, **not a port of the complete original engine or campaign**. Native sprites and terrain come from the supplied reference ROM; timings and rules are source-backed where explicitly stated below. A matching sprite does not establish matching behavior.

Source revision: [`zladx/LADX-Disassembly` at `2a5c2c0`](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03). Code labels are more reliable than embedded address comments across ROM revisions.

## Added in the arsenal pass

| System | Source evidence | Browser behavior and limits |
| --- | --- | --- |
| Door transitions | [`bank0.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/bank0.asm): `ApplyMapFadeOutTransition`, `LinkMotionMapFadeOutHandler`, `LinkMotionMapFadeInHandler`; [`bank20.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/bank20.asm): `func_020_6C4F`, `func_020_6A68`, `func_020_6AF5` | Walk into a doorway → input/combat lock → fade to black → replace room while black → fade in → release controls. Our 16/4/16-tick envelope is an adaptation; the original changes CGB palette values. Teleports clear transient attacks too. |
| Inventory | [`inventory.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/constants/inventory.asm), `UseItem` in bank0 | All 13 item categories exist. O opens the pack, I/V uses the selected item, Q/E cycles. J/Z remains the sword; L/C remains jump. This is not the original two-slot inventory UI. |
| Sword | [`bank2.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/bank2.asm): `MAX_SWORD_CHARGE`, `USING_SPIN_ATTACK_MAX`, `UpdateSpinAttackAnimation` | Existing directional native swing poses; once-per-swing hits; 40-tick charge and 32-tick spin; level-two damage and full-health beams. Spin is radial in our engine; original per-frame collision and resistance tables are not fully reproduced. |
| Bombs / bomb arrows | `PlaceBomb`, [`03_bomb.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_bomb.asm), arrow entity | One placed bomb, ammo consumption, visible fuse, area explosion, cracked-rock destruction, self-damage. Shooting near a planted bomb converts it to a bomb arrow. Our 90-tick fuse and combination proximity rule are adaptations. |
| Bow / rod | `UseItem`, [`03_arrow.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_arrow.asm), [`03_magic_rod_fireball.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_magic_rod_fireball.asm) | Arrows consume ammo; projectile collision respects solid terrain while crossing water. Rod burns bushes, lights braziers, melts ice. Two bow/rod shots maximum. Fire particles are drawn for this engine; they are not extracted fireball OAM animation. |
| Boomerang | [`19_boomerang.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_boomerang.asm) | Outbound/return states, homing catch, cut bushes, retrieve drops, separate outbound and return hits. Range and enemy-specific responses are adapted. |
| Hookshot | [`18_hookshot_chain.asm`](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_hookshot_chain.asm) | Visible chain; stun, retrieve drops, attach to trees/chests/anchors, pull to a collision-checked adjacent endpoint at 3 pixels/tick. Original animation, target whitelist and special immunity are not complete. |
| Shield | `UseShield`, `SetShieldVals` in bank0 | Hold to block front-facing contact/projectiles. Strong shield reflects ordinary projectiles here; original mirror-beam eligibility is not reproduced. |
| Bracelet | Item dispatch and entity lifting paths | Lift/throw bushes, pots and rocks; heavy stones require level two; throws damage enemies. Original lift resistance, weight-specific windups and entity exceptions remain. |
| Boots / feather / flippers | Item dispatch and player movement handlers | Charge then dash, break marked rocks, jumping, pit crossing and swimming. Dash-jump combo shaping, ledge hops, side-view sections and exact drowning behavior remain. |
| Shovel / powder / ocarina | `UseShovel`, powder entity, ocarina handlers | Dig eligible ground once per tile, seeded treasure; powder stuns/lights; songs return home/exit or awaken a marked monument. These are procedural-world adaptations, not the original quest-specific songs or NPC transformations. |
| Defeat / resources | Entity defeat states and reward-item data | Existing native enemy defeat effect remains before drops appear. Player defeat has a turn/fade sequence and a return-home action. Inns refill consumables for 20 rupees. These are not the original save menu, shops or economy. |

The 15 native item icons are byte-checked against shared sprite ROM data and captured runtime VRAM. `reference/equipment.json` records tile IDs, palette attributes and hashes. Fire, chain, ice, cracks and extra particles include independently drawn graphics.

Previously opened equipment chests grant their newly assigned item when an old save is loaded. Persistent progression remains in the existing `wayfarer:island-1:<seed>` namespace. Inventory values are normalized before use. Survival stores only a separate best-defeat count and never writes exploration saves.

## Equipment locations

| Item / upgrade | Location |
| --- | --- |
| Sword, shield | Starting equipment |
| Feather | Wind Garden forest chest |
| Bombs | Tail Cave |
| Bracelet | Bottle Grotto |
| Boots | Key Cavern |
| Flippers | Angler’s Tunnel |
| Hookshot | Catfish’s Maw |
| Bow | Face Shrine |
| Shield II | Eagle’s Tower |
| Rod | Turtle Rock |
| Sword II | Color Dungeon |
| Powder | Rock Grotto |
| Shovel | Mountain Cave |
| Boomerang | Water Cave |
| Ocarina | Animal Village guesthouse |
| Bracelet II | Castle hall |

These are our generated-world rewards, not a reconstruction of the original acquisition order. Training props show bomb, heavy-lift, hook, ice and powder interactions; selected interiors now have a guard.

## Remaining substantial gaps

1. **Dungeon progression:** [Tideglass Vault](../vault/) now supplies an eleven-room dependency graph, permanent gates, room-clear shutters, a resettable stone, room map, miniboss, hookshot teaching/traversal, boss reward and return shortcut. Small/boss-key budgets, additional dungeon grammars and multi-switch puzzle groups remain unimplemented. The older themed interiors remain single-room studies.
2. **Enemy and boss fidelity:** the [108-entry roster pass](monster-coverage.md) adds native body art, the original base weapon-response table, distinct behavior families, defenses, transformations and adapted boss counters. Remaining work includes exact source state machines, multipart hitboxes, room scripts, wind/knockout mechanics and side-view physics. Broad roster coverage is not complete assembly parity.
3. **Player-state parity:** ledge hops, swimming attacks/diving, drowning/fall animation parity, ladders and side-view physics, weapon cancellation exceptions, exact hurt/invulnerability ownership, original camera scrolling and full equipment animation tables.
4. **World reactions:** bombable wall passages, burnable-tree secrets, dark-room illumination, all room-specific powder transformations, push direction/one-way rules, timed floors and room-specific scripts. Current rocks, ice and braziers are reusable primitives, not complete puzzle networks.
5. **Campaign:** story flags, trade sequence, follower behavior, dungeon instruments, NPC schedules/dialogue, original shops/minigames, song quests, save/death menus and ending. A new procedural quest graph needs its own design rather than copying flags into unrelated rooms.
6. **Presentation fidelity:** complete source sound/music/animation sequencing and palette fade arithmetic. This pass adds readable behavior but does not make every effect a native asset or every tick cycle-accurate.

Next dungeon work: playtest the completed Tideglass sequence for readability and pacing, then expand the grammar with tested key budgets and additional item dependencies. See [the journey review](journey-quality.md) for the implemented enemy, encounter and overworld changes.

## Rupee Rush

[Play the separate survival mode](../survival/). Ten 30-second waves, automatic weapon targeting, delayed enemy drops, rupee attraction/experience, three seeded upgrade choices, capped power ranks, a marked final champion, defeat/retry and an independent best score. Movement remains available during automatic attacks. Five-minute survival **and** champion defeat are required to win. Spawn warnings can cancel if the player enters the spawn site; the champion is retried if canceled.

Shared: native actors, physics/collision, weapon projectiles, hit/death effects, pickups, item icons, input guards. Original to this mode: wave director/chase AI, XP curve, upgrade selection, safe self-bombs, passive utility powers and infinite ammunition. It is inspired by survival roguelites; it does not reproduce another game's rules or balance.

## Verification

- `node island/test-monsters.mjs`: all 108 entries, counters, defenses, splits, boss openings and 100 seeded habitat/save checks.
- `CDP_URL=http://127.0.0.1:9339 node bestiary/test-browser.mjs`: every encounter renders, plus keyboard/tool input, roster filters, pause and mobile guards.

- `node island/test-equipment.mjs`: every item category, ammo, hits, returning tools, pull endpoints, upgrades, fades, supplies and old-save migration.
- `node survival/test-engine.mjs`: 100 deterministic seeds, spawn legality, entity bounds, upgrade pause/idempotence, power caps, long all-weapon stress simulation and win/death gates. The stress run disables player damage; it is not a balance or fun measurement.
- `node island/test-biomes.mjs`: 100 generated islands, routes, doors, chest access, water network and biome mechanics.
- Browser tests exercise ordinary keys/touch and prepared save fixtures separately. Device emulation is not physical iOS Safari testing. Human playtesting remains necessary for readability, difficulty and enjoyment.

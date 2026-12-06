# Monster coverage and fidelity

**Updated:** [The current per-handler audit and correction notes](enemy-fidelity.md) supersede the older behavior summary below. Roster coverage does not mean a completed AI port.

[Play the field guide](../bestiary/) · [Explore](../) · [Survival](../survival/)

Before this pass, exploration used Moblins and Octoroks; survival's champion was a larger Moblin. The current roster contains **108 source entity entries**: 66 regular monster/variant entries, 14 minibosses or guardians, 11 bosses, and 17 hazards. This is a source-ID count, not 108 unrelated species: the color variants, two Spark directions, and three Cheep Cheep motions remain separate entries.

Every entry has a playable practice encounter. 107 have captured native actor sprites; Fireball Shooter is an invisible controller and is represented by a native dungeon statue. All six Nightmare combat forms have captured body frames. New overworld species are chosen by habitat; aquatic species require connected water. Village safe zones remain free of hostiles. Dungeon studies have themed guards. The entire roster is available through the field guide, **not randomly mixed into every island or survival wave**.

The subsequent [journey pass](journey-quality.md) refines twelve common profiles and adds a complete generated item dungeon, including a new Gohma scuttle/open-eye sequence.

## What comes from the source

- Entity IDs, handler paths, health groups, initial health, contact damage and the 13 known attack-response columns are read from the pinned build's symbol-addressed tables. [Damage tables and response semantics](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank3.asm). Special responses distinguish stun, burn and transformation; handler-specific defenses are layered on top.
- Contact health preserves eighth-heart precision. Major encounter rules include frontal armor, shield flips, pit knockback, hiding/emergence, airborne protection, powder transformations, Zol/Vire splitting, bomb fuses, matching shells, and boss-specific openings.
- Sprite captures run the actual renderer in source-declared rooms, with explicit debug activation and actor isolation. Body captures exclude unrelated actors and child projectiles; spawner entities keep their own emitted creature bodies. Source-room KEEP_CURRENT sheets need a valid predecessor or a room with explicit sheets. The Color Dungeon has a separate graphics loader and verification table.
- The atlas stores native color pixels at original size; no AI-generated replacement sprites. [Capture ledger](reference/monsters-proof.json). The ROM and local save state are not distributed.

## What is adapted, and what remains

**This is broad roster coverage, not a complete port of the original assembly AI.** The shared JavaScript state machines reproduce selected movement/counterplay rules in our fixed-tick top-down game. The source tables do not, by themselves, reproduce the handlers that change those tables or collision flags during a fight.

| Area | Current behavior | Remaining fidelity work |
| --- | --- | --- |
| Ordinary monsters | Separate roam/shoot, lunge, hop, burrow, teleport, drift, mirror, armor, fuse, suction and grab rules | Exact per-state speed tables, animation timing, all variants and cancellation exceptions |
| Bosses/minibosses | Dedicated counters and openings; six Nightmare counter phases; readable warnings and recovery | Original room scripts, full segmented-body collision, Eagle wind push, Blaino room knockouts, original boss movement/history tables and complete animation sequences |
| Side-view enemies | Goomba, Piranha, Blooper, Cheep Cheep and Thwomp encounter adaptations | True platforming/underwater-side-view physics and original room geometry |
| Rewards and grabs | Delayed native defeat effect/drop; Like Like temporarily disables the shield until defeated or leaving/reloading the encounter | Original drop probabilities, full swallowing animation and source inventory loss/recovery persistence |
| Special effects | Shared sword, projectile, hit, burn, knockback and death systems; a healing heart stands in for fairy conversion | Creature-specific projectile art/sound, full original explosion/transform sequences, fairy flight |
| Color puzzles | Three-of-a-Kind matching and shell/socket practice encounters | Integration with procedural dungeon shutters, ordered room objectives and persistent puzzle dependencies |
| Placement | Habitat pools, water-only spawns, safe villages, themed interior guards | Full generated boss dungeons, all source encounter compositions and progression-aware counter-item gates |

NPCs, companions, ordinary weapon projectiles, unused IDs, room machinery and friendly Color Guardians are not counted as monsters. Cucco revenge, the honeycomb bee event, followers and similar conditional world scripts remain outside this combat roster. Native damage data is kept; survival changes health, arrivals and player power scaling. Practice supplies all equipment without modifying exploration saves.

## Files

| File | Main contents |
| --- | --- |
| [monsters.mjs](monsters.mjs) | Explicit catalog, behavior assignment, counters, categories, habitat pools and enemy construction |
| [native-monsters.mjs](native-monsters.mjs) | Generated source IDs, health/contact/damage-response data, renderer-frame metadata and source paths |
| [monster-ai.mjs](monster-ai.mjs) | Seeded movement, telegraphs, committed attacks/recovery, transformations and defense rules |
| [combat.mjs](combat.mjs), [weapons.mjs](weapons.mjs) | Shared collision/damage, armor responses, splitting, defeat/drop persistence, shield/carry/tool interactions |
| [monster-art.mjs](monster-art.mjs) | Native atlas animation selection, warning marks, exposed markers and boss health bars |
| [../bestiary/engine.mjs](../bestiary/engine.mjs) | Independent single-screen practice arenas, matching puzzles and clear/retry state |
| [../bestiary/app.mjs](../bestiary/app.mjs) | Searchable/filterable roster, controls, tool selection, pause and responsive UI |
| [../survival/engine.mjs](../survival/engine.mjs) | Progressive enemy pools and a charging Moblin King champion |

## Verification

- 108 entries each run for 600 simulation ticks; focused assertions cover resistances, flips, pits, transformations, split defeat ownership, boss counters, matching sockets and committed aim.
- 100 seeds check habitat placement, safe zones and save validity; the existing 100-island connectivity checks still run.
- Browser checks visit every encounter, use actual movement/sword/tool input, filter the roster, pause/resume and exercise touch release/selection guards at 390px and 320px. Screenshots are reviewed separately.
- The complete island quest and the equipment/fade/survival upgrade/death/retry browser flows are regression checks. Long survival stress disables damage and checks stability, not balance.
- These checks do not establish human enjoyment or native iOS Safari compatibility.

## Source-ID ledger

All rows below are **adapted**. Links lead to the original handler source; the public guide explains the implemented counterplay.

| ID | Entry | Category | Behavior |
| --- | --- | --- | --- |
| 09 | [Octorok](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_octorok.asm) | enemy | shooter |
| 0B | [Moblin](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_moblin.asm) | enemy | shooter |
| 0D | [Tektite](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_tektite.asm) | enemy | hopper |
| 0E | [Leever](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_leever.asm) | enemy | burrow |
| 0F | [Armos Statue](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_armos_statue.asm) | enemy | statue |
| 10 | [Hiding Ghini](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_ghini.asm) | enemy | ghost |
| 11 | [Giant Ghini](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_ghini.asm) | enemy | ghost |
| 12 | [Ghini](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_ghini.asm) | enemy | ghost |
| 14 | [Moblin Sword](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_moblin_sword.asm) | enemy | duelist |
| 15 | [Anti Fairy](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_anti_fairy.asm) | hazard | bounce |
| 16 | [Spark Counter Clockwise](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_spark.asm) | hazard | perimeter |
| 17 | [Spark Clockwise](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_spark.asm) | hazard | perimeter |
| 18 | [Pols Voice](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_pols_voice.asm) | enemy | hopper |
| 19 | [Keese](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_keese.asm) | enemy | bat |
| 1A | [Stalfos Aggressive](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_stalfos_aggressive.asm) | enemy | hopper |
| 1B | [Zol](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_zol.asm) | enemy | slime |
| 1C | [Gel](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_zol.asm) | enemy | gel |
| 1E | [Stalfos Evasive](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_stalfos_evasive.asm) | enemy | evasive |
| 1F | [Gibdo](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_gibdo.asm) | enemy | mummy |
| 20 | [Hardhat Beetle](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_hard_hat_beetle.asm) | enemy | beetle |
| 21 | [Wizrobe](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_wizrobe.asm) | enemy | wizard |
| 23 | [Like Like](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_like_like.asm) | enemy | grabber |
| 24 | [Iron Mask](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank3.asm) | enemy | armored |
| 27 | [Spike Trap](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_spike_trap.asm) | hazard | trap |
| 28 | [Mimic](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_mimic.asm) | enemy | mirror |
| 29 | [Mini Moldorm](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_minimoldorm.asm) | enemy | worm |
| 2A | [Laser](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_laser.asm) | hazard | turret |
| 2C | [Spiked Beetle](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_spiked_beetle.asm) | enemy | spiked |
| 45 | [Boulders](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_boulders.asm) | hazard | boulder |
| 50 | [Boo Buddy](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_boo_buddy.asm) | enemy | boo |
| 51 | [Ball and Chain Trooper](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_knight.asm) | enemy | flail |
| 55 | [Bouncing Bombite](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_bombite.asm) | enemy | bombite |
| 56 | [Timer Bombite](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_bombite.asm) | enemy | timer-bomb |
| 57 | [Pairodd](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_pairodd.asm) | enemy | teleporter |
| 59 | [Moldorm](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_moldorm.asm) | boss | moldorm |
| 5A | [Facade](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_facade.asm) | boss | facade |
| 5B | [Slime Eye](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_slime_eye.asm) | boss | slime-eye |
| 5C | [Genie](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/04_genie.asm) | boss | genie |
| 5D | [Slime Eel](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/05_slime_eel.asm) | boss | slime-eel |
| 5E | [Gohma](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/05_ghoma.asm) | boss | gohma |
| 5F | [Master Stalfos](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_master_stalfos.asm) | miniboss | master-stalfos |
| 60 | [Dodongo Snake](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/05_dodongo_snake.asm) | miniboss | dodongo |
| 62 | [Hot Head](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/05_hot_head.asm) | boss | hot-head |
| 63 | [Evil Eagle](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/05_evil_eagle.asm) | boss | eagle |
| 65 | [Angler Fish](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/05_angler_fish.asm) | boss | angler |
| 7A | [Crow](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_crow.asm) | enemy | crow |
| 7C | [Giant Goponga Flower](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_giant_goponga_flower.asm) | enemy | flower |
| 7E | [Goponga Flower](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_goponga_flower.asm) | enemy | flower |
| 7F | [Turtle Rock guardian](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_turtle_rock_head.asm) | miniboss | turtle |
| 81 | [Rolling Bones](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_rolling_bones.asm) | miniboss | rolling-bones |
| 87 | [Desert Lanmola](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_desert_lanmola.asm) | miniboss | lanmola |
| 88 | [Armos Knight](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_armos_knight.asm) | miniboss | armos-knight |
| 89 | [Hinox](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_hinox.asm) | miniboss | hinox |
| 8E | [Cue Ball](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_cue_ball.asm) | miniboss | cue-ball |
| 8F | [Masked Mimic (hostile)](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_masked_mimic.asm) | enemy | mirror |
| 90 | [Three Of A Kind](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_three_of_a_kind.asm) | enemy | three-kind |
| 91 | [Anti Kirby](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_anti_kirby.asm) | enemy | suction |
| 92 | [Smasher](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_smasher.asm) | miniboss | smasher |
| 93 | [Mad Bomber](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_mad_bomber.asm) | enemy | bomber |
| 99 | [Water Tektite](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_water_tektite.asm) | enemy | water-hop |
| 9A | [Flying Tiles](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_flying_tiles_spawner.asm) | hazard | tile |
| 9B | [Hiding Zol](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_hiding_zol.asm) | enemy | burrow-slime |
| 9C | [Star](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_star.asm) | enemy | star |
| 9E | [Fireball Shooter](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_fireball_shooter.asm) | hazard | emitter |
| 9F | [Goomba](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_goomba.asm) | enemy | walker |
| A0 | [Peahat](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_peahat.asm) | enemy | peahat |
| A1 | [Snake](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_snake.asm) | enemy | snake |
| A2 | [Piranha Plant](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | plant |
| A9 | [Blooper](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_blooper.asm) | enemy | blooper |
| AA | [Cheep Cheep Horizontal](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_cheep_cheep.asm) | enemy | fish |
| AB | [Cheep Cheep Vertical](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_cheep_cheep.asm) | enemy | fish |
| AC | [Cheep Cheep Jumping](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_cheep_cheep.asm) | enemy | fish |
| AE | [Winged Octorok](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_wingedoctorok.asm) | enemy | winged |
| B0 | [Pincer](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_pincer.asm) | enemy | pincer |
| B2 | [Beetle Spawner](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_beetle_spawner.asm) | enemy | beetle-spawner |
| B9 | [Buzz Blob](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_buzz_blob.asm) | enemy | electric |
| BA | [Bomber](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_bomber.asm) | enemy | bomber |
| BB | [Bush Crawler](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/07_bushcrawler.asm) | enemy | bush |
| BC | [Grim Creeper](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_grim_creeper.asm) | miniboss | creeper |
| BD | [Vire](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_vire.asm) | enemy | vire |
| BE | [Blaino](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_blaino.asm) | miniboss | boxer |
| BF | [Zombie](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_zombie.asm) | enemy | zombie |
| C5 | [Urchin](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_urchin.asm) | enemy | urchin |
| C6 | [Sand Crab](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_sand_crab.asm) | enemy | crab |
| CB | [Zora](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/18_zora.asm) | enemy | zora |
| CC | [Fish](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_fish.asm) | enemy | fish |
| D7 | [Thwimp](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_thwimp_thwomp.asm) | hazard | thwomp |
| D8 | [Thwomp](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_thwimp_thwomp.asm) | hazard | thwomp |
| D9 | [Thwomp Rammable](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_thwimp_thwomp.asm) | hazard | thwomp |
| DA | [Podoboo](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_podoboo.asm) | hazard | lava-hop |
| DB | [Giant Bubble](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/19_giant_bubble.asm) | hazard | bubble |
| E0 | [Monkey](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_monkey.asm) | hazard | monkey |
| E2 | [Flame Shooter](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_flame_shooter.asm) | hazard | flame |
| E3 | [Pokey](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_pokey.asm) | enemy | pokey |
| E4 | [Moblin King](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_moblin_king.asm) | miniboss | moblin-king |
| E6 | [Nightmare](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_final_nightmare.asm) | boss | nightmare |
| E9 | [Color Shell Red](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | shell |
| EA | [Color Shell Green](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | shell |
| EB | [Color Shell Blue](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | shell |
| EC | [Color Ghoul Red](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | color-ghoul |
| ED | [Color Ghoul Green](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | color-ghoul |
| EE | [Color Ghoul Blue](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | color-ghoul |
| F2 | [Flying Hopper Bombs](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | hazard | hopper-bomb |
| F3 | [Hopper](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | enemy | hopper |
| F4 | [Avalaunch](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | miniboss | avalaunch |
| F5 | [Bouncing Boulder](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | hazard | boulder |
| F8 | [Giant Buzz Blob](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | miniboss | giant-electric |
| F9 | [Hardhit Beetle](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/bank36.asm) | boss | hardhit |

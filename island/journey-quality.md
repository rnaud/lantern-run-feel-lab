# Journey and artwork pass

This pass connects four systems: an eleven-room item dungeon, twelve refined common enemy profiles, spatial encounter compositions, and named biome destinations. The new asset atelier starts a separately switchable original-art migration.

## Enemy implementation and evidence

`common-enemies.mjs` refines twelve source entries. Native health, contact damage and weapon responses continue to come from `native-monsters.mjs`. Timing units are fixed 60 Hz ticks. Native 4.4 pixel velocity bytes convert to tile displacement by dividing by 256.

| Entry | Source evidence used | Current implementation / limits |
| --- | --- | --- |
| Octorok, Moblin | `03_octorok.asm`, `03_moblin.asm`, shared roaming routine: $08 movement and masked walk/rest countdowns | Cardinal roam, stop, locked firing direction, line-of-sight and recovery; a 22-tick visible warning is a demo addition |
| Tektite | `06_tektite.asm`: $10 diagonals, optional $14 pursuit vector; $10–$17 launch velocity, per-frame gravity and landing countdown | Ballistic height, committed travel, landing rest; representative $14 velocity instead of every native random branch |
| Leever | `04_leever.asm`: hidden/emerging/travel/sinking sequence, $1F emergence and $08 movement | Visible ground tell, emergence, committed motion, sinking; bounded return to its home is an adaptation |
| Keese | `06_keese.asm`: ±32px activation square, $0E trigonometric speed table, 80–143 flight ticks and 32 rest ticks | Proximity wake, turning flight and rest; analytic angle samples approximate the native integer table; added launch warning |
| Aggressive Stalfos | `06_stalfos_aggressive.asm`: $08/$10 movement branches and $28 countdown | Ballistic pursuit hop, locked landing direction, recovery; selected movement state, not all thrown-bone behavior |
| Zol, Gel | `06_zol.asm`: separate large/small movement and jump states; source weapon response and split | Different hop tempo/size; native response-driven split and shared defeat ownership; no full Gel cling sequence |
| Evasive Stalfos | `15_stalfos_evasive.asm`: sword-responsive evasive state and $12 vertical launch | Retreat hop after a visible sword, then recovery; no omniscient anticipation before sword input |
| Hardhat Beetle | `06_hard_hat_beetle.asm`: component velocities approach targets by one fractional unit | Inertial pursuit, sword shove, pit defeat; arena-bounded collision |
| Iron Mask | bank 3 handler, frontal defense and hookshot removal | Cardinal walking, rear damage and hook removal; timing remains an adaptation |
| Spiked Beetle | `07_spiked_beetle.asm`: $06 walk, $18 dash, $18 warning, $80 dash limit | Cardinal alignment, committed charge, shield flip and exposed interval; simplified bounce/flip height |

Source checkout: [LADX-Disassembly pinned revision](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities). Original animation capture frames are selected for the Tektite's ground/air state, Keese rest/flight, Stalfos jump and Gohma eye opening. This is not frame-perfect emulation. Added warnings and group-pressure spacing deliberately change the experience.

## Encounter composition

Overworld encounter records own an approach, a retreat lane, a habitat and existing cover. Cover only counts if the actual tree/rock/assembly collides. Compatible forest, prairie, lowland and foothill sites may receive a second creature at a legal separated position; seeded groups space newly committed attacks. Village approaches remain safe. No terrain is erased to force an encounter into a site.

The vault adds a shield-flip lane with side pits, a keeper arena, and a two-lane gallery with pillars, a ranged sentry and a hopping skeleton. Players can retreat through the entrance; clearing permanently opens the forward gate. The boss gate checks the item, actual traversal lesson and gallery clear together.

## Overworld destinations

`destinations.mjs` assigns all 24 regions a named focal destination, a terrain-specific instruction and an existing interior/reward/feature relationship. New reward chests have accessible approach stances. Roadside signs avoid doors and chest-opening positions. The selector and atlas trace a real walkable route for current equipment; they do not draw a straight line over mountains or water. Existing mountain/grotto connections remain shortcuts; the vault adds a persistent return loop.

The broad geography still uses geological bands and the existing seeded road network. This pass does not replace it with an unrestricted continent generator. Named destinations and route graphs do not by themselves prove memorable exploration.

## Artwork scope

See [the atelier coverage](../atelier/README.md). The first batch is original code-generated art; the procedural game mode still falls back to native art for unconverted entries. Layout and simulation are held constant during artwork comparisons. Presets and game saves are separate.

## Quality boundaries

Connectivity, normal-health controller completion, item dependencies, once-only rewards and save/reload are mechanically testable. Newcomer readability, difficulty, visual preference and enjoyment still need human playtests. Browser checks use Chrome and emulated touch; they do not establish physical iOS Safari behavior.

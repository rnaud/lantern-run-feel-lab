# Enemy fidelity: what is actually implemented

The previous 108-entry roster was not 108 faithful AI ports. Its generic families
made distinct bosses act alike, and whole-body captures made moving chains rigid.
The machine-readable [audit](enemy-port-audit.json) separates the current routes.
No entry is claimed to be bit-for-bit equivalent to the original engine.

## This correction

- Moldorm / Mini Moldorm: original 16-angle velocity table, turn cadence, position
  history, independently rendered segments; Moldorm's actual tail owns its sword
  hit region. Low-health / hit rage accelerates travel. Arena collision is adapted.
- Lanmola: emergence, rise, crest and burrow phases; six delayed body positions
  with their own height and visibility. Source component tables supply headings.
- Anti-Fairy / Giant Bubble: independent horizontal and vertical reflections.
- Cue Ball: cardinal circuit, stopped corners, hit spin and reversal. Its practice
  arena and rear-hit classification still differ from the original room.
- Rolling Bones: a rolling, bouncing, decelerating bar that must be jumped;
  approach, push and leap states replace the invented rock spread.
- Dodongo: three swallowed young bombs, digestion, then defeat. Nearby explosions
  no longer damage it. The body follows its recorded route.
- Gohma: patrol, horizontal dash, downward lunge/return, eye preparation, 48-tick
  eye opening and projectile. Approach below it to provoke its decisions.
- Moblin King: hopping alignment, single arrows, horizontal charge, wall crash and
  vulnerable recovery. A charge missing its wall does not expose him. The survival
  stress controller now kites him into a real arena wall rather than waiting idle.
- Hinox / Smasher: separate roam/grab/bomb and retrieve/lift/aim/throw sequences.
  Hinox capture blocks movement until release. Smasher's ball has native component
  art and a real thrown trajectory: only collision damages him; a miss remains a
  recoverable ball. Collision dimensions and player throw physics are adapted.
- Field/dungeon corrections: stationary Wizzrobe appearance/cast, axis-aligned
  Snake dash, wall-following Sparks, Ghini drift, Gibdo wandering, Armos awakening,
  Pols Voice hops, Spike Trap extension/return, mirrored movement, Crow flight,
  Water Tektite acceleration/braking, Star bounce, Pincer extension, Bush Crawler
  scuttle, anisotropic Sand Crab speed, and water-only Zora emergence.
- Pairodd: 32-frame disappearance, mirrored room position, 64-frame return and
  aimed projectile. Boo reacts to the sword's middle pose, with a separate
  disappearance/mirror/return sequence; player gaze does not freeze it.
- Sword Moblin: cardinal patrol, 16-frame alert and retargeted chase. Like Like:
  actual capture, eight separate escape presses, shield theft and level-two shield
  protection. Anti-Kirby: directional inhale, capture and spit. Both capture and
  suction use shared player physics across the demos.
- Peahat: rotor acceleration, rise, flight, deceleration and grounded vulnerability.
  Armos Knight: wake, shake, tracking hops, rise/hang/slam and grounded-player stun.
  Anchored Goponga flowers, scanning Beamos sensors, Bomber dodge/dropped bombs,
  and Zombie rise/walk/sink also have separate handlers. Native Zombie spawning is
  adapted to one reusable authored burrow for the practice encounter.


These are **44 source-informed rewrites** plus the existing 12 common profiles.
The other **52 roster entries still use legacy adaptations**. That is a remaining
implementation gap, not something covered by a successful roster smoke test.
Complex boss scripts (Genie, Slime Eye/Eel, Evil Eagle, Nightmare, color bosses),
source child projectiles, side-view physics and room-specific mechanics need
further translation and native trace comparison. The complete per-entry list is
in the audit. Do not describe this release as completing the requested full port.

## Artwork and verification

The body atlas now preserves 622 captured frames. A second atlas contains 258
independently anchored renderer components, including complete known component
tables for chain headings, Wizzrobe poses, Rolling Bones' bar and Smasher's ball. The extraction
budget cannot discard a newly observed state/variant just because walking filled
the early sample pool. These counts do not establish animation completeness.

`test-source-enemies.mjs` checks tail-only sword collision, per-axis reflection,
one stationary Wizzrobe cast, three live-bomb ingestion, bar movement, and Gohma's
opening, mirrored teleports, capture/escape, shield protection, actual ball misses
and hits, and the King's alignment/crash distinction. `bestiary/test-source-browser.mjs` records live frame sequences for eight
encounters. The full roster, equipment, survival, world and dungeon tests remain
separate regression checks. [Recorded results](enemy-validation.json) include seven
completed dungeon seeds and the full live-keyboard dungeon run. Headless Chrome is not physical iOS Safari testing.

Source: [LADX-Disassembly at the pinned revision](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities).

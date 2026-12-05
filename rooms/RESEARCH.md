# Purposeful rooms: a focused Link’s Awakening source study

The useful lesson is to design **relationships before distributions**: an entrance frames a problem, geometry supports an action, an actor gives that geometry pressure, and a consequence acknowledges what the player did. Randomly placing individually plausible dungeon objects misses those relationships.

That is an interpretation to test, not recovered designer intent. This repository is a disassembly into assembly source, not a modern game-engine recompilation. Inspection is pinned to [commit 2a5c2c0](https://github.com/zladx/LADX-Disassembly/tree/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03). I cross-read seven Indoor A room records, their actor lists and event entries, selected reward entries, the wall-template loader, trigger/effect handlers and two reactive actor handlers. I did not build a ROM, verify binary matching, run the original game or audit every dungeon. Source labels and comments are reverse-engineering annotations, not original design documents.

## What the data and code actually establish

**Rooms have several coordinated layers.** An indoor header selects animation, a floor and a wall template. Object records describe individual placements, horizontal/vertical runs and warps. Actors and room events live in separate tables. The runtime has reusable wall-border templates. This is a compact representation of authored rooms; it is not evidence that the original designers used procedural generation. It suggests an adaptation: generate a room contract and related placements before surface decoration. [Room format](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/tools/lib/map_parser.py#L200-L295), [wall templates](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/bank14.asm#L5-L107).

**Many rooms couple a condition to a consequence.** The event byte packs a trigger and an effect; runtime dispatch checks the trigger and selects an effect. The vocabulary goes beyond killing enemies: buttons, torch lighting, block arrangements, ordered kills and other special conditions can open shutters, reveal a chest or stairs, or drop an item. The engine’s room-level event is only one layer of behavior; actors can implement additional rules. [Event vocabulary](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/constants/events.asm), [dispatch](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/events.asm#L1-L29).

The sample below uses hexadecimal room IDs from the source. “Design reading” is my interpretation. It does not claim these rooms occur in this order or that their full solutions are apparent on entry.

| Room | Cross-read observation | Design reading |
| --- | --- | --- |
| A03 | Two spiked-beetle actors and an owl; event `$A1` means clear relevant enemies → reveal stairs. | An encounter can change how the space connects, not just award currency. |
| A04 | Repeated `$A6` placements, one `$A7` block, a spark and owl; `$22` couples a single block push to shutter opening. The pushed-block handler resolves that trigger. | A small spatial exception can be the main interaction; a supporting hazard need not become the victory condition. |
| A0B | Four spike traps occupy the four inset corners; clustered central objects; room event `$00`. | Actor placement and movement can make a room interesting without a global “clear the room” rule. |
| A13 | Hardhat beetle and two gels; `$63` means button → chest. Reward table at this index contains a small key. | Pressure, trigger and reward are different roles, not interchangeable objects. |
| A16 | Two hardhat beetles; `$81` means relevant-enemy clearance → key drop. | A compact encounter can serve progression. Terrain/actor interaction deserves a runtime test before judging its difficulty. |
| A27 | Paired movable blocks, grouped terrain, three listed enemy actors; `$66` means ordered kills → chest, with a nightmare-key reward entry. | Walkability alone cannot validate a puzzle; action history matters. This is also a counterexample to “the solution must be obvious at first glance.” |
| A31 | One spark; `$25` means light torches → shutters. The predicate requires two lit torches. | An active threat can coexist with a noncombat objective. |

The table is supported by [room layouts](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/rooms/indoors_a.asm), [placed actors](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/entities/indoors_a.asm), [event entries](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/events/dungeons.asm#L1-L8), [reward entries](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/data/chests/indoors_a.asm#L7-L56), and the [pushed-block handler](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/03_pushed_block.asm). Actor coordinates are vertical then horizontal. A27’s third actor is labeled `ENTITY_MOBLIN` in the actual table; a generic event comment gives a different enemy example. I follow the table and predicate rather than treating that comment as authoritative.

## Why a small screen can feel alive

**It reacts to where you are.** The spike trap stores its origin, checks alignment with the player, moves along the corresponding axis, pauses and returns. Separate velocity tables give its advance and retreat different rates. Sounds accompany activation and contact. Four copies placed in corners therefore produce a spatial situation, not four independent decorations. A proposed adaptation is to establish predictable threat lanes and a readable warning; the workshop’s explicit one-beat warning is newly designed, not a timing value recovered from this code. [Trap state machine](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/06_spike_trap.asm).

**It visibly acknowledges a change.** A hit-triggered crystal switch checks an animation-stage guard, starts a countdown and plays a switch sound. This supports feedback tied to an accepted interaction. The code alone does not establish how noticeable it is to a newcomer. [Switch handler](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/entities/15_crystal_switch.asm#L7-L40).

**Rooms have history, with specific reset rules.** Room status includes directional door bits, event bits and a visited bit. Miniboss handling also records completion and creates a warp consequence. This supports designing return states explicitly; it does not mean all doors or enemies stay cleared. Chest reveal additionally considers the player’s current position before choosing its reveal placement—a reminder to validate consequences while the player occupies the room. [Room status](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/constants/gameplay.asm#L321-L333), [miniboss/shutter handling](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/events.asm#L182-L241), [chest reveal](https://github.com/zladx/LADX-Disassembly/blob/2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03/src/code/events.asm#L290-L319).

## What we should apply

1. Give each room a job in the journey: orient, teach, challenge, connect, reward or let the player recover. A room can combine jobs when they reinforce one another.
2. Compose a first impression: entry space, a focal relationship and supporting geometry. Make the problem legible while preserving discoveries.
3. Reserve action space, including pushing stances, safe observation, enemy approaches and the route after a change.
4. Place actors according to their behavior. A reactive lane can matter more than adding another enemy.
5. Make changes readable and decide what survives a return visit.
6. Generate connected relationships, then vary them. Validate the relevant state machine, not only floor connectivity.
7. Judge sequences as well as rooms. Constant puzzles or constant rewards can flatten the rhythm even when each screen works in isolation.

These are generalized design heuristics. The source does not justify claims that every original room has exactly one idea, that all goals are immediately readable, or that a fixed density/symmetry/grid size produces fun.

## What was built from the interpretation

The original **Room Workshop** has four grammars: relay seal, pushable stone, reactive causeway and quiet reward. Its art, layouts and code are independently authored. The same dependency-free simulation runs in the portable level-design skill and the browser demo. The player can inspect purpose, cause/consequence and return state, change the seed, undo, reset, view a safe route and export a blueprint.

It deliberately has a small vocabulary: the 512-seed check found 4 relay geometries, 4 push geometries, 10 crossing geometries and 2 sanctuary geometries, excluding decorative differences. That is structured variation, not 512 distinct puzzles. The search includes player, stone, latched gate, reward and trap phase, and excludes damaging transitions. It establishes a safe solution and return route, not recovery from every bad push. Undo/Reset provide recovery. The demo uses discrete beats, has no audio, and does not yet generate connected dungeon progression, key budgets or global puzzles.

Human test: play before enabling the design lens. State what matters on arrival; predict one consequence; try a plausible wrong action; return after completing the room. Record confusion separately from puzzle-solving time. Compare a later generator against a baseline with matched movement, art, objects, inputs and play order before claiming a readability benefit. No human results have been collected, and this workshop is not itself a controlled A/B experiment.

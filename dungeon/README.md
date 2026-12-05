> These notes describe the archived procedural-art experiments. [Play the new worlds](../README.md); [open this earlier demo](classic.html).

# Rainbell — a pocket dungeon

**[Play Rainbell](https://rnaud.github.io/lantern-run-feel-lab/dungeon/classic.html)**

An original nine-screen dungeon with a Game Boy Color–inspired presentation. Find the ember lantern, kindle the Fern and Tide hearths, retrieve the brass key and ring the rain bell. Three optional moon moths reward exploration. Either hearth can come first; the key can be collected before the lantern.

The [Tile Garden](materials.html) previews and exports the original procedural materials. A [ROM-backed visual study](MATERIAL-STUDY.md) informed their clustered detail, matching wall edges, regional palettes and water animation. Extracted reference art remains local and is not served here.

All art is drawn in code: a seeded atlas of 16×16 pixel tiles, five regional palettes, animated water, plants, small creatures, objects and character poses. The game renders to a 160×144 canvas, including its status strip, and scales by whole integers with smoothing disabled. It uses no downloaded sprites, Nintendo layouts, ROM data or external fonts. The page around the game is ordinary responsive HTML/CSS. This is era-inspired art, not hardware-accurate emulation.

The dungeon topology and interaction groups are deliberately authored. The seed varies tile texture and corner decoration; it does **not** generate a new progression graph. This choice preserves the rooms' purposes while exploring procedural tile art.

## Play

| Control | Action |
| --- | --- |
| Arrows / WASD | Move in short, animated tile steps; walk into a stone to push it |
| Space / X / on-screen A | Interact with the adjacent object you face; use the lantern |
| M | Open or close the discovered-room map |
| Escape | Pause; close the map if it is open |
| R | Reset the stone vault's stone and player position, retaining earned progression |

The watchers act on steps and actions, rather than elapsed time. They warn when you enter their row and fire on your next beat. Move off the row. The spring restores hearts; losing all hearts returns you to Moss Gate with your discoveries intact. Map and pause stop gameplay input. Reduced-motion mode removes sliding screen transitions and walking interpolation, and freezes ambient animation.

Progress automatically saves in this browser, separately for each seed. Saves stay local; there is no account or analytics. The seed in the URL shares the visual world, not your progress. “Restart this adventure” asks before deleting that seed's saved run. Sound starts off; enable it for synthesized cues and a small procedural score.

## Room purposes and progression

| Screen | Purpose and consequence |
| --- | --- |
| Moss Gate | Establish the north route and two side branches; a sign names the destinations |
| Lantern Hall | Give the lantern, offer a keeper's hints, and expose the final gate early |
| Stillwater | Quiet recovery and an optional moth, with a connection to the west route |
| Weight of Stone | A safe pushing puzzle opens the key alcove; reset supports experimentation |
| Root Gallery | Teach the lantern's first use on a blocked passage; remember the cleared route |
| Watcher's Ford | A reactive crossing asks the player to read and leave a dangerous row |
| Fern Hearth | Reward the root-clearing lesson with a permanent objective change |
| Tide Hearth | Reuse the lantern after a different approach, with an optional side discovery |
| The Rain Bell | Converge both hearths and the key; provide a clear ending and continued exploration |

```mermaid
flowchart LR
  Lantern --> Roots
  Roots --> Fern[Fern Hearth]
  Lantern --> Tide[Tide Hearth]
  Crossing[Watcher crossing] --> Tide
  Stone[Stone on socket] --> Key[Brass key]
  Fern --> Gate[Bell gate]
  Tide --> Gate
  Key --> Gate
  Gate --> Bell[Ring the bell]
```

The bell gate applies at every entrance to the bell room, consumes the key once and stays unlocked. Alternate entrances become useful return routes after unlocking. Opened roots, the stone grate, the chest, moths and hearths persist. Threat readiness resets on entering a screen. The room graph is a connected 3×3 arrangement, with the gated bell room at the north center.

This applies the level-design and progression skills to room roles, landmarks, prerequisites and return states; movement and camera skills to prompt tile steps and stable screen framing; animation to visible walking/idle states; audio to distinct accepted-event cues. It extends the [room workshop](../rooms/) into an adventure, rather than adding a new treatment to the earlier frozen A/B comparisons. The snapshot records the skill inputs used.

## Main files

| File | Responsibility |
| --- | --- |
| `world.mjs` | Nine-room layout, collision, puzzle and inventory transitions, hazards, gate checks, save validation |
| `tiles.mjs` | Seeded tile atlas, regional palettes, procedural sprite drawing, small pixel font |
| `materials.mjs` | Original four-index floor, wall, foliage, water and root grammars |
| `materials.html`, `material-lab.mjs` | Tiling preview, 8×8 construction overlay and generated PNG download |
| `render.mjs` | Tile composition, animated objects, player poses, HUD, map and screen scrolling |
| `app.mjs` | Keyboard/touch input, short input queue, interpolation, pause, persistence, responsive scaling |
| `audio.mjs` | Bounded Web Audio voices, event cues, optional melody, pause/resume |
| `index.html`, `style.css` | Game frame, notebook, controls, local save feedback, responsive layout |
| `route-tools.mjs` | Test-only state-aware search; never imported by the playable app |
| `test.mjs`, `test-browser.mjs` | Progression/negative fixtures and a complete real-input browser playthrough |

## Validation and limits

From the repository root:

```sh
node dungeon/test.mjs
python3 -m http.server 8765 --bind 127.0.0.1
# With an isolated Chrome debugging endpoint on port 9337:
node dungeon/test-browser.mjs
```

[Simulation results](test-results.json) cover nine complete routes across three art seeds and three exploration orders, every intermediate save, all eight key/hearth gate combinations, repeat entry, a cornered stone and reset, warning/dodge/damage, rescue retention, healing, duplicate reward prevention and invalid saves/connections. Identical route lengths across seeds are expected because the seeds do not change geometry.

[Browser results](browser-results.json) cover a full nine-screen completion using actual keyboard events, mid-run reload, pause/map input, integer pixel scaling, real touch movement, reduced motion and runtime errors. The audio graph was exercised with the browser muted; listening quality and physical-device latency remain unverified. Screenshots record the desktop, mobile and individual room views.

These checks establish functionality along the tested routes. They do not establish novice readability, difficulty, replayability or enjoyment. The short beat-based movement/hazard model is an intentional prototype constraint, not an attempt to reproduce a specific original game's real-time controller.

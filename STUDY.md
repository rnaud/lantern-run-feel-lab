# Little Experiments: study plan

The current material-color release is `feel-lab-2.2-color`. All eight comparisons use the common sprite/tile source through `shared/art.mjs`. Simulations and layouts retain their behavior; art and its animation adapters have changed. Fresh local ratings keep these observations separate from earlier vector and muted-pixel presentations; earlier local stores remain intact. [Art mappings and record handling](shared/README.md).

[Play the new lab](https://rnaud.github.io/lantern-run-feel-lab/lab/). The original Lantern Run comparison remains available at the site root with its original controller implementations and skill snapshot.

This collection tests concrete applications of ten skills through eight comparisons across five small games. Each pair uses the same objective and conventional baseline. It is not an independent with-skills/without-skills generation experiment: the same author knew the skills while writing both. Human preference has not yet been established.

## What changes, what stays fixed

| Experiment | Skill application | Held constant | Player question and possible failure |
| --- | --- | --- | --- |
| Courier: jump timing | Coyote time and fresh-press buffering | Controller acceleration, jump shape/power, course, camera, art | Does forgiveness accept intended jumps? It may soften a desired precision challenge. |
| Courier: reading ahead | Directional camera lead | Movement, forgiveness, collision, course, character art | Can players see the landing earlier? Direction changes may move the frame uncomfortably. |
| Courier: weight in motion | Distance-driven steps, planted stance feet, lean, squash/stretch | Physics, collision, camera and course | Does contact feel convincing? Extra motion may obscure exact positioning. |
| Bell & blade: impact | Local impact pose, recoil and 50 ms hitstop | Range, damage, hit count, enemy telegraph, simulation-time attack recovery, sound | Is impact clearer? The hitstop deliberately changes active elapsed timing and may interrupt flow. |
| Bell & blade: audio | Outcome-specific timbre and small repeat variation | Combat simulation, visuals, event timing and bus level | Can a player distinguish hit/block/miss? Equal bus level is not equal perceived loudness. |
| Tide circuit | Speed-dependent steering and charge/ready feedback | Course, speed cap, acceleration, collisions and drift-to-boost eligibility/payoff | Is steering controllable and the reward readable? Steering and feedback change together. |
| Little convoy | Immediate order cue, recipient acknowledgment, stable slots | Unit speeds, dock order, acceptance and completion radius | Is acceptance and arrival legible? Formations spread units and may take longer than a shared point. |
| Waking garden | Landmark/path distinctions and progress-sensitive objectives/return cue | Geometry, movement, goals, distances and either-order completion | Do players understand the route? Strong guidance can reduce discovery. |

`game-feel-lab` supplies the experimental method. The other nine skills map to these comparisons: movement, camera, animation, combat, audio, vehicle, command, and level design plus progression in the garden. These are representative slices, not exhaustive validation of every technique in each skill.

The animation, combat, vehicle, command and garden comparisons use small bundles. A preference can motivate a narrower follow-up but does not identify each ingredient's independent effect. Simple shared-point commands and direct objective text are valid baseline designs, not intentionally delayed or broken implementations.

## Run a session

1. Use the same device, input method and output settings for both versions of a comparison. Start with the experiment most relevant to the game you are building.
2. Follow the suggested first order, randomized separately from the hidden A/B mapping. Play actively for at least five seconds in each version; ideally finish both objectives and repeat in reverse order.
3. Rate control, clarity and enjoyment separately. Record a concrete moment and choose A, B or no preference before revealing. Ratings start empty. Switching versions starts a fresh attempt.
4. For audio, enable sound before the attempt and keep it on throughout. For the impact experiment, use full effects if comfortable; reduced effects disable the added hitstop/impact presentation and those attempts do not qualify for its paired summary.
5. Reveal after rating. Further play and edited ratings are marked as informed. Export the session JSON. It includes mappings, so opening it can spoil unrevealed comparisons.

Observe where a newcomer hesitates without coaching; record any help. Time, errors and success indicate behavior, not enjoyment. A practice pass can teach the shared level, so first-pass and repeat-pass preferences may differ.

## Measurements and storage

Each attempt records experiment/version, active elapsed time, simulation time, completion, mechanic-specific counts, input methods, sound exposure, reduced-effects exposure and whether identities had been revealed. Pause/hidden-tab time is excluded. Simulation uses a fixed 120 Hz step; large browser stalls are capped rather than caught up without bound. Counts describe this prototype, not original commercial games.

All records remain in browser local storage. No server receives ratings, no accounts are required, and exports contain no requested names or contact information. An anonymous browser ID prevents duplicate exports from counting as different participants. The last 500 attempts are retained. One browser profile represents one participant; use a separate profile for another tester. Original Lantern Run data uses a separate storage key and is preserved.

## Summarize real exports

From this repository directory:

```sh
node lab/analyze-results.mjs participant-1.json participant-2.json > comparison-summary.json
```

The analyzer keeps the latest export per browser ID. For each comparison it requires active pre-reveal attempts in both versions, qualifying audio/effects settings and all three ratings recorded before reveal. It reports paired sample counts, median within-person rating differences and preference counts; missing, informed or nonqualifying data is excluded and counted. A positive difference favors the skill-informed implementation; zero or negative differences remain valid findings. Preference is only counted when explicitly recorded before reveal.

Do not pool the eight games into a universal skill score. Small, self-selected samples and order/learning effects limit inference. Use a consistent failure or preference to select the next specific change, then test that change again. There are currently **no human results**. Automated fixtures are labeled synthetic and are never included as participants.

## Reproduce technical validation

```sh
node test-engine.mjs
node lab/test-core.mjs
node lab/test-analysis.mjs
```

The new core checks both versions of all eight experiments can finish under deterministic scripts. Those scripts have internal state access; their completion times are not novice estimates. They also check grace/buffer consumption and expiry, freeze semantics, equal physics for presentation comparisons, guard outcomes, drift rewards, settled commands, reverse-order collection and render-schedule independence.

Browser checks require an isolated Chrome debugging endpoint and a local server:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# In another terminal, with an isolated Chrome profile on debugging port 9337:
node lab/test-browser.mjs
```

The test clears only this lab's storage in that test browser. Do not point it at a profile holding real ratings. It exercises real keyboard/pointer/touch input, pause, all experiment renderers, persistence, exposure settings and reveal gating. Browser audio stays muted during automation; no listening validation or physical mobile-device performance is implied. Results and reviewed screenshots are under `lab/`.

The [skill snapshot](skill-snapshot-v2.json) records the names and SHA-256 hashes of the ten skill entrypoints and supporting references used for this version. The original snapshot stays frozen. All gameplay, artwork and synthesis in this collection are original; no downloaded source assets or research caches are published.

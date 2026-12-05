# Game Feel Lab

**[Play Little Experiments: the new eight-comparison lab](https://rnaud.github.io/lantern-run-feel-lab/lab/).** Five small games apply all ten generalized skills through focused A/B trials. Read the [study plan](STUDY.md) for coverage, fixed variables, measurements and how to analyze exported player results.

The new implementation lives in `lab/`: `catalog.mjs` defines experiments, `core.mjs` runs the deterministic simulations, `draw.mjs` renders procedural art, and `app.mjs` handles input, sound, randomized labels and local ratings. `analyze-results.mjs` summarizes paired exports. Tests and their results are beside these files. No dependencies or build step are required.

## Original Lantern Run comparison

Two separate playable builds of a small platformer use the same [prompt](PROMPT.txt), level, art and objective. A comparison page lets you switch between them or open either in its own tab. Identities are randomly assigned A/B once per browser and stay hidden until Reveal. Ratings, notes and run metrics stay in local storage and can be exported as JSON.

## Play

Open the public [comparison page](https://rnaud.github.io/lantern-run-feel-lab/), [Game A](https://rnaud.github.io/lantern-run-feel-lab/?game=A), or [Game B](https://rnaud.github.io/lantern-run-feel-lab/?game=B). No installation or account is required.

To run a local copy from this repository directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765/`.

Use A/D or arrows to move; Space, W or Up to jump; R to restart; Escape to pause. On-screen controls support touch. Flags activate checkpoints and collected sparks survive falls. Gather all five sparks and reach the beacon. Both games include the same optional synthesized sound, initially off.

Play A → B, rate each, then try B → A to reduce learning-order bias. Try quick taps, held jumps, direction reversals and narrow landings in each. Rate responsiveness, precision and fun separately. Select a preference before revealing the identities. Initial ratings have no default score. Desktop keyboard is the intended primary comparison device; use the same device for both runs.

## What this experiment can establish

This is a controlled implementation comparison, **not independent prompt-to-game generation**. One assistant wrote both after already learning the skills. A conventional baseline was implemented without a skill-specific tuning pass; the other controller deliberately applies the movement/camera skills. Sharing the level and presentation reduces unrelated differences. Multiple movement/camera policies change together, so a preference does not identify which one caused it.

The [frozen skill snapshot](skill-snapshot.json) preserves the pre-Sakurai-review inputs. The subsequent Sakurai-inspired skill additions were not applied to these controllers or this course. No game source code or assets were copied from the decompilations. All parameters are original and use pixels/seconds. Input forgiveness is an optional modern adaptation, not attributed as a universal N64/GameCube feature.

## Validation

```sh
node test-engine.mjs
```

[Simulation results](test-results.json) verify both controllers complete the identical five-spark course with zero falls, equal maximum speed and full-jump apex, checkpoint restoration, collection retention, pause, timing-window behavior and equivalent simulation at 30/60/144 Hz render schedules. A perfectly scripted route takes about 10 seconds; this is not a measured novice completion time or a speed-based verdict on feel. First-time human play and the A/B ratings remain untested.

[Browser results](browser-results.json) cover real keyboard movement/jump for A and B, pause, persistent labels/ratings, hidden/revealed identities, mobile touch movement, desktop/mobile overflow and absence of JavaScript runtime exceptions. Desktop/mobile screenshots are in `screenshots/` and were visually inspected.

The browser smoke test uses Node's built-in WebSocket client and an isolated Chromium DevTools endpoint; no npm dependencies are required. With an isolated Chrome instance listening on port 9337 and the game server above running:

```sh
node test-browser.mjs
```

The test clears this app's local storage **in that test browser profile**, so do not aim it at a browser profile holding your real ratings. It does not upload any results. Set `CDP_URL` to use another test endpoint.

<details>
<summary>Implementation details — spoilers for the comparison</summary>

- `controller-one.mjs`: conventional direct horizontal speed, ground-only jump acceptance, fixed jump height, centered exponential camera follow.
- `controller-two.mjs`: distinct ground acceleration/braking/reversal/air steering, release-to-shorten jump, 85 ms ledge grace, 95 ms jump buffer, filtered horizontal camera look-ahead.
- Both: 290 px/s top speed, 650 px/s initial upward jump velocity, 1700 px/s² gravity, 120 Hz fixed simulation, identical collision, art, sound and rewards.
- The measured full apex is 121.56 px in both. The tuned controller's tested tap apex is 57.90 px. Its tested stopping distance is 11.18 px versus 0 for the direct controller. These expose tradeoffs; the baseline is not intentionally made slow or broken.
- Labels A/B are randomly mapped to these implementations, so this file cannot identify your local A/B assignment.

</details>

## Publishing

GitHub Pages serves the `main` branch at its root. `.nojekyll` keeps the app as plain static files. Pushes to `main` update the public page automatically. The public repository contains the original game, tests and study snapshot; it contains no decompiled game implementations, ROMs, credentials or player ratings.

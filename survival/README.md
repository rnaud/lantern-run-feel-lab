# Rupee Rush

[Play](https://rnaud.github.io/lantern-run-feel-lab/survival/)

A separate five-minute survival game using the exploration demo’s native actors and shared weapon systems. WASD/arrows move. Attacks aim automatically. L/C jumps after acquiring the feather. Escape pauses. Touch movement and jump are available; long presses do not select control text.

Enemies now come from progressive pools of Octoroks, Moblins, bats, slimes, jumping and evasive skeletons, worms, snakes, crabs, mummies, wizards, Bombites, Pairodds, Vires and Pokeys. The final champion is a Moblin King with a telegraphed charge and grounded recovery opening after every charge, including a miss. This survival adaptation allows automatic weapons to punish it in the larger arena; the source-based field-guide behavior is unchanged. Counter-item-only puzzle enemies stay in the field guide.

Enemies arrive in ten escalating 30-second waves. The first minute contains only bats and slimes; ranged and more complex threats arrive later. Spawns warn for 1.25 seconds, begin 7–10 tiles away, and cancel within three tiles of the player. The regular enemy cap is 28, with one reserved champion slot. Warning rings mark spawn locations; arrivals cancel if you approach too closely. Enemy defeat effects finish before rupees become collectible. Collect rupees for experience, pause to choose one of three powers, restore one heart, then resume with two seconds of protection. Passive recovery restores half a heart every 30 seconds; Healing Song improves that interval. Defeat the marked champion and survive five minutes to win. A defeat offers a fresh run with the same seed.

The seed determines terrain patches, arrival sequences and upgrade choices. Starting equipment is an automatic sword and bow, plus a rupee magnet. You begin with six hearts. Active powers add arrows, bombs, firebolts, boomerangs, hookshot attacks and powder. Other original item categories become utility powers: shielding, movement speed, damage, jumping, healing and treasure value. Ammunition is unlimited; own bombs are safe here. These are survival-mode adaptations, not source-game rules.

| File | Contents |
| --- | --- |
| `../island/view.mjs`, `../island/ranged-pressure.mjs` | Shared camera bounds and optional survival-only firing permission, warning, projectile budget and speed. |
| `test-fairness.mjs`, `test-browser.mjs` | Offscreen and edge attack tests, warning/cancellation, damage recovery, real keyboard/touch play and rendered warning evidence. |
| `balance-probe.mjs`, `balance-results.json` | Position-only pickup/avoidance bot and eight-seed before/after difficulty comparison. |
| `engine.mjs` | Seeded arena, wave director, spawn warnings, auto-targeting, XP thresholds, upgrade selection/caps, final champion and win/defeat state. |
| `app.mjs` | Fixed-tick loop, keyboard/touch input, pause/upgrade/end screens, sound toggle and independent best score. |
| `index.html`, `style.css` | Responsive game page and upgrade cards. |
| `test-engine.mjs` | Determinism, spawn legality, pause/choice rules, caps, long all-weapon simulation and ending gates. |
| `../island/` | Shared collision, combat, equipment, projectiles, drops, native art and control behavior. |

Exploration saves are untouched. Only the best defeat count persists under `wayfarer:rupee-rush:best`; active survival runs restart on reload. Tests do not establish that the difficulty or upgrade balance is fun. See the [logic audit](../island/logic-audit.md) for source fidelity and remaining gaps.

The survival camera now shows **20 × 16 tiles** (320 × 256 native pixels), twice the width and height of the adventure view. Character and tile art stay at native resolution; weapons, effects and spawn rings share the wider viewport. The adventure camera keeps its existing size.

Ranged attacks require the enemy to be fully inside that same clamped view, with a one-tile inset, for at least 45 ticks. A committed attack adds a visible **36-tick (0.6-second) ! warning**; the enemy holds position and locks its shot during that warning. Leaving view, being stunned or dying cancels it. New volleys are spaced by 54 ticks, limited to two projectiles per volley and six live/reserved projectiles total. Enemy projectiles move at no more than 1.2 pixels per tick; projectiles outside the view are discarded before they can return from unseen space. These are survival adaptations; exploration does not opt into them.

Weapon cooldowns now advance during other attacks, so automatic weapons no longer delay one another's refire timers. Enemy HP and arrival pressure grow more slowly; incoming hits cost at most half a heart and give 100 ticks of recovery. These are explicit balance changes, not merely presentation changes.

Run `node survival/test-engine.mjs` and `node survival/test-fairness.mjs`. With a local server and isolated Chrome DevTools endpoint, run `CDP_URL=http://127.0.0.1:9341 SITE_URL=http://127.0.0.1:8769/ node survival/test-browser.mjs`.

The same position-only collector/avoidance script was tested over eight fixed seeds for two minutes. Before this tuning, six died before the limit; afterward, all eight reached it and earned their first upgrade in 13–19 seconds (previously 27–78 seconds among runs that earned one). This measures a more forgiving opening under that policy, not human difficulty or enjoyment.

The **full effects** presentation adds CodeManu's CC0 animated hit, magic, fire
and halo sheets, with custom sword sweeps, projectile trails, damage numbers,
rupee sparkles, kill-chain milestones and power-up celebrations. Numbers reflect
resolved HP loss; blocking and harmless stuns do not produce damage numbers.
Pickup text counts collected XP and combines rapid pickups. The chain is a
visual celebration, not a hidden XP/damage multiplier. Its timeout is 3.5 seconds
without a kill. All of this is isolated from simulation RNG and balance.

Effects are capped at 48 bursts, 220 particles and 28 labels. The player's body
is masked out of opaque effects; enemy firing badges and hostile projectile
outlines render above celebrations. **Effects: calm** removes particle showers,
trails and pickup text and reduces bursts. It is the default for reduced-motion
preferences. There are no full-screen flashes or camera shake. Sound remains
opt-in; pickup runs climb a pentatonic sequence and milestones play short
arpeggios, with voice/rate limits. Muting closes the audio context to stop queued
sounds. The sound check measures an offline render, not physical-device latency.

[Effects preview](effects/) is a separate invulnerable, automated encounter with
four powered-up loadouts, replay, pause and full/calm comparison. It uses the
same combat and rendering modules, but is deliberately not a difficulty test and
does not write scores. [Credits and exact source/license](assets/CREDITS.md).

`node survival/test-spectacle.mjs` checks actual event payloads, truthful numbers,
chain expiry, effect caps, once-only emission and a 90-second simulation replay
with/without feedback. `survival/test-spectacle-browser.mjs` checks integrated
rendering, controls, the preview, asset loading, mobile/reduced motion and audio
limits. Browser mobile checks use Chrome emulation, not native iOS Safari.

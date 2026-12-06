# Rupee Rush

[Play](https://rnaud.github.io/lantern-run-feel-lab/survival/)

A separate five-minute survival game using the exploration demo’s native actors and shared weapon systems. WASD/arrows move. Attacks aim automatically. L/C jumps after acquiring the feather. Escape pauses. Touch movement and jump are available; long presses do not select control text.

Enemies now come from progressive pools of Octoroks, Moblins, bats, slimes, jumping and evasive skeletons, worms, snakes, crabs, mummies, wizards, Bombites, Pairodds, Vires and Pokeys. The final champion is a Moblin King with a telegraphed charge and recovery opening. Counter-item-only puzzle enemies stay in the field guide.

Enemies arrive in ten escalating 30-second waves. Warning rings mark spawn locations; arrivals cancel if you approach too closely. Enemy defeat effects finish before rupees become collectible. Collect rupees for experience, pause to choose one of three powers, then resume with a brief grace period. Defeat the marked champion and survive five minutes to win. A defeat offers a fresh run with the same seed.

The seed determines terrain patches, arrival sequences and upgrade choices. Starting equipment is an automatic sword. Active powers add arrows, bombs, firebolts, boomerangs, hookshot attacks and powder. Other original item categories become utility powers: shielding, movement speed, damage, jumping, healing and treasure value. Ammunition is unlimited; own bombs are safe here. These are survival-mode adaptations, not source-game rules.

| File | Contents |
| --- | --- |
| `engine.mjs` | Seeded arena, wave director, spawn warnings, auto-targeting, XP thresholds, upgrade selection/caps, final champion and win/defeat state. |
| `app.mjs` | Fixed-tick loop, keyboard/touch input, pause/upgrade/end screens, sound toggle and independent best score. |
| `index.html`, `style.css` | Responsive game page and upgrade cards. |
| `test-engine.mjs` | Determinism, spawn legality, pause/choice rules, caps, long all-weapon simulation and ending gates. |
| `../island/` | Shared collision, combat, equipment, projectiles, drops, native art and control behavior. |

Exploration saves are untouched. Only the best defeat count persists under `wayfarer:rupee-rush:best`; active survival runs restart on reload. Tests do not establish that the difficulty or upgrade balance is fun. See the [logic audit](../island/logic-audit.md) for source fidelity and remaining gaps.

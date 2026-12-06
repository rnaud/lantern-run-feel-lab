# Field Guide

[Play](https://rnaud.github.io/lantern-run-feel-lab/bestiary/) · [Source roster, files and fidelity limits](../island/monster-coverage.md)

Choose one of 108 source entries, read its counterplay, and start a single-screen practice encounter. Search by name, behavior or habitat; filter monsters, minibosses, bosses or hazards. The guide supplies all equipment and keeps its state separate from exploration saves.

WASD/arrows move; J/Z swings the sword (hold and release for a spin); I/V uses the selected tool; L/C jumps; Q/E cycles tools; Escape pauses. The tool selector also works with touch. Reset restores the room, health and ammunition. The ocarina uses the awakening song here. Touch buttons release on cancellation and suppress selection/context menus.

These are source-inspired top-down adaptations with original art and a source-derived base damage table. Full native AI, original boss rooms and side-view physics remain fidelity work. Not all entries are meant to be defeated with a sword: some are avoidable hazards, some need an item, and some are matching puzzles.

Run `node island/test-monsters.mjs` for simulation/interaction checks. With the site served locally and a Chrome CDP session, run `CDP_URL=http://127.0.0.1:9339 node bestiary/test-browser.mjs`. The browser result and reviewed screenshots accompany the code; emulation is not a physical iOS Safari test.

# Reproducing the monster atlas

The site runs without Python, a ROM, or an emulator. These offline scripts are only for regenerating reference art/data.

Use a local LADX-Disassembly checkout at `2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03`, with your locally built `azle-r2.gbc` and matching `azle-r2.sym`. The capture checks SHA-256 `5dee5816ed9b46cfc4a2d94f275e555dd3c5080eca00ded975a41a881a6d4c06`. You also need a PyBoy gameplay save state after leaving the opening house. That state is a private input and is not included.

```sh
python3 -m venv /tmp/monster-tools
/tmp/monster-tools/bin/pip install -r scripts/monster-capture-requirements.txt
export LADX_SOURCE=/absolute/path/to/LADX-Disassembly
export LADX_STATE=/absolute/path/to/gameplay.state
export LADX_CACHE=/tmp/ladx-monsters
/tmp/monster-tools/bin/python scripts/export_ladx_monsters.py --force
/tmp/monster-tools/bin/python scripts/export_monster_atlas.py
```

`--ids 0b,19,5c` narrows capture to source IDs. `LADX_OUTPUT` optionally changes the atlas destination (default `island/reference`). The generated module is written one directory above that destination. The cache is resumable; `--force` refreshes selected captures.

The workflow chooses source-declared rooms with explicit graphic sheets, waits for a stable native room load, completes all sprite slots through the native loader, initializes source actor attributes, and hooks the renderer before OAM reuse. Some encounters need documented progression or phase activation. Bodies and same-type child projectiles must be distinguished. Hidden spawners (beetles, zombies, boulders, flying tiles, Eagle) use their emitted actor bodies.

Every output needs visual review. Inherited graphics, runtime palette changes, special Color Dungeon loading, multientity bosses and invisible source controllers prevent a blanket claim that table extraction alone proves fidelity. The capture JSON records graphic-slot byte checks; unrelated unused slots may be inherited. The Color Dungeon uses its own bank/address descriptors. Nightmare dynamically switches sheets per form. The source-ID/handler ledger and the rendered contact sheet are complementary checks.

The included JSON is the capture ledger from this development run, including debug room/context information. No ROM, save state, disassembly checkout or emulator binary is distributed.

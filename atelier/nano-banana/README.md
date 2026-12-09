# Nano Banana 3 asset swap · 2x sprites

Choose **Artwork → Nano Banana 3 · pilot batch** in the island, bestiary, vault or survival pages, or add `?art=nano-banana`.

The replacement art consists of original designs in the project's Moss & Copper direction. No reference graphics are sent to the model. Native atlases supply only each frame's cell, opaque box and facing. The hero is a scarfed traveller. The shooter enemy (the `octorok` gameplay slot) is a terracotta potter-beetle.

## 2x sprite density

Sprites carry twice the native detail: about 32 px for each 16 px game cell, and 64 px for the two-tile tree. When this mode is active, `island/render-core.mjs` draws the logical 160×144 view (320×272 in survival) on a 2× backing canvas. Gameplay coordinates, collision, camera and timing are unchanged. Terrain, HUD text and uncovered sprites draw as before and are pixel-doubled. Switching to another artwork mode restores the 1× canvas. UI icon canvases in the island equipment pack and survival build list use the same density.

## Coverage

| Area | Frames | Native atlas |
| --- | --- | --- |
| Hero walk, 4 directions | 10 | `sprites.png` |
| Hero attack bodies, 4 directions × 3 phases | 12 | `actions.png` (the sword blade keeps native art) |
| Shooter enemy walk, 4 directions × 2 | 8 + 6 | `actions.png`, `monsters.png` |
| Equipment and reward icons | 15 + 2 | `equipment.png`, `rewards.png` |
| Heart and coin pickups, heart container | 3 | `interactions.png` |
| Props: tree, bush, rock, well, sign, flowers, chest closed/open, urn | 9 | object-level |

Left-facing poses mirror the right-facing poses. Terrain, villagers, other monsters, bosses, effects and buildings still use native art.

## Pipeline

1. `grid.py generate SHEET` sends the model a checkerboard template plus a fixed palette from `grid-sheets.json`. The model paints about one pixel per ~17 px square and splits larger squares into 2×2 blocks. Sheets therefore pin `pitch` and `pixels` to control resolution.
2. `grid.py decode SHEET` detects the pixel grid the model actually used in each cell, from its colour edges. It reads each pixel's median colour and snaps it to the palette. There is no resampling; the result is written to `grid/SHEET/<cell>.png`, with the detected pitch and size in `decode.json`.
3. `build.py` places each sprite on the 2× copy of the native frame, with its feet on the native line, and packs everything into `runtime/atlas.png` plus `manifest.json`.
4. `../nano-banana-skin.mjs` redirects a native `drawImage` call to the 2× region when its source lies inside a covered native cell, keeping the native destination rectangle.

```sh
set -a; source ~/projects/.env; set +a      # GEMINI_API_KEY
cd atelier/nano-banana
uv run --with pillow python3 grid.py generate hero        # also enemy-shooter, items-1, items-2, props, tree
uv run --with pillow --with numpy python3 grid.py decode hero
cd ../.. && uv run --with pillow python3 atelier/nano-banana/build.py
```

Each `grid/SHEET.json` records the exact prompt, template, model and token usage.

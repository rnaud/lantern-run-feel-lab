# PixelLab replacement pass and animation test

Open `index.html` through the local game server, or visit `/atelier/pixellab-expansion/`. The page links to the island, bestiary and vault with `?art=pixellab`. The game's **Artwork → PixelLab · selected batch** selector enables the replacement skin; reference and procedural modes remain available.

## Installed coverage

11 static roles: tree, bush, rock, sign, well, flowers, urn, bomb icon/live bomb, shield icon, feather reward/icon, and heart-container reward. Trees, bushes and rocks reuse selected candidates from the first trial; eight other asset families were generated in this pass.

Octorok has two selected 16×16 poses in each of four directions. Down, right and up were generated from reference sprites. Left mirrors the right-facing poses because this design is symmetric. Walking follows the existing gait counter; idle freezes on the first pose. Hidden/carried enemies stay hidden; vertical lift and flipping retain existing behavior. The defeat prelude draws the replacement body before returning to the existing death effect. The renderer does not change movement, collision, health or combat timing.

The hero's four-frame south-facing walk is a preview only. Other facing directions, attacks and equipment poses are needed before replacing the player throughout gameplay. Terrain, buildings, chests, NPCs, other monsters, pickup-heart sprites and other uncovered roles continue to use the reference artwork. The chest trial was not promoted.

## Animation findings

PixelLab `/v2/animate-with-text-v3` accepted native 16×16 inputs and returned five frames per four-frame request: a closed sequence including the repeated endpoint. Four unique sequence positions are available for selection. The reference's three-color palette and binary transparency survived every animation request in this pass.

Not all frames preserve the shape equally well. The front-facing enemy becomes too square in one intermediate pose; the runtime deliberately uses frames 0 and 3. Right uses 0 and 1; up uses 0 and 3. Each selected pair contains different images and has an identical foot-line bounding-box coordinate. This is a short GBC-style loop, not a claim of perfect anatomical contact.

The older `/v2/rotate` endpoint drifted from the supplied palette, and the requested right view visibly faced left. Both raw results are retained. Normalization remapped colors to the approved three-color palette; the side pose was mirrored to face right before animating. No image was downscaled. The hero preview shifts its third frame down by one pixel to stabilize the foot line; other frames are unchanged. These edits are recorded in `selection.json` and the direction folders' `normalization.json`.

## Validation and provenance

- `runtime-audit.json`: all 19 runtime sprites have native dimensions, binary alpha and exact approved palette membership. Eight enemy poses cover four directions with stable per-direction foot lines.
- `browser-results.json`: actual Chrome checks for mode switching without state mutation, all enemy directions, walk/idle behavior, hidden/carried behavior, fallback preservation, seven props, four rewards, a live enemy encounter and a 390px review layout. The preview's pause and step controls were also exercised.
- `screenshots/`: review page and active local gameplay captures.
- Original LADX references belong to Nintendo; extraction provenance is in `../../world/reference/README.md`.
- Each published generation folder retains `job.json`, native output and a contact sheet. `prompts.json` records requests using image file references; `runtime-audit.json` records selection sources. Full request payloads, API receipts and account summaries are retained only in the local archive and are gitignored.

These checks do not establish a 1:1 artistic match, complete quest coverage, mobile-device compatibility or actual GBC hardware palette compliance. Palette checks are per sprite; tree subtiles still need hardware-specific review if shipping a ROM.

Fourteen API jobs completed. Two initial requests received HTTP 429 before submission and were retried after capacity became available. Account and billing receipts remain local. No API key is stored in this directory or the runtime bundle.

## Files and rebuilding

- `prepare.py`: prepares the eight static requests and first two animation experiments without calling an API.
- `api-session.py`: prompts privately for the key, then accepts JSON-line `submit`, `poll`, `balance` and `quit` commands. Existing successful submissions are not resubmitted.
- `review.py`: decodes untouched API output and builds contact sheets and raw animation previews.
- `build.py`: packs selected sprites, generates the runtime manifest and short loops, and checks dimensions, alpha, palettes and foot lines.
- `gallery.py`: rebuilds the review page.
- `../pixellab-skin.mjs`: replacement renderer used through the existing art-mode adapter.

Rebuild the published pack offline with `python3 build.py`, then `python3 gallery.py`. Run `python3 review.py` first only when new local API responses are available. Python 3 and Pillow are required. Browser checks use the existing `world/browser-tools.mjs` harness with `SITE_URL` and `CDP_URL`; they run in an isolated Chrome profile.

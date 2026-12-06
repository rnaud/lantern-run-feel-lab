# PixelLab GBC reference trial

Open `index.html` locally to compare six asset families and audition their 64 candidates each in a staged 160×144 scene. `comparison.png` shows the current selection at integer 3× enlargement. The game renderer and its defaults are unchanged.

## Result

384 candidates were generated on 2026-12-06 using PixelLab's `/v2/generate-with-style-v2` endpoint. References are native LADX crops: five 16×16 families and a 32×32 tree. Exact per-family reference colors were supplied through `target_palette`. Each request returned 64 variations.

All 384 palette-constrained candidates have the expected native dimensions, zero off-palette visible pixels, and binary alpha. These checks establish pixel hygiene; they do not establish a 1:1 stylistic match or hardware compliance. The tree's six-color palette, in particular, still needs per-8×8-tile palette review if targeting actual GBC hardware.

Visual assessment: rocks are close; trees and bushes offer useful starting points but change trunk proportions and leaf arrangements; enemies and heroes need selection and pose cleanup. The chest batch loses the reference lid/depth structure and should be redrawn or retried with stronger structural guidance. No animation, terrain seam, collision, or live-game integration check was performed. The scene is a staged art comparison, not a screenshot of gameplay.

The selected indices in `selection.json` are examples for review, not approved shipping assets. Published candidates contain the API palette-constrained output. API-original pixels and duplicate raw files remain in the local generation archive. No local retouching or resizing was applied to native candidate files. Contact sheets and previews use nearest-neighbor enlargement.

## Provenance and cost

Source graphics belong to Nintendo. See `../../world/reference/README.md` for their extraction provenance. Reference crops are published beside each batch. `prompts.json` records requests with image file references, and `manifest.json` / `audit.json` provide the cross-batch record. Full request payloads, API submissions, responses and account summaries remain local and are gitignored.

Six generation jobs produced the trial. No paid retries were made; account receipts remain in the local archive.

The API key was entered through a hidden terminal prompt, held in process memory and discarded when the session exited. It is not embedded in these files.

## Reproduce or continue

Python 3 and Pillow are required for the offline scripts.

1. `python3 prepare.py` prepares the reference crops and request payloads. It does not call an API.
2. `python3 api-session.py` opens a credential prompt. Supply a current PixelLab key privately. The client accepts one JSON command per line: `{"op":"submit","folder":"/absolute/path/to/bush"}`, `{"op":"poll","folder":"/absolute/path/to/bush"}`, `{"op":"balance"}`, or `{"op":"quit"}`. Submitting incurs a new generation charge; polling does not resubmit. Use a new output folder to preserve an existing trial before submitting again. POST requests are deliberately not retried automatically.
3. For new jobs or when local API responses are available, `python3 review.py` decodes the output and rebuilds the audits/contact sheets.
4. Edit `selection.json`, then run `python3 preview.py` to rebuild the local gallery and PNG comparison. The gallery's selection export can also be saved as `selection.json`.

Next production step: approve and clean up one sprite per family before generating directions, animation or a larger asset library. Keep the chest as a documented failed case instead of treating palette conformity as artistic success.

"""Prepare native-sized, palette-constrained PixelLab requests. No credentials."""
import base64
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
REF = ROOT.parent.parent / 'world/reference'
atlas = json.loads((REF / 'atlas.json').read_text())
scenery_meta = json.loads((REF / 'scenery.json').read_text())
scenery = Image.open(REF / 'scenery.png').convert('RGBA')
tiles = Image.open(REF / 'tiles.png').convert('RGBA')
actors = Image.open(REF / 'sprites.png').convert('RGBA')
actions = Image.open(REF / 'actions.png').convert('RGBA')
action_meta = json.loads((REF / 'actions.json').read_text())

def prop(name):
    s = scenery_meta[name]
    return scenery.crop((s['x'], 0, s['x'] + s['w'], s['h']))

def hero(frame):
    i = atlas['hero']['down'][frame]
    return actors.crop((i % 16 * 32, i // 16 * 32, i % 16 * 32 + 16, i // 16 * 32 + 16))

def enemy(frame):
    i = action_meta['sprites'][f'octorok-down-{frame}']['index']
    x, y = i % 8 * 64 + 24, i // 8 * 64 + 24
    return actions.crop((x, y, x + 16, y + 16))

def chest():
    i = atlas['contexts']['in-01-36']['objects'][0xa0]
    im = tiles.crop((i % 32 * 16, i // 32 * 16, i % 32 * 16 + 16, i // 32 * 16 + 16))
    # This is a solid background tile: its black border is part of the art.
    # Preserve it rather than flood-filling away its connected outline.
    return im

specs = [
    ('bush', [prop('bush')], 'A small round leafy shrub with a new leaf arrangement, a cuttable overworld bush. Match the reference footprint and leaf-cluster size.'),
    ('tree', [prop('tree')], 'A round-canopy deciduous overworld tree with a short visible trunk and a new arrangement of foliage clusters. Match the reference canopy-to-trunk proportions and footprint.'),
    ('rock', [prop('rock')], 'A small angular liftable overworld stone with a slightly different faceted silhouette. Match the reference scale and shading economy.'),
    ('chest', [chest()], 'A closed wooden treasure chest with a metal clasp and a subtly different lid design. Match the reference perspective, proportions and footprint.'),
    ('enemy', [enemy(0), enemy(1)], 'A small round red woodland monster facing south, with two eyes, a short snout and four short feet. A new enemy design matching the reference body proportions and pixel-cluster scale. Single idle pose.'),
    ('hero', [hero(0), hero(1)], 'A small adventurer facing south, wearing a green hood and tunic, with a visible face and two short boots. A new hero design matching the reference head-to-body proportions and footprint. Single standing idle pose, empty hands.'),
]
manifest = []
for number, (name, refs, description) in enumerate(specs):
    folder = ROOT / name
    folder.mkdir(parents=True, exist_ok=True)
    images = []
    colors = set()
    for i, im in enumerate(refs):
        path = folder / f'reference-{i}.png'
        im.save(path)
        colors.update(p[:3] for p in im.getdata() if p[3])
        images.append({'image': {'base64': base64.b64encode(path.read_bytes()).decode()}, 'width': im.width, 'height': im.height})
    palette = ['#%02x%02x%02x' % p for p in sorted(colors)]
    payload = {
        'style_images': images,
        'description': description,
        'style_description': 'Match these native Game Boy Color reference pixels: identical pixel density, near-black one-pixel outlines, compact connected highlight and shadow clusters, same top-down adventure perspective. Hard pixel edges, no antialiasing, no gradients, no extra detail, no cast shadow or ground.',
        'no_background': True,
        'target_palette': {'colors': palette, 'name': f'LADX {name} reference colors', 'max_colors': max(2,len(palette))},
        'seed': 20261206 + number,
    }
    (folder / 'request.json').write_text(json.dumps(payload,indent=2)+'\n')
    manifest.append({'asset': name, 'size': list(refs[0].size), 'palette': palette, 'description': description, 'seed': payload['seed']})
(ROOT / 'manifest.json').write_text(json.dumps({'endpoint':'https://api.pixellab.ai/v2/generate-with-style-v2','source':'../../world/reference (Nintendo LADX reference pixels; see its README for provenance)','assets':manifest},indent=2)+'\n')
sheet = Image.new('RGB',(660,190),'#e9e6d8')
d = ImageDraw.Draw(sheet)
for n,(name,refs,_) in enumerate(specs):
    im=refs[0].resize((refs[0].width*4,refs[0].height*4),Image.Resampling.NEAREST)
    sheet.paste(im,(n*110+(110-im.width)//2,35),im)
    d.text((n*110+10,10),name,fill='black')
sheet.save(ROOT/'references.png')
print(json.dumps(manifest,indent=2))

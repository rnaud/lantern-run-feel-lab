"""Pack decoded 2x-density sprites into one compact atlas plus a manifest.

Each native atlas cell that has a replacement maps to a 2x-size cell in
runtime/atlas.png. The skin redirects a native drawImage whose source lies in a
covered cell to the matching 2x region, keeping the native destination rect, so
the renderer's poses, anchors, clipping and timing are unchanged. Sprites are
placed at their decoded pixels (no resampling) on the native frame's feet line.

Run from the repository root after grid.py decode:
  uv run --with pillow python3 atelier/nano-banana/build.py
"""
import json, subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
GRID, OUT = HERE / 'grid', HERE / 'runtime'
D = 2  # density


def art(sheet, cell):
    return Image.open(GRID / sheet / f"{cell.replace('/', '_')}.png").convert('RGBA')


def shrink(img, w, h):
    """Only for art larger than its slot: nearest-neighbour fit (logged)."""
    s = max(img.width / w, img.height / h)
    print(f'  shrinking {img.size} into {(w, h)}')
    return img.resize((max(1, int(img.width / s)), max(1, int(img.height / s))), Image.NEAREST)


class Packer:
    def __init__(self, width=1024):
        self.x = self.y = self.row = 0
        self.width = width

    def add(self, w, h):
        if self.x + w > self.width:
            self.x, self.y, self.row = 0, self.y + self.row, 0
        pos = (self.x, self.y)
        self.x += w
        self.row = max(self.row, h)
        return pos


def main():
    OUT.mkdir(exist_ok=True)
    pk = Packer()
    placed = []  # (native atlas name or None, native cell or prop name, compact pos, image)
    natives = {}
    spec = json.loads((HERE / 'grid-sheets.json').read_text())['sheets']

    def native(path):
        natives.setdefault(path, Image.open(ROOT / path).convert('RGBA'))
        return natives[path]

    def put(path, cell, img, anchor='bottom', mirror=False, pad=0, clip=None):
        """Place img in the 2x copy of native cell; clip=(w,h) is the region the renderer blits."""
        x, y, w, h = cell
        cw, ch = clip or (w, h)
        nat = native(path)
        bb = nat.crop((x, y, x + w, y + h)).getchannel('A').getbbox() or (0, 0, w, h)
        bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(cw, bb[2] + pad), min(ch, bb[3] + pad))
        bx0, by0, bx1, by1 = (v * D for v in bb)
        if mirror:
            img = img.transpose(Image.FLIP_LEFT_RIGHT)
        # Characters may spill sideways past a narrow native box, never past the blit region.
        lim_w = min(cw * D, (bx1 - bx0) + 8)
        top = max(0, by0 - 4)  # heads may rise a little above the native box
        if img.width > lim_w or img.height > by1 - top:
            img = shrink(img, min(img.width, lim_w), min(img.height, by1 - top))
        layer = Image.new('RGBA', (w * D, h * D))
        ix = max(0, min((bx0 + bx1 - img.width) // 2, cw * D - img.width))
        iy = by1 - img.height if anchor == 'bottom' else (by0 + by1 - img.height) // 2
        layer.alpha_composite(img, (ix, iy))
        placed.append((Path(path).name, [x, y, w, h], pk.add(w * D, h * D), layer))

    items = {k: s for s in ('items-1', 'items-2') for k in spec[s]['order']}
    item = lambda k: art(items[k], k)

    eq = json.loads((ROOT / 'island/reference/equipment.json').read_text())['sprites']
    for k, v in eq.items():
        put('island/reference/equipment.png', (v['index'] * 16, 0, 16, 16), item(k), anchor='center', pad=16)
    for i, k in enumerate(['flippers', 'rupees']):
        put('island/reference/rewards.png', (i * 16, 0, 16, 16), item(k), anchor='center', pad=16)
    inter = json.loads((ROOT / 'world/reference/interactions.json').read_text())['sprites']
    for k in ['pickup-heart', 'pickup-rupee', 'reward-heart']:
        n = inter[k]['index']
        put('world/reference/interactions.png', (n % 8 * 64, n // 8 * 64, 64, 64), item(k), anchor='center', pad=3)

    view = {'down': 'down', 'up': 'up', 'right': 'right', 'left': 'right'}
    atlas = json.loads((ROOT / 'world/reference/atlas.json').read_text())
    for d, ids in atlas['hero'].items():
        for j, i in enumerate(ids):
            s = atlas['sprites'][i]
            put('world/reference/sprites.png', (i % 16 * 32, i // 16 * 32, 32, 32), art('hero', f'{view[d]}/walk-{j % 2}'), mirror=d == 'left', clip=(s['w'], s['h']))
    acts = json.loads((ROOT / 'world/reference/actions.json').read_text())['sprites']
    for k, v in acts.items():
        kind, d, n = (k.split('-') + ['', '0'])[:3]
        if d not in view:
            continue
        if kind == 'hero':
            img = art('hero', f'{view[d]}/attack-{n}')
        elif kind == 'octorok':
            img = art('enemy-shooter', f'{view[d]}/walk-{n}')
        else:
            continue
        i = v['index']
        put('world/reference/actions.png', (i % 8 * 64, i // 8 * 64, 64, 64), img, mirror=d == 'left')

    # Island monster atlas: assign each native shooter frame to the closest action pose by mask.
    act_nat = native('world/reference/actions.png')
    mon_nat = native('island/reference/monsters.png')

    def mask(im, rect):
        x, y, w, h = rect
        c = im.crop((x, y, x + w, y + h))
        return c.crop(c.getchannel('A').getbbox()).getchannel('A').resize((16, 16)).point(lambda p: p > 0 and 255).tobytes()
    oct_masks = {k: mask(act_nat, (v['index'] % 8 * 64, v['index'] // 8 * 64, 64, 64)) for k, v in acts.items() if k.startswith('octorok')}
    mons = subprocess.run(['node', '-e', "import('./island/native-monsters.mjs').then(m=>console.log(JSON.stringify(m.NATIVE_MONSTERS.find(x=>x.key==='octorok').frames)))"], cwd=ROOT, capture_output=True, text=True, check=True)
    for f in json.loads(mons.stdout):
        n = f['index']
        rect = (n % 16 * 96, n // 16 * 96, 96, 96)
        m = mask(mon_nat, rect)
        best = min(oct_masks, key=lambda k: sum(a != b for a, b in zip(m, oct_masks[k])))
        _, d, j = best.split('-')
        put('island/reference/monsters.png', rect, art('enemy-shooter', f'{view[d]}/walk-{j}'), mirror=d == 'left')

    # Object-level props, already at 2x: logical size in tiles.
    props = {}
    for name, sheet, tiles in [('tree', 'tree', 2)] + [(n, 'props', 1) for n in ['bush', 'rock', 'well', 'sign', 'flowers', 'chest-closed', 'chest-open', 'urn']]:
        img = art(sheet, name)
        size = tiles * 16 * D
        if img.width > size or img.height > size:
            img = shrink(img, size, size)
        layer = Image.new('RGBA', (size, size))
        layer.alpha_composite(img, ((size - img.width) // 2, size - img.height))
        pos = pk.add(size, size)
        placed.append((None, name, pos, layer))
        props[name] = [pos[0], pos[1], size, size]

    sheet = Image.new('RGBA', (pk.width, pk.y + pk.row))
    manifest = {'version': 2, 'model': 'gemini-nano-banana-3', 'density': D, 'atlases': {}, 'props': props}
    for name, cell, pos, layer in placed:
        sheet.alpha_composite(layer, pos)
        if name:
            manifest['atlases'].setdefault(name, []).append(cell + list(pos))
    sheet.save(OUT / 'atlas.png', optimize=True)
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
    print({k: len(v) for k, v in manifest['atlases'].items()}, 'props', len(props), 'atlas', sheet.size)


if __name__ == '__main__':
    main()

"""Grid-locked generation: the model paints onto a checkerboard template whose
squares are exactly one game pixel, so decoding is a direct per-square read
with no resampling. Colors snap to a fixed per-sheet palette.

  python3 grid.py template NAME     # writes grid/NAME-template.png
  python3 grid.py generate NAME     # calls the model (needs GEMINI_API_KEY)
  python3 grid.py decode NAME       # writes grid/NAME/<cell>.png at native size
"""
import base64, json, os, sys, time, urllib.request, urllib.error
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE / 'grid'
SPEC = json.loads((HERE / 'grid-sheets.json').read_text())
SIZE = 2048
A, B = (255, 0, 255), (214, 0, 214)  # checker magentas
GUTTER = (255, 0, 255)


def layout(sheet):
    cols, rows = sheet['grid']
    px = sheet['pixels']  # sprite pixels per cell side
    # The model paints about one pixel per ~17px square; larger squares get
    # split into 2x2 blocks. Sheets may pin the pitch to control resolution.
    pitch = sheet.get('pitch') or SIZE // (max(cols, rows) * (px + 3))
    cell = px * pitch
    gx = (SIZE - cols * cell) / (cols + 1)
    gy = (SIZE - rows * cell) / (rows + 1)
    return [(round(gx + c * (cell + gx)), round(gy + r * (cell + gy))) for r in range(rows) for c in range(cols)], pitch, px


def template(name):
    sheet = SPEC['sheets'][name]
    origins, pitch, px = layout(sheet)
    im = Image.new('RGB', (SIZE, SIZE), GUTTER)
    for ox, oy in origins:
        for j in range(px):
            for i in range(px):
                im.paste(A if (i + j) % 2 else B, (ox + i * pitch, oy + j * pitch, ox + (i + 1) * pitch, oy + (j + 1) * pitch))
    OUT.mkdir(exist_ok=True)
    im.save(OUT / f'{name}-template.png')
    return im


def generate(name):
    sheet = SPEC['sheets'][name]
    tpl = template(name)
    import io
    buf = io.BytesIO(); tpl.save(buf, 'PNG')
    palette = ', '.join(f'{k} {v}' for k, v in sheet['palette'].items())
    style = SPEC['style'] if not sheet.get('one_pixel_squares') else SPEC['style'].replace(
        'draw each sprite at 32x32 pixel resolution, where EACH CHECKER SQUARE IS A 2x2 BLOCK OF PIXELS',
        f"each canvas is exactly {sheet['pixels']}x{sheet['pixels']} pixels and EACH CHECKER SQUARE IS EXACTLY ONE PIXEL")
    text = (style + f'\n\nPalette (use ONLY these exact colors, nothing else): {palette}.\n\n' + sheet['prompt'])
    body = {'contents': [{'role': 'user', 'parts': [{'text': text}, {'inline_data': {'mime_type': 'image/png', 'data': base64.b64encode(buf.getvalue()).decode()}}]}],
            'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '1:1', 'imageSize': '2K'}}}
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{SPEC['model']}:generateContent"
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
    t = time.time()
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f'HTTP {e.code}: {e.read().decode()[:2000]}')
    imgs = [p['inlineData'] for c in data.get('candidates', []) for p in c.get('content', {}).get('parts', []) if 'inlineData' in p]
    if not imgs:
        sys.exit('No image: ' + json.dumps(data)[:1500])
    (OUT / f'{name}.jpg').write_bytes(base64.b64decode(imgs[-1]['data']))
    (OUT / f'{name}.json').write_text(json.dumps({'model': SPEC['model'], 'prompt': text, 'template': f'{name}-template.png', 'usage': data.get('usageMetadata'), 'seconds': round(time.time() - t, 1)}, indent=2) + '\n')
    print(f'wrote grid/{name}.jpg in {time.time() - t:.0f}s')


def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def is_bg(p):
    r, g, b = p[:3]
    return r > 150 and b > 150 and g < 110


def boundaries(arr, axis):
    """Positions where neighbouring rows/columns change color sharply."""
    import numpy as np
    d = np.abs(np.diff(arr.astype(int), axis=axis)).sum(axis=2).sum(axis=1 - axis)
    thr = d.max() * 0.15
    return [i + 1 for i, v in enumerate(d) if v > thr]


def fit_grid(edges, lo=None, hi=None):
    """Best (origin, pitch) so edge positions sit on origin + k*pitch.

    The base pitch is the median spacing of merged edges; the model often
    paints 2x2 blocks, so the doubled pitch wins when edges still land on it.
    """
    merged = []
    for e in edges:
        if merged and e - merged[-1][-1] <= 2:
            merged[-1].append(e)
        else:
            merged.append([e])
    pos = [sum(m) / len(m) for m in merged]
    gaps = sorted(b - a for a, b in zip(pos, pos[1:]) if 6 <= b - a <= 60)
    base = gaps[len(gaps) // 2] if gaps else 16

    def err(o, p):
        return sum(min((e - o) % p, p - (e - o) % p) for e in pos) / len(pos)
    results = []
    for mult in (1, 2):
        for p10 in range(int(base * mult * 10) - 15, int(base * mult * 10) + 16):
            p = p10 / 10
            o = min((o10 / 10 for o10 in range(0, int(p * 10), 5)), key=lambda o: err(o, p))
            results.append((err(o, p) / p, -mult, o, p))
    best1 = min(r for r in results if r[1] == -1)
    best2 = min(r for r in results if r[1] == -2)
    # Prefer the doubled grid when it explains the edges about as well.
    pick = best2 if best2[0] < best1[0] * 1.6 else best1
    return pick[2], pick[3]


def decode(name):
    import numpy as np
    sheet = SPEC['sheets'][name]
    im = Image.open(OUT / f'{name}.jpg').convert('RGB')
    if im.size != (SIZE, SIZE):
        im = im.resize((SIZE, SIZE), Image.NEAREST)
    origins, pitch, px = layout(sheet)
    pal = [hex2rgb(v) for v in sheet['palette'].values()]
    dst = OUT / name
    dst.mkdir(exist_ok=True)
    cols, rows = sheet['grid']
    cw, ch = SIZE / cols, SIZE / rows
    report = {}
    for n, cell in enumerate(sheet['order']):
        box = (round(n % cols * cw), round(n // cols * ch), round((n % cols + 1) * cw), round((n // cols + 1) * ch))
        crop = im.crop(box)
        arr = np.asarray(crop)
        ox, p = fit_grid(boundaries(arr, 1))
        oy, q = fit_grid(boundaries(arr, 0))
        pp = (p + q) / 2
        # Snap every grid square to one palette color by median of its center.
        W, H = crop.size
        xs = [ox + k * pp for k in range(-1, int(W / pp) + 1) if 0 <= ox + k * pp and ox + (k + 1) * pp <= W]
        ys = [oy + k * pp for k in range(-1, int(H / pp) + 1) if 0 <= oy + k * pp and oy + (k + 1) * pp <= H]
        grid = Image.new('RGBA', (len(xs), len(ys)))
        for j, y in enumerate(ys):
            for i, x in enumerate(xs):
                c = arr[int(y + pp * .3):int(y + pp * .7), int(x + pp * .3):int(x + pp * .7)].reshape(-1, 3)
                r, g, b = np.median(c, axis=0)
                if is_bg((r, g, b)):
                    continue
                best = min(pal, key=lambda t: (t[0] - r) ** 2 + (t[1] - g) ** 2 + (t[2] - b) ** 2)
                grid.putpixel((i, j), (*best, 255))
        bb = grid.getbbox()
        sprite = grid.crop(bb) if bb else grid
        report[cell] = {'pitch': round(pp, 2), 'size': list(sprite.size)}
        sprite.save(dst / f"{cell.replace('/', '_')}.png")
    (dst / 'decode.json').write_text(json.dumps(report, indent=1) + '\n')
    print(json.dumps(report))


if __name__ == '__main__':
    {'template': template, 'generate': generate, 'decode': decode}[sys.argv[1]](sys.argv[2])

"""Decode API output and make unretouched candidate sheets plus pixel audits."""
import base64
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT / 'manifest.json').read_text())

def extract_images(value):
    if isinstance(value, dict):
        if isinstance(value.get('base64'), str):
            raw = value['base64'].split(',')[-1]
            yield Image.open(io.BytesIO(base64.b64decode(raw))).convert('RGBA')
        else:
            for child in value.values():
                yield from extract_images(child)
    elif isinstance(value, list):
        for child in value:
            yield from extract_images(child)

def stats(im, palette):
    pixels = list(im.getdata())
    colors = set(p[:3] for p in pixels if p[3])
    allowed = {tuple(bytes.fromhex(c[1:])) for c in palette}
    return {'size':list(im.size), 'opaque_colors':len(colors),
            'off_palette_pixels':sum(p[3]>0 and p[:3] not in allowed for p in pixels),
            'partial_alpha_pixels':sum(0<p[3]<255 for p in pixels),
            'transparent_pixels':sum(p[3]==0 for p in pixels),
            'bbox':im.getbbox()}

def backing(size):
    im=Image.new('RGBA',size,'#eee9d8')
    d=ImageDraw.Draw(im)
    for y in range(0,size[1],8):
        for x in range(0,size[0],8):
            if (x//8+y//8)%2:d.rectangle((x,y,x+7,y+7),fill='#dcd8c8')
    return im

audit = []
for spec in manifest['assets']:
    folder=ROOT/spec['asset']
    response=folder/'response.json'
    if not response.exists():continue
    data=json.loads(response.read_text())
    if data.get('status')!='completed':continue
    result=data.get('last_response') or {}
    # The API returns both original and palette-constrained versions. Keep
    # originals separately and review the explicitly requested constrained output.
    originals=list(extract_images(result.get('images')))
    for n,im in enumerate(originals): im.save(folder/f'original-{n:02}.png')
    decoded=list(extract_images(result.get('quantized_images') or result.get('images')))
    images=[]
    width,height=spec['size']
    for n,im in enumerate(decoded):
        im.save(folder/f'raw-{n:02}.png')
        if im.size==(width,height):images.append(im)
        elif im.width%width==0 and im.height%height==0:
            for y in range(0,im.height,height):
                for x in range(0,im.width,width):images.append(im.crop((x,y,x+width,y+height)))
        else:
            raise ValueError(f'Unexpected dimensions for {spec["asset"]}: {im.size}; no resizing allowed')
    if not images:
        print(spec['asset'], 'No embedded images found; keys:', list((data.get('last_response') or {}).keys()))
        continue
    candidates=folder/'candidates';candidates.mkdir(exist_ok=True)
    scale=4 if width==32 else 6
    cellw=max(112,width*scale+16);cellh=height*scale+28
    sheet=Image.new('RGB',(cellw*8,48+cellh*((len(images)+7)//8)),'#f4f0e5')
    draw=ImageDraw.Draw(sheet)
    draw.text((12,10),f'{spec["asset"].upper()} / raw PixelLab candidates / native {width} x {height}',fill='#132923')
    entries=[]
    for i,im in enumerate(images):
        im.save(candidates/f'{i:02}.png')
        entry={'index':i,**stats(im,spec['palette'])}
        entries.append(entry)
        enlarged=im.resize((width*scale,height*scale),Image.Resampling.NEAREST)
        preview=backing(enlarged.size);preview.alpha_composite(enlarged)
        x=(i%8)*cellw+8;y=48+(i//8)*cellh
        sheet.paste(preview.convert('RGB'),(x,y))
        draw.text((x,y+height*scale+4),f'{i:02}  {entry["opaque_colors"]} colors',fill='#132923')
    sheet.save(folder/'contact-sheet.png')
    audit.append({'asset':spec['asset'],'count':len(images),'usage':data.get('usage'),'candidates':entries})
(ROOT/'audit.json').write_text(json.dumps(audit,indent=2)+'\n')
print(json.dumps([{k:v for k,v in a.items() if k!='candidates'} for a in audit],indent=2))

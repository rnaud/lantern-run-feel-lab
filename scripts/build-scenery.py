"""Derive transparent foreground assemblies from the existing reference atlas.
No redraw: remove only border-connected ground fill, preserving interior pixels.
Run with Pillow; output is reproducible from shipped tiles.png + atlas.json.
"""
from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parents[1]/'world/reference'
data=json.loads((root/'atlas.json').read_text()); tiles=Image.open(root/'tiles.png').convert('RGBA')
spec={'tree':[[0x25,0x26],[0x27,0x28]],'bush':[[0x5c]],'rock':[[0x20]],'well':[[0x61]],'sign':[[0xd4]],'flowers':[[0x44]]}
atlas=Image.new('RGBA',(32*len(spec),32)); records={}
for n,(name,grid) in enumerate(spec.items()):
    im=Image.new('RGBA',(len(grid[0])*16,len(grid)*16))
    for y,row in enumerate(grid):
        for x,obj in enumerate(row):
            i=data['contexts']['ow-00-a1']['objects'][obj]
            im.paste(tiles.crop((i%32*16,i//32*16,i%32*16+16,i//32*16+16)),(x*16,y*16))
    w,h=im.size; px=im.load(); colors={px[0,0]}
    # Flower ground is the lush green material, other assemblies use meadow fill.
    q=[(x,y) for y in range(h) for x in range(w) if (x in (0,w-1) or y in (0,h-1)) and px[x,y] in colors]; seen=set(q)
    for x,y in q:
        for xx,yy in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
            if 0<=xx<w and 0<=yy<h and (xx,yy) not in seen and px[xx,yy] in colors: seen.add((xx,yy)); q.append((xx,yy))
    for x,y in q: px[x,y]=(0,0,0,0)
    atlas.paste(im,(n*32,0)); records[name]={'x':n*32,'w':w,'h':h,'context':'ow-00-a1','objects':grid,'removed_border_color':list(colors)[0]}
atlas.save(root/'scenery.png'); (root/'scenery.json').write_text(json.dumps(records,indent=2)+'\n')

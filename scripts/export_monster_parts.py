"""Package independently anchored OAM draw calls, not whole moving bodies."""
from export_ladx_monsters import *
parts=[];records={}
for f in sorted(CACHE.glob('*-parts.json')):
 kind=int(f.name.split('-')[0],16);records[kind]=[]
 for n,m in enumerate(json.loads(f.read_text())):
  records[kind].append({**m,'index':len(parts)})
  parts.append(Image.open(CACHE/f'{kind:02x}-part-{n}.png').convert('RGBA'))
canvas=Image.new('RGBA',(64*16,64*math.ceil(len(parts)/16)))
for n,im in enumerate(parts):canvas.paste(im,(n%16*64,n//16*64))
DEST.mkdir(parents=True,exist_ok=True);canvas.save(DEST/'monster-parts.png')
(DEST.parent/'native-monster-parts.mjs').write_text('// Individually anchored native renderer calls; anchor = (24,24).\nexport const MONSTER_PARTS='+json.dumps(records,separators=(',',':'))+';\n')
print(f'{len(records)} kinds, {len(parts)} independently anchored parts')

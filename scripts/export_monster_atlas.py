#!/usr/bin/env python3
"""Package the independently captured renderer output and original damage tables."""
from export_ladx_monsters import *
DEST.mkdir(parents=True,exist_ok=True)
a=table('Data_003_43EC',53*16);b=table('Data_003_473C',16*8)
frames=[];records=[];proof=[]
for id in IDS:
 d=json.loads((CACHE/f'{id:02x}.json').read_text());indices=[]
 for i,m in enumerate(d.get('frames',[])):
  im=Image.open(CACHE/f'{id:02x}-{i}.png').convert('RGBA');indices.append({'subtype':m.get('subtype'),'form':m.get('form'),'index':len(frames),'variant':m['variant'],'direction':m['direction'],'state':m['state'],'box':m['bbox']});frames.append(im)
 records.append({'id':id,'key':d['name'].lower().replace('_','-'),'name':d['name'].replace('_',' ').title(),'source':d['source'],'hp':d['source_health'],'contact':d['source_damage_eighth_hearts'],'response':[b[t*8+a[groups[id]*16+t]] for t in range(13)],'frames':indices})
 proof.append(d)
atlas=Image.new('RGBA',(96*16,96*math.ceil(len(frames)/16)))
for i,im in enumerate(frames):atlas.paste(im,(i%16*96,i//16*96))
atlas.save(DEST/'monsters.png')
(DEST/'monsters-proof.json').write_text(json.dumps({'commit':'2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03','rom_sha256':HASH,'method':'Source-declared rooms; isolated native actors; renderer/OAM hooks. Debug activation; not normal progression.','captures':proof},separators=(',',':'))+'\n')
(DEST.parent/'native-monsters.mjs').write_text('// Generated from pinned source/ROM tables. See reference/monsters-proof.json.\nexport const NATIVE_MONSTERS='+json.dumps(records,separators=(',',':'))+';\n')
# Full roster proof sheet, two frames on a contrasting background.
cv=Image.new('RGB',(8*144,math.ceil(len(records)/8)*106),'#657d71');dr=ImageDraw.Draw(cv)
for n,d in enumerate(records):
 x=n%8*144;y=n//8*106;dr.text((x+3,y+3),f"{d['id']:02X} {d['name'][:20]}",fill='white')
 for j,m in enumerate(d['frames'][:2]):
  im=frames[m['index']];cv.paste(im,(x+j*64-15,y+14),im)
cv.save(CACHE/'contact.png')
print(len(records),len(frames))

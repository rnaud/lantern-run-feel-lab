#!/usr/bin/env python3
"""Repack existing extracted NPC tiles/palettes using original sprite tables.

No emulator, generation model, recoloring, ROM or save-state output. The cached
VRAM is checked against the declared source sheet; unfinished debug-room loads
are completed from the byte-verified local source ROM before selecting pixels.
"""
import os,json,math,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(os.environ['LADX_SOURCE']).expanduser()
STUDY=Path(os.environ['LADX_STUDY']).expanduser()
ROM=SOURCE/'azle-r2.gbc'
rom=ROM.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='5dee5816ed9b46cfc4a2d94f275e555dd3c5080eca00ded975a41a881a6d4c06'
symbols={p[1]:tuple(int(v,16) for v in p[0].split(':')) for l in ROM.with_suffix('.sym').read_text().splitlines() if len(p:=l.split())==2 and ':' in p[0]}
def table(label,n):
 b,a=symbols[label];offset=b*0x4000+a-(0x4000 if b else 0);return rom[offset:offset+n]
specs=[
 ('ada',0x79,'Madam MeowMeow','in-10-a7','MadamMeowMeowSpriteVariants',8,'06_madam_meow_meow.asm'),
 ('nell',0x3e,'Marin','in-10-a3','MarinIndoorSpriteVariants',8,'05_marin.asm'),
 ('ivo',0x75,'Grandma Ulrira','ow-00-b1','GrandmaUlrira1SpriteVariants',3,'18_grandma_ulrira.asm'),
 ('pip',0x70,'Village child','ow-00-83','Kid71SpriteVariants',4,'06_kid_71_72.asm'),
 ('bera',0xd1,'Animal D1','ow-00-dc','AnimalD1SpriteVariants',4,'15_animal_d1.asm'),
 ('tansy',0xd3,'Village bunny','ow-00-dd','BunnyD3SpriteVariants',8,'18_bunny_d3.asm'),
 ('moss',0xd2,'Animal D2','ow-00-dc','AnimalD2SpriteVariants',4,'18_animal_d2.asm'),
 ('rue',0xd0,'Singing-circle bunny','ow-00-dc','AnimalD0SpriteVariants',4,'05_animal_d0.asm'),
]
frames=[];actors={}
for resident,entity,name,context,label,count,source in specs:
 cache=next(p for p in [STUDY/'screens-100/screens',STUDY/'biomes'] if (p/(context+'.json')).exists())
 meta=json.loads((cache/(context+'.json')).read_text());colors=meta['obj_palettes'];vram=[bytearray((cache/(context+f'-vram-{b}.bin')).read_bytes()) for b in range(2)]
 room=meta['room'];indoor=context.startswith('in');groupOffset=512 if indoor else 0
 group=table('RoomSpritesheetGroupsTable',768)[groupOffset+room]
 sheets=table('IndoorEntitySpritesheetsTable' if indoor else 'OverworldEntitySpritesheetsTable',1024)[group*4:group*4+4]
 proof=[]
 for slot,sheet in enumerate(sheets):
  if sheet>=0xfd:continue
  bank=[0,0x11,0x0e,0x12][sheet>>6]|0x20;offset=bank*0x4000+(sheet&63)*256;raw=rom[offset:offset+256];start=0x400+slot*256
  proof.append({'slot':slot,'sheet':sheet,'bank':bank,'offset':offset,'cached_matches':bytes(vram[0][start:start+256])==raw,'sha256':hashlib.sha256(raw).hexdigest()})
  vram[0][start:start+256]=raw
 raw=table(label,count*4);indices=[]
 for variant in range(count):
  image=Image.new('RGBA',(16,16))
  for side in range(2):
   tile,attr=raw[variant*4+side*2:variant*4+side*2+2];bank=(attr>>3)&1;data=vram[bank][(tile&254)*16:(tile&254)*16+32]
   assert len(data)==32
   for y in range(16):
    for x in range(8):
     sx=7-x if attr&32 else x;sy=15-y if attr&64 else y;value=(data[sy*2]>>(7-sx)&1)|((data[sy*2+1]>>(7-sx)&1)<<1)
     if value:image.putpixel((side*8+x,y),(*colors[(attr&7)*4+value],255))
  assert image.getbbox(),(resident,variant)
  indices.append(len(frames));frames.append(image)
 actors[resident]={'sourceEntity':entity,'sourceName':name,'context':context,'table':label,'source':'src/code/entities/'+source,'frames':indices,'sourceBytes':list(raw),'slots':proof,'palette':colors,'orientation':'source pair variants; only source-supported headings are used'}
atlas=Image.new('RGBA',(16*16,math.ceil(len(frames)/16)*16))
for i,im in enumerate(frames):atlas.paste(im,(i%16*16,i//16*16))
out=ROOT/'island/reference';atlas.save(out/'residents.png')
data={'version':'residents-1','romSha256':hashlib.sha256(rom).hexdigest(),'sourceCommit':'2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03','frameSize':16,'columns':16,'frames':len(frames),'actors':actors,'method':__doc__.strip()}
(out/'residents.json').write_text(json.dumps(data,indent=2)+'\n')
contact=Image.new('RGB',(640,8*96),'#26483b');draw=ImageDraw.Draw(contact)
for row,(resident,*_) in enumerate(specs):
 draw.text((8,row*96+5),resident+' / '+actors[resident]['sourceName'],fill='#fff0bc')
 for col,i in enumerate(actors[resident]['frames']):
  im=frames[i].resize((64,64),Image.Resampling.NEAREST);contact.paste(im,(8+col*76,row*96+23),im)
contact.save(out/'residents-contact.png')
print(json.dumps({'residents':len(actors),'originalFrames':len(frames),'verifiedSourceSlots':sum(len(a['slots']) for a in actors.values()),'completedCachedSlots':sum(not p['cached_matches'] for a in actors.values() for p in a['slots'])}))

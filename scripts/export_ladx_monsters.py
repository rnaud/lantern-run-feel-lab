#!/usr/bin/env python3
"""Capture native entity render output, never infer sprites from proximity to NPCs.
Debug-warp to a room declaring the entity, fully load all four sprite slots, then
isolate/reinitialize the entity. Hooks observe renderer output before OAM reuse.
No ROM or save state is exported. JSON records all debug patches and source IDs.
"""
import re,sys,math,hashlib,json,io,argparse
from monster_capture_support import *
DEST=Path(os.environ.get('LADX_OUTPUT',ROOT/'island/reference'));CACHE=Path(os.environ.get('LADX_CACHE','/tmp/ladx-monsters'));CACHE.mkdir(parents=True,exist_ok=True)
IDS=[int(v,16) for v in '09 0B 0D 0E 0F 10 11 12 14 15 16 17 18 19 1A 1B 1C 1E 1F 20 21 23 24 27 28 29 2A 2C 45 50 51 55 56 57 59 5A 5B 5C 5D 5E 5F 60 62 63 65 7A 7C 7E 7F 81 87 88 89 8E 8F 90 91 92 93 99 9A 9B 9C 9E 9F A0 A1 A2 A9 AA AB AC AE B0 B2 B9 BA BB BC BD BE BF C5 C6 CB CC D7 D8 D9 DA DB E0 E2 E3 E4 E6 E9 EA EB EC ED EE F2 F3 F4 F5 F8 F9'.split()]
rom=ROM.read_bytes();assert hashlib.sha256(rom).hexdigest()==HASH
symbols={parts[1]:tuple(int(v,16) for v in parts[0].split(':')) for l in ROM.with_suffix('.sym').read_text().splitlines() if len(parts:=l.split())==2 and ':' in parts[0]}
names={int(h,16):name for name,h in re.findall(r'DEF ENTITY_(\w+)\s+EQU \$([0-9A-F]+)',(SOURCE/'src/constants/entities.asm').read_text())}
handlers={int(h,16):label for h,label in re.findall(r'\._([0-9A-F]{2}) far_pointer (\w+)',(SOURCE/'src/code/entities/_handlers.asm').read_text())}
sources={}
for f in (SOURCE/'src/code/entities').glob('*.asm'):
 for label in re.findall(r'^(\w+)(?:::|:)',f.read_text(),re.M):sources.setdefault(label,str(f.relative_to(SOURCE)))
def table(label,n):b,a=symbols[label];return rom[address(b,a):address(b,a)+n]
groups=table('HealthGroupForEntity',251);health=table('InitialHealthForGroup',64);damage=table('EntityDamagesForGroup',64);opts=table('Options1ForEntity',251)
rooms={}
for group in ['overworld','indoors_a','indoors_b','color_dungeon']:
 text=(SOURCE/f'src/data/entities/{group}.asm').read_text();current=None
 for line in text.splitlines():
  m=re.match(r'(?:Overworld|IndoorsA|IndoorsB|ColorDungeon)([0-9A-F]{2})Entities::',line)
  if m:current=int(m[1],16)
  m=re.search(r'entity \$([0-9A-F]+), \$([0-9A-F]+), ENTITY_(\w+)',line)
  if m and current is not None:rooms.setdefault(m[3],[]).append((group,current,int(m[2],16),int(m[1],16)))
def map_for(group,room):
 if group=='overworld':return 0,0,None
 if group=='color_dungeon':
  layout=rom[0x14*0x4000+0x220+11*64:0x14*0x4000+0x220+12*64];return 1,255,layout.index(room)
 if group=='indoors_b' and room in {0xe1:0x15,0x7f:0x16,0xc6:0x14}:return 1,{0xe1:0x15,0x7f:0x16,0xc6:0x14}[room],None
 for m in (range(6) if group=='indoors_a' else range(6,9)):
  layout=rom[0x14*0x4000+0x220+m*64:0x14*0x4000+0x220+(m+1)*64]
  if room in layout:return 1,m,layout.index(room)
 return 1,(0x0a if group=='indoors_b' else 0x1f),None
# Some types are only spawned by parent entities.
PARENT={0x10:0x11,0x12:0x11,0x9a:0x5a,0xb2:0xb2,0xbf:0xbf,0xf2:0xf3,0xf5:0xf4}

def capture(kind,ticks=360):
 name=names[kind];candidates=rooms.get(name,[]) or rooms.get(names.get(PARENT.get(kind,kind),''),[])
 if not candidates:return {'id':kind,'name':name,'error':'No declared source room'},[]
 # Prefer a non-KEEP_CURRENT graphics row. The native loader resolves the rest.
 def sheets(q):
  g,r,_,_=q
  if g=='color_dungeon':return [1,1,1,1]
  index=table('RoomSpritesheetGroupsTable',768)[{'overworld':0,'indoors_a':256,'indoors_b':512}[g]+r]
  return list(table('OverworldEntitySpritesheetsTable' if g=='overworld' else 'IndoorEntitySpritesheetsTable',1024)[index*4:index*4+4])
 if kind==0x15:candidates=[candidates[2]]
 if kind==0x5f:candidates=[q for q in candidates if q[1]==0x95]
 candidates.sort(key=lambda q:sum(v==255 for v in sheets(q)))
 group,room,x,y=candidates[0];indoor,mapid,mapindex=map_for(group,room)
 p=PyBoy(str(ROM),window='null',cgb=True,sound_emulated=False);p.set_emulation_speed(0)
 frames={};posekeys=set();parts={};pending=[];calls=[];enabled=False;currentFrame=0;captureState={};verified={}
 def begin(kind_render):
  nonlocal pending
  if not enabled:return
  entity=p.memory[0xffeb]
  if entity!=kind and not(kind==0x9a and entity==0x5a):return
  if p.memory[0xfff1]==255:return
  n=2 if kind_render=='pair' else 1 if kind_render=='single' else 6 if kind_render=='blaino' else p.register_file.C
  if not 0<n<=32:return
  start=0xc000 if kind_render=='all' else 0xc030+p.memory[0xc3c0]
  idx=p.memory[0xc123]
  pending=[start,n,idx,p.memory[0xfff1],p.memory[0xfff0],p.memory[0xffee],p.memory[0xffec],p.memory[0xc380+idx],kind_render]
 def end(_):
  nonlocal pending
  if not pending:return
  start,n,idx,variant,state,px,py,direction,render=pending;pending=[]
  entries=[tuple(p.memory[start+i*4:start+i*4+4]) for i in range(n)]
  calls.append((entries,idx,variant,state,px,py,direction,render))
 try:
  with STATE.open('rb') as f:p.load_state(f)
  patches={0xdb95:11,0xdb96:0,0xdba5:indoor,0xfff6:room,0xfff7:mapid,0xdb9c:room,0xdb9d:80,0xdb9e:96,0xdbc8:0,0xfff9:0,0xdb0c:1,0xdb5a:0x60,0xdb5b:12}
  if mapindex is not None:patches[0xdbae]=mapindex
  for a,v in patches.items():p.memory[a]=v
  for _ in range(60):
   p.tick()
   if p.memory[0xdb96]==3:break
  ph=8*0x4000+0xad4+indoor*256
  cells=[(xx,yy) for yy in range(8) for xx in range(10) if rom[ph+p.memory[0xd711+yy*16+xx]] in (0,2,5,6,7,0x0a)]
  cells.sort(key=lambda q:abs(q[0]-4.5)+abs(q[1]-3.5));good=False
  for xx,yy in cells:
   with STATE.open('rb') as f:p.load_state(f)
   patches.update({0xdb9d:xx*16+8,0xdb9e:yy*16+16})
   for a,v in patches.items():p.memory[a]=v
   stable=0
   for _ in range(180):
    p.tick()
    if p.memory[0xdb96]==7:p.memory[0xc19f]=0
    ready=p.memory[0xdb96]==7 and p.memory[0xfff6]==room and p.memory[0xc124]==0 and p.memory[0xc11c] in (0,1)
    stable=stable+1 if ready else 0
    if stable>=12:good=True;break
   if good:break
  if not good:raise RuntimeError('No stable room load '+name)
  if kind==0xe6:
   p.memory[0xdb95]=11;p.memory[0xdb96]=7;p.memory[0xc124]=0;p.memory[0xc11c]=0
   for slot,sheet in enumerate(sheets((group,room,x,y))):
    if sheet!=255:p.memory[0xc193+slot]=sheet
  # Rooms that KEEP_CURRENT depend on a neighboring source room. Establish
  # the documented predecessor's sheets before completing the native loader.
  inherited={0xe0:0xe3,0xe2:0xef}
  if kind in inherited:
   prev=inherited[kind];idx=table('RoomSpritesheetGroupsTable',768)[(0 if group=='overworld' else 256)+prev]
   previous=table('OverworldEntitySpritesheetsTable' if group=='overworld' else 'IndoorEntitySpritesheetsTable',1024)[idx*4:idx*4+4]
   for slot,sheet in enumerate(previous):
    if sheet!=255 and p.memory[0xc193+slot]==0:p.memory[0xc193+slot]=sheet
  for slot in ([] if mapid==255 else range(4)):p.memory[0xc197]=slot;p.memory[0xff91]=1;p.memory[0xff93]=0;p.tick(5)
  loaded=list(p.memory[0xc193:0xc197]);data=vram(p)
  for slot,sheet in enumerate(loaded):
   if sheet>=0xfd:continue
   bank=[0,0x11,0x0e,0x12][sheet>>6]|0x20;raw=rom[bank*0x4000+(sheet&63)*256:bank*0x4000+(sheet&63)*256+256]
   actual=data[0][0x400+slot*256:0x500+slot*256]
   verified[str(slot)]={'sheet':sheet,'bank':bank,'row':sheet&63,'matches_rom':raw==actual,'sha256':hashlib.sha256(actual).hexdigest()}
   if mapid==255:
    high,bank=table('ColorDungeonEntitySpritesheetsTable_Slot'+str(slot+1),44)[room*2:room*2+2]
    if bank:
     raw=rom[address(bank,high*256):address(bank,high*256)+256];verified[str(slot)]={'method':'ColorDungeonEntitySpritesheetsTable','bank':bank,'address':high*256,'matches_rom':raw==actual,'sha256':hashlib.sha256(actual).hexdigest()}
    else:verified[str(slot)]={'method':'unused or inherited color slot','sha256':hashlib.sha256(actual).hexdigest()}
  # Preserve only the desired actor. Initialization runs in its source context.
  for i in range(16):p.memory[0xc280+i]=0
  for label,(_,a) in symbols.items():
   if label.startswith('wEntities') and label.endswith('Table') and 0xc200<=a<0xc500:p.memory[a]=0
  p.memory[0xc200]=max(24,min(136,x*16+8));p.memory[0xc210]=max(32,min(112,y*16+16));p.memory[0xc3a0]=kind;p.memory[0xc280]=4;p.memory[0xc3e0]=room
  for table_name,addr in [('PhysicsFlagsForEntity',0xc340),('HitboxFlagsForEntity',0xc350),('Options1ForEntity',0xc430)]:p.memory[addr]=table(table_name,251)[kind]
  p.memory[0xc360]=health[groups[kind]];p.memory[0xc4d0]=groups[kind];p.memory[0xfff8]=0
  # Trigger field spawners without changing their renderer or graphic data.
  if kind in [0x10,0x11,0x12]:p.memory[0xc2b0]=1
  if kind==0x5a:p.memory[0xc2e0]=1
  for label,k in [('RenderActiveEntitySpritesPair','pair'),('RenderActiveEntitySprite','single'),('RenderActiveEntitySpritesRect','rect'),('RenderActiveEntitySpritesRectUsingAllOAM','all')]:p.hook_register(None,label,begin,k)
  p.hook_register(None,'func_015_795D',end,None)
  if kind==0xbe:p.hook_register(None,'func_018_68EA',begin,'blaino');p.hook_register(None,'func_015_7964_trampoline',end,None)
  if kind==0xe4:p.memory[0xdb56]=0x80
  reset=io.BytesIO();p.save_state(reset)
  enabled=True
  for currentFrame in range(6*900 if kind==0xe6 else 900 if kind==0x5c else ticks):
   if kind==0xe6 and currentFrame%900==0:
    reset.seek(0);p.load_state(reset)
    form=[1,2,3,4,4,5][currentFrame//900];p.memory[0xd219]=form;p.memory[0xc116]=0
    for i in range(16):p.memory[0xc280+i]=0
    for label,(_,a) in symbols.items():
     if label.startswith('wEntities') and label.endswith('Table') and 0xc200<=a<0xc500:p.memory[a]=0
    p.memory[0xc200]=80;p.memory[0xc210]=72;p.memory[0xc3a0]=kind;p.memory[0xc280]=4
    p.tick();p.memory[0xd219]=form;p.memory[0xc116]=0;p.memory[0xc280]=5;p.memory[0xc360]=255;p.memory[0xc2e0]=180;p.memory[0xc2b0]=0
    if currentFrame//900==4:p.memory[0xc290]=11
    ss=table('FinalNightmareSpritesheetsPerForm',12)[form*2:form*2+2]
    for slot,sheet in zip([2,3],ss):p.memory[0xc193+slot]=sheet;p.memory[0xc197]=slot;p.memory[0xff91]=1;p.memory[0xff93]=0;p.tick(8)
   if kind==0xe6:p.memory[0xc360]=255
   calls=[];p.memory[0xdb5a]=0x60;p.memory[0xc19f]=0;p.memory[0xc124]=0;p.memory[0xc11c]=0
   # Bring Link near/far to exercise source idle, attack and recovery phases.
   p.memory[0xff98]=[48,112,80,80][currentFrame//90%4];p.memory[0xff99]=[80,80,48,104][currentFrame//90%4]
   if kind==0x5c and currentFrame==180:
    for i in range(1,16):p.memory[0xc280+i]=0
    p.memory[0xc2b0]=2;p.memory[0xc290]=0;p.memory[0xc2e0]=0x27;p.memory[0xc360]=8;p.memory[0xc280]=5;p.memory[0xc200]=80;p.memory[0xc210]=72
   if kind==0xb0:p.memory[0xff98]=p.memory[0xc200];p.memory[0xff99]=p.memory[0xc210]+20
   # Exercise Gohma's native eye-opening handler explicitly. Early movement
   # alone can fill the capture budget before the first random eye opening.
   if kind==0x5e and currentFrame==240:
    p.memory[0xc290]=3;p.memory[0xc300]=0;p.memory[0xc2f0]=48
   if currentFrame==2 and kind in (0x10,0x11,0x12):p.memory[0xc290]=0;p.memory[0xc310]=16
   if kind==0x5b and currentFrame==2:p.memory[0xc157]=5
   p.tick()
   if kind==0xe6 and currentFrame%900==899:print('FORM',currentFrame//900,'native',p.memory[0xd219],'state',p.memory[0xc290],'status',p.memory[0xc280],'variant',p.memory[0xc3b0],flush=True)
   if currentFrame%3:continue
   if kind==0xe6 and p.memory[0xd219]!=[1,2,3,4,4,5][currentFrame//900]:continue
   data=vram(p);colors=palettes(p,0xff6a,0xff6b)
   # Capture each native draw separately. A moving chain must not be a
   # photograph of the entire chain at an unrelated historical pose.
   for entries,idx,variant,state,px,py,direction,render in calls:
    if idx!=0:continue
    piece=Image.new('RGBA',(64,64));tiles=[]
    for entry in reversed(entries):
     yy,xx,t,a=entry
     ox=(xx-px+128)%256-128;oy=(yy-py+128)%256-128
     if t==255 or abs(ox)>24 or abs(oy)>24:continue
     piece.alpha_composite(sprite_piece(entry,data,colors),(24+ox,24+oy));tiles.append(t)
    if not piece.getbbox():continue
    key=(render,variant,tuple(tiles),p.memory[0xc2b0+idx])
    if key not in parts:parts[key]=(piece,{'render':render,'variant':variant,'tiles':tiles,'state':state,'subtype':p.memory[0xc2b0+idx],'direction':direction,'box':piece.getbbox()})
   grouped={}
   for entries,idx,variant,state,px,py,direction,render in calls:
    grouped.setdefault(idx,[]).append((entries,variant,state,px,py,direction,render))
   for idx,draws in grouped.items():
    if idx!=0 and kind not in (0x9a,0x63,0x45,0xb2,0xbf):continue
    cv=Image.new('RGBA',(96,96));px=draws[0][3];py=draws[0][4]
    used=[]
    for entries,variant,state,_,_,direction,render in draws:
     for e in reversed(entries):
      yy,xx,t,a=e
      ox=(xx-px+128)%256-128;oy=(yy-py+128)%256-128
      if t==255 or abs(ox)>48 or abs(oy)>48:continue
      cv.alpha_composite(sprite_piece(e,data,colors),(40+ox,40+oy));used.append([oy,ox,t,a])
    box=cv.getbbox()
    if not box:continue
    sig=hashlib.sha256(cv.tobytes()+(str(currentFrame//900).encode() if kind==0xe6 else b'')).hexdigest()
    pose=(currentFrame//900 if kind==0xe6 else None,p.memory[0xc2b0+idx],draws[0][1],draws[0][2],draws[0][5])
    if sig not in frames and (pose not in posekeys or len(frames)<(400 if kind==0xe6 else 80)):
     frames[sig]=(cv,{'subtype':p.memory[0xc2b0+idx],'form':currentFrame//900 if kind==0xe6 else None,'tick':currentFrame,'variant':draws[0][1],'state':draws[0][2],'direction':draws[0][5],'bbox':box,'pieces':used,'sha256':sig});posekeys.add(pose)
  data=vram(p)
  # Complete known component tables, including headings the sampled walk never
  # selected. These are original table bytes rendered with the loaded palette.
  component_tables={0x29:[('MiniMoldormSpriteVariants',10)],0x59:[('MoldormSpriteVariants',4)],0x60:[('DodongoSnakeSpriteVariants',5)],0x87:[('DesertLanmolaSpriteVariants',9)],0x81:[('RollingBonesSpriteVariants',2)],0x21:[('WizrobeSpriteVariants',5)],0x92:[('SmasherSpriteVariants',1)]}
  for label,count in component_tables.get(kind,[]):
   raw=table(label,count*4);colors=palettes(p,0xff6a,0xff6b)
   for variant in range(count):
    cv=Image.new('RGBA',(64,64));tiles=[]
    for side in range(2):
     t,attr=raw[variant*4+side*2:variant*4+side*2+2]
     if kind in (0x60,0x81) and mapid==7:t+=0x10
     tiles.append(t)
     cv.alpha_composite(sprite_piece((0,0,t,attr),data,colors),(24+side*8,24))
    parts[('table',label,variant)]=(cv,{'render':'bar' if kind==0x81 else 'ball' if kind==0x92 else 'pair','variant':variant,'tiles':tiles,'state':None,'subtype':0,'direction':None,'table':label,'box':cv.getbbox()})
  p.screen.image.save(CACHE/f'{kind:02x}-source.png')
 finally:p.stop(save=False)
 ordered=list(frames.values());selected=[];keys=set()
 partmeta=[]
 for n,(im,meta) in enumerate(parts.values()):
  im.save(CACHE/f'{kind:02x}-part-{n}.png');partmeta.append(meta)
 (CACHE/f'{kind:02x}-parts.json').write_text(json.dumps(partmeta)+'\n')
 for frame in ordered:
  key=(frame[1]['form'],frame[1]['subtype'],frame[1]['variant'],frame[1]['state'],frame[1]['direction'])
  if key not in keys:selected.append(frame);keys.add(key)
 if kind==0xe6:return {'id':kind,'name':name,'handler':handlers[kind],'source':sources[handlers[kind]],'source_health':255,'source_damage_eighth_hearts':8,'context':{'group':group,'room':room,'map':mapid},'forms_debug_activated':[1,2,3,4,4,5],'frames':[]},selected
 # Every observed state/variant/direction is preserved. Sampling down to 16
 # discarded real attack poses while retaining redundant walking photographs.
 for frame in ordered:
  if len(selected)>=16:break
  if not any(frame[1]['sha256']==other[1]['sha256'] for other in selected):selected.append(frame)
 report={'id':kind,'name':name,'handler':handlers[kind],'source':sources.get(handlers[kind]),'category':'boss' if opts[kind]&128 else 'miniboss' if opts[kind]&4 else 'enemy','source_health':health[groups[kind]],'source_damage_eighth_hearts':damage[groups[kind]],'context':{'group':group,'room':room,'map':mapid,'indoor':indoor},'patches':{hex(k):v for k,v in patches.items()},'isolation':'all actors removed, slot 0 attributes and health initialized from source tables, then native initializer; only its body renderer captured except documented spawners', 'activation':{'ghini':'expose state 0 at tick 2','slime_eye':'screen shake 5 at tick 2','genie':'private state 2 at tick 180','moblin_king':'BowWow kidnapped flag 0x80','nightmare':'reset each form, health 255, Lanmola state 11'},'body_anchor':[40,40],'loaded_sheets':loaded,'verified_slots':verified,'captured_unique_frames':len(frames),'frames':[]}
 return report,selected

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--ids');ap.add_argument('--force',action='store_true');args=ap.parse_args();ids=[int(s,16) for s in args.ids.split(',')] if args.ids else IDS
 for kind in ids:
  target=CACHE/f'{kind:02x}.json'
  if target.exists() and not args.force:continue
  try:
   report,frames=capture(kind)
   for i,(im,meta) in enumerate(frames):im.save(CACHE/f'{kind:02x}-{i}.png');report['frames'].append(meta)
   target.write_text(json.dumps(report,indent=2)+'\n');print(f'{kind:02x} {names[kind]}: {len(frames)} frames',flush=True)
  except Exception as e:print(f'{kind:02x} FAILED {e}',flush=True)
if __name__=='__main__':main()

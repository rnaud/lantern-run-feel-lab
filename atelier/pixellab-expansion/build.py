"""Pack reviewed sprites, retain source paths, and export short animation loops."""
import json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageOps
ROOT=Path(__file__).resolve().parent
FIRST=ROOT.parent/'pixellab-trial'
OUT=ROOT/'runtime';OUT.mkdir(exist_ok=True)
selected={'tree':3,'bush':8,'rock':25,'sign':3,'well':2,'flowers':1,'urn':7,'bombs':0,'shield':26,'feather':16,'heart':0}
props=['tree','bush','rock','sign','well','flowers','urn']
items=['bombs','shield','feather','heart']
sprites={};provenance={};images={};animations={'octorok':{}}
for name,index in selected.items():
    folder=(FIRST if name in ['tree','bush','rock'] else ROOT)/name
    source=folder/'candidates'/f'{index:02}.png';id=name if name in props else 'item-'+name
    images[id]=Image.open(source).convert('RGBA')
    provenance[id]={'source':str(source.relative_to(ROOT.parent)),'candidate':index,'local_edits':[]}
    (OUT/f'{id}.png').write_bytes(source.read_bytes())
for direction,indices in [('down',[0,3]),('right',[0,1]),('up',[0,3])]:
    animations['octorok'][direction]=[]
    for pose,frame in enumerate(indices):
        id=f'octorok-{direction}-{pose}';source=ROOT/f'enemy-walk-{direction}'/'frames'/f'{frame:02}.png'
        im=Image.open(source).convert('RGBA');images[id]=im;im.save(OUT/f'{id}.png');animations['octorok'][direction].append(id)
        provenance[id]={'source':str(source.relative_to(ROOT)),'frame':frame,'local_edits':[]}
animations['octorok']['left']=[]
for n,right in enumerate(animations['octorok']['right']):
    id=f'octorok-left-{n}';images[id]=ImageOps.mirror(images[right]);images[id].save(OUT/f'{id}.png');animations['octorok']['left'].append(id)
    provenance[id]={'source':right,'local_edits':['horizontal mirror; symmetric enemy']}
# The hero remains a preview until all directions and combat poses are ready.
hero=[];hero_offsets=[]
for n in range(4):
    im=Image.open(ROOT/'hero-walk-down/frames'/f'{n:02}.png').convert('RGBA');dy=16-im.getbbox()[3]
    aligned=Image.new('RGBA',(16,16));aligned.alpha_composite(im,(0,dy));aligned.save(OUT/f'hero-preview-{n}.png');hero.append(aligned);hero_offsets.append(dy)
def gif(name,frames,duration=140):
    frames_out=[]
    for im in frames:
        bg=Image.new('RGB',im.size,'#eeeadc');bg.paste(im,mask=im.getchannel('A'));frames_out.append(bg.resize((128,128),Image.Resampling.NEAREST))
    frames_out[0].save(ROOT/f'{name}.gif',save_all=True,append_images=frames_out[1:],duration=duration,loop=0,disposal=2)
gif('hero-walk-preview',hero)
for direction,ids in animations['octorok'].items():gif('octorok-'+direction,[images[id] for id in ids],duration=133)
sheet=Image.new('RGBA',(256,96))
for i,(id,im) in enumerate(images.items()):
    x=i%8*32;y=i//8*32;sheet.alpha_composite(im,(x,y));sprites[id]={'x':x,'y':y,'w':im.width,'h':im.height}
sheet.save(OUT/'atlas.png')
manifest={'version':1,'sprites':sprites,'props':props,'items':items,'animations':animations,'coverage':{'static_roles':len(selected),'animated_enemies':['octorok'],'hero':'reference in game; generated walk preview only','fallback':'Terrain, structures, chests, NPCs, other enemies, effects and unconverted items retain reference art.'}}
(OUT/'atlas.json').write_text(json.dumps(manifest,indent=2)+'\n')
(ROOT/'selection.json').write_text(json.dumps({'static':selected,'enemy_frames':{'down':[0,3],'right':[0,1],'up':[0,3],'left':'mirrored right'},'hero_preview_frames':[0,1,2,3],'hero_preview_y_offsets':hero_offsets},indent=2)+'\n')
validation={}
for id,im in images.items():
    assert im.size==((32,32) if id=='tree' else (16,16)),id
    pixels=list(im.getdata());assert all(p[3] in (0,255) for p in pixels),id
    name=id[5:] if id.startswith('item-') else id
    source_name='enemy-walk-down' if id.startswith('octorok') else name
    if name in ['tree','bush','rock']:
        spec=json.loads((FIRST/'manifest.json').read_text());pal=next(s['palette'] for s in spec['assets'] if s['asset']==name)
    else:pal=json.loads((ROOT/source_name/'job.json').read_text())['palette']
    allowed={tuple(bytes.fromhex(c[1:])) for c in pal};assert all(p[:3] in allowed for p in pixels if p[3]),id
    validation[id]={'size':list(im.size),'bbox':im.getbbox(),'colors':len({p[:3] for p in pixels if p[3]}),'sha256':hashlib.sha256(im.tobytes()).hexdigest()}
for direction,ids in animations['octorok'].items():
    assert len({validation[id]['sha256'] for id in ids})==2
    assert len({validation[id]['bbox'][3] for id in ids})==1,'footline drift '+direction
(ROOT/'runtime-audit.json').write_text(json.dumps({'passed':True,'sprites':validation,'provenance':provenance,'limits':['No GBC hardware tile-palette certification','Visual approval remains subjective','Hero is preview-only']},indent=2)+'\n')
contact=Image.new('RGB',(880,440),'#eeeadc');d=ImageDraw.Draw(contact)
for n,(name,index) in enumerate(selected.items()):
    id=name if name in props else 'item-'+name;im=images[id];x=n%6*144+12;y=n//6*170+32
    zoom=im.resize((im.width*4,im.height*4),Image.Resampling.NEAREST);contact.paste(zoom,(x,y),zoom);d.text((x,y+132),name,fill='#193d2c')
d.text((12,12),'PIXELLAB / SELECTED REPLACEMENT ASSETS',fill='#193d2c')
for j,dir in enumerate(['down','right','up','left']):
    for k,id in enumerate(animations['octorok'][dir]):
        im=images[id].resize((48,48),Image.Resampling.NEAREST);contact.paste(im,(12+j*210+k*54,370),im)
    d.text((12+j*210,425),'Octorok '+dir,fill='#193d2c')
contact.save(ROOT/'selected-assets.png')
print('Packed',len(selected),'static roles and 8 directional enemy poses. All native dimensions/palettes/alpha and per-direction footlines pass.')

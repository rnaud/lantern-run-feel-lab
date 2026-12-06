"""Build an additional native-size prop/item batch and two animation experiments."""
import base64,json
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent
REF=ROOT.parent.parent/'world/reference'
FIRST=ROOT.parent/'pixellab-trial'
def image_data(im):
    import io
    buf=io.BytesIO();im.save(buf,format='PNG')
    return {'base64':base64.b64encode(buf.getvalue()).decode()}
def save_job(name,reference,endpoint,payload,kind,palette):
    folder=ROOT/name;folder.mkdir(exist_ok=True)
    reference.save(folder/'reference.png')
    (folder/'job.json').write_text(json.dumps({'endpoint':endpoint,'kind':kind,'size':list(reference.size),'palette':palette},indent=2))
    (folder/'request.json').write_text(json.dumps(payload,indent=2))
def palette(im):return ['#%02x%02x%02x'%v for v in sorted({p[:3] for p in im.getdata() if p[3]})]
scenery=Image.open(REF/'scenery.png').convert('RGBA');meta=json.loads((REF/'scenery.json').read_text())
atlas=json.loads((REF/'atlas.json').read_text());tiles=Image.open(REF/'tiles.png').convert('RGBA')
equipment=Image.open(ROOT.parent.parent/'island/reference/equipment.png').convert('RGBA')
eq=json.loads((ROOT.parent.parent/'island/reference/equipment.json').read_text())
interactions=Image.open(REF/'interactions.png').convert('RGBA');inter=json.loads((REF/'interactions.json').read_text())
def prop(name):
    m=meta[name];return scenery.crop((m['x'],0,m['x']+m['w'],m['h']))
def item(name):
    i=eq['sprites'][name]['index'];return equipment.crop((i*16,0,i*16+16,16))
def tile(ctx,id):
    i=atlas['contexts'][ctx]['objects'][id];return tiles.crop((i%32*16,i//32*16,i%32*16+16,i//32*16+16))
i=inter['sprites']['reward-heart']['index'];heart=interactions.crop((i%8*64+24,i//8*64+24,i%8*64+40,i//8*64+40))
specs=[
 ('sign',prop('sign'),'A small wooden signboard on a single short post, with two short dark writing marks. Match the reference size, perspective and outline. No readable text.'),
 ('well',prop('well'),'A small round stone well with a clearly visible dark opening and a thick rim. Preserve the reference footprint and top-down viewing angle.'),
 ('flowers',prop('flowers'),'A tiny patch of three meadow flowers, with short green stems and pale petals. Match the reference sparse arrangement and footprint.'),
 ('urn',tile('in-01-36',0x20),'A small liftable ceramic dungeon pot, a rounded body, narrow neck and clearly open rim. Match the reference proportions and perspective.'),
 ('bombs',item('bombs'),'A small round bomb with a short curved fuse, inventory icon. Match the reference size and compact silhouette.'),
 ('shield',item('shield'),'A small wooden shield with a metal rim and central boss, inventory icon. Match the reference size and angle.'),
 ('feather',item('feather'),'A single curved magic feather with a visible shaft, inventory icon. Preserve the narrow silhouette and reference size.'),
 ('heart',heart,'A heart-shaped collectible with two rounded lobes and a pointed bottom. Match the reference footprint and bold outline. No surrounding decoration.'),
]
for n,(name,im,description) in enumerate(specs):
    pal=palette(im)
    payload={'style_images':[{'image':image_data(im),'width':im.width,'height':im.height}],'description':description,'style_description':'Native Game Boy Color pixels. Match reference pixel density, near-black single-pixel outlines, connected highlights and shadows, sparse detail and three-quarter top-down perspective. No antialiasing, gradients, floor or shadow. Same on-screen scale.','no_background':True,'seed':2026120600+n,'target_palette':{'colors':pal,'max_colors':max(2,len(pal))}}
    save_job(name,im,'/generate-with-style-v2',payload,'static',pal)
for n,name in enumerate(['enemy','hero']):
    index={'enemy':20,'hero':24}[name];im=Image.open(FIRST/name/'candidates'/f'{index:02}.png').convert('RGBA')
    action=('Walk in place facing south throughout. A short seamless four-frame stepping cycle with alternating feet. Keep the body centered and the feet on the same ground line, with at most one pixel of vertical bob. Preserve the exact character, proportions, outline, three-color palette and native pixel scale. No turning, stretching, translation, effects or shadow.')
    payload={'first_frame':image_data(im),'last_frame':image_data(im),'action':action,'frame_count':4,'seed':2026120620+n,'no_background':True,'enhance_prompt':False,'drift_threshold':0}
    save_job(name+'-walk-down',im,'/animate-with-text-v3',payload,'animation',palette(im))
sheet=Image.new('RGB',(768,144),'#eeeadc');d=ImageDraw.Draw(sheet)
for n,(name,im,_) in enumerate(specs):
    sheet.paste(im.resize((64,64),Image.Resampling.NEAREST),(n*96+16,40),im.resize((64,64),Image.Resampling.NEAREST));d.text((n*96+12,14),name,fill='#193d2c')
sheet.save(ROOT/'references.png')
print('Prepared',len(specs),'static jobs and two native 16x16 animation trials.')

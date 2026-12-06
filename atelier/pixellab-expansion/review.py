"""Decode untouched API results and make candidate/frame contact sheets."""
import base64,io,json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent
def decode(values):
    if isinstance(values,dict):
        if isinstance(values.get('base64'),str):yield Image.open(io.BytesIO(base64.b64decode(values['base64'].split(',')[-1]))).convert('RGBA')
        else:
            for v in values.values():yield from decode(v)
    elif isinstance(values,list):
        for v in values:yield from decode(v)
def stats(im,pal):
    pixels=list(im.getdata());allowed={tuple(bytes.fromhex(c[1:])) for c in pal}
    return {'size':list(im.size),'bbox':im.getbbox(),'colors':len({p[:3] for p in pixels if p[3]}),'off_palette':sum(p[3]>0 and p[:3] not in allowed for p in pixels),'partial_alpha':sum(0<p[3]<255 for p in pixels),'sha256':hashlib.sha256(im.tobytes()).hexdigest()}
audit={}
for job in sorted(ROOT.glob('*/job.json')):
    folder=job.parent;meta=json.loads(job.read_text());response=folder/'response.json'
    if not response.exists():continue
    result=json.loads(response.read_text())
    if result.get('status')!='completed':continue
    last=result.get('last_response') or {}
    values=last.get('quantized_images') or last.get('images') or last.get('frames') or last.get('image')
    ims=list(decode(values))
    if not ims:
        print(folder.name,'NO IMAGES',list(last));continue
    out=folder/('frames' if meta['kind']=='animation' else 'candidates');out.mkdir(exist_ok=True)
    scale=6;w,h=ims[0].size;cols=min(8,len(ims));cw=max(112,w*scale+16);ch=h*scale+28
    sheet=Image.new('RGB',(cols*cw,40+((len(ims)+cols-1)//cols)*ch),'#eeeadc');d=ImageDraw.Draw(sheet)
    d.text((10,12),f'{folder.name} / {w} x {h} / unretouched API output',fill='#12352a')
    info=[]
    for n,im in enumerate(ims):
        im.save(out/f'{n:02}.png');info.append(stats(im,meta['palette']))
        x=n%cols*cw+8;y=40+n//cols*ch
        enlarged=im.resize((im.width*scale,im.height*scale),Image.Resampling.NEAREST)
        sheet.paste(enlarged,(x,y),enlarged);d.text((x,y+im.height*scale+3),f'{n:02}: {info[-1]["colors"]} colors',fill='#12352a')
    sheet.save(folder/'contact-sheet.png')
    if meta['kind']=='animation':
        gif=[]
        for im in ims:
            bg=Image.new('RGB',im.size,'#eeeadc');bg.paste(im,mask=im.getchannel('A'));gif.append(bg.resize((128,128),Image.Resampling.NEAREST))
        gif[0].save(folder/'raw.gif',save_all=True,append_images=gif[1:],duration=140,loop=0,disposal=2)
    audit[folder.name]={'kind':meta['kind'],'count':len(ims),'usage':result.get('usage'),'frames':info}
(ROOT/'audit.json').write_text(json.dumps(audit,indent=2))
print(json.dumps({k:{'count':v['count'],'size':v['frames'][0]['size'],'off_palette':sum(f['off_palette'] for f in v['frames']),'partial_alpha':sum(f['partial_alpha'] for f in v['frames'])} for k,v in audit.items()},indent=2))

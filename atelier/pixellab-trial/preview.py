"""Build a local comparison page and a staged 160x144 pixel preview."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parent
manifest=json.loads((ROOT/'manifest.json').read_text())
selection=json.loads((ROOT/'selection.json').read_text()) if (ROOT/'selection.json').exists() else {'bush':8,'tree':0,'rock':0,'chest':0,'enemy':0,'hero':0}
ref=ROOT.parent.parent/'world/reference'
atlas=json.loads((ref/'atlas.json').read_text())
tiles=Image.open(ref/'tiles.png').convert('RGBA')
floor=Image.new('RGBA',(160,144),'#ffff8c')
i=atlas['contexts']['ow-00-a1']['objects'][4]
tile=tiles.crop((i%32*16,i//32*16,i%32*16+16,i//32*16+16))
for y in range(0,128,16):
    for x in range(0,160,16):floor.alpha_composite(tile,(x,y))
draw=ImageDraw.Draw(floor)
draw.rectangle((0,128,159,143),fill='#102b22')
draw.text((8,131),'GBC ART TRIAL',fill='#ffff8c')
floor.save(ROOT/'scene-floor.png')
placements=[('tree',8,8),('tree',120,8),('bush',32,64),('bush',112,64),('chest',72,32),('hero',72,80),('enemy',104,96),('rock',40,96)]
for mode in ['reference','generated']:
    scene=floor.copy()
    for name,x,y in placements:
        path=ROOT/name/'reference-0.png' if mode=='reference' else ROOT/name/'candidates'/f'{selection[name]:02}.png'
        if path.exists():scene.alpha_composite(Image.open(path).convert('RGBA'),(x,y))
    scene.save(ROOT/f'scene-{mode}.png')
comparison=Image.new('RGB',(1040,540),'#f4f0e5')
d=ImageDraw.Draw(comparison)
for j,mode in enumerate(['reference','generated']):
    im=Image.open(ROOT/f'scene-{mode}.png').resize((480,432),Image.Resampling.NEAREST)
    comparison.paste(im,(24+j*512,52))
    d.text((24+j*512,22),'LADX REFERENCES' if mode=='reference' else 'PIXELLAB / SELECTED CANDIDATES',fill='#132923')
d.text((24,507),'Staged 160 x 144 comparison. Generated pixels are unretouched API palette-constrained output.',fill='#132923')
comparison.save(ROOT/'comparison.png')
for asset in manifest['assets']:
    asset['count']=len(list((ROOT/asset['asset']/'candidates').glob('*.png')))
page='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GBC art trial · PixelLab</title><style>
*{box-sizing:border-box}body{margin:0;background:#eeecdf;color:#192f27;font:16px/1.5 system-ui,sans-serif}main{max-width:1160px;margin:auto;padding:32px 24px}h1{font-size:38px;letter-spacing:-1.5px;margin:4px 0}h2{font-size:18px;margin:0 0 14px}p{max-width:800px}.eyebrow{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#546751}.scenes{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:28px 0}.scene{padding:16px;background:#e0e3d2;border:1px solid #b9c1a7;border-radius:12px}canvas{display:block;width:100%;height:auto;image-rendering:pixelated}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.card{background:#faf8ed;padding:20px;border:1px solid #c6ccb8;border-radius:12px}.pair{display:flex;gap:24px;align-items:flex-end;min-height:144px}.pair figure{margin:0;flex:1;min-width:0}.pair img{max-width:100%;height:auto;display:block;image-rendering:pixelated;background:repeating-conic-gradient(#dfdfcc 0% 25%,#eeeedd 0% 50%) 0 0/16px 16px}.pair figcaption{font-size:12px;color:#596951;margin-top:8px}label{display:block;margin-top:18px;font-size:14px}input{width:100%;accent-color:#30724d}button{background:#264f39;color:#fffbe8;border:0;border-radius:6px;padding:10px 16px;cursor:pointer}a{color:#22683d}.note{font-size:13px;color:#586950}.footer{margin-top:28px;border-top:1px solid #b9c1a7;padding-top:16px}@media(max-width:800px){.grid{grid-template-columns:repeat(2,1fr)}.scenes{grid-template-columns:1fr}h1{font-size:30px}}@media(max-width:480px){.grid{grid-template-columns:1fr}}
</style><main><div class="eyebrow">Native pixels · reference-guided trial</div><h1>Can the new art belong here?</h1><p>Six asset families generated from native Link’s Awakening DX references, with their exact color palettes. Compare the original references with unretouched PixelLab candidates. Move the sliders to audition each candidate in the same staged scene.</p>
<div class="scenes"><section class="scene"><h2>LADX references</h2><canvas id="original" width="160" height="144"></canvas></section><section class="scene"><h2>PixelLab candidates</h2><canvas id="generated" width="160" height="144"></canvas></section></div>
<p class="note">160 × 144 source canvas. This is a staged art comparison, not a gameplay or animation test. The tree is 32 × 32; other assets are 16 × 16. Original reference graphics belong to Nintendo. No assets have been installed in the game.</p>
<div id="cards" class="grid"></div><div class="footer"><button id="export">Save candidate selections</button><p class="note">Selection exports contain candidate numbers only. Full prompts, seeds and image audits are in the adjacent JSON files. No API key is stored here.</p></div></main>
<script>
const assets=__ASSETS__,selection=__SELECTION__,placements=__PLACEMENTS__;
const cache=new Map();function load(src){if(!cache.has(src))cache.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src}));return cache.get(src)}
function path(name,mode){return mode==='reference'?`${name}/reference-0.png`:`${name}/candidates/${String(selection[name]).padStart(2,'0')}.png`}
let revision=0;async function scenes(){const token=++revision;const floor=await load('scene-floor.png');for(const [id,mode]of [['original','reference'],['generated','generated']]){const images=await Promise.all(placements.map(([name])=>load(path(name,mode))));if(token!==revision)return;const c=document.getElementById(id).getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,160,144);c.drawImage(floor,0,0);placements.forEach(([,x,y],i)=>c.drawImage(images[i],x,y));}}
for(const a of assets){const name=a.asset;const el=document.createElement('section');el.className='card';el.innerHTML=`<h2>${name[0].toUpperCase()+name.slice(1)} <span class="note">${a.size.join(' × ')}</span></h2><div class="pair"><figure><img src="${path(name,'reference')}" width="${a.size[0]*4}" height="${a.size[1]*4}"><figcaption>Reference</figcaption></figure><figure><img class="candidate" src="${path(name,'generated')}" width="${a.size[0]*4}" height="${a.size[1]*4}"><figcaption>Candidate <span class="number">${selection[name]}</span></figcaption></figure></div><label>Choose candidate · ${a.count} options<input aria-label="${name} candidate" type="range" min="0" max="${a.count-1}" value="${selection[name]}"></label><a href="${name}/contact-sheet.png" target="_blank">View all candidates</a>`;el.querySelector('input').oninput=e=>{selection[name]=Number(e.target.value);el.querySelector('.candidate').src=path(name,'generated');el.querySelector('.number').textContent=selection[name];scenes()};document.getElementById('cards').append(el)}
document.getElementById('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(selection,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='selection.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};scenes();
</script></html>'''
page=page.replace('__ASSETS__',json.dumps(manifest['assets'])).replace('__SELECTION__',json.dumps(selection)).replace('__PLACEMENTS__',json.dumps(placements))
(ROOT/'index.html').write_text(page)
print(ROOT/'index.html')

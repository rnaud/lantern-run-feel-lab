import {clusterProp,clusterHero} from './cluster-art.mjs?v=village-1';
// Original, editable pixel recipes. No image inputs, ROM bytes or traced masks.
import {hash} from '../world/seed.mjs';
export const RECIPE_VERSION=1,STORAGE_KEY='wayfarer:asset-recipes:1',MODE_KEY='wayfarer:art-mode';
export const PALETTES={moss:{ink:'#103e43',shade:'#32665b',body:'#92ac55',light:'#e8dba3',accent:'#cf7847',water:'#318e96',skin:'#f2c28c'},fern:{ink:'#233d38',shade:'#4c7754',body:'#8bae69',light:'#e1dfaa',accent:'#ca7953',water:'#527e9c',skin:'#e5b77f'},copper:{ink:'#423b42',shade:'#7e6464',body:'#c28b68',light:'#efdbab',accent:'#718f8a',water:'#5e8293',skin:'#e6b483'},moon:{ink:'#29394e',shade:'#596b83',body:'#94b6b3',light:'#e8e6c7',accent:'#b77f89',water:'#526f9f',skin:'#d8b599'},orchard:{ink:'#353b36',shade:'#6c7551',body:'#b4b56d',light:'#f1df9c',accent:'#b8684f',water:'#4e8188',skin:'#e5b486'}};
export const KNOBS=[['body','Body width',3,6,1,4],['head','Head radius',3,5,1,4],['eyes','Eye spacing',2,5,1,3],['limbs','Leg / wing span',2,6,1,4],['cadence','Animation ticks/frame',4,16,1,8],['tufts','Grass clusters',0,8,1,4],['grain','Surface detail',0,6,1,2],['brick','Masonry width',4,8,1,8],['roof','Roof height',8,16,1,12]];
export const ACTORS=['hero','moblin','octorok','tektite','leever','keese','stalfos-aggressive','zol','gel','stalfos-evasive','hardhat-beetle','iron-mask','spiked-beetle'];
export const TILES=['grass','lush','tallgrass','path','sand','dirt','rocky','paving','water','current','shallows','bridge','wall','floor','pit','cliff','stairs','lava','quicksand','waterfall','void'];
export const PROPS=['tree','bush','house','rock','chest','anchor','gate','sign','bed','bell','socket','stone','keeper','grave','cactus','ice','seal'];
export const ITEMS=['sword','shield','feather','boots','bracelet','powder','bombs','bow','hookshot','rod','ocarina','shovel','boomerang','flippers','heart','rupee'];
export const CATALOG=[...ACTORS.map(id=>({id,group:'Characters',size:16})),...TILES.map(id=>({id,group:'Terrain',size:16})),...PROPS.map(id=>({id,group:'Props',size:id==='house'?48:id==='tree'?32:16})),...ITEMS.map(id=>({id:'item-'+id,item:id,group:'Equipment',size:16}))];
export function normalize(input={}){const out={version:RECIPE_VERSION,seed:typeof input.seed==='string'?input.seed.slice(0,64):'fern-workshop',palette:PALETTES[input.palette]?input.palette:'moss',params:{},overrides:{}};
 for(const [k,,lo,hi,step,v]of KNOBS){const n=Number(input.params?.[k]);out.params[k]=Number.isFinite(n)?Math.max(lo,Math.min(hi,Math.round(n/step)*step)):v;}
 if(input.colors&&typeof input.colors==='object'){out.colors={};for(const k of Object.keys(PALETTES.fern))if(/^#[\da-f]{6}$/i.test(input.colors[k]))out.colors[k]=input.colors[k];}
 for(const entry of CATALOG){const p=input.overrides?.[entry.id];if(!p||typeof p!=='object')continue;out.overrides[entry.id]={};for(const [k,,lo,hi,step]of KNOBS)if(Number.isFinite(p[k]))out.overrides[entry.id][k]=Math.max(lo,Math.min(hi,Math.round(p[k]/step)*step));}
 return out;
}
export function readRecipe(){try{return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY))||{});}catch{return normalize();}}
export function settings(recipe,id){return {...recipe.params,...recipe.overrides[id]};}
export function palette(recipe,biome=''){const p={...PALETTES[recipe.palette],...recipe.colors};if(/desert|beach|highland|Mountain|turtle|summit|wasteland/.test(biome))return {...p,body:'#c5ae7b',shade:'#8f805f',light:'#eee1b2'};if(/swamp|waterfall|bay|lake/.test(biome))return {...p,body:'#7baf8b',shade:'#427966'};return p;}
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function disk(c,cx,cy,rx,ry,color){for(let y=-ry;y<=ry;y++){const dx=Math.floor(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry))));rect(c,cx-dx,cy+y,dx*2+1,1,color);}}
function line(c,x,y,xx,yy,color){const n=Math.max(Math.abs(xx-x),Math.abs(yy-y));for(let i=0;i<=n;i++)rect(c,x+(xx-x)*i/(n||1),y+(yy-y)*i/(n||1),1,1,color);}
export function terrain(c,kind,x,y,{recipe=normalize(),biome='',tx=0,ty=0,tick=0,neighbors={}}={}){
 const k=settings(recipe,kind),p=palette(recipe,biome),h=hash(recipe.seed+':'+tx+','+ty),f=(a,b,w,hh,col)=>{const x0=Math.max(0,Math.round(a)),y0=Math.max(0,Math.round(b)),x1=Math.min(16,Math.round(a+w)),y1=Math.min(16,Math.round(b+hh));if(x1>x0&&y1>y0)rect(c,x+x0,y+y0,x1-x0,y1-y0,col);},wat=['water','current','shallows','waterfall'].includes(kind),stone=['floor','wall','paving','cliff','stairs'].includes(kind),sand=['sand','dirt','rocky','quicksand'].includes(kind);
 const base=wat?p.water:stone?p.shade:sand?'#c5ad7b':p.body;
 f(0,0,16,16,base);
 if(['pit','void'].includes(kind)){f(0,0,16,16,p.ink);if(kind==='pit'){f(0,0,16,2,p.shade);f(0,0,2,16,p.shade);}return;}
 if(kind==='lava'){f(0,0,16,16,p.accent);for(let j=0;j<3;j++){const yy=(j*6+Math.floor(tick/10))%16;f((j*7)%10,yy,5,1,p.light);}return;}
 if(wat){for(let j=0;j<2;j++){const yy=(j*8+ty*3+Math.floor(tick/16))%16,xx=(tx*5+j*7+Math.floor(tick/24))%10;f(xx,yy,5,1,p.light);f(xx+1,yy+1,3,1,p.body);}if(kind==='shallows')for(let j=0;j<3;j++)f(j*6,13-j*4,3,2,p.shade);if(kind==='waterfall')for(const xx of [2,7,12])f(xx,0,1,16,p.light);return;}
 if(kind==='bridge'){f(0,0,16,16,p.ink);for(let yy=1;yy<16;yy+=4){f(1,yy,14,3,'#ad895f');f(2,yy,12,1,p.light);}f(0,0,2,16,p.shade);f(14,0,2,16,p.shade);return;}
 if(kind==='wall'||kind==='cliff'){f(0,0,16,16,p.ink);for(let yy=0;yy<16;yy+=8)for(let xx=-k.brick;xx<16;xx+=k.brick){const bx=xx+(yy%16?0:k.brick/2);f(Math.max(0,bx+1),yy+1,Math.min(k.brick-1,16-Math.max(0,bx+1)),6,p.shade);f(Math.max(0,bx+1),yy+1,Math.min(k.brick-2,16-Math.max(0,bx+1)),1,p.body);}if(kind==='cliff')f(0,0,16,2,p.light);return;}
 if(kind==='stairs'){for(let yy=1;yy<16;yy+=3){f(2,yy,12,1,p.light);f(2,yy+1,12,1,p.ink);}return;}
 if(stone){f(0,0,16,16,p.shade);if(kind==='paving'){f(1,1,14,14,p.body);f(2,2,12,1,p.light);}else{f(0,15,16,1,p.ink);f(15,0,1,16,p.ink);if(h%5===0){f(3,4,4,1,p.body);f(6,5,1,2,p.body);}}return;}
 if(kind==='path'){f(0,0,16,16,'#c6b784');for(let j=0;j<k.grain;j++){const xx=(h>>j*3)&15,yy=(h>>j*4+5)&15;f(xx,yy,2,1,'#aa9b70');}return;}
 if(sand){for(let j=0;j<k.grain+1;j++){const xx=(h>>j*4)&15,yy=(h>>j*3+3)&15;f(xx,yy,2,1,'#a68f62');}if(kind==='rocky'){f(3,5,5,3,p.shade);f(4,4,3,1,p.light);}if(kind==='quicksand'){for(let j=1;j<14;j+=4){f(j,j,14-j,1,'#9c8058');f(j,14-j,1,j,'#9c8058');}}return;}
 // Tufts are small connected clusters, not independent speckles per pixel.
 const count=kind==='tallgrass'?8:kind==='lush'?k.tufts+2:Math.max(0,k.tufts-2);
 for(let j=0;j<count;j++){const xx=(hash(recipe.seed+tx+','+ty+':'+j)%12)+1,yy=(hash(recipe.seed+j+':'+tx+ty)%11)+2;f(xx,yy,1,3,p.shade);f(xx+2,yy-1,1,4,p.shade);f(xx+1,yy+2,2,1,p.shade);if(kind==='lush'||kind==='tallgrass')f(xx,yy,1,1,p.light);}
}
export function actor(c,id,x,y,{recipe=normalize(),facing='down',frame=0,state='walk',height=0,flipped=false}={}){
 const k=settings(recipe,id),p=palette(recipe),phase=Math.floor(frame/k.cadence)%2,bob=state==='walk'?phase:0,b=k.body,r=k.head;
 if(id==='hero'){clusterHero(c,x,y-height,k,p,facing,frame,state);return;}
 c.save();c.translate(Math.round(x),Math.round(y-height));if(facing==='left'){c.translate(16,0);c.scale(-1,1);}if(flipped){c.translate(0,16);c.scale(1,-1);}const f=(x,y,w,h,col)=>rect(c,x,y,w,h,col),eyes=(yy=7)=>{if(facing==='up')return;const left=facing==='right'?9:8-k.eyes/2,right=facing==='right'?12:8+k.eyes/2;f(left,yy,1,2,p.ink);if(facing!=='right')f(right,yy,1,2,p.ink);};
 if(['hero','moblin','stalfos-aggressive','stalfos-evasive','iron-mask','keeper'].includes(id)){
  const bones=id.startsWith('stalfos'),skin=bones?p.light:id==='moblin'?p.body:p.skin,shirt=id==='hero'?p.accent:id==='keeper'?p.water:p.shade;
  f(5,12+phase,3,3-phase,p.ink);f(9,13-phase,3,2+phase,p.ink);f(8-b,8+bob,b*2,5-bob,p.ink);f(9-b,8+bob,b*2-2,4,shirt);
  disk(c,8,5+bob,r,r,p.ink);disk(c,8,5+bob,r-1,r-1,skin);
  if(id==='hero'){f(8-r,2+bob,r*2,2,p.shade);f(8-r+1,1+bob,r*2-2,1,p.light);f(8-r-1,3+bob,3,2,p.shade);f(8-b,10,b*2,1,p.light);}else if(id==='moblin'){f(2,3+bob,3,3,p.ink);f(11,3+bob,3,3,p.ink);f(6,8+bob,5,2,p.accent);}else if(bones){f(5,9+bob,6,1,p.light);f(6,11+bob,4,1,p.light);}
  if(id==='iron-mask'){f(4,3+bob,9,6,p.body);f(5,3+bob,6,1,p.light);f(6,6+bob,6,1,p.ink);}else eyes(5+bob);
  f(7-b,9+bob,2,3,skin);f(8+b,9+bob,2,3,skin);
 }else if(id==='keese'){
  const wing=k.limbs,yy=phase?4:8;for(let j=0;j<wing;j++){f(7-j,yy+j,2,Math.max(1,4-j/2),p.ink);f(9+j,yy+j,2,Math.max(1,4-j/2),p.ink);}disk(c,8,8,3,4,p.shade);f(6,4,1,3,p.ink);f(10,4,1,3,p.ink);eyes(7);
 }else if(['hardhat-beetle','spiked-beetle','tektite'].includes(id)){
  for(const sign of [-1,1])for(const yy of [8,12]){line(c,8+sign*3,yy,8+sign*Math.min(7,3+k.limbs),yy+phase*2,p.ink);f(8+sign*Math.min(7,3+k.limbs),yy+phase*2,1,2,p.ink);}disk(c,8,9,b+1,4,p.ink);disk(c,8,8,b,3,id==='tektite'?p.accent:p.shade);f(7,5,3,1,p.light);if(id==='spiked-beetle')for(const xx of [4,8,12]){f(xx,2,1,4,p.ink);f(xx,3,1,2,p.light);}eyes(8);
 }else if(id==='octorok'){
  for(let i=0;i<4;i++)f(3+i*3,11+(phase+i)%2,2,3,p.ink);disk(c,8,7,b+1,5,p.ink);disk(c,8,6,b,4,p.accent);f(6,9,5,3,p.light);f(7,10,3,1,p.ink);eyes(5);
 }else if(id==='leever'){
  disk(c,8,12,6,2,p.shade);for(let yy=3;yy<13;yy+=3){const ww=3+Math.floor(yy/3);f(8-ww,yy+phase,ww*2,2,p.ink);f(9-ww,yy+phase,ww*2-2,1,p.body);}eyes(7);
 }else {const tiny=id==='gel',yy=phase?10:9;disk(c,8,yy,tiny?3:b+1,tiny?3:5,p.ink);disk(c,8,yy-1,tiny?2:b,tiny?2:4,p.body);f(tiny?7:5,tiny?8:5,2,1,p.light);eyes(tiny?9:8);}
 c.restore();
}
export function item(c,id,x,y,recipe=normalize()){
 const p=palette(recipe),f=(a,b,w,h,col)=>rect(c,x+a,y+b,w,h,col);id=id.replace(/2$/,'');
 if(id==='heart'){for(const [a,b,w,h]of [[3,3,4,6],[8,3,4,6],[4,8,7,2],[6,10,3,2],[7,12,1,1]])f(a,b,w,h,p.accent);f(4,4,2,2,p.light);return;}
 if(id==='rupee'){for(let yy=2;yy<14;yy++){const ww=Math.min(3,yy-1,14-yy);f(8-ww,yy,ww*2,1,p.ink);if(ww>1)f(9-ww,yy,ww*2-2,1,p.body);}f(7,4,1,6,p.light);return;}
 if(id==='shield'){f(3,2,10,8,p.ink);f(4,3,8,7,p.accent);f(4,10,8,2,p.ink);f(6,12,4,2,p.ink);f(7,4,2,7,p.light);return;}
 if(id==='bombs'){disk(c,x+8,y+10,5,5,p.ink);disk(c,x+8,y+9,4,4,p.shade);f(7,2,2,3,p.accent);f(9,1,3,1,p.light);f(5,7,2,2,p.light);return;}
 if(id==='bow'){for(let yy=2;yy<14;yy++)f(5+Math.round(Math.sin((yy-2)/12*Math.PI)*5),yy,2,1,p.accent);f(5,2,1,12,p.light);return;}
 if(id==='boomerang'){f(3,4,9,3,p.ink);f(3,4,3,9,p.ink);f(4,5,7,1,p.accent);f(4,5,1,7,p.accent);return;}
 if(id==='boots'||id==='flippers'){for(const xx of [2,9]){f(xx,3,4,9,p.ink);f(xx+1,4,2,6,p.accent);f(xx,11,6,3,p.shade);}return;}
 if(id==='bracelet'){f(3,4,10,8,p.ink);f(4,5,8,6,p.light);f(6,6,4,4,p.shade);return;}
 if(id==='ocarina'){disk(c,x+8,y+9,5,4,p.water);f(10,3,3,6,p.water);for(const xx of [5,8,11])f(xx,8,1,1,p.ink);return;}
 if(id==='powder'){f(4,5,8,8,p.accent);f(5,3,6,3,p.light);f(6,1,4,2,p.ink);f(7,8,2,3,p.light);return;}
 if(id==='hookshot'){f(6,7,4,7,p.shade);f(4,4,8,4,p.ink);f(3,2,2,5,p.light);f(11,2,2,5,p.light);f(5,6,6,1,p.light);return;}
 if(id==='feather'){for(let yy=1;yy<13;yy++){const xx=11-Math.floor(yy/2);f(xx-2,yy,4,1,p.light);f(xx,yy,1,1,p.shade);}return;}
 f(7,2,2,12,p.ink);f(8,2,1,9,p.light);if(id==='sword'){f(4,10,8,2,p.accent);f(7,12,2,3,p.shade);}else if(id==='shovel'){f(5,8,6,6,p.shade);f(6,9,4,3,p.light);}else{disk(c,x+8,y+4,3,3,p.accent);f(7,3,2,2,p.light);}
}
export function prop(c,id,x,y,{recipe=normalize(),on=false,w=1,h=1}={}){const k=settings(recipe,id),p=palette(recipe),f=(a,b,ww,hh,col)=>rect(c,x+a,y+b,ww,hh,col);
 if(clusterProp(c,id,x,y,k,p,recipe.seed))return;
 if(id==='tree'){f(13,18,7,13,p.ink);f(14,19,3,11,'#9a7954');disk(c,x+16,y+14,9+k.body,12,p.ink);disk(c,x+16,y+12,12,10,p.shade);for(const [xx,yy,r]of [[10,9,5],[19,7,6],[23,15,4],[12,16,5]])disk(c,x+xx,y+yy,r,r-1,p.body);f(10,5,5,1,p.light);f(20,3,4,1,p.light);return;}
 if(id==='house'){f(3,18,42,27,p.ink);f(5,19,38,24,p.light);f(8,24,8,9,p.ink);f(9,25,6,6,p.water);f(32,24,8,9,p.ink);f(33,25,6,6,p.water);f(20,31,10,17,p.ink);f(21,32,8,14,p.shade);f(25,37,1,2,p.light);for(let yy=0;yy<k.roof;yy++){const left=Math.max(0,Math.round((k.roof-yy)*.8));f(left,yy+4,48-left*2,1,yy%4===0?p.ink:p.accent);}f(1,k.roof+4,46,2,p.ink);return;}
 if(id==='bush'){disk(c,x+8,y+10,Math.min(7,4+k.body/2),5,p.ink);disk(c,x+8,y+7,6,5,p.shade);disk(c,x+6,y+6,4,3,p.body);f(4,3,3,1,p.light);return;}
 if(id==='chest'){f(1,5,14,10,p.ink);f(2,7,12,6,p.accent);f(2,on?3:4,12,on?3:5,p.shade);f(2,6,12,1,p.light);f(7,8,3,4,p.light);if(on)f(3,7,10,4,p.ink);return;}
 if(id==='rock'||id==='stone'){disk(c,x+8,y+9,6,6,p.ink);disk(c,x+8,y+8,5,5,p.shade);f(5,4,6,2,p.body);f(4,6,2,2,p.body);if(id==='stone'){f(6,7,5,5,p.ink);f(7,8,3,3,p.light);}return;}
 if(id==='gate'){f(0,0,16,16,p.ink);for(let xx=2;xx<16;xx+=4)f(xx,0,2,16,p.light);f(0,5,16,2,p.accent);return;}
 if(id==='sign'){f(7,7,2,8,p.ink);f(1,2,14,8,p.ink);f(2,3,12,6,p.light);f(4,5,8,1,p.shade);f(4,7,5,1,p.shade);return;}
 if(id==='anchor'){f(3,2,10,13,p.ink);f(4,3,8,11,p.accent);f(5,4,1,9,p.light);f(3,6,10,2,p.light);f(3,11,10,2,p.light);return;}
 if(id==='socket'){f(2,3,12,12,p.ink);f(3,4,10,10,on?p.light:p.shade);f(5,6,6,6,p.ink);return;}
 if(id==='bed'){f(2,1,12,h*16-2,p.ink);f(3,2,10,5,p.light);f(3,8,10,h*16-10,p.accent);return;}
 if(id==='keeper'){actor(c,id,x,y,{recipe});return;}
 if(id==='bell'){f(2,0,2,16,p.ink);f(12,0,2,16,p.ink);f(2,0,12,2,p.accent);disk(c,x+8,y+8,4,5,p.light);f(3,11,10,2,p.accent);f(7,13,2,2,p.ink);return;}
 if(id==='cactus'){f(6,1,5,15,p.ink);f(7,2,3,13,p.body);f(2,5,3,6,p.shade);f(3,10,5,2,p.shade);f(11,6,4,3,p.shade);f(13,2,2,6,p.shade);return;}
 if(id==='ice'){f(1,1,14,14,p.water);f(2,2,12,12,p.light);f(4,4,8,8,p.water);line(c,x+3,y+11,x+11,y+3,p.light);return;}
 if(id==='grave'){f(2,5,12,10,p.ink);disk(c,x+8,y+5,6,4,p.ink);f(4,5,8,8,p.shade);f(7,5,2,6,p.light);f(5,7,6,1,p.light);return;}
 if(id==='seal'){item(c,'rupee',x,y,recipe);return;}
 f(1,2,w*16-2,h*16-3,p.shade);f(2,2,w*16-4,2,p.light);f(3,5,w*16-6,1,p.ink);
}
export function drawAsset(c,id,x=0,y=0,options={}){if(id.startsWith('item-'))return item(c,id.slice(5),x,y,options.recipe);if(ACTORS.includes(id))return actor(c,id,x,y,options);if(TILES.includes(id))return terrain(c,id,x,y,options);return prop(c,id,x,y,options);}

export function controlsFor(id){if(['hero','moblin','stalfos-aggressive','stalfos-evasive','iron-mask'].includes(id))return ['body','head','eyes','cadence'];if(['tektite','hardhat-beetle','spiked-beetle'].includes(id))return ['body','eyes','limbs','cadence'];if(id==='keese')return ['eyes','limbs','cadence'];if(['gel','zol','octorok','leever'].includes(id))return ['body','eyes','cadence'];if(id==='house')return ['roof'];if(['tree','bush'].includes(id))return ['body'];if(['grass','lush','tallgrass'].includes(id))return ['tufts'];if(['sand','path','dirt','rocky','quicksand'].includes(id))return ['grain'];if(['wall','cliff'].includes(id))return ['brick'];return [];}
export function varyRecipe(input,id){const r=normalize(input);r.seed='variant-'+hash(r.seed+':next').toString(36);const o=r.overrides[id]??={};for(const [key,,lo,hi,step]of KNOBS.filter(k=>controlsFor(id).includes(k[0])&&k[0]!=='cadence'))o[key]=lo+hash(r.seed+id+key)%Math.floor((hi-lo)/step+1)*step;return r;}

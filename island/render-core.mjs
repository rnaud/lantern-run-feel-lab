import {cameraFor} from './view.mjs?v=survival-2';
import {drawVillageProp} from './resident-art.mjs?v=world16-1';
import {objects as visibleObjects} from './physics.mjs?v=world16-1';
import {sprite,text,PALETTES} from '../dungeon/tiles.mjs';
import {hash,DIRS} from '../world/generate.mjs?v=combat-5';
import {tileAt,solved,objectsAt} from '../world/game.mjs?v=combat-5';
import {swordPhase,swordBox} from '../world/combat.mjs?v=combat-5';
import {shoreQuarters} from '../world/terrain.mjs?v=combat-5';
import {biomeAt} from '../world/biomes.mjs?v=combat-5';
const INK='#293d42',CREAM='#fff0be';
const palettes={green:['#254f3b','#33754b','#5ba451','#a6ce69'],teal:['#224b49','#287966','#53a987','#b1d99b'],gold:['#62442c','#a47035','#d7a746','#f5d57a']};
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function shape(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function shore(t){return t==='water';}
export function paintTile(c,a,s,world,x,y,time=0){
 const t=tileAt(world,s,x,y,a.id),p=PALETTES[a.theme]||PALETTES.garden,xx=x*16,yy=y*16,n=hash(world.seed+':'+x+','+y),out=a.id==='world';
 const at=(dx,dy)=>tileAt(world,s,x+dx,y+dy,a.id);
 const f=(dx,dy,w,h,color)=>rect(c,xx+dx,yy+dy,w,h,color);
 const grass={forest:'#65967b',wetland:'#8bb7aa',desert:'#dfbc76',coast:'#e9d19a'}[biomeAt(a,x,y)]||'#86bd5b';
 if(['sand','drybed'].includes(t)){f(0,0,16,16,grass);if(t==='drybed'){f(3,4,10,2,'#a58258');f(7,4,2,7,'#a58258');}else{f(2,5,7,1,'#b9935b');f(9,12,5,1,'#f2deac');}
 }else if(t==='shallows'||t==='spring'){f(0,0,16,16,'#83c7bf');f(2,5,9,1,'#d9efc4');f(8,12,6,1,'#d9efc4');
 }else if(t==='glade'||t==='bloom'){f(0,0,16,16,grass);if(t==='bloom'){f(4,5,3,3,'#fff2b4');f(10,10,3,3,'#df9cb2');}
 }else if(t==='water'){
  f(0,0,16,16,'#347fa6');f(0,0,16,2,'#398fb2');
  const phase=Math.floor(time/380)%3;if((x+y)%3!==0){const dx=(n%8+phase*2)%10;f(dx,5,5,1,'#7dc9cc');f(dx+3,6,4,1,'#a7ded5');f((dx+6)%11,12,4,1,'#54a6c0');}
  // The bank is selected from neighboring terrain, including corners.
  for(const [dx,dy,rx,ry,rw,rh]of [[0,-1,0,0,16,2],[0,1,0,14,16,2],[-1,0,0,0,2,16],[1,0,14,0,2,16]])if(at(dx,dy)&&!shore(at(dx,dy))&&at(dx,dy)!=='bridge')f(rx,ry,rw,rh,'#d8d08b');
 }else if(t==='wall'){
  f(0,0,16,16,p.ink);f(1,1,14,13,p.mid);f(1,1,14,2,p.light);f(1,4,14,8,p.dark);f(2,4,12,1,p.mid);f(1,12,14,2,p.ink);f(7,4,1,8,p.ink);
  if(at(0,1)!=='wall'){f(0,11,16,3,p.light);f(0,14,16,2,p.ink);}if(at(1,0)!=='wall')f(14,0,2,16,p.light);if(at(-1,0)!=='wall')f(0,0,2,16,p.light);
 }else if(t==='cliff'){
  f(0,0,16,16,'#78563d');f(0,3,16,10,'#aa7a4a');if(![0x39,0x3a,0x3b].includes(a.cliffParts?.[x+','+y])){f(0,0,16,3,grass);f(0,3,16,2,'#e2c185');}f(0,13,16,3,'#503f35');
  f(n%7+2,7,5,1,'#634c38');f(3,11,4,1,'#c3935c');if(at(-1,0)!=='cliff'){f(0,3,2,10,'#e2c185');f(0,13,3,2,'#503f35');}if(at(1,0)!=='cliff')f(14,4,2,10,'#503f35');
 }else if(t==='stairs'){
  f(0,0,16,16,'#5c4937');for(let yy=0;yy<16;yy+=4){f(0,yy,16,2,'#e3cca0');f(0,yy+2,16,1,'#a78051');}
 }else if(t==='bridge'){
  f(0,0,16,16,'#88603e');for(let y=1;y<16;y+=4){f(1,y,14,2,'#d4a765');f(2,y,12,1,'#efd196');}
  if(at(-1,0)!=='bridge'&&at(1,0)!=='bridge'){f(0,0,2,16,'#5a4436');f(14,0,2,16,'#5a4436');}else{f(0,0,16,2,'#5a4436');f(0,14,16,2,'#5a4436');}
 }else if(t==='path'||t==='paving'){
  f(0,0,16,16,t==='paving'?'#c9c3a0':'#d9b572');
  if(t==='paving'){f(0,0,16,1,'#f2e1b2');f(0,1,1,15,'#f2e1b2');f(15,0,1,16,'#aaa480');f(0,15,16,1,'#aaa480');}
  else{if(at(0,-1)!=='path'&&at(0,-1)!=='bridge'&&at(0,-1)!=='paving'){f(0,0,16,1,grass);f(1,1,2,1,grass);f(11,1,3,1,grass);}if(at(-1,0)==='grass'||at(-1,0)==='meadow')f(0,0,1,16,grass);if(at(1,0)==='grass'||at(1,0)==='meadow')f(15,0,1,16,grass);if(at(0,1)==='grass'||at(0,1)==='meadow')f(0,15,16,1,grass);f(3+n%9,4,2,1,'#efd49a');f(n%8,11,2,1,'#bc965d');}
 }else if(!out){
  f(0,0,16,16,p.floor);f(0,15,16,1,p.fleck);f(15,0,1,16,p.fleck);f(1,1,1,1,p.floorLight);
  if(a.role!=='house'&&(x+y)%2===0){f(7,6,2,1,p.fleck);f(6,7,1,2,p.fleck);f(9,7,1,2,p.fleck);f(7,9,2,1,p.fleck);}
  if(a.role==='house'){f(0,7,16,1,p.fleck);f((y%2)*8,0,1,7,p.fleck);f((y%2?0:8),8,1,7,p.fleck);}
 }else{
  f(0,0,16,16,t==='lush'?'#679b46':t==='meadow'?'#a4cb73':grass);
  if(t==='tallgrass'){for(let dy=2;dy<16;dy+=5)for(let dx=2;dx<16;dx+=5){f(dx,dy,1,4,'#3b7441');f(dx-1,dy+2,3,1,'#b2d16c');}}
  if(n%5===0){f(4,6,1,2,'#5d944b');f(5,7,2,2,'#6b9c50');f(8,5,1,3,'#5d944b');}
  if(n%13===0){f(11,11,2,1,'#bedb8b');f(12,10,1,3,'#bedb8b');}
 }
 if(t==='door'){
  const link=a.links.find(l=>l.x===x&&l.y===y);if(link?.locked&&!solved(a,s)){f(0,0,16,16,p.dark);for(let i=2;i<16;i+=4){f(i,0,2,16,p.light);f(i+1,0,1,16,p.ink);}f(0,6,16,3,p.ink);}
 }
}
function tree(c,x,y,tint){
 const [dark,mid,light,shine]=palettes[tint]||palettes.green;const f=(dx,dy,w,h,col)=>rect(c,x+dx,y+dy,w,h,col);
 f(4,28,24,3,'#5f8846');f(12,21,9,10,'#5a4232');f(14,23,4,7,'#bb8952');f(11,30,12,2,'#4d4930');
 const outline=[[7,0],[23,0],[23,2],[28,2],[28,6],[31,6],[31,20],[28,20],[28,24],[22,24],[22,27],[8,27],[8,24],[3,24],[3,20],[0,20],[0,7],[3,7],[3,3],[7,3]].map(([a,b])=>[x+a,y+b]);shape(c,outline,dark);
 f(5,5,22,15,mid);f(9,2,14,22,mid);f(3,10,26,8,mid);f(6,4,8,9,light);f(4,8,13,7,light);f(16,3,8,9,light);f(16,7,11,7,light);
 f(7,4,6,2,shine);f(5,8,4,2,shine);f(18,4,5,2,shine);f(20,7,4,1,shine);
 f(5,18,7,3,dark);f(17,18,10,3,dark);f(10,23,11,2,dark);f(10,16,5,3,light);f(13,14,5,3,light);f(22,15,3,2,light);
}
function building(c,o,time=0,reduced=true){
 const x=o.x*16,y=o.y*16,shrine=o.type==='shrine';const f=(dx,dy,w,h,col)=>rect(c,x+dx,y+dy,w,h,col);
 if(shrine){const p=PALETTES[o.theme];f(1,12,46,51,p.ink);f(3,12,42,48,p.dark);f(4,4,40,14,p.ink);f(6,3,36,12,p.mid);f(8,1,32,3,p.light);f(6,6,36,2,p.light);f(10,11,28,5,p.dark);
  for(const xx of [5,35]){f(xx,18,8,39,p.mid);f(xx,18,2,37,p.light);f(xx-1,19,10,3,p.light);f(xx-1,53,10,4,p.ink);f(xx-1,57,10,3,p.light);}
  f(17,31,14,30,p.ink);f(20,27,8,5,p.ink);f(17,59,14,3,p.light);f(19,20,10,2,p.light);f(22,17,4,7,p.light);f(21,18,6,5,p.mid);f(2,62,44,2,p.ink);
 }else{
  const roof=o.roof==='blue'?['#3b4465','#496f9a','#7ea6c3']:['#673e4e','#a85a58','#e18b70'];
  f(3,19,42,27,'#4b3e37');f(5,20,38,25,'#e8c98c');f(6,23,36,2,'#b58c54');f(6,33,36,1,'#b58c54');f(4,45,40,3,'#72523c');f(18,31,12,16,'#423c3d');f(20,32,8,14,'#856345');f(25,39,1,2,'#f6d689');
  for(const xx of [7,33]){f(xx,28,8,9,'#6f5141');f(xx+1,29,6,6,'#86b6c3');f(xx+3,29,1,6,'#e9daaa');f(xx,36,8,2,'#f5dda1');}
  shape(c,[[x+7,y],[x+40,y],[x+47,y+21],[x+47,y+25],[x,y+25],[x,y+21]],roof[0]);
  for(let yy=2;yy<23;yy+=4){const inset=7-Math.floor(yy/4);f(inset,yy,48-inset*2,3,roof[1]);f(inset,yy,48-inset*2,1,roof[2]);for(let xx=inset+((yy/4|0)%2?3:0);xx<47-inset;xx+=8)f(xx,yy+1,1,2,roof[0]);}
  f(33,0,6,11,'#66545b');f(34,0,4,2,'#cfbd9e');f(34,3,1,5,'#a38b77');f(1,24,46,3,roof[0]);
  text(c,o.label,x+17,y+27,'#654e39');
  if(!reduced){const phase=Math.floor(time/400+o.x)%4;f(34+phase%2,-3-phase*2,3,2,'#d5ddc2');f(35-phase%2,-7-phase*2,2,2,'#e6ead3');}
 }
}
function character(c,x,y,{facing='down',frame=0,keeper=false}={}){
 x=Math.round(x);y=Math.round(y);const f=(dx,dy,w,h,col)=>rect(c,x+dx,y+dy,w,h,col),coat=keeper?'#527e8e':'#b9564f',shade=keeper?'#355564':'#793e47',light=keeper?'#8bb6ba':'#e38865';
 f(4,14,9,1,'#597751');f(5,11,3,3+(frame%2),INK);f(9,11,3,4-(frame%2),INK);f(4,7,9,6,INK);f(5,7,7,5,coat);f(5,8,2,3,light);f(10,8,2,4,shade);f(5,11,7,1,'#d7ad64');f(8,11,1,1,CREAM);
 f(3,8,2,3,shade);f(3,10,2,2,'#e7bd86');f(12,8,2,3,shade);f(12,10,2,2,'#e7bd86');
 f(4,2,8,6,INK);f(5,3,6,5,'#e7bd86');f(6,3,4,3,'#ffe2a3');f(4,1,8,3,keeper?'#53674d':'#854842');f(5,0,6,1,INK);f(5,1,6,2,keeper?'#d2d59f':'#e6935c');f(6,1,4,1,keeper?CREAM:'#ffd18a');
 if(facing==='up'){f(4,3,8,3,keeper?'#d2d59f':'#e6935c');f(5,6,6,1,keeper?'#a6b783':'#aa5c46');}else{f(facing==='left'?5:9,5,1,2,INK);if(facing==='down')f(6,5,1,2,INK);f(7,7,2,1,'#b77e61');}
 if(!keeper){const swing=frame%2;f(12,9-swing,4,6,INK);f(13,10-swing,2,4,'#e8aa4b');f(13,10-swing,1,3,CREAM);f(13,8-swing,2,1,INK);}else{f(13,6,1,9,'#86633d');f(12,5,3,1,'#c99e61');}
}
export function paintObject(c,o,a,s,time,reduced=false){
 const x=Math.round(o.x*16),y=Math.round(o.y*16),p=PALETTES[a.theme]||PALETTES.garden,f=(dx,dy,w,h,col)=>rect(c,x+dx,y+dy,w,h,col),frame=reduced?0:Math.floor(time/300);
 if(o.type==='tree'){tree(c,x,y,s.seals.includes(o.region)?'green':o.biome==='forest'?'teal':o.biome==='desert'?'gold':o.tint);return;}
 if(o.type==='rock'){sprite(c,'stone',x,y,{palette:PALETTES.stone});return;}
 if(o.type==='waystone'){sprite(c,'hearth',x,y,{palette:PALETTES.water,on:s.seals.includes(o.shrine),frame});return;}
 if(o.type==='keeper'){const close=Math.abs(s.x-o.x)+Math.abs(s.y-o.y)<5;character(c,x,y,{keeper:true,facing:close?(s.y<o.y?'up':s.x<o.x?'left':s.x>o.x?'right':'down'):'down'});return;}
 if(o.type==='house'||o.type==='shrine'){building(c,o,time,reduced);return;}
 if(o.type==='flowers'){
  for(const [dx,dy]of [[4,5],[9,10],[11,4]]){f(dx,dy+2,1,3,'#4e8251');f(dx-1,dy,3,2,(o.x+o.y)%3?'#fff0b2':'#e5a3c0');f(dx,dy,1,1,'#d58a53');}return;
 }
 if(o.type==='cat'){const bob=reduced?0:Math.floor(time/800)%2;f(4,10,8,4,'#6e5047');f(4,8,7,5,'#dcab7f');f(3,6,2,4,'#6e5047');f(9,6,2,4,'#6e5047');f(5,9,1,1,INK);f(9,9,1,1,INK);f(11,10-bob,3,2,'#dcab7f');return;}
 if(o.type==='rug'){f(0,0,o.w*16,o.h*16,'#a75c70');f(2,2,o.w*16-4,o.h*16-4,'#e8a3a4');f(4,4,o.w*16-8,o.h*16-8,'#aa627c');for(let yy=7;yy<o.h*16-4;yy+=8)for(let xx=7;xx<o.w*16-4;xx+=8){f(xx,yy,2,1,'#e9bda3');f(xx-1,yy+1,4,1,'#e9bda3');}return;}
 if(o.type==='bed'){f(1,0,14,32,'#684e44');f(3,1,10,6,'#fff0cb');f(3,9,10,18,'#739aad');f(3,10,10,2,'#9bc4cd');f(3,27,10,2,'#dcc48d');return;}
 if(o.type==='table'){f(1,3,14,10,'#6a4e3c');f(2,2,12,9,'#d7ab70');f(2,2,12,1,'#f1d49a');f(3,13,2,3,'#6a4e3c');f(11,13,2,3,'#6a4e3c');f(7,4,4,4,'#e9d6ad');f(8,5,2,2,'#a56a4d');return;}
 if(o.type==='banner'){f(2,0,12,1,p.wood.dark);f(4,1,8,12,p.dark);f(5,1,6,10,p.mid);f(7,3,2,5,p.light);f(6,5,4,1,p.light);return;}
 if(o.type==='inlay'){f(3,4,10,8,p.fleck);f(5,3,6,10,p.fleck);f(5,5,6,6,p.floorLight);return;}
 if(o.type==='lever'){f(2,11,12,4,p.ink);f(3,10,10,3,p.mid);f(s.levers.includes(a.id)?9:5,3,2,8,p.wood.dark);f(s.levers.includes(a.id)?8:4,2,4,3,'#f2bd60');return;}
 if(o.type==='return'){f(1,2,3,13,p.dark);f(12,2,3,13,p.dark);f(3,0,10,3,p.mid);f(3,0,10,1,p.light);if(s.seals.includes(a.dungeon)){f(5,5,6,7,'#96d9c2');f(7,3+frame%3,2,7,CREAM);}return;}
 let type=o.type,on=false;if(type==='brazier'){type='hearth';on=o.always||s.lit.includes(o.id);}if(type==='well')type='spring';if(type==='seal'){if(s.seals.includes(o.seal))return;type='amber';}if(type==='chest')on=s.opened.includes(o.id);if(type==='bell')on=s.won;if(type==='socket')on=s.solved.includes(a.id);
 sprite(c,type,x,y-(o.type==='seal'&&!reduced?frame%2:0),{palette:p,on,frame,facing:'down'});
}
// High-density skins draw sprites at 2x detail into the same logical
// 160x144 view. Gameplay coordinates stay logical; only the backing store grows.
function density(c,d=1){const cv=c.canvas;cv.__logical??=[cv.width,cv.height];const [w,h]=cv.__logical;if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d;}c.setTransform(d,0,0,d,0,0);c.imageSmoothingEnabled=false;}
export function createRenderer(world,skin=null){
 const drawTile=skin?.tile||paintTile,drawObject=skin?.object||paintObject,drawHero=skin?.hero||character;
 const floors=new Map();
 function shoreline(c,a,x,y){if(skin?.shore){skin.shore(c,a,x,y);return;}for(const {q,id}of shoreQuarters(a,x,y)){const xx=x*16,yy=y*16;c.save();c.beginPath();c.rect(xx+q%2*8,yy+Math.floor(q/2)*8,8,8);c.clip();c.strokeStyle='#456b47';c.lineWidth=2;if([0x10,0x19,0x1a].includes(id)){c.beginPath();c.moveTo(xx,yy+1);c.lineTo(xx+16,yy+1);c.stroke();}if([0x0f,0x17,0x18].includes(id)){c.beginPath();c.moveTo(xx,yy+15);c.lineTo(xx+16,yy+15);c.stroke();}if([0x12,0x18,0x1a].includes(id))rect(c,xx,yy,2,16,'#456b47');if([0x11,0x17,0x19].includes(id))rect(c,xx+14,yy,2,16,'#456b47');if(id>=0x13&&id<=0x16)rect(c,xx+(q%2?14:0),yy+(q>1?14:0),2,2,'#456b47');c.restore();}}
 function foregroundGrass(c,a,s,x,y,frame){if(tileAt(world,s,Math.floor(x+.5),Math.floor(y+.8),a.id)!=='tallgrass')return;if(skin?.action)skin.action(c,'grass-'+(frame%2),x*16,y*16);else{for(let i=0;i<5;i++){rect(c,x*16+i*3,y*16+10+(i%2),2,6,'#3b7441');rect(c,x*16+i*3,y*16+10+(i%2),1,2,'#b2d16c');}}}
 function combatSprite(c,name,x,y){if(skin?.action)skin.action(c,name,x*16,y*16);else if(name.startsWith('sword-')){const [,f,p]=name.split('-'),box=swordBox({sword:{facing:f,tick:[0,3,6][Number(p)],x,y}});rect(c,box.x,box.y,box.w,box.h,'#e8eee3');}else if(name.startsWith('hero-'))drawHero(c,x*16,y*16,{facing:name.split('-')[1]});else if(name==='rock')sprite(c,'stone',x*16,y*16,{palette:PALETTES.root});else if(name.startsWith('arrow')){const horizontal=['left','right'].includes(name.slice(6));rect(c,x*16+4,y*16+6,horizontal?12:2,horizontal?2:12,'#ecd9aa');}else{rect(c,x*16+2,y*16+3,12,12,name.startsWith('moblin')?'#547caa':'#cc6157');rect(c,x*16+4,y*16+6,3,2,'#fff0be');rect(c,x*16+10,y*16+6,3,2,'#fff0be');}}

 // Static terrain is cached; water and puzzle bridges are redrawn at runtime.
 function floor(a,s,time){const stamp=s.seals.join(',')+':'+s.cut.length+':'+(skin?.revision||0);let cached=floors.get(a.id);if(!cached||cached.stamp!==stamp){const cv=document.createElement('canvas');cv.width=a.w*16;cv.height=a.h*16;const c=cv.getContext('2d');for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)drawTile(c,a,s,world,x,y,0);if(a.id==='world')for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)shoreline(c,a,x,y);cached={stamp,cv};floors.set(a.id,cached);}return cached.cv;}

 function draw(c,s,time,visual,opts={}){density(c,skin?.density||1);
  const combat=opts.combat,swing=combat?.sword;const a=world.areas[s.area],px=visual?.x??s.x,py=visual?.y??s.y;
  const camera=cameraFor(a,px,py,world.view),{width,height}=camera;
  c.imageSmoothingEnabled=false;rect(c,0,0,width,height+16,INK);c.save();c.beginPath();c.rect(0,0,width,height);c.clip();c.translate(-camera.x,-camera.y);c.drawImage(floor(a,s,time),0,0);
  const minX=Math.floor(camera.x/16),maxX=Math.min(a.w,Math.ceil((camera.x+width)/16)),minY=Math.floor(camera.y/16),maxY=Math.min(a.h,Math.ceil((camera.y+height)/16));
  for(let y=minY;y<maxY;y++)for(let x=minX;x<maxX;x++)if(['water','current','bridge','door'].includes(a.tiles[y][x]))drawTile(c,a,s,world,x,y,opts.reduced?0:time);
  if(skin?.pickup)for(const pickup of s.pickups||[])if(pickup.area===a.id)skin.pickup(c,s.mode==='survival'?{...pickup,age:Math.min(300,pickup.age)}:pickup);
  // Rugs and sockets are floor objects. Trees/roofs and actors sort by their feet.
  const objects=[...visibleObjects(world,s),...(skin?.decorations?.(a,s)||[])].map(o=>({...o,...(o.type==='stone'&&visual?.area===a.id&&visual.stone?visual.stone:{}),...(o.wildlife&&visual?.actors?.[o.id]?visual.actors[o.id]:{})}));
  if(a.id==='world')for(const bloom of a.blooms||[])if(s.seals.includes(bloom.region)&&!['water','shallows','spring'].includes(tileAt(world,s,bloom.x,bloom.y)))drawObject(c,{type:'flowers',w:1,h:1,...bloom},a,s,time,opts.reduced);
  for(const o of objects.filter(o=>['rug','socket','inlay','village-prop'].includes(o.type))){if(o.type==='village-prop'&&skin?.mode!=='mini-pixel')drawVillageProp(c,o);else drawObject(c,o,a,s,time,opts.reduced);}
  if(combat)objects.push(...combat.enemies.filter(e=>e.hp>0&&(e.area||'world')===a.id).map(e=>({...e,type:'enemy',w:1,h:1})));
  objects.push({type:'player',x:px,y:py,w:1,h:1});objects.sort((l,r)=>(l.y+l.h)-(r.y+r.h));
  for(const o of objects){if(['rug','socket','inlay','village-prop'].includes(o.type))continue;if(o.x*16>camera.x+width+16||o.x*16+o.w*16<camera.x-16||o.y*16>camera.y+height+16||o.y*16+o.h*16<camera.y-16)continue;
   if(o.type==='player'){
    const lift=visual?.height||0;if(lift){rect(c,o.x*16+4,o.y*16+13,9,2,'#3f593d');c.save();c.translate(0,-Math.round(lift));}
    const gait=visual?.moving?visual.gait||0:0,blink=!combat?.deathTimer&&combat?.hurtFlash>0&&!opts.reduced&&Math.floor(combat.tick/3)%2;
    if(!blink&&!['like-like','anti-kirby'].includes(combat?.capture?.kind)){if(swing)combatSprite(c,'hero-'+swing.facing+'-'+swordPhase(swing.tick),o.x,o.y);else drawHero(c,o.x*16,o.y*16,{facing:s.facing,frame:gait,phase:visual?.moving?visual.distance??gait*8:0});if(!lift)foregroundGrass(c,a,s,o.x,o.y,gait);}
    if(swing)combatSprite(c,'sword-'+swing.facing+'-'+swordPhase(swing.tick),o.x,o.y);if(lift)c.restore();
   }else if(o.type==='npc'){skin.resident(c,o,opts.reduced);
   }else if(o.type==='enemy'){
    if(!o.stun||opts.reduced||Math.floor(combat.tick/2)%2===0){if(skin.monster)skin.monster(c,o);else combatSprite(c,o.kind+'-'+o.facing+'-'+(Math.floor(o.gait/8)%2),o.x,o.y);}
    if(o.rangedWindup>0){rect(c,o.x*16+4,o.y*16-11,8,12,'#293d42');rect(c,o.x*16+7,o.y*16-9,2,5,'#fff0be');rect(c,o.x*16+7,o.y*16-3,2,2,'#fff0be');}
    if(o.state==='pause'&&o.aimed&&o.timer>=10&&o.timer<32){rect(c,o.x*16+7,o.y*16-5,2,3,'#fff0be');rect(c,o.x*16+7,o.y*16-1,2,1,'#fff0be');}
   }else drawObject(c,o,a,s,time,opts.reduced);
  }
  if(combat?.sockets)for(const q of combat.sockets){c.strokeStyle=q.color;c.lineWidth=2;c.strokeRect(q.x*16+2,q.y*16+2,12,12);c.fillStyle='#263e3e';c.fillRect(q.x*16+4,q.y*16+4,8,8);}
  if(combat){for(const p of combat.projectiles){if(p.fuse!==undefined&&skin.item){skin.item(c,'bombs',p.x*16,p.y*16-(p.height||0));}else combatSprite(c,p.kind==='arrow'?'arrow-'+p.facing:'rock',p.x,p.y);}for(const e of combat.effects){if(skin?.effect?.(c,e))continue;const x=e.x*16+8,y=e.y*16+8;c.strokeStyle=e.kind==='hurt'?'#f1816b':'#fff4c3';c.lineWidth=1;c.strokeRect(x-5,y-5,10,10);}}
  if(opts.lens&&swing){const b=swordBox(combat);c.strokeStyle='#ed718b';c.strokeRect(b.x,b.y,b.w,b.h);}
  if(s.carrying&&s.carrying.type!=='ball')drawObject(c,{type:'urn',x:px,y:py-.8,w:1,h:1},a,s,time,true);
  if(opts.effect?.kind==='throw'&&time-opts.effect.at<260&&!opts.reduced){const t=Math.max(0,(time-opts.effect.at)/260),from=opts.effect.from,to=opts.effect.to;drawObject(c,{type:'urn',x:from[0]+(to[0]-from[0])*t,y:from[1]+(to[1]-from[1])*t-Math.sin(t*Math.PI)*.8,w:1,h:1},a,s,time,true);}
  if(opts.effect&&opts.effect.kind!=='throw'&&time-opts.effect.at<280&&!opts.reduced){const life=(time-opts.effect.at)/280,ex=opts.effect.x*16+8,ey=opts.effect.y*16+6;for(let i=0;i<6;i++){const angle=i*Math.PI/3;rect(c,Math.round(ex+Math.cos(angle)*(4+life*13)),Math.round(ey+Math.sin(angle)*(4+life*13)),2,2,opts.effect.kind==='cut'?'#a7d45c':opts.effect.kind==='splash'?'#b9e6eb':CREAM);}}
  if(opts.lens){c.strokeStyle='#fff0ba';c.lineWidth=1;for(const l of a.links)c.strokeRect(l.x*16+.5,l.y*16+.5,15,15);}
  if(a.id==='world'&&s.waypoint){const mark=world.landmarks.find(p=>p.id===s.waypoint)||world.destinations?.find(p=>p.id===s.waypoint);if(mark){c.strokeStyle=CREAM;c.strokeRect(mark.x*16-2,mark.y*16-2,20,20);}}
  const [dx,dy]=DIRS[s.facing],target=objectsAt(world,s,s.x,s.y).find(o=>o.type==='waystone')||objectsAt(world,s,s.x+dx,s.y+dy).find(o=>o.solid!==false||o.type==='waystone'||o.type==='cat'),verb=target&&({keeper:'TALK',sign:'READ',bell:'RING',brazier:'LIGHT',lever:'PRESS',chest:'OPEN',seal:'TAKE',return:'RETURN',well:'REST',bed:'REST',urn:'LIFT',waystone:'TRAVEL',cat:'GREET'}[target.type]);
  c.restore();rect(c,0,height,width,16,'#263e3e');rect(c,0,height,width,1,'#a3bb92');text(c,opts.hudLeft??(s.carrying?'A: THROW':s.won?'VALLEY AWAKE':target?.to&&s.facing==='up'&&s.x===target.doorX&&s.y+dy===target.doorY?'WALK IN':target?.type==='stone'?'WALK: PUSH':verb?`A: ${verb}`:tileAt(world,s,s.x+dx,s.y+dy)==='tallgrass'?'A: CUT':['water','shallows','spring'].includes(tileAt(world,s,s.x+dx,s.y+dy))?'A: SPLASH':'B: SWORD'),4,height+5,'#f1d999');text(c,opts.hudRight??`RELICS ${s.seals.length}/3`,width-65,height+5,'#f5e7bd');return camera;
 }
 function atlas(c,s){const a=world.areas.world;const cv=floor(a,s,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,c.canvas.width,c.canvas.height);const scale=c.canvas.width/cv.width;c.save();c.scale(scale,scale);c.drawImage(cv,0,0);for(const o of [...a.objects,...(skin?.decorations?.(a,s)||[])].filter(o=>!s.removed.includes(o.id)&&['tree','bush','house','shrine','well','rock','waystone','assembly','grave','cactus'].includes(o.type)).sort((l,r)=>(l.y+l.h)-(r.y+r.h)))drawObject(c,o,a,s,0,true);c.restore();
  const sx=c.canvas.width/world.w,sy=c.canvas.height/world.h;
  for(const h of world.habitats||[])rect(c,(h.x+1)*sx-2,(h.y+1)*sy-2,5,5,'#f0c26b');
  for(const p of world.landmarks){rect(c,p.x*sx-3,p.y*sy-3,7,7,p.kind==='village'?'#fff0be':'#f1b4bc');rect(c,p.x*sx-1,p.y*sy-1,3,3,'#3c5046');}
  const pos=s.area==='world'?s:world.areas[s.area].outside||world.dungeons[world.areas[s.area].dungeon]?.outside||world.start;c.strokeStyle='#fff6c9';c.lineWidth=2;c.strokeRect(pos.x*sx-4,pos.y*sy-4,9,9);rect(c,pos.x*sx-1,pos.y*sy-1,3,3,'#e75d4f');
 }
 return {draw,atlas};
}

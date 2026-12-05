import {text} from '../dungeon/tiles.mjs';
import {loadReferenceArt} from '../world/reference-art.mjs?v=logic-3';
import {createRenderer} from '../world/art.mjs?v=logic-3';
import {focus} from './model.mjs?v=logic-3';
import {visualPlan} from './visual-rules.mjs?v=logic-3';
import {grassQuarters} from '../world/terrain.mjs?v=combat-5';
export async function loadSkin(){
 const native=await loadReferenceArt(),plans=new WeakMap();
 const plan=a=>{if(!plans.has(a))plans.set(a,visualPlan(a));return plans.get(a);};
 const root=new URL('../world/reference/',import.meta.url);
 const scenery=await fetch(new URL('scenery.json?v=logic-3',root)).then(r=>r.json());
 const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL('scenery.png?v=logic-3',root);});
 const interactions=await fetch(new URL('interactions.json?v=logic-3',root)).then(r=>r.json());
 const effectImage=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL('interactions.png?v=logic-3',root);});
 function interaction(c,name,x,y){const f=interactions.sprites[name];if(!f)throw Error('Missing interaction '+name);c.drawImage(effectImage,f.index%8*64,Math.floor(f.index/8)*64,64,64,Math.round(x)-24,Math.round(y)-24,64,64);}
 return {...native,interaction,
 effect(c,e){
  if(e.kind==='leaves'){interaction(c,'leaves-'+Math.min(7,Math.floor(e.age/4)),e.x*16,e.y*16);return true;}
  if(e.kind==='death'){if(e.age<12){if(Math.floor(e.age/2)%2===0)native.action(c,e.enemyKind+'-'+e.facing+'-0',e.x*16,e.y*16);}else interaction(c,'death-'+Math.min(3,Math.floor((e.age-12)/8)),e.x*16,e.y*16);return true;}return false;
 },
 pickup(c,p){if(p.age<0||p.age>360&&Math.floor(p.age/8)%2)return;const lift=p.age<24?Math.sin(p.age/24*Math.PI)*8:0;interaction(c,'pickup-'+p.kind,p.x*16,p.y*16-lift);},
 decorations(a){return a.id==='world'?plan(a).decorations:[];},
 object(c,o,a,s,time,reduced){
  const f=scenery[o.type];
  if(a.id==='world'&&f){c.drawImage(image,f.x,0,f.w,f.h,Math.round(o.x*16),Math.round(o.y*16),f.w,f.h);return;}
  native.object(c,o,a,s,time,reduced);
 },
 shore(c,a,x,y){if(!['cliff','stairs','foundation','pit'].includes(a.tiles[y][x]))native.shore(c,a,x,y);},
 tile(c,a,s,w,x,y,t){
  if(a.id!=='world'){native.tile(c,a,s,w,x,y,t);return;}
  // Phase affects material patches only; collision and routes are unchanged.
  if(!plans.has(a))plans.set(a,visualPlan(a,w.spec.phase));
  const v=plan(a).area,kind=a.tiles[y][x]==='tallgrass'&&s.cut.includes(a.id+':'+x+','+y)?'grass':v.tiles[y][x],xx=x*16,yy=y*16;
  if(kind==='pit'){native.block(c,'ow-00-a1',0xe8,xx,yy);return;}
  if(['grass','lush','sand','tallgrass','path','paving','foundation'].includes(kind)){
   if(kind==='lush'){
    for(const part of grassQuarters(v,x,y)){c.save();c.beginPath();c.rect(xx+part.q%2*8,yy+Math.floor(part.q/2)*8,8,8);c.clip();native.block(c,'ow-00-a1',part.id,xx,yy);c.restore();}return;
   }
   // Region-owned ordinary sand; special quicksand tiles are not decoration.
   // Never interpret a
   // desert graphics bank as vegetation just because the object number exists.
   const arid=kind==='sand',coast=a.biomes[y][x]==='coast';
   native.block(c,arid?(coast?'ow-00-f0':'ow-00-ce'):'ow-00-a1',arid?0x08:({tallgrass:0x0a,path:0x0b,paving:0x0c}[kind]??0x04),xx,yy);return;
  }
  native.tile(c,a,s,w,x,y,t);
 }};
}
export function renderer(w,skin){const r=createRenderer(w,skin);return {
 draw(c,s,p,combat,time,reduced=false,lens=false){const target=focus(w,s),verb=target&&({chest:s.opened.includes(target?.id)?'TAKEN':'OPEN',keeper:'TALK',sign:'READ',bed:'REST',bell:'RING',seal:'TAKE',stone:'PUSH'}[target.type]);const camera=r.draw(c,s,time,{x:s.x,y:s.y,height:p.height,moving:p.moving,gait:Math.floor(p.distance/8)},{combat,reduced,lens,hudLeft:verb?'A: '+verb:s.abilities.includes('feather')?'C: JUMP':'Z: SWORD',hudRight:s.won?'HOME AGAIN':s.seals.length?'RELIC 1/1':'RELIC 0/1'});
 if(s.reward){const q=s.reward;c.save();c.beginPath();c.rect(0,0,160,128);c.clip();c.translate(-camera.x,-camera.y);const lift=8+Math.min(16,q.tick)/4;
  if(q.kind==='relic')skin.object(c,{type:'seal',seal:0,x:q.x,y:q.y-lift/16},w.areas[s.area],{...s,seals:[]},0,true);else skin.interaction(c,'reward-'+q.kind,q.x*16,q.y*16-lift);c.restore();
  if(q.tick>=38){c.fillStyle='#193c35';c.fillRect(5,87,150,38);c.strokeStyle='#f9efbc';c.strokeRect(6.5,88.5,147,35);text(c,{feather:'FEATHER FOUND',heart:'HEART CONTAINER',relic:'SHRINE RELIC'}[q.kind],13,95,'#fff2c3');text(c,q.kind==='feather'?'C JUMPS ACROSS GAPS':q.kind==='heart'?'MAX HEALTH INCREASED':'BRING IT HOME',13,105,'#fff2c3');text(c,'A: CONTINUE',13,115,'#fff2c3');}
 }return camera;},
 atlas(c,s,lens=false){r.atlas(c,s);const sx=c.canvas.width/w.w,sy=c.canvas.height/w.h;c.font='bold 11px Arial';c.textAlign='center';
 for(const cell of w.cells){const known=s.seen.includes(cell.id);if(lens){c.strokeStyle='#fff6ce55';c.strokeRect(cell.cx*10*sx,cell.cy*8*sy,10*sx,8*sy);c.fillStyle='#1e392d';c.fillText(cell.role,(cell.cx*10+5)*sx,(cell.cy*8+1)*sy);}}
 for(const e of w.edges.filter(e=>['gap','shortcut'].includes(e.kind))){const p=e.cross;c.fillStyle=e.kind==='shortcut'?'#ffd675':'#ffb8ae';c.fillRect(p.x*sx-2,p.y*sy-2,6,6);}
 for(const [label,o]of [['FEATHER',w.feather],['HOME',w.home],['SHRINE',w.areas.shrine.outside]]){c.fillStyle='#20382c';c.fillRect(o.x*sx-26,o.y*sy-14,52,13);c.fillStyle='#fff4cf';c.fillText(label,o.x*sx,o.y*sy-4);}
 }};}

import {text} from '../dungeon/tiles.mjs';
import {loadSkin as loadBase} from '../region/art.mjs?v=logic-3';
import {createRenderer} from './render-core.mjs?v=island-1';
import {focus} from './model.mjs?v=island-1';
import {BIOMES} from './biomes.mjs?v=island-1';
import {grassQuarters} from '../world/terrain.mjs';
export async function loadSkin(){
 const base=await loadBase(),root=new URL('./reference/',import.meta.url);
 const rewards=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('rewards.png',root);});
 const data=await fetch(new URL('biomes.json?v=island-1',root)).then(r=>r.json());
 const im=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('tiles.png?v=island-1',root);});
 function block(c,ctx,id,x,y){const n=data.contexts[ctx]?.objects[id];if(n===undefined)throw Error('Unmapped biome tile '+ctx+':'+id);c.drawImage(im,n%32*16,Math.floor(n/32)*16,16,16,Math.round(x),Math.round(y),16,16);}
 const assembly=(c,ctx,grid,x,y)=>grid.forEach((row,dy)=>row.forEach((id,dx)=>block(c,ctx,id,x+dx*16,y+dy*16)));
 const source=(a,x,y)=>a.id==='world'?BIOMES[a.biomes[y]?.[x]||'prairie'].source:a.context||'in-01-36';
 const water=(c,x,y,time=0)=>base.block(c,'ow-00-81',0x0e,x,y,time,true);
 return {...base,block,data,water,reward(c,kind,x,y){if(['flippers','rupees'].includes(kind))c.drawImage(rewards,kind==='flippers'?0:16,0,16,16,Math.round(x),Math.round(y),16,16);else base.interaction(c,'reward-'+kind,x,y);},decorations:()=>[],
 object(c,o,a,s,time,reduced){const ctx=o.context||source(a,Math.floor(o.x),Math.floor(o.y)),x=o.x*16,y=o.y*16;
  if(o.grid){assembly(c,ctx,o.grid,x,y);return;}
  if(o.type==='house'){assembly(c,ctx,[[0x55,0x5a,0x56],[0x57,0x59,0x58],[0x5b,0xe2,0x5b]],x,y);return;}
  if(o.type==='bush'){block(c,ctx,0x5c,x,y);return;}
  if(o.type==='rock'){block(c,ctx,0x20,x,y);return;}
  base.object(c,o,a,s,time,reduced);
 },
 shore(c,a,x,y){if(!['cliff','stairs','foundation','void','pit','quicksand','waterfall'].includes(a.tiles[y][x]))base.shore(c,a,x,y);},
 tile(c,a,s,w,x,y,time=0){const t=a.tiles[y][x],ctx=source(a,x,y),xx=x*16,yy=y*16,draw=id=>block(c,ctx,id,xx,yy);
  if(a.id!=='world'){
   if(t==='wall'){const left=x===0,right=x===a.w-1,top=y===0,bottom=y===a.h-1;draw(top?(left?0x25:right?0x26:0x21):bottom?(left?0x27:right?0x28:0x22):left?0x23:right?0x24:0xa7);}
   else if(t==='water')block(c,'in-03-7a',0x1b,xx,yy);
   else if(t==='pit')draw(0x01);
   else if(t==='lava')draw(0x06);
   else if(t==='door')draw(a.id==='cave'||a.id==='grotto'?0xc8:0x0d);
   else draw(ctx.includes('0a-')||ctx.includes('11-')||ctx.includes('1f-')?0x05:0x0d);return;
  }
  const kit=BIOMES[a.biomes[y][x]],n=a.native[x+','+y];
  if(n){block(c,n.context,n.id,xx,yy);return;}
  if(t==='void'){draw(y%4===0?0x00:0xe5);return;}
  if(t==='cliff'){const id=a.cliffParts[x+','+y]??0x2f;block(c,id===0x4d?'ow-00-00':'ow-00-06',id,xx,yy);return;}
  if(t==='stairs'){block(c,'ow-00-06',0xe0,xx,yy);return;}
  if(t==='pit'){block(c,'ow-00-a1',0xe8,xx,yy);return;}
  if(t==='water'||t==='current'){water(c,xx,yy,time);if(t==='current'){water(c,xx,yy);c.fillStyle='#ceeaff';const n=Math.floor(time/150)%8;c.fillRect(xx+6,yy+n,2,1);c.fillRect(xx+5,yy+n+1,4,1);}return;}
  if(t==='bridge'){if(a.bridgeAxis[x+','+y]==='vertical'){c.save();c.translate(xx+8,yy+8);c.rotate(Math.PI/2);block(c,'ow-00-04',0x7a,-8,-8);c.restore();}else block(c,'ow-00-04',0x7a,xx,yy);return;}
  if(t==='shallows'){draw(0x1b);return;}
  if(t==='rocky'){draw(0x09);return;}if(t==='dirt'){draw(0x03);return;}
  if(t==='sand'){draw(['desert','beach'].includes(kit.family)?0x08:kit.family==='wasteland'?0x09:0x03);return;}
  if(t==='lush'){for(const part of grassQuarters(a,x,y)){c.save();c.beginPath();c.rect(xx+part.q%2*8,yy+Math.floor(part.q/2)*8,8,8);c.clip();draw(part.id);c.restore();}return;}
  if(t==='tallgrass'&&!s.cut.includes(a.id+':'+x+','+y)){draw(0x0a);return;}
  if(t==='paving'){block(c,'ow-00-a1',0x0c,xx,yy);return;}draw(t==='path'?0x0b:0x04);
 }};
}
export function renderer(w,skin){const r=createRenderer(w,skin);return {
 draw(c,s,p,combat,time,reduced=false,lens=false){const target=focus(w,s),verb=target&&({chest:s.opened.includes(target?.id)?'TAKEN':'OPEN',keeper:'TALK',sign:'READ',bed:'REST',bell:'RING',seal:'TAKE',stone:'PUSH'}[target.type]);const camera=r.draw(c,s,time,{x:s.x,y:s.y,height:p.height,moving:p.moving,gait:Math.floor(p.distance/8)},{combat,reduced,lens,hudLeft:verb?'A: '+verb:s.abilities.includes('feather')?'C: JUMP':'Z: SWORD',hudRight:s.won?'HOME AGAIN':s.seals.length?'RELIC 1/1':'RELIC 0/1'});
 if(s.reward){const q=s.reward;c.save();c.beginPath();c.rect(0,0,160,128);c.clip();c.translate(-camera.x,-camera.y);const lift=8+Math.min(16,q.tick)/4;
  if(q.kind==='relic')skin.object(c,{type:'seal',seal:0,x:q.x,y:q.y-lift/16},w.areas[s.area],{...s,seals:[]},0,true);else skin.reward(c,q.kind,q.x*16,q.y*16-lift);c.restore();
  if(q.tick>=38){c.fillStyle='#193c35';c.fillRect(5,87,150,38);c.strokeStyle='#f9efbc';c.strokeRect(6.5,88.5,147,35);text(c,{feather:'FEATHER FOUND',heart:'HEART CONTAINER',relic:'SHRINE RELIC',flippers:'FLIPPERS FOUND',rupees:'50 RUPEES'}[q.kind],13,95,'#fff2c3');text(c,q.kind==='feather'?'C JUMPS ACROSS GAPS':q.kind==='heart'?'MAX HEALTH INCREASED':q.kind==='flippers'?'WALK INTO WATER TO SWIM':q.kind==='rupees'?'A TREASURE FOR THE ROAD':'BRING IT HOME',13,105,'#fff2c3');text(c,'A: CONTINUE',13,115,'#fff2c3');}
 }if(s.swimming&&!p.height){const a=w.areas[s.area];c.save();c.beginPath();c.rect(Math.round(s.x*16-camera.x),Math.round(s.y*16-camera.y)+9,16,7);c.clip();skin.water(c,Math.round(s.x*16-camera.x),Math.round(s.y*16-camera.y));c.restore();}return camera;},
 atlas(c,s,lens=false){r.atlas(c,s);const sx=c.canvas.width/w.w,sy=c.canvas.height/w.h;c.font='bold 11px system-ui';c.textAlign='center';
 for(const reg of w.regions){const x=(reg.x+reg.w/2)*sx,y=(reg.y+1)*sy;c.fillStyle='#132923e8';const label=reg.name.replace('Tal Tal ','').replace(' & Face Shrine','').replace('Waterfall & Manbo’s Pond','Falls & pond'),lines=[''];for(const word of label.split(' ')){const n=lines.length-1,test=lines[n]+' '+word;if(c.measureText(test).width>reg.w*sx-10&&lines[n])lines.push(word);else lines[n]=test.trim();}const width=Math.min(reg.w*sx-4,Math.max(...lines.map(t=>c.measureText(t).width))+8);c.fillRect(x-width/2,y,width,lines.length*12+4);c.fillStyle='#fff4cf';lines.forEach((t,i)=>c.fillText(t,x,y+12+i*12));if(lens){c.strokeStyle='#fff6ce66';c.strokeRect(reg.x*sx,reg.y*sy,reg.w*sx,reg.h*sy);}}
 for(const [label,o]of [['FEATHER',w.feather],['HOME',w.home],['SHRINE',w.areas.shrine.outside],['FLIPPERS',w.areas.angler.outside]]){c.fillStyle='#20382c';c.fillRect(o.x*sx-26,o.y*sy-14,52,13);c.fillStyle='#fff4cf';c.fillText(label,o.x*sx,o.y*sy-4);}
 }};}

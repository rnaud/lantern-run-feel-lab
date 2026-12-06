import {residentObjects} from './residents.mjs?v=world16-1';
import {gateOpen} from './vault.mjs?v=world16-1';
import {beginTransition,tickTransition} from './transitions.mjs?v=world16-1';
export const DT=1/60,SPEED=60,JUMP_TICKS=32,JUMP_HEIGHT=12,BUFFER_TICKS=6;
export const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const tileAt=(w,s,x,y,area=s.area)=>{const t=w.areas[area]?.tiles[y]?.[x];return t==='tallgrass'&&s.cut.includes(`${area}:${x},${y}`)?'grass':t;};
export function objects(w,s,area=s.area){return w.areas[area].objects.filter(o=>!s.removed.includes(o.id)&&!(o.type==='gate'&&gateOpen(s,o.requires))&&!(o.type==='seal'&&s.seals.includes(o.seal))).map(o=>o.type==='stone'?{...o,...s.stones[area]}:o).concat(residentObjects(w,s,area));}
export function walkable(w,s,x,y,area=s.area,air=false,ignoreStone=false){const t=tileAt(w,s,x,y,area);if(!t||['wall','cliff','foundation','waterfall'].includes(t)||['water','current'].includes(t)&&!s.abilities.includes('flippers')&&!air||['pit','void','lava'].includes(t)&&!air)return false;return !objects(w,s,area).some(o=>o.solid!==false&&!(ignoreStone&&o.type==='stone')&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);}
export function fits(w,s,x,y,air=false,ignoreStone=false){return [[3,7],[12,7],[3,14],[12,14]].every(([dx,dy])=>walkable(w,s,Math.floor(x+dx/16),Math.floor(y+dy/16),s.area,air,ignoreStone));}
export function controller(s){return {tick:0,height:0,jump:null,jumpBuffer:0,attackBuffer:0,push:null,pushHold:0,distance:s.steps*16,moving:false,doorCooldown:0,safe:{area:s.area,x:s.x,y:s.y},events:[]};}
export function resetController(p,s){Object.assign(p,controller(s),{doorCooldown:20});}
export function requestJump(s,p){if(s.reward||s.conversation||s.dead||p.transition)return false;if(!s.abilities.includes('feather')){s.message='Find the feather in the Wind Garden to jump.';return false;}p.jumpBuffer=BUFFER_TICKS;return true;}
export function advance(w,s,p,input={},combat={}){
 if(tickTransition(s,p))return;
 if(combat.capture){
  const hold=combat.capture,e=combat.enemies?.find(e=>e.id===hold.enemy&&e.hp>0);
  if(!e){combat.capture=null;combat.grace=Math.max(combat.grace||0,32);}
  else {p.moving=false;p.jump=null;p.height=0;s.x=e.x;s.y=e.y;const pressed=!!(input.attack||input.attackHeld||input.tool||input.toolHeld);if(pressed&&!hold.held)hold.presses++;hold.held=pressed;
   if(hold.kind==='like-like'&&hold.presses>=8){combat.capture=null;combat.grace=Math.max(combat.grace||0,32);s.message='Free! Defeat the Like Like to recover a swallowed shield.';}return;}
 }
 if(combat.playerStun>0){combat.playerStun--;p.moving=false;return;}
 if(combat.suction){const {dx,dy}=combat.suction;combat.suction=null;if(fits(w,s,s.x+dx,s.y))s.x+=dx;if(fits(w,s,s.x,s.y+dy))s.y+=dy;}
 if(s.dead||combat.gear?.lock||combat.gear?.dashCharge||combat.deathTimer)return;
 if(s.reward||s.conversation){p.moving=false;p.jumpBuffer=0;p.attackBuffer=0;p.pushHold=0;return;}
 p.tick++;p.doorCooldown=Math.max(0,p.doorCooldown-1);p.moving=false;
 if(combat.gear?.dash){input={[combat.gear.dashFacing]:true};}
 if(combat.hurt&&combat.recoil&&!p.jump){const [dx,dy]=combat.recoil;if(fits(w,s,s.x+dx/8,s.y))s.x+=dx/8;if(fits(w,s,s.x,s.y+dy/8))s.y+=dy/8;}
 if(p.push){const m=p.push,t=++m.tick/16;s.x=m.x+m.dx*t;s.y=m.y+m.dy*t;s.stones[s.area]={x:m.bx+m.dx*t,y:m.by+m.dy*t};p.moving=true;p.distance+=1;
  if(m.tick>=16){s.x=m.x+m.dx;s.y=m.y+m.dy;s.stones[s.area]={x:m.bx+m.dx,y:m.by+m.dy};p.push=null;p.pushHold=0;const socket=w.areas[s.area].objects.find(o=>o.type==='socket');if(socket&&socket.x===s.stones[s.area].x&&socket.y===s.stones[s.area].y&&!s.solved.includes(s.area)){s.solved.push(s.area);s.message=w.areas[s.area].role==='vault'?'The counterweight settles. The northern shutter stays open.':'The counterweight settles. The shrine relic is ready.';p.events.push('solve');}}return;
 }
 if(p.jumpBuffer&& !p.jump&&!combat.sword&&!combat.hurt){p.jump={tick:0};p.jumpBuffer=0;p.events.push('jump');}
 else p.jumpBuffer=Math.max(0,p.jumpBuffer-1);
 let dx=Number(input.right||false)-Number(input.left||false),dy=Number(input.down||false)-Number(input.up||false),len=Math.hypot(dx,dy);
 if(len&&!combat.sword&&!combat.hurt){if(!p.jump)s.facing=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';dx/=len;dy/=len;
  const terrain=tileAt(w,s,Math.floor(s.x+.5),Math.floor(s.y+.8)),slow=['tallgrass','shallows','water','current','quicksand'].includes(terrain)&&!p.jump,delta=SPEED*DT/16*(1+(s.powers?.boots||0)*.08)*(combat.gear?.dash?2.5:1)*(terrain==='quicksand'?.6:slow?.75:1);const x=s.x,y=s.y,air=!!p.jump;
  if(fits(w,s,s.x+dx*delta,s.y,air))s.x+=dx*delta;
  if(fits(w,s,s.x,s.y+dy*delta,air))s.y+=dy*delta;
  // Sliding along a wall comes from axis-separated collision; no teleport assist.
  const moved=Math.hypot(s.x-x,s.y-y);p.moving=moved>1e-6;p.distance+=moved*16;s.steps=Math.floor(p.distance/16);
  if(!p.moving&&!air&&!p.doorCooldown&&dy<0){const door=w.areas[s.area].objects.find(o=>o.to&&Math.abs(s.x-o.doorX)<.4&&s.y>o.doorY&&s.y-o.doorY<1.2);if(door){beginTransition(s,p,{area:door.to,x:5,y:6,facing:'up'});return;}}
  if(!p.moving&&!air&&len===1){const stone=objects(w,s).find(o=>o.type==='stone'&&Math.abs((s.x+dx)-o.x)<.4&&Math.abs((s.y+dy)-o.y)<.4);if(stone&&++p.pushHold>=6){const dest={x:Math.round(stone.x)+dx,y:Math.round(stone.y)+dy};if(walkable(w,s,dest.x,dest.y,s.area,false,true)&&fits(w,s,stone.x-dx,stone.y-dy,false,true)){p.push={x:stone.x-dx,y:stone.y-dy,bx:stone.x,by:stone.y,dx,dy,tick:0};s.x=p.push.x;s.y=p.push.y;p.events.push('push');}}}else p.pushHold=0;
 }else p.pushHold=0;
 if(p.jump){p.jump.tick++;p.height=Math.sin(Math.PI*p.jump.tick/JUMP_TICKS)*JUMP_HEIGHT;if(p.jump.tick>=JUMP_TICKS){p.jump=null;p.height=0;if(!fits(w,s,s.x,s.y)){s.area=p.safe.area;s.x=p.safe.x;s.y=p.safe.y;s.health=Math.max(1,s.health-1);s.message='You missed the bank. Back on safe ground; try jumping closer to the edge.';p.events.push('fall');}else p.events.push('land');}}
 const terrain=tileAt(w,s,Math.floor(s.x+.5),Math.floor(s.y+.8));s.swimming=!p.jump&&['water','current'].includes(terrain);
 if(!p.jump&&s.area==='world'){
  const a=w.areas.world,flow=a.currents?.[Math.floor(s.x+.5)+','+Math.floor(s.y+.8)];
  if(flow&&terrain==='current'){if(fits(w,s,s.x+flow[0],s.y+flow[1])){s.x+=flow[0];s.y+=flow[1];}}
  const q=a.quicksand?.find(q=>s.x+.5>=q.x&&s.x+.5<q.x+q.w&&s.y+.8>=q.y&&s.y+.8<q.y+q.h);
  if(q&&terrain==='quicksand'){const dx=q.cx-s.x,dy=q.cy-s.y,n=Math.hypot(dx,dy);if(n<.22){s.area=p.safe.area;s.x=p.safe.x;s.y=p.safe.y;s.health=Math.max(1,s.health-1);s.message='The sand pulled you under. Keep moving near the edge, or jump across.';p.events.push('fall');}else{const nx=s.x+dx/n*.018,ny=s.y+dy/n*.018;if(fits(w,s,nx,ny)){s.x=nx;s.y=ny;}}}
  if(!combat.grace&&objects(w,s).some(o=>o.type==='cactus'&&Math.hypot(o.x-s.x,o.y-s.y)<1.05)){s.health=Math.max(1,s.health-1);p.events.push('fall');}
 }
 if(!p.jump&&!['water','current','quicksand','pit','void','lava'].includes(terrain)&&fits(w,s,s.x,s.y))p.safe={area:s.area,x:s.x,y:s.y};
 if(s.area!=='world'&&!p.doorCooldown&&!p.jump){
  const a=w.areas[s.area];
  const link=a.links.find(l=>gateOpen(s,l.requires)&&(l.dir==='up'?s.y<.25&&Math.abs(s.x-l.x)<.6:l.dir==='down'?s.y>6.6&&Math.abs(s.x-l.x)<.6:l.dir==='left'?s.x<.25&&Math.abs(s.y-l.y)<.6:s.x>8.6&&Math.abs(s.y-l.y)<.6));
  if(link){beginTransition(s,p,{area:link.to,x:link.spawn[0],y:link.spawn[1],facing:{up:'down',down:'up',left:'right',right:'left'}[link.dir]});return;}
  if(!a.role?.includes('vault')&&s.y>6.6&&Math.abs(s.x-5)<.6&&a.outside)beginTransition(s,p,{area:'world',...a.outside,facing:'down'});
 }
}

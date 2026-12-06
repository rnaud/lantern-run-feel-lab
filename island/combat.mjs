import {spawnDrop,tickPickups,REWARD_READY,DEATH_TICKS} from './interactions.mjs?v=island-1';
// Adaptation of LADX AnimateRoamingEnemy (03:583C), with bounded local patrols.
// Original 4-bit fractional velocities: $08 = .5 px/tick; $20 = 2 px/tick.
import {DIRS} from './generate.mjs?v=island-1';
import {walkable,tileAt,objects} from './physics.mjs?v=island-1';
import {SWORD_BOXES} from '../world/action-data.mjs?v=combat-5';
export const TICK_MS=1000/60,SWING_TICKS=14;
export const swordPhase=t=>t<3?0:t<6?1:2;
const direction=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>=0?'right':'left':dy>=0?'down':'up';
const random=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
export function createCombat(w,s){return {area:s.area,tick:0,sword:null,hurt:0,hurtFlash:0,grace:60,projectiles:[],effects:[],events:[],enemies:(w.encounters||[]).filter(e=>!s.defeated.includes(e.id)).map(e=>({...e,homeX:e.x,homeY:e.y,rng:e.seed,hp:e.kind==='moblin'?2:1,state:'pause',timer:20+(e.seed%12),facing:'down',cycle:0,gait:0,stun:0,recoil:null}))};}
export function clearCombat(c,area){c.area=area;c.sword=null;c.projectiles=[];c.effects=[];c.hurt=0;c.hurtFlash=0;c.grace=60;for(const e of c.enemies)e.onScreen=false;}
export function startSword(s,c){if(s.swimming||s.reward||c.sword||c.hurt||s.carrying)return false;c.sword={tick:0,x:s.x,y:s.y,facing:s.facing,hits:[],cut:false};c.events.push({kind:'swing'});return true;}
export function swordBox(c){if(!c.sword)return null;const a=c.sword,[x,y,w,h]=SWORD_BOXES[a.facing][swordPhase(a.tick)];return {x:a.x*16+x,y:a.y*16+y,w,h};}
const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const body=(x,y)=>({x:x*16+3,y:y*16+4,w:10,h:12});
function safeZone(w,x,y){return w.safeZones.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);}
function enemyCanMove(w,s,e,x,y){return x>=e.arena.x&&y>=e.arena.y&&x<e.arena.x+e.arena.w-1&&y<e.arena.y+e.arena.h-1&&Math.hypot(x-e.homeX,y-e.homeY)<=3&& !safeZone(w,x,y)&&[[.2,.35],[.8,.35],[.2,.9],[.8,.9]].every(([dx,dy])=>!['water','current','void','quicksand'].includes(tileAt(w,s,Math.floor(x+dx),Math.floor(y+dy),'world'))&&walkable(w,s,Math.floor(x+dx),Math.floor(y+dy),'world'));}
function clearStrike(w,s,a,e,ignoreTarget=false){const dx=e.x-a.x,dy=e.y-a.y,n=Math.ceil(Math.hypot(dx,dy)*4);for(let i=1;i<n;i++){const x=Math.floor(a.x+.5+dx*i/n),y=Math.floor(a.y+.5+dy*i/n);if(ignoreTarget&&x===Math.floor(e.x+.5)&&y===Math.floor(e.y+.5))continue;if(!walkable(w,s,x,y,'world'))return false;}return true;}
function damage(w,s,c,player,from){if(c.grace||c.hurt||s.area!=='world'||player.height>=5)return;c.grace=60;c.hurt=8;c.recoil=DIRS[direction(player.x-from.x,player.y-from.y)];c.hurtFlash=60;c.sword=null;s.health--;c.events.push({kind:'hurt'});c.effects.push({kind:'hurt',x:player.x,y:player.y,life:12});
 if(s.health<=0){s.health=s.maxHealth;s.area='world';s.x=w.home.x;s.y=w.home.y+1;s.facing='down';s.message='You recover at home. Your relics, equipment and opened chests remain.';clearCombat(c,'world');c.events.push({kind:'recover'});}
}
// One fixed simulation tick. Combat reads the continuous controller position;
// an airborne foot height gates low contact and projectile damage.
export function tickCombat(w,s,c,player={x:s.x,y:s.y}){
 if(s.reward){s.reward.tick=Math.min(REWARD_READY,s.reward.tick+1);c.sword=null;return;}
 c.tick++;c.hurtFlash=Math.max(0,c.hurtFlash-1);c.grace=Math.max(0,c.grace-1);c.hurt=Math.max(0,c.hurt-1);c.effects=c.effects.filter(e=>{e.age=(e.age||0)+1;return --e.life>0;});tickPickups(s,c,player);
 if(c.area!==s.area)clearCombat(c,s.area);
 if(c.sword&&++c.sword.tick>=SWING_TICKS)c.sword=null;
 const sword=c.sword,box=sword&&sword.tick>=3?swordBox(c):null;
 if(box&&sword.tick>=6){
  const cut=(id,x,y,bush)=>{if(sword.hits.includes(id))return;sword.hits.push(id);if(bush)s.removed.push(id);const key=`${s.area}:${x},${y}`;if((!bush||tileAt(w,s,x,y)==='tallgrass')&&!s.cut.includes(key))s.cut.push(key);c.effects.push({kind:'leaves',x,y,age:0,life:32});spawnDrop(w,s,id,x,y,'bush',8);c.events.push({kind:'cut',x,y});};
  for(const o of objects(w,s).filter(o=>o.type==='bush'))if(overlaps(box,body(o.x,o.y))&&clearStrike(w,s,sword,o,true))cut(o.id,o.x,o.y,true);
  for(let y=Math.max(0,Math.floor(box.y/16));y<=Math.floor((box.y+box.h-1)/16);y++)for(let x=Math.max(0,Math.floor(box.x/16));x<=Math.floor((box.x+box.w-1)/16);x++)if(tileAt(w,s,x,y)==='tallgrass'&&clearStrike(w,s,sword,{x,y},true))cut(`grass:${s.area}:${x},${y}`,x,y,false);
 }
 if(s.area==='world'){
  const visible=c.enemies.filter(e=>e.hp>0&&Math.abs(e.x-player.x)<5&&Math.abs(e.y-player.y)<4);
  for(const e of c.enemies)if(!visible.includes(e))e.onScreen=false;
  for(const e of visible){
   if(!e.onScreen){e.onScreen=true;e.state='pause';e.timer=55;e.facing=direction(player.x-e.x,player.y-e.y);}
   // A sentry owns a firing lane; its aim locks before its visible warning.
   if(e.role==='sentry'&&e.state==='walk'){e.state='pause';e.timer=45;e.facing=direction(player.x-e.x,player.y-e.y);}
   if(box&&!sword.hits.includes(e.id)&&overlaps(box,body(e.x,e.y))&&clearStrike(w,s,sword,e)){sword.hits.push(e.id);e.hp--;e.stun=12;e.recoil=DIRS[sword.facing];e.state='pause';e.timer=64;if(e.hp>0)c.effects.push({kind:'hit',x:e.x,y:e.y,life:10});c.events.push({kind:e.hp?'hit':'defeat'});
    if(e.hp<=0){if(!s.defeated.includes(e.id)){s.defeated.push(e.id);c.effects.push({kind:'death',x:e.x,y:e.y,enemyKind:e.kind,facing:e.facing,age:0,life:DEATH_TICKS});spawnDrop(w,s,e.id,e.x,e.y,'enemy',DEATH_TICKS);}continue;}
   }
   if(e.stun){if(e.stun>8){const [dx,dy]=e.recoil,x=e.x+dx*2/16,y=e.y+dy*2/16;if(enemyCanMove(w,s,e,x,y)){e.x=x;e.y=y;}}e.stun--;continue;}
   e.timer--;
   if(e.state==='walk'){
    const [dx,dy]=DIRS[e.facing],x=e.x+dx*.5/16,y=e.y+dy*.5/16;
    if(enemyCanMove(w,s,e,x,y)&&!c.enemies.some(o=>o!==e&&o.hp>0&&Math.hypot(o.x-x,o.y-y)<.7)){e.x=x;e.y=y;e.gait++;}else e.timer=0;
    if(e.timer<=0){e.state='pause';e.timer=(random(e)&15)|16;}
   }else{
    const toward=direction(player.x-e.x,player.y-e.y);e.aimed=e.facing===toward;
    if(e.timer===10&&e.aimed&&c.projectiles.length<2&&!safeZone(w,player.x,player.y)&&clearStrike(w,s,e,player)){const [dx,dy]=DIRS[e.facing];c.projectiles.push({x:e.x+dx*.7,y:e.y+dy*.7,facing:e.facing,kind:e.kind==='moblin'?'arrow':'rock',life:90});c.events.push({kind:'shoot'});}
    if(e.timer<=0){e.cycle=(e.cycle+1)&3;e.facing=e.cycle===0?toward:['right','left','up','down'][random(e)&3];e.state='walk';e.timer=(random(e)&31)|32;}
   }
   if(overlaps(body(e.x,e.y),{x:player.x*16+5,y:player.y*16+7,w:6,h:8}))damage(w,s,c,player,e);
  }
  c.projectiles=c.projectiles.filter(p=>{
   const [dx,dy]=DIRS[p.facing];p.x+=dx*2/16;p.y+=dy*2/16;p.life--;
   const hit={x:p.x*16+5,y:p.y*16+5,w:6,h:6};
   if(box&&overlaps(box,hit)){c.effects.push({kind:'parry',x:p.x,y:p.y,life:8});c.events.push({kind:'hit'});return false;}
   if(p.life<=0||Math.abs(p.x-player.x)>6||Math.abs(p.y-player.y)>5||safeZone(w,p.x,p.y)||!walkable(w,s,Math.floor(p.x+.5),Math.floor(p.y+.5),'world'))return false;
   if(overlaps(hit,body(player.x,player.y))){damage(w,s,c,player,p);return false;}return true;
  });
  if(c.events.some(e=>e.kind==='recover'))c.projectiles=[];
 }
}

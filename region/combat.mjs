// Adaptation of LADX AnimateRoamingEnemy (03:583C), with bounded local patrols.
// Original 4-bit fractional velocities: $08 = .5 px/tick; $20 = 2 px/tick.
import {DIRS} from './generate.mjs?v=quality-2';
import {walkable,tileAt} from './physics.mjs?v=quality-2';
import {SWORD_BOXES} from '../world/action-data.mjs?v=combat-5';
export const TICK_MS=1000/60,SWING_TICKS=14;
export const swordPhase=t=>t<3?0:t<6?1:2;
const direction=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>=0?'right':'left':dy>=0?'down':'up';
const random=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
export function createCombat(w,s){return {area:s.area,tick:0,sword:null,hurt:0,hurtFlash:0,grace:60,projectiles:[],effects:[],events:[],enemies:(w.encounters||[]).filter(e=>!s.defeated.includes(e.id)).map(e=>({...e,homeX:e.x,homeY:e.y,rng:e.seed,hp:e.kind==='moblin'?2:1,state:'pause',timer:20+(e.seed%12),facing:'down',cycle:0,gait:0,stun:0,recoil:null}))};}
export function clearCombat(c,area){c.area=area;c.sword=null;c.projectiles=[];c.effects=[];c.hurt=0;c.hurtFlash=0;c.grace=60;for(const e of c.enemies)e.onScreen=false;}
export function startSword(s,c){if(c.sword||c.hurt||s.carrying)return false;c.sword={tick:0,x:s.x,y:s.y,facing:s.facing,hits:[],cut:false};c.events.push({kind:'swing'});return true;}
export function swordBox(c){if(!c.sword)return null;const a=c.sword,[x,y,w,h]=SWORD_BOXES[a.facing][swordPhase(a.tick)];return {x:a.x*16+x,y:a.y*16+y,w,h};}
const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const body=(x,y)=>({x:x*16+3,y:y*16+4,w:10,h:12});
function safeZone(w,x,y){return w.safeZones.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);}
function enemyCanMove(w,s,e,x,y){return x>=e.arena.x&&y>=e.arena.y&&x<e.arena.x+e.arena.w-1&&y<e.arena.y+e.arena.h-1&&Math.hypot(x-e.homeX,y-e.homeY)<=3&& !safeZone(w,x,y)&&[[.2,.35],[.8,.35],[.2,.9],[.8,.9]].every(([dx,dy])=>walkable(w,s,Math.floor(x+dx),Math.floor(y+dy),'world'));}
function clearStrike(w,s,a,e){const dx=e.x-a.x,dy=e.y-a.y,n=Math.ceil(Math.hypot(dx,dy)*4);for(let i=1;i<n;i++)if(!walkable(w,s,Math.floor(a.x+.5+dx*i/n),Math.floor(a.y+.5+dy*i/n),'world'))return false;return true;}
function damage(w,s,c,player){if(c.grace||c.hurt||s.area!=='world'||player.height>=5)return;c.grace=60;c.hurt=8;c.hurtFlash=60;c.sword=null;s.health--;c.events.push({kind:'hurt'});c.effects.push({kind:'hurt',x:player.x,y:player.y,life:12});
 if(s.health<=0){s.health=s.maxHealth;s.area='world';s.x=w.home.x;s.y=w.home.y+1;s.facing='down';s.message='You recover at home. Your relics, equipment and opened chests remain.';clearCombat(c,'world');c.events.push({kind:'recover'});}
}
// One fixed simulation tick. Combat reads the continuous controller position;
// an airborne foot height gates low contact and projectile damage.
export function tickCombat(w,s,c,player={x:s.x,y:s.y}){
 c.tick++;c.hurtFlash=Math.max(0,c.hurtFlash-1);c.grace=Math.max(0,c.grace-1);c.hurt=Math.max(0,c.hurt-1);c.effects=c.effects.filter(e=>--e.life>0);
 if(c.area!==s.area)clearCombat(c,s.area);
 if(c.sword&&++c.sword.tick>=SWING_TICKS)c.sword=null;
 const sword=c.sword,box=sword&&sword.tick>=3?swordBox(c):null;
 if(sword&&sword.tick===6&&!sword.cut){sword.cut=true;const [dx,dy]=DIRS[sword.facing];if(tileAt(w,s,Math.round(sword.x)+dx,Math.round(sword.y)+dy)==='tallgrass'){
  const x=Math.round(sword.x)+dx,y=Math.round(sword.y)+dy,key=`${s.area}:${x},${y}`;if(!s.cut.includes(key))s.cut.push(key);s.event='cut';s.eventData={x,y};s.message='A sweep clears the grass. The cut patch stays clear.';c.events.push({kind:'cut',x:sword.x+dx,y:sword.y+dy});
 }}
 if(s.area==='world'){
  const visible=c.enemies.filter(e=>e.hp>0&&Math.abs(e.x-player.x)<5&&Math.abs(e.y-player.y)<4);
  for(const e of c.enemies)if(!visible.includes(e))e.onScreen=false;
  for(const e of visible){
   if(!e.onScreen){e.onScreen=true;e.state='pause';e.timer=55;e.facing=direction(player.x-e.x,player.y-e.y);}
   // A sentry owns a firing lane; its aim locks before its visible warning.
   if(e.role==='sentry'&&e.state==='walk'){e.state='pause';e.timer=45;e.facing=direction(player.x-e.x,player.y-e.y);}
   if(box&&!sword.hits.includes(e.id)&&overlaps(box,body(e.x,e.y))&&clearStrike(w,s,sword,e)){sword.hits.push(e.id);e.hp--;e.stun=12;e.recoil=DIRS[sword.facing];e.state='pause';e.timer=64;c.effects.push({kind:'hit',x:e.x,y:e.y,life:10});c.events.push({kind:e.hp?'hit':'defeat'});
    if(e.hp<=0){if(!s.defeated.includes(e.id))s.defeated.push(e.id);continue;}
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
   if(overlaps(body(e.x,e.y),{x:player.x*16+5,y:player.y*16+7,w:6,h:8}))damage(w,s,c,player);
  }
  c.projectiles=c.projectiles.filter(p=>{
   const [dx,dy]=DIRS[p.facing];p.x+=dx*2/16;p.y+=dy*2/16;p.life--;
   const hit={x:p.x*16+5,y:p.y*16+5,w:6,h:6};
   if(box&&overlaps(box,hit)){c.effects.push({kind:'parry',x:p.x,y:p.y,life:8});c.events.push({kind:'hit'});return false;}
   if(p.life<=0||Math.abs(p.x-player.x)>6||Math.abs(p.y-player.y)>5||safeZone(w,p.x,p.y)||!walkable(w,s,Math.floor(p.x+.5),Math.floor(p.y+.5),'world'))return false;
   if(overlaps(hit,body(player.x,player.y))){damage(w,s,c,player);return false;}return true;
  });
  if(c.events.some(e=>e.kind==='recover'))c.projectiles=[];
 }
}

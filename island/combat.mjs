import {insideView} from './view.mjs?v=survival-2';
import {rangedFrame,observeShooter,releaseVolley,warnVolley} from './ranged-pressure.mjs?v=survival-2';
import {monsterContact} from './monster-hitboxes.mjs?v=world16-1';
import {monster,makeEnemy} from './monsters.mjs?v=world16-1';
import {tickMonster} from './monster-ai.mjs?v=world16-1';
import {weaponState,initEquipment} from './equipment.mjs?v=world16-1';
import {hitEnemy,finishEnemy,swordBeam,solidShot} from './weapons.mjs?v=survival-fx-1';
import {spawnDrop,tickPickups,REWARD_READY,DEATH_TICKS} from './interactions.mjs?v=survival-fx-1';
// Adaptation of LADX AnimateRoamingEnemy (03:583C), with bounded local patrols.
// Original 4-bit fractional velocities: $08 = .5 px/tick; $20 = 2 px/tick.
import {DIRS} from './generate.mjs?v=world16-1';
import {walkable,tileAt,objects} from './physics.mjs?v=world16-1';
import {SWORD_BOXES} from '../world/action-data.mjs?v=combat-5';
export const TICK_MS=1000/60,SWING_TICKS=14;
export const swordPhase=t=>t<3?0:t<6?1:2;
const direction=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>=0?'right':'left':dy>=0?'down':'up';
const random=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
export function createCombat(w,s){return {gear:weaponState(),area:s.area,tick:0,sword:null,hurt:0,hurtFlash:0,grace:60,projectiles:[],effects:[],events:[],enemies:(w.encounters||[]).filter(e=>!s.defeated.includes(e.id)).map(makeEnemy)};}
export function clearCombat(c,area){c.area=area;c.capture=null;c.playerStun=0;c.suction=null;c.gear=weaponState();c.sword=null;c.projectiles=[];c.effects=[];c.hurt=0;c.hurtFlash=0;c.grace=60;for(const e of c.enemies)e.onScreen=false;}
export function startSword(s,c){if(c.capture||c.playerStun||s.swimming&&s.mode!=='bestiary'||s.reward||s.conversation||c.sword||c.hurt||s.carrying||s.dead||c.deathTimer)return false;c.sword={tick:0,x:s.x,y:s.y,facing:s.facing,hits:[],cut:false};c.events.push({kind:'swing'});swordBeam(s,c);return true;}
export function swordBox(c){if(!c.sword)return null;const a=c.sword,[x,y,w,h]=SWORD_BOXES[a.facing][swordPhase(a.tick)];return {x:a.x*16+x,y:a.y*16+y,w,h};}
const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const body=(x,y)=>({x:x*16+3,y:y*16+4,w:10,h:12});
function safeZone(w,x,y,area='world'){if(area!=='world')return false;return w.safeZones.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);}
function enemyCanMove(w,s,e,x,y){const m=monster(e.kind),a=e.arena;if(x<a.x||y<a.y||x>=a.x+a.w-1||y>=a.y+a.h-1||safeZone(w,x,y,s.area))return false;
 if(['boss','miniboss'].includes(m?.category)){const b=e.parts?.length?{left:m.id===0x59?-8:0,right:m.id===0x59?24:16,top:m.id===0x59?-8:0,bottom:m.id===0x59?24:16}:m.bounds;if(x+b.left/16<a.x||x+b.right/16>a.x+a.w||y+b.top/16<a.y||y+b.bottom/16>a.y+a.h)return false;}
 if(s.mode!=='survival'&&s.mode!=='bestiary'&&Math.hypot(x-e.homeX,y-e.homeY)>3)return false;
 return [[.2,.35],[.8,.35],[.2,.9],[.8,.9]].every(([dx,dy])=>{const t=tileAt(w,s,Math.floor(x+dx),Math.floor(y+dy),s.area);if(m?.domain==='water')return ['water','current','shallows'].includes(t);if(m?.domain==='air')return !!t&&!['wall','cliff','foundation','void'].includes(t);return !['water','current','void','quicksand','pit','lava'].includes(t)&&walkable(w,s,Math.floor(x+dx),Math.floor(y+dy),s.area);});}
function moveEnemy(w,s,e,dx,dy){let moved=false;if(dx&&enemyCanMove(w,s,e,e.x+dx,e.y)){e.x+=dx;moved=true;}if(dy&&enemyCanMove(w,s,e,e.x,e.y+dy)){e.y+=dy;moved=true;}return moved;}

function clearStrike(w,s,a,e,ignoreTarget=false){const dx=e.x-a.x,dy=e.y-a.y,n=Math.ceil(Math.hypot(dx,dy)*4);for(let i=1;i<n;i++){const x=Math.floor(a.x+.5+dx*i/n),y=Math.floor(a.y+.5+dy*i/n);if(ignoreTarget&&x===Math.floor(e.x+.5)&&y===Math.floor(e.y+.5))continue;if(solidShot(w,s,x,y))return false;}return true;}
function damage(w,s,c,player,from){if(from.contactDamage===0)return;if(c.grace||c.hurt||player.height>=5||s.dead||c.deathTimer||c.gear?.shots.some(q=>q.pull))return;if(c.gear?.guard&&!from.unblockable){const [dx,dy]=DIRS[s.facing];if((from.x-player.x)*dx+(from.y-player.y)*dy>.15){if(!c.gear.blockCooldown)c.events.push({kind:'parry'});c.gear.blockCooldown=8;if(monster(from.kind)?.behavior==='spiked'){from.flipped=150;from.state='exposed';}if(monster(from.kind)?.behavior==='urchin'){from.recoil=DIRS[s.facing];from.recoilTicks=12;from.stun=12;}return 'blocked';}}c.grace=w.combatRules?.hurtGrace??60;c.hurt=8;c.recoil=DIRS[direction(player.x-from.x,player.y-from.y)];c.hurtFlash=w.combatRules?.hurtGrace??60;c.sword=null;s.health=Math.max(0,s.health-(w.combatRules?Math.min(1,from.contactDamage??1):(from.contactDamage??1)));if(monster(from.kind)?.behavior==='grabber'&&s.equipment?.owned.includes('shield')){from.stolenShield=true;s.equipment.selected='sword';s.message='The Like Like swallowed your shield. Defeat it to recover it.';}c.events.push({kind:'hurt'});c.effects.push({kind:'hurt',x:player.x,y:player.y,life:12});
 if(s.health<=0){s.health=0;c.deathTimer=60;c.sword=null;c.events.push({kind:'death'});}
}
// One fixed simulation tick. Combat reads the continuous controller position;
// an airborne foot height gates low contact and projectile damage.
export function tickCombat(w,s,c,player={x:s.x,y:s.y}){
 if(s.dead)return;if(s.health<=0){c.deathTimer??=60;s.facing=['down','left','up','right'][Math.floor(c.deathTimer/8)%4];if(--c.deathTimer<=0){s.dead=true;c.events.push({kind:'gameover'});}return;}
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
 {
  const ranged=rangedFrame(w,s,c,player);
  const visible=c.enemies.filter(e=>e.hp>0&&(e.area||'world')===s.area&&(s.area!=='world'||['survival','bestiary'].includes(s.mode)||Math.abs(e.x-player.x)<5&&Math.abs(e.y-player.y)<4));
  for(const e of c.enemies)if(!visible.includes(e))e.onScreen=false;
  for(const e of visible){
   observeShooter(e,ranged);
   if(!e.onScreen){e.onScreen=true;e.state='pause';e.timer=e.activationGrace||55;e.facing=direction(player.x-e.x,player.y-e.y);}
   // A sentry owns a firing lane; its aim locks before its visible warning.
   if(e.role==='sentry'&&e.state==='walk'){e.state='pause';e.timer=45;e.facing=direction(player.x-e.x,player.y-e.y);}
   if(box&&!e.hidden&&!sword.hits.includes(e.id)&&monsterContact(e,box)&&clearStrike(w,s,sword,monsterContact(e,box))){sword.hits.push(e.id);hitEnemy(w,s,c,e,initEquipment(s).levels.sword,sword.facing,12,'sword',monsterContact(e,box));c.hitstop=3;if(e.hp<=0)continue;
   }
   if(e.stun){if(e.collapsed)e.collapsed--;if(e.flipped)e.flipped--;if(e.exposed)e.exposed--;if(e.iframe)e.iframe--;if(e.recoilTicks>0){e.recoilTicks--;const [dx,dy]=e.recoil,x=e.x+dx*2/16,y=e.y+dy*2/16;if(monster(e.kind)?.behavior==='beetle'&&[[.2,.35],[.8,.35],[.2,.9],[.8,.9]].some(([ox,oy])=>tileAt(w,s,Math.floor(x+ox),Math.floor(y+oy))==='pit')){hitEnemy(w,s,c,e,e.hp,e.facing,0,'pit');continue;}if(enemyCanMove(w,s,e,x,y)){e.x=x;e.y=y;}}e.stun--;continue;}
   if(releaseVolley(e,c,ranged)){if(monsterContact(e,body(player.x,player.y)))damage(w,s,c,player,e);continue;}
   const firstShot=c.projectiles.length;
   const handled=tickMonster(w,s,c,e,player,{move:(o,dx,dy)=>moveEnemy(w,s,o,dx*(w.combatRules?.moveScale??1),dy*(w.combatRules?.moveScale??1)),canMove:(o,x,y)=>enemyCanMove(w,s,o,x,y),clear:(a,b)=>!safeZone(w,b.x,b.y,s.area)&&clearStrike(w,s,a,b),hit:(target,amount,attack)=>hitEnemy(w,s,c,target,amount,s.facing,12,attack),damage:from=>damage(w,s,c,player,from)});
   warnVolley(e,c,ranged,firstShot);
   if(handled){if(e.hp<=0)finishEnemy(w,s,c,e);continue;}
   if(s.mode==='survival'){
    const firstShot=c.projectiles.length;
    const dx=player.x-e.x,dy=player.y-e.y,n=Math.hypot(dx,dy)||1;e.facing=direction(dx,dy);e.gait++;e.timer--;
    if(e.kind==='octorok'&&n>2&&n<5){e.state='pause';e.aimed=true;if(e.timer<=0){const [vx,vy]=DIRS[e.facing];c.projectiles.push({x:e.x+vx*.7,y:e.y+vy*.7,facing:e.facing,kind:'rock',life:90});e.timer=110;}}
    else {e.state='walk';const speed=(e.elite?.039:.024)*(1+Math.min(10,s.wave||1)*.025);const nx=e.x+dx/n*speed,ny=e.y+dy/n*speed;if(enemyCanMove(w,s,e,nx,e.y))e.x=nx;if(enemyCanMove(w,s,e,e.x,ny))e.y=ny;}
    warnVolley(e,c,ranged,firstShot);
    if(overlaps(body(e.x,e.y),{x:player.x*16+5,y:player.y*16+7,w:6,h:8}))damage(w,s,c,player,e);continue;
   }
   e.timer--;
   if(e.state==='walk'){
    const [dx,dy]=DIRS[e.facing],x=e.x+dx*.5/16,y=e.y+dy*.5/16;
    if(enemyCanMove(w,s,e,x,y)&&!c.enemies.some(o=>o!==e&&o.hp>0&&Math.hypot(o.x-x,o.y-y)<.7)){e.x=x;e.y=y;e.gait++;}else e.timer=0;
    if(e.timer<=0){e.state='pause';e.timer=(random(e)&15)|16;}
   }else{
    const toward=direction(player.x-e.x,player.y-e.y);e.aimed=e.facing===toward;
    if(e.timer===10&&e.aimed&&c.projectiles.length<2&&!safeZone(w,player.x,player.y,s.area)&&clearStrike(w,s,e,player)){const [dx,dy]=DIRS[e.facing];c.projectiles.push({x:e.x+dx*.7,y:e.y+dy*.7,facing:e.facing,kind:e.kind==='moblin'?'arrow':'rock',life:90});c.events.push({kind:'shoot'});}
    if(e.timer<=0){e.cycle=(e.cycle+1)&3;e.facing=e.cycle===0?toward:['right','left','up','down'][random(e)&3];e.state='walk';e.timer=(random(e)&31)|32;}
   }
   if(overlaps(body(e.x,e.y),{x:player.x*16+5,y:player.y*16+7,w:6,h:8}))damage(w,s,c,player,e);
  }
  c.projectiles=c.projectiles.filter(p=>{
   if(ranged&&!insideView(ranged.view,p.x,p.y))return false;
   if(p.fuse!==undefined){
    p.fuse--;p.height=Math.max(0,(p.height||0)+(p.vz||0)/16);p.vz=(p.vz||0)-2;
    if(!p.height){p.vz=Math.abs(p.vz)>6?-p.vz/2:0;p.speed*=.94;}
    const nx=p.x+p.dx*p.speed,ny=p.y+p.dy*p.speed;if(solidShot(w,s,nx,p.y))p.dx=-p.dx;else p.x=nx;if(solidShot(w,s,p.x,ny))p.dy=-p.dy;else p.y=ny;
    if(p.fuse<=0){c.gear.effects.push({kind:'explosion',x:p.x,y:p.y,age:0,life:24});c.events.push({kind:'hit'});if(Math.hypot(p.x-player.x,p.y-player.y)<1.5)damage(w,s,c,player,{...p,unblockable:true,contactDamage:2});return false;}return true;
   }
   const [dx,dy]=p.dx===undefined?DIRS[p.facing]:[p.dx,p.dy];p.x+=dx*(p.speed||2/16);p.y+=dy*(p.speed||2/16);p.life--;
   const hit={x:p.x*16+5,y:p.y*16+5,w:6,h:6};
   if(box&&!p.unparryable&&overlaps(box,hit)){if(p.reflectable){c.gear.shots.push({kind:'reflected',x:p.x,y:p.y,dx:-dx,dy:-dy,facing:direction(-dx,-dy),area:s.area,age:0,hits:[],damage:2});return false;}c.effects.push({kind:'parry',x:p.x,y:p.y,life:8});c.events.push({kind:'hit'});return false;}
   if(p.life<=0||(!ranged&&(Math.abs(p.x-player.x)>6||Math.abs(p.y-player.y)>5))||safeZone(w,p.x,p.y,s.area)||solidShot(w,s,p.x,p.y))return false;
   if(overlaps(hit,body(player.x,player.y))){const blocked=damage(w,s,c,player,{...p,unblockable:p.unblockable||p.mirror&&s.equipment.levels.shield<2})==='blocked';if(blocked&&s.equipment.levels.shield===2){const [vx,vy]=DIRS[p.facing];c.gear.shots.push({kind:'bow',x:p.x,y:p.y,dx:-vx,dy:-vy,facing:direction(-vx,-vy),area:s.area,age:0,hits:[],damage:2});}return false;}return true;
  });
  if(c.events.some(e=>e.kind==='recover'))c.projectiles=[];
 }
}

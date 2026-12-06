import {monsterNear} from './monster-hitboxes.mjs?v=world16-1';
import {monster,byId} from './monsters.mjs?v=world16-1';
import {monsterResponse,spawnChild} from './monster-ai.mjs?v=world16-1';
import {ITEMS,initEquipment,weaponState} from './equipment.mjs?v=world16-1';
import {DIRS,objects,tileAt,fits,requestJump} from './physics.mjs?v=world16-1';
import {spawnDrop,DEATH_TICKS} from './interactions.mjs?v=world16-1';
import {beginTransition} from './transitions.mjs?v=world16-1';
import {hash} from '../world/seed.mjs';
export function solidShot(w,s,x,y){const t=tileAt(w,s,Math.floor(x+.5),Math.floor(y+.5));return !t||['wall','cliff','foundation','waterfall'].includes(t)||objects(w,s).some(o=>o.solid!==false&&x+.5>=o.x&&x+.5<o.x+o.w&&y+.5>=o.y&&y+.5<o.y+o.h);}
export function finishEnemy(w,s,c,e){if(e.finished)return;if(c.capture?.enemy===e.id){c.capture=null;c.grace=Math.max(c.grace,32);}e.finished=true;e.hp=0;const root=e.root||e.id;
 if(e.stolenShield){if(!s.equipment.owned.includes('shield'))s.equipment.owned.push('shield');s.message='Your shield is recovered.';}
 const effect={kind:'death',x:e.x,y:e.y,enemyKind:e.kind,facing:e.facing,parts:e.parts?structuredClone(e.parts):undefined,age:0,life:DEATH_TICKS};c.effects.push(effect);c.events.push({kind:'defeat',x:e.x,y:e.y,enemyId:e.id,elite:!!e.elite});
 if(e.fairy)s.pickups.push({id:e.id+':fairy',area:s.area,x:e.x,y:e.y,kind:'heart',age:-DEATH_TICKS});else spawnDrop(w,s,e.id,e.x,e.y,'enemy',DEATH_TICKS);
 if(!c.enemies.some(q=>q!==e&&q.hp>0&&(q.root||q.id)===root)&&!s.defeated.includes(root))s.defeated.push(root);
}
export function hitEnemy(w,s,c,e,damage=1,dir=s.facing,stun=12,attack='sword',contact=null){
 if(e.hp<=0)return false;if(monster(e.kind)?.behavior==='creeper'&&(!e.formationStarted||c.enemies.some(q=>q.root===e.id&&q.hp>0)))return false;let response=attack==='pit'?{damage:e.hp}:monsterResponse(e,attack,damage,dir,s,contact);
 if(response.shock){if(!c.grace){s.health=Math.max(0,s.health-1);c.grace=60;c.hurt=8;c.events.push({kind:'hurt'});}return false;}
 if(response.block){c.effects.push({kind:'parry',x:e.x,y:e.y,life:8});c.events.push({kind:'parry'});return false;}
 if(response.transform){e.kind=byId(response.transform);e.hp=monster(e.kind).hp;e.maxHp=e.hp;e.state='pause';e.timer=24;e.phaseAge=0;e.hidden=false;e.invulnerable=false;e.height=0;e.parts=null;}
 if(response.split){e.split=true;e.kind=byId(response.split);e.hp=response.split===0x5b?4:1;e.maxHp=e.hp;spawnChild(c,e,response.split,1);const child=c.enemies.at(-1);if(child.root===e.id){child.split=true;child.hp=e.hp;child.maxHp=e.hp;}}
 if(response.burn)e.burn=response.burn;if(response.fairy)e.fairy=true;
 const amount=response.damage||0,damageDone=amount?Math.min(e.hp,amount+(s.powers?.bracelet||0)*.35):0;if(amount){if(e.kind==='moldorm')e.rage=96;if(e.kind==='cue-ball')e.cueHit=true;if(e.kind==='hinox')e.hinoxHit=true;}e.hp-=amount?amount+(s.powers?.bracelet||0)*.35:0;
 e.stun=Math.max(e.stun||0,response.stun??(response.burn?0:stun));e.recoil=DIRS[dir]||DIRS.down;e.recoilTicks=response.push?12:4;if(response.push)e.stun=Math.max(e.stun,12);if(amount&&['moldorm','desert-lanmola'].includes(e.kind)){e.stun=0;e.recoilTicks=0;}
 if(damageDone)c.events.push({kind:'hit',x:e.x,y:e.y,enemyId:e.id,damage:damageDone,attack});
 if(e.hp>0){if(!damageDone)c.events.push({kind:'hit'});c.effects.push({kind:'hit',x:e.x,y:e.y,life:10});if(amount)e.iframe=6;}else finishEnemy(w,s,c,e);return true;
}

function breakObject(w,s,c,o){if(s.removed.includes(o.id))return;s.removed.push(o.id);c.effects.push({kind:'leaves',x:o.x,y:o.y,age:0,life:32});c.events.push({kind:'cut'});if(o.type==='bush')spawnDrop(w,s,o.id,o.x,o.y,'bush',8);}
const nearby=(s,o,r=1.6)=>Math.hypot(o.x-s.x,o.y-s.y)<r;
function makeShot(c,kind,s,dx,dy,props={}){const g=c.gear??=weaponState();const shot={id:++g.serial,kind,x:s.x+dx*.6,y:s.y+dy*.6,dx,dy,facing:s.facing,age:0,hits:[],area:s.area,...props};g.shots.push(shot);return shot;}
export function useEquipment(w,s,p,c,id=initEquipment(s).selected){const inv=initEquipment(s),g=c.gear??=weaponState();if(c.capture||c.playerStun||s.reward||s.conversation||s.dead||p.transition||p.jump||p.push||g.cooldown||g.lock||c.hurt||c.sword||s.swimming&&s.mode!=='bestiary'||!inv.owned.includes(id))return false;
 const [dx,dy]=DIRS[s.facing],front=objects(w,s).filter(o=>nearby(s,o)&&((o.x-s.x)*dx+(o.y-s.y)*dy)>.2).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
 if(id==='feather')return requestJump(s,p);
 if(id==='shield'){if(c.enemies.some(e=>e.hp>0&&e.stolenShield&&(e.area||'world')===s.area)){s.message='Defeat the Like Like to recover use of your shield.';return false;}g.guard=true;g.guardTimer=20;return true;}
 if(id==='sword'){p.attackBuffer=6;return true;}
 if(id==='boots'){g.dashCharge=24;g.dashFacing=s.facing;g.cooldown=80;s.message='Charging the boots…';return true;}
 if(id==='bracelet'){
  const enemy=c.enemies.find(e=>e.hp>0&&nearby(s,monster(e.kind)?.behavior==='smasher'&&e.orb?e.orb:e,2)&&(e.pickable||e.rolled||monster(e.kind)?.behavior==='smasher'&&e.orb&&!e.orbWarning));
  if(!s.carrying&&enemy){const b=monster(enemy.kind).behavior;s.carrying={type:b==='smasher'?'ball':'urn',enemyId:enemy.id};enemy.pickable=false;enemy.bottleHeld=b==='genie';enemy.ballHeld=b==='smasher';enemy.carried=b==='shell';g.cooldown=18;return true;}

  if(s.carrying?.enemyId){const e=c.enemies.find(q=>q.id===s.carrying.enemyId);if(e){if(e.ballHeld&&e.ball){Object.assign(e.ball,{x:s.x+dx*.6,y:s.y+dy*.6,z:16,vx:dx*32,vy:dy*32,vz:16,held:false,playerOwned:true});e.ballHeld=false;}else if(e.carried){const socket=c.sockets?.find(q=>q.kind===e.kind&&Math.hypot(q.x-(s.x+dx*2),q.y-(s.y+dy*2))<1.5);if(socket){e.carried=false;finishEnemy(w,s,c,e);}else{e.carried=false;e.x=s.x+dx;e.y=s.y+dy;s.message='Throw the shell toward its matching socket.';}}else hitEnemy(w,s,c,e,2,s.facing,30,'thrown');}s.carrying=null;g.cooldown=20;return true;}
  if(s.carrying){makeShot(c,'thrown',s,dx,dy,{damage:2,object:s.carrying});s.carrying=null;g.cooldown=20;return true;}
  if(!front||!['rock','urn','bush'].includes(front.type)||front.heavy&&inv.levels.bracelet<2){s.message='Face a liftable rock or pot. Heavy stones need the stronger bracelet.';return false;}s.carrying={type:front.type,id:front.id};s.removed.push(front.id);g.lock=12;g.cooldown=20;c.events.push({kind:'lift'});return true;
 }
 if(id==='shovel'){const x=Math.floor(s.x+.5)+dx,y=Math.floor(s.y+.8)+dy,key=s.area+':'+x+','+y;if(!['grass','lush','sand','dirt'].includes(tileAt(w,s,x,y))||solidShot(w,s,x,y)||s.dug.includes(key)){s.message='This ground cannot be dug again.';return false;}s.dug.push(key);if(hash(w.seed+key)%4===0)s.pickups.push({id:'dig:'+key,area:s.area,x,y,kind:'rupee',age:0});g.lock=18;g.cooldown=22;g.effects.push({kind:'dig',x,y,age:0,life:20});c.events.push({kind:'cut'});return true;}
 if(id==='ocarina'){g.lock=48;g.cooldown=90;g.song=inv.song;g.songPending=true;g.effects.push({kind:'song',x:s.x,y:s.y,age:0,life:48});c.events.push({kind:'bell'});return true;}
 if(id in inv.ammo&&inv.ammo[id]<=0){s.message='Out of '+ITEMS[id].name.toLowerCase()+'. Supplies are sold at village inns.';return false;}
 if(id==='bombs'){if(g.bombs.length)return false;inv.ammo.bombs--;g.bombs.push({id:++g.serial,x:s.x+dx*.6,y:s.y+dy*.6,area:s.area,age:0,hits:[]});g.cooldown=20;return true;}
 if(id==='powder'){inv.ammo.powder--;for(const e of c.enemies)if(e.hp>0&&(e.area||'world')===s.area&&nearby({x:s.x+dx,y:s.y+dy},e,1))hitEnemy(w,s,c,e,0,s.facing,90,'powder');for(const o of objects(w,s))if(nearby({x:s.x+dx,y:s.y+dy},o,1)&&o.type==='brazier'&&!s.lit.includes(o.id))s.lit.push(o.id);g.effects.push({kind:'powder',x:s.x+dx,y:s.y+dy,age:0,life:24});g.lock=12;g.cooldown=24;return true;}
 if(['boomerang','hookshot'].includes(id)&&g.shots.some(q=>q.kind===id))return false;
 if(['bow','rod'].includes(id)&&g.shots.filter(q=>['bow','rod','bombArrow'].includes(q.kind)).length>=2)return false;
 if(id==='bow')inv.ammo.bow--;
 let kind=id;if(id==='bow'&&g.bombs.some(q=>nearby(s,q,1.6))){kind='bombArrow';g.bombs.splice(g.bombs.findIndex(q=>nearby(s,q,1.6)),1);}
 makeShot(c,kind,s,dx,dy,{damage:id==='rod'?2:id==='boomerang'?2:1});g.cooldown=id==='hookshot'?30:14;if(id==='hookshot')g.lock=2;c.events.push({kind:'shoot'});return true;
}
function blast(w,s,c,b){const g=c.gear;g.effects.push({kind:'explosion',x:b.x,y:b.y,age:0,life:24});for(const e of c.enemies)if(e.hp>0&&(e.area||'world')===s.area&&nearby(b,e,1.7))hitEnemy(w,s,c,e,3,s.facing,12,'bombs');for(const o of objects(w,s))if(nearby(b,o,1.7)&&(o.breakable||o.type==='bush'))breakObject(w,s,c,o);if(s.mode!=='survival'&&nearby(b,s,1.5)&&!c.grace){s.health=Math.max(0,s.health-2);c.grace=60;c.hurt=8;c.events.push({kind:'hurt'});}c.events.push({kind:'hit'});}
export function tickWeapons(w,s,p,c,input={}){const inv=initEquipment(s),g=c.gear??=weaponState();if(s.reward||p.transition||s.dead||c.deathTimer)return;
 g.blockCooldown=Math.max(0,(g.blockCooldown||0)-1);g.cooldown=Math.max(0,g.cooldown-1);g.lock=Math.max(0,g.lock-1);g.guardTimer=Math.max(0,(g.guardTimer||0)-1);g.guard=!c.enemies.some(e=>e.hp>0&&e.stolenShield&&(e.area||'world')===s.area)&&inv.selected==='shield'&&(input.toolHeld||g.guardTimer>0)&&!p.jump&&!c.sword;
 g.effects=g.effects.filter(e=>{e.age++;return --e.life>0;});
 if(input.attackHeld&&!c.capture&&!c.playerStun&&!s.swimming&&!c.hurt&&!p.jump){if(!c.sword)g.charge=Math.min(40,g.charge+1);}else if(g.charge){if(g.charge>=40){g.spin=32;g.spinHits=[];c.events.push({kind:'swing'});}g.charge=0;}
 if(g.spin){for(const o of objects(w,s))if(o.type==='bush'&&nearby(s,o,1.8))breakObject(w,s,c,o);g.spin--;const dir=['up','right','down','left'][Math.floor(g.spin/4)%4];s.facing=dir;for(const e of c.enemies)if(e.hp>0&&(e.area||'world')===s.area&&!g.spinHits.includes(e.id)&&monsterNear(e,s,1.8)){g.spinHits.push(e.id);hitEnemy(w,s,c,e,2*inv.levels.sword,dir,12,'spin',monsterNear(e,s,1.8));} }
 if(g.dashCharge){g.dashCharge--;if(!g.dashCharge){g.dash=48;c.events.push({kind:'jump'});}}
 if(g.dash){g.dash--;s.facing=g.dashFacing;for(const e of c.enemies)if(e.hp>0&&!e.stun&&(e.area||'world')===s.area&&nearby(s,e,1))hitEnemy(w,s,c,e,2,s.facing,12,'boots');for(const o of objects(w,s))if(o.breakable&&nearby(s,o,1.1))breakObject(w,s,c,o);}
 if(g.songPending&&!g.lock){g.songPending=false;const nearbyEnemies=c.enemies.filter(e=>e.hp>0&&(e.area||'world')===s.area&&nearby(s,e,5));for(const e of nearbyEnemies){if(e.kind==='pols-voice')finishEnemy(w,s,c,e);if(monster(e.kind)?.behavior==='turtle')e.awake=true;}if(g.song==='home')beginTransition(s,p,{area:'world',x:w.start.x,y:w.start.y,facing:'down'});else if(g.song==='entrance'){const out=w.areas[s.area].outside;if(out)beginTransition(s,p,{area:'world',x:out.x,y:out.y,facing:'down'});else s.message='This song returns you from an interior to its entrance.';}else{let found=false;for(const o of objects(w,s))if(o.dormant&&nearby(s,o,3)&&!s.lit.includes(o.id)){s.lit.push(o.id);s.rupees=Math.min(999,s.rupees+20);found=true;}s.message=found?'The dormant monument wakes and grants 20 rupees.':'The awakening song needs a dormant monument nearby.';}}
 g.bombs=g.bombs.filter(b=>{if(b.area!==s.area)return false;b.age++;if(b.age>=90){blast(w,s,c,b);return false;}return true;});
 g.shots=g.shots.filter(q=>{if(q.area!==s.area)return false;q.age++;if(q.kind==='hookshot')g.lock=2;if(q.age>160)return false;const returning=['boomerang','hookshot'].includes(q.kind)&&q.age>28;
  if(q.pull){const dx=q.pull.x-s.x,dy=q.pull.y-s.y,n=Math.hypot(dx,dy);g.lock=2;if(n<.2){s.x=q.pull.x;s.y=q.pull.y;p.safe={area:s.area,x:s.x,y:s.y};g.lock=0;return false;}const x=s.x+dx/n*.1875,y=s.y+dy/n*.1875;if(fits(w,s,x,y,true)){s.x=x;s.y=y;}else{if(!fits(w,s,s.x,s.y))Object.assign(s,p.safe);g.lock=0;return false;}return true;}
  if(returning){const n=Math.hypot(s.x-q.x,s.y-q.y);if(n<.5){g.lock=0;return false;}q.dx=(s.x-q.x)/n;q.dy=(s.y-q.y)/n;}
  const speed=q.kind==='thrown'?.17:q.kind==='boomerang'?.125:q.kind==='hookshot'?.1875:.25;
  for(let part=0;part<2;part++){q.x+=q.dx*speed/2;q.y+=q.dy*speed/2;const target=objects(w,s).find(o=>q.x+.5>=o.x&&q.x+.5<o.x+o.w&&q.y+.5>=o.y&&q.y+.5<o.y+o.h);
   if(target){if(['rod','boomerang','beam'].includes(q.kind)&&target.type==='bush')breakObject(w,s,c,target);if(q.kind==='rod'&&target.type==='ice')breakObject(w,s,c,target);if(q.kind==='rod'&&target.type==='brazier'&&!s.lit.includes(target.id))s.lit.push(target.id);
    if(q.kind==='hookshot'&&!returning&&['tree','anchor','chest'].includes(target.type)){const end={x:target.x-DIRS[q.facing][0],y:target.y-DIRS[q.facing][1]};if(fits(w,s,end.x,end.y)){q.pull=end;g.lock=2;return true;}}}
   if(!returning&&solidShot(w,s,q.x,q.y)){if(q.kind==='bombArrow')blast(w,s,c,q);if(q.kind==='boomerang'||q.kind==='hookshot'){q.age=29;break;}return false;}
  }
  for(const e of c.enemies)if(e.hp>0&&(e.area||'world')===s.area&&monsterNear(e,q,.75)&&!q.hits.includes(e.id+':'+returning)){q.hits.push(e.id+':'+returning);hitEnemy(w,s,c,e,q.kind==='hookshot'?0:q.damage||1,q.facing,q.kind==='hookshot'?90:12,q.kind,monsterNear(e,q,.75));if(!['boomerang','hookshot','beam'].includes(q.kind)){if(q.kind==='bombArrow')blast(w,s,c,q);return false;}}
  if(['boomerang','hookshot'].includes(q.kind))for(const drop of s.pickups)if(drop.area===s.area&&drop.age>=0&&Math.hypot(drop.x-q.x,drop.y-q.y)<.8){drop.x=s.x;drop.y=s.y;drop.age=24;}
  if(q.kind==='thrown'&&q.age>=24)return false;return q.age<(['bow','rod','beam','bombArrow'].includes(q.kind)?48:160);
 });
}
export function swordBeam(s,c){if(initEquipment(s).levels.sword<2||s.health!==s.maxHealth)return;const [dx,dy]=DIRS[s.facing];makeShot(c,'beam',s,dx,dy,{damage:2});}

import assert from 'node:assert/strict';
import {createRun,step,choose,VIEW,RULES} from './engine.mjs';
import {makeEnemy,byId} from '../island/monsters.mjs';
import {tickCombat} from '../island/combat.mjs';
import {cameraFor,insideView} from '../island/view.mjs';
const shotEnemy=(r,x,y,id='shooter')=>({...makeEnemy({id,kind:byId(0x21),x,y,homeX:x,homeY:y,area:'world',arena:{x:1,y:1,w:38,h:30},seed:12,hp:3,onScreen:true,state:'cast',timer:41,heading:1,visibleTicks:RULES.visibleTicks}),state:'cast',timer:41,heading:1});
const tick=r=>tickCombat(r.w,r.s,r.c,{x:r.s.x,y:r.s.y,height:0});
let r=createRun('visibility');assert.deepEqual(VIEW,{width:320,height:256});
for(const [x,y]of [[3,16],[36,16],[20,3],[20,28],[10,16],[29,16]]){
 const e=shotEnemy(r,x,y);r.c.enemies=[e];r.c.projectiles=[];r.c.nextRangedTick=0;tick(r);
 assert.equal(r.c.projectiles.length,0,'offscreen / edge shooter cannot fire');assert.equal(e.rangedWindup||0,0);
}
// A previously unseen shooter cannot fire the instant it enters the view.
let e=shotEnemy(r,24,16);e.visibleTicks=0;r.c.enemies=[e];tick(r);assert.equal(e.rangedWindup||0,0);
e=shotEnemy(r,24,16);r.c.enemies=[e];r.c.nextRangedTick=0;tick(r);assert.equal(e.rangedWindup,36);assert.equal(r.c.projectiles.length,0);
const pos=[e.x,e.y];for(let i=0;i<35;i++){tick(r);assert.equal(r.c.projectiles.length,0);assert.deepEqual([e.x,e.y],pos,'warning stays with stationary shooter');}tick(r);assert.equal(r.c.projectiles.length,1);assert(r.c.projectiles[0].speed<=.075);assert.equal(r.c.projectiles[0].owner,e.id);
// Cancel a visible warning if the camera leaves it, including at arena edges.
e=shotEnemy(r,24,16);r.c.enemies=[e];r.c.projectiles=[];r.c.nextRangedTick=0;tick(r);r.s.x=3;tick(r);assert.equal(e.rangedWindup,0);assert.equal(r.c.projectiles.length,0);
// No bullet already outside the camera may drift back in from unseen space.
r=createRun('incoming');r.c.projectiles=[{x:8,y:16,dx:1,dy:0,speed:.125,life:90,kind:'rock',facing:'right'}];tick(r);assert.equal(r.c.projectiles.length,0);
// Multiple committed source attacks are staggered; damage resolves at most
// once in the longer recovery window, even when several contacts overlap.
r=createRun('crowd');r.c.enemies=Array.from({length:8},(_,i)=>shotEnemy(r,23+i%3,14+Math.floor(i/3),'caster-'+i));tick(r);assert.equal(r.c.enemies.filter(e=>e.rangedWindup).length,1);assert.equal(r.c.projectiles.length,0);
r=createRun('hurt');r.c.grace=0;r.c.projectiles=[0,1,2].map(i=>({x:r.s.x,y:r.s.y,dx:0,dy:0,life:90,kind:'rock',facing:'left',contactDamage:3}));tick(r);assert.equal(r.s.health,11);assert.equal(r.c.grace,100);
r.s.xp=r.threshold;step(r);assert.equal(r.status,'upgrade');r.s.health=6;choose(r,r.offers.find(x=>x!=='vitality'));assert.equal(r.s.health,8);assert(r.c.grace>=120);
for(const [x,y]of [[2,2],[20,16],[37,29]]){const view=cameraFor(r.w.areas.world,x,y,VIEW);assert(insideView(view,x,y));assert(view.x>=0&&view.y>=0);assert(view.x+view.width<=640&&view.y+view.height<=512);}
// Recovery cannot revive a dying player and strand the death timer.
r=createRun('healing-death');r.tick=1799;r.s.health=0;step(r);assert.equal(r.s.health,0);assert(r.c.deathTimer>0);
r=createRun('champion-opening');const champion={...makeEnemy({id:'champion',kind:'moblin-king',elite:true,x:24,y:16,area:'world',arena:{x:1,y:1,w:38,h:30},hp:22,seed:12}),onScreen:true,state:'charge',timer:1,chargeDirection:1};r.c.enemies=[champion];step(r);assert.equal(champion.state,'recover');assert.equal(champion.height,0);assert.equal(champion.exposed,96);
// Adventure defaults remain the original viewport and projectile behavior.
assert.deepEqual(cameraFor({id:'world',w:160,h:128},20,16),{x:240,y:192,width:160,height:128});
r=createRun('ordinary');delete r.w.combatRules;r.c.enemies=[shotEnemy(r,24,16)];tick(r);assert.equal(r.c.projectiles.length,1);assert(!r.c.enemies[0].rangedWindup);
console.log('PASS: shared clamped camera, offscreen and edge emission gates, visibility grace, 36-tick visible warning, warning cancellation, bullet boundary, volley spacing, slower shots, recovery, healing, adventure defaults');

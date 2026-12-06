import assert from 'node:assert/strict';
import {practice,stepStudy} from '../bestiary/engine.mjs';
import {startSword,tickCombat} from './combat.mjs';
import {tickMonster} from './monster-ai.mjs';
import {hitEnemy} from './weapons.mjs';
import {monsterContact} from './monster-hitboxes.mjs';
const advance=(r,n)=>{for(let i=0;i<n;i++){r.c.grace=1000;stepStudy(r);}};
// Native head and body are not a single composite translated around the room.
let r=practice('moldorm');advance(r,160);let e=r.c.enemies[0];
assert.equal(e.parts.length,5);assert(e.tail.weak);assert(Math.hypot(e.tail.x-e.x,e.tail.y-e.y)>1);
assert.deepEqual({x:e.tail.x,y:e.tail.y},{x:e.trail[46].x,y:e.trail[46].y});
const hp=e.hp;hitEnemy(r.w,r.s,r.c,e,1,'up',12,'sword',e.parts[0]);assert.equal(e.hp,hp,'Head blocks even when Link happens to stand near the tail');
const tail=e.tail;assert(monsterContact(e,{x:tail.x*16+4,y:tail.y*16+4,w:8,h:8}).weak);
hitEnemy(r.w,r.s,r.c,e,1,'up',12,'sword',tail);assert.equal(e.hp,hp-1);assert(e.rage>0);
// A real sword overlapping only the distant tail reaches damage resolution.
r=practice('moldorm');advance(r,130);e=r.c.enemies[0];r.s.x=e.tail.x-.4;r.s.y=e.tail.y+.65;r.s.facing='up';
startSword(r.s,r.c);for(let n=0;n<14;n++)tickCombat(r.w,r.s,r.c,{x:r.s.x,y:r.s.y,height:0});assert(e.hp<4,'tail-only sword overlap damages the boss');
// One wall reflects one component, not the whole velocity vector.
r=practice('giant-bubble');e=r.c.enemies[0];Object.assign(e,{x:7,y:3,vx:16/256,vy:16/256});
tickMonster(r.w,r.s,r.c,e,{x:2,y:2},{canMove:(_,x,y)=>x<=7&&y<6,move:(o,dx,dy)=>{o.x+=dx;o.y+=dy;return true;},damage(){}});
assert(e.vx<0&&e.vy>0);assert(e.y>3);
// Wizzrobe remains on its tile, commits one cardinal beam, then vanishes.
r=practice('wizrobe');e=r.c.enemies[0];const origin=[e.x,e.y],shots=[];const io={canMove:()=>true,move:()=>false,damage(){}};
for(let n=0;n<300;n++){tickMonster(r.w,r.s,r.c,e,{x:2,y:3},io);shots.push(...r.c.projectiles.splice(0));}
assert.deepEqual([e.x,e.y],origin);assert.equal(shots.length,1);assert.equal(shots[0].speed,32/256);assert.equal(shots[0].dy,0);
// Dodongo eats young, grounded bombs at its mouth. External blasts do nothing.
r=practice('dodongo-snake');e=r.c.enemies[0];const before=e.hp;hitEnemy(r.w,r.s,r.c,e,4,'up',12,'bombs');assert.equal(e.hp,before);
for(let count=1;count<=3;count++){
 for(let n=0;n<250&&e.state!=='crawl';n++)advance(r,1);
 assert.equal(e.state,'crawl');r.c.gear.bombs.push({id:count,x:e.x,y:e.y,age:0,area:'world',hits:[]});advance(r,1);
 assert.equal(e.bombsEaten,count);assert.equal(r.c.gear.bombs.length,0);assert.equal(e.state,'digest');advance(r,100);
}
assert(e.finished,'Third swallowed bomb defeats Dodongo');
// Rolling Bones has one moving room-height bar. No invented rock volley.
r=practice('rolling-bones');const positions=[];for(let n=0;n<500;n++){advance(r,1);positions.push(r.c.enemies[0].bar.x);}assert(Math.max(...positions)-Math.min(...positions)>3);assert.equal(r.c.projectiles.length,0);
// Gohma can be provoked from below and exposes the native 48-tick eye window.
r=practice('ghoma');e=r.c.enemies[0];r.s.x=4;r.s.y=4;const seen=new Set();for(let n=0;n<1800;n++){advance(r,1);seen.add(e.state);if(e.open)break;}assert(e.open,JSON.stringify([...seen]));assert(e.timer<=48&&e.timer>0);
console.log('PASS: position history and tail-only sword hits; axis reflections; stationary Wizzrobe cast; live-bomb Dodongo kill; rolling bar; Gohma eye opening');
// Pairodd uses a mirrored destination, not a random teleport location.
r=practice('pairodd');e=r.c.enemies[0];Object.assign(e,{onScreen:true,state:'disappear',timer:1,x:6,y:2});advance(r,1);assert.equal(e.state,'reappear');assert.equal(e.x,3);assert.equal(e.y,5);assert(e.invulnerable);
// Like Like captures movement, counts separate button presses and spares the
// upgraded shield. Holding one button is not eight separate presses.
r=practice('like-like');e=r.c.enemies[0];r.s.x=e.x;r.s.y=e.y;r.s.equipment.levels.shield=1;advance(r,1);assert.equal(r.c.capture?.kind,'like-like');assert(e.stolenShield);const heldX=r.s.x;for(let n=0;n<20;n++)stepStudy(r,{right:true,attackHeld:true});assert.equal(r.s.x,heldX);assert.equal(r.c.capture.presses,1);for(let n=0;n<7;n++){stepStudy(r,{});stepStudy(r,{attack:true});}assert.equal(r.c.capture,null);
r=practice('like-like');e=r.c.enemies[0];r.s.x=e.x;r.s.y=e.y;r.s.equipment.levels.shield=2;advance(r,1);assert(!e.stolenShield);
// Smasher's bracelet throw must travel through space: a miss cannot hurt him.
r=practice('smasher');e=r.c.enemies[0];advance(r,1);Object.assign(e,{state:'evade',timer:60,x:6,y:3,ballHeld:true});r.s.carrying={type:'urn',enemyId:e.id};r.s.x=3;r.s.y=3;r.s.facing='left';const smasherHp=e.hp;
const {useEquipment}=await import('./weapons.mjs');assert(useEquipment(r.w,r.s,r.p,r.c,'bracelet'));assert.equal(e.hp,smasherHp);advance(r,12);assert.equal(e.hp,smasherHp,'throw away from boss misses');
// A launched ball overlapping the boss resolves a real two-point collision.
Object.assign(e.ball,{x:e.x-.1,y:e.y,z:8,vz:0,vx:16,vy:0,held:false,playerOwned:true});e.ballHeld=false;e.stun=0;e.iframe=0;advance(r,1);assert.equal(e.hp,smasherHp-2);
// King hops to align between arrows; an open-field miss is not a weak state.
r=practice('moblin-king');e=r.c.enemies[0];e.onScreen=true;e.state='pause';e.timer=200;r.s.x=2;r.s.y=5;const kingY=e.y;advance(r,90);assert(e.y>kingY);Object.assign(e,{state:'charge',timer:1,chargeDirection:1});tickMonster(r.w,r.s,r.c,e,{x:2,y:4},{move:(o,dx,dy)=>{o.x+=dx;o.y+=dy;return true;},damage(){}});assert.equal(e.state,'miss');assert(!e.exposed);
console.log('PASS: mirrored Pairodd teleport; captured movement and eight-press escape; strong shield protection; Smasher miss and ball hit; King alignment and missed-charge defense');

// A fire transformation starts the replacement actor's state machine.
r=practice('gibdo');e=r.c.enemies[0];e.onScreen=true;e.state='walk';hitEnemy(r.w,r.s,r.c,e,2,'up',12,'rod');const transformedStates=new Set();for(let n=0;n<250;n++){advance(r,1);transformedStates.add(e.state);}assert.equal(e.kind,'stalfos-aggressive');assert(transformedStates.has('jump'));

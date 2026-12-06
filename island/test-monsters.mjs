import assert from 'node:assert/strict';
import {MONSTERS,monster,makeEnemy,byId,HABITAT_POOLS} from './monsters.mjs';
import {monsterResponse,tickMonster} from './monster-ai.mjs';
import {practice,stepStudy} from '../bestiary/engine.mjs';
import {hitEnemy,finishEnemy,useEquipment,tickWeapons} from './weapons.mjs';
import {createCombat,tickCombat} from './combat.mjs';
import {generate} from './generate.mjs';import {initial,validSave} from './model.mjs';
const fixture=id=>{const r=practice(byId(id));return {...r,e:r.c.enemies[0]};};
const strike=(r,tool,damage=1)=>{r.e.stun=0;r.e.iframe=0;return hitEnemy(r.w,r.s,r.c,r.e,damage,'right',12,tool);};
assert.equal(MONSTERS.length,108);assert.deepEqual([...new Set(monster('final-nightmare').frames.map(f=>f.form))].sort(),[0,1,2,3,4,5]);assert(monster('genie').frames.some(f=>f.subtype===0)&&monster('genie').frames.some(f=>f.subtype>=2));assert.equal(makeEnemy({kind:'keese',id:'k',x:3,y:3,arena:{x:1,y:1,w:8,h:6}}).contactDamage,monster('keese').contact/4);assert.equal(new Set(MONSTERS.map(m=>m.id)).size,108);
for(const m of MONSTERS){assert(m.source&&m.hint&&m.behavior);assert(m.frames.length||m.behavior==='emitter','Missing art: '+m.key);assert.equal(m.response.length,13);assert(![0x6c,0x6d,0xf6,0xf7].includes(m.id),'No friendly actors');const r=practice(m.key);for(let t=0;t<600;t++){r.c.grace=1000;r.s.health=16;stepStudy(r,{right:t%240<60,left:t%240>=120&&t%240<180});}for(const e of r.c.enemies){assert(Number.isFinite(e.x)&&Number.isFinite(e.y),m.key);assert(e.x>=1&&e.x<9&&e.y>=1&&e.y<7,m.key+' arena bounds');}}
let r=fixture(0x19);r.s.equipment.selected='sword';stepStudy(r,{tool:true});assert(r.c.sword,'Equipped sword tool starts the same attack');r=fixture(0xb);strike(r,'bow');assert.equal(r.e.hp,0,'Native arrow deals 4 to Moblin');assert(r.c.effects.some(e=>e.kind==='death'));assert.equal(r.s.pickups[0].age,-44);
r=fixture(0x18);assert(!strike(r,'sword'));for(let i=0;i<4;i++)strike(r,'bow');assert(r.e.hp<=0,'Pols Voice arrow counter');
r=fixture(0x24);r.e.facing='left';assert(!strike(r,'sword'));strike(r,'hookshot');assert(r.e.unmasked);strike(r,'sword');assert(r.e.hp<2);
r=fixture(0x2c);assert(!strike(r,'sword'));r.e.x=r.s.x+.5;r.e.y=r.s.y;r.s.facing='right';r.c.grace=0;r.c.gear.guard=true;tickCombat(r.w,r.s,r.c,{...r.s,height:0});assert(r.e.flipped>0);strike(r,'sword');assert(r.e.hp<2);
r=fixture(0x20);strike(r,'sword');assert.equal(r.e.hp,4);assert.equal(r.e.recoilTicks,12);r.e.x=7.2;r.e.y=4;for(let i=0;i<12;i++)tickCombat(r.w,r.s,r.c,{x:5,y:4,height:0});assert(r.e.hp<=0,'Beetle knocked into pit');
r=fixture(0xb9);r.c.grace=0;strike(r,'sword');assert.equal(r.s.health,15);strike(r,'powder');assert(r.e.transformed);strike(r,'sword');assert(r.e.hp<4);
r=fixture(0x1f);strike(r,'rod');assert.equal(r.e.kind,'stalfos-aggressive');
r=fixture(0x1b);strike(r,'sword');assert.equal(r.c.enemies.length,2);assert(r.c.enemies.every(e=>e.kind==='gel'));finishEnemy(r.w,r.s,r.c,r.e);assert(!r.s.defeated.includes(r.e.id));finishEnemy(r.w,r.s,r.c,r.c.enemies[1]);assert(r.s.defeated.includes(r.e.id));
r=fixture(0x15);strike(r,'powder');assert(r.e.fairy);for(let i=0;i<15;i++)stepStudy(r);assert(r.s.pickups.some(p=>p.kind==='heart'));
r=fixture(0x1a);strike(r,'powder');assert.equal(r.e.hp,2,'Stalfos ignores powder');
r=fixture(0x55);strike(r,'sword');assert.equal(r.e.fuse,45);for(let i=0;i<70;i++)stepStudy(r);assert(r.e.hp<=0);
r=fixture(0x50);r.e.x=7;r.e.y=5;r.s.x=5;r.s.y=5;r.s.facing='right';const x=r.e.x;stepStudy(r);assert(r.e.x<x,'Boo drifts regardless of player gaze');r.c.sword={tick:6,x:5,y:5,facing:'right',hits:[]};stepStudy(r);assert.equal(r.e.state,'vanish','Nearby sword swing triggers disappearance');
r=fixture(0x59);r.e.tail={x:10,y:4};r.s.x=7;r.s.y=4;assert(!strike(r,'sword'));r.s.x=10;strike(r,'sword');assert(r.e.hp<4);
r=fixture(0x5a);r.e.open=false;assert(!strike(r,'bombs'));r.e.open=true;strike(r,'bombs');assert.equal(r.e.hp,16);
r=fixture(0x5b);strike(r,'sword');assert(r.e.stretched);strike(r,'boots');assert.equal(r.c.enemies.length,2);assert(r.c.enemies.every(e=>e.split));
r=fixture(0x5c);for(let i=0;i<3;i++){r.e.state='recover';strike(r,'sword');assert(r.e.pickable);r.e.bottleHeld=true;strike(r,'thrown');}assert(r.e.bottleBroken);strike(r,'sword');assert.equal(r.e.hp,5);
r=fixture(0x5d);assert(!strike(r,'sword'));r.e.open=true;strike(r,'hookshot');assert(r.e.exposed);strike(r,'sword');assert(r.e.hp<4);
r=fixture(0x5e);assert(!strike(r,'bow'));r.e.open=true;strike(r,'bow');assert.equal(r.e.hp,8);
r=fixture(0x5f);assert(!strike(r,'bombs'));strike(r,'sword');assert(r.e.collapsed);strike(r,'bombs');assert.equal(r.e.hp,8);
r=fixture(0x60);assert(!strike(r,'sword'));r.e.open=true;assert(!strike(r,'bombs'));assert.equal(r.e.hp,8,'Dodongo ignores external explosions; live bomb ingestion tested separately');
r=fixture(0x62);assert(!strike(r,'sword'));strike(r,'rod');assert.equal(r.e.hp,20);
r=fixture(0xe6);for(const [phase,tool] of ['powder','reflected','sword','spin','rod','bow'].entries()){r.e.phase=phase;r.e.open=true;const old=r.e.hp;strike(r,tool);assert(r.e.hp<old,'Nightmare counter phase '+phase);}
r=fixture(0xe9);strike(r,'sword');assert(r.e.rolled);r.s.x=r.e.x-1;r.s.y=r.e.y;r.s.facing='right';useEquipment(r.w,r.s,r.p,r.c,'bracelet');assert(r.e.carried);r.c.gear.cooldown=0;r.s.x=5;r.s.y=5;useEquipment(r.w,r.s,r.p,r.c,'bracelet');assert(r.e.finished,'Shell reaches matching socket');
// Sword Moblin's chase follows the player; it is not a locked generic lunge.
r=fixture(0x14);r.e.onScreen=true;r.e.x=5;r.e.y=3;r.s.x=4;r.s.y=3;r.e.heading=1;r.e.state='pause';r.e.timer=0;stepStudy(r);assert.equal(r.e.state,'chase');r.s.y=5;for(let t=0;t<40;t++)stepStudy(r);assert(r.e.y>3);
// Native damage changes do not invalidate old defeated IDs or biome saves.
for(let n=0;n<100;n++){const w=generate('monsters-'+n),s=initial(w);assert(validSave(w,s));s.health=5.75;assert(validSave(w,s),'native eighth-heart saves');s.health=6;for(const e of w.encounters){const m=monster(e.kind);assert(m);if(e.role==='water')assert(['water','current'].includes(w.areas.world.tiles[e.y][e.x]));if(!e.area||e.area==='world')assert(!w.safeZones.some(z=>e.x>=z.x&&e.x<z.x+z.w&&e.y>=z.y&&e.y<z.y+z.h));}const c=createCombat(w,s);assert(c.enemies.every(e=>e.hp>0));}
console.log('PASS: 108 roster entries; 600 ticks each; native responses, armor, flips, pits, splits, boss counters, shells, aim commitment and 100 seeded habitats');

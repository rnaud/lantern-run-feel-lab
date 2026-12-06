import assert from 'node:assert/strict';
import {createSpectacle,tickSpectacle,chooseSpectacle,FX_LIMITS} from './spectacle.mjs';
import {createRun,step,choose} from './engine.mjs';
import {makeEnemy} from '../island/monsters.mjs';
import {hitEnemy} from '../island/weapons.mjs';
let r=createRun('fx-events'),f=createSpectacle();
const e=makeEnemy({id:'target',kind:'gel',x:21,y:16,hp:3,seed:1,area:'world',arena:{x:1,y:1,w:38,h:30}});r.c.enemies=[e];hitEnemy(r.w,r.s,r.c,e,1,'right',0,'bow');tickSpectacle(f,r,r.c.events.splice(0));assert(f.labels.some(q=>q.text==='1'));assert.equal(f.chain,0);
e.iframe=0;r.s.powers.bracelet=5;hitEnemy(r.w,r.s,r.c,e,9,'right',0,'bow');tickSpectacle(f,r,r.c.events.splice(0));assert(f.labels.some(q=>q.text==='2'),'overkill reports actual remaining HP');assert.equal(f.chain,1);assert(f.bursts.some(q=>q.kind==='defeat'));
let before=f.labels.length;tickSpectacle(f,r,[{kind:'parry',x:21,y:16},{kind:'hit',x:21,y:16}]);assert.equal(f.labels.length,before,'blocked / zero-damage effects do not fake damage');
for(let i=0;i<4;i++)tickSpectacle(f,r,[{kind:'defeat',x:20,y:16}]);assert.equal(f.chain,5);assert.equal(f.banner.text,'5 CHAIN');assert.equal(f.sounds.filter(x=>x.kind==='chain').length,1);
for(let i=0;i<211;i++)tickSpectacle(f,r);assert.equal(f.chain,0);assert.equal(f.bestChain,5);assert.equal(f.bursts.length,0);assert.equal(f.particles.length,0);
const explosion={kind:'explosion',x:20,y:16};r.c.gear.effects=[explosion];tickSpectacle(f,r);assert.equal(f.bursts.length,1);tickSpectacle(f,r);assert.equal(f.bursts.length,1,'long-lived effects only emit once');
for(let i=0;i<100;i++)tickSpectacle(f,r,Array.from({length:10},()=>({kind:'defeat',x:20,y:16})));for(const k of Object.keys(FX_LIMITS))assert(f[k].length<=FX_LIMITS[k]);
r.c.gear.effects=[];for(let i=0;i<220;i++)tickSpectacle(f,r);assert.equal(f.seen.size,0);assert.equal(f.labels.length,0);assert.equal(f.particles.length,0);
const state=structuredClone({s:r.s,c:r.c,p:r.p});chooseSpectacle(f,r,'bow');assert.deepEqual({s:r.s,c:r.c,p:r.p},state,'chosen-power feedback cannot alter game state');
// Running feedback must not change movement, hits, enemies, XP, offer RNG or
// the seeded run. Compare a complete 90-second input replay with/without it.
const a=createRun('fx-parity'),b=createRun('fx-parity'),fx=createSpectacle();for(let i=0;i<5400;i++){for(const run of [a,b]){if(run.status==='upgrade')choose(run,run.offers[0]);step(run,{right:i%480<120,down:i%480>=120&&i%480<240,left:i%480>=240&&i%480<360,up:i%480>=360});}const saved=structuredClone(b.s);tickSpectacle(fx,b,b.c.events);assert.deepEqual(b.s,saved);a.c.events=[];b.c.events=[];assert.deepEqual(a.s,b.s);assert.deepEqual(a.c,b.c);assert.deepEqual(a.pending,b.pending);}
console.log('PASS: real damage/kill events, no fake hit labels, chain expiry, once-only effects, bounded particles, upgrade feedback, 90-second simulation parity');

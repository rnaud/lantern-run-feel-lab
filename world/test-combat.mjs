import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate} from './generate.mjs';
import {initial,walkable,stepDuration,validateSave} from './game.mjs';
import {createCombat,startSword,tickCombat,swordBox,SWING_TICKS,TICK_MS} from './combat.mjs';
import {shoreQuarters} from './terrain.mjs';
const checks=[];
for(let mask=0;mask<256;mask++){
 const a={tiles:Array.from({length:3},()=>Array(3).fill('grass'))},adj=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
 adj.forEach(([dx,dy],i)=>{if(mask&(1<<i))a.tiles[1+dy][1+dx]='water';});
 for(const p of shoreQuarters(a,1,1))assert(p.id>=0xf&&p.id<=0x1a);assert.equal(new Set(shoreQuarters(a,1,1).map(p=>p.q)).size,shoreQuarters(a,1,1).length);
 a.tiles[1][1]='water';assert.deepEqual(shoreQuarters(a,1,1),[]);
}
for(const [q,dx,dy,convex,concave]of [[0,-1,-1,0x1a,0x16],[1,1,-1,0x19,0x15],[2,-1,1,0x18,0x14],[3,1,1,0x17,0x13]]){
 const a={tiles:Array.from({length:3},()=>Array(3).fill('grass'))};a.tiles[1+dy][1+dx]='water';assert.equal(shoreQuarters(a,1,1).find(p=>p.q===q).id,concave);a.tiles[1][1+dx]='water';a.tiles[1+dy][1]='water';assert.equal(shoreQuarters(a,1,1).find(p=>p.q===q).id,convex);
}
checks.push('All 256 shoreline neighborhoods use only water-bank quarters on land; four convex and four concave orientations match the native kit');
for(let i=0;i<100;i++){const w=generate('encounter-check-'+i),s=initial(w);assert(w.encounters.length>=8&&w.encounters.length<=15);assert.deepEqual(w.encounters,generate(w.seed).encounters);for(const e of w.encounters){assert(walkable(w,s,e.x,e.y));assert(w.landmarks.every(p=>Math.hypot(e.x-p.x,e.y-p.y)>=(p.kind==='village'?10:7)));}assert(validateSave(w,s));}
checks.push('100 seeded encounter layouts remain deterministic, walkable and separated from villages/entrances');
const w=generate();w.areas.world={id:'world',w:24,h:24,tiles:Array.from({length:24},()=>Array(24).fill('grass')),objects:[],links:[]};w.home={x:2,y:2,kind:'village'};w.landmarks=[w.home];w.start={x:12,y:12};w.encounters=[{id:'test-moblin',x:13,y:12,kind:'moblin',seed:42}];
const make=()=>{const s=initial(w);s.facing='right';const c=createCombat(w,s);c.grace=0;c.enemies[0].timer=90;return {s,c};};
{
 const {s,c}=make();assert.equal(stepDuration(w,s),16/60*1000);const boots={...s,abilities:['boots']};assert(stepDuration(w,boots)<stepDuration(w,s));w.areas.world.tiles[12][12]='tallgrass';assert.equal(stepDuration(w,s),(16/60*1000)/.75);w.areas.world.tiles[12][12]='grass';
 assert(startSword(s,c));assert(!startSword(s,c));for(let i=0;i<5;i++)tickCombat(w,s,c);assert.equal(c.enemies[0].hp,2,'No invisible early forward hit');tickCombat(w,s,c);assert.equal(c.enemies[0].hp,1);for(let i=0;i<8;i++)tickCombat(w,s,c);assert.equal(c.sword,null);assert.equal(c.enemies[0].hp,1,'One hit per target per swing');assert.equal(s.health,6);
 while(c.enemies[0].stun)tickCombat(w,s,c);assert(startSword(s,c));for(let i=0;i<14;i++)tickCombat(w,s,c);assert.equal(c.enemies[0].hp,0);assert.deepEqual(s.defeated,['test-moblin']);assert.equal(createCombat(w,s).enemies.length,0);
}
checks.push('Normal pace is 60 native pixels/s; grass is 75% speed; sword has 3/3/8 tick poses, visible forward reach and one hit per enemy per swing; defeated enemies stay defeated');
{
 const {s,c}=make();w.areas.world.tiles[12][13]='tallgrass';c.enemies=[];startSword(s,c);for(let i=0;i<5;i++)tickCombat(w,s,c);assert.equal(s.cut.length,0);tickCombat(w,s,c);assert.equal(s.cut.length,1);for(let i=0;i<8;i++)tickCombat(w,s,c);assert.equal(s.cut.length,1);w.areas.world.tiles[12][13]='grass';
}
{
 const {s,c}=make();w.areas.world.tiles[12][13]='wall';c.enemies[0].x=13.8;c.enemies[0].homeX=13.8;startSword(s,c);for(let i=0;i<14;i++)tickCombat(w,s,c);assert.equal(c.enemies[0].hp,2);w.areas.world.tiles[12][13]='grass';const open=make();open.c.enemies[0].x=13.8;open.c.enemies[0].homeX=13.8;startSword(open.s,open.c);for(let i=0;i<14;i++)tickCombat(w,open.s,open.c);assert.equal(open.c.enemies[0].hp,1,'Same in-range target is hit when the wall is absent');
}
checks.push('Grass is removed at the forward contact pose, never at input time; walls block sword damage');
{
 const {s,c}=make(),e=c.enemies[0];e.x=16;e.homeX=16;e.state='pause';e.timer=11;e.facing='left';tickCombat(w,s,c);assert.equal(c.projectiles.length,1);assert.equal(c.projectiles[0].kind,'arrow');const before=c.projectiles[0].x;tickCombat(w,s,c);assert.equal(before-c.projectiles[0].x,2/16);
 c.projectiles=[];e.state='walk';e.timer=40;e.facing='right';const x=e.x;tickCombat(w,s,c);assert.equal(e.x-x,.5/16);
 e.x=1;e.y=20;e.homeX=1;e.homeY=20;const prior=structuredClone(e);for(let i=0;i<30;i++)tickCombat(w,s,c);assert.deepEqual(e,prior,'Offscreen actors stay dormant');
}
checks.push('Source-derived roaming speed (.5 px/tick), projectile speed (2 px/tick), facing-dependent shot at countdown 10 and offscreen dormancy');
{
 const {s,c}=make();c.enemies=[];startSword(s,c);for(let i=0;i<5;i++)tickCombat(w,s,c);c.projectiles=[{kind:'rock',x:13.4,y:12.25,facing:'left',life:50}];tickCombat(w,s,c);assert.equal(c.projectiles.length,0);assert(c.events.some(e=>e.kind==='hit'));assert.equal(s.health,6);
 c.sword=null;for(let i=0;i<5;i++){c.projectiles.push({kind:'rock',x:12,y:12,facing:'left',life:50});tickCombat(w,s,c);}assert.equal(s.health,5,'Overlapping projectiles respect invulnerability');
 s.health=1;s.opened=['kept-chest'];s.abilities=['boots'];s.seals=[0];c.grace=0;c.hurt=0;c.projectiles=[{kind:'rock',x:12,y:12,facing:'left',life:50}];tickCombat(w,s,c);assert.equal(s.health,6);assert.equal(s.x,w.home.x);assert.equal(s.y,w.home.y+1);assert.deepEqual(s.seals,[0]);assert.deepEqual(s.opened,['kept-chest']);assert.deepEqual(s.abilities,['boots']);assert.equal(c.projectiles.length,0);
}
checks.push('Sword deflects projectiles; overlapping damage respects grace time; defeat returns home with all progression intact');
const simulate=fps=>{const {s,c}=make();c.enemies[0].x=16;c.enemies[0].homeX=16;c.grace=999;let accumulator=0;for(let frame=0;frame<fps*4;frame++){accumulator+=1000/fps;while(accumulator>=TICK_MS-1e-8){accumulator-=TICK_MS;tickCombat(w,s,c);}}return {s,c};};assert.deepEqual(simulate(30),simulate(60));assert.deepEqual(simulate(60),simulate(120));checks.push('Identical fixed-tick enemy, projectile and combat state under 30/60/120 Hz rendering');
const report={passed:true,worlds:100,shoreMasks:256,checks,limitations:['Grid-based player movement remains an adaptation, not the original subpixel controller','Enemy damage, bounded patrols, spawn placement, recovery and safety zones are prototype rules','Finite seed samples and headless tests do not establish human combat preference']};writeFileSync(new URL('./combat-results.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log(report);

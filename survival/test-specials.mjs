import assert from 'node:assert/strict';
import {createRun,step,choose} from './engine.mjs';
import {collectSpecial,tickSpecials,REFILL_TICKS,SPECIALS} from './specials.mjs';
import {makeEnemy} from '../island/monsters.mjs';
import {fits} from '../island/physics.mjs';
const layouts=new Set();
for(let i=0;i<250;i++){
 const a=createRun('groves-'+i),b=createRun('groves-'+i);assert.deepEqual(a.w,b.w);assert.deepEqual(a.specials,b.specials);layouts.add(JSON.stringify(a.w.specialSites));
 const sites=a.specials.sites;assert.equal(sites.length,6);assert.equal(new Set(sites.map(p=>p.kind)).size,5);assert.equal(sites[0].kind,'treasure');assert(Math.hypot(sites[0].x-20,sites[0].y-16)<5);
 for(const p of sites){assert(fits(a.w,a.s,p.x,p.y));for(const q of sites)if(q!==p)assert(Math.hypot(q.x-p.x,q.y-p.y)>3);}
 // Every grove joins the connected walkable trail, with no stranded path tile.
 const tiles=a.w.areas.world.tiles,seen=new Set(['20,16']),queue=[[20,16]];while(queue.length){const [x,y]=queue.shift();for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,key=nx+','+ny;if(seen.has(key)||!['path','paving'].includes(tiles[ny]?.[nx]))continue;seen.add(key);queue.push([nx,ny]);}}
 for(const p of sites)assert(seen.has(p.x+','+p.y));for(let y=0;y<32;y++)for(let x=0;x<40;x++)if(['path','paving'].includes(tiles[y][x]))assert(seen.has(x+','+y));
}
assert(layouts.size>240);
const prepare=kind=>{const r=createRun('reward-test'),p=r.specials.sites.find(p=>p.kind===kind);r.s.x=p.x;r.s.y=p.y;r.spawnIn=1e8;return [r,p];};
let [r,p]=prepare('treasure');assert(collectSpecial(r,p));assert.equal(r.s.xp,6);assert.equal(r.s.rupees,30);assert(!collectSpecial(r,p));r.tick=p.readyAt-1;assert(!collectSpecial(r,p));r.tick++;assert(collectSpecial(r,p));assert.equal(r.specials.collected,2);assert.equal(r.s.xp,12);assert.equal(p.readyAt,r.tick+REFILL_TICKS);
[r,p]=prepare('heart');assert(!collectSpecial(r,p));assert.equal(p.uses,0);r.s.health=5;assert(collectSpecial(r,p));assert.equal(r.s.health,9);assert(!collectSpecial(r,p));
[r,p]=prepare('treasure');r.s.health=0;assert(!collectSpecial(r,p));r.s.health=12;r.p.height=6;assert(!collectSpecial(r,p));r.p.height=0;r.status='upgrade';assert(!collectSpecial(r,p));
[r,p]=prepare('vacuum');r.s.pickups=[{id:'mature',kind:'rupee',area:'world',age:24,x:5,y:5},{id:'death-delay',kind:'rupee',area:'world',age:-30,x:6,y:6}];assert(collectSpecial(r,p));assert.equal(r.s.xp,2);const before=Math.hypot(r.s.x-5,r.s.y-5);tickSpecials(r);assert(Math.hypot(r.s.x-r.s.pickups[0].x,r.s.y-r.s.pickups[0].y)<before);assert.equal(r.s.pickups[1].x,6);r.tick=r.specials.vacuumUntil;const pos=structuredClone(r.s.pickups);tickSpecials(r);assert.deepEqual(r.s.pickups,pos);
[r,p]=prepare('frenzy');r.timers.bow=70;assert(collectSpecial(r,p));assert.equal(r.timers.bow,0);assert.equal(r.specials.frenzyUntil,720);r.timers.bow=10;step(r);assert.equal(r.timers.bow,8);r.tick=719;r.timers.bow=10;step(r);assert.equal(r.timers.bow,9);r.status='upgrade';const frozen=structuredClone(r.specials);for(let i=0;i<100;i++)step(r);assert.deepEqual(r.specials,frozen);assert.equal(r.tick,720);
[r,p]=prepare('nova');assert(!collectSpecial(r,p));const enemy=(id,x,y,elite=false)=>makeEnemy({id,kind:elite?'moblin-king':'gel',x,y,hp:elite?22:2,elite,area:'world',seed:1,arena:{x:1,y:1,w:38,h:30}});const foe=enemy('near',p.x+1,p.y),boss=enemy('boss',p.x+2,p.y,true),far=enemy('far',p.x>20?3:36,p.y);r.c.enemies=[foe,boss,far];r.c.projectiles=[{x:p.x,y:p.y,dx:0,dy:0,life:30}];assert(collectSpecial(r,p));assert.equal(foe.hp,0);assert.equal(boss.hp,18);assert.equal(far.hp,2);assert.equal(r.c.projectiles.length,0);assert.equal(r.s.pickups.length,1);assert.equal(r.c.events.filter(e=>e.kind==='defeat').length,1);assert.equal(r.s.pickups[0].age,-44);step(r);assert.equal(r.kills,1);step(r);assert.equal(r.kills,1);
// Real movement, automatic collection and normal upgrade delivery.
r=createRun('walk-to-cache');r.spawnIn=1e8;p=r.specials.sites[0];for(let i=0;i<240&&r.status==='playing';i++)step(r,{left:r.s.x>p.x+.12,right:r.s.x<p.x-.12,up:r.s.y>p.y+.12,down:r.s.y<p.y-.12});assert.equal(p.uses,1);assert.equal(r.status,'upgrade');assert.equal(r.level,2);assert(choose(r,r.offers[0]));assert.equal(createRun('walk-to-cache').specials.collected,0);
console.log('PASS: 250 seeded layouts, connected paths, spaced reachable groves, all five rewards, duplicate/expiry/pause guards, delayed drops, champion damage, real walk-to-cache and upgrade delivery');

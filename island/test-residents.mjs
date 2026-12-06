import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate} from './generate.mjs';
import {initial,interact,restoreSave,validSave} from './model.mjs';
import {fits,controller,advance,objects} from './physics.mjs';
import {CAST,residentPath,residentObjects,tickResidents,talkResident,advanceConversation,closeConversation,initResidents} from './residents.mjs';
const checks=[];let stops=0,walkTicks=0;
for(let i=0;i<100;i++){
 const seed=i?'village-check-'+i:'lantern-valley',w=generate(seed),s=initial(w);
 assert.equal(w.residents.length,8);assert.equal(new Set(w.residents.map(n=>n.id)).size,8);
 assert.deepEqual(w.residents,generate(seed).residents,'same seed creates same residents and routes');
 for(const n of w.residents){const v=w.villages.find(v=>v.id===n.routeVillage),state={...s,area:n.area};assert(w.areas[n.home],'home exists');
  for(const p of n.stations){stops++;assert(fits(w,state,p.x,p.y),'station has real collision clearance');assert(v.graph[p.x+','+p.y]);assert(residentPath(v,n.stations[0].x+','+n.stations[0].y,p.x+','+p.y));
   if(n.area==='world'){assert.equal(w.areas.world.biomes[p.y][p.x],n.village);assert(!w.areas.world.objects.some(o=>o.to&&o.doorX===p.x&&p.y>=o.doorY&&p.y<=o.doorY+2),'no doorway stopping');}
  }
 }
 assert.equal(w.areas.world.objects.filter(o=>o.kind==='herbs').length,2,'both gardens have visible plants');
 // Long runs on ten layouts test real traversal, separation, and progress.
 if(i<10){Object.assign(s,{area:'shrine',x:5,y:6});for(let t=0;t<7200;t++){tickResidents(w,s);walkTicks++;for(const area of ['world','inn','animal-house']){const ns=residentObjects(w,s,area);for(let j=0;j<ns.length;j++){assert(fits(w,{...s,area},ns[j].x,ns[j].y),'walk stays on passable terrain');for(let k=j+1;k<ns.length;k++)assert(Math.hypot(ns[j].x-ns[k].x,ns[j].y-ns[k].y)>=.65,'residents do not overlap');}}}
  for(const n of Object.values(s.villageLife.actors))assert(n.visits>=3,'routine reaches multiple destinations');
 }
}
checks.push('100 deterministic layouts: 8 identities, real homes, reachable activity stops, two visible herb gardens, no blocked thresholds');
checks.push('Ten two-minute simulations: residents stay on walkable ground, remain separated, and visit multiple places');
const w=generate('lantern-valley'),s=initial(w);Object.assign(s,{area:'shrine',x:5,y:6});for(let t=0;t<347;t++)tickResidents(w,s);
const loaded=restoreSave(w,JSON.parse(JSON.stringify(s)));assert(loaded);for(let t=0;t<300;t++){tickResidents(w,s);tickResidents(w,loaded);}assert.deepEqual(s.villageLife,loaded.villageLife,'reload continues the same simulation');
const legacy=initial(w);delete legacy.villageLife;delete legacy.conversation;const migrated=restoreSave(w,legacy);assert.equal(Object.keys(migrated.villageLife.actors).length,8);assert(validSave(w,migrated));
const corrupt=structuredClone(s);corrupt.villageLife.actors.nell.node='999,999';corrupt.villageLife.actors.ivo.progress=Infinity;corrupt.villageLife.errand='paid-a-billion';const repaired=restoreSave(w,corrupt);assert(repaired);assert.equal(repaired.villageLife.errand,'none');assert.notEqual(repaired.villageLife.actors.nell.node,'999,999');
checks.push('Fractional routes survive reload deterministically; old saves acquire residents; corrupt optional resident state is repaired');
function approach(state,id){const n=residentObjects(w,state,w.residents.find(n=>n.id===id).area).find(n=>n.residentId===id);state.area=n.area;const candidates=[{x:n.x,y:n.y+1,f:'up'},{x:n.x,y:n.y-1,f:'down'},{x:n.x+1,y:n.y,f:'left'},{x:n.x-1,y:n.y,f:'right'}];const p=candidates.find(p=>fits(w,state,p.x,p.y));assert(p);Object.assign(state,p,{facing:p.f});return n;}
const q=initial(w);approach(q,'ada');assert.equal(interact(w,q),'talk');assert.equal(q.conversation.resident,'ada');
const paused=structuredClone(q.villageLife),player={x:q.x,y:q.y};const p=controller(q);for(let i=0;i<120;i++){tickResidents(w,q);advance(w,q,p,{down:true});}assert.deepEqual(q.villageLife,paused);assert.deepEqual({x:q.x,y:q.y},player);
closeConversation(w,q);assert.equal(q.villageLife.errand,'none','cancel does not accept the parcel');
function finish(id){approach(q,id);assert(talkResident(w,q,id));const state=JSON.parse(JSON.stringify(q));const copy=restoreSave(w,state);assert(!copy.conversation,'reload dismisses stale conversation');assert.equal(copy.villageLife.errand,q.villageLife.errand,'unacknowledged effects are not committed');while(q.conversation)advanceConversation(w,q);}
finish('nell');assert.equal(q.villageLife.errand,'none','out-of-order gardener visit grants nothing');
finish('ada');assert.equal(q.villageLife.errand,'carrying');q.health=2;finish('ada');assert.equal(q.health,q.maxHealth);assert.equal(q.rupees,0);
finish('nell');assert.equal(q.villageLife.errand,'delivered');assert.equal(q.rupees,0,'delivery and reward are separate states');
finish('ada');assert.equal(q.villageLife.errand,'thanked');assert.equal(q.rupees,20);finish('ada');finish('nell');assert.equal(q.rupees,20,'thanks reward is granted once');
for(let i=0;i<500;i++)tickResidents(w,q);assert(q.villageLife.tick>paused.tick,'routine resumes after dialogue');
checks.push('Real model interaction faces and pauses residents/player; cancel, reload, skipped steps, healing, delivery and exactly-once reward pass');
for(const [flag,value,phrase]of [['abilities',['feather'],'feather'],['abilities',['feather','flippers'],'Flippers'],['seals',[0],'relic'],['won',true,'bell']]){q[flag]=value;approach(q,'pip');talkResident(w,q,'pip');assert(q.conversation.pages[0].toLowerCase().includes(phrase.toLowerCase()));closeConversation(w,q);}
Object.assign(q,{area:'shrine',x:5,y:6});for(let t=0;t<1800;t++)tickResidents(w,q);for(const n of w.residents.filter(n=>!n.indoor)){const actor=q.villageLife.actors[n.id];assert(['celebrate','walk','yield'].includes(actor.activity));assert([0,n.celebration].includes(actor.station),'homecoming changes destinations');}
const saved=restoreSave(w,JSON.parse(JSON.stringify(q)));assert.equal(saved.villageLife.errand,'thanked');assert.equal(saved.won,true);assert.equal(saved.villageLife.met.length,q.villageLife.met.length);
checks.push('Feather, flippers, relic and homecoming change dialogue; homecoming changes routes and activity; relationship progress persists');
assert(objects(w,q,'world').filter(o=>o.type==='npc').every(o=>o.solid===false));assert(!w.encounters.some(e=>CAST.some(n=>e.id===n.id||e.kind===n.id)));
const result={passed:true,seeds:100,activityStops:stops,simulationTicks:walkTicks,checks};writeFileSync(new URL('./resident-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));

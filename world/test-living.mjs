import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate,DIRS,PRESETS} from './generate.mjs';
import {initial,step,tileAt,walkable,validateSave,stepDuration,objectsAt} from './game.mjs';
import {approach,pathTo,tour} from './route-tools.mjs';
const use=(w,s,o)=>approach(w,s,o).reduce((s,a)=>step(w,s,a),s),records=[];
for(let i=0;i<100;i++){
 const w=generate(i?'living-check-'+i:'lantern-valley'),s=initial(w),a=w.areas.world;
 assert.equal(w.habitats.length,3);assert.equal(new Set(a.biomes.flat()).size,5);for(const type of ['forest','wetland','desert','meadow','coast'])assert(a.tiles.flatMap((row,y)=>row.map((t,x)=>t!=='water'&&a.biomes[y][x]===type)).filter(Boolean).length>=25,'Biome is only a token patch');
 for(const habitat of w.habitats){const chest=a.objects.find(o=>o.id===habitat.chest),restored={...s,seals:[habitat.region]};
  if(habitat.kind==='wetland'){
   assert.throws(()=>approach(w,s,chest),/No interaction route/,'Flooded reward is really gated');
   const equipped={...s,abilities:['waders']},collected=use(w,equipped,chest);assert(collected.opened.includes(chest.id));assert.equal(collected.homeward,2);
   assert.equal(tileAt(w,s,habitat.x,habitat.y),'shallows');assert.equal(tileAt(w,restored,habitat.x,habitat.y),'meadow');
  }
  if(habitat.kind==='desert'){assert.equal(tileAt(w,s,habitat.x,habitat.y),'drybed');assert.equal(tileAt(w,restored,habitat.x,habitat.y),'spring');assert(walkable(w,restored,habitat.x,habitat.y));}
  if(habitat.kind==='forest'){assert.equal(tileAt(w,s,habitat.x,habitat.y),'glade');assert.equal(tileAt(w,restored,habitat.x,habitat.y),'bloom');}
  const reward=use(w,restored,chest);assert(reward.opened.includes(chest.id));const repeat=use(w,reward,chest);assert.equal(repeat.homeward,reward.homeward,'No duplicate chest payout');assert(validateSave(w,JSON.parse(JSON.stringify(reward))));
 }
 const house=Object.values(w.areas).find(a=>a.role==='house'),chest=house.objects.find(o=>o.type==='chest');let gear=use(w,{...s,area:house.id,x:5,y:6},chest);assert(gear.abilities.includes('boots'));assert(stepDuration(w,{...gear,area:'world'})<stepDuration(w,s));
 const pot=house.objects.find(o=>o.type==='urn');gear=use(w,gear,pot);assert.equal(gear.carrying.id,pot.id);assert(gear.removed.includes(pot.id));assert(!objectsAt(w,gear,pot.x,pot.y).some(o=>o.id===pot.id));assert(validateSave(w,JSON.parse(JSON.stringify(gear))));gear=step(w,gear,'act');assert.equal(gear.carrying,null);assert.equal(gear.event,'throw');assert(gear.removed.includes(pot.id));
 for(const region of w.regions){const stone=a.objects.find(o=>o.type==='waystone'&&o.shrine===region.id),closed=use(w,s,stone);assert.equal(closed.event,'');const open=use(w,{...s,seals:[region.id]},stone),dest=w.landmarks.find(p=>p.id===stone.destination);assert.equal(open.event,'warp');assert.equal(open.x,dest.x);assert.equal(open.y,dest.y+1);assert.equal(open.homeward,0);}
 const charge={...s,homeward:2,area:house.id,x:5,y:6};const recalled=step(w,charge,'recall');assert.equal(recalled.homeward,1);assert.equal(recalled.area,'world');assert.equal(recalled.x,w.home.x);assert.equal(recalled.y,w.home.y+1);assert.equal(step(w,s,'recall').homeward,0);
 // A reachable patch teaches cutting without a new mandatory upgrade.
 let cut=false;for(let y=1;y<a.h-1&&!cut;y++)for(let x=1;x<a.w-1&&!cut;x++)if(a.tiles[y][x]==='tallgrass')for(const [facing,[dx,dy]]of Object.entries(DIRS)){if(!walkable(w,s,x-dx,y-dy)||!pathTo(w,s,x-dx,y-dy))continue;const before={...s,x:x-dx,y:y-dy,facing},after=step(w,before,'act');if(after.event!=='cut')continue;assert.equal(tileAt(w,after,x,y),'grass');assert.equal(after.cut.length,1);assert(validateSave(w,after));cut=true;break;}assert(cut,'No reachable grass-cutting opportunity');
 records.push({seed:w.seed,habitats:3,trees:a.objects.filter(o=>o.type==='tree').length});
}
for(const [preset,p]of Object.entries(PRESETS)){const world=generate(p.seed,preset),end=tour(world,initial(world),{houses:false,optional:false}).state;assert(end.won);assert.equal(end.abilities.length,0);assert.equal(end.opened.length,0);}
const w=generate(),s=initial(w),pet=w.areas.world.objects.find(o=>o.wildlife&&o.type==='cat');let noticed=false;for(const [dir,[dx,dy]]of Object.entries(DIRS)){const near={...s,x:pet.x-dx*3,y:pet.y-dy*3,steps:1};if(!walkable(w,near,near.x,near.y))continue;const after=step(w,near,dir);if(JSON.stringify(after.wildlife)!==JSON.stringify(near.wildlife))noticed=true;}assert(noticed,'Wildlife does not react');
for(const bad of [{...s,homeward:-1},{...s,abilities:['teleport-anywhere']},{...s,carrying:{id:'invented',area:'world',type:'urn'}},{...s,wildlife:{}}])assert(!validateSave(w,bad));
const result={passed:true,worlds:records.length,habitats:records.length*3,checks:['Every sampled world has all five biomes and three reachable restoration habitats','All five default worlds can be completed without optional chests or equipment','Wetland reward requires waders OR shrine restoration; both routes work','Desert springs fill and forest glades bloom without blocking required travel','Boots change outdoor pace; duplicate chests cannot grant rewards twice','Pots can be lifted, carried, thrown and saved without reappearing','Locked waystones refuse travel; restored ones return to a village for free','Homeward seeds consume exactly one charge and preserve progression','Reachable grass can be cut persistently; wildlife reacts to approach','Invalid new inventory/carry/wildlife save state is rejected'],limitations:['Finite samples, not all possible seeds','Biome ecology is an authored adventure grammar, not a climate simulation','Human reward value and naturalness still need playtesting']};writeFileSync(new URL('./living-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);

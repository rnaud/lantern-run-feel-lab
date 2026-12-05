import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate,PRESETS,DIRS} from './generate.mjs';
import {initial,step,walkable} from './game.mjs';
import {describeWorld} from './metrics.mjs';
import {approach} from './route-tools.mjs';
const records=[],kinds={},towns={},landmasses=new Set(),structural=new Set(),branches=new Set(),axes=new Set(),layouts=new Set();let maxAttempt=0;
for(let i=0;i<1000;i++){
 const seed='range-'+i,w=generate(seed),a=w.areas.world,m=describeWorld(w);records.push({seed,...m});kinds[m.kind]=(kinds[m.kind]||0)+1;towns[m.villages]=(towns[m.villages]||0)+1;landmasses.add(m.landmasses);axes.add(w.spec.axis);branches.add(m.sideRooms);maxAttempt=Math.max(maxAttempt,w.spec.attempt);
 // Pairwise Manhattan distances survive rotation/reflection/translation.
 // This catches simply rotating or relocating the same landmark arrangement.
 structural.add(JSON.stringify([m.villages,m.landmarkDistances]));
 assert(m.nearShrineDistance>=18&&m.nearShrineDistance<=36,seed+' teaching shrine distance');assert(m.frontierDistance>=m.nearShrineDistance+14,seed+' frontier relationship');assert(m.nearShrineWalk<=65&&m.frontierWalk>=m.nearShrineWalk+8,seed+' actual traversal distances');
 for(const [i,p]of w.landmarks.entries())for(const q of w.landmarks.slice(i+1))assert(Math.abs(p.x-q.x)>=16||Math.abs(p.y-q.y)>=15,seed+' overlapping sites');
 for(const t of w.landmarks.filter(p=>p.kind==='village'))assert(w.landmarks.some(p=>p.kind==='shrine'&&p.index===t.nearbyShrine));
 for(const d of w.dungeons){layouts.add(JSON.stringify(d.layout));assert(d.areas.length>=5&&d.areas.length<=7);for(const side of d.areas.filter(a=>a.role==='alcove')){assert.equal(side.links.length,1);assert(['entry','crossing'].includes(w.areas[side.links[0].to].role));}}
 if(i<100){
  // The optional water reward must actually require its bridge, not be
  // obtainable from the outer bank because a chest sits on the water's edge.
  for(const d of w.dungeons){const room=d.areas.find(a=>a.role==='crossing'),s={...initial(w),area:room.id,x:2,y:4},chest=room.objects.find(o=>o.type==='chest');assert.throws(()=>approach(w,s,chest),/No interaction route/);let ns=s;for(const action of approach(w,ns,room.objects.find(o=>o.type==='lever')))ns=step(w,ns,action);for(const action of approach(w,ns,chest))ns=step(w,ns,action);assert(ns.opened.includes(chest.id));}
  const other=generate(seed,Object.keys(PRESETS)[i%5]);assert.deepEqual([a.tiles,w.landmarks,w.routes],[other.areas.world.tiles,other.landmarks,other.routes],'Same seed means same geography across demo entry points');
 }
}
assert.equal(Object.keys(kinds).length,4);assert.deepEqual(Object.keys(towns),['2','3','4']);assert.equal(axes.size,2);assert(landmasses.has(1)&&landmasses.has(2)&&landmasses.has(4));assert(structural.size>990,'Worlds collapse to repeated landmark geometry');assert(branches.has(0)&&branches.has(6));assert(layouts.size>=30);
const range=field=>({min:Math.min(...records.map(r=>r[field])),max:Math.max(...records.map(r=>r[field]))});
const result={passed:true,seeds:records.length,kinds,villages:towns,distinctRelativeLayouts:structural.size,distinctDungeonMaps:layouts.size,landmasses:[...landmasses].sort(),maxPlacementAttempt:maxAttempt,ranges:Object.fromEntries(['waterPercent','trees','roadTiles','nearShrineDistance','frontierDistance','nearShrineWalk','frontierWalk','shrineRooms','sideRooms','alternateRoutes'].map(k=>[k,range(k)])),checks:['Relative landmark arrangement differs, even after ignoring rotation and translation','Near-home and frontier relationships hold; footprints never overlap','All four geographic characters, both channel directions, and two to four villages occur','Same seed has the same geography across all demo entry points','Optional dungeon branches cannot bypass gates','300 optional water rewards require activating the bridge'],limitations:['Finite sample, not proof for every seed','Metrics describe variation; they do not grade fun or visual composition','Fixed three-relic mission and a small building/puzzle vocabulary remain']};
writeFileSync(new URL('./diversity-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');writeFileSync(new URL('./seeds/range-sample.json',import.meta.url),JSON.stringify(records.filter((_,i)=>i%10===0),null,2)+'\n');console.log(result);

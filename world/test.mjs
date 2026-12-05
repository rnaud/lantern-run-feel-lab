import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {generate,PRESETS,DIRS,occupants} from './generate.mjs';
import {initial,step,walkable,validateSave,solved} from './game.mjs';
import {tour,solveStone} from './route-tools.mjs';
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const geometries=new Set(),layouts=new Set(),checks=[],records=[];
function reachable(w,s){const a=w.areas.world,blocked=new Set();for(const o of a.objects)if(o.solid!==false)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)blocked.add(`${x},${y}`);const q=[[s.x,s.y]],seen=new Set(q.map(p=>p.join(',')));for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy]of Object.values(DIRS)){const nx=x+dx,ny=y+dy,k=`${nx},${ny}`,t=a.tiles[ny]?.[nx];if(t&&!['water','shallows','cliff','foundation','wall'].includes(t)&&!blocked.has(k)&&!seen.has(k)){seen.add(k);q.push([nx,ny]);}}}return seen;}
for(const preset of Object.keys(PRESETS))for(let i=0;i<50;i++){
 const seed=i===0?PRESETS[preset].seed:`${preset}-world-check-${i}`,w=generate(seed,preset),s=initial(w),a=w.areas.world;
 assert.equal(digest(w),digest(generate(seed,preset)),'Determinism');geometries.add(digest([a.tiles,a.objects.map(o=>[o.type,o.x,o.y]) ]));
 assert.equal(w.landmarks.filter(p=>p.kind==='village').length,w.spec.townCount);assert.equal(w.dungeons.length,3);assert.equal(Object.keys(w.areas).length,1+w.spec.townCount*2+w.dungeons.reduce((n,d)=>n+d.areas.length,0));assert(walkable(w,s,s.x,s.y));assert(!a.tiles.flat().includes('wall'));
 const seen=reachable(w,s);for(const o of a.objects.filter(o=>o.to))assert(seen.has(`${o.doorX},${o.doorY+1}`),`Unreachable ${preset}/${seed} ${o.id}`);
 for(const d of w.dungeons){layouts.add(digest(d.layout));for(const room of d.areas){for(const l of room.links.filter(l=>l.to!=='world')){const back=w.areas[l.to].links.find(b=>b.to===room.id);assert(back,`Missing reciprocal link ${room.id}`);assert(w.areas[l.to].tiles[l.spawn[1]]?.[l.spawn[0]]==='floor');}if(room.role==='lamps')assert.equal(room.required.length,2);}}
 const t=tour(w,s);assert(t.state.won);assert.deepEqual([...t.state.seals].sort(),[0,1,2]);assert.equal(t.state.lit.length,6);assert.equal(t.state.solved.length,3);assert.equal(t.state.levers.length,3);assert.equal(t.state.opened.length,4+w.dungeons.reduce((n,d)=>n+d.areas.filter(a=>a.role==='alcove').length,0));assert.equal(t.state.area,'world');assert(validateSave(w,JSON.parse(JSON.stringify(t.state))));
 if(i===0)records.push({preset,seed,actions:t.actions.length,landmarks:w.landmarks.map(p=>({name:p.name,x:p.x,y:p.y})),visitedInteriors:t.state.visited.length-1});
}
checks.push('250 generated worlds: deterministic terrain, settlement placement and dungeon layouts; all generated building entrances reachable from spawn','Every dungeon connection reciprocal with clear destination aprons; no per-screen outdoor wall frame','250 complete state-aware tours through houses, both required puzzle types, optional bridges/chests, all three rewards, return shortcuts and home bell');
assert.equal(geometries.size,250);assert(layouts.size>=30); // Spine plus zero to two optional branches.
const w=generate(),s=initial(w),a=w.dungeons[0].areas.find(a=>a.stone);let stuck={...s,area:a.id,x:2,y:1,stones:{...s.stones,[a.id]:{x:1,y:1}}};stuck=step(w,stuck,'reset');assert.deepEqual(stuck.stones[a.id],{x:a.stone.x,y:a.stone.y});for(const action of solveStone(w,stuck))stuck=step(w,stuck,action);assert(solved(a,stuck));
for(const area of w.dungeons.flatMap(d=>d.areas).filter(a=>a.role==='lamps'||a.role==='stone')){const blocked=area.links.find(l=>l.locked);assert(!walkable(w,{...s,area:area.id},blocked.x,blocked.y));}
const won=tour(w,s).state;assert.equal(step(w,won,'act').seals.length,3);const repeat=step(w,won,'act');assert(repeat.won);assert.equal(new Set(repeat.opened).size,repeat.opened.length);
for(const bad of [null,{}, {...won,version:'old'}, {...won,x:-1},{...won,area:'missing'},{...won,stones:{}},{...won,seals:[0,0,1]},{...won,steps:NaN},{...won,lit:[{}]}])assert(!validateSave(w,bad));
checks.push('250 distinct world geometries and varied dungeon paths and optional branches','Locked exit negative checks, trapped-stone reset followed by a real solution, reward deduplication and completed save round-trip','Malformed and incompatible saves rejected');
const result={passed:true,worlds:250,distinctGeometries:geometries.size,distinctDungeonPaths:layouts.size,checks,presets:records,limitations:['Finite sampled seeds, not a proof for all seeds','Automated completion establishes a route, not newcomer readability or fun','Three shrines share two required puzzle families; this is a small adventure grammar, not unlimited authored-level variety']};writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));

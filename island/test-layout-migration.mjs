import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate,COLS,ROWS,W,H} from './generate.mjs';
import {initial,restoreSave,validSave} from './model.mjs';
import {grantReward} from './interactions.mjs';
assert.deepEqual([COLS,ROWS,W,H],[16,16,160,128]);
let migrated=0,mappedTreasures=0;
for(let i=0;i<100;i++){
 const seed='layout-migration-'+i,previous=generate(seed,{layout:1}),w=generate(seed),s=initial(previous);
 assert.deepEqual([previous.cols,previous.rows,previous.w,previous.h],[12,8,120,64]);
 assert.equal(w.layoutVersion,2);assert.equal(w.cells.length,256);assert.equal(w.regions.reduce((n,r)=>n+r.w*r.h,0),160*128);
 assert(w.areas.world.tiles.every(r=>r.length===160));assert.equal(w.areas.world.tiles.length,128);
 assert.equal(new Set(w.areas.world.objects.map(o=>o.id)).size,w.areas.world.objects.length,'stable unique objects');
 for(const r of w.regions)assert(r.x+r.w<=160&&r.y+r.h<=128);
 // Represent an actual old save: no layout marker, completed errand, owned
 // dungeon equipment, a claimed surface purse, and a pending feather reveal.
 delete s.layoutVersion;s.villageLife.errand='thanked';s.villageLife.met=['ada','nell'];s.seals=[0];s.solved=['shrine'];s.won=true;
 const purse=previous.areas.world.objects.find(o=>o.type==='chest'&&o.reward==='rupees');
 for(const o of [previous.areas.tail.objects.find(o=>o.type==='chest'),...(purse?[purse]:[])]){grantReward(previous,s,o);s.reward=null;}
 grantReward(previous,s,previous.feather);s.reward.tick=22;
 const oldEnemy=previous.encounters.find(e=>!e.area),oldBush=previous.areas.world.objects.find(o=>o.type==='bush');
 if(oldEnemy)s.defeated.push(oldEnemy.id);if(oldBush)s.removed.push(oldBush.id);s.removed.push('tail-practice');s.seen=[0,95];s.cut=['world:3,5'];s.dug=['world:4,5'];
 const snapshot=structuredClone(s),next=restoreSave(w,s);assert(next);assert(validSave(w,next));assert.deepEqual(s,snapshot,'migration does not mutate original backup');
 assert.equal(next.layoutVersion,2);assert.deepEqual(next.layoutMigration,{from:1,to:2});assert.equal(next.area,'world');assert.deepEqual([next.x,next.y],[w.start.x,w.start.y]);
 assert.equal(next.rupees,s.rupees);assert.deepEqual(next.equipment,s.equipment);assert.deepEqual(next.abilities,s.abilities);assert.deepEqual(next.seals,s.seals);assert.deepEqual(next.solved,s.solved);assert.equal(next.won,true);
 assert.equal(next.villageLife.errand,'thanked');assert.deepEqual(next.villageLife.met,['ada','nell']);assert(next.opened.includes(w.feather.id));assert(next.opened.includes('tail-reward'));
 if(purse){const biome=previous.areas.world.biomes[purse.y][purse.x],target=w.areas.world.objects.find(o=>o.type==='chest'&&o.reward==='rupees'&&w.areas.world.biomes[o.y][o.x]===biome);if(target){assert(next.opened.includes(target.id));mappedTreasures++;}}
 assert.deepEqual(next.seen,[]);assert.deepEqual(next.cut,[]);assert.deepEqual(next.dug,[]);assert(next.removed.includes('tail-practice'));if(oldEnemy)assert(!next.defeated.includes(oldEnemy.id));
 assert.equal(next.reward.source,w.feather.id);assert.equal(next.reward.tick,22);assert.deepEqual([next.reward.x,next.reward.y],[w.start.x,w.start.y]);
 const again=restoreSave(w,structuredClone(next));assert.deepEqual(again,next,'migration is idempotent');next.reward=null;assert.equal(grantReward(w,next,w.feather),false,'claimed feather cannot be granted twice');
 const indoor={...snapshot,area:'inn',x:5,y:6,reward:null},inside=restoreSave(w,indoor);assert(inside);assert.equal(inside.area,'inn','unchanged interiors support explicit resume');
 migrated++;
}
const result={passed:true,world:{screens:[16,16],tiles:[160,128],count:256},oldWorld:{screens:[12,8],count:96},migratedSeeds:migrated,mappedSurfaceTreasures:mappedTreasures,checks:['dimensions and unique object IDs','campaign, inventory and relationship preservation','semantic treasure mapping','pending reward migration without duplication','old geography discovery reset','idempotent restoration','unchanged interior resume']};
writeFileSync(new URL('./layout-migration-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);

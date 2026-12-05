import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';
import {generate} from './generate.mjs';import {initial,interact,restoreSave,validSave} from './model.mjs';import {controller,advance,walkable} from './physics.mjs';import {createCombat,startSword,tickCombat} from './combat.mjs';import {spawnDrop} from './interactions.mjs';import {pathTo} from './route-tools.mjs';import {visualPlan} from './visual-rules.mjs';
const checks=[];
function fixture(seed='interaction-fixture'){const w=generate(seed),s=initial(w);w.areas.world.tiles=w.areas.world.tiles.map(r=>r.map(()=>'grass'));w.areas.world.objects=[];w.safeZones=[];w.encounters=[];s.x=10;s.y=10;s.facing='right';return {w,s,p:controller(s),c:createCombat(w,s)};}
function swing(w,s,c){assert(startSword(s,c));for(let i=0;i<14;i++)tickCombat(w,s,c);}
for(const [dir,[dx,dy]]of Object.entries({right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]})){
 const {w,s,p,c}=fixture();s.facing=dir;const bush={id:'plant',type:'bush',x:10+dx,y:10+dy,w:1,h:1,cuttable:true};w.areas.world.objects.push(bush);assert(!walkable(w,s,bush.x,bush.y));swing(w,s,c);assert(s.removed.includes('plant'),dir);assert(walkable(w,s,bush.x,bush.y));assert(c.effects.some(e=>e.kind==='leaves'));swing(w,s,c);assert.equal(s.removed.filter(id=>id==='plant').length,1);assert(validSave(w,s));assert(restoreSave(w,JSON.parse(JSON.stringify(s))).removed.includes('plant'));
}
checks.push('Bushes cut in four directions, emit timed leaves, become walkable, stay removed after reload and cannot drop twice');
{
 const {w,s,c}=fixture();w.areas.world.objects.push({id:'rock',type:'rock',x:11,y:10,w:1,h:1},{id:'npc',type:'keeper',x:10,y:11,w:1,h:1});swing(w,s,c);assert(!s.removed.length);assert(!walkable(w,s,11,10));s.facing='down';swing(w,s,c);assert(!s.removed.length);
}
checks.push('Sword cannot destroy permanent rocks or friendly NPCs');
for(const kind of ['feather','heart']){
 const {w,s,p,c}=fixture();const chest={id:'chest',type:'chest',reward:kind,x:10,y:9,w:1,h:1};w.areas.world.objects=[chest];s.facing='up';assert.equal(interact(w,s),'chest');assert.equal(s.reward.kind,kind);const position=[s.x,s.y];
 for(let i=0;i<38;i++){advance(w,s,p,{right:true},c);tickCombat(w,s,c);}assert.deepEqual([s.x,s.y],position);assert(!startSword(s,c));assert.equal(s.reward.tick,38);const saved=restoreSave(w,JSON.parse(JSON.stringify(s)));assert(saved);assert.equal(saved.reward.kind,kind);assert.equal(saved.opened.length,1);interact(w,saved);assert.equal(saved.reward,null);interact(w,saved);assert.equal(saved.opened.length,1);assert(!saved.message.includes('empty'));assert.equal(saved.maxHealth,kind==='heart'?8:6);assert.equal(saved.abilities.filter(a=>a==='feather').length,kind==='feather'?1:0);
}
checks.push('Chest grants exactly once, shows a persistent item sequence, locks actions during acknowledgment and survives reload without a lost or duplicated reward');
{
 const {w,s,c}=fixture();w.encounters=[{id:'victim',x:11,y:10,kind:'octorok',seed:0,role:'sentry',arena:{x:8,y:8,w:8,h:8}}];const fight=createCombat(w,s);swing(w,s,fight);assert(s.defeated.includes('victim'));assert.equal(fight.enemies[0].hp,0);const effect=fight.effects.find(e=>e.kind==='death');assert(effect&&effect.life>0);const oldHealth=s.health;for(let i=0;i<44;i++)tickCombat(w,s,fight);assert(!fight.effects.some(e=>e.kind==='death'));assert.equal(s.health,oldHealth);assert.equal(createCombat(w,s).enemies.length,0);
}
checks.push('Fatal hit retains a 44-tick recoil/poof sequence; dying enemies stop attacking and never respawn from the saved defeat');
{
 const {w,s,c}=fixture();s.health=2;let id;for(let i=0;i<100&&!s.pickups.length;i++){id='loot-'+i;spawnDrop(w,s,id,s.x,s.y,'enemy',44);}assert(s.pickups.length);spawnDrop(w,s,id,s.x,s.y,'enemy',44);assert.equal(s.pickups.length,1);const saved=restoreSave(w,JSON.parse(JSON.stringify(s)));assert(saved);for(let i=0;i<67;i++)tickCombat(w,saved,c);assert.equal(saved.health,2);tickCombat(w,saved,c);assert.equal(saved.health,4);assert.equal(saved.pickups.length,0);
}
checks.push('Pending loot persists through reload, appears after defeat, bounces before collection and changes health once');
let bushes=0,aridTiles=0;
for(let n=0;n<200;n++){
 const w=generate('placement-'+n),s=initial(w),a=w.areas.world,v=visualPlan(a,w.spec.phase);const plants=a.objects.filter(o=>o.type==='bush');bushes+=plants.length;s.removed=plants.map(o=>o.id);assert.equal(pathTo(w,s,w.areas.shrine.outside.x,w.areas.shrine.outside.y),null,'Cutting every bush cannot bypass the feather gate');
 for(const chest of a.objects.filter(o=>o.type==='chest'))assert(['feather','heart'].includes(chest.reward));
 for(const o of v.decorations)assert.notEqual(o.type,'bush','Permanent walls never masquerade as cuttable plants');
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(v.area.tiles[y][x]==='sand'){aridTiles++;assert(['desert','coast'].includes(a.biomes[y][x]));}
 const owned=new Set(w.routes.flatMap(r=>r.cells.map(([x,y])=>x+','+y)));for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(a.tiles[y][x]==='path')assert(owned.has(x+','+y)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>['path','paving','bridge','pit','stairs'].includes(a.tiles[y+dy]?.[x+dx])),'Every path tile has a continuation');
}
assert(bushes>0&&aridTiles>0);checks.push('200 seeds: no isolated path tiles, sand confined to its assigned biome, every chest assigned a reward, and all bush cuts preserve the prerequisite gate');
{
 const w=generate('migration-fixture'),old=initial(w),bush=w.areas.world.objects.find(o=>o.type==='bush');old.x=bush.x;old.y=bush.y;delete old.interactionVersion;delete old.reward;delete old.pickups;delete old.rupees;old.abilities=['feather'];old.opened=[w.feather.id];const restored=restoreSave(w,old);assert(restored);assert(restored.removed.includes(bush.id));assert.deepEqual(restored.abilities,['feather']);assert.deepEqual(restored.opened,[w.feather.id]);
}
checks.push('Older saves keep progress when a newly introduced bush overlaps the saved standing spot');
const result={passed:true,checks,seeds:200,bushes,aridTiles,limits:['Model traces verify contracts; the browser test separately checks rendered effects and real inputs','Drop balancing and persistent cuts adapt the original rules to this prototype']};writeFileSync(new URL('./interaction-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);

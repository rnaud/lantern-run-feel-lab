import {generate} from './generate.mjs?v=world16-1';

// Geometry has changed, but the campaign has not. Reconstruct the old layout
// to identify earned treasures by meaning, never by a coincidentally reused ID.
export function migrateLayout(w,old){
 if(w.layoutVersion!==2||(old.layoutVersion??1)>=2)return old;
 const previous=generate(w.seed,{layout:1}),s=structuredClone(old),world=w.areas.world;
 const currentChests=Object.values(w.areas).flatMap(a=>a.objects.filter(o=>o.type==='chest'));
 const chestId=id=>{
  if(id===previous.feather.id)return w.feather.id;
  const o=previous.areas.world.objects.find(o=>o.id===id&&o.type==='chest');
  if(!o)return currentChests.find(o=>o.id===id)?.id;
  const biome=previous.areas.world.biomes[o.y]?.[o.x];
  return world.objects.find(n=>n.type==='chest'&&n.reward===o.reward&&world.biomes[n.y]?.[n.x]===biome)?.id;
 };
 s.opened=[...new Set((s.opened||[]).map(chestId).filter(Boolean))];
 // Unchanged dungeon rooms retain their solved/cleared state. Surface grass,
 // enemies and discovery belong to the new geography and begin unexplored.
 const interiorObjects=new Set(Object.values(w.areas).filter(a=>a.id!=='world').flatMap(a=>a.objects.map(o=>o.id)));
 s.removed=(s.removed||[]).filter(id=>interiorObjects.has(id));
 for(const k of ['cut','dug'])s[k]=(s[k]||[]).filter(id=>!id.startsWith('world:'));
 s.defeated=(s.defeated||[]).filter(id=>w.encounters.some(e=>e.id===id&&e.area&&e.area!=='world'));
 s.pickups=(s.pickups||[]).filter(p=>p.area!=='world'&&w.areas[p.area]);
 s.visited=(s.visited||[]).filter(id=>w.areas[id]);s.seen=[];s.wildlife={};
 if(s.villageLife)s.villageLife.actors={};
 s.conversation=null;s.carrying=null;s.swimming=false;
 if(s.area==='world'||!w.areas[s.area])Object.assign(s,{area:'world',...w.start,facing:'down'});
 if(!s.visited.includes(s.area))s.visited.push(s.area);
 if(s.reward)s.reward={...s.reward,source:chestId(s.reward.source)||s.reward.source,area:s.area,x:s.x,y:s.y};
 s.layoutVersion=2;s.layoutMigration={from:1,to:2};
 s.message='The island has grown to 256 screens. Your equipment, treasures and relationships are kept; the new overworld is ready to explore.';
 return s;
}

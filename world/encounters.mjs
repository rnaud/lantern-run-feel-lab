// Seeded encounters decorate the existing world; they never move roads or gates.
import {rng} from './seed.mjs?v=combat-5';
export function seedEncounters(w){
 const a=w.areas.world,r=rng(w.seed+':encounters'),ground=new Set(['grass','meadow','lush','tallgrass','sand','glade','drybed']);
 const open=(x,y)=>ground.has(a.tiles[y]?.[x])&&!a.objects.some(o=>o.solid!==false&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
 const candidates=[];for(let y=4;y<a.h-4;y++)for(let x=4;x<a.w-4;x++){
  if(!open(x,y)||w.landmarks.some(p=>Math.hypot(x-p.x,y-p.y)<(p.kind==='village'?10:7)))continue;
  let exits=0;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]])if(open(x+dx,y+dy))exits++;
  if(exits>=3)candidates.push({x,y,biome:a.biomes[y][x],rank:r()});
 }
 candidates.sort((a,b)=>a.rank-b.rank);w.encounters=[];
 for(const biome of ['meadow','forest','wetland','desert','coast']){let count=0;for(const p of candidates){if(p.biome!==biome||w.encounters.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<5))continue;
  w.encounters.push({id:'enemy-'+w.encounters.length,x:p.x,y:p.y,kind:['forest','meadow'].includes(biome)?'moblin':'octorok',biome,seed:Math.floor(r()*4294967296)});if(++count===3)break;
 }}
}

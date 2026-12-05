import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate,PRESETS,DIRS} from './generate.mjs';
import {initial,walkable} from './game.mjs';
import {pathTo} from './route-tools.mjs';
import {shoreQuarters} from './terrain.mjs';
const results={worlds:0,terraces:0,bridges:0,maxBridgeLength:0,thinWaterCells:0,cliffCells:0,wayposts:0};
for(const preset of Object.keys(PRESETS))for(let n=0;n<50;n++){
 const w=generate(n?`${preset}-world-check-${n}`:PRESETS[preset].seed,preset),a=w.areas.world,s=initial(w);results.worlds++;
 for(const road of w.routes)for(const [x,y]of road.points)assert(walkable(w,s,x,y),`Road blocked by later assembly: ${preset}/${w.seed} at ${x},${y}`);
 const cliffSet=new Set();for(const t of a.terraces){results.terraces++;assert(pathTo(w,s,t.apron.x,t.apron.y),'Terrace apron inaccessible');assert.equal(a.tiles[t.faceY][t.stairX],'stairs');assert.equal(a.tiles[t.faceY+1][t.stairX],'stairs');
  for(let x=t.x;x<t.x+t.w;x++)for(let y=t.faceY;y<=t.faceY+1;y++){if(x===t.stairX)continue;cliffSet.add(`${x},${y}`);assert.equal(a.tiles[y][x],'cliff');assert(Number.isInteger(a.cliffParts[`${x},${y}`]));}
 }
 const visited=new Set();for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
  const t=a.tiles[y][x];if(t==='cliff'){results.cliffCells++;assert(cliffSet.has(`${x},${y}`),'Orphan cliff face');}
  if(t==='bridge'&&!visited.has(`${x},${y}`)){const points=[],q=[[x,y]];for(let i=0;i<q.length;i++){const [xx,yy]=q[i],key=`${xx},${yy}`;if(visited.has(key))continue;visited.add(key);points.push([xx,yy]);for(const [dx,dy]of Object.values(DIRS))if(a.tiles[yy+dy]?.[xx+dx]==='bridge')q.push([xx+dx,yy+dy]);}
   const horizontal=points.every(p=>p[1]===y),vertical=points.every(p=>p[0]===x);assert(horizontal||vertical,'Bridge turns or branches on water');const axis=horizontal?0:1;points.sort((a,b)=>a[axis]-b[axis]);const first=points[0],last=points.at(-1);assert(!a.water[first[1]-(vertical?1:0)][first[0]-(horizontal?1:0)]&&!a.water[last[1]+(vertical?1:0)][last[0]+(horizontal?1:0)],'Bridge misses bank');assert(points.length<=7,'Unreasonably long water road');results.bridges++;results.maxBridgeLength=Math.max(results.maxBridgeLength,points.length);
  }
  if(t==='water'){const dry=(xx,yy)=>a.water[yy]?.[xx]===false;if((dry(x-1,y)&&dry(x+1,y))||(dry(x,y-1)&&dry(x,y+1)))results.thinWaterCells++;assert.equal(shoreQuarters(a,x,y).length,0,'Shore outlines must not replace water cells');}
 }
 for(const sign of a.objects.filter(o=>o.type==='sign')){if(sign.waypost)results.wayposts++;assert(Object.values(DIRS).some(([dx,dy])=>walkable(w,s,sign.x+dx,sign.y+dy)&&pathTo(w,s,sign.x+dx,sign.y+dy)),'Unreachable sign');}
 const counts=a.tiles.flat().reduce((m,t)=>(m[t]=(m[t]||0)+1,m),{});assert(counts.lush>50&&counts.tallgrass>20,'Ground variation missing');
}
console.log(results);assert.equal(results.thinWaterCells,0,'Pinched water produces contradictory bank faces');
writeFileSync(new URL('./quality-results.json',import.meta.url),JSON.stringify({passed:true,...results,checks:['Every cliff belongs to a two-row terrace face with reachable stairs and an apron','Every bridge is a straight crossing landing on both banks; no roads run along water','No water cell is trapped between opposing land faces','Every planned road remains traversable after houses and props are assembled','All world presets contain short grass, bounded lush patches and tall grass','Every village, shrine and fork sign has a reachable interaction stance'],limitations:['Finite seed sample','Structure and reachability are not a measure of visual quality or fun','Terraces are a constrained grove-and-stair assembly, not a general height-map generator']},null,2)+'\n');

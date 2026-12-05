import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate} from './generate.mjs';
import {initial} from './model.mjs';
import {walkable} from './physics.mjs';
export function reach(w,s,start=w.start,jump=false){const a=w.areas[s.area],key=(x,y)=>x+','+y,q=[{...start}],seen=new Map([[key(start.x,start.y),0]]);for(const p of q)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let x=p.x+dx,y=p.y+dy;if(jump&&a.tiles[y]?.[x]==='pit'){x+=dx;y+=dy;}if(walkable(w,s,x,y)&&!seen.has(key(x,y))){seen.set(key(x,y),seen.get(key(p.x,p.y))+1);q.push({x,y});}}return seen;}
const near=(r,o)=>[[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>r.has((o.x+dx)+','+(o.y+dy)));
const signatures=new Set();let shortcuts=0,minSaved=Infinity,maxSaved=0;
for(let i=0;i<200;i++){
 const w=generate('density-'+i),s=initial(w),before=reach(w,s),after=reach(w,s,w.start,true),door=w.areas.shrine.outside;
 assert(before.has(w.feather.x+','+(w.feather.y+1)),'Feather front unreachable '+i);assert(!before.has(door.x+','+door.y),'Gate bypass '+i);assert(after.has(door.x+','+door.y),'Shrine unreachable '+i);
 if(w.secret){assert(!near(before,w.secret),'Secret accessible early '+i);assert(after.has(w.secret.x+','+(w.secret.y+1)),'Secret chest front unreachable '+i);}
 for(const c of w.cells)assert(after.has(c.x+','+c.y),'Screen inaccessible '+i+' '+c.id);
 for(const e of w.encounters){assert(walkable(w,s,e.x,e.y),'Enemy blocked');assert(walkable(w,s,e.bypass.x,e.bypass.y),'Bypass blocked');}
 const baseline=structuredClone(w);for(const e of baseline.edges.filter(e=>e.kind==='shortcut')){const {x,y,axis}=e.cross;for(let k=0;k<2;k++)baseline.areas.world.tiles[y+(axis==='x'?k:0)][x+(axis==='y'?k:0)]='wall';}
 const longWay=reach(baseline,s,w.start,true).get(door.x+','+door.y),shortWay=after.get(door.x+','+door.y);assert(longWay>shortWay,'Shortcut must save actual traversable distance '+i);minSaved=Math.min(minSaved,longWay-shortWay);maxSaved=Math.max(maxSaved,longWay-shortWay);
 assert.deepEqual(w,generate(w.seed));signatures.add(w.signature);shortcuts+=w.edges.filter(e=>e.kind==='shortcut').length;
}
assert(signatures.size>190);const report={worlds:200,distinctGraphs:signatures.size,shortcuts,returnRouteTilesSaved:{min:minSaved,max:maxSaved},passed:true};writeFileSync(new URL('./generation-results.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log(report);

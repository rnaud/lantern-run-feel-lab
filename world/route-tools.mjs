// Test-only route planners. The player-facing app never imports this module.
import {DIRS} from './generate.mjs';
import {step,walkable} from './game.mjs';
export function pathTo(world,s,x,y){
 const q=[{x:s.x,y:s.y,path:[]}],seen=new Set([`${s.x},${s.y}`]);
 for(let i=0;i<q.length;i++){const p=q[i];if(p.x===x&&p.y===y)return p.path;for(const [dir,[dx,dy]]of Object.entries(DIRS)){const nx=p.x+dx,ny=p.y+dy,k=`${nx},${ny}`;if(!seen.has(k)&&walkable(world,s,nx,ny)){seen.add(k);q.push({x:nx,y:ny,path:[...p.path,dir]});}}}return null;
}
export function approach(world,s,target){
 let best=null;for(const [dir,[dx,dy]]of Object.entries(DIRS)){const x=target.x-dx,y=target.y-dy;if(!walkable(world,s,x,y))continue;const p=pathTo(world,s,x,y);if(p&&(!best||p.length<best.length-2))best=[...p,dir,'act'];}if(!best)throw Error(`No interaction route to ${s.area} ${target.x},${target.y}`);return best;
}
export function solveStone(world,start){
 const area=start.area,signature=s=>`${s.x},${s.y}:${s.stones[area].x},${s.stones[area].y}`,seen=new Set([signature(start)]),q=[{s:start,path:[]}];
 for(let i=0;i<q.length&&i<20000;i++){const {s,path}=q[i];if(s.solved.includes(area))return path;for(const dir of Object.keys(DIRS)){const ns=step(world,s,dir);if(ns.area!==area)continue;const k=signature(ns);if(!seen.has(k)){seen.add(k);q.push({s:ns,path:[...path,dir]});}}}throw Error('Stone solution not found: '+area);
}
export function tour(world,start,{houses=true,optional=true}={}){
 let s=structuredClone(start);const actions=[],milestones=[];
 const run=seq=>{for(const a of seq){actions.push(a);s=step(world,s,a);}};
 const use=o=>run(approach(world,s,o));
 const enterBuilding=o=>{const path=pathTo(world,s,o.doorX,o.doorY+1);if(!path)throw Error('Missing building approach '+o.id);run([...path,'up']);};
 const leave=link=>{const route=pathTo(world,s,link.x,link.y);if(!route)throw Error('Missing exit path '+s.area);run([...route,link.dir]);};
 if(houses){const house=world.areas.world.objects.find(o=>o.type==='house');enterBuilding(house);use(world.areas[s.area].objects.find(o=>o.type==='keeper'));if(optional)use(world.areas[s.area].objects.find(o=>o.type==='chest'));milestones.push({at:actions.length,label:'house',area:s.area});leave(world.areas[s.area].links[0]);}
 const shrines=world.landmarks.filter(p=>p.kind==='shrine').sort((a,b)=>(Math.abs(a.x-s.x)+Math.abs(a.y-s.y))-(Math.abs(b.x-s.x)+Math.abs(b.y-s.y)));
 for(const p of shrines){const d=world.dungeons[p.index],building=world.areas.world.objects.find(o=>o.to===d.areas[0].id);enterBuilding(building);
  for(let i=0;i<d.spine.length;i++){
   const a=world.areas[s.area];if(a.role==='lamps')for(const o of a.objects.filter(o=>o.type==='brazier'))use(o);
   if(a.role==='stone')run(solveStone(world,s));
   if(a.role==='crossing'&&optional){use(a.objects.find(o=>o.type==='lever'));use(a.objects.find(o=>o.type==='chest'));}
   if(a.role==='reward'){use(a.objects.find(o=>o.type==='seal'));milestones.push({at:actions.length,label:'seal',area:s.area});use(a.objects.find(o=>o.type==='return'));}
   else{
    if(optional)for(const link of a.links.filter(l=>world.areas[l.to]?.role==='alcove')){leave(link);use(world.areas[s.area].objects.find(o=>o.type==='chest'));milestones.push({at:actions.length,label:'alcove',area:s.area});leave(world.areas[s.area].links.find(l=>l.to===a.id));}
    milestones.push({at:actions.length,label:a.role,area:s.area});leave(a.links.find(l=>l.to===d.spine[i+1]));}
  }
 }
 use(world.areas.world.objects.find(o=>o.type==='bell'&&o.home));milestones.push({at:actions.length,label:'win',area:s.area});return {actions,milestones,state:s};
}

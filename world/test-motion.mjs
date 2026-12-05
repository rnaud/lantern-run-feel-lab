import assert from 'node:assert/strict';
import {generate,DIRS} from './generate.mjs';
import {initial,step,walkable} from './game.mjs';
import {settledMotion,beginMotion,sampleMotion,STEP_MS} from './motion.mjs';
import {solveStone} from './route-tools.mjs';
const w=generate(),start=initial(w);
for(const building of w.areas.world.objects.filter(o=>o.to)){
 const outside={...start,x:building.doorX,y:building.doorY+1};assert(walkable(w,outside,outside.x,outside.y));
 const entered=step(w,outside,'up');assert.equal(entered.area,building.to);assert.equal(entered.steps,outside.steps+1);assert.equal(entered.event,'enter');
 const side={...start,x:building.x-1,y:building.y+1};assert.equal(step(w,side,'right').area,'world','Side wall must not act as a door');
 let exit=step(w,entered,'down');exit=step(w,exit,'down');assert.equal(exit.area,'world');assert.equal(exit.x,building.doorX);assert.equal(exit.y,building.doorY+1);assert.equal(exit.facing,'down');assert.equal(step(w,exit,'down').area,'world','Leaving must not bounce back inside');
 assert.equal(step(w,{...outside,facing:'down'},'act').area,'world','Facing away does not enter');
}
let pushes=0;
for(const d of w.dungeons){const room=d.areas.find(a=>a.role==='stone');let s={...start,area:room.id,x:5,y:6};
 for(const action of solveStone(w,s)){
  const next=step(w,s,action),from=s.stones[s.area],to=next.stones[next.area];
  if(from.x!==to.x||from.y!==to.y){
   pushes++;const before=structuredClone(s),after=structuredClone(next),motion=beginMotion(s,next,1000),dx=to.x-from.x,dy=to.y-from.y;
   for(const fps of [30,60,120])for(let ms=0;ms<=STEP_MS+1000/fps;ms+=1000/fps){const v=sampleMotion(motion,1000+ms),t=Math.min(1,ms/STEP_MS);assert(Math.abs(v.stone.x-(from.x+dx*t))<1e-9);assert(Math.abs(v.stone.y-(from.y+dy*t))<1e-9);assert(Math.abs((v.stone.x-v.x)-dx)<1e-9);assert(Math.abs((v.stone.y-v.y)-dy)<1e-9);}
   const mid=sampleMotion(motion,1000+STEP_MS/2);assert(Math.abs(mid.stone.x-(from.x+to.x)/2)<1e-9);assert(Math.abs(mid.stone.y-(from.y+to.y)/2)<1e-9);assert.deepEqual(s,before);assert.deepEqual(next,after);
   const arrived=sampleMotion(motion,1000+STEP_MS);assert.equal(arrived.stone.x,to.x);assert.equal(arrived.stone.y,to.y);assert(!arrived.stone.moving);
   const reset=step(w,next,'reset'),resetVisual=sampleMotion(beginMotion(next,reset,1100,motion),1100);if(reset.event==='reset')assert.equal(resetVisual.stone,null);
   assert.equal(sampleMotion(beginMotion(next,{...next,area:'world'},1100,motion),1100).stone,null);
  }
  s=next;
 }
}
assert(pushes>=6);console.log('Walk-in entrances, solid facades, clean exits, frame-rate-independent slides, player/block contact, reset and room-transition cleanup passed.');

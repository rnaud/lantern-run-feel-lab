// Presentation only. Collision, puzzle state and saves stay on integer cells.
export const STEP_MS=135;
export function settledMotion(s){return {area:s.area,at:0,player:{fromX:s.x,fromY:s.y,toX:s.x,toY:s.y},stone:null,actors:{},duration:STEP_MS};}
export function beginMotion(before,after,now,current=settledMotion(after),duration=STEP_MS){
 if(before.area!==after.area||['reset','warp'].includes(after.event))return settledMotion(after);
 if(before.x===after.x&&before.y===after.y)return current;
 const from=before.stones[after.area],to=after.stones[after.area];
 const stone=from&&to&&(from.x!==to.x||from.y!==to.y)?{fromX:from.x,fromY:from.y,toX:to.x,toY:to.y}:null;
 const actors={};for(const [id,to]of Object.entries(after.wildlife||{})){const from=before.wildlife[id];if(from&&(from.x!==to.x||from.y!==to.y))actors[id]={fromX:from.x,fromY:from.y,toX:to.x,toY:to.y};}
 return {area:after.area,at:now,duration,actors,player:{fromX:before.x,fromY:before.y,toX:after.x,toY:after.y},stone};
}
export function sampleMotion(motion,now){
 const t=Math.max(0,Math.min(1,(now-motion.at)/(motion.duration||STEP_MS)));
 const sample=p=>({x:p.fromX+(p.toX-p.fromX)*t,y:p.fromY+(p.toY-p.fromY)*t,moving:t<1&&(p.fromX!==p.toX||p.fromY!==p.toY)});
 return {...sample(motion.player),area:motion.area,actors:Object.fromEntries(Object.entries(motion.actors||{}).map(([id,p])=>[id,sample(p)])),stone:motion.stone?sample(motion.stone):null};
}

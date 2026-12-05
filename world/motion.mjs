// Presentation only. Collision, puzzle state and saves stay on integer cells.
export const STEP_MS=135;
export function settledMotion(s){return {area:s.area,at:0,player:{fromX:s.x,fromY:s.y,toX:s.x,toY:s.y},stone:null};}
export function beginMotion(before,after,now,current=settledMotion(after)){
 if(before.area!==after.area||after.event==='reset')return settledMotion(after);
 if(before.x===after.x&&before.y===after.y)return current;
 const from=before.stones[after.area],to=after.stones[after.area];
 const stone=from&&to&&(from.x!==to.x||from.y!==to.y)?{fromX:from.x,fromY:from.y,toX:to.x,toY:to.y}:null;
 return {area:after.area,at:now,player:{fromX:before.x,fromY:before.y,toX:after.x,toY:after.y},stone};
}
export function sampleMotion(motion,now){
 const t=Math.max(0,Math.min(1,(now-motion.at)/STEP_MS));
 const sample=p=>({x:p.fromX+(p.toX-p.fromX)*t,y:p.fromY+(p.toY-p.fromY)*t,moving:t<1&&(p.fromX!==p.toX||p.fromY!==p.toY)});
 return {...sample(motion.player),area:motion.area,stone:motion.stone?sample(motion.stone):null};
}

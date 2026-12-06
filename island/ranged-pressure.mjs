import {cameraFor,insideView} from './view.mjs?v=survival-2';
// Optional encounter policy: source handlers still choose their attacks, while
// survival owns visible warning, concurrent pressure and projectile speed.
export function rangedFrame(w,s,c,player){
 if(!w.combatRules)return null;
 const view=cameraFor(w.areas[s.area],player.x,player.y,w.view);
 c.projectiles=c.projectiles.filter(p=>insideView(view,p.x,p.y));
 return {view,rules:w.combatRules};
}
export function observeShooter(e,frame){
 if(!frame)return;
 e.rangedVisible=insideView(frame.view,e.x,e.y,16)&&!e.hidden;
 e.visibleTicks=e.rangedVisible?(e.visibleTicks||0)+1:0;
 if(!e.rangedVisible||e.stun||e.hp<=0){e.rangedWindup=0;e.rangedVolley=null;}
}
export function releaseVolley(e,c,frame){
 if(!frame||!e.rangedWindup)return false;
 if(--e.rangedWindup===0){
  if(e.rangedVisible&&e.hp>0&&!e.stun){c.projectiles.push(...e.rangedVolley);c.events.push({kind:'shoot'});}
  e.rangedVolley=null;
 }
 return true;
}
export function warnVolley(e,c,frame,firstShot){
 if(!frame)return;
 const emitted=c.projectiles.splice(firstShot);
 if(!emitted.length)return;
 const {rules,view}=frame;
 if(!e.rangedVisible||e.hidden||e.hp<=0||e.visibleTicks<rules.visibleTicks||c.tick<(c.nextRangedTick||0))return;
 const reserved=c.enemies.reduce((n,o)=>n+(o.rangedVolley?.length||0),0),slots=rules.maxProjectiles-c.projectiles.length-reserved;
 if(slots<=0)return;
 const shots=emitted.filter(p=>insideView(view,p.x,p.y)).slice(0,Math.min(slots,2));
 if(!shots.length)return;
 e.rangedVolley=shots.map(p=>({...p,owner:e.id,speed:Math.min(.075,(p.speed||.125)*.65)}));
 e.rangedWindup=rules.warningTicks;c.nextRangedTick=c.tick+rules.volleySpacing;
}

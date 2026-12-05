import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {create,step,DT,buoys,docks,seals,arch,orderUnits,skillOn} from './core.mjs';
import {STUDIES} from './catalog.mjs';
const results=[];const boot=(s,t)=>Object.assign(create(s,t),{started:true});
function tick(g,i,n=1){for(let j=0;j<n;j++)step(g,i);}
export function pilot(study,tuned){const g=boot(study,tuned);let jumpUntil=-1,lastJump=-1,attackAt=0;
 const jumps=[245,520,990,1390,1730,2215,2610];
 for(let n=0;n<120*100&&!g.won;n++){
  let i={};
  if(g.kind==='platform'){
   const at=jumps.findIndex(x=>g.p.x>=x&&g.p.x<x+15&&g.p.grounded);
   const pressed=at>=0&&at!==lastJump;
   if(pressed){lastJump=at;jumpUntil=g.time+.8;}i={x:1,pressed,held:g.time<jumpUntil};
  }else if(g.kind==='combat'){
   const x=g.p.x<550?1:0,action=g.enemy.phase>1.1&&g.enemy.phase<1.85;
   const pressed=!action&&g.simTime>=attackAt&&!g.attack;if(pressed)attackAt=g.simTime+.51;i={x,pressed,action};
  }else if(g.kind==='vehicle'){
   const b=buoys[g.gate],err=Math.atan2(Math.sin(Math.atan2(b.y-g.p.y,b.x-g.p.x)-g.vehicle.angle),Math.cos(Math.atan2(b.y-g.p.y,b.x-g.p.x)-g.vehicle.angle));
   const target=Math.abs(err)>.3?65:175;i={x:Math.max(-1,Math.min(1,err*2.5)),y:g.vehicle.speed<target?-1:1};
  }else if(g.kind==='command'){
   const d=docks[g.dock];if(!g.order||g.order.x!==d.x||g.order.y!==d.y)orderUnits(g,d.x,d.y);
  }else{
   const target=!g.found[0]?seals[0]:!g.found[1]?seals[1]:arch;
   const dx=target.x-g.p.x,dy=target.y-g.p.y,d=Math.hypot(dx,dy);i={x:dx/d,y:dy/d};
  }
  step(g,i);
 }
 return g;
}
for(const s of STUDIES)for(const tuned of [false,true]){
 const g=pilot(s.id,tuned);assert(g.won,`${s.id}/${tuned} did not complete: ${JSON.stringify({p:g.p,gate:g.gate,metrics:g.metrics})}`);
 if(g.kind==='platform')assert.equal(g.metrics.falls,0,s.id+' scripted route falls');
 results.push({study:s.id,variant:tuned?'skill-informed':'baseline',completed:g.won,wallSeconds:+g.time.toFixed(3),simulationSeconds:+g.simTime.toFixed(3),metrics:g.metrics});
}
// Presentation-only differences cannot move a body or change combat outcomes.
for(const id of ['camera','animation','audio']){
 const a=boot(id,false),b=boot(id,true);
 for(let n=0;n<1500;n++){const i={x:n<300?1:n<600?-1:0,pressed:n%83===0,held:n%83<40,action:n%250>180};step(a,i);step(b,i);assert.deepEqual(['x','y','vx','vy','grounded','available'].map(k=>a.p[k]),['x','y','vx','vy','grounded','available'].map(k=>b.p[k]),'presentation changed physics');if(id==='audio')assert.deepEqual(a.metrics,b.metrics);}
}
// Above animation pose fields intentionally differ; compare physical coordinates separately below.
const checks=[];
function check(name,fn){fn();checks.push(name);}
check('late jump accepted only inside eligible grace',()=>{
 for(const tuned of [false,true]){const g=boot('movement',tuned);Object.assign(g.p,{x:571,y:420,vx:290});tick(g,{x:1},6);assert(!g.p.grounded);tick(g,{x:1,pressed:true,held:true});assert.equal(g.metrics.jumps,tuned?1:0);if(tuned){assert.equal(g.metrics.graceJumps,1);tick(g,{pressed:true,held:true},3);assert.equal(g.metrics.jumps,1);}}
 const g=boot('movement',true);Object.assign(g.p,{x:571,y:420,vx:290});tick(g,{x:1},16);tick(g,{pressed:true,held:true});assert.equal(g.metrics.jumps,0);
});
check('buffer accepts fresh early press once at landing and expires',()=>{
 const g=boot('movement',true);Object.assign(g.p,{x:800,y:402,vy:380,grounded:false,available:false});tick(g,{pressed:true,held:true});tick(g,{held:true},8);assert.equal(g.metrics.jumps,1);assert.equal(g.metrics.bufferJumps,1);tick(g,{held:true},20);assert.equal(g.metrics.jumps,1);
 const h=boot('movement',true);Object.assign(h.p,{x:800,y:220,vy:0,grounded:false,available:false});tick(h,{pressed:true});tick(h,{},100);assert.equal(h.metrics.jumps,0);
});
check('pause freezes wall and simulation clocks',()=>{const g=boot('combat',true);g.paused=true;tick(g,{pressed:true},50);assert.equal(g.time,0);assert.equal(g.simTime,0);});
check('hit resolves once and hitstop freezes simulation only',()=>{const g=boot('combat',true);g.p.x=550;tick(g,{pressed:true});while(!g.freeze)tick(g,{});assert.equal(g.metrics.hits,1);const sim=g.simTime,wall=g.time;tick(g,{},3);assert.equal(g.simTime,sim);assert(g.time>wall);tick(g,{},100);assert.equal(g.metrics.hits,1);});
check('reduced effects removes experimental hitstop',()=>{const g=boot('combat',true);g.reducedEffects=true;g.p.x=550;tick(g,{pressed:true});tick(g,{},25);assert.equal(g.freeze,0);assert.equal(g.metrics.hits,1);assert(!skillOn(g,'combat'));});
check('guard blocks the authoritative strike in both versions',()=>{for(const tuned of [false,true]){const g=boot('combat',tuned);g.p.x=550;g.enemy.phase=1.59;tick(g,{action:true},3);assert.equal(g.metrics.blocks,1);assert.equal(g.metrics.hurt,0);}});
check('drift rewards once on release after eligible charge',()=>{for(const tuned of [false,true]){const g=boot('vehicle',tuned);g.vehicle.speed=130;g.vehicle.drift=.84;g.vehicle.wasDrift=true;tick(g,{});assert.equal(g.metrics.boosts,1);tick(g,{},10);assert.equal(g.metrics.boosts,1);}});
check('commands settle without repeat orders or arrival events',()=>{for(const tuned of [false,true]){const g=boot('command',tuned);orderUnits(g,440,300);tick(g,{},600);const positions=g.units.map(u=>[u.x,u.y]);assert.equal(g.metrics.orders,1);assert.equal(g.metrics.arrivals,5);tick(g,{},120);assert.deepEqual(g.units.map(u=>[u.x,u.y]),positions);assert.equal(g.metrics.arrivals,5);}});
check('garden accepts reverse collection order and rewards once',()=>{for(const tuned of [false,true]){const g=boot('level',tuned);for(const s of [...seals].reverse()){Object.assign(g.p,s);tick(g,{});}assert.equal(g.metrics.seals,2);Object.assign(g.p,arch);tick(g,{});assert(g.won);tick(g,{},10);assert.equal(g.metrics.seals,2);}});
check('fixed simulation independent of rendering schedule',()=>{function schedule(hz){const g=boot('movement',true);let acc=0,n=0;for(let frame=0;frame<hz*3;frame++){acc+=1/hz;while(acc+1e-10>=DT){step(g,{x:1,pressed:n===75,held:n>=75&&n<140});n++;acc-=DT;}}return {p:g.p,metrics:g.metrics,tick:g.tick};}assert.deepEqual(schedule(30),schedule(60));assert.deepEqual(schedule(60),schedule(144));});
const report={passed:true,method:'Deterministic simulation scripts with full state access; completion is not evidence of human preference.',checks,runs:results};writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log('Passed: 16 complete routes and '+checks.length+' behavior checks.');

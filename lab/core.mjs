import {byId} from './catalog.mjs';
export const DT=1/120, W=960, H=540;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
export const platforms=[{x:0,y:420,w:560},{x:250,y:350,w:130},{x:670,y:420,w:360},{x:1130,y:380,w:310},{x:1540,y:340,w:240},{x:1880,y:410,w:380},{x:2370,y:355,w:290},{x:2760,y:420,w:440}];
export const lights=[{x:300,y:322},{x:840,y:390},{x:1260,y:350},{x:2050,y:380},{x:2510,y:325}];
export const buoys=[{x:760,y:385},{x:760,y:160},{x:220,y:160},{x:220,y:385},{x:760,y:385}];
export const docks=[{x:760,y:385},{x:740,y:150},{x:210,y:155}];
export const seals=[{x:255,y:130},{x:780,y:155}];
export const arch={x:480,y:435};
export const skillOn=(g,id)=>g.study===id&&g.tuned&&!(id==='combat'&&g.reducedEffects);
export function create(study,tuned){
 const kind=byId(study).game;
 return {study,tuned,kind,started:false,paused:false,won:false,time:0,simTime:0,tick:0,events:[],effects:[],
 metrics:{falls:0,jumps:0,graceJumps:0,bufferJumps:0,reversals:0,travel:0,hits:0,blocks:0,hurt:0,misses:0,gates:0,bumps:0,boosts:0,orders:0,docks:0,arrivals:0,seals:0,idle:0},
 p:{x:kind==='combat'?340:kind==='vehicle'?220:kind==='garden'?480:80,y:kind==='combat'?410:kind==='vehicle'?385:kind==='garden'?435:420,vx:0,vy:0,grounded:true,available:true,grace:-1,buffer:-1,pressAt:-1,cut:false,facing:1,phase:0,land:0,feet:[null,null]},
 camera:{x:0,lead:0},collected:lights.map(()=>false),checkpoint:0,checkpointX:80,checkpointY:420,
 enemy:{x:620,phase:0,struck:false},attack:null,cooldown:0,freeze:0,guard:false,impact:0,
 vehicle:{angle:0,speed:0,drift:0,wasDrift:false,boost:0,bump:0},gate:0,
 units:Array.from({length:5},(_,i)=>({x:140+(i%3)*30,y:285+Math.floor(i/3)*30,target:null,flash:0,arrived:false})),order:null,orderFlash:0,dock:0,
 found:[false,false]};
}
function emit(g,type,x=g.p.x,y=g.p.y){g.events.push({type,x,y});}
function jump(g,buffered=false){
 const p=g.p;if(!p.available||!(p.grounded||g.simTime<=p.grace))return false;
 if(!p.grounded)g.metrics.graceJumps++;
 if(buffered)g.metrics.bufferJumps++;
 p.vy=-650;p.grounded=false;p.available=false;p.grace=-1;p.buffer=-1;p.cut=false;g.metrics.jumps++;emit(g,'jump');return true;
}
function platformStep(g,i,dt){
 const p=g.p,forgive=g.study!=='movement'||g.tuned;
 if(i.pressed){p.pressAt=g.simTime;p.buffer=forgive?g.simTime+.095:-1;if(p.grounded||(forgive&&g.simTime<=p.grace))jump(g);}
 const axis=i.x||0;
 if(axis&&axis!==p.facing){g.metrics.reversals++;p.facing=axis;}
 const rate=p.grounded?(!axis?3400:Math.sign(p.vx)!==axis?4200:3000):(!axis?350:1750);
 p.vx=approach(p.vx,axis*290,rate*dt);
 if(!i.held&&p.vy < -260&&!p.cut){p.vy=-260;p.cut=true;}
 const was=p.grounded,oldY=p.y;p.x=clamp(p.x+p.vx*dt,12,3188);p.vy+=1700*dt;p.y+=p.vy*dt;p.grounded=false;
 if(p.vy>=0){let floor=Infinity;for(const s of platforms)if(p.x+12>s.x&&p.x-12<s.x+s.w&&oldY<=s.y+.01&&p.y>=s.y)floor=Math.min(floor,s.y);
 if(floor<Infinity){p.y=floor;p.vy=0;p.grounded=true;p.cut=false;}}
 if(was&&!p.grounded&&p.available)p.grace=forgive?g.simTime+.085:-1;
 if(!was&&p.grounded){p.available=true;p.grace=-1;p.land=.13;emit(g,'land');if(forgive&&p.buffer>=g.simTime)jump(g,g.simTime>p.pressAt);}
 if(p.grounded){if(p.x>1160&&p.x<1440&&g.checkpoint<1){g.checkpoint=1;g.checkpointX=1200;g.checkpointY=380;emit(g,'checkpoint');}if(p.x>1910&&p.x<2250&&g.checkpoint<2){g.checkpoint=2;g.checkpointX=1950;g.checkpointY=410;emit(g,'checkpoint');}}
 if(p.y>620){g.metrics.falls++;Object.assign(p,{x:g.checkpointX,y:g.checkpointY,vx:0,vy:0,grounded:true,available:true,grace:-1,buffer:-1,feet:[null,null]});g.camera.x=clamp(p.x-350,0,2240);emit(g,'fall');}
 lights.forEach((s,n)=>{if(!g.collected[n]&&Math.abs(p.x-s.x)<28&&Math.abs(p.y-18-s.y)<34){g.collected[n]=true;emit(g,'collect',s.x,s.y);}});
 if(p.x>3080&&p.grounded&&g.collected.every(Boolean)){g.won=true;emit(g,'win');}
 const lead=skillOn(g,'camera')?p.facing*100:0;g.camera.lead+=(lead-g.camera.lead)*(1-Math.exp(-dt/.22));
 const target=clamp(p.x-W/2+g.camera.lead,0,2240);g.camera.x+=(target-g.camera.x)*(1-Math.exp(-dt/.16));
 p.land=Math.max(0,p.land-dt);
 p.phase+=(skillOn(g,'animation')?Math.abs(p.vx)/40:Math.abs(p.vx)>5?7:0)*dt;
 for(let n=0;n<2;n++){
 const phase=(p.phase+n*.5)%1;
 if(skillOn(g,'animation')&&p.grounded&&phase<.55){if(p.feet[n]===null)p.feet[n]=p.x+p.facing*9;}else p.feet[n]=null;
 }
}
function combatStep(g,i,dt){
 const p=g.p,e=g.enemy;g.guard=!!i.action;g.cooldown=Math.max(0,g.cooldown-dt);g.impact=Math.max(0,g.impact-dt);
 p.vx=(i.x||0)*(g.guard?110:225);p.x=clamp(p.x+p.vx*dt,90,850);p.facing=e.x>=p.x?1:-1;
 if(i.pressed&&!g.attack&&g.cooldown===0&&!g.guard){g.attack={age:0,resolved:false};emit(g,'swing');}
 if(g.attack){const a=g.attack;a.age+=dt;if(a.age>=.14&&!a.resolved){a.resolved=true;if(Math.abs(p.x-e.x)<92){g.metrics.hits++;emit(g,'hit',e.x,365);g.impact=.13;if(skillOn(g,'combat'))g.freeze=.05;}else{g.metrics.misses++;emit(g,'miss');}}if(a.age>=.42){g.attack=null;g.cooldown=.08;}}
 const last=e.phase;e.phase=(e.phase+dt)%2.8;if(e.phase<last)e.struck=false;
 if(e.phase>=1.6&&!e.struck){e.struck=true;if(Math.abs(p.x-e.x)<155){if(g.guard){g.metrics.blocks++;emit(g,'block');}else{g.metrics.hurt++;emit(g,'hurt');}}}
 if(g.metrics.hits>=8){g.won=true;emit(g,'win');}
}
function vehicleStep(g,i,dt){
 const p=g.p,v=g.vehicle;v.bump=Math.max(0,v.bump-dt);v.boost=Math.max(0,v.boost-dt);
 const drifting=!!i.held;
 if(drifting&&v.speed>75&&Math.abs(i.x||0)>0){v.drift=Math.min(.85,v.drift+dt);}
 if(!drifting&&v.wasDrift){if(v.drift>=.8){v.boost=.65;g.metrics.boosts++;emit(g,'boost');}v.drift=0;}
 v.wasDrift=drifting;
 const max=v.boost>0?290:230;v.speed=approach(v.speed,(i.y||0)<0?max:0,((i.y||0)>0?300:110)*dt);
 const steer=skillOn(g,'vehicle')?2.65-1.25*clamp(v.speed/230,0,1):1.9;
 v.angle+=(i.x||0)*steer*(drifting?1.3:1)*dt*clamp(v.speed/45,0,1);
 const ox=p.x,oy=p.y;p.x+=Math.cos(v.angle)*v.speed*dt;p.y+=Math.sin(v.angle)*v.speed*dt;
 const outer=p.x<95||p.x>865||p.y<85||p.y>465,inner=p.x>330&&p.x<630&&p.y>235&&p.y<310;
 if(outer||inner){p.x=ox;p.y=oy;v.speed*=.65;if(v.bump===0){g.metrics.bumps++;emit(g,'bump');}v.bump=.3;}
 const b=buoys[g.gate];if(b&&Math.hypot(p.x-b.x,p.y-b.y)<60){g.gate++;g.metrics.gates++;emit(g,'collect',b.x,b.y);if(g.gate===buoys.length){g.won=true;emit(g,'win');}}
}
export function orderUnits(g,x,y){
 if(g.kind!=='command'||!g.started||g.paused||g.won)return;
 x=clamp(x,110,850);y=clamp(y,100,445);g.metrics.orders++;g.order={x,y};g.orderFlash=.45;emit(g,'order',x,y);
 g.units.forEach((u,n)=>{const angle=n/5*Math.PI*2;u.target=skillOn(g,'command')?{x:x+Math.cos(angle)*25,y:y+Math.sin(angle)*25}:{x,y};u.arrived=false;u.flash=skillOn(g,'command')?.3:0;});
}
function commandStep(g,i,dt){
 if(i.actionPressed)orderUnits(g,155,300);
 g.orderFlash=Math.max(0,g.orderFlash-dt);
 for(const u of g.units){u.flash=Math.max(0,u.flash-dt);if(!u.target)continue;const dx=u.target.x-u.x,dy=u.target.y-u.y,d=Math.hypot(dx,dy),move=Math.min(d,100*dt);if(d>3){u.x+=dx/d*move;u.y+=dy/d*move;g.metrics.travel+=move;}else if(!u.arrived){u.arrived=true;g.metrics.arrivals++;}}
 const dock=docks[g.dock];if(dock&&g.units.every(u=>Math.hypot(u.x-dock.x,u.y-dock.y)<52)){g.dock++;g.metrics.docks++;emit(g,'collect',dock.x,dock.y);if(g.dock===docks.length){g.won=true;emit(g,'win');}}
}
function gardenStep(g,i,dt){
 const p=g.p;let x=i.x||0,y=i.y||0;const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}p.vx=x*190;p.vy=y*190;p.x=clamp(p.x+p.vx*dt,85,875);p.y=clamp(p.y+p.vy*dt,85,465);
 if(!len)g.metrics.idle+=dt;
 seals.forEach((s,n)=>{if(!g.found[n]&&Math.hypot(p.x-s.x,p.y-s.y)<32){g.found[n]=true;g.metrics.seals++;emit(g,'collect',s.x,s.y);}});
 if(g.found.every(Boolean)&&Math.hypot(p.x-arch.x,p.y-arch.y)<35){g.won=true;emit(g,'win');}
}
export function step(g,i={},dt=DT){
 if(!g.started||g.paused||g.won)return;
 g.events=[];g.time+=dt;g.tick++;
 if(g.freeze>0){if(i.pressed)g.queuedUntil=g.time+.12;g.freeze=Math.max(0,g.freeze-dt);return;}
 if(g.queuedUntil){if(g.time<=g.queuedUntil)i={...i,pressed:true};g.queuedUntil=0;}
 g.simTime+=dt;const ox=g.p.x,oy=g.p.y,beforeFalls=g.metrics.falls;
 if(g.kind==='platform')platformStep(g,i,dt);else if(g.kind==='combat')combatStep(g,i,dt);else if(g.kind==='vehicle')vehicleStep(g,i,dt);else if(g.kind==='command')commandStep(g,i,dt);else gardenStep(g,i,dt);
 if(g.kind!=='command'&&beforeFalls===g.metrics.falls)g.metrics.travel+=Math.hypot(g.p.x-ox,g.p.y-oy);
}
export function progress(g){if(g.kind==='platform')return `${g.collected.filter(Boolean).length} / 5 lights`;if(g.kind==='combat')return `${g.metrics.hits} / 8 hits · ${g.metrics.hurt} taken`;if(g.kind==='vehicle')return `${g.gate} / 5 buoys`;if(g.kind==='command')return `${g.dock} / 3 docks`;return `${g.metrics.seals} / 2 seals`;}

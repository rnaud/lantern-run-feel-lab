// Source-informed 60 Hz adaptations. Native 4.4 velocities become tiles/tick by
// dividing by 256. Telegraph/pressure budgets are deliberate demo additions.
export const COMMON_PROFILES={
 octorok:{file:'03_octorok.asm',kind:'shooter',speed:8/256,warning:22,rest:24},
 moblin:{file:'03_moblin.asm',kind:'shooter',speed:8/256,warning:22,rest:24},
 tektite:{file:'06_tektite.asm',kind:'hopper',speed:20/256,warning:16,rest:32,z:20},
 leever:{file:'04_leever.asm',kind:'burrow',speed:8/256,warning:31,rest:64},
 keese:{file:'06_keese.asm',kind:'bat',speed:14/256,warning:14,rest:32},
 'stalfos-aggressive':{file:'06_stalfos_aggressive.asm',kind:'hopper',speed:16/256,warning:24,rest:40,z:16},
 zol:{file:'06_zol.asm',kind:'slime',speed:8/256,warning:16,rest:32,z:8},
 gel:{file:'06_zol.asm',kind:'slime',speed:4/256,warning:8,rest:24,z:6},
 'stalfos-evasive':{file:'15_stalfos_evasive.asm',kind:'evasive',speed:8/256,warning:8,rest:32,z:18},
 'hardhat-beetle':{file:'06_hard_hat_beetle.asm',kind:'beetle',speed:8/256,warning:0,rest:0},
 'iron-mask':{file:'bank3.asm',kind:'armor',speed:8/256,warning:0,rest:32},
 'spiked-beetle':{file:'07_spiked_beetle.asm',kind:'spiked',speed:6/256,warning:24,rest:32,dash:24/256}
};
const dirs={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]};
const facing=(x,y)=>Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down';
const random=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
function phase(e,state,timer){e.state=state;e.timer=timer;e.phaseAge=0;}
function lock(e,p){const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1;e.aim=[dx/n,dy/n];e.facing=facing(dx,dy);e.target={x:p.x,y:p.y};}
export function tickCommon(w,s,c,e,p,io){const spec=COMMON_PROFILES[e.kind];if(!spec||s.mode==='survival')return false;
 e.age++;e.phaseAge++;e.gait++;e.timer--;e.iframe=Math.max(0,(e.iframe||0)-1);e.flipped=Math.max(0,(e.flipped||0)-1);e.hidden=false;e.height??=0;
 const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy),v=[dx/(d||1),dy/(d||1)],move=(x,y,speed)=>io.move(e,x*speed,y*speed),contact=()=>{if(!e.hidden&&e.height<6&&d<.72)io.damage(e);};
 if(e.burn){if(--e.burn===0)e.hp=0;return true;}if(e.fairy){e.hp=0;return true;}
 if(e.flipped){e.state='exposed';return true;}if(e.state==='exposed')phase(e,'pause',spec.rest);
 // A room's enemies may pursue together, but newly committed attacks are spaced.
 const warn=(ticks=spec.warning)=>{if(e.group&&c.tick<(c.groupAttack?.[e.group]||0)){e.timer=4;return false;}c.groupAttack??={};if(e.group)c.groupAttack[e.group]=c.tick+ticks+24;lock(e,p);phase(e,'warning',ticks);return true;};
 if(spec.kind==='shooter'){
  if(e.state==='pause'&&e.timer<=0){if(io.clear(e,p)&&d<5)warn();else {e.facing=facing(dx,dy);phase(e,'walk',32+(random(e)&31));}}
  else if(e.state==='warning'&&e.timer<=0){const [vx,vy]=dirs[e.facing];if(io.clear(e,{x:e.x+vx*.8,y:e.y+vy*.8})){c.projectiles.push({x:e.x+vx*.7,y:e.y+vy*.7,facing:e.facing,kind:e.kind==='moblin'?'arrow':'rock',life:90,owner:e.id});c.events.push({kind:'shoot'});}phase(e,'recover',24);}
  else if(e.state==='recover'&&e.timer<=0){e.facing=e.role==='sentry'?e.facing:['right','left','up','down'][random(e)&3];phase(e,e.role==='sentry'?'pause':'walk',32+(random(e)&31));}
  else if(e.state==='walk'){move(...dirs[e.facing],spec.speed);if(e.timer<=0)phase(e,'pause',16+(random(e)&15));}contact();return true;
 }
 if(spec.kind==='burrow'){
  if(e.state==='pause'){e.hidden=true;if(e.timer<=0)warn();}
  else if(e.state==='warning'){e.hidden=true;if(e.timer<=0)phase(e,'emerged',64+(random(e)&31));}
  else if(e.state==='emerged'){move(...e.aim,spec.speed);if(e.timer<=0)phase(e,'sink',16);}
  else if(e.state==='sink'&&e.timer<=0){phase(e,'pause',64);e.x=e.homeX;e.y=e.homeY;}
  contact();return true;
 }
 if(['hopper','slime','evasive'].includes(spec.kind)){
  if(spec.kind==='evasive'&&c.sword&&d<2.3&&e.state!=='jump'&&e.state!=='warning'&&e.timer<20){lock(e,p);e.aim=e.aim.map(v=>-v);phase(e,'warning',8);}
  if(e.state==='pause'){if(spec.kind==='evasive'){move(...v,spec.speed);e.facing=facing(dx,dy);}else if(e.timer<=0)warn();}
  else if(e.state==='warning'&&e.timer<=0){e.vz=spec.z/16;e.height=.01;phase(e,'jump',60);}
  else if(e.state==='jump'){e.height+=e.vz;e.vz-=1/16;move(...e.aim,spec.speed);if(e.height<=0){e.height=0;phase(e,'pause',spec.rest+(e.kind==='tektite'?random(e)&31:0));}}
  contact();return true;
 }
 if(spec.kind==='bat'){
  if(e.state==='pause'&&e.timer<=0&&Math.abs(dx)<2&&Math.abs(dy)<2)warn();
  else if(e.state==='warning'&&e.timer<=0){e.angle=Math.atan2(e.aim[1],e.aim[0]);e.turn=random(e)&1?1:-1;phase(e,'flight',80+(random(e)&63));}
  else if(e.state==='flight'){if(e.phaseAge%10===0)e.angle+=e.turn*Math.PI/8;move(Math.cos(e.angle),Math.sin(e.angle),spec.speed);e.facing=facing(Math.cos(e.angle),Math.sin(e.angle));if(e.timer<=0)phase(e,'pause',32);}
  contact();return true;
 }
 if(spec.kind==='beetle'){
  e.vx??=0;e.vy??=0;const accel=1/256;if(e.age%4===0){e.vx+=Math.sign(v[0]*spec.speed-e.vx)*accel;e.vy+=Math.sign(v[1]*spec.speed-e.vy)*accel;}io.move(e,e.vx,e.vy);e.facing=facing(dx,dy);contact();return true;
 }
 if(spec.kind==='armor'){
  if(e.timer<=0){e.facing=['right','left','up','down'][random(e)&3];phase(e,'walk',32+(random(e)&31));}if(!move(...dirs[e.facing],spec.speed))e.timer=0;contact();return true;
 }
 if(spec.kind==='spiked'){
  if(e.state==='pause'){if(e.timer<=0){if(Math.min(Math.abs(dx),Math.abs(dy))<.65&&d<5)warn();else {e.facing=facing(dx,dy);phase(e,'walk',24);}}}
  else if(e.state==='walk'){move(...dirs[e.facing],spec.speed);if(e.timer<=0)phase(e,'pause',16);}
  else if(e.state==='warning'&&e.timer<=0)phase(e,'charge',128);
  else if(e.state==='charge'){if(!move(...dirs[e.facing],spec.dash)||e.timer<=0)phase(e,'recover',32);}
  else if(e.state==='recover'&&e.timer<=0)phase(e,'pause',spec.rest);contact();return true;
 }
 return false;
}

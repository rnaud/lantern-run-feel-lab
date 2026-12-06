// Source-specific state machines. Source file hashes and adaptation limits live
// in enemy-port-audit.json. Native 4.4 velocities / 256 = tiles per frame.
export const SOURCE_ACTOR_IDS=new Set([0x14,0x23,0x2a,0x50,0x57,0x7c,0x7e,0x88,0x91,0xa0,0xba,0xbf]);
const dirs=[[1,0],[-1,0],[0,-1],[0,1]],names=['right','left','up','down'];
const random=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
const state=(e,name,t)=>{e.state=name;e.timer=t;e.phaseAge=0;};
const vector=(e,p,speed=1)=>{const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;return [dx/d*speed,dy/d*speed];};
const facing=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?1:0:dy<0?2:3;
const near=(a,b,r)=>Math.abs(a.x-b.x)<r&&Math.abs(a.y-b.y)<r;
function shoot(e,p,c,speed,kind='rock'){if(c.projectiles.length>=80)return;const [dx,dy]=vector(e,p);c.projectiles.push({x:e.x,y:e.y,dx,dy,facing:names[facing(dx,dy)],kind,mirror:kind==='beam',unparryable:kind==='beam',speed:speed/256,life:160,owner:e.id});}
function hop(e,z,gravity=2){e.zspeed??=z;e.height=Math.max(0,e.height+e.zspeed/16);e.zspeed-=gravity;if(!e.height&&e.zspeed<0){e.zspeed=0;return true;}return false;}
function touch(e,p,io){if(!e.hidden&&!e.invulnerable&&e.height<6&&near(e,p,.7))io.damage(e);}
function swordMoblin(e,p,c,io){
 const toward=facing(p.x-e.x,p.y-e.y);e.heading??=toward;
 if(e.state!=='chase'&&near(e,p,3)&&e.heading!==(toward^1)){state(e,'chase',128);e.alert=16;}
 if(e.state==='chase'){
  e.heading=toward;if(e.alert>0)e.alert--;else{if(!(e.age&15)||!e.velocity)e.velocity=vector(e,p,10/256);io.move(e,...e.velocity);}
  if(e.timer<=0)state(e,'pause',24);
 }else if(e.state==='pause'&&e.timer<=0){e.heading^=1;state(e,'patrol',128);}
 else if(e.state==='patrol'){if(!io.move(e,...dirs[e.heading].map(v=>v*6/256)))e.heading^=1;if(e.timer<=0)state(e,'pause',48);}
 e.facing=names[e.heading];e.spriteVariant=[6,4,2,0][e.heading]+((e.age>>4)&1);touch(e,p,io);
}
function pairodd(e,p,c,io){
 if(e.state==='pause'){
  e.spriteVariant=(e.age>>4)&1;if(e.timer===24)shoot(e,p,c,24);
  if(e.timer<24&&near(e,p,2)){state(e,'disappear',32);}
 }else if(e.state==='disappear'){
  e.invulnerable=e.timer<24;e.spriteVariant=[4,3,2,0][Math.max(0,e.timer)>>3];
  if(e.timer<=0){const a=e.arena,x=2*a.x+a.w-1-e.x,y=2*a.y+a.h-1-e.y;if(io.canMove(e,x,y)){e.x=x;e.y=y;}state(e,'reappear',64);}
 }else if(e.state==='reappear'){
  e.invulnerable=true;e.hidden=e.timer>=24;e.spriteVariant=[2,3,4][Math.min(2,Math.max(0,e.timer)>>3)];if(e.timer<=0)state(e,'pause',48);
 }touch(e,p,io);
}
function boo(e,p,c,io){
 // Unlike other games' Boos, this handler does not check the player's gaze.
 // A nearby middle sword pose starts a 32-frame disappearance, then the ghost
 // is mirrored around the room center and waits 32 frames before resuming.
 e.invulnerable=true;
 if(e.state==='pause'){state(e,'drift',0);e.vx=0;e.vy=0;}
 if(e.state==='drift'){
  if(c.sword?.tick>=6&&c.sword.tick<10&&near(e,p,2.25))state(e,'vanish',32);
  else {const v=vector(e,p,((random(e)&7)+6)/256);e.vx+=Math.sign(v[0]-e.vx)*4/256;e.vy+=Math.sign(v[1]-e.vy)*4/256;io.move(e,e.vx,e.vy);e.facing=p.x<e.x?'left':'right';e.spriteVariant=(p.x<e.x?2:0)+((e.age>>4)&1);if(near(e,p,.7))io.damage(e);}
 }else if(e.state==='vanish'){
  e.hidden=!!(e.age&4);e.spriteVariant=p.x<e.x?7:6;
  if(e.timer<=0){const a=e.arena,x=2*a.x+a.w-1-e.x,y=2*a.y+a.h-1-e.y;if(io.canMove(e,x,y)){e.x=x;e.y=y;}state(e,'reappear',32);}
 }else if(e.state==='reappear'){e.hidden=!!(e.age&4);e.spriteVariant=p.x<e.x?7:6;if(e.timer<=0)state(e,'drift',0);}
}
function capture(e,s,c,kind,ticks){if(c.capture)return false;c.capture={enemy:e.id,kind,ticks,presses:0,held:false};c.sword=null;c.gear.spin=0;c.gear.charge=0;s.x=e.x;s.y=e.y;return true;}
function likeLike(e,p,s,c,io){
 e.escapeWait=Math.max(0,(e.escapeWait||0)-1);
 if(e.state==='swallow'){
  e.spriteVariant=(e.age>>3)&1;
  if(c.capture?.enemy!==e.id){e.escapeWait=84;state(e,'pause',32);}
  return;
 }
 if(!e.escapeWait&&!c.capture&&near(e,p,.6)&&!p.height){
  if(capture(e,s,c,'like-like',0)){state(e,'swallow',0);if(s.equipment.owned.includes('shield')&&s.equipment.levels.shield<2){e.stolenShield=true;s.equipment.selected='sword';s.message='Swallowed! Tap attack or tool eight times to escape; defeat it to recover your shield.';}}
  return;
 }
 if(e.timer<=0){e.heading=random(e)&3;state(e,'walk',(random(e)&31)+32);}e.heading??=0;io.move(e,...dirs[e.heading].map(v=>v*8/256));e.spriteVariant=(e.age>>4)&1;
}
function laser(e,p,c,io){
 e.invulnerable=true;e.angle??=0;e.sensors??=[];
 if(e.state==='warning'){
  if(e.timer===16)shoot(e,e.target,c,64,'beam');if(e.timer<=0)state(e,'scan',0);
 }else {
  e.state='scan';if(!(e.age&7)){e.angle=(e.angle+1)&15;const x=[0,-6,-12,-14,-16,-14,-12,-6,0,6,12,14,16,14,12,6],y=[16,14,12,6,0,-6,-12,-14,-16,-14,-12,-6,0,6,12,14];e.sensors.push({x:e.x,y:e.y,dx:x[e.angle]/16,dy:y[e.angle]/16,age:0});}
  e.sensors=e.sensors.filter(q=>{q.x+=q.dx;q.y+=q.dy;q.age++;if(q.age>12||!io.clear(e,q))return false;if(!c.grace&&near(q,p,1)){e.target={...p};state(e,'warning',32);return false;}return true;});
 }
 e.spriteVariant=e.angle>>1;
}
function flower(id,e,p,c,io){
 if(id===0x7e)e.spriteVariant=(e.age&48)?1:0;
 else {if(e.state==='pause'&&e.timer<=0)state(e,'open',80);else if(e.state==='open'){if(e.timer===74)shoot(e,p,c,12);if(e.timer<=0)state(e,'pause',192);}e.spriteVariant=e.state==='open'?2:(e.age>>4)&1;}
 // Both are anchored obstacles. Their damage table determines valid tools.
 touch(e,p,io);
}
function peahat(e,p,c,io){
 e.rotor??=0;e.rotorPhase??=0;e.angle??=0;e.turn??=1;e.vx??=0;e.vy??=0;
 if(e.state==='pause'){
  if(!(e.age&7)){e.height=Math.max(0,e.height-1);e.vx-=Math.sign(e.vx)*Math.min(Math.abs(e.vx),1/256);e.vy-=Math.sign(e.vy)*Math.min(Math.abs(e.vy),1/256);}
  if(!(e.age&31))e.rotor=Math.max(0,e.rotor-1);if(e.timer<=0)state(e,'spin-up',128);
 }else if(e.state==='spin-up'){if(!(e.age&15))e.rotor=Math.min(8,e.rotor+1);if(e.rotor>=8)state(e,'flight',4*(128+(random(e)&31)));}
 else if(e.state==='flight'){
  if(e.height<16){if(!(e.age&7))e.height++;}
  else if(!(e.age%24)){e.angle=(e.angle+e.turn+16)&15;const x=[14,13,10,5,0,-5,-10,-13,-14,-13,-10,-5,0,5,10,13],y=[0,5,10,13,14,13,10,5,0,-5,-10,-13,-14,-13,-10,-5];e.vx=Math.floor(x[e.angle]/2)/256;e.vy=Math.floor(y[e.angle]/2)/256;if(!(random(e)&7))e.turn=(random(e)&2)-1;}
  if(e.timer<=0)state(e,'pause',384);
 }
 io.move(e,e.vx,e.vy);e.rotorPhase+=e.rotor;e.spriteVariant=(e.rotorPhase>>5)&1;e.invulnerable=e.height>0;touch(e,p,io);
}
function zombie(e,p,c,io){
 if(e.state==='pause'){e.hidden=true;e.invulnerable=true;if(e.timer<=0)state(e,'rise',48);}
 else if(e.state==='rise'){e.invulnerable=true;e.spriteVariant=e.timer>=24?1:2;if(e.timer<=0){e.velocity=vector(e,p,((random(e)&7)+5)/256);state(e,'walk',(random(e)&63)+112);}}
 else if(e.state==='walk'){e.spriteVariant=3+((e.age>>4)&1);if(!io.move(e,...e.velocity)||e.timer<=0)state(e,'sink',48);touch(e,p,io);}
 else if(e.state==='sink'){e.invulnerable=true;e.spriteVariant=e.timer>=24?2:1;if(e.timer<=0){state(e,'pause',(random(e)&63)+64);e.x=e.homeX;e.y=e.homeY;}}
 // Native parent spawns disposable children. The field guide reuses one actor
 // at its authored burrow so an invisible spawner cannot award defeat rewards.
}
function bomber(e,p,c,io){
 e.height=[16,17,18,17][(e.age>>3)&3];e.spriteVariant=(e.age>>2)&3;
 if(c.sword&&near(e,{x:p.x,y:p.y+e.height/16},2)&&e.state!=='dodge'){e.velocity=vector(e,p,-32/256);state(e,'dodge',18);}
 if(e.state==='pause'&&e.timer<=0){const n=random(e)&7,x=[0,6,8,6,0,-6,-8,-6],y=[-8,-6,0,6,8,6,0,-6];e.velocity=[x[n]/256,y[n]/256];if(!((++e.cycle)&7))e.velocity=vector(e,p,10/256);state(e,'fly',(random(e)&31)+32);}
 else if(['fly','dodge'].includes(e.state)){io.move(e,...e.velocity);if(e.timer<=0)state(e,'pause',32);}
 if(!(e.age&127)){
  const [dx,dy]=vector(e,p);c.projectiles.push({x:e.x,y:e.y,dx,dy,speed:16/256,kind:'bomb',facing:names[facing(dx,dy)],life:64,fuse:64,height:e.height,vz:8,owner:e.id});
 }
 touch(e,p,io);
}
function armosKnight(e,p,c,io){
 if(e.state==='pause'){e.invulnerable=true;if(near(e,p,2))state(e,'wake',48);}
 else if(e.state==='wake'){e.invulnerable=true;e.spriteVariant=(e.age>>2)&1;if(e.timer<=0)state(e,'shake',128);}
 else if(e.state==='shake'){e.invulnerable=true;io.move(e,(e.age&4?8:-8)/256,0);if(e.timer<=0){state(e,'hop',80);e.zspeed=12;}}
 else if(e.state==='hop'){
  if(!e.height){e.zspeed=12;e.velocity=vector(e,p,(e.hp<5?12:8)/256);}io.move(e,...(e.velocity||[0,0]));hop(e,12);
  if(e.timer<=0){e.zspeed=48;state(e,'rise',0);}
 }else if(e.state==='rise'){io.move(e,...(e.velocity||[0,0]));hop(e,48);if(e.zspeed<=0)state(e,'hang',16);}
 else if(e.state==='hang'){if(e.timer<=0){e.zspeed=-80;state(e,'slam',0);}}
 else if(e.state==='slam'){if(hop(e,-80)){state(e,'recover',48);if(!p.height)c.playerStun=64;c.events.push({kind:'hit'});}}
 else if(e.state==='recover'&&e.timer<=0)state(e,'shake',128);
 if(e.hp<8)e.spriteVariant=e.hp<4?3:2;touch(e,p,io);
}
function kirby(e,p,s,c,io){
 e.heading??=0;e.restWait=Math.max(0,(e.restWait||0)-1);
 if(e.state==='pause'&&e.timer<=0){
  if(!e.restWait&&(p.x<e.x?1:0)===(e.heading&1))state(e,'inhale',255);
  else {e.heading=random(e)&3;e.velocity=[e.heading&1?-8/256:8/256,e.heading&2?8/256:-8/256];state(e,'hop',(random(e)&31)+32);}
 }else if(e.state==='hop'){if(!e.height)e.zspeed=16;hop(e,16,3);io.move(e,...e.velocity);if(e.timer<=0)state(e,'pause',(random(e)&31)+16);}
 else if(e.state==='inhale'){
  if(!(e.age&3))e.height+=Math.sign(12-e.height);const side=p.x<e.x?1:0;
  if(side===(e.heading&1)&&Math.abs(e.x-p.x)<4&&Math.abs(e.y-e.height/16-p.y)<3){const v=vector(p,{x:e.x,y:e.y-e.height/16},8/256);c.suction={dx:v[0],dy:v[1]};if(near({x:e.x,y:e.y-e.height/16},p,.3)&&capture(e,s,c,'anti-kirby',128))state(e,'swallow',128);}
  if(e.timer<=0){e.restWait=4*((random(e)&31)+8);state(e,'pause',16);}
 }else if(e.state==='swallow'){
  if(e.timer<=0){c.capture=null;io.damage({...e,unblockable:true,contactDamage:2});c.recoil=[e.heading&1?-1:1,0];c.hurt=12;state(e,'spit',12);}
 }else if(e.state==='spit'&&e.timer<=0){e.restWait=96;state(e,'pause',16);}
 e.facing=e.heading&1?'left':'right';e.spriteVariant=e.state==='swallow'?8+e.heading:e.heading*2+(e.state==='inhale'||e.state==='spit'?1:0);if(!['inhale','swallow','spit'].includes(e.state))touch(e,p,io);
}
export function tickSourceActor(id,e,p,s,c,io){
 if(!SOURCE_ACTOR_IDS.has(id))return false;
 e.age++;e.gait++;e.phaseAge++;e.timer--;e.iframe=Math.max(0,(e.iframe||0)-1);e.height??=0;e.hidden=false;e.invulnerable=false;
 if(e.burn){if(--e.burn===0)e.hp=0;return true;}if(e.fairy){e.hp=0;return true;}
 if(id===0x14)swordMoblin(e,p,c,io);else if(id===0x23)likeLike(e,p,s,c,io);else if(id===0x2a)laser(e,p,c,io);else if(id===0x50)boo(e,p,c,io);else if(id===0x57)pairodd(e,p,c,io);else if(id===0x7c||id===0x7e)flower(id,e,p,c,io);else if(id===0x88)armosKnight(e,p,c,io);else if(id===0x91)kirby(e,p,s,c,io);else if(id===0xa0)peahat(e,p,c,io);else if(id===0xba)bomber(e,p,c,io);else zombie(e,p,c,io);
 return true;
}

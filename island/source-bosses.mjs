// Individual handler translations. See enemy-port-audit.json for native labels
// and remaining arena / engine adaptations. No shared generic boss attack cycle.
export const SOURCE_BOSS_IDS=new Set([0x5e,0x60,0x81,0x89,0x92,0xe4]);
const dirs=[[1,0],[-1,0],[0,-1],[0,1]],names=['right','left','up','down'];
const byte=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
const state=(e,name,t)=>{e.state=name;e.timer=t;e.phaseAge=0;};
function aim(e,p){const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1;e.aim=[dx/n,dy/n];e.target={...p};e.facing=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';return e.aim;}
const near=(a,b,r=.75)=>Math.abs(a.x-b.x)<r&&Math.abs(a.y-b.y)<r;
function shot(c,e,p,kind='rock',speed=24/256){if(c.projectiles.length>=80)return;const [dx,dy]=aim(e,p);c.projectiles.push({x:e.x,y:e.y,dx,dy,facing:e.facing,kind,life:160,speed,owner:e.id});}
function jump(e,speed,gravity=2){e.zspeed??=speed;e.height=Math.max(0,(e.height||0)+e.zspeed/16);e.zspeed-=gravity;if(!e.height&&e.zspeed<0){e.zspeed=0;return true;}return false;}
function damage(e,p,io){if(!e.hidden&&e.height<6&&near(e,p,e.size*.45+.25))io.damage(e);}
function ghoma(e,p,c,io){
 e.vx??=(byte(e)&1?16:-16)/256;e.attackWait=Math.max(0,(e.attackWait||0)-1);e.open=false;
 if(e.state==='pause')state(e,'patrol',0);
 if(e.state==='patrol'){
  if(!io.move(e,e.vx,0))e.vx=-e.vx;
  if(p.y<e.y+.5){state(e,'warning',96);e.homeY=e.y;}
  else if(p.y-e.y<2.5&&!e.attackWait){e.attackWait=(byte(e)&127)+64;const choice=byte(e)&3;if(choice===0){e.homeY=e.y;state(e,'lunge-windup',96);}else if(choice===1)state(e,'eye-windup',64);}
 }else if(e.state==='warning'){
  io.move(e,(e.timer&4?8:-8)/256,0);
  if(e.timer<=0){e.vx=(p.x>e.x?24:-24)/256;state(e,'dash',(byte(e)&63)+96);}
 }else if(e.state==='dash'){if(!io.move(e,e.vx,0))e.vx=-e.vx;if(e.timer<=0)state(e,'patrol',0);}
 else if(e.state==='lunge-windup'){io.move(e,(e.timer&4?8:-8)/256,0);if(e.timer<=0){aim(e,p);if(byte(e)&2)e.aim=[0,1];state(e,'lunge',96);}}
 else if(e.state==='lunge'){if(e.y>=e.target.y-.5||e.timer<=0||!io.move(e,e.aim[0]/16,e.aim[1]/16))state(e,'return',96);}
 else if(e.state==='return'){if(e.y<=e.homeY||!io.move(e,0,-1/16)||e.timer<=0)state(e,'patrol',0);}
 else if(e.state==='eye-windup'&&e.timer<=0)state(e,'recover',48);
 else if(e.state==='recover'){e.open=true;if(e.timer===24)shot(c,e,p);if(e.timer<=1){e.open=false;state(e,'eye-close',64);}}
 else if(e.state==='eye-close'&&e.timer<=0)state(e,'patrol',0);
 e.spriteVariant=e.open?4:Math.floor(e.age/(e.state==='dash'?8:16))%3;damage(e,p,io);
}
function dodongo(e,p,c,io){
 e.heading??=3;e.open=e.state!=='digest';
 if(e.state==='pause'||e.state==='turn'){
  if(e.timer<=0){e.cycle++;const current=e.heading;let next=byte(e)&3;for(let tries=0;tries<12&&((next^current)&2)===0;tries++)next=byte(e)&3;if(((next^current)&2)===0)next=current<2?3:0;e.heading=next;state(e,'crawl',(byte(e)&31)+64);}
 }else if(e.state==='crawl'){
  const [dx,dy]=dirs[e.heading];if(!io.move(e,dx*6/256,dy*6/256)||e.timer<=0)state(e,'turn',0);
  const bomb=c.gear?.bombs.find(b=>b.age<=34&&near(e,b,.375));
  if(bomb){c.gear.bombs.splice(c.gear.bombs.indexOf(bomb),1);e.bombsEaten=(e.bombsEaten||0)+1;state(e,'digest',96);c.events.push({kind:'lift'});}
 }else if(e.state==='digest'){
  if(e.timer===36){c.effects.push({kind:'hit',x:e.x,y:e.y,life:12});c.events.push({kind:'hit'});}
  if(e.timer===32&&e.bombsEaten>=3)e.hp=0;
  if(e.timer<=0)state(e,'turn',48);
 }
 e.facing=names[e.heading];e.spriteVariant=e.heading;
 e.trail??=Array.from({length:64},()=>({x:e.x,y:e.y}));e.trail.unshift({x:e.x,y:e.y});e.trail.length=64;
 e.parts=[{x:e.x,y:e.y,variant:e.heading,render:'pair'}, {...e.trail[[33,34,35,34][(e.age>>2)&3]],variant:4,render:'pair'}];damage(e,p,io);
}
function rolling(e,p,c,io){
 const a=e.arena;e.bar??={x:a.x+.5,y:a.y,vx:0,phase:'rest',height:a.h};const bar=e.bar;
 if(bar.vx){const x=bar.x+bar.vx/256;if(x<a.x+.15||x>a.x+a.w-1.15){bar.vx=-Math.trunc(bar.vx/2);bar.phase='brake';c.events.push({kind:'hit'});}else bar.x=x;if(bar.phase==='brake'&&!(e.age&7)){bar.vx-=Math.sign(bar.vx);if(!bar.vx)bar.phase='rest';}}
 if(Math.abs(p.x-bar.x)<.5&&p.y>=bar.y&&p.y<=bar.y+bar.height&&(p.height||0)<1)io.damage({...e,x:bar.x,y:p.y,unblockable:true});
 if(e.state==='pause'){if(e.timer<=0)state(e,'approach',0);}
 else if(e.state==='approach'){const dx=Math.sign(bar.x-e.x);e.facing=dx<0?'left':'right';if(Math.abs(bar.x-e.x)<1){state(e,'push',24);}else io.move(e,dx*8/256,0);if(jump(e,12))e.zspeed=12;}
 else if(e.state==='push'&&e.timer<=0){bar.vx=e.x>bar.x?-16:16;bar.phase='roll';state(e,'wait',32);}
 else if(e.state==='wait'&&e.timer<=0){e.zspeed=e.hp<5?22:25;e.jumpX=e.x>bar.x?-1:1;state(e,'jump',64);}
 else if(e.state==='jump'){io.move(e,e.jumpX*(e.hp<5?20:16)/256,0);if(jump(e,25)){state(e,'pause',80);}}
 e.spriteVariant=e.height>=8?2:e.state==='push'||e.state==='wait'?0:1;damage(e,p,io);
}
function moblinKing(e,p,c,io){
 e.facing=p.x<e.x?'left':'right';
 if(e.state==='pause'){e.volleyTicks??=0;e.shotWait=(e.shotWait||0)-1;
  if(e.shotWait<=0){e.shotWait=(byte(e)&63)+48;e.shotWindup=24;e.volleyTicks++;}
  if(e.shotWindup){if(--e.shotWindup===12){const dx=p.x<e.x?-1:1;shot(c,e,{x:e.x+dx*5,y:e.y},'arrow',32/256);}}
  else {if(!e.height){const target={x:p.x+(p.x<e.x?3:-3),y:p.y};const dx=target.x-e.x,dy=target.y-e.y,n=Math.hypot(dx,dy)||1;e.hop=[dx/n*12/256,dy/n*12/256];e.zspeed=16;}io.move(e,...(e.hop||[0,0]));}
  jump(e,16,3);
  if(e.timer<=0){e.chargeDirection=p.x<e.x?-1:1;state(e,'warning',48);}
 }else if(e.state==='warning'&&e.timer<=0){state(e,'charge',34);}
 else if(e.state==='charge'){
  e.facing=e.chargeDirection<0?'left':'right';
  if(!io.move(e,e.chargeDirection*40/256,0)){e.zspeed=40;e.exposed=96;state(e,'recover',96);c.events.push({kind:'hit'});}
  else if(e.timer<=0)state(e,'miss',64);
 }else if(e.state==='recover'){jump(e,40,3);if(e.timer<=0){e.exposed=0;state(e,'pause',240);}}
 else if(e.state==='miss'&&e.timer<=0)state(e,'pause',240);
 e.spriteVariant=e.state==='recover'?12+((e.age>>3)&1):e.state==='charge'?4+((e.age>>2)&1):e.state==='warning'?2+((e.age>>3)&1):(e.age>>4)&1;
 if(e.state!=='recover')damage(e,p,io);
}
function hinox(e,p,c,io){
 if(e.hinoxHit){e.hinoxHit=false;state(e,'bomb-windup',32);}
 if(e.state==='pause'&&e.timer<=0){e.cycle++;if(e.cycle%2===0&&(byte(e)&1)){state(e,'warning',48);}else{e.heading=byte(e)&3;state(e,'walk',(byte(e)&31)|32);}}
 else if(e.state==='walk'){const [dx,dy]=dirs[e.heading];if(!io.move(e,dx*8/256,dy*8/256)||e.timer<=0)state(e,'pause',(byte(e)&15)|16);}
 else if(e.state==='warning'&&e.timer<=0){aim(e,p);state(e,'charge',32);}
 else if(e.state==='charge'){io.move(e,e.aim[0]*24/256,e.aim[1]*24/256);if(near(e,p,1.5)&&!p.height){state(e,'grab',79);c.capture={enemy:e.id,kind:'hinox',presses:0};}else if(e.timer<=0)state(e,'pause',32);}
 else if(e.state==='grab'){if(e.timer===32){c.capture=null;io.damage({...e,contactDamage:2,unblockable:true});c.recoil=[p.x<e.arena.x+e.arena.w/2?1:-1,1];c.hurt=16;}if(e.timer<=0){c.capture=null;state(e,'pause',80);}}
 else if(e.state==='bomb-windup'&&e.timer<=0){shot(c,e,p,'bomb',20/256);state(e,'pause',48);}
 e.facing=p.x<e.x?'left':'right';e.spriteVariant=(e.age>>(e.state==='warning'?3:4))&1;if(e.state!=='grab')damage(e,p,io);
}
function smasher(e,p,c,io){
 const a=e.arena;e.ball??={x:e.x-1,y:e.y,z:0,vz:0,vx:0,vy:0,held:false};const ball=e.ball;
 if(e.ballHeld){ball.held=true;ball.x=p.x;ball.y=p.y;ball.z=16;e.orb={x:p.x,y:p.y,height:16};state(e,'evade',48);}
 else if(ball.held){ball.held=false;ball.x=e.x-1;ball.y=e.y;}
 if(!ball.held){
  if(ball.vx||ball.vy){const proxy={...e,size:1,parts:[ball]};if(io.canMove(proxy,ball.x+ball.vx/256,ball.y))ball.x+=ball.vx/256;else ball.vx=-ball.vx/2;if(io.canMove(proxy,ball.x,ball.y+ball.vy/256))ball.y+=ball.vy/256;else ball.vy=-ball.vy/2;ball.z+=ball.vz/16;ball.vz-=2;if(ball.z<=0){ball.z=0;ball.vz=Math.abs(ball.vz/2)<7?0:Math.abs(ball.vz/2);ball.vx=Math.trunc(ball.vx/4);ball.vy=Math.trunc(ball.vy/4);}if(ball.playerOwned&&ball.z<24&&near(ball,e,1)){io.hit(e,2,'thrown');ball.playerOwned=false;ball.vx=-ball.vx/2;ball.vy=-ball.vy/2;}if(!ball.playerOwned&&ball.z<6&&near(ball,p,.65))io.damage({...e,x:ball.x,y:ball.y,unblockable:true});}
  e.orb={x:ball.x,y:ball.y,height:ball.z};e.orbWarning=ball.z>0?1:0;
 }
 if(e.state==='pause'||e.state==='retrieve'){
  e.state='retrieve';const dx=ball.x-e.x,dy=ball.y-e.y,n=Math.hypot(dx,dy)||1;
  if(!ball.held&&!ball.vx&&!ball.vy){if(n<.75)state(e,'lift',31);else io.move(e,dx/n/16,dy/n/16);}else state(e,'evade',48);
 }else if(e.state==='lift'){ball.x=e.x;ball.y=e.y;ball.z=16*(31-e.timer)/31;if(e.timer<=0)state(e,'aim',32);}
 else if(e.state==='aim'){ball.x=e.x;ball.y=e.y;ball.z=16;aim(e,p);io.move(e,e.aim[0]*4/256,e.aim[1]*4/256);if(e.timer<=0){ball.vx=Math.round(e.aim[0]*32);ball.vy=Math.round(e.aim[1]*32);ball.vz=24;state(e,'evade',32);}}
 else if(e.state==='evade'){if(!e.aim||e.timer<=0){const n=byte(e)&3;e.aim=[[12,-4],[-12,-4],[12,4],[-12,4]][n];e.timer=(byte(e)&31)+16;}io.move(e,e.aim[0]/256,e.aim[1]/256);if(!ball.held&&!ball.vx&&!ball.vy)state(e,'retrieve',0);}
 e.facing=p.x<e.x?'left':'right';e.spriteVariant=(e.facing==='right'?1:0)+(['lift','aim'].includes(e.state)?2:0);damage(e,p,io);
}
export function tickSourceBoss(id,e,p,c,io){if(!SOURCE_BOSS_IDS.has(id))return false;e.age++;e.gait++;e.phaseAge++;e.timer--;e.height??=0;e.hidden=false;e.iframe=Math.max(0,(e.iframe||0)-1);
 if(id===0x5e)ghoma(e,p,c,io);else if(id===0x60)dodongo(e,p,c,io);else if(id===0x81)rolling(e,p,c,io);else if(id===0xe4)moblinKing(e,p,c,io);else if(id===0x89)hinox(e,p,c,io);else smasher(e,p,c,io);
 return true;
}

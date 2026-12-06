// Hand-translated motion from the pinned LADX handlers. Speeds are signed
// sixteenth-pixels per tick; this game's world unit is sixteen pixels.
// Room coordinates/collision and seeded RNG are host adapters, not ROM emulation.
export const SOURCE_MOTION_IDS=new Set([0x15,0x16,0x17,0x29,0x59,0x87,0x8e,0xa1,0xdb]);
const X=[16,14,12,6,0,-6,-12,-14,-16,-14,-12,-6,0,6,12,14];
const Y=[0,6,12,14,16,14,12,6,0,-6,-12,-14,-16,-14,-12,-6];
const DIR=[[1,0],[0,1],[-1,0],[0,-1]],NAMES=['right','down','left','up'];
const byte=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
const phase=(e,state,t)=>{e.state=state;e.timer=t;e.phaseAge=0;};
function contact(e,p,io){for(const part of e.parts||[e])if(!part.hidden&&Math.abs(part.x-p.x)<(part.radius||.65)&&Math.abs(part.y-p.y)<(part.radius||.65)&&(part.height||0)<6){io.damage({...e,...part});break;}}
function history(e,delays){e.trail??=Array.from({length:128},()=>({x:e.x,y:e.y,height:e.z??e.height??0}));e.trail.unshift({x:e.x,y:e.y,height:e.z??e.height??0});e.trail.length=128;return delays.map(i=>({...e.trail[i]}));}
function moldorm(e,p,io,big){
 e.state='slither';e.angle??=(e.seed||0)&15;e.turn??=1;e.turnClock??=0;
 // The original calls the shared movement twice when enraged / down to 1 HP.
 const steps=big&&(e.hp<2||e.rage>0)?2:1;if(e.rage)e.rage--;
 e.turnClock--;
 for(let step=0;step<steps;step++){
  const body=history(e,big?[12,24,36,46]:[8,16]);
  e.parts=[{x:e.x,y:e.y,radius:big?1.1:.55,variant:big?[6,7,0,1,2,3,4,5][e.angle>>1]:[3,3,5,5,0,0,4,4,2,2,6,6,1,1,7,7][e.angle],render:big?'rect':'pair'},...body.map((q,i)=>({...q,radius:.5,variant:big?(i<2?0:i===2?1:2+((e.age>>3)&1)):8+i,render:'pair',weak:big&&i===3}))];
  if(big)e.tail=e.parts.at(-1);
  const dx=X[e.angle]/256,dy=Y[e.angle]/256;
  const bx=dx&&!io.canMove(e,e.x+dx,e.y),by=dy&&!io.canMove(e,e.x,e.y+dy);
  io.move(e,bx?0:dx,by?0:dy);
  if(bx||by){e.angle=bx?(dx>0?8:0):(dy>0?12:4);if(byte(e)&1)e.turn=-e.turn;e.timer=16;}
  if(e.turnClock<=0){e.turnClock=big?6:4;e.angle=(e.angle+e.turn+16)&15;}
  if(e.timer<=0){e.timer=(byte(e)&31)+16;e.turn=(byte(e)&2)-1;}
 }
 e.facing=NAMES[((e.angle+2)>>2)&3];contact(e,p,io);
}
function bounce(e,p,io,large){
 e.state='bounce';e.vx??=16/256;e.vy??=16/256;
 // Reflect each collided axis, never reverse both axes on a single wall.
 if(!io.canMove(e,e.x+e.vx,e.y))e.vx=-e.vx;
 if(!io.canMove(e,e.x,e.y+e.vy))e.vy=-e.vy;
 io.move(e,e.vx,e.vy);e.spriteVariant=(e.age>>3)&1;e.parts=[{x:e.x,y:e.y,radius:large?1:.55}];contact(e,p,io);
}
function snake(e,p,io){
 e.dashCooldown=Math.max(0,(e.dashCooldown||0)-1);e.heading??=0;
 if(e.state==='pause'&&e.timer<=0){e.heading=byte(e)&3;phase(e,'walk',(byte(e)&31)+48);}
 else if(e.state==='walk'&&e.timer<=0)phase(e,'pause',24);
 else if(e.state==='charge'&&e.timer<=0){phase(e,'pause',32);e.dashCooldown=64;}
 if(e.state!=='charge'&&!e.dashCooldown){const dx=p.x-e.x,dy=p.y-e.y;if(Math.abs(dx)<.5||Math.abs(dy)<.5){e.heading=Math.abs(dx)<.5?(dy>0?1:3):(dx>0?0:2);e.aim=DIR[e.heading];e.target={...p};phase(e,'charge',48);}}
 if(['walk','charge'].includes(e.state)){const [dx,dy]=DIR[e.heading],v=(e.state==='charge'?16:8)/256;if(!io.move(e,dx*v,dy*v)){phase(e,'pause',8);e.dashCooldown=32;}}
 e.facing=NAMES[e.heading];e.spriteVariant=((e.age>>(e.state==='charge'?2:3))&1)+(e.heading===0?2:0);contact(e,p,io);
}
function cueBall(e,p,io){
 const a=e.arena;e.circuit??=1;e.cueDirection??=0;
 if(e.cueHit){e.cueHit=false;e.cueSaved=e.cueDirection;if(byte(e)&1)e.circuit*=-1;phase(e,'spin',88);}
 if(e.state==='spin'){if(!(e.timer&3))e.cueDirection=(e.cueDirection+1)&3;if(e.timer<=0){e.cueDirection=(e.cueSaved+2)&3;phase(e,'patrol',0);}}
 else if(e.state==='corner'){if(e.timer<=1){e.cueDirection=(e.cueDirection+e.circuit+4)&3;phase(e,'patrol',0);}}
 else{
  e.state='patrol';const [dx,dy]=DIR[e.cueDirection],v=20/256;
  // Source room limits X=$20..$80, Y=$28..$68, translated into the host arena.
  const minX=a.x+.5,maxX=a.x+a.w-2.5,minY=a.y+.5,maxY=a.y+a.h-2;
  const x=e.x+dx*v,y=e.y+dy*v;
  if(x<minX||x>maxX||y<minY||y>maxY||!io.canMove(e,x,y)){phase(e,'corner',21);}else io.move(e,dx*v,dy*v);
 }
 e.facing=NAMES[e.cueDirection];e.spriteVariant=[6,7,0,1,4,5,2,3][e.cueDirection*2+((e.age>>3)&1)];contact(e,p,io);
}
function spark(e,p,io,clockwise){
 e.state='circuit';e.heading??=0;const side=clockwise?1:3;
 const open=d=>{const [x,y]=DIR[d];return io.canMove(e,e.x+x/16,e.y+y/16);};
 if(!open(e.heading))e.heading=(e.heading+4-side)&3;
 else if(open((e.heading+side)&3)){e.cornerClock??=9;if(--e.cornerClock===6)e.heading=(e.heading+side)&3;if(e.cornerClock<=0)e.cornerClock=null;}else e.cornerClock=null;
 const [dx,dy]=DIR[e.heading];io.move(e,dx/16,dy/16);e.facing=NAMES[e.heading];e.spriteVariant=(e.age>>1)&1;contact(e,p,io);
}
function lanmola(e,p,io){
 e.z??=-1;e.zspeed??=0;
 if(e.state==='pause'&&e.timer<=0){const a=e.arena;for(let n=0;n<16;n++){const x=a.x+.5+(byte(e)&7)/7*Math.max(0,a.w-2),y=a.y+.5+(byte(e)&7)/7*Math.max(0,a.h-2);if(io.canMove(e,x,y)){e.x=x;e.y=y;break;}}e.z=0;phase(e,'warning',24);e.trail=null;}
 else if(e.state==='warning'&&e.timer<=0){const a=e.arena,dx=a.x+a.w/2-e.x,dy=a.y+a.h/2-e.y,n=Math.hypot(dx,dy)||1;e.vx=Math.round(dx/n*8);e.vy=Math.round(dy/n*8);e.zspeed=8;phase(e,'rise',32);}
 else if(e.state==='rise'&&e.timer<=0){e.wave=32;phase(e,'crest',(byte(e)&31)+32);}
 else if(e.state==='crest'){if(!(++e.wave&1))e.zspeed+=e.wave&32?-1:1;if(e.timer<=0)phase(e,'dive',128);}
 else if(e.state==='dive'){e.zspeed=Math.max(-12,e.zspeed-1);if(!(e.age&7)){e.vx-=Math.sign(e.vx);e.vy-=Math.sign(e.vy);}if(e.timer<=0){phase(e,'pause',96);e.z=-1;}}
 if(['rise','crest','dive'].includes(e.state)){io.move(e,(e.vx||0)/256,(e.vy||0)/256);e.z+=e.zspeed/16;}
 e.height=Math.max(0,e.z);e.hidden=e.z<0||e.state==='pause';
 e.parts=[{x:e.x,y:e.y,height:e.height,hidden:e.hidden,variant:e.state==='dive'?2:Math.abs(e.vx||0)>Math.abs(e.vy||0)?e.vx<0?0:1:e.vy<0?3:2,render:'pair'},...history(e,[12,24,36,48,60,72]).map((q,i)=>({...q,variant:i===5?7+((e.age>>3)&1):4,render:'pair',hidden:q.height<0||e.state==='pause'}))];
 if(e.state==='warning'){e.hidden=true;e.parts=[];}contact(e,p,io);
}
export function tickSourceMotion(id,e,p,io){if(!SOURCE_MOTION_IDS.has(id))return false;
 e.age++;e.phaseAge++;e.gait++;e.timer--;e.height=0;e.hidden=false;e.iframe=Math.max(0,(e.iframe||0)-1);
 if(e.fairy){e.hp=0;return 'fairy';}
 if(id===0x29||id===0x59)moldorm(e,p,io,id===0x59);
 else if(id===0x15||id===0xdb)bounce(e,p,io,id===0xdb);
 else if(id===0xa1)snake(e,p,io);
 else if(id===0x8e)cueBall(e,p,io);
 else if(id===0x87)lanmola(e,p,io);
 else spark(e,p,io,id===0x17);
 return true;
}

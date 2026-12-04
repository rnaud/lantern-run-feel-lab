import * as one from './controller-one.mjs';
import * as two from './controller-two.mjs';
export const DT = 1 / 120;
export const CONFIG = Object.freeze({speed: 290, jump: 650, gravity: 1700, width: 3200});
export const PLATFORMS = [
  {x:0,y:420,w:640}, {x:260,y:350,w:120}, {x:450,y:295,w:100},
  {x:740,y:420,w:330}, {x:1160,y:375,w:300}, {x:1550,y:330,w:180},
  {x:1820,y:390,w:450}, {x:2370,y:350,w:260}, {x:2720,y:420,w:480}
];
export const SPARKS = [{x:310,y:320},{x:900,y:385},{x:1290,y:340},{x:2070,y:355},{x:2490,y:315}];
export const CHECKPOINTS = [{x:80,y:420},{x:1210,y:375},{x:1950,y:390}];
export const GOAL = 3090;
export function createGame(controller) {
  return {controller, p:{x:80,y:420,vx:0,vy:0,w:24,h:32,grounded:true,grace:0,buffer:0,cut:false},
    camera:{x:0,lead:0,facing:1}, collected:SPARKS.map(()=>false), checkpoint:0,
    started:false,won:false,paused:false,time:0,tick:0,falls:0,presses:0,jumps:0,
    events:[], particles:[], trail:[], respawnFlash:0, landing:0};
}
export function step(g, input, dt=DT) {
  if (g.won || g.paused || !g.started) return;
  g.events=[];g.time+=dt;g.tick++;
  const p=g.p;
  if(input.pressed)g.presses++;
  const oldGround=p.grounded;
  const jumped=(g.controller===1?one:two).control(p,input,dt,CONFIG);
  if(jumped){g.jumps++;g.events.push('jump');}
  p.x=Math.max(p.w/2,Math.min(CONFIG.width-p.w/2,p.x+p.vx*dt));
  const prevY=p.y;
  p.vy+=CONFIG.gravity*dt;
  p.y+=p.vy*dt;
  p.grounded=false;
  if(p.vy>=0){
    let floor=Infinity;
    for(const s of PLATFORMS)if(p.x+p.w/2>s.x && p.x-p.w/2<s.x+s.w && prevY<=s.y+0.01 && p.y>=s.y)floor=Math.min(floor,s.y);
    if(floor<Infinity){p.y=floor;p.vy=0;p.grounded=true;p.cut=false;}
  }
  if(p.grounded&&!oldGround){g.events.push('land');g.landing=0.1;}
  g.landing=Math.max(0,g.landing-dt);g.respawnFlash=Math.max(0,g.respawnFlash-dt);
  if(p.y>620){
    const c=CHECKPOINTS[g.checkpoint];
    Object.assign(p,{x:c.x,y:c.y,vx:0,vy:0,grounded:true,grace:0,buffer:0,cut:false});
    Object.assign(g.camera,{x:Math.max(0,c.x-400),lead:0,facing:1});
    g.falls++;g.respawnFlash=0.4;g.events.push('fall');
  }
  for(let i=1;i<CHECKPOINTS.length;i++){
    const c=CHECKPOINTS[i];
    if(g.checkpoint<i&&p.grounded&&Math.abs(p.x-c.x)<70&&Math.abs(p.y-c.y)<2){g.checkpoint=i;g.events.push('checkpoint');}
  }
  SPARKS.forEach((s,i)=>{
    if(!g.collected[i]&&Math.abs(p.x-s.x)<27&&Math.abs(p.y-18-s.y)<33){g.collected[i]=true;g.events.push('spark');}
  });
  if(p.x>GOAL-28&&p.grounded&&g.collected.every(Boolean)){g.won=true;g.events.push('win');}
  (g.controller===1?one:two).camera(g.camera,p,dt,960,CONFIG.width);
}

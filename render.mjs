import {PLATFORMS,SPARKS,CHECKPOINTS,GOAL} from './engine.mjs';
import {actor,platform,PALETTES} from './shared/art.mjs';
const W=960,H=540,palette=PALETTES.garden;
export function render(c,g,now){
  const t=now/1000,cam=g.camera.x,p=g.p;
  c.imageSmoothingEnabled=false;c.fillStyle=palette.foliage.ink;c.fillRect(0,0,W,H);
  c.fillStyle=palette.light;c.fillRect(Math.round(754-cam*.07),90,54,54);
  for(let layer=0;layer<3;layer++){
    c.fillStyle=[palette.foliage.dark,'#497c68',palette.foliage.mid][layer];
    for(let i=-1;i<12;i++){const x=Math.round(i*144-(cam*(.1+layer*.08)%144)),y=285+layer*47+Math.round(Math.sin(i*1.9+layer)*9)*3;c.fillRect(x,y,144,H-y);c.fillRect(x+24,y-24,96,24);}
  }
  c.save();c.translate(-Math.round(cam),0);
  for(const s of PLATFORMS){platform(c,s,'garden',s.w<200?48:72);for(let x=s.x+48;x<s.x+s.w-24;x+=144)actor(c,'fern',x,s.y,{scale:2});}
  actor(c,'sign',158,420,{scale:2});
  c.font='12px ui-sans-serif,system-ui';c.textAlign='center';c.fillStyle=palette.light;c.fillText('THE GARDENS →',158,375);
  CHECKPOINTS.slice(1).forEach((cp,i)=>actor(c,'hearth',cp.x,cp.y,{scale:3,on:g.checkpoint>i,frame:Math.floor(t*4)}));
  SPARKS.forEach((s,i)=>{if(!g.collected[i])actor(c,'moth',s.x,s.y+12+Math.round(Math.sin(t*2+i)*3),{scale:2,frame:Math.floor(t*4)});});
  actor(c,'bell',GOAL,420,{scale:6,on:g.won});
  c.fillStyle=palette.light;c.fillText(g.collected.every(Boolean)?'BRING IT HOME':'5 SPARKS TO LIGHT',GOAL,302);
  if(g.respawnFlash<=0||Math.sin(t*40)>0){
    c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(1+g.landing*.9,1-g.landing*1.2);
    actor(c,'hero',0,0,{scale:2,facing:p.vx< -10?'left':'right',frame:p.grounded&&Math.abs(p.vx)>5?Math.floor(g.time*9):0,on:true});c.restore();
  }
  for(let i=g.particles.length-1;i>=0;i--){const a=g.particles[i],age=t-a.born;if(age>.55){g.particles.splice(i,1);continue;}c.globalAlpha=1-age/.55;c.fillStyle=a.color;c.fillRect(Math.round(a.x+a.vx*age),Math.round(a.y+a.vy*age+70*age*age),3,3);}c.globalAlpha=1;
  c.restore();
  c.fillStyle=palette.light;c.font='10px ui-sans-serif,system-ui';c.textAlign='left';c.fillText('FLOATING GARDENS',28,516);
}

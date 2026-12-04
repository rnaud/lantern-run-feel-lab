import {PLATFORMS,SPARKS,CHECKPOINTS,GOAL} from './engine.mjs';
const W=960,H=540;
function round(c,x,y,w,h,r,fill){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
export function render(c,g,now){
  const t=now/1000,cam=g.camera.x,p=g.p;
  const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#182d43');sky.addColorStop(.65,'#476a73');sky.addColorStop(1,'#a0b7a0');c.fillStyle=sky;c.fillRect(0,0,W,H);
  c.fillStyle='#edcc99';c.beginPath();c.arc(754-cam*.07,153,54,0,Math.PI*2);c.fill();
  c.fillStyle='#dce9d5';for(let i=0;i<35;i++){let x=((i*173.71-cam*.08)%980+980)%980,y=30+(i*49.19)%210;c.globalAlpha=.2+.3*Math.sin(i+t*.3)**2;c.fillRect(x,y,i%3===0?2:1,2);}c.globalAlpha=1;
  for(let layer=0;layer<3;layer++){
    c.fillStyle=['#294956','#355b61','#49726d'][layer];c.beginPath();c.moveTo(0,H);
    for(let i=-1;i<12;i++){let x=i*180-(cam*(.1+layer*.08)%180),y=290+layer*45+Math.sin(i*1.9+layer)*40;c.lineTo(x,y);c.lineTo(x+90,y-55-layer*10);}c.lineTo(W,H);c.fill();
  }
  c.save();c.translate(-cam,0);
  for(const s of PLATFORMS){
    c.fillStyle='#102b3333';c.beginPath();c.ellipse(s.x+s.w/2,s.y+82,s.w*.44,12,0,0,Math.PI*2);c.fill();
    const dep=s.w<200?42:68;c.fillStyle='#253e42';c.beginPath();c.moveTo(s.x,s.y+5);c.lineTo(s.x+s.w,s.y+5);c.lineTo(s.x+s.w-12,s.y+dep*.7);c.lineTo(s.x+s.w*.7,s.y+dep);c.lineTo(s.x+20,s.y+dep-5);c.closePath();c.fill();
    round(c,s.x,s.y,s.w,13,5,'#7b9b76');round(c,s.x+3,s.y+3,s.w-6,3,2,'#b0c69a');
    c.strokeStyle='#44605b';c.lineWidth=1;for(let j=20;j<s.w-15;j+=48){c.beginPath();c.moveTo(s.x+j,s.y+16);c.lineTo(s.x+j+8,s.y+32);c.lineTo(s.x+j-4,s.y+46);c.stroke();}
    for(let j=12;j<s.w-12;j+=37){const h=5+Math.sin(j)*3;c.strokeStyle='#b5c997';c.beginPath();c.moveTo(s.x+j,s.y);c.lineTo(s.x+j-2,s.y-h);c.stroke();if(j%3===0){c.fillStyle='#e3ad92';c.fillRect(s.x+j-3,s.y-h-2,3,3);}}
    c.strokeStyle='#789b7a';for(let j=24;j<s.w;j+=120){c.beginPath();c.moveTo(s.x+j,s.y+12);c.quadraticCurveTo(s.x+j-12,s.y+54,s.x+j+2,s.y+76);c.stroke();c.fillStyle='#6a9275';c.beginPath();c.ellipse(s.x+j-5,s.y+49,5,2,.6,0,7);c.fill();}
  }
  // Signs and flags are identical in both builds.
  c.font='9px ui-sans-serif,system-ui';c.textAlign='center';c.fillStyle='#d2ddbf';c.fillText('THE GARDENS  →',158,388);c.fillStyle='#99b09a';c.fillRect(158,394,2,26);
  CHECKPOINTS.slice(1).forEach((cp,i)=>{c.fillStyle='#c4c6a1';c.fillRect(cp.x-3,cp.y-68,3,68);c.fillStyle=g.checkpoint>i?'#e5c98d':'#81998d';c.beginPath();c.moveTo(cp.x,cp.y-68);c.lineTo(cp.x+27,cp.y-62+Math.sin(t*2)*2);c.lineTo(cp.x,cp.y-50);c.fill();});
  SPARKS.forEach((s,i)=>{if(g.collected[i])return;const y=s.y+Math.sin(t*2+i)*3;c.save();c.translate(s.x,y);c.shadowBlur=16;c.shadowColor='#ffe2aa';c.fillStyle='#f8d991';c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(2,-2,8,0);c.quadraticCurveTo(2,2,0,10);c.quadraticCurveTo(-2,2,-8,0);c.quadraticCurveTo(-2,-2,0,-10);c.fill();c.restore();});
  c.fillStyle='#bcc7a2';c.fillRect(GOAL-3,305,6,115);round(c,GOAL-18,292,36,34,5,g.won?'#f6d58d':'#79958b');round(c,GOAL-12,298,24,22,2,g.won?'#fff4bb':'#304c50');
  if(g.collected.every(Boolean)){c.save();c.shadowColor='#ffe6a1';c.shadowBlur=30;c.fillStyle='#ffe5a4';c.beginPath();c.arc(GOAL,309,9+Math.sin(t*3),0,7);c.fill();c.restore();}
  c.fillStyle='#d9debd';c.fillText(g.collected.every(Boolean)?'BRING IT HOME':'5 SPARKS TO LIGHT',GOAL,278);
  if(g.respawnFlash<=0||Math.sin(t*40)>0){
    c.save();c.translate(p.x,p.y);const face=p.vx< -10?-1:1,walk=p.grounded?Math.sin(g.time*18)*Math.min(1,Math.abs(p.vx)/200):0;
    c.fillStyle='#142d3780';c.beginPath();c.ellipse(0,2,15,4,0,0,7);c.fill();
    c.scale(1+g.landing*.9,1-g.landing*1.2);
    round(c,-9,-9+walk*2,6,10,2,'#1b3540');round(c,3,-9-walk*2,6,10,2,'#1b3540');
    round(c,-12,-29,24,23,7,'#d98e67');round(c,-10,-28,20,9,4,'#efb18a');
    c.fillStyle='#f2d390';c.beginPath();c.moveTo(-face*9,-20);c.lineTo(-face*(19+Math.abs(p.vx)*.025),-15+Math.sin(t*9)*2);c.lineTo(-face*9,-14);c.fill();
    round(c,-7,-25,15,10,4,'#273b43');c.fillStyle='#fff5d3';c.fillRect(face>0?1:-5,-22,3,3);c.fillRect(face>0?6:0,-22,2,3);
    c.restore();
  }
  for(let i=g.particles.length-1;i>=0;i--){const a=g.particles[i];let age=t-a.born;if(age>.55){g.particles.splice(i,1);continue;}c.globalAlpha=1-age/.55;c.fillStyle=a.color;c.fillRect(a.x+a.vx*age,a.y+a.vy*age+70*age*age,3,3);}c.globalAlpha=1;
  c.restore();
  const fog=c.createLinearGradient(0,475,0,H);fog.addColorStop(0,'#92b6a000');fog.addColorStop(1,'#92b6a088');c.fillStyle=fog;c.fillRect(0,475,W,65);
  c.fillStyle='#d0ddc055';c.font='9px ui-sans-serif,system-ui';c.textAlign='left';c.fillText('FLOATING GARDENS',28,516);
}

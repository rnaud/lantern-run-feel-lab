import {SPECIALS,specialReady,specialBlock} from './specials.mjs?v=specials-1';
const text=(c,str,x,y,color='#fff2c3')=>{c.font='bold 6px monospace';c.textAlign='center';c.fillStyle='#233b33';c.fillText(str,x+1,y+1);c.fillStyle=color;c.fillText(str,x,y);};
// World-space, inside the spectacle renderer's player silhouette mask.
export function drawSpecialSites(c,run,skin,calm){
 if(!run.specials)return;
 for(const p of run.specials.sites){const def=SPECIALS[p.kind],ready=specialReady(run,p),x=p.x*16+8,y=p.y*16+8,d=Math.hypot(p.x-run.s.x,p.y-run.s.y),bob=calm?0:Math.round(Math.sin(run.tick/15)*2);
  c.fillStyle='#48664f';c.fillRect(x-12,y+4,24,7);c.fillStyle='#b4b58a';c.fillRect(x-11,y+3,22,5);c.strokeStyle=ready?def.color:'#788a6c';c.lineWidth=1;c.strokeRect(x-11,y+2,22,5);
  if(ready){c.fillStyle=def.color;c.fillRect(x-15,y-3,2,2);c.fillRect(x+13,y-3,2,2);c.fillRect(x-1,y+12,2,2);
   if(skin){if(p.kind==='heart')skin.reward(c,'heart',x-8,y-17+bob);else skin.item(c,def.icon,x-8,y-17+bob);}
   else{c.fillStyle=def.color;c.fillRect(x-4,y-12+bob,8,8);}
  }
  if(d<6)text(c,ready?def.short:Math.ceil((p.readyAt-run.tick)/60)+'s',x,y+22,ready?def.color:'#c3ccaa');
 }
}
export function drawSpecialDirections(c,run,camera){
 if(!run.specials)return;const {width,height}=camera,used=[];
 const sites=run.specials.sites.filter(p=>specialReady(run,p)&&!specialBlock(run,p)).sort((a,b)=>Math.hypot(a.x-run.s.x,a.y-run.s.y)-Math.hypot(b.x-run.s.x,b.y-run.s.y));
 c.save();
 let badgeY=10;for(const [key,name,color]of [['frenzyUntil','RUSH','#ffc075'],['vacuumUntil','PULL','#92e6ff']])if(run.specials[key]>run.tick){c.fillStyle='#20382ee8';c.fillRect(4,badgeY-7,53,13);text(c,name+' '+Math.ceil((run.specials[key]-run.tick)/60)+'s',30,badgeY+2,color);badgeY+=15;}
 for(const p of sites){let x=p.x*16+8-camera.x,y=p.y*16-camera.y;if(x>=12&&x<width-12&&y>=12&&y<height-12)continue;
  const dx=x-width/2,dy=y-height/2,scale=Math.min((width/2-22)/Math.max(1,Math.abs(dx)),(height/2-46)/Math.max(1,Math.abs(dy)));x=Math.round(width/2+dx*scale);y=Math.round(height/2+dy*scale);
  if(used.some(q=>Math.hypot(q.x-x,q.y-y)<32))continue;used.push({x,y});if(used.length>2)break;
  const a=Math.atan2(dy,dx),color=SPECIALS[p.kind].color;c.fillStyle='#20382ee8';c.fillRect(x-17,y-9,34,23);c.save();c.translate(x,y-2);c.rotate(a);c.fillStyle=color;c.beginPath();c.moveTo(5,0);c.lineTo(-3,-4);c.lineTo(-3,4);c.fill();c.restore();text(c,SPECIALS[p.kind].short,x,y+10,color);
 }
 c.restore();
}
export function drawSpecialMap(c,run){
 const a=run.w.areas.world,scale=c.canvas.width/a.w;c.save();c.imageSmoothingEnabled=false;c.clearRect(0,0,c.canvas.width,c.canvas.height);
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){c.fillStyle={wall:'#254b3c',lush:'#66934e',grass:'#87b261',path:'#ccb884',paving:'#e8d5a5'}[a.tiles[y][x]]||'#87b261';c.fillRect(x*scale,y*scale,scale,scale);}
 const v=run.w.view,x=Math.max(0,Math.min(a.w*16-v.width,run.s.x*16-v.width/2))/16,y=Math.max(0,Math.min(a.h*16-v.height,run.s.y*16-v.height/2))/16;c.strokeStyle='#ffffff66';c.lineWidth=1;c.strokeRect(x*scale,y*scale,v.width/16*scale,v.height/16*scale);
 for(const p of run.specials.sites){c.fillStyle='#20382e';c.fillRect(p.x*scale-3,p.y*scale-3,7,7);c.fillStyle=specialReady(run,p)?SPECIALS[p.kind].color:'#658578';c.fillRect(p.x*scale-2,p.y*scale-2,5,5);}
 c.fillStyle='#20382e';c.fillRect(Math.round(run.s.x*scale)-3,Math.round(run.s.y*scale)-3,7,7);c.fillStyle='#fff';c.fillRect(Math.round(run.s.x*scale)-1,Math.round(run.s.y*scale)-1,3,3);c.restore();
}

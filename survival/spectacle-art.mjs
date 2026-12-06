import {drawSpecialSites,drawSpecialDirections} from './special-art.mjs?v=specials-1';
const SHEETS={hit:{file:'10_weaponhit',cols:6,start:1,count:30},magic:{file:'1_magicspell',cols:9,start:1,count:74},fire:{file:'16_sunburn',cols:8,start:0,count:61},spin:{file:'7_firespin',cols:8,start:0,count:61},halo:{file:'8_protectioncircle',cols:8,start:0,count:61}};
export async function loadSpectacleArt(){const images={};await Promise.all(Object.entries(SHEETS).map(async([id,d])=>{try{const im=new Image();im.src=new URL('./assets/codemanu/'+d.file+'_spritesheet.png',import.meta.url);await im.decode();images[id]=im;}catch{images[id]=null;}}));return {images,sheets:SHEETS};}
const pixel=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function caption(c,str,x,y,color='#ffe18a',size=8){c.font=`bold ${size}px monospace`;c.textAlign='center';c.fillStyle='#233530';for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])c.fillText(str,Math.round(x)+dx,Math.round(y)+dy);c.fillStyle=color;c.fillText(str,Math.round(x),Math.round(y));}
function sprite(c,art,id,x,y,size,t){const d=art.sheets[id],im=art.images[id];if(!im){c.strokeStyle='#ffe18a';c.strokeRect(Math.round(x-size/5),Math.round(y-size/5),Math.round(size*2/5),Math.round(size*2/5));return;}const f=d.start+Math.min(d.count-1,Math.floor(Math.max(0,t)*d.count));c.drawImage(im,f%d.cols*100,Math.floor(f/d.cols)*100,100,100,Math.round(x-size/2),Math.round(y-size/2),size,size);}
function diamond(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(Math.round(x),Math.round(y-r));c.lineTo(Math.round(x+r*.65),Math.round(y));c.lineTo(Math.round(x),Math.round(y+r));c.lineTo(Math.round(x-r*.65),Math.round(y));c.fill();}
export function drawSpectacle(c,f,run,camera,art,{calm=false,skin=null}={}){
 const {s,p,c:combat}=run,{width,height}=camera;c.save();c.save();c.imageSmoothingEnabled=false;c.beginPath();c.rect(0,0,width,height);c.clip();c.translate(-camera.x,-camera.y);
 // Keep the player's silhouette clear of opaque celebration effects.
 c.save();c.beginPath();c.rect(camera.x,camera.y,width,height);c.rect(Math.round(s.x*16+1),Math.round(s.y*16-(p.height||0)),14,17);c.clip('evenodd');
 drawSpecialSites(c,run,skin,calm);
 if(!calm){
  for(const drop of s.pickups){if(drop.age<24)continue;const x=drop.x*16+8,y=drop.y*16+8,phase=(f.tick+drop.id.length*13)%40;diamond(c,x,y,5,'#233530');diamond(c,x,y,3,'#ffe18a');if(phase<14){pixel(c,x-5,y-6,2,2,'#fff4d0');pixel(c,x+5,y+3,1,3,'#fff4d0');}}
  for(const b of combat.gear.bombs)if(b.age>50){c.globalAlpha=.7;sprite(c,art,'spin',b.x*16+8,b.y*16+8,40,(b.age%60)/60);c.globalAlpha=1;}
  for(const q of combat.gear.shots){const x=q.x*16+8,y=q.y*16+8,dx=q.dx||0,dy=q.dy||0,tint=q.kind==='rod'?'#ffb955':q.kind==='boomerang'?'#d5a6ff':'#8cecff';for(let i=1;i<6;i++){c.globalAlpha=(6-i)*.12;pixel(c,x-dx*i*3-1,y-dy*i*3-1,i<3?3:2,i<3?3:2,tint);}c.globalAlpha=1;if(q.kind==='rod')sprite(c,art,'fire',x,y,32,(q.age%30)/30);if(q.kind==='boomerang'){c.strokeStyle=tint;c.strokeRect(Math.round(x-6),Math.round(y-6),12,12);}}
  if(combat.sword){const a=combat.sword,dir={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[a.facing],phase=a.tick/14;for(let i=0;i<12;i++){const angle=dir-1.15+phase*2.3-i*.065,r=18;pixel(c,s.x*16+8+Math.cos(angle)*r,s.y*16+8+Math.sin(angle)*r,3,3,i<4?'#fff5d2':'#e9b849');}}
 }
 for(const b of f.bursts){const t=1-b.life/b.maxLife,x=b.x*16+8,y=b.y*16+8;c.globalAlpha=(calm?.4:.85)*Math.min(1,b.life/8);
  if(b.kind==='blast'){sprite(c,art,'fire',x,y,b.size*(.65+Math.min(.35,t)),t);if(!calm){c.strokeStyle='#ffcc77';c.lineWidth=2;c.beginPath();c.arc(x,y,5+t*28,0,Math.PI*2);c.stroke();}}
  else if(b.kind==='level'){sprite(c,art,'halo',x,y,calm?52:b.size,t);}
  else if(b.kind==='pickup'){if(!calm)sprite(c,art,'hit',x,y,b.size,t);}
  else if(b.kind==='hurt'){c.strokeStyle='#ff927b';c.lineWidth=2;c.strokeRect(x-9-t*8,y-9-t*8,18+t*16,18+t*16);}
  else sprite(c,art,b.kind==='hit'?'hit':'magic',x,y,calm?Math.min(40,b.size):b.size,t);
 }
 c.globalAlpha=1;
 if(!calm)for(const q of f.particles){c.globalAlpha=Math.min(1,q.life/8);pixel(c,q.x,q.y,q.size,q.size,q.tint);}
 c.restore();c.globalAlpha=1;
 for(const q of f.labels){if(calm&&!q.big&&q.text.endsWith('XP'))continue;const age=q.maxLife-q.life;c.globalAlpha=Math.min(1,q.life/10);caption(c,q.text,q.x*16+8,q.y*16-2-Math.min(15,age*.45),q.tint,q.big?10:8);}
 c.globalAlpha=1;
 c.restore();
 // Chain counter occupies the HUD, never the aiming/escape area.
 if(f.chain>=2){caption(c,f.chain+' CHAIN',width-40,height+10,'#ffe18a',8);pixel(c,width-76,height+13,Math.round(72*Math.max(0,1-(f.tick-f.lastKill)/210)),1,'#ffe18a');}
 drawSpecialDirections(c,run,camera);
 if(f.banner){const b=f.banner,alpha=Math.min(1,b.life/15,(b.maxLife-b.life+1)/6);c.save();c.globalAlpha=alpha;c.fillStyle='#20382ee8';c.fillRect(width/2-82,7,164,28);caption(c,b.text,width/2,19,'#ffe18a',11);caption(c,b.sub,width/2,29,'#c5e9d4',6);c.restore();}
 c.save();c.beginPath();c.rect(0,0,width,height);c.clip();c.translate(-camera.x,-camera.y);
 // Render danger after world effects AND announcements.
 for(const e of combat.enemies)if(e.rangedWindup>0){pixel(c,e.x*16+4,e.y*16-11,8,12,'#293d42');pixel(c,e.x*16+7,e.y*16-9,2,5,'#fff0be');pixel(c,e.x*16+7,e.y*16-3,2,2,'#fff0be');}
 for(const q of combat.projectiles){const x=q.x*16+8,y=q.y*16+8;c.strokeStyle='#50232e';c.lineWidth=3;c.strokeRect(Math.round(x-4),Math.round(y-4),8,8);c.strokeStyle='#ff886c';c.lineWidth=1;c.strokeRect(Math.round(x-4),Math.round(y-4),8,8);}

 for(const e of run.pending){c.strokeStyle=e.elite?'#ffe887':'#b95146';c.lineWidth=1;c.beginPath();c.arc(e.x*16+8,e.y*16+9,e.elite?12:4+e.age/12,0,Math.PI*2);c.stroke();}
 c.restore();c.restore();
}

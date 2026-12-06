// Native NPC pixels, palettes and frame tables from the existing extraction.
import {text} from '../dungeon/tiles.mjs';
const INK='#303a3d',CREAM='#fff0bc';
export async function loadResidents(){
 const root=new URL('./reference/',import.meta.url),data=await fetch(new URL('residents.json?v=village-1',root)).then(r=>{if(!r.ok)throw Error('NPC manifest unavailable');return r.json();});
 const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL('residents.png?v=village-1',root);});
 return function drawResident(c,o,reduced=false){
  const actor=data.actors[o.residentId];if(!actor)throw Error('Unmapped resident '+o.residentId);
  const active=!o.talking&&!reduced,walking=o.activity==='walk',beat=active?Math.floor((walking?o.gait/5:o.workTick/24))%2:0;
  // The four-direction tables use down 0/1, up 2/3, right 4/5, left 6/7.
  // Limited source tables retain their real poses, without fabricated backs.
  let variant=actor.frames.length===8?({down:0,up:2,right:4,left:6}[o.facing]||0)+beat:actor.frames.length===3?(o.activity==='sweep'&&!o.talking?beat:2):['bera','moss'].includes(o.residentId)?(o.facing==='right'?2:0)+beat:(o.facing==='up'?2:0)+beat;
  const n=actor.frames[variant],x=Math.round(o.x*16),y=Math.round(o.y*16),hop=active&&['practice','celebrate'].includes(o.activity)?Math.max(0,Math.round(Math.sin(o.workTick/11)*2)):0;
  c.drawImage(image,n%16*16,Math.floor(n/16)*16,16,16,x,y-hop,16,16);
  if(o.talking){c.fillStyle=INK;c.fillRect(x+5,y-7,6,5);c.fillStyle=CREAM;c.fillRect(x+6,y-6,4,3);c.fillRect(x+7,y-2,1,1);}
 };
}
export function drawVillageProp(c,o){const x=o.x*16,y=o.y*16,f=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y+dy,w,h);};
 if(o.kind==='herbs'){for(const dx of [1,6,11]){f(dx,13,4,3,'#77523e');f(dx,13,4,1,'#c49261');f(dx+1,9,1,5,'#366349');f(dx,10,3,2,'#bfd38a');f(dx+2,11,2,1,'#69a263');}}
 if(o.kind==='chalk'){c.strokeStyle='#dfdfaa';c.lineWidth=1;c.strokeRect(x+2.5,y+9.5,5,5);c.strokeRect(x+8.5,y+9.5,5,5);}
 if(o.kind==='bread'){f(1,5,14,10,INK);f(2,5,12,7,'#ae7d4c');f(3,5,10,1,'#dfb579');f(4,7,7,3,'#e5bb76');f(5,7,1,2,CREAM);f(8,7,1,2,CREAM);}
}
function wrap(str,width=35){const rows=[''];for(const word of str.split(' ')){const i=rows.length-1;if(rows[i]&&(rows[i]+' '+word).length>width)rows.push(word);else rows[i]+=(rows[i]?' ':'')+word;}return rows;}
export function drawConversation(c,s){const q=s.conversation;if(!q)return;
 c.fillStyle='#203e37';c.fillRect(3,77,154,50);c.strokeStyle='#ebdba8';c.strokeRect(4.5,78.5,151,47);
 text(c,q.name,10,83,'#f7ca79');const rows=wrap(q.pages[q.page]);rows.forEach((line,i)=>text(c,line,10,93+i*7,CREAM));
 text(c,'A: '+(q.page===q.pages.length-1?'FINISH':'NEXT'),10,118,'#f7ca79');text(c,(q.page+1)+'/'+q.pages.length,138,118,'#f7ca79');
}

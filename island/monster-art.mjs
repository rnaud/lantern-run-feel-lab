import {monster} from './monsters.mjs?v=world16-1';
import {MONSTER_PARTS} from './native-monster-parts.mjs?v=world16-1';
export async function loadMonsters(){const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=new URL('./reference/monsters.png?v=world16-1',import.meta.url);});
 const pieces=new Image();await new Promise((resolve,reject)=>{pieces.onload=resolve;pieces.onerror=reject;pieces.src=new URL('./reference/monster-parts.png?v=world16-1',import.meta.url);});
 return function draw(c,e,x=e.x*16,y=e.y*16,tick=e.age||0,preview=false){const m=monster(e.kind);if(!m)return false;const warning=e.state==='warning';
  c.save();
  if(warning&&!preview){c.strokeStyle='#ffe8a0';c.setLineDash([2,2]);c.beginPath();c.ellipse(x+8,y+13,10,5,0,0,Math.PI*2);c.stroke();c.setLineDash([]);c.fillStyle='#fff2bf';c.fillRect(x+7,y-7,2,4);c.fillRect(x+7,y-1,2,1);}
  if(e.bar){const bar=e.bar,f=MONSTER_PARTS[m.id]?.find(f=>f.render==='bar'&&f.variant===((e.age>>3)&1));if(f){const n=f.index,dx=x-e.x*16,dy=y-e.y*16;for(let j=0;j<bar.height;j++)c.drawImage(pieces,n%16*64,Math.floor(n/16)*64,64,64,Math.round(bar.x*16+dx)-24,Math.round((bar.y+j)*16+dy)-24,64,64);}}
  if(e.orb&&m.id===0x92&&MONSTER_PARTS[m.id]?.some(f=>f.render==='ball')){const f=MONSTER_PARTS[m.id].find(f=>f.render==='ball'),n=f.index;c.drawImage(pieces,n%16*64,Math.floor(n/16)*64,64,64,Math.round(e.orb.x*16+x-e.x*16)-24,Math.round(e.orb.y*16+y-e.y*16-(e.orb.height||0))-24,64,64);}
  else if(e.orb){c.strokeStyle=e.orbWarning?'#f9da87':'#9d6750';c.beginPath();c.arc(e.orb.x*16+8,e.orb.y*16+8,7,0,Math.PI*2);c.stroke();}
  if(m.id===0x21&&MONSTER_PARTS[m.id]&&!e.hidden){const f=MONSTER_PARTS[m.id].find(f=>f.table&&f.variant===e.spriteVariant);if(f){const n=f.index;c.drawImage(pieces,n%16*64,Math.floor(n/16)*64,64,64,Math.round(x)-24,Math.round(y)-24,64,64);c.restore();return true;}}
  if(e.parts?.length&&MONSTER_PARTS[m.id]){
   const dx=x-e.x*16,dy=y-e.y*16;
   for(const part of [...e.parts].reverse()){
    if(part.hidden)continue;
    const pool=MONSTER_PARTS[m.id],f=pool.find(f=>f.render===part.render&&f.variant===part.variant)||pool.find(f=>f.render===part.render);
    if(!f)continue;const n=f.index;
    c.drawImage(pieces,n%16*64,Math.floor(n/16)*64,64,64,Math.round(part.x*16+dx)-24,Math.round(part.y*16+dy-(part.height||0))-24,64,64);
   }
   c.restore();return true;
  }
  if(e.hidden||e.carried){if(warning){c.fillStyle='#8d7760';c.fillRect(x+2,y+12,12,2);}c.restore();return true;}
  if(e.height>0){c.fillStyle='#41514888';c.fillRect(x+3,y+13,10,2);y-=e.height;}
  let frames=m.frames;if(m.behavior==='genie'){const f=frames.filter(f=>e.bottleBroken?f.subtype>=2:f.subtype===0);if(f.length)frames=f;}if(m.behavior==='nightmare'){const f=frames.filter(f=>f.form===(e.phase||0));if(f.length)frames=f;}
  // Body frames, not detached projectiles or an initial invisible/shadow pose.
  const area=f=>(f.box[2]-f.box[0])*(f.box[3]-f.box[1]),largest=Math.max(...frames.map(area));const substantial=frames.filter(f=>area(f)>(['boss','miniboss'].includes(m.category)?largest*.55:60));if(substantial.length)frames=substantial;
  const facing={right:0,left:1,up:2,down:3}[e.facing],direct=frames.filter(f=>f.direction===facing);if(direct.length>=2)frames=direct;
  const pose=e.spriteVariant??(e.kind==='tektite'?(e.state==='jump'?0:1):e.kind==='keese'?(e.state==='flight'?Math.floor(tick/8)%2:0):e.kind==='stalfos-aggressive'?(e.state==='jump'?2:Math.floor(tick/8)%2):m.behavior==='gohma'?(e.open?2:0):null);const f=(pose===null?null:frames.find(f=>f.variant===pose))||frames[Math.floor(tick/10)%frames.length];
  if(f){const n=f.index;if(e.flipped){c.translate(x+8,y+8);c.scale(1,-1);x=-8;y=-8;}
   c.drawImage(image,n%16*96,Math.floor(n/16)*96,96,96,Math.round(x)-40,Math.round(y)-40,96,96);
  }else if(m.behavior==='emitter'){c.fillStyle='#6b7570';c.fillRect(x+1,y+1,14,14);c.fillStyle='#303f40';c.fillRect(x+4,y+5,8,5);}
  if(!preview&&['boss','miniboss'].includes(m.category)){c.fillStyle='#293b37';c.fillRect(x-4,y+22,24,3);c.fillStyle='#ecc878';c.fillRect(x-4,y+22,24*Math.max(0,e.hp/e.maxHp),2);if(e.open||e.exposed){c.strokeStyle='#fff4ae';c.strokeRect(x+4.5,y+4.5,7,7);}}
  if(e.state==='shell'){c.strokeStyle=m.id===0xe9?'#e97f70':m.id===0xea?'#8bb76a':'#75a5d4';c.strokeRect(x+.5,y+.5,15,15);}
  if(e.symbol!==undefined){c.fillStyle=['#e88371','#8aca7a','#79addb'][e.symbol??0];c.fillRect(x+5,y-4,6,3);}
  c.restore();return true;
 };
}

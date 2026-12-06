// Selected PixelLab PNGs; gameplay, collision and attack timing remain owned by
// the existing simulation. Uncovered roles explicitly use the reference skin.
export function enemyFrame(e,frames,tick=0,preview=false){
 if(!frames?.length)return null;
 const walking=preview||['walk','patrol','chase','charge'].includes(e.state);
 return frames[walking?Math.floor((preview?tick:e.gait??tick)/8)%frames.length:0];
}
export async function loadPixelLabSkin(native){
 const root=new URL('./pixellab-expansion/runtime/',import.meta.url);
 const response=await fetch(new URL('atlas.json?v=1',root));
 if(!response.ok)throw Error('Could not load PixelLab atlas');
 const manifest=await response.json(),image=new Image();
 await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=new URL('atlas.png?v=1',root);});
 const draw=(c,id,x,y)=>{const f=manifest.sprites[id];if(!f)return false;c.drawImage(image,f.x,f.y,f.w,f.h,Math.round(x),Math.round(y),f.w,f.h);return true;};
 const props=new Set(manifest.props),items=new Set(manifest.items);
 const skin={...native,coverage:manifest.coverage,
  object(c,o,a,s,time,reduced){
   const size=o.type==='tree'?2:1;
   if(!props.has(o.type)||(o.w??size)!==size||(o.h??size)!==size)return native.object(c,o,a,s,time,reduced);
   const x=o.x*16,y=o.y*16;draw(c,o.type,x,y);
   // Preserve the established breakable/heavy rock markings.
   if(o.type==='rock'){
    if(o.breakable){c.fillStyle='#493d39';c.fillRect(Math.round(x)+7,Math.round(y)+3,2,5);c.fillRect(Math.round(x)+5,Math.round(y)+7,2,4);}
    if(o.heavy){c.fillStyle='#f9e3b1';c.fillRect(Math.round(x)+4,Math.round(y)+6,8,2);}
   }
  },
  item(c,id,x,y){const key=id.replace(/2$/,'');if(items.has(key)&&draw(c,'item-'+key,x,y))return;return native.item(c,id,x,y);},
  reward(c,id,x,y){if(items.has(id)&&draw(c,'item-'+id,x,y))return;return native.reward(c,id,x,y);},
  monster(c,e,x=e.x*16,y=e.y*16,tick=e.age||0,preview=false){
   const frames=manifest.animations[e.kind]?.[e.facing||'down'];
   if(!frames)return native.monster(c,e,x,y,tick,preview);
   if(e.hidden||e.carried)return true;
   if(e.state==='warning'&&!preview){c.fillStyle='#fff2bf';c.fillRect(Math.round(x)+7,Math.round(y)-7,2,4);c.fillRect(Math.round(x)+7,Math.round(y)-1,2,1);}
   if(e.height>0){c.fillStyle='#41514888';c.fillRect(Math.round(x)+3,Math.round(y)+13,10,2);y-=e.height;}
   c.save();if(e.flipped){c.translate(Math.round(x)+8,Math.round(y)+8);c.scale(1,-1);x=-8;y=-8;}
   draw(c,enemyFrame(e,frames,tick,preview),x,y);c.restore();return true;
  },
  effect(c,e){
   if(e.kind==='death'&&manifest.animations[e.enemyKind]&&(e.age||0)<12){skin.monster(c,{...e,kind:e.enemyKind,hidden:false,carried:false,state:'pause'},e.x*16,e.y*16,e.age,true);return true;}
   return native.effect(c,e);
  }
 };
 return skin;
}

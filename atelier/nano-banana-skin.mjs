// Nano Banana 3 asset swap at 2x sprite density. Each covered native atlas
// cell maps to a 2x region of runtime/atlas.png. The native renderer keeps
// choosing poses, positions, clipping and timing; only covered blits are
// redirected, with the native destination rect, so a 2x backing canvas shows
// the extra detail. Uncovered cells and all terrain still draw native art.
export async function loadNanoBananaSkin(native){
 const root=new URL('./nano-banana/runtime/',import.meta.url);
 const response=await fetch(new URL('manifest.json?v=2',root));
 if(!response.ok)throw Error('Could not load Nano Banana manifest');
 const manifest=await response.json(),D=manifest.density||1;
 const atlas=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Could not load Nano Banana atlas'));im.src=new URL('atlas.png?v=2',root);});
 const cells=new Map(Object.entries(manifest.atlases));
 const find=(list,sx,sy,sw,sh)=>list.find(([x,y,w,h])=>sx>=x&&sy>=y&&sx+sw<=x+w&&sy+sh<=y+h);
 const wrap=c=>new Proxy(c,{get(target,key){
  if(key==='drawImage')return(image,...args)=>{
   if(args.length===8){
    const list=cells.get(image?.src?.split('/').pop().split('?')[0]);
    const [sx,sy,sw,sh,dx,dy,dw,dh]=args,cell=list&&find(list,sx,sy,sw,sh);
    if(cell)return target.drawImage(atlas,cell[4]+(sx-cell[0])*D,cell[5]+(sy-cell[1])*D,sw*D,sh*D,dx,dy,dw,dh);
   }
   return target.drawImage(image,...args);
  };
  const value=target[key];return typeof value==='function'?value.bind(target):value;
 },set(target,key,value){target[key]=value;return true;}});
 const drawProp=(c,id,x,y)=>{const r=manifest.props[id];if(!r)return false;c.drawImage(atlas,r[0],r[1],r[2],r[3],Math.round(x),Math.round(y),r[2]/D,r[3]/D);return true;};
 const skin={...native,density:D,coverage:manifest,
  object(c,o,a,s,time,reduced){
   const size=o.type==='tree'?2:1,id=o.type==='chest'?(s.opened.includes(o.id)?'chest-open':'chest-closed'):o.type;
   if(!manifest.props[id]||(o.w??size)!==size||(o.h??size)!==size)return native.object(wrap(c),o,a,s,time,reduced);
   const x=o.x*16,y=o.y*16;drawProp(c,id,x,y);
   // Keep the established breakable/heavy rock cues readable.
   if(o.type==='rock'){
    if(o.breakable){c.fillStyle='#16262a';c.fillRect(Math.round(x)+7,Math.round(y)+5,2,4);c.fillRect(Math.round(x)+5,Math.round(y)+8,2,3);}
    if(o.heavy){c.fillStyle='#f3e3b8';c.fillRect(Math.round(x)+4,Math.round(y)+7,8,2);}
   }
  }
 };
 for(const method of ['hero','monster','action','item','reward','pickup','effect','resident'])
  if(typeof native[method]==='function')skin[method]=(c,...args)=>native[method](wrap(c),...args);
 return skin;
}

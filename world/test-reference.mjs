import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from './browser-tools.mjs';
const b=await browser(),base=process.env.WORLD_URL||'http://127.0.0.1:8765/';
try{
 await b.navigate(base);
 const checks=await b.ev(`(async()=>{
  const root=new URL('./world/',${JSON.stringify(base)}),{generate}=await import(new URL('generate.mjs',root)),{initial}=await import(new URL('game.mjs',root)),{createRenderer}=await import(new URL('art.mjs',root)),{loadReferenceArt,REFERENCE_ROLES}=await import(new URL('reference-art.mjs',root));
  const skin=await loadReferenceArt(),w=generate(),r=createRenderer(w,skin),s=initial(w),check=(v,m)=>{if(!v)throw Error(m);};
  const coverage=new Set(Object.values(w.areas).flatMap(a=>a.objects.map(o=>o.type)));check(REFERENCE_ROLES.every(t=>coverage.has(t)),'Missing object role fixture');
  check(Object.keys(skin.data.contexts).length===100,'Missing capture context');check(skin.data.verification.total_observed_cells===8000,'Missing observed cells');check(skin.data.verification.matching_observed_cells===8000,'Source overlay reconstruction is inexact');check(skin.data.contexts['ow-00-a1'].objects[4]!==skin.data.contexts['ow-00-a1'].objects[255],'Base grass collapsed into solid green');check(new Set(Array.from({length:11},(_,i)=>skin.data.contexts['ow-00-a1'].objects[245+i])).size===11,'Grass overlay edges missing');
  const cv=document.createElement('canvas');cv.width=48;cv.height=64;const ctx=cv.getContext('2d');
  const pixels=(o,a,state)=>{ctx.clearRect(0,0,48,64);skin.object(ctx,{...o,x:0,y:0},a,state,0,true);return cv.toDataURL();};
  for(const a of Object.values(w.areas))for(const o of a.objects){pixels(o,a,s);if(o.type==='brazier'&&!o.always){const lit=structuredClone(s);lit.lit.push(o.id);check(pixels(o,a,s)!==pixels(o,a,lit),'Lit/unlit brazier indistinguishable in '+a.theme);}if(o.type==='chest'){const open=structuredClone(s);open.opened.push(o.id);check(pixels(o,a,s)!==pixels(o,a,open),'Open/closed chest indistinguishable in '+a.id);}}
  const review=document.createElement('canvas');review.id='door-review';review.width=480;review.height=288;review.style='width:960px;height:576px;image-rendering:pixelated;background:white;position:absolute;top:0;left:0;z-index:1000';document.body.append(review);const c=review.getContext('2d');
  for(let i=0;i<3;i++){const a=w.dungeons[i].areas.find(a=>a.role==='lamps'),link=a.links.find(l=>l.locked),before=initial(w);before.area=a.id;const after=structuredClone(before);after.lit=[...a.required];ctx.clearRect(0,0,48,64);ctx.save();ctx.translate(-link.x*16,-link.y*16);skin.tile(ctx,a,before,w,link.x,link.y);ctx.restore();const closed=cv.toDataURL();ctx.clearRect(0,0,48,64);ctx.save();ctx.translate(-link.x*16,-link.y*16);skin.tile(ctx,a,after,w,link.x,link.y);ctx.restore();check(closed!==cv.toDataURL(),'Open/closed shutter indistinguishable in '+a.theme);
   for(let solved=0;solved<2;solved++){const state=solved?after:before;state.x=5;state.y=4;c.save();c.translate(i*160,solved*144);r.draw(c,state,0,null,{reduced:true});c.restore();}
  }
  return ['100 source contexts reconstruct all 8,000 observed cells exactly; short grass and all 11 overlay variants remain distinct','Every generated object role has a reference rendering','Lit/unlit braziers and open/closed chests produce distinct images in every generated interior','Closed/open shutter changes visible pixels in all three dungeon palettes'];
 })()`);
 await b.shot('reference-doors','#door-review');assert.equal(b.errors.length,0,JSON.stringify(b.errors));
 writeFileSync(new URL('./reference-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Pixel difference confirms visible state change, not human recognition','Curated mappings require visual review; unobserved atlas candidates are not all valid graphics']},null,2)+'\n');console.log(checks.join('\n'));
}finally{b.close();}

import {CATALOG,KNOBS,normalize,drawAsset} from './recipes.mjs?v=village-1';
// Bounds checks render without a clipping rectangle: a spill cannot hide behind
// the editor viewport. This guards the terrain/neighbor overdraw failure mode.
export function validateRecipeBounds(){
 const failures=[];let cases=0;
 for(const a of CATALOG)for(const extreme of [2,3])for(const facing of ['down','left','up','right']){
  const recipe=normalize({params:Object.fromEntries(KNOBS.map(k=>[k[0],k[extreme]]))});
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');drawAsset(c,a.id,32,32,{recipe,facing,frame:8,tick:12});
  const pixels=c.getImageData(0,0,128,128).data;let spill=false;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++)if(pixels[(y*128+x)*4+3]&&(x<32||y<32||x>=32+a.size||y>=32+a.size))spill=true;
  if(spill)failures.push({asset:a.id,extreme,facing});cases++;
 }
 return {passed:failures.length===0,cases,failures};
}

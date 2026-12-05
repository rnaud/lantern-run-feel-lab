import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';import {browser} from '../world/browser-tools.mjs';
const b=await browser();
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:8765/region/quality/'});for(let i=0;i<100;i++){await b.wait(50);if(await b.ev('!!window.review'))break;}
 assert(await b.ev('!!window.review'),'Review fixture loaded');
 const seeds=await b.ev('review.seeds');
 for(const seed of seeds){await b.ev(`review.show(${JSON.stringify(seed)})`);
 const images=await b.ev(`(()=>{const cv=document.createElement('canvas');cv.width=640;cv.height=576;const c=cv.getContext('2d');[...document.querySelectorAll('#screens canvas')].forEach((v,i)=>c.drawImage(v,i%4*160,Math.floor(i/4)*144));return {screens:cv.toDataURL(),atlas:document.querySelector('#map').toDataURL()};})()`);
 for(const [kind,data]of Object.entries(images))writeFileSync(new URL(`./quality/${seed}-${kind}.png`,import.meta.url),Buffer.from(data.split(',')[1],'base64'));
 }
 // Exact pixel regression: banks are adjacent to a full tree footprint. All
 // opaque tree pixels must survive in the final atlas after shoreline rendering.
 const proof=await b.ev(`(async()=>{
 const {generate}=await import('../generate.mjs?v=quality-2'),{initial}=await import('../model.mjs?v=quality-2'),{createRenderer}=await import('../../world/art.mjs?v=quality-2');
 const w=generate('layer-fixture'),a=w.areas.world;a.tiles=a.tiles.map(r=>r.map(()=>'grass'));a.biomes=a.biomes.map(r=>r.map(()=>'meadow'));a.objects=[];w.landmarks=[];
 for(let y=3;y<5;y++)for(let x=3;x<5;x++)a.tiles[y][x]='wall';for(let y=2;y<6;y++)a.tiles[y][5]='water';a.water=a.tiles.map(r=>r.map(t=>t==='water'));
 const cv=document.createElement('canvas');cv.width=640;cv.height=512;const c=cv.getContext('2d');createRenderer(w,review.skin).atlas(c,initial(w));
 const im=await new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.src='../../world/reference/scenery.png?v=quality-2';});const src=document.createElement('canvas');src.width=32;src.height=32;src.getContext('2d').drawImage(im,0,0,32,32,0,0,32,32);
 const expected=src.getContext('2d').getImageData(0,0,32,32).data,actual=c.getImageData(48,48,32,32).data;let checked=0,mismatches=0;for(let i=0;i<expected.length;i+=4)if(expected[i+3]===255){checked++;for(let j=0;j<4;j++)if(expected[i+j]!==actual[i+j]){mismatches++;break;}}
 return {checked,mismatches,image:cv.toDataURL()};})()`);
 assert(proof.checked>600);assert.equal(proof.mismatches,0,'Shoreline cannot overwrite any opaque tree pixel');writeFileSync(new URL('./quality/tree-bank-fixture.png',import.meta.url),Buffer.from(proof.image.split(',')[1],'base64'));
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));writeFileSync(new URL('./quality/render-results.json',import.meta.url),JSON.stringify({passed:true,seeds,screens:seeds.length*16,treeBankPixelsChecked:proof.checked,mismatches:proof.mismatches,browserErrors:b.errors.length,limits:['Static fixtures exercise the real renderer; visual judgment is manual, not inferred from this assertion']},null,2)+'\n');console.log({seeds:seeds.length,screens:seeds.length*16,treePixels:proof.checked});
}finally{b.close();}

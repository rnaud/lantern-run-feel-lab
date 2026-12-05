// Native review views, not claimed to be first-time human playthroughs.
import {writeFileSync} from 'node:fs';
import {browser} from './browser-tools.mjs';
const before=process.argv.includes('--before'),base=process.env.QUALITY_URL||(before?'https://rnaud.github.io/lantern-run-feel-lab/':'http://127.0.0.1:8765/'),prefix=before?'before':'after',b=await browser();
try{
 await b.navigate(base+'?seed=lantern-valley');
 const capture=await b.ev(`(async()=>{
  const root=new URL('./world/',location.href),{generate}=await import(new URL('generate.mjs',root)),{initial,walkable}=await import(new URL('game.mjs',root)),{createRenderer}=await import(new URL('art.mjs',root)),{loadReferenceArt}=await import(new URL('reference-art.mjs',root));
  const w=generate('lantern-valley'),s=initial(w),a=w.areas.world,r=createRenderer(w,await loadReferenceArt());if(w.version!==${JSON.stringify(before?'wayfarer-1':'wayfarer-2')})throw Error('Wrong review version: '+w.version);
  const nearest=p=>{for(let radius=0;radius<10;radius++)for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++)if(walkable(w,s,p.x+dx,p.y+dy))return{x:p.x+dx,y:p.y+dy};throw Error('No review stance');};
  const bridge=[];for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(a.tiles[y][x]==='bridge')bridge.push({x,y});
  const points={village:w.start,forest:nearest({x:40,y:24}),cliff:${before?'{x:20,y:22}':'{x:a.terraces[0].stairX,y:a.terraces[0].faceY-1}'},crossing:bridge[Math.floor(bridge.length/2)]};
  const canvas=document.createElement('canvas');canvas.width=160;canvas.height=128;const ctx=canvas.getContext('2d'),images={};for(const [name,p]of Object.entries(points)){r.draw(ctx,{...s,...p},0,null,{reduced:true});images[name]=canvas.toDataURL();}
  canvas.width=960;canvas.height=768;r.atlas(ctx,s);images.atlas=canvas.toDataURL();return{version:w.version,seed:w.seed,points,images};
 })()`);
 for(const[name,data]of Object.entries(capture.images))writeFileSync(new URL('./quality/'+prefix+'-'+name+'.png',import.meta.url),Buffer.from(data.split(',')[1],'base64'));
 delete capture.images;writeFileSync(new URL('./quality/'+prefix+'-views.json',import.meta.url),JSON.stringify(capture,null,2)+'\n');console.log(capture);
}finally{b.close();}

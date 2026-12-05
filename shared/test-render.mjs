import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const target=(await(await fetch('http://127.0.0.1:9337/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
ws.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}});
const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
async function ev(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
await call('Page.navigate',{url:'http://127.0.0.1:8765/lab/classic.html'});for(let n=0;n<100;n++){if(await ev('!!window.feelLabTest'))break;await new Promise(r=>setTimeout(r,50));}
const result=await ev(`(async()=>{
 const {actor,PALETTES}=await import('/shared/art.mjs'),{sprite}=await import('/dungeon/tiles.mjs'),{create,step}=await import('/lab/core.mjs'),{render}=await import('/lab/draw.mjs');
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 let identities=0;for(const type of ['hero','keeper','stone','socket','moth','fern','hearth','bell','eye','lantern','lily','skiff','amber'])for(const frame of [0,1]){
 const a=canvas(16,16),b=canvas(16,16);sprite(a.getContext('2d'),type,0,0,{frame,palette:PALETTES.garden});actor(b.getContext('2d'),type,8,16,{scale:1,frame});if(!equal(pixels(a),pixels(b)))throw Error('Sprite mismatch '+type);identities++;
 }
 const parity=[];for(const study of ['movement','camera','audio']){const a=canvas(960,540),b=canvas(960,540);render(a.getContext('2d'),create(study,false));render(b.getContext('2d'),create(study,true));if(!equal(pixels(a),pixels(b)))throw Error('Unexpected art difference '+study);parity.push(study);}
 const strip=canvas(6*160,140),sc=strip.getContext('2d'),game=canvas(960,540),gc=game.getContext('2d');sc.fillStyle='#20382e';sc.fillRect(0,0,960,140);
 const g=create('animation',true);g.started=true;let contactSamples=0;
 for(let i=0;i<100;i++){step(g,{x:1});render(gc,g);for(const foot of g.p.feet)if(foot!==null){const x=Math.round(foot)-Math.round(g.camera.x),y=Math.round(g.p.y)-1,rgba=gc.getImageData(x,y,1,1).data;if(rgba[0]!==48||rgba[1]!==56||rgba[2]!==66)throw Error('Boot lost contact '+i+': '+Array.from(rgba));contactSamples++;}
 if([0,16,32,48,64,80].includes(i)){const n=i/16;sc.drawImage(game,Math.round(g.p.x-g.camera.x)-40,g.p.y-58,80,64,n*160,0,160,128);sc.fillStyle='#fff1c9';sc.font='10px monospace';sc.fillText(Math.round(g.simTime*1000)+' ms',n*160+6,138);}}
 const combat=canvas(960,240),cc=combat.getContext('2d');for(const [n,phase]of [0.5,1.2,1.72,2.1].entries()){const e=create('combat',true);e.enemy.phase=phase;render(gc,e);cc.drawImage(game,460,260,240,200,n*240,0,240,200);cc.fillStyle='#20382e';cc.fillRect(n*240,200,240,40);cc.fillStyle='#fff1c9';cc.font='14px monospace';cc.fillText(['Ready','Windup','Strike','Recovery'][n],n*240+12,225);}
 return {identities,parity,contactSamples,contacts:strip.toDataURL(),combat:combat.toDataURL()};})()`);
assert(result.contactSamples>0);mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
for(const [key,name]of [['contacts','animation-contacts'],['combat','combat-poses']])writeFileSync(new URL('./screenshots/'+name+'.png',import.meta.url),Buffer.from(result[key].split(',')[1],'base64'));
delete result.contacts;delete result.combat;writeFileSync(new URL('./render-review.json',import.meta.url),JSON.stringify({passed:true,...result,limitations:['Controlled browser render fixtures, not a human preference or motion-quality assessment','Contact samples check visible boot pixels against the simulation stance anchor']},null,2)+'\n');console.log(result);ws.close();

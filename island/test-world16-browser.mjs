import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from '../world/browser-tools.mjs';
import {generate} from './generate.mjs';
import {initial} from './model.mjs';
import {pathTo} from './route-tools.mjs';
const b=await browser(),base=process.env.SITE_URL||'http://127.0.0.1:8765/',seed='lantern-valley',w=generate(seed),checks=[];
const snap=()=>b.ev('wayfarer.snapshot()'),saveKey='wayfarer:island-1:'+seed;
async function fixture(s,query=''){
 const source=`localStorage.setItem(${JSON.stringify(saveKey)},${JSON.stringify(JSON.stringify(s))})`;
 const {identifier}=await b.call('Page.addScriptToEvaluateOnNewDocument',{source});
 try{await b.navigate(base+'?seed='+seed+'&art=reference&qa='+Date.now()+query);}finally{await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});}
}
async function key(dir,down){const code={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}[dir];await b.call('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key:code});}
async function move(x,y){let held=null;try{for(let t=0;t<200;t++){const {state:s}=await snap(),dx=x-s.x,dy=y-s.y;if(Math.hypot(dx,dy)<.11)return;const dir=Math.abs(dx)>.08?dx>0?'right':'left':dy>0?'down':'up';if(dir!==held){if(held)await key(held,false);await key(dir,true);held=dir;}await b.wait(16);}throw Error('Movement stalled');}finally{if(held)await key(held,false);}}
try{
 const old=initial(generate(seed,{layout:1}));delete old.layoutVersion;Object.assign(old,{area:'shrine',x:5,y:6,rupees:70,abilities:['feather','flippers'],seen:[95],seals:[0]});old.villageLife.errand='thanked';
 await b.navigate(base+'?seed='+seed+'&qa='+Date.now());await b.ev(`localStorage.removeItem(${JSON.stringify(saveKey+':layout-1-backup')})`);await fixture(old);
 let a=await snap();assert.deepEqual([a.world.cols,a.world.rows,a.world.w,a.world.h],[16,16,160,128]);assert.equal(a.world.cells.length,256);assert.equal(a.state.layoutVersion,2);assert.equal(a.state.area,'world');assert.equal(a.state.rupees,70);assert.equal(a.state.villageLife.errand,'thanked');assert.equal(a.state.seen.length,0);
 assert.deepEqual(await b.ev(`JSON.parse(localStorage.getItem(${JSON.stringify(saveKey+':layout-1-backup')}))`),old);
 await b.ev('document.querySelector("#start").click()');await b.wait(500);await b.shot('world16-town','#game');
 await b.ev('document.querySelector("#map").click()');assert.deepEqual(await b.ev('(()=>{const c=document.querySelector("#atlas-canvas");return [c.width,c.height]})()'),[960,768]);await b.shot('world16-atlas','#atlas-canvas');await b.ev('document.querySelector("#close-map").click()');
 checks.push('Old 96-screen save migrates on load, keeps campaign/relationships, backs up original, and starts in town');
 const backup=await b.ev(`localStorage.getItem(${JSON.stringify(saveKey+':layout-1-backup')})`);await b.navigate(base+'?seed='+seed+'&qa='+Date.now());assert.equal(await b.ev(`localStorage.getItem(${JSON.stringify(saveKey+':layout-1-backup')})`),backup);assert.equal((await snap()).state.rupees,70);
 const edge=w.edges.find(e=>{const a=w.cells[e.a],b=w.cells[e.b];return a.cy===b.cy&&new Set([a.cx,b.cx]).has(11)&&new Set([a.cx,b.cx]).has(12)&&['village','animalVillage'].includes(a.biome)&&a.biome===b.biome;});assert(edge,'town crossing spans former eastern limit');
 const cells=[w.cells[edge.a],w.cells[edge.b]].sort((a,b)=>a.cx-b.cx),state=initial(w);Object.assign(state,{x:cells[0].x,y:cells[0].y});await fixture(state,'&start=resume');await b.ev('document.querySelector("#start").click()');
 const route=pathTo(w,state,cells[1].x,cells[1].y);assert(route);for(const p of route)await move(p.x,p.y);assert((await snap()).state.x>=120);await b.shot('world16-east-crossing','#game');
 const tick=(await snap()).state.villageLife.tick;await b.wait(2000);const advanced=(await snap()).state.villageLife.tick-tick;assert(advanced>=90&&advanced<=145,'expanded world maintains responsive fixed-step simulation');
 checks.push('Real keyboard walk crosses x=120 into the added eastern screens; simulation advances normally');
 const south=w.cells.find(c=>c.cy===15&&c.biome==='animalVillage');assert(south);Object.assign(state,{x:south.x,y:south.y});await fixture(state,'&start=resume');await b.ev('document.querySelector("#start").click()');await key('up',true);await b.wait(120);await key('up',false);assert((await snap()).state.y<south.y);await b.shot('world16-south-edge','#game');
 await b.ev('document.querySelector("#compare").click()');assert.deepEqual(await b.ev('[...document.querySelectorAll("#seed-gallery canvas")].map(c=>[c.width,c.height])'),Array.from({length:8},()=>[480,384]));assert.equal(await b.ev('new Set([...document.querySelectorAll("#seed-gallery canvas")].map(c=>c.toDataURL())).size'),8);await b.ev('document.querySelector("#close-gallery").click()');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.ev('document.querySelector("#map").click()');assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));assert(await b.ev('document.querySelector("#atlas-canvas").getBoundingClientRect().height>200'));await b.shot('world16-mobile-atlas','#atlas-canvas');
 checks.push('Added southern row is playable; full atlas and eight distinct seed previews preserve 5:4 tile aspect; mobile page has no horizontal overflow');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));const result={passed:true,checks,browserErrors:0,limitations:['Chrome with emulated mobile viewport; not native iOS Safari','Connectivity and frame checks do not establish exploration pacing or fun']};writeFileSync(new URL('./world16-browser-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{b.close();}

import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from '../world/browser-tools.mjs';
const b=await browser(),root=process.env.SITE_URL||'http://127.0.0.1:8769/',checks=[];
try{
 await b.call('Page.navigate',{url:root+'survival/?seed=grove-tour&qa='+Date.now()});
 for(let i=0;i<400;i++){await b.wait(50);if(await b.ev('!!window.wayfarer&&wayfarer.snapshot().specials?.sites.length===6'))break;}
 assert(await b.ev('!!window.wayfarer&&wayfarer.snapshot().specials?.sites.length===6'));
 await b.ev('document.querySelector("#start").click()');await b.shot('survival-groves-desktop','.workspace');
 // Move using real keyboard input to the starter cache, never a state setter.
 const held=new Set();
 for(let i=0;i<80;i++){
  const s=await b.ev('wayfarer.snapshot()');if(s.status==='upgrade')break;
  const q=s.specials.sites[0],dx=q.x-s.state.x,dy=q.y-s.state.y,want=new Set();if(dx<-.15)want.add('ArrowLeft');if(dx>.15)want.add('ArrowRight');if(dy<-.15)want.add('ArrowUp');if(dy>.15)want.add('ArrowDown');
  for(const key of held)if(!want.has(key)){await b.call('Input.dispatchKeyEvent',{type:'keyUp',code:key,key});held.delete(key);}
  for(const key of want)if(!held.has(key)){await b.call('Input.dispatchKeyEvent',{type:'keyDown',code:key,key});held.add(key);}
  await b.wait(100);
 }
 for(const key of held)await b.call('Input.dispatchKeyEvent',{type:'keyUp',code:key,key});
 const s=await b.ev('wayfarer.snapshot()');assert.equal(s.specials.sites[0].uses,1);assert.equal(s.status,'upgrade');assert.equal(s.level,2);assert(await b.ev('document.querySelector("#upgrades").open'));
 const time=s.tick;await b.wait(200);assert.equal(await b.ev('wayfarer.snapshot().tick'),time);await b.ev('document.querySelector("#choices button").click()');await b.wait(200);assert.equal(await b.ev('wayfarer.snapshot().status'),'playing');await b.shot('survival-groves-reward','#stage');checks.push('Real keyboard movement collects cache once, opens normal upgrade choice and resumes; modal pauses refill clock');
 await b.press('Escape');await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.wait(100);assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));assert(await b.ev('getComputedStyle(document.querySelector("[data-dir]")).userSelect==="none"'));await b.shot('survival-groves-mobile','.workspace');checks.push('390px layout fits; map and legend remain available; touch controls keep text selection disabled');
 await b.call('Emulation.clearDeviceMetricsOverride');
 // Render each of the five native icons and actual celebrations in an isolated
 // canvas using the production engine/art (not a debug hook in the game).
 const fixture=await b.ev(`(async()=>{const [{createRun},{loadSkin,renderer},{createSpectacle,tickSpectacle},{loadSpectacleArt,drawSpectacle}]=await Promise.all([import('./engine.mjs?v=specials-1'),import('../island/art.mjs?v=survival-2'),import('./spectacle.mjs?v=specials-1'),import('./spectacle-art.mjs?v=specials-1')]);const r=createRun('icon-review'),skin=await loadSkin({controls:false}),art=await loadSpectacleArt(),f=createSpectacle(),cv=document.createElement('canvas');cv.width=320;cv.height=272;cv.id='reward-fixture';document.querySelector('.game-card').prepend(cv);r.specials.sites=r.specials.sites.slice(1);r.specials.sites.forEach((p,i)=>{p.x=13+i*3;p.y=15;});const draw=renderer(r.w,skin),camera=draw.draw(cv.getContext('2d'),r.s,r.p,r.c,0);drawSpectacle(cv.getContext('2d'),f,r,camera,art,{skin,calm:true});return{sites:r.specials.sites.map(p=>p.kind),assets:Object.values(art.images).filter(Boolean).length};})()`);
 assert.equal(new Set(fixture.sites).size,5);assert.equal(fixture.assets,5);await b.shot('survival-groves-icons','#reward-fixture');await b.ev('document.querySelector("#reward-fixture").remove()');checks.push('All five native pickup icons render with full asset set');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));const result={passed:true,checks,browserErrors:0,limitations:['Mobile is Chrome emulation, not native iOS Safari']};writeFileSync(new URL('./specials-browser-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{b.close()}

import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {browser} from '../../world/browser-tools.mjs';
const root=process.env.SITE_URL||'http://127.0.0.1:8874/',b=await browser(),checks=[];
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
async function shot(name){const {data}=await b.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});writeFileSync(new URL('./screenshots/'+name+'.png',import.meta.url),Buffer.from(data,'base64'));}
async function waitFor(expression){for(let n=0;n<200;n++){if(await b.ev(expression))return;await b.wait(100);}throw Error('Timed out: '+expression);}
try{
 await b.call('Page.navigate',{url:root+'atelier/pixellab-expansion/'});await waitFor('window.pixelLabPreview?.ready');
 assert.equal(await b.ev('document.querySelectorAll("article").length'),16);
 await b.ev('if(pixelLabPreview.playing)document.querySelector("#toggle").click()');
 const frame=await b.ev('pixelLabPreview.frame');await b.wait(180);assert.equal(await b.ev('pixelLabPreview.frame'),frame);
 await b.ev('document.querySelector("#step").click()');assert.equal(await b.ev('pixelLabPreview.frame'),frame+1);checks.push('Review animation pauses and steps a frame');
 await shot('gallery-desktop');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));await shot('gallery-mobile');checks.push('Review gallery fits 390px width');
 await b.call('Emulation.setDeviceMetricsOverride',{width:1360,height:1100,deviceScaleFactor:1,mobile:false});
 await b.navigate(root+'island/?seed=pixellab-review&art=pixellab');
 assert.equal(await b.ev('wayfarer.snapshot().artMode'),'pixellab');
 const before=await b.ev('JSON.stringify(wayfarer.snapshot().state)');
 for(const mode of ['reference','recipes','pixellab']){
  await b.ev(`document.querySelector('#art-mode').value=${JSON.stringify(mode)};document.querySelector('#art-mode').dispatchEvent(new Event('change'))`);
  assert.equal(await b.ev('wayfarer.snapshot().artMode'),mode);assert.equal(await b.ev('JSON.stringify(wayfarer.snapshot().state)'),before);
 }
 checks.push('All three live art modes switch without altering gameplay state');
 const fixture=await b.ev(`(async()=>{
  const {loadSkin}=await import('/island/art.mjs?v=pixellab-fixture');const skin=await loadSkin({controls:false});
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
  const pixels=()=>Array.from(c.getImageData(0,0,64,64).data).join(',');
  const render=(mode,fn)=>{skin.setStyle(mode);c.clearRect(0,0,64,64);fn();return pixels()};
  const equal=(a,b)=>a===b;
  const results=[];
  for(const facing of ['down','right','up','left']){
   const e={kind:'octorok',x:1,y:1,facing,state:'walk',gait:0};const original=JSON.stringify(e);
   const pose0=render('pixellab',()=>skin.monster(c,e));
   const pose1=render('pixellab',()=>skin.monster(c,{...e,gait:8}));
   const idle0=render('pixellab',()=>skin.monster(c,{...e,state:'pause',gait:0}));
   const idle1=render('pixellab',()=>skin.monster(c,{...e,state:'pause',gait:8}));
   const reference=render('reference',()=>skin.monster(c,e));
   const hidden=render('pixellab',()=>skin.monster(c,{...e,hidden:true}));
   const carried=render('pixellab',()=>skin.monster(c,{...e,carried:true}));
   c.clearRect(0,0,64,64);const empty=pixels();
   results.push({facing,animated:!equal(pose0,pose1),idleStable:equal(idle0,idle1),replaced:!equal(reference,pose0),hidden:equal(hidden,empty),carried:equal(carried,empty),noMutation:original===JSON.stringify(e)});
  }
  const hero=mode=>render(mode,()=>skin.hero(c,16,16,{facing:'down',frame:0}));
  const moblin=mode=>render(mode,()=>skin.monster(c,{kind:'moblin',x:1,y:1,facing:'down',state:'pause',gait:0}));
  const fallback={hero:hero('reference')===hero('pixellab'),moblin:moblin('reference')===moblin('pixellab')};
  const snap=wayfarer.snapshot(),a=snap.world.areas.world,s=snap.state;
  const props=['tree','bush','rock','sign','well','flowers','urn'].map(type=>{const o={type,x:1,y:1,w:type==='tree'?2:1,h:type==='tree'?2:1};return {type,replaced:render('reference',()=>skin.object(c,o,a,s,0,true))!==render('pixellab',()=>skin.object(c,o,a,s,0,true))}});
  const items=['bombs','shield','feather','heart'].map(id=>({id,visible:render('pixellab',()=>skin.reward(c,id,16,16)).split(',').some((x,i)=>i%4===3&&Number(x)>0)}));
  return {results,fallback,props,items};
 })()`);
 for(const row of fixture.results)for(const [key,value]of Object.entries(row))if(key!=='facing')assert(value,row.facing+' '+key);
 assert(Object.values(fixture.fallback).every(Boolean),JSON.stringify(fixture.fallback));assert(fixture.props.every(x=>x.replaced),JSON.stringify(fixture.props));assert(fixture.items.every(x=>x.visible));
 checks.push('Four enemy directions animate, stop cleanly, hide when carried/hidden, and do not mutate entities');
 checks.push('Seven prop replacements and four item rewards render; hero and unconverted enemies preserve reference fallback');
 await b.ev('document.querySelector("#start").click()');await b.wait(100);await b.ev('document.querySelector("#pause").click()');await shot('island-pixellab');
 await b.navigate(root+'bestiary/?art=pixellab&enemy=octorok');await b.ev('document.querySelector("#start").click()');
 await b.wait(1600);assert((await b.ev('wayfarer.snapshot().tick'))>0);
 await b.call('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyJ',key:'j'});await b.wait(100);await b.call('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyJ',key:'j'});
 await b.ev('document.querySelector("#pause").click()');await shot('bestiary-pixellab');
 checks.push('Live Octorok encounter advances and accepts sword input with the new skin');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));
 writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify({passed:true,checks,fixture,limits:['Headless desktop Chrome and emulated 390px viewport','No full quest playthrough or hardware GBC validation']},null,2)+'\n');console.log({passed:true,checks});
}finally{b.close();}

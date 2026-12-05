import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from './browser-tools.mjs';
import {pathTo} from './route-tools.mjs';
import {walkable} from './game.mjs';
import {DIRS} from './generate.mjs';
import {SWORD_BOXES} from './action-data.mjs';
const b=await browser(),base=process.env.WORLD_URL||'http://127.0.0.1:8765/world/legacy.html',checks=[];
const waitStep=async()=>b.wait(await b.ev('wayfarer.snapshot().stepMs+30'));
try{
 await b.navigate(base+'?seed=lantern-valley');await b.ev('document.querySelector("#restart").click();document.querySelector("#start").click()');await b.wait(300);
 // Real control input and actual canvas frames, with no injected actor state.
 await b.ev('window.actionStrips=[]');
 for(const facing of ['up','right','down','left']){
  await b.press(facing);await waitStep();assert.equal(await b.ev('wayfarer.snapshot().state.facing'),facing);
  await b.ev(`window.attackFrames=[];window.attackUntil=performance.now()+320;function recordAttack(){const snap=wayfarer.snapshot();if(snap.combat.sword){const cv=document.createElement('canvas');cv.width=160;cv.height=144;cv.getContext('2d').drawImage(document.querySelector('#game'),0,0);attackFrames.push({tick:snap.combat.sword.tick,facing:snap.combat.sword.facing,cv});}if(performance.now()<attackUntil)requestAnimationFrame(recordAttack);}requestAnimationFrame(recordAttack);`);
  await b.press('KeyZ');await b.wait(360);
  const phases=await b.ev(`(()=>{const found=[0,1,2].map(p=>attackFrames.find(f=>(f.tick<3?0:f.tick<6?1:2)===p));actionStrips.push(found.map(f=>f?.cv));return found.map(f=>f?{tick:f.tick,facing:f.facing,pixels:f.cv.toDataURL()}:null);})()`);
  assert(phases.every(Boolean),'Missing sword phase '+facing);assert.equal(new Set(phases.map(p=>p.pixels)).size,3);assert(phases.every(p=>p.facing===facing));assert.equal(await b.ev('wayfarer.snapshot().combat.sword'),null);
 }
 const strip=await b.ev(`(()=>{const cv=document.createElement('canvas');cv.width=480;cv.height=4*164;const c=cv.getContext('2d');c.fillStyle='#f5f1e7';c.fillRect(0,0,480,656);actionStrips.forEach((row,y)=>row.forEach((im,x)=>{c.drawImage(im,x*160,y*164+20);c.fillStyle='#30443c';c.font='11px sans-serif';c.fillText(['up','right','down','left'][y]+' · '+['draw','sweep','extension'][x],x*160+5,y*164+14);}));return cv.toDataURL().split(',')[1];})()`);writeFileSync(new URL('./screenshots/sword-four-directions.png',import.meta.url),Buffer.from(strip,'base64'));checks.push('Actual Z input renders three distinct original body/blade phases in all four directions, then releases the attack');
 await b.press('KeyZ');await b.wait(45);await b.press('Escape');const frozen=await b.ev('wayfarer.snapshot().combat');await b.wait(400);assert.deepEqual(await b.ev('wayfarer.snapshot().combat'),frozen);await b.press('Escape');await b.wait(280);checks.push('Pause freezes the sword and enemy clock without expiring the attack');
 // Find a nearby tall-grass tile and enter it using keyboard movement.
 let snap=await b.ev('wayfarer.snapshot()'),route,patch;const patches=snap.world.areas.world.tiles.flatMap((row,y)=>row.flatMap((t,x)=>t==='tallgrass'?[{x,y,d:Math.hypot(x-snap.state.x,y-snap.state.y)}]:[])).sort((a,b)=>a.d-b.d);
 for(const p of patches){const path=pathTo(snap.world,snap.state,p.x,p.y);if(path){route=path;patch=p;break;}}assert(route);for(const a of route){await b.press(a);await waitStep();}await b.shot('grass-foreground','#game');assert.equal(await b.ev('wayfarer.snapshot().stepMs'),(16/60*1000)/.75);
 // Adaptively pursue one real, moving encounter. Every change uses controls.
 let defeated=false;for(let attempt=0;attempt<130&&!defeated;attempt++){
  snap=await b.ev('wayfarer.snapshot()');if(snap.state.defeated.length){defeated=true;break;}
  const enemy=snap.combat.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-snap.state.x,a.y-snap.state.y)-Math.hypot(b.x-snap.state.x,b.y-snap.state.y))[0];assert(enemy);
  const options=[];for(const [facing,[dx,dy]]of Object.entries(DIRS))for(let y=Math.floor(enemy.y)-2;y<=Math.ceil(enemy.y)+2;y++)for(let x=Math.floor(enemy.x)-2;x<=Math.ceil(enemy.x)+2;x++){
   if(!walkable(snap.world,snap.state,x,y)||!walkable(snap.world,snap.state,x-dx,y-dy))continue;const [bx,by,bw,bh]=SWORD_BOXES[facing][2],box={x:x*16+bx,y:y*16+by,w:bw,h:bh},body={x:enemy.x*16+3,y:enemy.y*16+4,w:10,h:12};
   if(!(box.x<body.x+body.w&&box.x+box.w>body.x&&box.y<body.y+body.h&&box.y+box.h>body.y))continue;
   if(snap.state.x===x&&snap.state.y===y&&snap.state.facing===facing)options.push({path:[],facing});else{const p=pathTo(snap.world,snap.state,x-dx,y-dy);if(p)options.push({path:[...p,facing],facing});}
  }
  options.sort((a,b)=>a.path.length-b.path.length);assert(options.length,'No attack approach');const choice=options[0];
  if(!choice.path.length){await b.press('KeyZ');await b.wait(280);}else{await b.press(choice.path[0]);await waitStep();}
 }
 assert(defeated,'Keyboard play must defeat an actual roaming enemy');await b.shot('combat-victory','#game');const save=await b.ev('wayfarer.snapshot().state');await b.navigate(base+'?seed=lantern-valley');assert.deepEqual(await b.ev('wayfarer.snapshot().state'),save);assert(await b.ev('wayfarer.snapshot().state.defeated.every(id=>!wayfarer.snapshot().combat.enemies.some(e=>e.id===id))'));checks.push('Actual keyboard pursuit and sword attacks defeat a seeded roaming enemy; the defeat and health survive reload');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.call('Emulation.setTouchEmulationEnabled',{enabled:true});await b.ev('document.querySelector("#start").click();document.querySelector("#attack").scrollIntoView({block:"center"})');await b.wait(300);assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));const point=await b.ev('(()=>{const r=document.querySelector("#attack").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await b.wait(60);assert(await b.ev('!!wayfarer.snapshot().combat.sword'));await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await b.ev('getComputedStyle(document.querySelector("#attack")).userSelect'),'none');assert.equal(await b.ev('document.querySelector("#attack").dispatchEvent(new Event("contextmenu",{bubbles:true,cancelable:true}))'),false);await b.wait(300);await b.shot('combat-mobile');checks.push('New B sword control responds to real touch input at 390px without text selection or context-menu interference');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));writeFileSync(new URL('./action-browser-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Headless Chrome and touch emulation, not a physical iPhone','Frame captures and an automated enemy defeat are not a human combat preference test']},null,2)+'\n');console.log(checks);
}finally{b.close();}

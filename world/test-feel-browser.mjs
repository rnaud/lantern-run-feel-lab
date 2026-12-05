import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from './browser-tools.mjs';
import {generate} from './generate.mjs';
import {initial,step} from './game.mjs';
import {pathTo,tour} from './route-tools.mjs';
const b=await browser(),base=process.env.WORLD_URL||'http://127.0.0.1:8765/world/legacy.html';
try{
 await b.navigate(base+'?seed=lantern-valley');await b.ev('document.querySelector("#restart").click();document.querySelector("#start").click()');await b.wait(150);
 const w=generate(),house=w.areas.world.objects.find(o=>o.type==='house');
 for(const action of pathTo(w,initial(w),house.doorX,house.doorY+1)){await b.press(action);await b.wait(await b.ev('wayfarer.snapshot().stepMs+20'));}
 await b.call('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowUp',key:'ArrowUp'});await b.wait(550);await b.call('Input.dispatchKeyEvent',{type:'keyUp',code:'ArrowUp',key:'ArrowUp'});
 let s=await b.ev('wayfarer.snapshot().state');assert.equal(s.area,house.to);assert.equal(s.y,6,'Held entry key must not drift through the next room');
 await b.press('down');await b.wait(await b.ev('wayfarer.snapshot().stepMs+20'));await b.press('down');await b.wait(await b.ev('wayfarer.snapshot().stepMs+20'));s=await b.ev('wayfarer.snapshot().state');assert.equal(s.area,'world');assert.equal(s.y,house.doorY+1);assert.equal(s.facing,'down');
 await b.ev('document.querySelector("#restart").click();document.querySelector("#start").click()');await b.wait(150);
 const plan=tour(w,initial(w),{houses:false}),pushes=[];let expected=initial(w);for(let i=0;i<plan.actions.length;i++){const next=step(w,expected,plan.actions[i]);if(next.area===expected.area&&next.stones[next.area]&&JSON.stringify(next.stones[next.area])!==JSON.stringify(expected.stones[next.area]))pushes.push(i);expected=next;if(pushes.length===2)break;}
 let nextAction=0;const observations=[];
 for(const [run,index]of pushes.entries()){
  for(;nextAction<index;nextAction++){await b.press(plan.actions[nextAction]);await b.wait(await b.ev('wayfarer.snapshot().stepMs+20'));}
  if(run)await b.ev('document.querySelector("#art").value="procedural";document.querySelector("#art").dispatchEvent(new Event("change"))');
  await b.ev(`window.slideFrames=[];window.slideImages=[];window.slideUntil=performance.now()+320;function captureSlide(){const s=wayfarer.snapshot();slideFrames.push({time:performance.now(),area:s.state.area,player:{x:s.presentation.x,y:s.presentation.y},stone:s.presentation.stone,target:s.state.stones[s.state.area]});const cv=document.createElement('canvas');cv.width=160;cv.height=144;cv.getContext('2d').drawImage(document.querySelector('#game'),0,0);slideImages.push(cv);if(performance.now()<slideUntil)requestAnimationFrame(captureSlide);}requestAnimationFrame(captureSlide);`);
  await b.press(plan.actions[nextAction++]);await b.wait(360);
  const frames=await b.ev('slideFrames'),moving=frames.filter(f=>f.stone?.moving);assert(moving.length>=2,'Rendered intermediate frames exist');
  const fractions=moving.filter(f=>!Number.isInteger(f.stone.x)||!Number.isInteger(f.stone.y));assert(fractions.length>=2,'Block traverses fractional tile positions');
  for(const f of moving)assert(Math.abs(Math.abs(f.player.x-f.stone.x)+Math.abs(f.player.y-f.stone.y)-1)<1e-9,'Player keeps contact');
  const final=frames.at(-1);assert.equal(final.stone.x,final.target.x);assert.equal(final.stone.y,final.target.y);assert(!final.stone.moving);
  const data=await b.ev(`(()=>{const indices=slideFrames.map((f,i)=>f.stone?.moving?i:-1).filter(i=>i>=0);const pick=[indices[0],indices[Math.floor(indices.length/2)],indices.at(-1),slideFrames.length-1];const cv=document.createElement('canvas');cv.width=640;cv.height=164;const c=cv.getContext('2d');c.fillStyle='#f5f1e7';c.fillRect(0,0,640,164);pick.forEach((i,k)=>{c.drawImage(slideImages[i],k*160,20);c.fillStyle='#30443c';c.font='11px sans-serif';c.fillText(k===3?'Settled':Math.round(slideFrames[i].time-slideFrames[pick[0]].time)+' ms',k*160+5,14);});return cv.toDataURL().split(',')[1];})()`);
  writeFileSync(new URL(`./screenshots/block-slide-${run?'procedural':'reference'}.png`,import.meta.url),Buffer.from(data,'base64'));observations.push({art:run?'procedural':'reference',intermediateFrames:moving.length,first:moving[0].stone,last:final.stone});
 }
 await b.press('KeyM');assert.equal(await b.ev('wayfarer.snapshot().presentation.stone'),null,'Map settles transient motion');await b.press('KeyM');await b.press('Escape');assert.equal(await b.ev('wayfarer.snapshot().presentation.stone'),null);await b.press('Escape');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));writeFileSync(new URL('./feel-results.json',import.meta.url),JSON.stringify({passed:true,stepMs:16/60*1000,checks:['Walking up enters a building without Action; held entry input is released','Walking out lands outside facing away from the doorway','Both renderers show multiple intermediate block positions while maintaining player contact','Slides finish exactly on the collision cell; map and pause clear transient motion'],observations,limitations:['Headless Chrome, not native iOS Safari','Timing and contact checks are not a human feel preference test']},null,2)+'\n');console.log('Doorway and block-slide browser checks passed',observations);
}finally{b.close();}

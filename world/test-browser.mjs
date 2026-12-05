import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from './browser-tools.mjs';
import {generate,PRESETS,DIRS} from './generate.mjs';
import {initial,step,walkable} from './game.mjs';
import {tour} from './route-tools.mjs';
const base=process.env.WORLD_URL||'http://127.0.0.1:8765/',b=await browser(),checks=[];
try{
 await b.navigate(base);await b.ev('Object.keys(localStorage).filter(k=>k.startsWith("wayfarer:")).forEach(k=>localStorage.removeItem(k))');await b.navigate(base);
 await b.shot('desktop-title');assert.equal(await b.ev('wayfarer.snapshot().screenWidth'),640);await b.ev('document.querySelector("#game").focus()');await b.press('Enter');assert(await b.ev('wayfarer.snapshot().started'));
 await b.wait(180);await b.shot('desktop-village');await b.shot('village-native','#game');
 assert.equal(await b.ev('wayfarer.snapshot().artMode'),'reference');
 const referenceState=await b.ev('wayfarer.snapshot().state'),referenceWorld=await b.ev('wayfarer.snapshot().world');
 await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.wait(180);
 const referencePixels=await b.ev('document.querySelector("#game").toDataURL()');
 await b.ev('document.querySelector("#art").value="procedural";document.querySelector("#art").dispatchEvent(new Event("change"))');await b.wait(50);
 assert.notEqual(await b.ev('document.querySelector("#game").toDataURL()'),referencePixels);assert.deepEqual(await b.ev('wayfarer.snapshot().state'),referenceState);assert.deepEqual(await b.ev('wayfarer.snapshot().world'),referenceWorld);await b.shot('comparison-procedural','#game');
 await b.ev('document.querySelector("#art").value="reference";document.querySelector("#art").dispatchEvent(new Event("change"))');await b.wait(50);
 assert.equal(await b.ev('document.querySelector("#game").toDataURL()'),referencePixels);assert.deepEqual(await b.ev('wayfarer.snapshot().state'),referenceState);await b.shot('comparison-reference','#game');
 assert(await b.ev('location.search.includes("art=reference")'));await b.call('Emulation.setEmulatedMedia',{features:[]});
 await b.ev('document.querySelector("#sound").click()');assert.equal(await b.ev('document.querySelector("#sound").getAttribute("aria-pressed")'),'true');await b.wait(250);await b.ev('document.querySelector("#sound").click();document.querySelector("#game").focus()');
 checks.push('Original art is default; art switch changes pixels only, preserves exact world and state, restores identical reference image, and updates share URL; optional audio toggles without exceptions');

 await b.press('Escape');const frozen=await b.ev('wayfarer.snapshot().state');await b.press('right');await b.wait(180);assert.deepEqual(await b.ev('wayfarer.snapshot().state'),frozen);await b.press('Escape');
 await b.press('KeyM');assert(await b.ev('wayfarer.snapshot().mapOpen'));await b.press('left');assert.deepEqual(await b.ev('wayfarer.snapshot().state'),frozen);await b.shot('world-atlas');await b.ev('document.querySelector("#map-places button:last-child").click()');assert(!(await b.ev('wayfarer.snapshot().mapOpen')));assert(await b.ev('!!wayfarer.snapshot().state.waypoint'));
 checks.push('Start by keyboard; pause and atlas stop input; map landmark selection sets a waypoint');
 const w=generate(PRESETS.lantern.seed,'lantern'),route=tour(w,initial(w));let expected=await b.ev('wayfarer.snapshot().state');
 const shots=new Set();
 for(let i=0;i<route.actions.length;i++){
  const action=route.actions[i];expected=step(w,expected,action);await b.press(action);await b.wait(145);
  const milestone=route.milestones.find(m=>m.at===i+1);if(milestone){const actual=await b.ev('wayfarer.snapshot().state');assert.deepEqual(actual,expected,`Browser state mismatch at ${i+1} / ${milestone.label}`);
   if(!shots.has(milestone.label)){await b.shot(milestone.label==='win'?'completed':`play-${milestone.label}`,'#game');shots.add(milestone.label);}
   if(milestone.label==='stone'&&!shots.has('dungeon-map')){await b.press('KeyM');assert(await b.ev('!document.querySelector("#dungeon-chart").hidden'));await b.shot('dungeon-map');await b.press('KeyM');shots.add('dungeon-map');}
   console.log(`Reached ${milestone.label} (${i+1}/${route.actions.length} inputs)`);
  }
 }
 assert(expected.won);assert.equal(expected.seals.length,3);assert.equal(expected.opened.length,route.state.opened.length);checks.push(`Completed the actual adventure with ${route.actions.length} keyboard inputs: enter/leave a house, all main and side shrine rooms, lamps, stone pushes, bridges/chests, 3 stones, shortcuts and final home bell`);
 const saved=await b.ev('wayfarer.snapshot().state');await b.navigate(base);assert.deepEqual(await b.ev('wayfarer.snapshot().state'),saved);checks.push('Reload restores completed progression, opened chests, puzzle states and location');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.call('Emulation.setTouchEmulationEnabled',{enabled:true});await b.ev('document.querySelector("#restart").click();document.querySelector("#start").click()');await b.wait(180);assert.equal(await b.ev('wayfarer.snapshot().screenWidth'),320);assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));await b.shot('mobile');
 const snap=await b.ev('wayfarer.snapshot()');const dir=Object.keys(DIRS).sort((a,c)=>{const score=d=>{const [dx,dy]=DIRS[d];let n=0;while(n<5&&walkable(snap.world,snap.state,snap.state.x+dx*(n+1),snap.state.y+dy*(n+1)))n++;return n;};return score(c)-score(a);})[0];
 const selector=`[data-action=${dir}]`;await b.ev(`document.querySelector('${selector}').scrollIntoView({block:'center'})`);const point=await b.ev(`(()=>{const r=document.querySelector('${selector}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);const before=await b.ev('wayfarer.snapshot().state.steps');await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await b.wait(500);assert((await b.ev('wayfarer.snapshot().state.steps'))>before);assert.equal(await b.ev(`document.querySelector('${selector}').dispatchEvent(new Event('contextmenu',{bubbles:true,cancelable:true}))`),false);await b.wait(180);const stopped=await b.ev('wayfarer.snapshot().state.steps');await b.wait(300);assert.equal(await b.ev('wayfarer.snapshot().state.steps'),stopped);await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await b.ev(`getComputedStyle(document.querySelector('${selector}')).userSelect`),'none');assert.notEqual(await b.ev('getComputedStyle(document.querySelector("#seed")).userSelect'),'none');
 await b.call('Emulation.setDeviceMetricsOverride',{width:320,height:740,deviceScaleFactor:1,mobile:true});await b.wait(100);assert.equal(await b.ev('wayfarer.snapshot().screenWidth'),320);assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));await b.press('KeyM');assert(await b.ev('document.querySelector("#atlas").getBoundingClientRect().width<=320'));await b.shot('mobile-atlas');await b.press('KeyM');checks.push('390px and 320px layouts fit at integer pixel scale; actual held touch moves; contextmenu cancels and releases movement; controls cannot select text, seed remains editable');
 await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.wait(200);const pixels=await b.ev('document.querySelector("#game").toDataURL()');await b.wait(420);assert.equal(await b.ev('document.querySelector("#game").toDataURL()'),pixels);checks.push('Reduced-motion idle image stays still');
 const oldSeed=await b.ev('wayfarer.snapshot().world.seed');await b.ev('document.querySelector("#seed").value="browser-generated-coast";document.querySelector("#seed-form").requestSubmit()');assert.equal(await b.ev('wayfarer.snapshot().world.seed'),'browser-generated-coast');assert(!(await b.ev('wayfarer.snapshot().started')));assert.equal(await b.ev('wayfarer.snapshot().state.seals.length'),0);assert(await b.ev('location.search.includes("browser-generated-coast")'));assert(await b.ev(`localStorage.getItem('wayfarer:wayfarer-3:lantern:${oldSeed}')!==null`));checks.push('Seed form changes the actual world and share URL; starts a new journey while preserving the previous seed’s save');
 await b.call('Emulation.setDeviceMetricsOverride',{width:1360,height:1100,deviceScaleFactor:1,mobile:false});await b.call('Emulation.setTouchEmulationEnabled',{enabled:false});await b.call('Emulation.setEmulatedMedia',{features:[]});
 for(const name of ['lab','rooms','dungeon','conservatory']){await b.navigate(new URL(name+'/',base).href);await b.ev('document.querySelector("#start").click()');const snap=await b.ev('wayfarer.snapshot()');assert.equal(snap.world.preset,name);assert.equal(snap.world.landmarks.length,snap.world.spec.townCount+3);const plan=tour(snap.world,snap.state),end=plan.milestones.find(m=>m.label==='house').at;
  await b.wait(150);await b.shot(`world-${name}`,'#game');for(const action of plan.actions.slice(0,end)){await b.press(action);await b.wait(145);}assert((await b.ev('wayfarer.snapshot().state.area')).startsWith('house-'));await b.press('KeyM');assert(await b.ev('document.querySelectorAll("#map-places button").length===wayfarer.snapshot().world.landmarks.length'));await b.press('KeyM');console.log(`Checked ${name} entry point and house interaction`);
 }
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));checks.push('All five existing demo entry points load their own generated world; each supports real keyboard house entry and interaction; no runtime exceptions');
 writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Headless Chrome with mobile emulation; native iOS Safari not exercised','Optional audio graph toggled in headless Chrome; listening quality not established','Automated completion is not a human preference or readability test']},null,2)+'\n');console.log('All world browser checks passed.');
}finally{b.close();}

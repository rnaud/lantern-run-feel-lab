import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const endpoint=process.env.CDP_URL||'http://127.0.0.1:9337',base=process.env.LAB_URL||'http://127.0.0.1:8765/lab/classic.html';
const targets=await(await fetch(endpoint+'/json')).json();const target=targets.find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);});
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});}
async function ev(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(){for(let n=0;n<100;n++){if(await ev('!!window.feelLabTest'))return;await wait(50);}throw Error('app not ready');}
async function key(code,key,down){await call('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key});}
async function click(selector){await ev(`document.querySelector(${JSON.stringify(selector)}).click()`);}
async function shot(name,canvasOnly=false){let clip;if(canvasOnly)clip=await ev("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()");const r=await call('Page.captureScreenshot',{format:'png',...(clip?{clip}:{}),captureBeyondViewport:true});writeFileSync(new URL('./screenshots/'+name+'.png',import.meta.url),Buffer.from(r.data,'base64'));}
await call('Runtime.enable');await call('Page.enable');await call('Emulation.setEmulatedMedia',{features:[]});await call('Emulation.setDeviceMetricsOverride',{width:1280,height:1200,deviceScaleFactor:1,mobile:false});
await call('Page.navigate',{url:base});await ready();await ev("localStorage.removeItem('little-feel-lab-color-v1')");await call('Page.reload');await wait(200);await ready();
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
assert.equal(await ev('document.querySelectorAll("[data-study]").length'),8);assert(await ev('document.querySelector("#reveal").disabled'));assert(await ev('document.querySelector("#reveal-result").hidden'));assert.equal(await ev('document.querySelectorAll(".rating-options .chosen").length'),0);
await shot('desktop');
const checks=[];
for(const id of ['movement','camera','animation','combat','audio','vehicle','command','level']){
 for(const v of ['A','B']){
  await click(`[data-study="${id}"]`);await click(`[data-version="${v}"]`);await click('#start');await wait(60);
  const before=await ev('feelLabTest.snapshot()');
  if(id==='command'){
   await ev("document.querySelector('canvas').scrollIntoView({block:'center'})");
   const r=await ev("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x+r.width*.75,y:r.y+r.height*.7}})()");await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...r});await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...r});await wait(350);const after=await ev('feelLabTest.snapshot()');assert(after.units[0].x>before.units[0].x);assert.equal(after.metrics.orders,1);
  }else if(id==='vehicle'){
   await key('KeyW','w',true);await wait(650);await key('KeyW','w',false);assert((await ev('feelLabTest.snapshot()')).x>before.x+10);
  }else{
   await key('KeyD','d',true);await wait(350);await key('KeyD','d',false);assert((await ev('feelLabTest.snapshot()')).x>before.x+20,id+v);
   if(['movement','camera','animation'].includes(id)){const pre=await ev('feelLabTest.snapshot()');await key('Space',' ',true);await wait(160);await key('Space',' ',false);assert((await ev('feelLabTest.snapshot()')).y<pre.y-20);}
   if(['combat','audio'].includes(id)){await key('Space',' ',true);await wait(220);await key('Space',' ',false);assert((await ev('feelLabTest.snapshot()')).metrics.misses>=1);}
  }
  await shot(id+'-'+v,true);await click('#pause');const frozen=await ev('feelLabTest.snapshot().time');await wait(70);assert.equal(await ev('feelLabTest.snapshot().time'),frozen);
 }
 checks.push(id+': both versions render, accept real input and pause');
}
// Record a genuine >=5 s attempt in both versions, then test reveal/persistence.
await click('[data-study="movement"]');
for(const v of ['A','B']){await click(`[data-version="${v}"]`);await click('#start');await key('KeyD','d',true);await wait(350);await key('KeyD','d',false);await wait(4950);await click('#pause');await click('[aria-label="Enjoyment: 5 of 7"]');}
assert(!(await ev('document.querySelector("#reveal").disabled')));await ev("document.querySelector('#preference').value='tie';document.querySelector('#preference').dispatchEvent(new Event('change'))");await click('#reveal');assert(!(await ev('document.querySelector("#reveal-result").hidden')));assert((await ev('document.querySelector("#reveal-result").textContent')).includes('Held constant'));
const stored=await ev('feelLabTest.export()');await call('Page.reload');await wait(200);await ready();assert.deepEqual((await ev('feelLabTest.export()')).studies.movement,stored.studies.movement);
checks.push('unrated defaults; minimum exposure gate; persisted mappings, ratings, preference and reveal');
// Audio cannot qualify silently, and controls record exposure.
await click('[data-study="audio"]');assert(!(await ev('document.querySelector("#audio-note").hidden')));await click('#sound');assert(await ev('feelLabTest.snapshot().sound'));await click('#start');await key('Space',' ',true);await wait(300);await key('Space',' ',false);await click('#sound');await click('#pause');const audioRun=(await ev('feelLabTest.export()')).runs.filter(r=>r.study==='audio').at(-1);assert(audioRun.soundAtStart&&!audioRun.soundThroughout);checks.push('audio starts off; enabling runs Web Audio; turning it off marks exposure invalid (browser muted)');
await click('[data-study="combat"]');await click('#motion');assert(await ev('feelLabTest.snapshot().reducedEffects'));await click('#start');await wait(200);await click('#pause');assert((await ev('feelLabTest.export()')).runs.at(-1).reducedEffectsEver);checks.push('reduced effects recorded per attempt');
// Real touch movement at mobile width and canvas command coordinates.
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});await click('[data-study="level"]');await ev('scrollTo(0,0)');await wait(100);assert(await ev('document.documentElement.scrollWidth<=innerWidth'));await shot('mobile');await click('#start');await ev("document.querySelector('#touch').scrollIntoView({block:'center'})");const r=await ev("(()=>{const r=document.querySelector('[data-input=right]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");const before=await ev('feelLabTest.snapshot().x');await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[r]});await wait(300);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert((await ev('feelLabTest.snapshot().x'))>before+20);await click('#pause');await shot('mobile-game');checks.push('mobile has no overflow; real touch movement and release');
assert.equal(errors.length,0,JSON.stringify(errors));checks.push('no JavaScript runtime exceptions across all eight studies');
writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Headless desktop Chrome, not physical mobile hardware','Audio graph exercised with browser muted; no listening preference or device latency measured','Short interaction smoke tests; complete routes verified separately in simulation']},null,2)+'\n');
await ev("localStorage.removeItem('little-feel-lab-color-v1')");console.log('Browser checks passed: '+checks.length);ws.close();

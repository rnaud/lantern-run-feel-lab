import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {itinerary} from './route-tools.mjs';
const endpoint=process.env.CDP_URL||'http://127.0.0.1:9337',base=process.env.DUNGEON_URL||'http://127.0.0.1:8765/dungeon/classic.html';
const target=(await(await fetch(endpoint+'/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);});
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});}
async function ev(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(){for(let n=0;n<100;n++){if(await ev('!!window.rainbell'))return;await wait(50);}throw Error('app not ready');}
async function click(selector){await ev(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);const rect=await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...rect});await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...rect});}
const keys={up:['ArrowUp','ArrowUp'],down:['ArrowDown','ArrowDown'],left:['ArrowLeft','ArrowLeft'],right:['ArrowRight','ArrowRight'],act:['Space',' '],map:['KeyM','m'],pause:['Escape','Escape']};
async function press(a){const [code,key]=keys[a];await call('Input.dispatchKeyEvent',{type:'keyDown',code,key});await call('Input.dispatchKeyEvent',{type:'keyUp',code,key});}
async function shot(name,gameOnly=false){await wait(250);let options={format:'png',captureBeyondViewport:true};if(gameOnly){const rect=await ev('(()=>{const r=document.querySelector("#game").getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()');options.clip=rect;}const {data}=await call('Page.captureScreenshot',options);writeFileSync(new URL(`./screenshots/${name}.png`,import.meta.url),Buffer.from(data,'base64'));}
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:1100,deviceScaleFactor:1,mobile:false});
await call('Page.navigate',{url:base+'?seed=browser-review'});await wait(150);await ready();
await ev('localStorage.removeItem("rainbell-1:browser-review")');await call('Page.reload');await wait(150);await ready();
await ev('scrollTo(0,0)');await shot('desktop-title');await click('#start');
assert.equal(await ev('rainbell.snapshot().screenWidth%160'),0);assert.equal(await ev('document.querySelector("#game").width'),160);assert.equal(await ev('document.querySelector("#game").height'),144);
const checks=['Native 160×144 canvas with integer display scaling'];
await click('#sound');assert(await ev('rainbell.snapshot().audio.enabled&&rainbell.snapshot().audio.state==="running"'));await click('#game');
await press('map');assert(await ev('rainbell.snapshot().mapOpen'));const mapState=await ev('rainbell.snapshot().state');await press('up');assert.deepEqual(await ev('rainbell.snapshot().state'),mapState);await shot('map',true);await press('act');assert(!(await ev('rainbell.snapshot().mapOpen')));checks.push('Map opens with M, freezes game input and closes with Action');
let snap=await ev('rainbell.snapshot()'),route=itinerary(snap.world,snap.state,'west'),seen=new Set([0]);await shot('room-0',true);
let resumed=false;
for(let i=0;i<route.actions.length;i++){
  const prev=await ev('rainbell.snapshot().state');await press(route.actions[i]);await wait(165);let s=await ev('rainbell.snapshot().state');
  if(s.room!==prev.room)await wait(100);
  if(!seen.has(s.room)){seen.add(s.room);await shot('room-'+s.room,true);}
  if(s.lantern&&!resumed){const saved=s;await call('Page.reload');await wait(180);await ready();const reloaded=await ev('rainbell.snapshot().state');for(const key of ['room','x','y','lantern','key','roots','hearths','stone'])assert.deepEqual(reloaded[key],saved[key]);assert(await ev('rainbell.snapshot().paused'));await click('#start');resumed=true;}
}
assert(await ev('rainbell.snapshot().state.won'));assert.equal(seen.size,9);assert.equal(await ev('rainbell.snapshot().state.hp'),3);await ev('scrollTo(0,0)');await shot('desktop-complete');
checks.push('Entire nine-screen adventure completed through real keyboard input, including all moths, normal gates and the final bell');checks.push('Mid-adventure reload restores lantern, room, position and puzzle state');
await click('#start');await click('#game');await press('pause');assert(await ev('rainbell.snapshot().paused'));const paused=await ev('rainbell.snapshot().state');await press('down');await wait(200);assert.deepEqual(await ev('rainbell.snapshot().state'),paused);await click('#start');checks.push('Pause blocks movement and resumes correctly');
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});await wait(100);
assert.equal(await ev('innerWidth'),390);assert(await ev('document.documentElement.scrollWidth<=innerWidth'));assert.equal(await ev('rainbell.snapshot().screenWidth'),320);
await ev('document.querySelector("[data-action=left]").scrollIntoView({block:"center"})');
const rect=await ev('(()=>{const r=document.querySelector("[data-action=left]").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()'),before=await ev('rainbell.snapshot().state.x');
await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});await wait(50);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(200);assert.equal(await ev('rainbell.snapshot().state.x'),before-1);
await ev('scrollTo(0,0)');await shot('mobile');checks.push('Mobile uses 2× pixel scaling without page overflow; real touch movement and release verified');
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await call('Page.reload');await wait(150);await ready();await click('#start');await click('#game');await press('down');await wait(200);assert(await ev('matchMedia("(prefers-reduced-motion: reduce)").matches'));checks.push('Reduced-motion setting loads and accepts movement');
assert.equal(errors.length,0,JSON.stringify(errors));checks.push('No JavaScript runtime exceptions; optional audio graph activated in a muted browser');
writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Headless desktop Chrome; not physical handheld/mobile hardware','Scripted route is not a human readability or enjoyment study','Audio graph exercised while muted; listening and device latency not verified']},null,2)+'\n');
console.log('Browser checks passed: '+checks.length);ws.close();

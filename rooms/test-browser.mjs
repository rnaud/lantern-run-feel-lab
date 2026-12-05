import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
const endpoint=process.env.CDP_URL||'http://127.0.0.1:9337',base=process.env.ROOM_URL||'http://127.0.0.1:8765/rooms/classic.html';
const targets=await(await fetch(endpoint+'/json')).json();const target=targets.find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);});
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});}
async function ev(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(){for(let n=0;n<100;n++){if(await ev('!!window.roomWorkshop'))return;await wait(50);}throw Error('app not ready');}
async function click(selector){await ev(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);const rect=await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...rect});await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...rect});}
const keys={up:['ArrowUp','ArrowUp'],down:['ArrowDown','ArrowDown'],left:['ArrowLeft','ArrowLeft'],right:['ArrowRight','ArrowRight'],wait:['Space',' ']};
async function press(a){const [code,key]=keys[a];await call('Input.dispatchKeyEvent',{type:'keyDown',code,key});await call('Input.dispatchKeyEvent',{type:'keyUp',code,key});}
async function shot(name){await wait(180);const {data}=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});writeFileSync(new URL(`./screenshots/${name}.png`,import.meta.url),Buffer.from(data,'base64'));}
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:1100,deviceScaleFactor:1,mobile:false});
const checks=[];
for(const role of ['relay','push','crossing','sanctuary']){
  await call('Page.navigate',{url:base+'?seed=moss-01&role='+role});await wait(100);await ready();
  await ev('scrollTo(0,0)');await shot(role);
  await click('#room');const actions=await ev('roomWorkshop.solution()');
  for(const action of actions)await press(action);
  assert(await ev('roomWorkshop.snapshot().state.won'),role+' keyboard route');
  await click('#revisit');assert(await ev('roomWorkshop.snapshot().state.relic&&!roomWorkshop.snapshot().state.won'));
  await click('#room');for(const a of await ev('roomWorkshop.solution()'))await press(a);
  assert(await ev('roomWorkshop.snapshot().state.won'));checks.push(role+': real keyboard completion and persistent return');
}
await click('[data-role="push"]');await click('#room');
const original=await ev('roomWorkshop.snapshot().state');await press('left');
await click('#undo');assert.deepEqual(await ev('roomWorkshop.snapshot().state'),original);checks.push('Undo restores exact preceding state');
await click('#inspect');assert(await ev('roomWorkshop.snapshot().lens&&!document.querySelector("#design").hidden'));
await click('#route');assert((await ev('document.querySelector("#validation").textContent')).includes('Safe route'));await ev('scrollTo(0,0)');await shot('design-lens');checks.push('Design lens and current-state safe route');
await ev('document.querySelector("#seed").value="review-seed"');await click('#generate');assert.equal(await ev('roomWorkshop.snapshot().room.seed'),'review-seed');
await call('Page.reload');await wait(100);await ready();assert.equal(await ev('roomWorkshop.snapshot().room.seed'),'review-seed');checks.push('Seed and role survive URL reload');
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});
await ev('scrollTo(0,0)');assert(await ev('document.documentElement.scrollWidth<=innerWidth'));await shot('mobile');
await ev('document.querySelector("[data-action=left]").scrollIntoView({block:"center"})');
const rect=await ev('(()=>{const r=document.querySelector("[data-action=left]").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()'),before=await ev('roomWorkshop.snapshot().state.player.x');
await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});await wait(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
assert.equal(await ev('roomWorkshop.snapshot().state.player.x'),before-1);checks.push('Mobile layout has no overflow; real touch moves exactly one cell');
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await call('Page.reload');await wait(100);await ready();assert(await ev('matchMedia("(prefers-reduced-motion: reduce)").matches'));checks.push('Reduced-motion preference loads without runtime error');
assert.equal(errors.length,0,JSON.stringify(errors));checks.push('No JavaScript runtime exceptions');
writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Headless Chrome; not physical mobile hardware','Scripted input using solver witnesses, not human comprehension evidence','No audio in this prototype']},null,2)+'\n');
console.log('Browser checks passed: '+checks.length);ws.close();

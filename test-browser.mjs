import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const endpoint=process.env.CDP_URL||'http://127.0.0.1:9337';
const targets=await(await fetch(endpoint+'/json')).json();const target=targets.find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(msg.error):p.resolve(msg.result);}else if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails);});
function call(method,params={}){return new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}));});}
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(){for(let i=0;i<100;i++){if(await evaluate('!!window.lanternTest'))return;await wait(50);}throw Error('App failed to start');}
async function key(code,key,type){await call('Input.dispatchKeyEvent',{type,code,key});}
await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
await call('Page.navigate',{url:'http://127.0.0.1:8765/classic.html'});await ready();await evaluate("localStorage.removeItem('lantern-feel-ab-color-v1')");await call('Page.reload');await wait(250);await ready();
assert(await evaluate("document.querySelector('#overlay').hidden===false"));
assert(await evaluate("document.querySelector('#reveal-result').hidden"));
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
await wait(200);let shot=await call('Page.captureScreenshot',{format:'png'});writeFileSync(new URL('./screenshots/desktop.png',import.meta.url),Buffer.from(shot.data,'base64'));
for(const game of ['A','B']){
  await evaluate(`document.querySelector('[data-game="${game}"]').click();document.querySelector('#start').click()`);
  const before=await evaluate('lanternTest.snapshot()');await key('KeyD','d','keyDown');await wait(280);await key('KeyD','d','keyUp');
  const moved=await evaluate('lanternTest.snapshot()');assert(moved.x>before.x+30,game+' keyboard movement');
  await key('Space',' ','keyDown');await wait(180);const jumped=await evaluate('lanternTest.snapshot()');await key('Space',' ','keyUp');assert(jumped.y<moved.y-20,game+' keyboard jump');
  await evaluate("document.querySelector('#pause').click()");const paused=await evaluate('lanternTest.snapshot()');await wait(150);const after=await evaluate('lanternTest.snapshot()');assert.equal(after.time,paused.time);
  await evaluate("document.querySelector('[aria-label=\"Fun: 5 of 7\"]').click();document.querySelector('#notes').value='Browser check';document.querySelector('#notes').dispatchEvent(new Event('input'))");
}
const map=await evaluate("JSON.parse(localStorage.getItem('lantern-feel-ab-color-v1')).mapping");
await call('Page.reload');await wait(200);await ready();assert.deepEqual(await evaluate("JSON.parse(localStorage.getItem('lantern-feel-ab-color-v1')).mapping"),map);assert.equal(await evaluate("JSON.parse(localStorage.getItem('lantern-feel-ab-color-v1')).ratings.B.fun"),5);
assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});await evaluate('scrollTo(0,0)');await wait(200);
assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
shot=await call('Page.captureScreenshot',{format:'png'});writeFileSync(new URL('./screenshots/mobile.png',import.meta.url),Buffer.from(shot.data,'base64'));
await evaluate("document.querySelector('#start').click()");
const rect=await evaluate("(()=>{const r=document.querySelector('[data-key=right]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
const beforeTouch=await evaluate('lanternTest.snapshot()');await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});await wait(250);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const afterTouch=await evaluate('lanternTest.snapshot()');assert(afterTouch.x>beforeTouch.x+20,'touch movement');
await evaluate("document.querySelector('#reveal').click()");assert(await evaluate("!document.querySelector('#reveal-result').hidden && document.querySelector('#reveal-result').textContent.includes('with the game-feel skills')"));
await evaluate("localStorage.removeItem('lantern-feel-ab-color-v1')");
assert.equal(errors.length,0,JSON.stringify(errors));
writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify({passed:true,checks:['A and B keyboard movement and jump','pause freezes timer','A/B mapping stable across reload','ratings persist','identities hidden before reveal','desktop and mobile no horizontal overflow','mobile touch movement','reveal works','no JavaScript runtime exceptions'],screenshots:['screenshots/desktop.png','screenshots/mobile.png']},null,2)+'\n');
console.log('Browser checks passed for both games, including touch and persistence.');ws.close();

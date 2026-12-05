import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const endpoint=process.env.CDP_URL||'http://127.0.0.1:9337',base=process.env.DEMO_URL||'http://127.0.0.1:8765/';
const target=(await(await fetch(endpoint+'/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map(),errors=[];
ws.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);});
const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
async function ev(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rect=selector=>ev(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
const dispatch=(selector,type)=>ev(`document.querySelector(${JSON.stringify(selector)}).dispatchEvent(new Event(${JSON.stringify(type)},{bubbles:true,cancelable:true}))`);
const checks=[];
await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true});
for(const config of [
 {path:'classic.html',api:'lanternTest',right:'[data-key=right]',left:'[data-key=left]',position:'lanternTest.snapshot().x',start:true},
 {path:'lab/classic.html?study=level',api:'feelLabTest',right:'[data-input=right]',left:'[data-input=left]',position:'feelLabTest.snapshot().x',start:true},
 {path:'rooms/classic.html',api:'roomWorkshop',right:'[data-action=right]',left:'[data-action=left]',position:'roomWorkshop.snapshot().state.player.x'},
 {path:'dungeon/classic.html?seed=touch-guard-test',api:'rainbell',right:'[data-action=right]',left:'[data-action=left]',position:'rainbell.snapshot().state.x',start:true},
 {path:'dungeon/materials.html',right:'#generate',static:true}
]){
 await call('Page.navigate',{url:base+config.path});let ready=false;
 for(let n=0;n<100;n++){if(await ev(config.api?`!!window.${config.api}`:"!!document.querySelector('#seed') && document.readyState==='complete'")){ready=true;break;}await wait(50);}assert(ready,config.path);
 // Material lab has normal form buttons rather than movement controls.
 if(config.static)config.right='button';
 assert.equal(await ev(`getComputedStyle(document.querySelector(${JSON.stringify(config.right)})).userSelect`),'none');
 for(const type of ['contextmenu','selectstart','dragstart'])assert.equal(await dispatch(config.right,type),false,config.path+' '+type);
 const editable=await ev("document.querySelector('textarea')?'textarea':'#seed'");
 assert.equal(await dispatch(editable,'selectstart'),true);assert.equal(await dispatch(editable,'contextmenu'),true);
 assert(await ev(`(()=>{const e=document.querySelector(${JSON.stringify(editable)});e.value='editable notes';e.focus();e.select();return e.selectionEnd-e.selectionStart===14;})()`));
 assert.equal(await dispatch('header a','contextmenu'),true);
 if(!config.static){
  if(config.start)await ev("document.querySelector('#start').click()");
  const first=await ev(config.position),r=await rect(config.right);
  await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...r,id:1}]});await wait(850);
  assert((await ev(config.position))>first,config.path+' long press moves');
  assert(await ev('getSelection().isCollapsed'),config.path+' no document selection');
  await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(450);
  const stopped=await ev(config.position);await wait(250);assert.equal(await ev(config.position),stopped,config.path+' released');
  for(const event of ['contextmenu','pointercancel','pagehide']){
   const l=await rect(config.left);await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...l,id:1}]});await wait(150);
   if(event==='contextmenu')assert.equal(await dispatch(config.left,event),false);
   else await ev(event==='pointercancel'?`document.querySelector(${JSON.stringify(config.left)}).dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:1,pointerType:'touch'}))`:"window.dispatchEvent(new PageTransitionEvent('pagehide'))");
   await wait(450);const at=await ev(config.position);await wait(250);assert.equal(await ev(config.position),at,config.path+' '+event+' releases held input');
   await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
 }
 checks.push((config.path||'Lantern Run')+': selection/menu guards, editable text preserved'+(config.static?'':', long touch/release and interrupted-input cleanup'));
}
assert.equal(errors.length,0,JSON.stringify(errors));
writeFileSync(new URL('./control-test-results.json',import.meta.url),JSON.stringify({passed:true,checks,limitations:['Touch input exercised in mobile-emulated desktop Chrome, not a physical iPhone or iPad','Synthetic contextmenu/selectstart/cancellation events verify handlers; native iOS callout suppression depends on the Safari CSS rules']},null,2)+'\n');
console.log('Control checks passed for all five pages.');ws.close();

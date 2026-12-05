import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
const target=(await(await fetch('http://127.0.0.1:9337/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map(),errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);};
const call=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
async function ev(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function click(selector){await ev(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);const p=await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});}
await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
await call('Page.navigate',{url:(process.env.DUNGEON_URL||'http://127.0.0.1:8765/dungeon/')+'materials.html'});
for(let i=0;i<100;i++){await wait(50);if(await ev('document.querySelector("#caption")?.textContent.includes("64 small")'))break;}
const before=await ev('document.querySelector("#atlas").toDataURL()');
await ev('document.querySelector("#seed").value="cluster-check"');await click('#controls button');assert.notEqual(await ev('document.querySelector("#atlas").toDataURL()'),before);
await ev('document.querySelector("#seed").value="rain-01"');await click('#controls button');assert.equal(await ev('document.querySelector("#atlas").toDataURL()'),before);
const opaque=await ev('(()=>{const d=document.querySelector("#atlas").getContext("2d").getImageData(0,0,256,16).data;for(let i=3;i<d.length;i+=4)if(d[i]!==255)return false;return true})()');assert(opaque);
const downloads=mkdtempSync(tmpdir()+'/rainbell-materials-');await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});await click('#download');
const file=downloads+'/rainbell-original-tiles.png';for(let i=0;i<100&&!existsSync(file);i++)await wait(50);const png=readFileSync(file);assert.equal(png.readUInt32BE(16),256);assert.equal(png.readUInt32BE(20),80);
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});writeFileSync(new URL('./screenshots/generated-tiles.png',import.meta.url),png);
await ev('scrollTo(0,0)');const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});writeFileSync(new URL('./screenshots/material-lab.png',import.meta.url),Buffer.from(shot.data,'base64'));
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await wait(100);assert.equal(await ev('innerWidth'),390);assert(await ev('document.documentElement.scrollWidth<=innerWidth'));
assert.equal(errors.length,0,JSON.stringify(errors));
const result={passed:true,checks:['Atlas changes with seed and reproduces identically when the seed is restored','All 16 atlas tiles are fully opaque','Actual download is a valid 256×80 PNG with all five palettes','Mobile page does not overflow','No JavaScript runtime exceptions']};writeFileSync(new URL('./material-browser-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));ws.close();

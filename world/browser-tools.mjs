import {writeFileSync} from 'node:fs';
export async function browser(){
 const endpoint=process.env.CDP_URL||'http://127.0.0.1:9337',targets=await(await fetch(endpoint+'/json')).json(),target=targets.find(t=>t.type==='page'),ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function navigate(url){await call('Page.navigate',{url});for(let i=0;i<100;i++){await wait(50);if(await ev('!!window.wayfarer'))return;}throw Error('World did not load');}
 async function shot(name,selector){let clip;if(selector)clip=await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`);const {data}=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,...(clip?{clip}:{})});writeFileSync(new URL('./screenshots/'+name+'.png',import.meta.url),Buffer.from(data,'base64'));}
 async function press(action){const key={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',act:'Space',reset:'KeyR'}[action]||action;await call('Input.dispatchKeyEvent',{type:'keyDown',code:key,key:key==='Space'?' ':key});await call('Input.dispatchKeyEvent',{type:'keyUp',code:key,key:key==='Space'?' ':key});}
 await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1360,height:1100,deviceScaleFactor:1,mobile:false});await call('Emulation.setEmulatedMedia',{features:[]});return {call,ev,wait,navigate,shot,press,errors,close:()=>ws.close()};
}

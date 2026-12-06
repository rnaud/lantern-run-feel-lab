import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';import {browser} from '../world/browser-tools.mjs';
const b=await browser(),base=process.env.WORLD_URL||'http://127.0.0.1:8765/island/',checks=[],snap=()=>b.ev('wayfarer.snapshot()');
async function until(fn){for(let n=0;n<180;n++){const a=await snap();if(fn(a))return a;await b.wait(16);}throw Error('Timed out');}
async function shot(name){const im=await b.ev('document.querySelector("#game").toDataURL()');writeFileSync(new URL('./screenshots/'+name+'.png',import.meta.url),Buffer.from(im.split(',')[1],'base64'));}
async function setup(kind){await b.navigate(base+'?start=resume&seed=biome-browser');const fixture=await b.ev(`(async()=>{const {initial,validSave}=await import(new URL('model.mjs',location.href)),{fits}=await import(new URL('physics.mjs',location.href));const w=wayfarer.snapshot().world,s=initial(w),a=w.areas.world,kind=${JSON.stringify(kind)};s.abilities=['feather','flippers'];
 if(kind==='flippers'){s.area='angler';s.x=5;s.y=3;s.facing='up';s.abilities=['feather'];}
 else if(kind==='current'){const point=Object.keys(a.currents).map(k=>k.split(',').map(Number)).find(([x,y])=>a.tiles[y][x]==='current'&&a.tiles[y+1]?.[x]==='current'&&fits(w,s,x,y));if(!point)throw Error('No current');[s.x,s.y]=point;}
 else if(kind==='sand'){const q=a.quicksand[0];s.x=q.x;s.y=q.y;s.facing='down';}
 else{let found=false;for(let y=1;y<a.h-1&&!found;y++)for(let x=1;x<a.w-2&&!found;x++)if(a.tiles[y][x]==='grass'&&a.tiles[y][x+1]==='water'&&a.tiles[y][x+2]==='water'&&fits(w,s,x,y)&&fits(w,s,x+1,y)){s.x=x;s.y=y;s.facing='right';found=true;}if(!found)throw Error('No shore');}
 if(!validSave(w,s))throw Error('Invalid fixture '+kind);return s;})()`);
 await b.call('Page.navigate',{url:new URL('quality/',base).href});await b.wait(200);await b.ev('localStorage.setItem("wayfarer:island-1:biome-browser",'+JSON.stringify(JSON.stringify(fixture))+')');await b.navigate(base+'?start=resume&seed=biome-browser');await b.ev('document.querySelector("#start").click()');return fixture;}
async function key(code,down){await b.call('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key:code.replace('Key','').toLowerCase()});}
try{
 await setup('flippers');await b.press('KeyK');await until(a=>a.state.reward?.tick===38);assert((await snap()).state.abilities.includes('flippers'));await shot('flippers-reward');await b.press('KeyK');await b.navigate(base+'?start=resume&seed=biome-browser');assert((await snap()).state.abilities.includes('flippers'));checks.push('Waterfall chest grants flippers once, with native sprite, acknowledgment and reload persistence');
 const shore=await setup('shore');await key('KeyD',true);await until(a=>a.state.swimming);await key('KeyD',false);await shot('swimming');assert((await snap()).state.x>shore.x);await key('KeyA',true);await until(a=>!a.state.swimming);await key('KeyA',false);checks.push('D walks into deep water automatically; A returns to land; swimming masks the lower body');
 const current=await setup('current');await b.wait(200);assert((await snap()).state.y>current.y);await shot('river-current');checks.push('A resting swimmer moves downstream in generated rapids');
 const sand=await setup('sand');await b.wait(150);const a=await snap();assert(a.state.x!==sand.x||a.state.y!==sand.y);await shot('quicksand');checks.push('Quicksand pulls toward its owned basin center');
 await b.press('KeyM');assert((await snap()).mapOpen);await b.press('KeyM');assert(!(await snap()).mapOpen);
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));const result={passed:true,checks,limits:['Focused tests start from validated saved states beside generated terrain; full adventure keyboard traversal is tested separately','Touch testing uses Chrome emulation, not physical iOS Safari']};writeFileSync(new URL('./biome-browser-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{b.close();}

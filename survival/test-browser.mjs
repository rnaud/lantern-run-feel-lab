import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from '../world/browser-tools.mjs';
const b=await browser(),root=process.env.SITE_URL||'http://127.0.0.1:8769/',checks=[];
const snap=()=>b.ev('wayfarer.snapshot()');
async function hold(code,ms){await b.call('Input.dispatchKeyEvent',{type:'keyDown',code,key:code});await b.wait(ms);await b.call('Input.dispatchKeyEvent',{type:'keyUp',code,key:code});}
try{
 await b.navigate(root+'survival/?seed=rupee-meadow&art=reference&qa='+Date.now());
 assert.deepEqual(await b.ev('[game.width,game.height]'),[320,272]);assert.deepEqual((await snap()).view,{width:320,height:256});assert.equal((await snap()).state.health,12);
 await b.ev('document.querySelector("#start").click()');let upgraded=false;
 for(let i=0;i<550;i++){
  const q=await snap();assert.notEqual(q.status,'dead');
  if(q.status==='upgrade'){const at=q.tick;await b.wait(200);assert.equal((await snap()).tick,at);await b.shot('survival-wide-upgrade','#upgrades');assert.equal(await b.ev('document.querySelectorAll("#choices button").length'),3);await b.press('Digit1');assert.equal((await snap()).status,'playing');upgraded=true;break;}
  const d=q.state.pickups.filter(p=>p.age>=24).sort((a,c)=>Math.hypot(a.x-q.state.x,a.y-q.state.y)-Math.hypot(c.x-q.state.x,c.y-q.state.y))[0];
  if(d){const dx=d.x-q.state.x,dy=d.y-q.state.y;await hold(Math.abs(dx)>Math.abs(dy)?dx>0?'KeyD':'KeyA':dy>0?'KeyS':'KeyW',80);}else await b.wait(80);
 }
 assert(upgraded,'actual movement / auto-attacks / rupee pickup reaches an upgrade');await b.shot('survival-wide-playing','#stage');checks.push('320×256 world view; real keyboard play earns XP, pauses for three offers and applies an upgrade');
 await b.press('Escape');const at=(await snap()).tick;await b.wait(200);assert.equal((await snap()).tick,at);await b.ev('document.querySelector("#start").click()');await b.wait(100);assert((await snap()).tick>at);
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.call('Emulation.setTouchEmulationEnabled',{enabled:true});await b.wait(200);
 assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));assert(await b.ev('game.getBoundingClientRect().width<=document.querySelector("#stage").clientWidth'));
 await b.ev('document.querySelector("[data-dir=right]").scrollIntoView({block:"center"})');await b.wait(100);
 const pos=await b.ev('(()=>{const r=document.querySelector("[data-dir=right]").getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()'),x=(await snap()).state.x;
 await b.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pos.x,y:pos.y}]});await b.wait(900);await b.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert((await snap()).state.x>x);assert.equal(await b.ev('getSelection().toString()'),'');assert.equal((await snap()).input.length,0);await b.shot('survival-wide-mobile','#stage');await b.press('Escape');checks.push('Pause/resume, 390px canvas fit, long touch movement, no text selection or stuck input');
 // A separate renderer fixture exercises the real source enemy and shared draw
 // path. It never modifies the active game or adds a production debug hook.
 await b.call('Emulation.clearDeviceMetricsOverride');
 const fixture=await b.ev(`(async()=>{
  const [{createRun},{makeEnemy,byId},{tickCombat},{renderer,loadSkin}]=await Promise.all([import('./engine.mjs?v=survival-2'),import('../island/monsters.mjs?v=world16-1'),import('../island/combat.mjs?v=survival-2'),import('../island/art.mjs?v=survival-2')]);
  const r=createRun('visible-warning'),e={...makeEnemy({id:'visible-caster',kind:byId(0x21),x:24,y:18,hp:3,seed:12,area:'world',arena:{x:1,y:1,w:38,h:30}}),onScreen:true,state:'cast',timer:41,heading:1,visibleTicks:45};r.c.enemies=[e];tickCombat(r.w,r.s,r.c,r.s);
  const skin=await loadSkin({controls:false}),draw=renderer(r.w,skin),cv=document.createElement('canvas');cv.id='warning-fixture';cv.width=320;cv.height=272;cv.style.cssText='width:640px;image-rendering:pixelated';document.body.append(cv);const ctx=cv.getContext('2d');draw.draw(ctx,r.s,r.p,r.c,0);const warning=[...ctx.getImageData(231,153,1,1).data];
  window.__warningFixture={r,e,draw,cv,tickCombat};return {warning,ticks:e.rangedWindup,bullets:r.c.projectiles.length};})()`);
 assert.deepEqual(fixture.warning,[255,240,190,255]);assert.equal(fixture.ticks,36);assert.equal(fixture.bullets,0);await b.shot('survival-wide-warning','#warning-fixture');
 const released=await b.ev(`(()=>{const {r,e,draw,cv,tickCombat}=__warningFixture;for(let i=0;i<36;i++)tickCombat(r.w,r.s,r.c,r.s);draw.draw(cv.getContext('2d'),r.s,r.p,r.c,600);return {bullets:r.c.projectiles.length,speed:r.c.projectiles[0]?.speed,windup:e.rangedWindup};})()`);assert.equal(released.bullets,1);assert(released.speed<=.075);assert.equal(released.windup,0);await b.shot('survival-wide-shot','#warning-fixture');
 checks.push('Real Wizzrobe handler renders a visible warning outside the old viewport, then releases a slower projectile after 36 ticks');
 const weaponPixels=await b.ev(`(async()=>{const {drawWeapons}=await import('../island/weapon-art.mjs?v=survival-2'),{loadSkin}=await import('../island/art.mjs?v=survival-2'),{r}=__warningFixture,cv=document.createElement('canvas');cv.width=320;cv.height=272;r.c.gear.shots=[{kind:'bow',x:25,y:21,dx:1,dy:0,facing:'right',area:'world',age:2,hits:[]}];drawWeapons(cv.getContext('2d'),await loadSkin({controls:false}),r.s,r.p,r.c,{x:160,y:128,width:320,height:256},r.w.areas.world);return [...cv.getContext('2d').getImageData(240,208,16,16).data].filter((v,i)=>i%4===3&&v>0).length;})()`);assert(weaponPixels>0,'player arrows render in the added lower-right view');
 checks.push('Player weapon effects render beyond both former viewport edges');
 // Check the shared renderer default in the adventure page too.
 await b.navigate(root+'?seed=survival-regression&art=reference&qa='+Date.now());assert.deepEqual(await b.ev('[game.width,game.height]'),[160,144]);assert.equal((await snap()).world.cells.length,256);await b.shot('survival-adventure-regression','#game');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));const result={passed:true,checks,browserErrors:0,limitations:['Chrome mobile emulation, not native iOS Safari','Scripted play and renderer fixtures do not replace player feedback']};writeFileSync(new URL('./browser-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);
}finally{b.close()}

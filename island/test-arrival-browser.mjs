import assert from 'node:assert/strict';
import {browser} from '../world/browser-tools.mjs';
import {generate} from './generate.mjs';
import {initial} from './model.mjs';
const b=await browser(),base=process.env.SITE_URL||'http://127.0.0.1:8766/',seed='town-arrival-browser',w=generate(seed),fixture=initial(w);
Object.assign(fixture,{area:'shrine',x:5,y:6,abilities:['feather','flippers'],rupees:70,health:2,seals:[0],reward:{source:'relic',kind:'relic',area:'shrine',x:5,y:2,tick:38}});fixture.villageLife.errand='thanked';
async function load(page='',query=''){
 const key=`wayfarer:island-1:${seed}${page==='vault/'?':vault-1':''}`;
 const {identifier}=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(JSON.stringify(fixture))})`});
 try{await b.navigate(base+page+'?seed='+seed+'&qa='+Date.now()+query);}finally{await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});}
}
try{
 for(const page of ['','lab/','rooms/','dungeon/','conservatory/','vault/']){
  await load(page);let a=await b.ev('wayfarer.snapshot()');assert.equal(a.state.area,'world');assert.equal(a.world.areas.world.biomes[a.state.y][a.state.x],'village');assert.deepEqual([a.state.x,a.state.y],[a.world.start.x,a.world.start.y]);assert.equal(a.state.rupees,70);assert.equal(a.state.health,2);assert.equal(a.state.villageLife.errand,'thanked');assert.equal(a.state.reward.area,'world');assert.equal(await b.ev('document.querySelector("#start").textContent'),'Begin in town →');
  await b.ev('document.querySelector("#start").click()');await b.press('KeyK');await b.wait(60);a=await b.ev('wayfarer.snapshot()');assert.equal(a.state.reward,null);assert.equal(a.state.rupees,70,'acknowledgment does not grant again');console.log('PASS town default + retained progress',page||'/');
 }
 await load('','&start=resume');assert.equal(await b.ev('wayfarer.snapshot().state.area'),'shrine');
 await load('vault/','&start=entrance');assert.equal(await b.ev('wayfarer.snapshot().state.area'),w.vault.entry);
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));console.log('PASS explicit resume and vault entrance; no browser exceptions');
}finally{b.close();}

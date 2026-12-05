import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {makeWorld,fresh,advance,validateWorld,saveState,loadState,gateReady} from './world.mjs';
import {itinerary,search,travel} from './route-tools.mjs';
const checks=[],routes=[];
for(const seed of ['rain-01','fern-12','tide-44'])for(const order of ['west','east','key']){
  const world=makeWorld(seed),start=fresh(world),before=JSON.stringify(world);
  assert.deepEqual(world,makeWorld(seed));assert(validateWorld(world).ok);
  const route=itinerary(world,start,order);assert(route.state.won);assert.equal(route.state.hp,3);assert(route.state.moths.every(Boolean));assert.equal(route.state.visited.length,9);assert(route.state.gate&&!route.state.key&&route.state.keyTaken);
  let state=start;for(const action of route.actions){const old=JSON.stringify(state);const next=advance(world,state,action);assert.equal(JSON.stringify(state),old);state=next;assert(loadState(world,saveState(state)),'Every normal save state reloads');}
  assert.equal(JSON.stringify(world),before);assert.deepEqual(state,route.state);routes.push({seed,order,steps:state.steps,inputs:route.actions.length});
}
checks.push('Nine complete routes: west-first, east-first and key-first across three art seeds; all nine rooms and three optional moths, no damage');
checks.push('Every route action preserves prior state and reloads from a valid save; world geometry stays unchanged');
{
  const world=makeWorld(),s=fresh(world);
  for(let mask=0;mask<8;mask++){const state={...s,room:1,x:4,y:0,key:!!(mask&1),keyTaken:!!(mask&1),hearths:[!!(mask&2),!!(mask&4)]},n=advance(world,state,'up');assert.equal(n.room===6,mask===7);if(mask===7){assert(n.gate&&!n.key);const returned=travel(world,n,1);const again=travel(world,returned.state,6);assert(again.state.gate);}}
  checks.push('Bell gate checks all eight key/hearth combinations, consumes the key once, and permits return visits');
}
{
  const world=makeWorld(),s={...fresh(world),room:3,x:2,y:1,stone:{x:1,y:1}};
  assert.throws(()=>search(world,s,n=>n.socket));const reset=advance(world,s,'reset');assert(search(world,reset,n=>n.socket));
  const kept=advance(world,{...s,key:true,keyTaken:true,socket:true},'reset');assert(kept.key&&kept.keyTaken&&kept.socket);
  checks.push('Cornered stone is a real dead end; room reset restores solvability and keeps earned progression');
}
{
  const world=makeWorld();let s={...fresh(world),room:5,x:4,y:4,lantern:true,key:true,keyTaken:true,hearths:[true,false]};
  s=advance(world,s,'up');assert.equal(s.phase,1);const safe=advance(world,s,'up');assert.equal(safe.hp,3);
  const hit=advance(world,s,'wait');assert.equal(hit.hp,2);assert.equal(hit.y,6);
  const rescue=advance(world,{...s,hp:1},'act');assert.equal(rescue.room,0);assert.equal(rescue.hp,3);assert(rescue.lantern&&rescue.key&&rescue.hearths[0]);
  checks.push('Watchers warn before firing; dodging is safe; rescue preserves discoveries');
}
{
  const world=makeWorld();let s={...fresh(world),room:2,x:6,y:6,facing:'up',hp:1};s=advance(world,s,'act');assert.equal(s.hp,3);
  let chest={...fresh(world),room:3,x:7,y:3,facing:'up',socket:true};chest=advance(world,chest,'act');assert(chest.key);chest.key=false;chest=advance(world,chest,'act');assert(!chest.key,'Opened chest cannot duplicate a spent key');
  checks.push('Spring restores hearts; opened chest cannot duplicate a spent key');
}
{
  const world=makeWorld(),s=fresh(world);assert.equal(loadState(world,'not json'),null);assert.equal(loadState(world,JSON.stringify({...s,room:99})),null);assert.equal(loadState(world,JSON.stringify({...s,gate:true})),null);assert.equal(loadState(makeWorld('other'),saveState(s)),null);
  const bad=makeWorld();delete bad.rooms[1].exits.down;assert(!validateWorld(bad).ok);
  checks.push('Malformed, incompatible and impossible-gate saves rejected; broken reciprocal connections detected');
}
const result={passed:true,checks,routes,limitations:['Purposeful authored topology, not random dungeon layouts','Safe scripted routes do not establish novice clarity or fun','Pixel art is era-inspired, not hardware-exact']};
writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));

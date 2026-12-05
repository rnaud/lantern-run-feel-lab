import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';
import {makeWorld,fresh,advance,coverage,arrive,tileAt,canWalk} from './world.mjs';import {route,tour} from './route-tools.mjs';
const checks=[],routes=[];
for(const seed of ['five-gardens','amber-rain','moss-42']){
 const w=makeWorld(seed),initial=fresh(w),json=JSON.stringify(w),result=tour(w,initial);
 assert.equal(result.state.visited.length,15);assert.equal(result.state.pigments.length,5);assert(result.state.won);assert.equal(JSON.stringify(w),json);assert.deepEqual(initial,fresh(w));assert.deepEqual(coverage(w),{total:80,covered:80,missing:[]});
 routes.push({seed,actions:result.actions.length});
}
checks.push('Complete walking tours across three material seeds: all fifteen rooms, five pigments, final bell; no world or input-state mutation');
const w=makeWorld(),initial=fresh(w);const spriteTypes=new Set(['hero',...w.rooms.flatMap(r=>r.objects.map(o=>o.type))]);assert.equal(spriteTypes.size,18);checks.push('All 80 tile/palette combinations and all 18 sprite types placed in the world; water coverage includes its three-frame cycle');
let s=arrive(w,initial,11,8,9);assert.equal(tileAt(w,s,11,12,7),'grate');s=advance(w,s,'up');s=advance(w,s,'up');assert(s.socket);assert.deepEqual(s.stone,{x:8,y:6});assert.equal(tileAt(w,s,11,12,7),'path');
for(const a of route(w,s,11,12,7))s=advance(w,s,a);s=advance(w,s,'up');s=advance(w,s,'act');assert(s.opened.includes('11:12:6'));s=advance(w,s,'reset');assert(s.socket);assert(s.opened.includes('11:12:6'));checks.push('Foundry stone needs two pushes, opens the treasury, chest can be reached and opened, reset retains progress');
s=arrive(w,initial,7,4,4);s=advance(w,s,'up');assert.equal(s.y,4);s=advance(w,s,'act');assert.equal(tileAt(w,s,7,4,3),'floor0');s=advance(w,s,'up');s=advance(w,s,'up');s=advance(w,s,'act');assert(s.lit.includes('7:4:1'));s=arrive(w,s,0);s=arrive(w,s,7);assert(s.cleared.includes('7:4:3'));assert(s.lit.includes('7:4:1'));checks.push('Lantern clears roots, a normal route reaches the hearth, and both changes persist on return');
s=arrive(w,initial,4,8,4);s=advance(w,s,'up');s=advance(w,s,'act');assert(!s.won);s=arrive(w,{...initial,stone:{x:8,y:5}},11);assert(canWalk(w,s,11,s.x,s.y));checks.push('Bell rejects missing pigments; direct visits avoid an occupied arrival point');
writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify({passed:true,checks,routes,limitations:['Authored room topology; seed changes material details','Route existence and coverage are not human readability or preference results']},null,2)+'\n');console.log(JSON.stringify({passed:true,checks,routes},null,2));

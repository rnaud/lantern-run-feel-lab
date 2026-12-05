import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate,initial,step,solve,validate,revisit,ROLES} from './room-grammar.mjs';
const checks=[], counts={};
const play=(r,actions,s=initial(r))=>actions.reduce((s,a)=>step(r,s,a),s);
for(const role of Object.keys(ROLES)) {
  const geometries=new Set();let longest=0;
  for(let i=0;i<128;i++){
    const r=generate('audit-'+i,role);assert.deepEqual(r,generate('audit-'+i,role));
    const v=validate(r);assert(v.ok,JSON.stringify({role,i,errors:v.errors}));
    const old=JSON.stringify(r),done=play(r,v.solution.actions);
    assert(done.won&&done.relic&&done.open);assert.equal(done.hits,0);assert.equal(JSON.stringify(r),old);
    const back=revisit(r,done);assert(back.open&&back.relic&&!back.won);assert.deepEqual(back.block,done.block);
    const returnRoute=solve(r,back);assert(returnRoute.solved);assert(play(r,returnRoute.actions,back).won);
    geometries.add(JSON.stringify({cells:r.cells,seal:r.seal,entry:r.entry}));longest=Math.max(longest,v.solution.actions.length);
  }
  counts[role]={seeds:128,distinctLayouts:geometries.size,longestSafeRoute:longest};
}
checks.push('512 deterministic generated rooms: safe completion and return, no room-data mutation');
{
  const r=generate('negative','push'),s=initial(r);s.block={x:1,y:1};
  assert(!solve(r,s).solved,'Cornered stone must not pass a floor-only reachability check');
  assert(solve(r,initial(r)).solved);checks.push('Cornered-stone state rejected; reset restores a valid route');
}
{
  const r=generate('trap','crossing'),route=solve(r).actions;let s=initial(r);
  for(const a of route){s=step(r,s,a);if(s.phase===1)break;}
  assert.equal(s.phase,1);const before=JSON.stringify(s),hit=step(r,s,'wait');
  assert.equal(hit.hits,1);assert.deepEqual(hit.player,r.entry);assert.equal(JSON.stringify(s),before);
  checks.push('Reactive trap warns on alignment, catches on the next beat, and preserves prior state for Undo');
}
{
  const r=generate('gate','relay');let s=initial(r);
  s.player={x:r.gate.x-1,y:r.gate.y};assert.strictEqual(step(r,s,'right'),s);
  s.relic=true;assert(!step(r,s,'right').won);
  checks.push('Closed gate blocks movement even with the reward collected');
}
{
  const r=generate('bad','relay');r.cells[r.seal.y][r.seal.x]='wall';assert(!validate(r).ok);
  const cut=generate('cut','sanctuary');cut.cells[cut.exit.y===0?1:9].fill('wall');assert(!validate(cut).ok);
  const missing=generate('missing','push');missing.block=null;assert(!validate(missing).ok);
  checks.push('Invalid interaction terrain, blocked exit and missing puzzle actor rejected');
}
assert.throws(()=>generate('seed','unknown'));assert.throws(()=>step(generate(),initial(generate()),'teleport'));
checks.push('Unknown role and action rejected');
// Public checkout may stand alone; source parity is checked by the workspace snapshot script instead.
const result={passed:true,checks,counts,limitations:['No original-game runtime testing','Safe-route existence, not all-state recoverability','No human readability or preference results']};
writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));

import assert from 'node:assert/strict';
import {createGame,step,DT,CONFIG} from './engine.mjs';
import {writeFileSync} from 'node:fs';
const neutral={axis:0,held:false,pressed:false};
function start(n){const g=createGame(n);g.started=true;return g;}
function ticks(g,count,input=neutral){for(let i=0;i<count;i++)step(g,{...input,pressed:i===0&&input.pressed});}
const report=[];
for(const n of [1,2]){
  const g=start(n);ticks(g,60,{axis:1,held:false,pressed:false});assert.equal(g.p.vx,CONFIG.speed);
  const x=g.p.x;ticks(g,30);const stoppingDistance=g.p.x-x;assert.equal(g.p.vx,0);
  function apex(heldTicks){const s=start(n);s.p.x=80;let min=s.p.y;for(let i=0;i<120;i++){step(s,{axis:0,held:i<heldTicks,pressed:i===0});min=Math.min(min,s.p.y);}return 420-min;}
  const full=apex(120),tap=apex(8);assert(full>115&&full<125);if(n===1)assert.equal(tap,full);else assert(tap<full*.7);
  const paused=start(n);paused.paused=true;const before=JSON.stringify(paused);ticks(paused,120,{axis:1,held:true,pressed:true});assert.equal(JSON.stringify(paused),before);
  const fall=start(n);fall.collected[0]=true;fall.checkpoint=1;fall.p.y=630;ticks(fall,1);assert.equal(fall.falls,1);assert.equal(fall.p.x,1210);assert(fall.collected[0]);
  const route=start(n),launches=[230,600,1020,1395,1675,2200,2575];let next=0,jumpHeld=false;
  for(let i=0;i<120*40&&!route.won;i++){
    if(route.p.grounded)jumpHeld=false;
    const press=next<launches.length&&route.p.x>=launches[next]&&route.p.grounded;
    if(press){next++;jumpHeld=true;}
    step(route,{axis:1,held:jumpHeld,pressed:press});
  }
  assert(route.won,`Controller ${n} route failed: ${JSON.stringify({x:route.p.x,y:route.p.y,sparks:route.collected,falls:route.falls,next})}`);
  assert.equal(route.falls,0);assert.equal(route.checkpoint,2);
  // The same time-indexed inputs run through different render-frame accumulators.
  function runAt(fps){const s=start(n);let acc=0,tick=0;for(let f=0;f<fps*2;f++){acc+=1/fps;while(acc+1e-10>=DT){step(s,{axis:tick<140?1:-1,held:tick>=30&&tick<60,pressed:tick===30});tick++;acc-=DT;}}return [s.p.x,s.p.y,s.p.vx,s.p.vy,s.time];}
  assert.deepEqual(runAt(30),runAt(60));assert.deepEqual(runAt(60),runAt(144));
  report.push({controller:n,fullJumpHeight:+full.toFixed(2),tapJumpHeight:+tap.toFixed(2),stoppingDistance:+stoppingDistance.toFixed(2),scriptedCompletionSeconds:+route.time.toFixed(2),falls:route.falls});
}
// A press after leaving an edge can be accepted only by the grace-enabled policy.
for(const n of [1,2]){
  const s=start(n);s.p.x=646;s.p.vx=290;step(s,{axis:1,held:false,pressed:false});ticks(s,5,{axis:1,held:false,pressed:false});step(s,{axis:1,held:true,pressed:true});assert.equal(s.jumps,n===2?1:0);
  const b=start(n);b.p.y=415;b.p.vy=100;b.p.grounded=false;
  step(b,{axis:0,held:true,pressed:true});ticks(b,12,{axis:0,held:true,pressed:false});assert.equal(b.jumps,n===2?1:0);
}
writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify({checks:['both complete identical course with five sparks and no falls','equal maximum speed and full-jump apex','tap/hold jump distinction','stopping distance','checkpoint restore and spark retention','pause freezes simulation','30/60/144 Hz rendering yields identical simulation','ledge-grace eligibility','pre-landing buffer eligibility'],measurements:report,limitation:'Scripted simulation, not human preference or end-to-end display latency.'},null,2)+'\n');
console.log(JSON.stringify(report,null,2));console.log('All simulation checks passed.');

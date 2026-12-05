import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {generate} from './generate.mjs';
import {initial,interact,validSave} from './model.mjs';
import {controller,advance,requestJump,DT,fits,JUMP_TICKS} from './physics.mjs';
import {createCombat,tickCombat,TICK_MS} from './combat.mjs';
import {pathTo,approach} from './route-tools.mjs';
const checks=[];
function moveTo(w,s,p,x,y){let n=0;while(Math.hypot(s.x-x,s.y-y)>.065&&n++<150){const dx=x-s.x,dy=y-s.y;const input=Math.abs(dx)>.05?{[dx>0?'right':'left']:true}:{[dy>0?'down':'up']:true};advance(w,s,p,input);}assert(n<150,`Stuck at ${s.x},${s.y} aiming ${x},${y} in ${s.area}`);}
function travel(w,s,p,x,y){const path=pathTo(w,s,x,y);assert(path,`No route to ${x},${y}`);for(const target of path){if(target.jump){requestJump(s,p);for(let i=0;i<JUMP_TICKS;i++)advance(w,s,p,{[target.dir]:true});assert.equal(s.health,s.maxHealth,'Designed jump does not fall');}moveTo(w,s,p,target.x,target.y);}}
function use(w,s,p,o){const at=approach(w,s,o);assert(at);travel(w,s,p,at.x,at.y);s.facing=at.f;const event=interact(w,s);if(s.reward){const c=createCombat(w,s);for(let i=0;i<38;i++)tickCombat(w,s,c);interact(w,s);}return event;}
for(let i=0;i<10;i++){
 const w=generate('controller-tour-'+i),s=initial(w),p=controller(s);use(w,s,p,w.feather);assert(s.abilities.includes('feather'));
 const door=w.areas.shrine.outside;travel(w,s,p,door.x,door.y);for(let n=0;n<25&&s.area==='world';n++)advance(w,s,p,{up:true});assert.equal(s.area,'shrine');
 travel(w,s,p,3,4);for(let n=0;n<60;n++)advance(w,s,p,{right:true});assert(s.solved.includes('shrine'),'Continuous push solves stone');use(w,s,p,w.areas.shrine.objects.find(o=>o.type==='seal'));assert.deepEqual(s.seals,[0]);
 travel(w,s,p,5,6);for(let n=0;n<30&&s.area!=='world';n++)advance(w,s,p,{down:true});assert.equal(s.area,'world');use(w,s,p,w.bell);assert(s.won);assert(validSave(w,s));
}
checks.push('Ten actual controller tours acquire the feather, jump gates, walk through shrine doors, slide the block onto its socket, collect the relic and ring the home bell');
const w=generate('controller-fixture'),s=initial(w);w.areas.world.tiles=Array.from({length:32},()=>Array(40).fill('grass'));w.areas.world.objects=[];s.x=10;s.y=10;let p=controller(s);
for(let i=0;i<60;i++)advance(w,s,p,{right:true});assert.equal(s.x,13.75);const stopped=s.x;advance(w,s,p,{});assert.equal(s.x,stopped);advance(w,s,p,{left:true});assert.equal(s.x,stopped-1/16);
s.x=10;s.y=10;p=controller(s);for(let i=0;i<60;i++)advance(w,s,p,{up:true,right:true});assert(Math.abs(Math.hypot(s.x-10,s.y-10)-3.75)<1e-9);
checks.push('60 pixels/s cardinal and normalized diagonal speed, stopping on release and one-tick reversal; no tile-sized movement commitment');
for(let y=0;y<32;y++)w.areas.world.tiles[y][12]='pit';s.x=11;s.y=10;p=controller(s);for(let i=0;i<60;i++)advance(w,s,p,{right:true});assert(s.x<12);assert(!requestJump(s,p));s.abilities=['feather'];requestJump(s,p);for(let i=0;i<JUMP_TICKS;i++)advance(w,s,p,{right:true});assert(s.x>12.9);assert.equal(s.health,6);assert.equal(p.height,0);
// A wider miss must fail, never teleport to a distant bank.
for(let y=0;y<32;y++)for(let x=12;x<16;x++)w.areas.world.tiles[y][x]='pit';s.x=11;s.y=10;p=controller(s);requestJump(s,p);for(let i=0;i<JUMP_TICKS;i++)advance(w,s,p,{right:true});assert.equal(s.x,11);assert.equal(s.health,5);assert.equal(p.jump,null);
checks.push('No crossing before the feather; a one-tile gap succeeds; a four-tile gap fails and restores the exact safe takeoff pose');
// A jump cannot pass through solid walls; a buffered press expires during a long attack.
w.areas.world.tiles[10][12]='wall';s.x=11;s.y=10;p=controller(s);requestJump(s,p);for(let i=0;i<JUMP_TICKS;i++)advance(w,s,p,{right:true});assert(s.x<12);s.x=10;p=controller(s);requestJump(s,p);for(let i=0;i<7;i++)advance(w,s,p,{}, {sword:{}});advance(w,s,p,{});assert.equal(p.jump,null);
checks.push('Jump retains wall collision and expired jump presses cannot trigger after a long attack');
function run(fps){const w=generate('frame-rate'),s=initial(w),p=controller(s),c=createCombat(w,s);let acc=0;for(let i=0;i<fps*3;i++){acc+=1000/fps;while(acc>=TICK_MS-1e-8){acc-=TICK_MS;advance(w,s,p,{down:true},c);tickCombat(w,s,c,{x:s.x,y:s.y,height:p.height});}}return {s,p,c};}assert.deepEqual(run(30),run(60));assert.deepEqual(run(60),run(120));checks.push('Identical controller and combat state at 30, 60 and 120 Hz render schedules');
const result={passed:true,checks,limits:['Model input traces verify mechanics and complete routes; they do not measure human preference or native touch behavior']};writeFileSync(new URL('./controller-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);

import {installControlGuards} from '../shared/controls.mjs';
import {generate,initial,step,revisit,validate,solve,ROLES,VERSION} from './room-grammar.mjs';
import {draw} from './draw.mjs';
const $=s=>document.querySelector(s), canvas=$('#room'),ctx=canvas.getContext('2d'),params=new URLSearchParams(location.search);
let room,state,history=[],lens=false,route=[],pos,validation,last=0,held=null,nextBeat=0;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const messages={arrival:'Collect the amber. Leave through the striped arch.',step:'A small step. Watch what responds.',push:'Stone moved. Undo is always available.',opened:'The seal answers. The arch is open.',collected:'Amber collected. Find the striped arch.',warning:'The eyes noticed you. Leave this row on your next beat!',fire:'The eyes fire, then settle.',hit:'Caught in the lane. Back at the doorway; your progress is kept.',complete:'Room complete. Try returning to see what stayed changed.',return:'A return visit. Your earlier changes remain.'};
function sync(){
  $('#status').textContent=messages[state.event];$('#counter').textContent=`${state.steps} beats${state.hits?' · '+state.hits+' catches':''}`;
  $('#undo').disabled=!history.length;$('#complete').hidden=!state.won;
  $('#design').hidden=!lens;$('#inspect').setAttribute('aria-pressed',lens);$('#inspect').textContent=lens?'Design lens on':'Design lens off';
}
function load(seed,role){
  held=null;history=[];route=[];room=generate(seed.slice(0,64)||'moss-01',role);state=initial(room);pos={...state.player};validation=validate(room);
  if(!validation.ok)throw Error(validation.errors.join('; '));
  $('#seed').value=room.seed;$('#room-name').textContent=ROLES[role].name;
  for(const name of ['purpose','rule','change','question'])$('#'+name).textContent=ROLES[role][name];
  $('#validation').textContent=`Safe route checked · ${validation.solution.actions.length} beats from arrival`;
  document.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===role));
  const url=new URL(location);url.searchParams.set('seed',room.seed);url.searchParams.set('role',role);window.history.replaceState(null,'',url);
  sync();
}
function act(action){const next=step(room,state,action);if(next!==state){history.push(state);state=next;if(state.event==='hit')pos={...state.player};sync();}}
function undo(){if(history.length){state=history.pop();pos={...state.player};sync();}}
document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>load($('#seed').value,b.dataset.role));
$('#generate').onclick=()=>load($('#seed').value,room.role);
$('#seed').onkeydown=e=>{if(e.key==='Enter')load(e.target.value,room.role);};
$('#shuffle').onclick=()=>load('moss-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36),room.role);
$('#reset').onclick=()=>load(room.seed,room.role);$('#wait').onclick=()=>act('wait');$('#undo').onclick=undo;
$('#inspect').onclick=()=>{lens=!lens;sync();};
$('#revisit').onclick=()=>{history=[];state=revisit(room,state);pos={...state.player};route=[];sync();};
$('#route').onclick=()=>{
  const witness=solve(room,state);route=[state.player];let simulated=state;
  for(const action of witness.actions){simulated=step(room,simulated,action);route.push(simulated.player);}
  lens=true;sync();$('#validation').textContent=witness.solved?`Safe route from here: ${witness.actions.length} beats. Dotted line may revisit cells to push. No moves played for you.`:'No safe route from this state. Undo a push or reset the room.';
};
$('#export').onclick=()=>{
  const blob=new Blob([JSON.stringify({version:VERSION,room,validation:{ok:validation.ok,solutionBeats:validation.solution.actions.length},limitations:['Original authored grammar; not copied dungeon layouts','Existence of a safe route, not proof of readability or fun','Bad pushes may require Undo or Reset']},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`room-${room.role}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const bindings={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'wait'};
window.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select,button'))return;
  if(e.code==='KeyZ'){e.preventDefault();if(!e.repeat)undo();return;}
  const action=bindings[e.code];if(!action)return;e.preventDefault();
  if(!e.repeat){act(action);held={code:e.code,action};nextBeat=performance.now()+230;}
});
window.addEventListener('keyup',e=>{if(held?.code===e.code)held=null;});
window.addEventListener('blur',()=>held=null);document.addEventListener('visibilitychange',()=>held=null);
document.querySelectorAll('[data-action]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);act(b.dataset.action);held={code:'pointer',action:b.dataset.action};nextBeat=performance.now()+230;});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>held=null);
  b.addEventListener('click',e=>{if(e.detail===0)act(b.dataset.action);});
});
load(params.get('seed')||'moss-01',Object.hasOwn(ROLES,params.get('role'))?params.get('role'):'relay');
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(held&&now>=nextBeat){act(held.action);nextBeat=now+150;}
  const factor=reduced?1:1-Math.exp(-26*dt);pos.x+=(state.player.x-pos.x)*factor;pos.y+=(state.player.y-pos.y)*factor;
  draw(ctx,room,state,{time:now,lens,player:pos,route,reduced});requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Read-only inspection for reproducible browser tests; input tests use actual key/touch events.
window.roomWorkshop={snapshot:()=>structuredClone({room,state,lens,validation}),solution:()=>solve(room,state).actions};

installControlGuards(()=>{held=null;});

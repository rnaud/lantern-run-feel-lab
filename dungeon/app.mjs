import {installControlGuards} from '../shared/controls.mjs';
import {makeWorld,fresh,advance,saveState,loadState,ROOM_INFO,VERSION} from './world.mjs';
import {makeRenderer} from './render.mjs';
import {makeAudio} from './audio.mjs';
const $=s=>document.querySelector(s),canvas=$('#game'),ctx=canvas.getContext('2d'),audio=makeAudio();
let world,state,renderer,paused=true,mapOpen=false,tween=null,transition=null,held=null,pending=null,nextRepeat=0,lockUntil=0,started=false;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveKey=()=>`${VERSION}:${world.seed}`;
function persist(){try{localStorage.setItem(saveKey(),saveState(state));$('#save-status').textContent='Saved locally · No account needed';}catch{$('#save-status').textContent='Saving unavailable · Keep this tab open';}}
function init(seed){
  world=makeWorld(seed||'rain-01');renderer=makeRenderer(world);
  let saved=null;try{saved=loadState(world,localStorage.getItem(saveKey()));}catch{}
  state=saved||fresh(world);paused=true;mapOpen=false;held=null;pending=null;transition=null;tween=null;lockUntil=0;started=false;
  $('#seed').value=world.seed;const url=new URL(location);url.searchParams.set('seed',world.seed);history.replaceState(null,'',url);
  $('#overlay-title').textContent=saved?'The shrine remembers.':'Carry a little light.';$('#overlay-kicker').textContent='THE SHRINE IS WAITING';$('#overlay-copy').innerHTML='Find a lantern, wake two hearths,<br>and ring the old rain bell.';$('#start').textContent=saved?'Continue exploring →':'Start exploring →';
  sync();resize();
}
function sync(){
  $('#room-name').textContent=world.rooms[state.room].name.toUpperCase();
  if(state.message)$('#message').textContent=state.message;
  $('#overlay').hidden=!paused;$('#pause').textContent=paused?'Resume':'Pause';$('#map').setAttribute('aria-pressed',mapOpen);
  for(const [id,done]of [['lantern',state.lantern],['key',state.keyTaken],['hearths',state.hearths.every(Boolean)],['bell',state.won]])$('#q-'+id).classList.toggle('done',done);
  $('#hearth-count').textContent=`Fern ${state.hearths[0]?'lit':'asleep'} · Tide ${state.hearths[1]?'lit':'asleep'}`;
  $('#visited').textContent=`${state.visited.length} / 9`;$('#moths').innerHTML=`Moon moths · ${state.moths.filter(Boolean).length} / 3<br><small>A quiet reward for wandering.</small>`;
  $('#goal').textContent=state.won?'The shrine is awake. There may still be moon moths to find.':!state.lantern?'Look for the lantern in the hall north of Moss Gate.':!state.hearths.every(Boolean)?'Carry your light to the Fern and Tide hearths. Either branch can come first.':!state.keyTaken?'Both hearths are awake. Search the stone vault east of Moss Gate for the key.':'Return to the hall and open the north gate. The rain bell is waiting.';
  $('#minimap').replaceChildren(...[7,6,8,4,1,5,2,0,3].map(id=>{const i=document.createElement('i');i.classList.toggle('seen',state.visited.includes(id));i.classList.toggle('current',state.room===id);i.title=state.visited.includes(id)?ROOM_INFO[id].name:'Unexplored';i.setAttribute('aria-label',i.title+(state.room===id?' (you are here)':''));return i;}));
}
function resume(){paused=false;started=true;held=null;pending=null;sync();audio.resume();canvas.focus({preventScroll:true});}
function pause(){if(paused){resume();return;}paused=true;held=null;pending=null;$('#overlay-kicker').textContent='TAKE YOUR TIME';$('#overlay-title').textContent='The shrine can wait.';$('#overlay-copy').textContent='Your discoveries are safe. Pick up where you left off.';$('#start').textContent='Keep exploring →';sync();audio.pause();}
function toggleMap(){if(paused)return;mapOpen=!mapOpen;held=null;pending=null;if(mapOpen)audio.pause();else audio.resume();sync();canvas.focus({preventScroll:true});}
function perform(action,now=performance.now()){
  if(paused)return;
  if(mapOpen){if(action==='act')toggleMap();return;}
  if(now<lockUntil){pending=action;return;}
  const before=state;state=advance(world,state,action);pending=null;
  if(state.room!==before.room){transition={from:before,dir:action in {up:1,down:1,left:1,right:1}?action:'down',start:now};tween=null;lockUntil=now+(reduced?80:240);}
  else if(state.x!==before.x||state.y!==before.y){tween={x:before.x,y:before.y,toX:state.x,toY:state.y,start:now};lockUntil=now+140;}
  else {tween=null;lockUntil=now+110;}
  audio.cue(state.event);persist();sync();
  if(state.won&&!before.won){paused=true;held=null;$('#overlay-kicker').textContent='THE RAIN RETURNS';$('#overlay-title').textContent='You woke the shrine.';$('#overlay-copy').textContent=`Nine small screens, one little journey. ${state.moths.filter(Boolean).length}/3 moon moths found. You can keep exploring.`;$('#start').textContent='Wander a little longer →';sync();}
}
$('#start').onclick=resume;$('#pause').onclick=pause;$('#map').onclick=toggleMap;
$('#sound').onclick=async()=>{const enabled=await audio.toggle();$('#sound').textContent=enabled?'♫ Sound on':'♫ Sound off';$('#sound').setAttribute('aria-pressed',enabled);if(paused||mapOpen)await audio.pause();};
$('#reset-stone').onclick=()=>{if(!paused)perform('reset');canvas.focus({preventScroll:true});};
$('#seed-form').onsubmit=e=>{e.preventDefault();init($('#seed').value.trim().slice(0,48));audio.pause();};
$('#restart').onclick=()=>{if(confirm('Restart this seed from Moss Gate? This clears its saved progress.')){try{localStorage.removeItem(saveKey());}catch{}init(world.seed);audio.pause();}};
const bindings={ArrowUp:'up',KeyW:'up',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',Space:'act',KeyX:'act',KeyR:'reset'};
window.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select,button,summary'))return;
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(mapOpen)toggleMap();else pause();}return;}
  if(e.code==='KeyM'){e.preventDefault();if(!e.repeat)toggleMap();return;}
  const action=bindings[e.code];if(!action)return;e.preventDefault();if(e.repeat)return;
  perform(action);if(['up','down','left','right'].includes(action)){held={code:e.code,action};nextRepeat=performance.now()+155;}
});
window.addEventListener('keyup',e=>{if(held?.code===e.code)held=null;});
function release(){held=null;pending=null;}
window.addEventListener('blur',()=>{release();if(started&&!paused)pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){release();if(started&&!paused)pause();}});
for(const b of document.querySelectorAll('[data-action],#action')){
  const action=b.dataset.action||'act';
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);perform(action);if(action!=='act'){held={code:'pointer',action};nextRepeat=performance.now()+155;}});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>held=null);
  b.addEventListener('click',e=>{if(e.detail===0)perform(action);});
}
function resize(){const max=$('.screen-surround').clientWidth-(innerWidth<=480?0:24),scale=Math.max(1,Math.min(4,Math.floor(max/160)));$('#screen').style.setProperty('--screen-w',160*scale+'px');}
window.addEventListener('resize',resize);matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>reduced=e.matches);
init(new URLSearchParams(location.search).get('seed')?.slice(0,48)||'rain-01');
function frame(now){
  if(!paused&&!mapOpen){
    if(pending&&now>=lockUntil)perform(pending,now);
    else if(held&&now>=nextRepeat&&now>=lockUntil){perform(held.action,now);nextRepeat=now+145;}
  }
  if(transition&&now-transition.start>=240)transition=null;
  let visual={x:state.x,y:state.y,moving:false};
  if(tween&&!reduced){const a=Math.min(1,(now-tween.start)/140);visual={x:tween.x+(tween.toX-tween.x)*a,y:tween.y+(tween.toY-tween.y)*a,moving:a<1};if(a>=1)tween=null;}
  renderer.draw(ctx,state,now,{visual,transition,mapOpen,reduced});audio.tick(now,!paused&&!mapOpen);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.rainbell={snapshot:()=>structuredClone({state,world,paused,mapOpen,audio:audio.status(),screenWidth:canvas.clientWidth}),version:VERSION};

installControlGuards(release);

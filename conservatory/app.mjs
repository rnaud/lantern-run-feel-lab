import {paletteRows} from '../dungeon/palettes.mjs';
import {makeWorld,fresh,advance,arrive,coverage,DIRS,tileAt,objectAt} from './world.mjs';
import {makeRenderer} from './render.mjs';
import {installControlGuards} from '../shared/controls.mjs';
const $=q=>document.querySelector(q),canvas=$('#game'),ctx=canvas.getContext('2d');
let world,state,renderer,paused=true,started=false,mapOpen=false,inspect=false,held=null,pending=null,nextRepeat=0,lock=0,tween=null,lastMap=0;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function release(){held=null;pending=null;}
function resize(){const surround=$('.screen-surround'),style=getComputedStyle(surround),space=surround.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),scale=Math.max(1,Math.min(3,Math.floor(space/256)));canvas.style.setProperty('--screen-width',256*scale+'px');}
function sync(){
 const r=world.rooms[state.room],a=renderer.atlases[state.room];$('#room-title').textContent=r.name;$('#purpose').textContent=r.purpose;$('#message').textContent=state.message;$('#message').hidden=state.message===r.purpose;$('#room-count').textContent=String(state.room+1).padStart(2,'0')+' / 15';$('#biome').textContent=r.theme.toUpperCase()+' / '+(state.won?'THE BELL IS AWAKE':'FIVEFOLD COLLECTION');$('#visited').textContent=state.visited.length+' / 15 rooms visited';$('#pigments').textContent=state.pigments.length+' / 5 pigments';$('#room-select').value=state.room;$('#reset-stone').hidden=state.room!==11;
 $('#palette').replaceChildren(...paletteRows(a.p).map(([label,colors])=>{const row=document.createElement('div'),name=document.createElement('span');name.textContent=label;row.append(name,...colors.map(color=>{const i=document.createElement('i');i.style.background=color;i.title=label+' '+color;return i;}));return row;}));
 const ac=$('#room-atlas').getContext('2d');ac.imageSmoothingEnabled=false;ac.clearRect(0,0,256,16);ac.drawImage(a.canvas,0,0);
 $('#inspection').hidden=!inspect;$('#inspect').setAttribute('aria-pressed',inspect);$('#inspect').textContent=inspect?'Inspection on · I':'Inspect materials · I';
 const [dx,dy]=DIRS[state.facing],o=objectAt(world,state,state.room,state.x+dx,state.y+dy);$('#tile-info').textContent=`Underfoot: ${tileAt(world,state,state.room,state.x,state.y)}. Ahead: ${o?.type||tileAt(world,state,state.room,state.x+dx,state.y+dy)}.`;
 $('#overlay').hidden=!paused||mapOpen;$('#pause').textContent=paused?'Resume':'Pause';$('#atlas-section').hidden=!mapOpen;
 document.querySelectorAll('[data-room]').forEach(b=>{const id=Number(b.dataset.room);b.classList.toggle('current',id===state.room);b.setAttribute('aria-label',world.rooms[id].name+(state.visited.includes(id)?', visited':', unvisited')+'. Visit room.');b.querySelector('small').textContent=state.visited.includes(id)?'VISITED':'EXPLORE';});
}
function init(seed){world=makeWorld(seed.trim().slice(0,48)||'five-gardens');state=fresh(world);renderer=makeRenderer(world);release();paused=true;started=false;mapOpen=false;tween=null;lock=0;
 $('#seed').value=world.seed;const url=new URL(location);url.searchParams.set('seed',world.seed);history.replaceState(null,'',url);
 $('#room-select').replaceChildren(...world.rooms.map(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=String(r.id+1).padStart(2,'0')+' · '+r.name;return o;}));
 $('#world-map').replaceChildren(...world.rooms.map(r=>{const b=document.createElement('button');b.dataset.room=r.id;const c=document.createElement('canvas');c.width=256;c.height=176;const label=document.createElement('span');label.textContent=r.name;const small=document.createElement('small');b.append(c,label,small);b.onclick=()=>visit(r.id);return b;}));sync();resize();drawMap(0);
}
function start(){started=true;paused=false;release();sync();canvas.focus({preventScroll:true});}
function pause(){if(!started){start();return;}paused=!paused;release();sync();if(!paused)canvas.focus({preventScroll:true});}
function visit(id){state=arrive(world,state,id);tween=null;mapOpen=false;lock=0;start();canvas.scrollIntoView({block:'center',behavior:'instant'});}
function toggleMap(){release();mapOpen=!mapOpen;sync();if(mapOpen){drawMap(performance.now());$('#atlas-section').scrollIntoView({block:'start',behavior:'instant'});}else{canvas.scrollIntoView({block:'center',behavior:'instant'});canvas.focus({preventScroll:true});}}
function perform(action,now=performance.now()){
 if(paused||mapOpen)return;if(now<lock){pending=action;return;}
 const before=state;state=advance(world,state,action);pending=null;lock=now+(reduced?80:130);
 tween=state.room===before.room&&(state.x!==before.x||state.y!==before.y)?{x:before.x,y:before.y,start:now}:null;
 if(state.room!==before.room)lock=now+180;sync();
}
$('#reset-stone').onclick=()=>{release();perform('reset');canvas.focus({preventScroll:true});};$('#start').onclick=start;$('#pause').onclick=pause;$('#map').onclick=toggleMap;$('#close-atlas').onclick=toggleMap;$('#inspect').onclick=()=>{inspect=!inspect;sync();};$('#visit').onclick=()=>visit(Number($('#room-select').value));$('#seed-form').onsubmit=e=>{e.preventDefault();init($('#seed').value);};
const keys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'act',KeyX:'act',KeyR:'reset'};
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select,[contenteditable]'))return;
 if(['KeyM','KeyI','Escape'].includes(e.code)){e.preventDefault();if(e.repeat)return;if(e.code==='KeyM')toggleMap();else if(e.code==='KeyI'){inspect=!inspect;sync();}else if(mapOpen)toggleMap();else pause();return;}
 if(e.target.matches('button,summary'))return;const action=keys[e.code];if(!action)return;e.preventDefault();if(e.repeat)return;perform(action);if(DIRS[action]){held={code:e.code,action};nextRepeat=performance.now()+170;}
});window.addEventListener('keyup',e=>{if(held?.code===e.code)held=null;});
for(const b of document.querySelectorAll('[data-action],#action')){
 const action=b.dataset.action||'act';b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});perform(action);if(DIRS[action]){held={code:'pointer',action};nextRepeat=performance.now()+170;}};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>held=null);
 b.onclick=e=>{if(e.detail===0)perform(action);};
}
function blurPause(){release();if(started){paused=true;sync();}}
window.addEventListener('blur',blurPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)blurPause();});window.addEventListener('resize',resize);new ResizeObserver(resize).observe($('.screen-surround'));matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>reduced=e.matches);installControlGuards(release);
function drawMap(time){for(const b of document.querySelectorAll('[data-room]'))renderer.room(b.querySelector('canvas').getContext('2d'),state,Number(b.dataset.room),reduced?0:time,{player:false});}
function frame(now){
 if(!paused&&!mapOpen&&now>=lock){if(pending)perform(pending,now);else if(held&&now>=nextRepeat){perform(held.action,now);nextRepeat=now+145;}}
 const visual={x:state.x,y:state.y,moving:false};if(tween&&!reduced){const t=Math.min(1,(now-tween.start)/120);visual.x=tween.x+(state.x-tween.x)*t;visual.y=tween.y+(state.y-tween.y)*t;visual.moving=t<1;}
 renderer.draw(ctx,state,reduced?0:now,{visual,inspect});if(mapOpen&&now-lastMap>120){drawMap(now);lastMap=now;}requestAnimationFrame(frame);
}
init(new URLSearchParams(location.search).get('seed')||'five-gardens');requestAnimationFrame(frame);
window.conservatory={snapshot:()=>structuredClone({world,state,paused,mapOpen,inspect,coverage:coverage(world),screenWidth:canvas.clientWidth})};

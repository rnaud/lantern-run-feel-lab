import {generate,PRESETS,DIRS,VERSION} from './generate.mjs?v=combat-5';
import {initial,step,objective,validateSave,stepDuration,surfaceAt} from './game.mjs?v=combat-5';
import {createRenderer} from './art.mjs?v=quality-2';
import {loadReferenceArt} from './reference-art.mjs?v=quality-2';
import {settledMotion,beginMotion,sampleMotion} from './motion.mjs?v=combat-5';
import {biomeAt,BIOMES} from './biomes.mjs?v=combat-5';
import {createCombat,clearCombat,startSword,tickCombat,TICK_MS} from './combat.mjs?v=combat-5';
import {playCue} from './audio.mjs?v=combat-5';
import {installControlGuards} from '../shared/controls.mjs';

const base=new URL('../',import.meta.url),preset=document.body.dataset.world||'lantern',config=PRESETS[preset],paths={lantern:'',lab:'lab/',rooms:'rooms/',dungeon:'dungeon/',conservatory:'conservatory/'};
document.title=config.name+' · A procedural adventure';
document.body.innerHTML=`<main>
<header class="masthead"><a class="brand" href="${base}"><span class="brand-mark">✦</span> WAYFARER <span class="edition">FIELD NOTES / VOL. 01</span></a><button id="sound" aria-pressed="false">Sound off</button></header>
<section class="intro"><div><p class="eyebrow">A SMALL WORLD, WAITING TO BE FOUND</p><h1>${config.name}<span>${config.subtitle}</span></h1></div><p class="lede">A lantern in your hand. A road through the trees.<br>Find scattered villages, wake the forgotten shrines,<br>and bring their song back home.</p></section>
<nav class="worlds" aria-label="Choose a world">${Object.entries(PRESETS).map(([id,p])=>`<a ${id===preset?'aria-current="page"':''} href="${new URL(paths[id],base)}">${p.name}</a>`).join('')}</nav>
<section class="world-character"><div><strong id="world-character"></strong><p id="world-description"></p></div><a href="${new URL('world/seeds/',base)}">Compare seeds ↗</a></section><section class="workspace"><div class="game-card"><div class="game-top"><span><i></i> <span id="place">THE OPEN ROAD</span></span><button id="map" class="text-button">Open atlas <kbd>M</kbd> ↗</button></div>
<div class="art-panel"><label for="art">Artwork</label><select id="art"><option value="reference">Zelda original art</option><option value="procedural">Procedural art</option></select><span id="art-note">Same world, different pixels.</span></div>
<div id="stage" class="stage"><canvas id="game" width="160" height="144" tabindex="0" aria-label="Pixel adventure. Arrows or WASD move. Space or X interacts. Z swings the sword. M opens the world map. Escape pauses."></canvas><div id="overlay"><p class="eyebrow">YOUR JOURNEY BEGINS</p><h2 id="welcome">Follow a little road.</h2><p id="welcome-copy">Walk into doorways. Talk to the villagers.<br>Z / B swings your sword. A interacts.<br>Three shrine relics wait in the shrines.</p><button id="start" class="primary">Set out →</button></div></div>
<div class="controls"><div class="dpad" aria-label="Movement"><button data-action="up" aria-label="Move up">▲</button><button data-action="left" aria-label="Move left">◀</button><button data-action="down" aria-label="Move down">▼</button><button data-action="right" aria-label="Move right">▶</button></div><div class="middle-controls"><button id="pause">Pause <kbd>Esc</kbd></button><button id="reset-stone" hidden>Reset stone <kbd>R</kbd></button><span>MOVE · EXPLORE</span></div><div class="action-pair"><button id="attack" class="action-button sword-button" aria-label="Swing sword">B<span>SWORD</span></button><button id="action" class="action-button" aria-label="Use lantern or interact">A<span>ACTION</span></button></div></div>
<div class="pack"><span id="vitality" role="status"></span><span id="equipment"></span><button id="recall" type="button">Homeward <kbd>H</kbd></button></div><p class="key-guide">WASD / arrows to move · Space / X to interact · Z / B for sword · M for map · H to use a homeward seed</p><div class="message"><span class="message-mark">✧</span><p id="message" role="status" aria-live="polite"></p></div></div>
<aside><p class="eyebrow">THE JOURNEY</p><h2 id="objective"></h2><p class="aside-copy">Each shrine restores a region and wakes its return waystone. Find travel gear in optional chests; bring all three relics home.</p><div id="quest-list" class="quest-list"></div><div class="travel-note"><p class="eyebrow">HERE & NOW</p><h3 id="area-name"></h3><p id="area-note"></p><span id="progress"></span><p id="waypoint" class="waypoint"></p></div><details id="design"><summary>Look beneath the scenery</summary><p id="contract"></p><p>Roads cross screen boundaries. Houses have real interiors. Puzzles remember what you changed.</p></details></aside></section>
<section class="seed-panel"><div><p class="eyebrow">ANOTHER SEED, ANOTHER JOURNEY</p><h2>There is always another road.</h2><p>Grow a new island, or share a seed and explore the same place.</p></div><form id="seed-form"><label for="seed">World seed</label><div class="seed-row"><input id="seed" maxlength="48" autocomplete="off" spellcheck="false" required><button class="primary" type="submit">Grow world ↗</button></div><div class="seed-actions"><button id="random" type="button">Surprise me</button><button id="share" type="button">Copy world link</button><button id="restart" type="button">Restart this journey</button></div><p id="save-status">Saved on this device. Each seed keeps its own journey.</p></form></section>
<footer><span>GENERATED PLACES · ORIGINAL ZELDA ART / PROCEDURAL ART</span><a href="${new URL('world/README.md',base)}">About these worlds</a><a href="${new URL('world/quality/',base)}">World quality review</a><a href="classic.html">Earlier experiment</a><a href="${new URL('dungeon/materials.html',base)}">Material workbench</a></footer>
</main><dialog id="atlas"><div class="atlas-heading"><div><p class="eyebrow">THE WAYFARER’S ATLAS</p><h2>${config.name}</h2></div><button id="close-map" aria-label="Close atlas">Close ×</button></div><p>Follow the pale roads. Villages are cream; shrines are rose. Choose a place to mark your route.</p><canvas id="atlas-canvas" width="480" height="384" aria-label="Map of the generated island, villages, shrines, roads and your position"></canvas><div id="biome-legend"></div><div id="map-places"></div><div id="dungeon-chart" hidden><h3 id="dungeon-title"></h3><div id="dungeon-nodes"></div><p>Connected chambers. Your current room is highlighted; completed puzzles keep their light.</p></div></dialog>`;
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d'),atlas=$('atlas'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let world,state,renderer,started=false,paused=false,saveOK=true,lastStep=-Infinity,visual={x:0,y:0,fromX:0,fromY:0,at:0,moving:false},effect=null,frameNow=0,queued=null,audio=null,sound=false;
const held=new Map();let movement=null,pendingFeedback=null,combat=null,lastFrame=0,accumulator=0,queuedSword=null;
let referenceSkin=null,artMode=new URLSearchParams(location.search).get('art')==='procedural'?'procedural':'reference';
try{referenceSkin=await loadReferenceArt();}catch(error){console.error(error);artMode='procedural';$('art-note').textContent='Original art could not load. Showing procedural art.';$('art').options[0].disabled=true;}
$('art').value=artMode;
function syncArtURL(){const url=new URL(location.href);url.searchParams.set('art',artMode);history.replaceState({},'',url);}
$('art').onchange=()=>{artMode=$('art').value;renderer=createRenderer(world,artMode==='reference'?referenceSkin:null);syncArtURL();if(atlas.open)renderer.atlas($('atlas-canvas').getContext('2d'),state);};
const saveKey=()=>`wayfarer:${VERSION}:${preset}:${world.seed}`;
function release(){held.clear();queued=null;queuedSword=null;}
installControlGuards(release);
function save(){try{localStorage.setItem(saveKey(),JSON.stringify(state));saveOK=true;}catch{saveOK=false;}$('save-status').textContent=saveOK?'Saved on this device. Each seed keeps its own journey.':'Storage is unavailable. This journey lasts for this visit; your seed still recreates the world.';}
function tone(event){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();playCue(audio,event,surfaceAt(world,state),state.steps);}catch{sound=false;$('sound').textContent='Sound unavailable';}}
function locationName(){if(state.area!=='world')return world.areas[state.area].name;const near=world.landmarks.find(p=>Math.abs(p.x-state.x)<=7&&Math.abs(p.y-state.y)<=6);if(near)return near.name;return BIOMES[biomeAt(world.areas.world,state.x,state.y)].name;}
function renderText(){
 const a=world.areas[state.area];$('vitality').textContent='♥ '+(state.health/2)+' / 3';$('vitality').setAttribute('aria-label','Health '+state.health+' of 6 half-hearts');$('message').textContent=state.message;$('objective').textContent=objective(world,state);$('place').textContent=locationName();$('area-name').textContent=locationName();$('area-note').textContent=a.hint||(a.role==='overworld'?'Roads lead between villages and shrines. Walk up through a building’s front doorway to enter.':a.role==='house'?'Open chests for travel gear. Face a pot and press Action to lift it; Action again throws it.':'A quiet threshold before the shrine.');$('contract').textContent=a.contract;$('equipment').textContent=(state.abilities.includes('boots')?'Trail boots · ':'')+(state.abilities.includes('waders')?'Reed sandals · ':'')+(state.carrying?'Carrying a pot · ':'')+state.homeward+' homeward seeds';$('recall').disabled=!state.homeward;$('recall').textContent='Homeward ('+state.homeward+') · H';$('progress').textContent=`${state.seen.length}/${Math.ceil(world.w/10)*Math.ceil(world.h/8)} outdoor sectors · ${state.visited.length-1}/${Object.keys(world.areas).length-1} interiors visited`;$('reset-stone').hidden=!a.stone||state.solved.includes(a.id);
 $('quest-list').replaceChildren(...world.landmarks.filter(p=>p.kind==='shrine').map(p=>{const b=document.createElement('button');b.className=state.seals.includes(p.index)?'quest complete':'quest';b.innerHTML=`<span class="seal-icon">${state.seals.includes(p.index)?'✦':'◇'}</span><span>${p.name}<small>${state.seals.includes(p.index)?world.regions[p.index].name+' restored · Waystone awake':world.regions[p.index].name+' · Mark on your atlas →'}</small></span>`;b.onclick=()=>{state.waypoint=p.id;save();openMap();};return b;}));
 const mark=world.landmarks.find(p=>p.id===state.waypoint);$('waypoint').textContent=mark?(state.area==='world'?`Marked: ${mark.name} · ${mark.y<state.y?'north':mark.y>state.y?'south':''}${mark.x<state.x?'west':mark.x>state.x?'east':''}`:`Marked: ${mark.name}`):'';
}
function load(seed,fresh=false){release();world=generate(seed,preset);state=initial(world);if(!fresh){try{const saved=JSON.parse(localStorage.getItem(saveKey()));if(saved&&saved.version===VERSION){saved.health??=6;saved.defeated??=[];}if(validateSave(world,saved))state=saved;}catch{}}
 state.seen=[...new Set([...state.seen,`${Math.floor(world.start.x/10)},${Math.floor(world.start.y/8)}`])];renderer=createRenderer(world,artMode==='reference'?referenceSkin:null);movement=settledMotion(state);visual=sampleMotion(movement,0);pendingFeedback=null;effect=null;lastStep=-Infinity;combat=createCombat(world,state);accumulator=0;$('seed').value=world.seed;const url=new URL(location.href);url.searchParams.set('seed',world.seed);url.searchParams.set('art',artMode);url.searchParams.delete('game');history.replaceState({},'',url);$('world-character').textContent=world.spec.name+' · '+world.spec.townCount+' villages · '+world.dungeons.reduce((n,d)=>n+d.areas.length,0)+' shrine rooms';$('world-description').textContent=world.spec.description+' Five regional biomes, three places to restore.';$('welcome').textContent=state.steps?'A road remembers you.':'Follow a little road.';$('start').textContent=state.steps?'Continue your journey →':'Set out →';started=false;paused=false;$('overlay').hidden=false;$('pause').textContent='Pause';renderText();save();resize();}
function perform(action,now=performance.now()){
 if(!started||paused||atlas.open||combat.sword||combat.hurt)return false;
 const preview=action==='attack'?null:step(world,state,action),swing=action==='attack'||(action==='act'&&['cut','swing'].includes(preview.event));
 if(swing){if(state.carrying){state.message='Throw the pot with A before drawing your sword.';renderText();return false;}if(sampleMotion(movement,now).moving){queuedSword={action,until:now+movement.duration+200};return false;}if(startSword(state,combat)){queued=null;queuedSword=null;state.event=preview?.event==='cut'?'': 'swing';renderText();return true;}return false;}
 const before=state;state=preview;
 movement=beginMotion(before,state,now,movement,stepDuration(world,before));visual=sampleMotion(movement,now);
 if(state.area!==before.area||['reset','warp'].includes(state.event)){pendingFeedback=null;effect=null;release();clearCombat(combat,state.area);}
 const stoneMoved=state.area===before.area&&state.stones[state.area]&&before.stones[state.area]&&(state.stones[state.area].x!==before.stones[state.area].x||state.stones[state.area].y!==before.stones[state.area].y);
 if(stoneMoved&&state.event==='solve'){
  pendingFeedback={event:'solve',at:now+movement.duration,...state.stones[state.area]};tone('push');
 }else{
  if(['light','solve','seal','win','chest','cut','splash','warp'].includes(state.event)){const [dx,dy]=DIRS[state.facing];effect={at:now,x:state.x+dx,y:state.y+dy,kind:state.event,...state.eventData};}
  if(state.event==='throw')effect={at:now,kind:'throw',...state.eventData};tone(state.event);
 }
 renderText();save();return true;
}
function finishFeedback(now){if(!pendingFeedback)return;effect={at:now,x:pendingFeedback.x,y:pendingFeedback.y};tone(pendingFeedback.event);pendingFeedback=null;}
function settlePresentation(){movement=settledMotion(state);visual=sampleMotion(movement,performance.now());finishFeedback(performance.now());}

function canMove(now){return !sampleMotion(movement,now).moving&&now-lastStep>=(movement.at===lastStep?movement.duration:stepDuration(world,state))-1e-7;}
function move(action,token){if(!started||paused||atlas.open)return;held.set(token,action);const now=performance.now();if(combat.sword||combat.hurt){queued={action,until:now+300+stepDuration(world,state)};return;}if(canMove(now)){if(perform(action,now))lastStep=now;}else queued={action,until:now+stepDuration(world,state)};}
function start(){started=true;paused=false;$('overlay').hidden=true;canvas.focus();release();}
function togglePause(){if(!started)return;paused=!paused;release();if(paused)settlePresentation();$('pause').textContent=paused?'Resume':'Pause';$('overlay').hidden=!paused;if(paused){$('welcome').textContent='Take your time.';$('start').textContent='Return to the road →';}else canvas.focus();}
function openMap(){release();$('biome-legend').replaceChildren(...Object.entries(BIOMES).map(([id,p])=>{const el=document.createElement('span');el.textContent=p.name;el.style.borderLeft='8px solid '+p.color;return el;}));settlePresentation();renderer.atlas($('atlas-canvas').getContext('2d'),state);$('map-places').replaceChildren(...world.landmarks.map(p=>{const b=document.createElement('button');b.className=p.id===state.waypoint?'selected':'';b.textContent=`${p.kind==='village'?'⌂':'◇'} ${p.name}${p.id===world.home.id?' · home':''}`;b.onclick=()=>{state.waypoint=p.id;save();atlas.close();renderText();canvas.focus();};return b;}));
 const a=world.areas[state.area],d=world.dungeons[a.dungeon];$('dungeon-chart').hidden=!d;if(d){$('dungeon-title').textContent=d.name;$('dungeon-nodes').replaceChildren(...d.areas.map(room=>{const el=document.createElement('div');el.style.gridColumn=room.mapX+1;el.style.gridRow=room.mapY+1;el.className=room.id===state.area?'current':state.visited.includes(room.id)?'visited':'';el.textContent=room.role==='entry'?'Threshold':room.role==='lamps'?'Twin lights':room.role==='stone'?'Balance':room.role==='crossing'?'Water gallery':room.role==='alcove'?'Side cache':'Shrine relic';for(const l of room.links.filter(l=>l.to!=='world')){const port=document.createElement('i');port.className='port '+l.dir;el.append(port);}return el;}));}if(!atlas.open)atlas.showModal();}
function resize(){const available=$('stage').clientWidth,scale=Math.max(1,Math.min(4,Math.floor(available/160)));canvas.style.width=160*scale+'px';canvas.style.height=144*scale+'px';}
$('recall').onclick=()=>perform('recall');$('start').onclick=start;$('pause').onclick=togglePause;$('map').onclick=openMap;$('close-map').onclick=()=>atlas.close();atlas.addEventListener('close',()=>{release();canvas.focus();});$('reset-stone').onclick=()=>perform('reset');
$('seed-form').onsubmit=e=>{e.preventDefault();load($('seed').value.trim()||config.seed);};$('random').onclick=()=>{const words=['moss','amber','wren','willow','tide','fern','clover','rain'];const n=crypto.getRandomValues(new Uint32Array(1))[0];load(`${words[n%words.length]}-${n.toString(36)}`);};$('restart').onclick=()=>load(world.seed,true);
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('share').textContent='World link copied';}catch{$('save-status').textContent='Copy the address from your browser to share this seed.';}};
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',sound);if(sound)tone('bell');else audio?.suspend();};
for(const button of document.querySelectorAll('[data-action]')){
 button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);move(button.dataset.action,'p'+e.pointerId);});
 const up=e=>{held.delete('p'+e.pointerId);if(e.type!=='pointerup')queued=null;};button.addEventListener('pointerup',up);button.addEventListener('pointercancel',up);button.addEventListener('lostpointercapture',up);
 button.addEventListener('click',e=>{if(e.detail===0)perform(button.dataset.action);});
}
$('attack').addEventListener('pointerdown',e=>{e.preventDefault();perform('attack');});$('attack').addEventListener('click',e=>{if(e.detail===0)perform('attack');});
$('action').addEventListener('pointerdown',e=>{e.preventDefault();perform('act');});$('action').addEventListener('click',e=>{if(e.detail===0)perform('act');});
const keys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;if(atlas.open){if(e.code==='KeyM'){e.preventDefault();atlas.close();}return;}if(keys[e.code]){e.preventDefault();if(!e.repeat)move(keys[e.code],e.code);}else if(['Space','KeyX','Enter','KeyM','Escape','KeyR','KeyH','KeyZ'].includes(e.code)){if(['Enter','Space'].includes(e.code)&&e.target.tagName==='BUTTON')return;e.preventDefault();if(e.repeat)return;if(e.code==='KeyM')openMap();else if(e.code==='Escape')togglePause();else if(e.code==='KeyR')perform('reset');else if(e.code==='KeyH')perform('recall');else if(e.code==='KeyZ')perform('attack');else if(!started)start();else perform('act');}});
window.addEventListener('keyup',e=>held.delete(e.code));window.addEventListener('blur',()=>{release();if(started&&!paused&&!atlas.open)togglePause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){release();if(started&&!paused&&!atlas.open)togglePause();}});window.addEventListener('resize',resize);
function frame(now){
 const elapsed=Math.min(50,Math.max(0,now-lastFrame));lastFrame=now;frameNow=now;
 if(started&&!paused&&!atlas.open){
  accumulator+=elapsed;
  while(accumulator>=TICK_MS){accumulator-=TICK_MS;tickCombat(world,state,combat,sampleMotion(movement,now-accumulator));}
  for(const event of combat.events.splice(0)){
   tone(event.kind);
   if(event.kind==='cut')effect={kind:'cut',at:now,x:event.x,y:event.y};
   if(event.kind==='recover'){movement=settledMotion(state);release();pendingFeedback=null;effect=null;}
   if(['hurt','defeat','cut','recover'].includes(event.kind)){renderText();save();}
  }
  if(queuedSword&&now>queuedSword.until)queuedSword=null;
  if(queuedSword&&!sampleMotion(movement,now).moving){const action=queuedSword.action;queuedSword=null;perform(action,now);}
  if(!combat.sword&&!combat.hurt&&canMove(now)){const action=queued&&queued.until>=now?queued.action:[...held.values()].at(-1);queued=null;if(action&&perform(action,now))lastStep=now;}
 }else accumulator=0;
 visual=sampleMotion(movement,now);if(pendingFeedback&&now>=pendingFeedback.at)finishFeedback(now);
 const still=paused||atlas.open||motion.matches;renderer.draw(ctx,state,still?0:now,visual,{reduced:still,effect,combat,lens:$('design').open});requestAnimationFrame(frame);
}
load(new URLSearchParams(location.search).get('seed')?.slice(0,48)||config.seed);requestAnimationFrame(frame);
// Read-only diagnostics. Browser tests still use actual keyboard/touch controls.
window.wayfarer={snapshot:()=>structuredClone({world,state,combat,inputPending:!!queued||!!queuedSword,stepMs:Math.max(stepDuration(world,state),movement.duration),presentation:visual,started,paused,mapOpen:atlas.open,screenWidth:canvas.clientWidth,version:VERSION,artMode})};

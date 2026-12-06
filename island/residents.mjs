// Event-driven village life. Layout owns destinations; simulation owns time.
// No combat entities, wall-clock schedules, random roaming, or remote quest flags.
import {hash} from '../world/seed.mjs';
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]],GROUND=new Set(['grass','lush','path','paving','floor','dirt']);
const key=p=>p.x+','+p.y,point=k=>{const [x,y]=k.split(',').map(Number);return {x,y};};
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export const CAST=[
 {id:'ada',name:'Ada',role:'Innkeeper & baker',village:'village',indoor:true,work:'bake',relation:'Nell grows herbs for my bread.'},
 {id:'nell',name:'Nell',role:'Village gardener',village:'village',work:'water',relation:'Ada keeps a loaf warm for me.'},
 {id:'ivo',name:'Iva',role:'Caretaker',village:'village',work:'sweep',relation:'Pip is my daughter. She knows every puddle.'},
 {id:'pip',name:'Pip',role:'Hopscotch champion',village:'village',work:'play',relation:'Iva sweeps up the chalk. I draw it again!'},
 {id:'bera',name:'Bera',role:'Guesthouse host',village:'animalVillage',indoor:true,work:'bake',relation:'Moss brings stories; Tansy brings mint.'},
 {id:'tansy',name:'Tansy',role:'Herb grower',village:'animalVillage',work:'water',relation:'Bera makes tea with these leaves.'},
 {id:'moss',name:'Moss',role:'Village lookout',village:'animalVillage',work:'watch',relation:'Rue asks me what lies beyond the village.'},
 {id:'rue',name:'Rue',role:'Skipping enthusiast',village:'animalVillage',work:'play',relation:'Moss says journeys begin with a little courage.'}
];
export function residentPath(v,from,to,blocked=new Set()){
 if(from===to)return [];const q=[from],parents=new Map([[from,null]]);
 for(let i=0;i<q.length;i++)for(const next of v.graph[q[i]]||[]){if(parents.has(next)||blocked.has(next))continue;parents.set(next,q[i]);if(next===to){const path=[];for(let k=to;k!==from;k=parents.get(k))path.push(k);return path.reverse();}q.push(next);}return null;
}
export function installResidents(w){
 w.villages=[];w.residents=[];
 // Retire the two anonymous stationary keepers, preserving beds and rewards.
 for(const id of ['inn','animal-house'])w.areas[id].objects=w.areas[id].objects.filter(o=>o.type!=='keeper');
 for(const biome of ['village','animalVillage']){
  const reg=w.regions.find(r=>r.biome===biome),a=w.areas.world,inn=biome==='village'?'inn':'animal-house',entry=w.areas[inn].outside;
  w.safeZones.push({x:reg.x,y:reg.y,w:reg.w,h:reg.h});
  const homes=a.objects.filter(o=>o.type==='house'&&a.biomes[o.y]?.[o.x]===biome);
  const pass=(x,y)=>x>=reg.x&&x<reg.x+reg.w&&y>=reg.y&&y<reg.y+reg.h&&GROUND.has(a.tiles[y]?.[x])&&!a.objects.some(o=>o.solid!==false&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
  const graph={},q=[entry],seen=new Set([key(entry)]);
  for(let i=0;i<q.length;i++){const p=q[i],k=key(p);graph[k]=[];for(const [dx,dy]of DIRS){const n={x:p.x+dx,y:p.y+dy};if(!pass(n.x,n.y))continue;graph[k].push(key(n));if(!seen.has(key(n))){seen.add(key(n));q.push(n);}}}
  const v={id:biome,area:'world',name:biome==='village'?'Hearthside':'Evening Green',graph,entry};w.villages.push(v);
  // A stop needs space to approach and cannot occupy a threshold or reward lane.
  const door=(p)=>homes.some(h=>p.x===h.doorX&&p.y<=h.doorY+2&&p.y>=h.doorY);
  const spots=q.filter(p=>(graph[key(p)]?.length||0)>=2&&!door(p)&&distance(p,w.start)>1&&!a.objects.some(o=>['chest','bell','sign'].includes(o.type)&&distance(p,o)<2));
  const used=[];
  function choose(score){const ordered=spots.slice().sort((a,b)=>score(a)-score(b)||a.y-b.y||a.x-b.x);const p=ordered.find(p=>used.every(u=>distance(u,p)>=2))||ordered.find(p=>used.every(u=>key(u)!==key(p)));if(!p)throw Error('Village has no reachable activity space: '+w.seed+'/'+biome);used.push(p);return {...p};}
  const members=CAST.filter(n=>n.village===biome);
  for(const [i,n]of members.entries()){
   const home=homes.filter(h=>graph[key(w.areas[h.to]?.outside||{})]).sort((a,b)=>a.y-b.y||a.x-b.x)[Math.max(0,i-1)%Math.max(1,homes.length)]||homes.find(h=>h.to===inn);
   const homeId=n.indoor?inn:n.id==='pip'?w.residents.find(n=>n.id==='ivo').home:home?.to||inn,homeDoor=w.areas[homeId].outside;
   if(n.indoor){const room=w.areas[inn],g={};for(let y=1;y<7;y++)for(let x=1;x<9;x++)if(!room.objects.some(o=>o.solid!==false&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h))g[x+','+y]=[];for(const k of Object.keys(g)){const p=point(k);g[k]=DIRS.map(([dx,dy])=>(p.x+dx)+','+(p.y+dy)).filter(k=>g[k]);}
    const id=biome+'-indoors';w.villages.push({id,area:inn,name:v.name+' kitchen',graph:g});
    w.residents.push({...n,area:inn,routeVillage:id,home:homeId,homeName:room.name,stations:[{x:7,y:2,activity:'bake',facing:'up',label:'bread board'},{x:7,y:4,activity:'greet',facing:'left',label:'welcome spot'}],celebration:0});
    room.residents=[...(room.residents||[]),n.name];room.objects.push({id:'village-board-'+n.id,type:'village-prop',kind:'bread',x:7,y:1,w:1,h:1,solid:false});continue;
   }
   const homeSpot=choose(p=>distance(p,homeDoor)*3),common=biome==='village'?w.home:entry;
   // Ground cover suggests a garden, existing lanes suggest sweeping; lookouts
   // face the edge of town. Never turn a random desert tile into a flowerbed.
   const workSpot=choose(p=>distance(p,homeSpot)*.4+(n.work==='water'?(['lush','grass'].includes(a.tiles[p.y][p.x])?0:20):n.work==='sweep'?(['path','paving'].includes(a.tiles[p.y][p.x])?0:10):n.work==='watch'?Math.min(p.x-reg.x,reg.x+reg.w-1-p.x):distance(p,common)));
   const commonSpot=choose(p=>distance(p,common));
   const workFace=n.work==='watch'?(workSpot.x<reg.x+reg.w/2?'left':'right'):'down';
   const stations=[{...homeSpot,activity:'rest',facing:'down',label:'home doorstep'},{...workSpot,activity:n.work,facing:workFace,label:{water:'herb patch',sweep:'village lane',watch:'outward lookout',play:'chalk court'}[n.work]},{...commonSpot,activity:'greet',facing:'down',label:'village common'}];
   w.residents.push({...n,area:'world',routeVillage:biome,home:homeId,homeName:w.areas[homeId].name,stations,celebration:2});
   if(n.work==='play')a.objects.push({id:'village-work-'+n.id,type:'village-prop',kind:'chalk',x:workSpot.x,y:workSpot.y,w:1,h:1,solid:false});
   const room=w.areas[homeId];room.residents??=[];room.residents.push(n.name);
  }
  // Put plants beside the gardener, not underneath their feet. Reserve that
  // small bed only if removing it leaves every village stop connected.
  for(const n of w.residents.filter(n=>n.routeVillage===biome&&n.work==='water')){
   const work=n.stations[1],stops=w.residents.filter(n=>n.routeVillage===biome).flatMap(n=>n.stations);
   for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const at={x:work.x+dx,y:work.y+dy},k=key(at);if(!graph[k]||door(at)||stops.some(p=>key(p)===k))continue;
    const blocked=new Set([k]);if(stops.some(p=>residentPath(v,key(entry),key(p),blocked)===null))continue;
    for(const neighbor of graph[k])graph[neighbor]=graph[neighbor].filter(p=>p!==k);delete graph[k];
    n.stations[1].facing=dx<0?'left':dx>0?'right':dy<0?'up':'down';
    a.objects.push({id:'village-work-'+n.id,type:'village-prop',kind:'herbs',...at,w:1,h:1,solid:false});break;
   }
  }
 }
 for(const room of Object.values(w.areas))if(room.residents?.length)room.note='Home of '+room.residents.join(' and ')+'. Meet the household here or at work outside. Walk through the doorway to leave.';
}
export function villagePhase(s){return s.won?'homecoming':s.seals?.length?'relic':s.abilities?.includes('flippers')?'swimming':s.abilities?.includes('feather')?'feather':'arrival';}
function spawn(n,seed){const index=n.indoor?0:1,at=n.stations[index];return {node:key(at),next:null,progress:0,station:index,wait:120+hash(seed+n.id)%180,gait:0,facing:at.facing,activity:at.activity,phase:'arrival',visits:0};}
function position(n){const a=point(n.node),b=n.next?point(n.next):a;return {x:a.x+(b.x-a.x)*n.progress,y:a.y+(b.y-a.y)*n.progress};}
export function initResidents(w,s){
 const old=s.villageLife,v={version:1,tick:Number.isSafeInteger(old?.tick)&&old.tick>=0?old.tick:0,errand:['none','carrying','delivered','thanked'].includes(old?.errand)?old.errand:'none',met:Array.isArray(old?.met)?old.met.filter(id=>w.residents?.some(n=>n.id===id)):[],actors:{}};
 for(const n of w.residents||[]){const graph=w.villages.find(v=>v.id===n.routeVillage).graph,o=old?.actors?.[n.id];
  const valid=o&&graph[o.node]&&(!o.next||graph[o.node].includes(o.next))&&Number.isFinite(o.progress)&&o.progress>=0&&o.progress<1&&Number.isInteger(o.station)&&n.stations[o.station]&&Number.isInteger(o.wait)&&o.wait>=0&&o.wait<=600&&Number.isFinite(o.gait)&&o.gait>=0&&['up','down','left','right'].includes(o.facing)&&Number.isSafeInteger(o.visits)&&o.visits>=0;
  v.actors[n.id]=valid?{...spawn(n,w.seed),...o,activity:['walk','yield','celebrate','practice','rest','water','sweep','play','watch','greet','bake'].includes(o.activity)?o.activity:n.stations[o.station].activity}:spawn(n,w.seed);
 }
 s.villageLife=v;s.conversation=null;return v;
}
export function residentObjects(w,s,area=s.area){return (w.residents||[]).filter(n=>n.area===area&&s.villageLife?.actors[n.id]).map(n=>{const a=s.villageLife.actors[n.id];return {...n,...a,...position(a),id:'resident-'+n.id,residentId:n.id,type:'npc',w:1,h:1,solid:false,talking:s.conversation?.resident===n.id,workTick:s.villageLife.tick};});}
const facing=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
export function tickResidents(w,s){
 if(!s.villageLife)initResidents(w,s);if(s.dead||s.reward||s.conversation)return;
 const life=s.villageLife;life.tick++;const phase=villagePhase(s),occupied=(w.residents||[]).map(n=>({id:n.id,area:n.area,node:life.actors[n.id].node,next:life.actors[n.id].next,...position(life.actors[n.id])}));
 for(const n of w.residents||[]){const a=life.actors[n.id],v=w.villages.find(v=>v.id===n.routeVillage),pos=position(a);
  if(a.phase!==phase){a.phase=phase;a.wait=Math.min(a.wait,45);}
  if(a.wait>0){a.wait--;a.activity=phase==='homecoming'&&!n.indoor?'celebrate':n.work==='play'&&phase!=='arrival'?'practice':n.stations[a.station].activity;a.facing=n.stations[a.station].facing;continue;}
  const goal=n.stations[a.station];
  if(!a.next&&a.node===key(goal)){
   a.visits++;a.station=phase==='homecoming'&&!n.indoor?(a.station===n.celebration?0:n.celebration):(a.station+1)%n.stations.length;
  }
  if(!a.next){const blocked=new Set(Object.keys(v.graph).filter(k=>{const p=point(k);return occupied.some(o=>o.id!==n.id&&o.area===n.area&&(o.node===k||o.next===k||Math.hypot(p.x-o.x,p.y-o.y)<.8));}));const route=residentPath(v,a.node,key(n.stations[a.station]),blocked);if(!route?.length){a.activity='yield';continue;}a.next=route[0];a.progress=0;occupied.find(o=>o.id===n.id).next=a.next;}
  const to=point(a.next),from=point(a.node),delta=.0175,progress=Math.min(1,a.progress+delta),proposed={x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress};
  // Yield to the player, but remain non-solid so a resident cannot seal a lane.
  const nearPlayer=n.area===s.area&&Math.hypot(proposed.x-s.x,proposed.y-s.y)<.85;
  const nearResident=occupied.some(o=>o.id!==n.id&&o.area===n.area&&Math.hypot(proposed.x-o.x,proposed.y-o.y)<.7);
  if(nearPlayer||nearResident){a.activity='yield';a.facing=nearPlayer?facing(s.x-pos.x,s.y-pos.y):a.facing;
   // Back out of a contested edge, then choose another free route. Residents
   // do not pass through each other or wait forever in a head-on corridor.
   if(nearResident){const back=Math.max(0,a.progress-delta),p={x:from.x+(to.x-from.x)*back,y:from.y+(to.y-from.y)*back};if(!occupied.some(o=>o.id!==n.id&&o.area===n.area&&Math.hypot(p.x-o.x,p.y-o.y)<.7)){a.progress=back;if(!back)a.next=null;Object.assign(occupied.find(o=>o.id===n.id),{...position(a),node:a.node,next:a.next});}}
   continue;}
  a.activity='walk';a.facing=facing(to.x-from.x,to.y-from.y);a.progress=progress;a.gait+=delta*16;
  if(progress>=1){a.node=a.next;a.next=null;a.progress=0;if(a.node===key(n.stations[a.station]))a.wait=150+hash(w.seed+n.id+a.visits)%150;}
  Object.assign(occupied.find(o=>o.id===n.id),{...position(a),node:a.node,next:a.next});
 }
}
function linesFor(n,s){
 const life=s.villageLife,phase=villagePhase(s),pages=[n.relation];let effect=null;
 if(n.id==='ada'){
  if(life.errand==='none'){pages.unshift('Nell forgets lunch when she tends the herbs. Will you take her this loaf?');pages.push('Take the bread when you finish talking. Nell has long orange hair and works beside the herb patch.');effect='accept';}
  else if(life.errand==='carrying')pages.unshift('The loaf is for Nell, our gardener. She is outside near her herb patch.');
  else if(life.errand==='delivered'){pages.unshift('Nell sent her thanks! Here are 20 rupees for bringing her lunch.');effect='pay';}
  else pages.unshift('My bread tastes better with Nell\'s herbs. Thank you for bringing us together.');
  pages.push('Have a warm meal before you leave. I will restore your hearts.');
 }else if(n.id==='nell'&&life.errand==='carrying'){pages.unshift('Bread from Ada! I nearly forgot to eat. Tell her the herbs are thriving.');pages.push('Lunch delivered. Ada will want to thank you when you visit the inn.');effect='deliver';}
 else if(n.indoor){pages.unshift('Welcome to the Evening Green. The kettle is warm, and there is room for you.');pages.push('Rest here a moment. I will restore your hearts before you set out.');}
 else pages.unshift({water:'These herbs need a little water, then a little patience.',sweep:'A clean lane leaves room for everyone to pass.',play:'One, two, hop! I am practicing until I can cross the big puddles.',watch:'I watch the road from here. A familiar face makes a long trip easier.'}[n.work]);
 if(phase==='homecoming')pages.unshift('Hear that bell? You brought it home! We are gathering on the common to celebrate.');
 else if(phase==='relic')pages.unshift('Is that the shrine relic? The bell on Hearthside Common has waited so long.');
 else if(phase==='swimming')pages.unshift(n.work==='watch'?'Flippers! You can swim now. I will watch for you on the road back.':'You found flippers! There are places beyond the deep water I have never seen.');
 else if(phase==='feather')pages.unshift(n.work==='play'?'A feather! Show me a jump. I am trying little hops of my own.':'You found the forest feather. The high shrine is one step closer.');
 return {pages,effect};
}
export function talkResident(w,s,id){
 if(!s.villageLife)initResidents(w,s);const n=w.residents.find(n=>n.id===id),a=s.villageLife.actors[id];if(!n||!a||n.area!==s.area)return false;
 const pos=position(a);if(Math.hypot(pos.x-s.x,pos.y-s.y)>1.7)return false;
 const {pages,effect}=linesFor(n,s);s.conversation={resident:id,name:n.name,role:n.role,pages,page:0,effect,previousFacing:a.facing};a.facing=facing(s.x-pos.x,s.y-pos.y);
 if(!s.villageLife.met.includes(id))s.villageLife.met.push(id);s.message=n.name+': '+pages[0];return true;
}
export function closeConversation(w,s,complete=false){
 const q=s.conversation;if(!q)return '';const n=w.residents.find(n=>n.id===q.resident),life=s.villageLife,a=life.actors[q.resident];if(a)a.facing=q.previousFacing;
 let result='talk';s.message=q.name+' returns to '+(n?.work==='water'?'the herbs':n?.work==='sweep'?'sweeping':n?.work==='play'?'playing':n?.work==='watch'?'watching the road':'the kitchen')+'.';
 if(complete){
  if(q.effect==='accept'&&life.errand==='none'){life.errand='carrying';s.message='A warm loaf for Nell. Find the gardener outside.';}
  if(q.effect==='deliver'&&life.errand==='carrying'){life.errand='delivered';s.message='Nell has her lunch. Return to Ada at the inn for her thanks.';}
  if(q.effect==='pay'&&life.errand==='delivered'){life.errand='thanked';s.rupees=Math.min(999,s.rupees+20);s.message='Ada gave you 20 rupees. Lunch delivered, friendship remembered.';result='chest';}
  if(n?.indoor){s.health=s.maxHealth;result=result==='chest'?result:'rest';}
 }
 s.conversation=null;return result;
}
export function advanceConversation(w,s){const q=s.conversation;if(!q)return '';if(q.page<q.pages.length-1){q.page++;s.message=q.name+': '+q.pages[q.page];return 'talk';}return closeConversation(w,s,true);}
export function villageJournal(w,s){const life=s.villageLife;if(!life)return [];return [life.met.length+' / '+(w.residents?.length||0)+' residents met',({none:'Ada at Hearthside Inn has a favor to ask.',carrying:'Warm bread: find Nell at the herb patch.',delivered:'Lunch delivered: return to Ada for thanks.',thanked:'Lunch delivered · Ada gave you 20 rupees.'})[life.errand]];}

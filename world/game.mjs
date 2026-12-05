import {VERSION,DIRS,occupants,key} from './generate.mjs?v=combat-5';
import {livingTile} from './biomes.mjs?v=combat-5';
export function initial(world){return {version:VERSION,seed:world.seed,preset:world.preset,area:'world',...world.start,facing:'up',health:6,defeated:[],abilities:[],homeward:0,cut:[],removed:[],carrying:null,wildlife:Object.fromEntries(world.areas.world.objects.filter(o=>o.wildlife).map(o=>[o.id,{x:o.x,y:o.y}])),eventData:null,seals:[],lit:[],opened:[],levers:[],solved:[],stones:Object.fromEntries(Object.values(world.areas).filter(a=>a.stone).map(a=>[a.id,{x:a.stone.x,y:a.stone.y}])),visited:['world'],seen:[],steps:0,won:false,message:'Your lantern is lit. Find the three shrine relics in the shrines, then ring your village bell.',event:'',waypoint:null};}
export function solved(area,s){return area.role==='lamps'?area.required.every(id=>s.lit.includes(id)):area.role==='stone'?s.solved.includes(area.id):true;}
export function tileAt(world,s,x,y,areaId=s.area){const a=world.areas[areaId];let t=livingTile(a,s,x,y);if(a.role==='crossing'&&a.bridgeCells.some(p=>p[0]===x&&p[1]===y)&&s.levers.includes(a.id))t='bridge';return t;}
export function visibleObjects(world,s,areaId=s.area){
 const a=world.areas[areaId];return a.objects.filter(o=>!s.removed.includes(o.id)&&!(o.type==='seal'&&s.seals.includes(o.seal))).map(o=>o.type==='stone'?{...o,...s.stones[a.id]}:o.wildlife?{...o,...s.wildlife[o.id]}:o);
}
export function objectsAt(world,s,x,y,areaId=s.area){const a=world.areas[areaId],objects=occupants(a,x,y).filter(o=>!o.wildlife&&o.type!=='stone'&&!s.removed.includes(o.id)&&!(o.type==='seal'&&s.seals.includes(o.seal)));if(a.stone&&s.stones[a.id].x===x&&s.stones[a.id].y===y)objects.push({...a.objects.find(o=>o.type==='stone'),...s.stones[a.id]});for(const o of a.objects)if(o.wildlife&&s.wildlife[o.id].x===x&&s.wildlife[o.id].y===y)objects.push({...o,...s.wildlife[o.id]});return objects;}
export function walkable(world,s,x,y,areaId=s.area,ignoreStone=false){
 const a=world.areas[areaId],t=tileAt(world,s,x,y,areaId);if(!t||['wall','water','cliff','foundation'].includes(t)||t==='shallows'&&!s.abilities.includes('waders'))return false;
 const door=a.links.find(l=>l.x===x&&l.y===y);if(door?.locked&&!solved(a,s))return false;
 return !objectsAt(world,s,x,y,areaId).some(o=>o.solid!==false&&!['socket','inlay','rug'].includes(o.type)&&!(ignoreStone&&o.type==='stone'));
}
export function enter(world,s,id,x,y,facing='up'){s.area=id;s.x=x;s.y=y;s.facing=facing;if(!s.visited.includes(id))s.visited.push(id);const a=world.areas[id];s.message=a.hint||a.contract;s.event='enter';return s;}
export function step(world,old,action){
 const s=structuredClone(old),a=world.areas[s.area];s.event='';s.eventData=null;
 if(action==='recall'){if(!s.homeward){s.message='Find homeward seeds in optional chests. Each seed carries you back to your home village.';return s;}s.homeward--;enter(world,s,'world',world.home.x,world.home.y+1,'down');s.event='warp';s.message='A homeward seed carries you to '+world.home.name+'.';return s;}
 if(action==='reset'){
  if(a.stone&&!s.solved.includes(a.id)){s.stones[a.id]={x:a.stone.x,y:a.stone.y};
   // Arrival is always a clear cell and cannot coincide with the restored stone.
   const l=a.links.find(l=>!l.locked)||a.links[0],d=DIRS[l.dir];s.x=l.x-d[0];s.y=l.y-d[1];s.message='The stone returns. Find a stance behind it, then push toward the socket.';s.event='reset';}
  return s;
 }
 if(DIRS[action]){
  s.facing=action;const [dx,dy]=DIRS[action],x=s.x+dx,y=s.y+dy;
  const link=a.links.find(l=>l.x===s.x&&l.y===s.y&&l.dir===action);
  if(link){if(link.locked&&!solved(a,s)){s.message=a.hint;s.event='blocked';return s;}return enter(world,s,link.to,...link.spawn,action);}
  // A facade stays solid; only walking up into its front doorway enters.
  const building=a.objects.find(o=>o.to&&o.doorX===x&&o.doorY===y);
  if(building&&action==='up'){s.steps++;return enter(world,s,building.to,5,6);}
  const at=objectsAt(world,s,x,y).find(o=>o.type==='stone');
  if(at&&s.carrying){s.message='Throw the pot before pushing a stone.';s.event='bump';return s;}
  if(at){const nx=x+dx,ny=y+dy;if(!walkable(world,s,nx,ny,s.area,true)||a.links.some(l=>l.x===nx&&l.y===ny)){s.event='bump';return s;}s.stones[a.id]={x:nx,y:ny};s.event='push';const socket=a.objects.find(o=>o.type==='socket');if(socket.x===nx&&socket.y===ny&&!s.solved.includes(a.id)){s.solved.push(a.id);s.message='Stone meets socket. The exit stays open.';s.event='solve';}}
  if(walkable(world,s,x,y)){s.x=x;s.y=y;s.steps++;if(!s.event)s.event='walk';if(s.area==='world'){const cell=key(Math.floor(x/10),Math.floor(y/8));if(!s.seen.includes(cell))s.seen.push(cell);moveWildlife(world,s);}}
  else {if(!s.event)s.event='bump';if(tileAt(world,s,x,y)==='shallows'&&!s.abilities.includes('waders'))s.message='Too deep to wade. Reed sandals are found in the shrine water-gallery chests.';const closed=a.links.find(l=>l.x===x&&l.y===y&&l.locked);if(closed&&!solved(a,s))s.message=a.hint;}
  return s;
 }
 if(action!=='act')return s;
 const [dx,dy]=DIRS[s.facing],x=s.x+dx,y=s.y+dy;
 if(s.carrying){const to=[s.x+dx,s.y+dy];for(let n=1;n<=3;n++){const tx=s.x+dx*n,ty=s.y+dy*n;if(!walkable(world,s,tx,ty))break;to[0]=tx;to[1]=ty;}s.eventData={from:[s.x,s.y],to};s.carrying=null;s.event='throw';s.message='The pot breaks into little pieces.';return s;}
 let o=objectsAt(world,s,s.x,s.y).find(o=>o.type==='waystone')||objectsAt(world,s,x,y).find(o=>o.type!=='rug'&&o.type!=='flowers'&&o.type!=='moth'&&o.type!=='inlay');
 if(!o){const t=tileAt(world,s,x,y);if(t==='tallgrass'){const cell=`${a.id}:${x},${y}`;if(!s.cut.includes(cell))s.cut.push(cell);s.event='cut';s.eventData={x,y};s.message='A sweep clears the grass. The cut patch stays clear.';return s;}if(['water','shallows','spring'].includes(t)){s.event='splash';s.eventData={x,y};s.message='Ripples spread across the water.';return s;}s.event='swing';return s;}
 if(o.to){if(x!==o.doorX||y!==o.doorY){s.message='The entrance is on the front of the building.';return s;}return enter(world,s,o.to,5,6);}
 if(o.type==='brazier'){
  if(!s.lit.includes(o.id)){s.lit.push(o.id);s.event='light';s.message=solved(a,s)?'Both lights answer. The barred exit opens.':'One brazier wakes. Find its partner.';if(solved(a,s))s.event='solve';}else s.message='The flame stays lit, even when you leave.';
 }else if(o.type==='lever'){if(!s.levers.includes(a.id)){s.levers.push(a.id);s.event='solve';}s.message='The bridge unfolds across the pool. The chest is within reach.';
 }else if(o.type==='seal'){
  if(!s.seals.includes(o.seal)){s.seals.push(o.seal);s.event='seal';s.message=`Shrine relic ${s.seals.length}/3. ${world.regions[o.seal].restoration} Step back through the return arch to see the change.`;}
 }else if(o.type==='return'){
  if(s.seals.includes(a.dungeon)){const d=world.dungeons[a.dungeon];enter(world,s,'world',d.outside.x,d.outside.y);s.message='The shrine carries you back to its entrance. Your changes remain.';}else s.message='The arch wakes when you take this shrine’s relic.';
 }else if(o.type==='chest'){
  if(!s.opened.includes(o.id)){s.opened.push(o.id);s.event='chest';const reward=o.reward||'homeward';if(['boots','waders'].includes(reward)&&!s.abilities.includes(reward)){s.abilities.push(reward);s.message=reward==='boots'?'Trail boots! You travel faster outdoors. Ordinary walking and pushing stay precise.':'Reed sandals! You can now walk through pale shallows. Deep blue water is still impassable. Look for flooded garden chests on the atlas.';}else{s.homeward+=o.charges||1;s.message=`Found ${o.charges||1} homeward seed${(o.charges||1)>1?'s':''}. Press H or Homeward to return to your village. ${s.homeward} remaining.`;}}else s.message='This chest is empty. Its reward is already in your pack.';
 }else if(o.type==='urn'){s.removed.push(o.id);s.carrying={id:o.id,area:s.area,type:'urn'};s.event='lift';s.message='You lift the pot. Face an open space and press Action to throw it.';
 }else if(o.type==='waystone'){if(!s.seals.includes(o.shrine)){s.message='This waystone wakes when you restore the nearby shrine.';}else{const p=world.landmarks.find(p=>p.id===o.destination);enter(world,s,'world',p.x,p.y+1,'down');s.event='warp';s.message='The awakened waystone carries you to '+p.name+'. No homeward seed spent.';}
 }else if(o.type==='rock'){s.message='A rooted boulder. Too heavy to lift.';s.event='bump';
 }else if(o.type==='bell'){
  if(o.home&&s.seals.length===3){s.won=true;s.event='win';s.message='Three notes become one. The valley is awake. Keep exploring, or grow another world.';}
  else{s.event='bell';s.message=o.home?`${3-s.seals.length} shrine relic${s.seals.length===2?'':'s'} still missing. The shrines are marked on your atlas.`:'A little village bell answers. Bring the shrine relics to the bell in your home village.';}
 }else if(o.type==='keeper'){
  const shrine=world.landmarks.find(p=>p.kind==='shrine'&&p.index===(o.shrine??o.village)),village=world.landmarks.find(p=>p.kind==='village'&&p.index===o.village),direction=(shrine.y<village.y?'north':shrine.y>village.y?'south':'')+(shrine.x<village.x?'west':shrine.x>village.x?'east':'');s.message=s.seals.length===3?`All three regions are restored. Your home bell is in ${world.home.name}.`:s.seals.includes(shrine.index)?`${world.regions[shrine.index].restoration} Thank you. The awakened waystone outside ${shrine.name} leads back to a village.`:`Welcome. ${shrine.name} lies ${direction} of here. Your lantern lights braziers; walking into a stone pushes it. Mark the shrine on your atlas.`;s.event='talk';
 }else if(o.type==='sign'){s.message=o.text;s.event='talk';}
 else if(o.type==='bed'||o.type==='well'){s.health=6;s.message='A quiet pause. Your hearts are restored.';s.event='rest';}
 else if(o.type==='cat'){s.message='The little companion blinks slowly. This seems like a good place to stay awhile.';s.event='talk';}
 else if(o.type==='stone')s.message='Push by walking into the stone. R resets it if you need another try.';
 return s;
}
export function objective(world,s){if(s.won)return 'The valley is awake. There are still roads to wander.';if(s.seals.length===3)return `Ring the home bell in ${world.home.name}.`;return `Find the shrine relics · ${s.seals.length} of 3` ;}
export function validateSave(world,value){
 if(!value||value.version!==VERSION||value.seed!==world.seed||value.preset!==world.preset||!world.areas[value.area])return false;
 if(!Number.isInteger(value.health)||value.health<1||value.health>6||!Array.isArray(value.defeated)||value.defeated.some(id=>!world.encounters.some(e=>e.id===id)))return false;
 for(const k of ['seals','lit','opened','levers','solved','visited','seen','abilities','cut','removed'])if(!Array.isArray(value[k]))return false;
 if(value.seals.some(n=>!Number.isInteger(n)||n<0||n>2)||new Set(value.seals).size!==value.seals.length)return false;
 for(const k of ['lit','opened','levers','solved','visited','seen','abilities','cut','removed'])if(value[k].some(v=>typeof v!=='string'))return false;
 if(!Number.isInteger(value.homeward)||value.homeward<0||value.abilities.some(v=>!['boots','waders'].includes(v))||!value.wildlife)return false;
 if(value.carrying!==null&&(!value.carrying||value.carrying.type!=='urn'||!value.removed.includes(value.carrying.id)||!world.areas[value.carrying.area]?.objects.some(o=>o.id===value.carrying.id&&o.type==='urn')))return false;
 for(const o of world.areas.world.objects.filter(o=>o.wildlife)){const p=value.wildlife[o.id];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=world.w||p.y>=world.h)return false;}
 if(typeof value.won!=='boolean'||typeof value.message!=='string'||!Number.isInteger(value.steps)||value.steps<0)return false;
 if(!value.stones||!DIRS[value.facing]||!Number.isInteger(value.x)||!Number.isInteger(value.y))return false;
 const a=world.areas[value.area];if(value.x<0||value.y<0||value.x>=a.w||value.y>=a.h)return false;
 for(const area of Object.values(world.areas).filter(a=>a.stone)){const p=value.stones[area.id];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<1||p.y<1||p.x>=9||p.y>=7)return false;}
 return true;
}

function moveWildlife(world,s){
 const a=world.areas.world;
 for(const o of a.objects.filter(o=>o.wildlife)){
  const p=s.wildlife[o.id],distance=Math.abs(p.x-s.x)+Math.abs(p.y-s.y);if(distance>4||s.steps%2)continue;
  const calm=s.seals.includes(o.region),options=Object.values(DIRS).map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).filter(q=>Math.abs(q.x-o.x)+Math.abs(q.y-o.y)<=4&&Math.abs(q.x-s.x)+Math.abs(q.y-s.y)>=2&&walkable(world,s,q.x,q.y)&&!Object.entries(s.wildlife).some(([id,v])=>id!==o.id&&v.x===q.x&&v.y===q.y));
  options.sort((l,r)=>{const ld=Math.abs(l.x-s.x)+Math.abs(l.y-s.y),rd=Math.abs(r.x-s.x)+Math.abs(r.y-s.y);return calm?ld-rd:rd-ld;});if(options.length)s.wildlife[o.id]=options[0];
 }
}
export function stepDuration(world,s){const base=s.carrying?320:s.area==='world'&&s.abilities.includes('boots')?16/75*1000:16/60*1000;return ['tallgrass','shallows'].includes(tileAt(world,s,s.x,s.y))?base/0.75:base;}
export function surfaceAt(world,s){const t=tileAt(world,s,s.x,s.y);return ['shallows','spring'].includes(t)?'water':['sand','drybed'].includes(t)?'sand':['bridge','floor'].includes(t)?'wood':['paving','stairs'].includes(t)?'stone':'grass';}

import {VERSION,DIRS,occupants,key} from './generate.mjs?v=feel-3a';
export function initial(world){return {version:VERSION,seed:world.seed,preset:world.preset,area:'world',...world.start,facing:'up',seals:[],lit:[],opened:[],levers:[],solved:[],stones:Object.fromEntries(Object.values(world.areas).filter(a=>a.stone).map(a=>[a.id,{x:a.stone.x,y:a.stone.y}])),visited:['world'],seen:[],steps:0,won:false,message:'Your lantern is lit. Find the three shrine relics in the shrines, then ring your village bell.',event:'',waypoint:null};}
export function solved(area,s){return area.role==='lamps'?area.required.every(id=>s.lit.includes(id)):area.role==='stone'?s.solved.includes(area.id):true;}
export function tileAt(world,s,x,y,areaId=s.area){const a=world.areas[areaId];let t=a.tiles[y]?.[x];if(a.role==='crossing'&&a.bridgeCells.some(p=>p[0]===x&&p[1]===y)&&s.levers.includes(a.id))t='bridge';return t;}
export function objectsAt(world,s,x,y,areaId=s.area){const a=world.areas[areaId];return occupants(a,x,y).filter(o=>o.type!=='stone'&&!(o.type==='seal'&&s.seals.includes(o.seal))).concat(a.stone&&s.stones[a.id]?.x===x&&s.stones[a.id]?.y===y?[{...a.objects.find(o=>o.type==='stone'),...s.stones[a.id]}]:[]);}
export function walkable(world,s,x,y,areaId=s.area,ignoreStone=false){
 const a=world.areas[areaId],t=tileAt(world,s,x,y,areaId);if(!t||['wall','water','cliff','foundation'].includes(t))return false;
 const door=a.links.find(l=>l.x===x&&l.y===y);if(door?.locked&&!solved(a,s))return false;
 return !objectsAt(world,s,x,y,areaId).some(o=>o.solid!==false&&!['socket','inlay','rug'].includes(o.type)&&!(ignoreStone&&o.type==='stone'));
}
export function enter(world,s,id,x,y,facing='up'){s.area=id;s.x=x;s.y=y;s.facing=facing;if(!s.visited.includes(id))s.visited.push(id);const a=world.areas[id];s.message=a.hint||a.contract;s.event='enter';return s;}
export function step(world,old,action){
 const s=structuredClone(old),a=world.areas[s.area];s.event='';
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
  if(at){const nx=x+dx,ny=y+dy;if(!walkable(world,s,nx,ny,s.area,true)||a.links.some(l=>l.x===nx&&l.y===ny)){s.event='bump';return s;}s.stones[a.id]={x:nx,y:ny};s.event='push';const socket=a.objects.find(o=>o.type==='socket');if(socket.x===nx&&socket.y===ny&&!s.solved.includes(a.id)){s.solved.push(a.id);s.message='Stone meets socket. The exit stays open.';s.event='solve';}}
  if(walkable(world,s,x,y)){s.x=x;s.y=y;s.steps++;if(s.area==='world'){const cell=key(Math.floor(x/10),Math.floor(y/8));if(!s.seen.includes(cell))s.seen.push(cell);}}
  else {if(!s.event)s.event='bump';const closed=a.links.find(l=>l.x===x&&l.y===y&&l.locked);if(closed&&!solved(a,s))s.message=a.hint;}
  return s;
 }
 if(action!=='act')return s;
 const [dx,dy]=DIRS[s.facing],x=s.x+dx,y=s.y+dy;
 let o=objectsAt(world,s,x,y).find(o=>o.type!=='rug'&&o.type!=='flowers'&&o.type!=='moth'&&o.type!=='inlay');
 if(!o){s.message='Walk into front doorways to enter. Face a villager, brazier, switch, chest, or bell and press Action.';return s;}
 if(o.to){if(x!==o.doorX||y!==o.doorY){s.message='The entrance is on the front of the building.';return s;}return enter(world,s,o.to,5,6);}
 if(o.type==='brazier'){
  if(!s.lit.includes(o.id)){s.lit.push(o.id);s.event='light';s.message=solved(a,s)?'Both lights answer. The barred exit opens.':'One brazier wakes. Find its partner.';if(solved(a,s))s.event='solve';}else s.message='The flame stays lit, even when you leave.';
 }else if(o.type==='lever'){if(!s.levers.includes(a.id)){s.levers.push(a.id);s.event='solve';}s.message='The bridge unfolds across the pool. The chest is within reach.';
 }else if(o.type==='seal'){
  if(!s.seals.includes(o.seal)){s.seals.push(o.seal);s.event='seal';s.message=`Shrine relic ${s.seals.length}/3. ${s.seals.length===3?'Return to your home village and ring its bell.':'The return arch is awake. Two steps back, then Action beside it.'}`;}
 }else if(o.type==='return'){
  if(s.seals.includes(a.dungeon)){const d=world.dungeons[a.dungeon];enter(world,s,'world',d.outside.x,d.outside.y);s.message='The shrine carries you back to its entrance. Your changes remain.';}else s.message='The arch wakes when you take this shrine’s shrine relic.';
 }else if(o.type==='chest'){
  if(!s.opened.includes(o.id)){s.opened.push(o.id);s.event='chest';s.message='A little keepsake for the journey. The opened chest stays empty.';}else s.message='You already found this keepsake.';
 }else if(o.type==='bell'){
  if(o.home&&s.seals.length===3){s.won=true;s.event='win';s.message='Three notes become one. The valley is awake. Keep exploring, or grow another world.';}
  else{s.event='bell';s.message=o.home?`${3-s.seals.length} shrine relic${s.seals.length===2?'':'s'} still missing. The shrines are marked on your atlas.`:'A little village bell answers. Bring the shrine relics to the bell in your home village.';}
 }else if(o.type==='keeper'){
  const shrine=world.landmarks.find(p=>p.kind==='shrine'&&p.index===(o.shrine??o.village)),village=world.landmarks.find(p=>p.kind==='village'&&p.index===o.village),direction=(shrine.y<village.y?'north':shrine.y>village.y?'south':'')+(shrine.x<village.x?'west':shrine.x>village.x?'east':'');s.message=s.seals.length===3?`The three relics are singing. Your home bell is in ${world.home.name}.`:`Welcome. ${shrine.name} lies ${direction} of here. Your lantern lights braziers; walking into a stone pushes it. Mark the shrine on your atlas.`;s.event='talk';
 }else if(o.type==='sign'){s.message=o.text;s.event='talk';}
 else if(o.type==='bed'||o.type==='well'){s.message='A quiet pause. Nothing here is chasing you.';s.event='rest';}
 else if(o.type==='cat'){s.message='The little companion blinks slowly. This seems like a good place to stay awhile.';s.event='talk';}
 else if(o.type==='stone')s.message='Push by walking into the stone. R resets it if you need another try.';
 return s;
}
export function objective(world,s){if(s.won)return 'The valley is awake. There are still roads to wander.';if(s.seals.length===3)return `Ring the home bell in ${world.home.name}.`;return `Find the shrine relics · ${s.seals.length} of 3` ;}
export function validateSave(world,value){
 if(!value||value.version!==VERSION||value.seed!==world.seed||value.preset!==world.preset||!world.areas[value.area])return false;
 for(const k of ['seals','lit','opened','levers','solved','visited','seen'])if(!Array.isArray(value[k]))return false;
 if(value.seals.some(n=>!Number.isInteger(n)||n<0||n>2)||new Set(value.seals).size!==value.seals.length)return false;
 for(const k of ['lit','opened','levers','solved','visited','seen'])if(value[k].some(v=>typeof v!=='string'))return false;
 if(typeof value.won!=='boolean'||typeof value.message!=='string'||!Number.isInteger(value.steps)||value.steps<0)return false;
 if(!value.stones||!DIRS[value.facing]||!Number.isInteger(value.x)||!Number.isInteger(value.y))return false;
 const a=world.areas[value.area];if(value.x<0||value.y<0||value.x>=a.w||value.y>=a.h)return false;
 for(const area of Object.values(world.areas).filter(a=>a.stone)){const p=value.stones[area.id];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<1||p.y<1||p.x>=9||p.y>=7)return false;}
 return true;
}

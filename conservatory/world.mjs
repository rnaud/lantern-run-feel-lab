export const VERSION='conservatory-1',W=16,H=11;
export const THEMES=['garden','stone','root','water','bell'];
export const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const DOORS={up:[8,0],right:[15,5],down:[8,10],left:[0,5]};
export const TILE_NAMES=['floor0','floor1','floor2','floor3','wall0','wall1','wall2','hedge','pillar','water0','water1','water2','roots','grate','door','path'];
const names=['Moss Arcade','Pillar Court','The Root Cloister','Lotus Crossroads','Lavender Belfry','Fern Refuge','The Quiet Archive','Ember Passage','The Little Harbor','Watchers at Rest','Moss Conservatory','The Stone Foundry','Root Nursery','Tide Observatory','The Amber Treasury'];
const purposes=[
 'Follow the pale path. A lantern and a keeper welcome you; every doorway leads somewhere.',
 'Four columns frame a clear crossroads. Notice the floor joints against the heavy masonry.',
 'Roots gather into bands, leaving a quiet walking lane. Your lantern opens a passage through them.',
 'Four pools make the bridge easy to read. Water moves in a repeating three-frame rhythm.',
 'The bell is the destination you can see early. Bring all five pigments back here.',
 'A sheltered spring and a moth meadow make a quiet detour off the main path.',
 'An archive of urns and chests. Open a chest, then return to see its changed silhouette.',
 'Stand beside the roots and press Action. The lantern changes an obstacle into a route.',
 'Lilies break up a sheltered harbor. A small skiff rocks beside the dock.',
 'The eyes wake when you cross their row. Here they observe; they do not damage you.',
 'A living collection of moss, water and stone. Collect the green pigment in the southeast.',
 'Push the square stone north onto its socket to open the small treasury. Reset can recover a bad push.',
 'Rekindle a hearth among the vines. The green pigment family becomes denser and darker here.',
 'A cool room of ripple pools and pale stone. Look for the blue pigment beside the water.',
 'Warm amber against lavender masonry. Collect the last pigment and loop back to the belfry.'
];
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function makeWorld(seed='five-gardens'){
 const rooms=names.map((name,id)=>{
  const col=id%5,row=Math.floor(id/5),theme=THEMES[col],salt=hash(seed+':'+id);
  const tiles=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>!x||!y||x===W-1||y===H-1?'wall'+((x*7+y*3+salt)%3):'floor'+((x*17+y*7+salt)%4)));
  const exits={};if(row)exits.up=id-5;if(row<2)exits.down=id+5;if(col)exits.left=id-1;if(col<4)exits.right=id+1;
  const r={id,name,theme,col,row,tiles,exits,objects:[],purpose:purposes[id]};
  const put=(x,y,t)=>tiles[y][x]=t;
  const rect=(x,y,w,h,t)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)put(xx,yy,t);};
  const obj=(type,x,y,extra={})=>r.objects.push({type,x,y,...extra});
  // Broad masses first. A reserved cross connects all actual doorways.
  if(row===0){
   if(col===0){for(const x of [3,11])for(const y of [2,7])rect(x,y,2,2,'hedge');obj('keeper',6,6);obj('lantern',10,6);obj('sign',6,8);obj('mossling',2,8);}
   if(col===1){for(const x of [4,11])for(const y of [3,7])put(x,y,'pillar');obj('urn',3,2);obj('urn',12,2);obj('socket',8,3);}
   if(col===2){rect(3,2,2,7,'roots');rect(11,2,2,7,'roots');obj('fern',6,3);obj('fern',10,7);obj('hearth',8,3);}
   if(col===3){for(const x of [2,10])for(const y of [2,7])rect(x,y,4,2,'water0');for(const [x,y] of [[3,2],[12,7],[11,2]])obj('lily',x,y);obj('moth',6,7);}
   if(col===4){for(const x of [5,11])for(const y of [2,7])put(x,y,'pillar');obj('bell',8,3);obj('keeper',6,7);obj('lantern',10,7);}
  }else if(row===1){
   if(col===0){rect(2,2,4,2,'hedge');rect(10,2,4,2,'hedge');rect(2,7,4,2,'water0');obj('spring',6,7);obj('lily',3,7);obj('moth',11,7);obj('mossling',12,8);}
   if(col===1){for(const x of [3,6,10,13]){put(x,2,'pillar');obj('urn',x,3);obj('chest',x,8);}obj('keeper',8,3);}
   if(col===2){rect(2,3,5,1,'wall1');put(4,3,'roots');obj('hearth',4,1);obj('lantern',6,7);rect(11,7,3,2,'roots');obj('sign',6,4);}
   if(col===3){rect(2,2,12,7,'water0');rect(2,7,5,2,'path');obj('skiff',4,3);obj('lily',11,3);obj('lily',12,7);obj('keeper',6,8);}
   if(col===4){for(const y of [3,7])for(const x of [3,12])put(x,y,'pillar');obj('eye',2,5);obj('eye',13,5);obj('sign',8,3);obj('mossling',11,8);}
  }else{
   // Each biome's collection room brings the whole tile vocabulary together.
   rect(2,2,4,2,'water0');rect(11,2,3,2,'roots');rect(2,7,3,2,'hedge');put(11,7,'pillar');put(13,7,'pillar');put(12,7,'grate');
   obj('lily',3,2);obj('fern',6,2);obj('urn',10,2);obj('hearth',6,7);obj('amber',12,8,{pigment:col});obj('moth',6,8);
   if(col===1){obj('stone',8,8);obj('socket',8,6);obj('chest',12,6);}
   if(col===2)obj('mossling',3,6);
   if(col===3)obj('skiff',4,3);
   if(col===4)obj('lantern',10,8);
  }
  for(let x=1;x<W-1;x++)put(x,5,'path');for(let y=1;y<H-1;y++)put(8,y,'path');
  for(const dir of Object.keys(exits)){const [x,y]=DOORS[dir];put(x,y,'door');}
  if(id===11){for(const [x,y,t] of [[11,5,'wall0'],[12,5,'wall1'],[13,5,'wall2'],[11,6,'wall0'],[13,6,'wall1']])put(x,y,t);}
  // Decorative corner plants are outside the arrival and interaction aprons.
  obj('fern',1,1);obj('urn',14,9);
  return r;
 });return {version:VERSION,seed:String(seed).slice(0,48),rooms};
}
export function fresh(world){return {room:0,x:8,y:8,facing:'up',visited:[0],pigments:[],cleared:[],lit:[],opened:[],stone:{x:8,y:8},socket:false,won:false,steps:0,message:'Five palettes. Fifteen rooms. Find a pigment in each southern collection, then ring the bell in Lavender Belfry.'};}
const tag=(room,x,y)=>`${room}:${x}:${y}`;
export function tileAt(world,s,room,x,y){const raw=world.rooms[room].tiles[y]?.[x]||'wall0';if(raw==='roots'&&s.cleared.includes(tag(room,x,y)))return 'floor0';if(raw==='grate'&&room===11&&s.socket)return 'path';return raw;}
export function objectAt(world,s,room,x,y){return world.rooms[room].objects.find(o=>o.type!=='stone'&&o.x===x&&o.y===y&&!(o.type==='amber'&&s.pigments.includes(o.pigment)));}
export function canWalk(world,s,room,x,y,ignoreStone=false){
 const t=tileAt(world,s,room,x,y);if(!t.startsWith('floor')&&!['path','door'].includes(t))return false;
 if(room===11&&!ignoreStone&&x===s.stone.x&&y===s.stone.y)return false;
 const o=objectAt(world,s,room,x,y);return !o||['amber','moth','socket','fern','mossling'].includes(o.type);
}
export function arrive(world,old,room,x=8,y=5){const s=structuredClone(old);s.room=room;
 const queue=[[x,y]],seen=new Set();while(queue.length){const p=queue.shift(),key=p.join(':');if(seen.has(key))continue;seen.add(key);if(canWalk(world,s,room,...p)){[x,y]=p;break;}for(const [dx,dy]of Object.values(DIRS)){const xx=p[0]+dx,yy=p[1]+dy;if(xx>0&&yy>0&&xx<W-1&&yy<H-1)queue.push([xx,yy]);}}
 s.x=x;s.y=y;if(!s.visited.includes(room))s.visited.push(room);s.message=world.rooms[room].purpose;return s;}
export function advance(world,old,action){
 const s=structuredClone(old),r=world.rooms[s.room];
 if(action==='reset'){s.stone={x:8,y:8};if(s.room===11){s.x=8;s.y=9;}s.message='The stone returns to its starting place. Collected pigments and opened paths stay open.';return s;}
 if(DIRS[action]){
  s.facing=action;const [dx,dy]=DIRS[action],[ex,ey]=DOORS[action];
  if(s.x===ex&&s.y===ey&&r.exits[action]!==undefined){const [x,y]={up:[8,9],down:[8,1],left:[14,5],right:[1,5]}[action];return arrive(world,s,r.exits[action],x,y);}
  const x=s.x+dx,y=s.y+dy;
  if(s.room===11&&x===s.stone.x&&y===s.stone.y){if(!canWalk(world,s,s.room,x+dx,y+dy,true))return s;s.stone={x:x+dx,y:y+dy};if(s.stone.x===8&&s.stone.y===6){s.socket=true;s.message='Stone meets socket. The foundry grate opens, and stays open.';}}
  if(canWalk(world,s,s.room,x,y)){s.x=x;s.y=y;s.steps++;const o=objectAt(world,s,s.room,x,y);if(o?.type==='amber'){s.pigments.push(o.pigment);s.message=`${s.pigments.length}/5 pigments found. ${s.pigments.length===5?'Return to the bell in Lavender Belfry.':'Explore the other southern collections.'}`;}}
 }else if(action==='act'){
  const [dx,dy]=DIRS[s.facing],x=s.x+dx,y=s.y+dy,key=tag(s.room,x,y),t=tileAt(world,s,s.room,x,y),o=objectAt(world,s,s.room,x,y);
  if(t==='roots'){s.cleared.push(key);s.message='Your lantern clears a passage. The roots stay gone when you return.';}
  else if(o?.type==='bell'){if(s.pigments.length===5){s.won=true;s.message='Five colors answer one bell. The conservatory is awake. Keep exploring, or open the atlas.';}else s.message=`The bell waits for ${5-s.pigments.length} more pigments from the southern collections.`;}
  else if(o?.type==='hearth'){if(!s.lit.includes(key))s.lit.push(key);s.message='A cold hearth becomes a warm landmark. Its fire remembers your visit.';}
  else if(o?.type==='chest'){if(!s.opened.includes(key))s.opened.push(key);s.message='The empty chest keeps its open silhouette. Return states matter.';}
  else if(o?.type==='spring')s.message='The spring is a quiet pause. There is no damage in this exhibition.';
  else s.message=r.purpose;
 }return s;
}
export function coverage(world){
 const pairs=new Set();for(const r of world.rooms)for(const row of r.tiles)for(const t of row){if(t.startsWith('water'))for(let frame=0;frame<3;frame++)pairs.add(r.theme+':water'+frame);else pairs.add(r.theme+':'+t);}
 return {total:THEMES.length*TILE_NAMES.length,covered:pairs.size,missing:THEMES.flatMap(theme=>TILE_NAMES.filter(t=>!pairs.has(theme+':'+t)).map(t=>theme+':'+t))};
}

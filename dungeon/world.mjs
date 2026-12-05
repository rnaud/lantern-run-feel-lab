export const VERSION='rainbell-1';
export const W=10,H=8;
export const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const OPP={up:'down',down:'up',left:'right',right:'left'};
export const ROOM_INFO=[
  {name:'Moss Gate',map:[1,2],theme:'garden',purpose:'Arrival, a visible northward path, and two optional branches.',exits:{up:1,left:2,right:3}},
  {name:'Lantern Hall',map:[1,1],theme:'stone',purpose:'Find the lantern and see the final gate before learning its requirements.',exits:{down:0,left:4,right:5,up:6}},
  {name:'Stillwater',map:[0,2],theme:'garden',purpose:'A quiet spring restores hearts; a moth rewards the side trip.',exits:{right:0,up:4}},
  {name:'Weight of Stone',map:[2,2],theme:'stone',purpose:'A safe push puzzle opens the key alcove. Reset recovers bad pushes.',exits:{left:0,up:5}},
  {name:'Root Gallery',map:[0,1],theme:'root',purpose:'Use the lantern on roots, opening a route to the west hearth.',exits:{right:1,down:2,up:7}},
  {name:"Watcher's Ford",map:[2,1],theme:'water',purpose:'Read the eyes, leave their row after the warning, and reach the north shore.',exits:{left:1,down:3,up:8}},
  {name:'The Rain Bell',map:[1,0],theme:'bell',purpose:'The key and both hearths converge here. Ring the bell to finish.',exits:{down:1,left:7,right:8}},
  {name:'Fern Hearth',map:[0,0],theme:'root',purpose:'Reward the lantern lesson with the first hearth and a shorter route once unlocked.',exits:{down:4,right:6}},
  {name:'Tide Hearth',map:[2,0],theme:'water',purpose:'Reuse the lantern after crossing the watchers, with an optional moth detour.',exits:{down:5,left:6}}
];
export function random(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export const eq=(a,b)=>a?.x===b?.x&&a?.y===b?.y;
export const doorPoint={up:{x:4,y:0},down:{x:4,y:7},left:{x:0,y:4},right:{x:9,y:4}};
export function makeWorld(seed='rain-01'){
  const rand=random(seed),rooms=ROOM_INFO.map((info,id)=>{
    const tiles=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===0||y===0||x===9||y===7?'wall':'floor'));
    const r={...info,id,tiles,objects:[],decor:[],mosslings:[],salt:Math.floor(rand()*65536)};
    for(const dir of Object.keys(info.exits)){const p=doorPoint[dir];tiles[p.y][p.x]='door';}
    return r;
  });
  const set=(id,x,y,t)=>rooms[id].tiles[y][x]=t;
  const obj=(id,type,x,y,extra={})=>rooms[id].objects.push({type,x,y,...extra});
  // Landmarks and obstacles are authored as related groups; seeded detail never changes collision.
  for(const x of [2,7])for(const y of [2,3])set(0,x,y,'hedge');
  obj(0,'sign',6,5);rooms[0].mosslings=[{x:2,y:5},{x:7,y:6}];
  for(const x of [2,7])for(const y of [2,5])set(1,x,y,'pillar');
  obj(1,'lantern',4,3);obj(1,'keeper',6,3);
  for(let y=2;y<=4;y++)for(let x=2;x<=6;x++)set(2,x,y,'water');
  obj(2,'spring',6,5);obj(2,'moth',2,5,{index:0});obj(2,'lily',3,3);obj(2,'lily',5,2);
  // Chest alcove has exactly one opening, controlled by the socket.
  for(const p of [[6,1],[7,1],[8,1],[6,2],[8,2],[6,3],[8,3]])set(3,...p,'wall');
  set(3,7,3,'grate');obj(3,'chest',7,2);obj(3,'socket',4,3);obj(3,'stone',4,5);
  for(let x=1;x<=8;x++)set(4,x,2,x===4?'roots':'wall');
  obj(4,'moth',2,5,{index:1});obj(4,'sign',7,5);rooms[4].mosslings=[{x:2,y:4}];
  for(let y=2;y<=5;y++)for(let x=2;x<=7;x++)if(x!==4)set(5,x,y,'water');
  rooms[5].trap={y:3};obj(5,'lily',6,5);obj(5,'lily',2,2);
  for(const x of [2,7])for(const y of [2,5])set(6,x,y,'pillar');
  obj(6,'bell',4,2);
  for(const x of [2,7])for(const y of [2,3])set(7,x,y,'hedge');
  obj(7,'hearth',4,2,{index:0});rooms[7].mosslings=[{x:7,y:5}];
  for(let x=2;x<=7;x++)set(8,x,4,x===4?'floor':'water');
  obj(8,'hearth',4,2,{index:1});obj(8,'moth',7,2,{index:2});obj(8,'lily',6,4);
  for(const r of rooms){
    for(const [x,y] of [[1,1],[8,1],[1,6],[8,6]])if(r.tiles[y][x]==='floor'&&!r.objects.some(o=>o.x===x&&o.y===y))r.decor.push({x,y,type:rand()<.55?'fern':'urn'});
  }
  return {version:VERSION,seed:String(seed).slice(0,48),rooms};
}
export function fresh(world){return {version:VERSION,seed:world.seed,room:0,x:4,y:6,facing:'up',hp:3,lantern:false,key:false,keyTaken:false,hearths:[false,false],roots:false,socket:false,stone:{x:4,y:5},gate:false,moths:[false,false,false],visited:[0],phase:0,steps:0,won:false,event:'arrival',message:'The rain bell is silent. Follow the path into the shrine.'};}
export function tileAt(world,s,x,y){let t=world.rooms[s.room].tiles[y]?.[x]||'wall';if(t==='roots'&&s.roots)t='floor';if(t==='grate'&&s.socket)t='floor';return t;}
export function solidObject(s,o){return ['sign','keeper','spring','hearth','bell'].includes(o.type)||(o.type==='chest')||(o.type==='lantern'&&!s.lantern);}
export function canWalk(world,s,x,y,{ignoreStone=false}={}){
  if(!['floor','door'].includes(tileAt(world,s,x,y)))return false;
  if(s.room===3&&!ignoreStone&&x===s.stone.x&&y===s.stone.y)return false;
  return !world.rooms[s.room].objects.some(o=>o.x===x&&o.y===y&&solidObject(s,o));
}
export function gateReady(s){return s.key&&s.hearths.every(Boolean);}
const say=(s,event,message)=>{s.event=event;s.message=message;};
function enter(world,s,to,dir){
  if(to===6&&!s.gate){
    if(!gateReady(s)){say(s,'locked',`The bell needs ${s.hearths.filter(Boolean).length}/2 hearths and ${s.key?'the brass key you carry':'a brass key'}.`);return;}
    s.key=false;s.gate=true;
  }
  const spawn={up:{x:4,y:6},down:{x:4,y:1},right:{x:1,y:4},left:{x:8,y:4}}[dir];
  s.room=to;s.x=spawn.x;s.y=spawn.y;s.phase=0;
  if(!s.visited.includes(to))s.visited.push(to);
  say(s,'transition',world.rooms[to].name+'. '+({1:s.lantern?'The keeper watches the bell gate.':'A little lantern waits on the pedestal.',3:'A square stone. A square socket. An unopened chest.',4:s.roots?'The roots remember your light.':'Dry roots have swallowed the north passage.',5:'The eyes wake when you enter their row. Keep moving after the warning.',6:'The brass lock yields. Face the bell and press Action.',7:'An unlit hearth waits among the ferns.',8:'An unlit hearth waits beyond the water.'}[to]||'Take a breath. Look around.'));
}
function interact(world,s){
  const [dx,dy]=DIRS[s.facing],x=s.x+dx,y=s.y+dy;
  if(tileAt(world,s,x,y)==='roots'){
    if(s.lantern){s.roots=true;say(s,'burn','The dry roots curl away. A path to the Fern Hearth opens.');}
    else say(s,'hint','Dry roots. A small flame might persuade them.');return;
  }
  const o=world.rooms[s.room].objects.find(o=>o.x===x&&o.y===y);
  if(!o){say(s,'wait',s.lantern?'Your lantern gives a small, warm glow.':'Nothing to use here. Face something nearby, then press Action.');return;}
  if(o.type==='lantern'&&!s.lantern){s.lantern=true;say(s,'item','You found the ember lantern! Face roots or a hearth and press Action.');}
  else if(o.type==='keeper')say(s,'hint',s.won?'You brought the rain back. Even the stones are listening.':!s.lantern?'Take that lantern. Wake the Fern and Tide hearths. The brass key sleeps east of Moss Gate.':`Fern hearth: ${s.hearths[0]?'lit':'northwest'}. Tide hearth: ${s.hearths[1]?'lit':'northeast'}. ${s.keyTaken?'You found the brass key.':'A stone guards the key, southeast.'}`);
  else if(o.type==='hearth'){
    if(!s.lantern)say(s,'hint','Cold ashes. You need a lantern.');
    else if(s.hearths[o.index])say(s,'hint','This hearth is already burning. Its light will stay.');
    else{s.hearths[o.index]=true;say(s,'hearth',`${o.index?'Tide':'Fern'} Hearth rekindled! ${s.hearths.filter(Boolean).length}/2 hearths awake.`);}
  }else if(o.type==='chest'){
    if(!s.keyTaken){s.keyTaken=true;s.key=true;say(s,'key','A brass key! Light both hearths, then return to the bell gate.');}
    else say(s,'hint','An empty chest. You already took the brass key.');
  }else if(o.type==='bell'){
    if(s.gate&&s.hearths.every(Boolean)){s.won=true;say(s,'win','The rain bell sings. The shrine wakes. Thank you, little lantern keeper.');}
    else say(s,'locked','The bell waits for both hearths.');
  }else if(o.type==='spring'){s.hp=3;say(s,'heal','Cool water. Three full hearts. Nothing else is asked of you here.');}
  else if(o.type==='sign')say(s,'hint',s.room===0?'NORTH: Lantern Hall. EAST: the stone vault. WEST: Stillwater. Find two hearths and ring the rain bell.':'Roots yield to the lantern. Face north beside them and press Action.');
}
export function advance(world,old,action){
  if(![...Object.keys(DIRS),'act','wait','reset'].includes(action))throw Error('Unknown action');
  const s={...old,stone:{...old.stone},hearths:[...old.hearths],moths:[...old.moths],visited:[...old.visited]};
  s.event='step';
  if(action==='reset'){
    if(s.room===3){s.stone={x:4,y:5};s.x=4;s.y=6;s.phase=0;say(s,'reset','Stone reset. The key and opened grate stay as you left them.');}
    else say(s,'hint','Only the stone vault has a resettable puzzle.');return s;
  }
  if(Object.hasOwn(DIRS,action)){
    const [dx,dy]=DIRS[action];s.facing=action;
    const r=world.rooms[s.room],p=doorPoint[action];
    if(r.exits[action]!==undefined&&s.x===p.x&&s.y===p.y){enter(world,s,r.exits[action],action);return s;}
    const x=s.x+dx,y=s.y+dy;
    if(s.room===3&&x===s.stone.x&&y===s.stone.y){
      const tx=x+dx,ty=y+dy;
      if(canWalk(world,s,tx,ty,{ignoreStone:true})&&tileAt(world,s,tx,ty)!=='door'){
        s.stone={x:tx,y:ty};s.x=x;s.y=y;say(s,'push','The stone shifts. R resets it if you need another try.');
        if(tx===4&&ty===3&&!s.socket){s.socket=true;say(s,'socket','Stone meets socket. The chest alcove opens!');}
      }else{say(s,'bump','No room for the stone. Try another side, or press R to reset.');return s;}
    }else if(canWalk(world,s,x,y)){s.x=x;s.y=y;}
    else {say(s,'bump',tileAt(world,s,x,y)==='roots'?'Face the dry roots and use your lantern.':'');return s;}
  }else if(action==='act')interact(world,s);
  else say(s,'wait','You wait one beat.');
  s.steps++;
  const r=world.rooms[s.room];
  if(r.trap){
    if(s.phase){s.phase=0;if(s.y===r.trap.y){s.hp--;s.x=4;s.y=6;say(s,'hurt','Caught in the crossing! The eyes warn for one beat. Move out of their row.');
      if(s.hp<=0){s.hp=3;s.room=0;s.x=4;s.y=6;say(s,'rescue','The shrine carries you to Moss Gate. Your lantern, key and hearths are safe.');}
    }else if(s.event==='step')say(s,'fire','The eyes snap shut behind you.');}
    else if(s.y===r.trap.y){s.phase=1;say(s,'warning','The eyes are bright! Move out of this row on your next beat.');}
  }
  const moth=world.rooms[s.room].objects.find(o=>o.type==='moth'&&o.x===s.x&&o.y===s.y&&!s.moths[o.index]);
  if(moth){s.moths[moth.index]=true;say(s,'moth',`A moon moth joins you. ${s.moths.filter(Boolean).length}/3 found. These are optional discoveries.`);}
  return s;
}
export function validateWorld(world){
  const errors=[];
  for(const r of world.rooms){
    if(r.tiles.length!==H||r.tiles.some(row=>row.length!==W))errors.push('Room dimensions: '+r.id);
    for(const [dir,to]of Object.entries(r.exits)){
      if(world.rooms[to]?.exits[OPP[dir]]!==r.id)errors.push('Nonreciprocal exit: '+r.id+dir);
      const [dx,dy]=DIRS[dir],p=doorPoint[dir];
      if(r.tiles[p.y-dy]?.[p.x-dx]!=='floor')errors.push('Blocked entry apron: '+r.id+dir);
    }
  }
  return {ok:!errors.length,errors};
}
export function saveState(s){return JSON.stringify(s);}
export function loadState(world,text){
  try{
    const s=JSON.parse(text);
    if(s?.version!==VERSION||s.seed!==world.seed)return null;
    for(const key of ['lantern','key','keyTaken','roots','socket','gate','won'])if(typeof s[key]!=='boolean')return null;
    if(!Number.isInteger(s.room)||!world.rooms[s.room]||!Number.isInteger(s.x)||!Number.isInteger(s.y)||!Object.hasOwn(DIRS,s.facing))return null;
    if(!Number.isInteger(s.hp)||s.hp<1||s.hp>3||![0,1].includes(s.phase))return null;
    if(!Number.isInteger(s.steps)||s.steps<0)return null;
    if(!Array.isArray(s.hearths)||s.hearths.length!==2||!s.hearths.every(v=>typeof v==='boolean'))return null;
    if(!Array.isArray(s.moths)||s.moths.length!==3||!s.moths.every(v=>typeof v==='boolean'))return null;
    if(!Array.isArray(s.visited)||!s.visited.every(v=>Number.isInteger(v)&&world.rooms[v]))return null;
    if(!s.stone||!Number.isInteger(s.stone.x)||!Number.isInteger(s.stone.y))return null;
    const vault={...s,room:3};if(!canWalk(world,vault,s.stone.x,s.stone.y,{ignoreStone:true})||tileAt(world,vault,s.stone.x,s.stone.y)==='door')return null;
    if(!canWalk(world,s,s.x,s.y)||s.key&&!s.keyTaken||s.gate&&(!s.keyTaken||!s.hearths.every(Boolean))||s.won&&!s.gate)return null;
    return {...fresh(world),...s,message:'Welcome back. The shrine remembers your journey.',event:'resume'};
  }catch{return null;}
}

// Original world grammar: global terrain → connected routes → settlements →
// assemblies. Pixel detail never decides a route or a puzzle dependency.
export const VERSION='wayfarer-1', WIDTH=60, HEIGHT=48, RW=10, RH=8;
export const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const PRESETS={
 lantern:{name:'Lantern Vale',seed:'lantern-valley',mood:'meadow',subtitle:'Little roads. Long afternoons.'},
 lab:{name:'The Far Fields',seed:'far-fields',mood:'autumn',subtitle:'Follow the roads beyond the familiar.'},
 rooms:{name:'Hearthwood',seed:'hearthwood',mood:'forest',subtitle:'A village light between the trees.'},
 dungeon:{name:'Rainbell Isles',seed:'rainbell-isles',mood:'coast',subtitle:'Three shrines beyond the tide.'},
 conservatory:{name:'The Fivefold Wilds',seed:'fivefold-wilds',mood:'garden',subtitle:'A world with room to grow.'}
};
export function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function rng(seed){let n=hash(seed);return()=>{n+=0x6d2b79f5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export const key=(x,y)=>`${x},${y}`;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function shuffled(values,r){return values.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);}
function room(id,theme,role){return {id,name:'',theme,role,w:RW,h:RH,tiles:Array.from({length:RH},(_,y)=>Array.from({length:RW},(_,x)=>!x||!y||x===RW-1||y===RH-1?'wall':'floor')),objects:[],links:[],required:[],contract:''};}
const put=(a,x,y,t)=>{if(a.tiles[y]?.[x]!==undefined)a.tiles[y][x]=t;};
const object=(a,type,x,y,extra={})=>{const o={id:`${a.id}:${type}:${a.objects.length}`,type,x,y,w:1,h:1,...extra};a.objects.push(o);return o;};
function connect(a,b,dir,locked=false){
 const opposite={up:'down',down:'up',left:'right',right:'left'},positions={up:[5,0],down:[5,7],left:[0,4],right:[9,4]};
 for(const [from,to,d,lock] of [[a,b,dir,locked],[b,a,opposite[dir],false]]){const [x,y]=positions[d];put(from,x,y,'door');from.links.push({x,y,to:to.id,dir:d,locked:lock,spawn:positions[opposite[d]].map((n,i)=>n+DIRS[d][i])});}
}
function makeDungeon(index,seed,theme,name){
 const r=rng(seed+':dungeon:'+index),roles=shuffled(['lamps','stone'],r),areas=[];
 const path=[[1,2]];
 function extend(){if(path.length===5)return true;const [x,y]=path.at(-1);for(const [dx,dy]of shuffled(Object.values(DIRS),r)){const p=[x+dx,y+dy];if(p[0]<0||p[1]<0||p[0]>=3||p[1]>=3||path.some(q=>q[0]===p[0]&&q[1]===p[1]))continue;path.push(p);if(extend())return true;path.pop();}return false;}
 if(!extend())throw Error('Dungeon path exhausted');
 const job=['entry',...roles,'crossing','reward'];
 for(let i=0;i<5;i++){
  const a=room(`d${index}-${i}`,theme,job[i]);a.dungeon=index;a.mapX=path[i][0];a.mapY=path[i][1];a.name=[`${name} · Threshold`,`${name} · ${job[i]==='stone'?'Counterweight':'Twin Lights'}`,`${name} · ${job[i]==='stone'?'Counterweight':'Twin Lights'}`,`${name} · Water Gallery`,`${name} · Resonance`][i];
  a.contract={entry:'A safe arrival. Read the inscription, see the route ahead, and learn what the shrine asks.',lamps:'Two unlit braziers flank a quiet space. Lighting both changes the barred exit.',stone:'A stone and matching socket form one visible relationship. Push the stone onto the socket to open the exit; reset is always available.',crossing:'A single lever extends a bridge across water. The destination remains visible from the near bank.',reward:'A tuning stone rewards the completed sequence. The return arch becomes a shortcut to the outdoor entrance.'}[job[i]];
  if(job[i]==='entry'){object(a,'sign',3,2,{text:'The lantern wakes braziers. Stones answer sockets. A lever calls the bridge. Stand beside a thing and face it, then press Action.'});object(a,'urn',7,2);object(a,'banner',2,1);object(a,'banner',7,1);}
  if(job[i]==='lamps'){
   const y=r()<.5?2:5;object(a,'brazier',2,y);object(a,'brazier',7,y);object(a,'inlay',4,3);object(a,'inlay',5,3);a.required=a.objects.filter(o=>o.type==='brazier').map(o=>o.id);
   a.hint='Light both braziers. The lantern is already in your hand.';
  }
  if(job[i]==='stone'){
   const x=r()<.5?3:6,up=r()<.5;const stone=object(a,'stone',x,up?5:2);object(a,'socket',x,up?3:4);a.stone={id:stone.id,x:stone.x,y:stone.y};a.hint='Push the stone onto its matching socket. R resets this room’s stone.';
   for(const xx of [2,7])object(a,'urn',xx,6);
  }
  if(job[i]==='crossing'){
   for(let y=2;y<=5;y++)for(let x=3;x<=6;x++)put(a,x,y,'water');
   object(a,'lever',2,4);object(a,'chest',6,3,{optional:true});a.hint='The lever extends a bridge to the chest. Walk around the gallery to continue.';
   // Crossing is optional relief after two required puzzles; the chest is reached by the bridge.
  }
  if(job[i]==='reward'){object(a,'seal',5,3,{seal:index});object(a,'return',3,5);object(a,'brazier',2,2,{always:true});object(a,'brazier',7,2,{always:true});a.hint='Take the tuning stone. The return arch leads straight outside.';}
  areas.push(a);
 }
 for(let i=0;i<4;i++){const dx=path[i+1][0]-path[i][0],dy=path[i+1][1]-path[i][1],d=Object.keys(DIRS).find(k=>DIRS[k][0]===dx&&DIRS[k][1]===dy);connect(areas[i],areas[i+1],d,['lamps','stone'].includes(areas[i].role));}
 // Clear arrival aprons without disturbing puzzle assemblies.
 for(const a of areas)for(const l of a.links){const [dx,dy]=DIRS[l.dir];const x=l.x-dx,y=l.y-dy;put(a,x,y,'floor');a.objects=a.objects.filter(o=>o.x!==x||o.y!==y);}
 return {id:index,name,theme,areas,layout:path};
}
export function generate(seed='lantern-valley',preset='lantern'){
 const config=PRESETS[preset]||PRESETS.lantern,r=rng(seed+':'+preset),pick=n=>Math.floor(r()*n),jitter=n=>pick(n*2+1)-n;
 const w={version:VERSION,seed:String(seed).slice(0,48),preset,config,w:WIDTH,h:HEIGHT,areas:{},landmarks:[],routes:[],dungeons:[]};
 const a={id:'world',name:config.name,w:WIDTH,h:HEIGHT,theme:'garden',role:'overworld',objects:[],links:[],tiles:[],contract:'Continuous terrain joins three villages and three shrines. Roads, bridges, clearings and coastal landmarks guide exploration.'};w.areas.world=a;
 const phase=r()*6.28,river=27+jitter(5),coast=config.mood==='coast';
 for(let y=0;y<HEIGHT;y++){a.tiles[y]=[];for(let x=0;x<WIDTH;x++){
  const dx=(x-29.5)/29,dy=(y-23.5)/23,edge=dx*dx+dy*dy+.08*Math.sin(x*.41+phase)+.06*Math.cos(y*.62-phase);
  const channel=Math.abs(x-(river+Math.sin(y*.16+phase)*5))<(coast?2.5:1.3);
  let t=edge>(coast?.87:1.02)||x<2||y<2||x>57||y>45||channel?'water':'grass';
  if(t==='grass'&&Math.sin(x*.19+phase)+Math.cos(y*.23-phase)>1.2)t='meadow';
  a.tiles[y][x]=t;
 }}
 const townNames=shuffled(['Alderwick','Honeymead','Willow Quay','Fernhollow','Brindle','Mossmere'],r).slice(0,3);
 const shrineNames=shuffled(['Ember Shrine','Tide Archive','Violet Vault'],r);
 const bases=shuffled([[13,13],[45,13],[29,36]],r);
 const towns=bases.map(([x,y],i)=>({id:`v${i}`,kind:'village',name:townNames[i],x:x+jitter(2),y:y+jitter(2),index:i}));
 const shrines=shuffled([[12,35],[46,34],[30,8]],r).map(([x,y],i)=>({id:`s${i}`,kind:'shrine',name:shrineNames[i],x:x+jitter(2),y:y+jitter(2),index:i}));
 w.landmarks=[...towns,...shrines];
 const reserved=new Set();
 function clear(cx,cy,rx,ry){for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)if(a.tiles[y]?.[x]!==undefined){put(a,x,y,'grass');reserved.add(key(x,y));}}
 for(const p of w.landmarks)clear(p.x,p.y,p.kind==='village'?6:4,p.kind==='village'?5:4);
 // Minimum spanning tree provides connectivity; two extra edges create return loops.
 const reached=[w.landmarks[0]],remaining=w.landmarks.slice(1),edges=[];
 while(remaining.length){let best;for(const from of reached)for(const to of remaining){const cost=distance(from,to);if(!best||cost<best.cost)best={from,to,cost};}edges.push(best);reached.push(best.to);remaining.splice(remaining.indexOf(best.to),1);}
 const extras=shuffled(w.landmarks.flatMap((p,i)=>w.landmarks.slice(i+1).map(q=>({from:p,to:q}))).filter(e=>!edges.some(k=>(k.from===e.from&&k.to===e.to)||(k.to===e.from&&k.from===e.to))),r).slice(0,2);edges.push(...extras);
 for(const {from,to} of edges){let x=from.x,y=from.y,points=[[x,y]];const horizontal=r()<.5,mid=Math.round((horizontal?from.x+to.x:from.y+to.y)/2)+jitter(3);
  const bends=horizontal?[[mid,from.y],[mid,to.y],[to.x,to.y]]:[[from.x,mid],[to.x,mid],[to.x,to.y]];
  for(const [tx,ty]of bends)while(x!==tx||y!==ty){if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);points.push([x,y]);}
  for(const [xx,yy] of points){put(a,xx,yy,a.tiles[yy][xx]==='water'?'bridge':'path');for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)reserved.add(key(xx+dx,yy+dy));}
  w.routes.push({from:from.id,to:to.id,points});
 }
 for(const p of towns){
  // A plaza, two different roofs, a yard and a well form a settlement assembly.
  for(let y=p.y-1;y<=p.y+1;y++)for(let x=p.x-2;x<=p.x+2;x++)put(a,x,y,'paving');
  for(let house=0;house<2;house++){
   const stagger=house&&r()<.5;const x=p.x+(house?(stagger?2:0):-5),y=p.y-(stagger?3:5),areaId=`house-${p.index}-${house}`;
   const h=room(areaId,house?'bell':'stone','house');h.name=`${p.name} · ${house?'Mapmaker':'Wayside Inn'}`;h.contract=house?'A quiet interior with local route advice and a keepsake.':'A place to rest, hear about the nearby shrine, and return to familiar ground.';
   object(h,'bed',2,2,{w:1,h:2});object(h,'rug',4,2,{w:3,h:3,solid:false});object(h,'table',6,3);object(h,'keeper',5,2,{village:p.index,house});object(h,'chest',2,5,{optional:true});object(h,'urn',7,5);
   h.outside={x:x+1,y:y+3};put(h,5,7,'door');h.links.push({x:5,y:7,to:'world',spawn:[x+1,y+3],dir:'down'});w.areas[areaId]=h;
   object(a,'house',x,y,{w:3,h:3,roof:house?'blue':'red',label:house?'MAPS':'INN',to:areaId,doorX:x+1,doorY:y+2});
   for(let yy=y;yy<y+3;yy++)for(let xx=x;xx<x+3;xx++)put(a,xx,yy,'foundation');
   for(let yy=y+3;yy<=p.y;yy++)put(a,x+1,yy,'path');
  }
  object(a,'well',p.x+4,p.y+3);object(a,'keeper',p.x-1,p.y+2,{village:p.index});object(a,'sign',p.x+5,p.y+1,{text:`${p.name}. Follow the ochre roads to the three shrines. Your atlas marks the villages and shrine entrances.`});
  object(a,'bell',p.x,p.y,{home:p.index===0});
  for(let n=0;n<3;n++)object(a,'flowers',p.x+3+n,p.y-4,{solid:false});
 }
 const themes=shuffled(['root','water','bell'],r);
 for(const p of shrines){
  const d=makeDungeon(p.index,seed,themes[p.index],p.name);d.outside={x:p.x,y:p.y+1};w.dungeons.push(d);
  for(const room of d.areas)w.areas[room.id]=room;
  const entry=d.areas[0];put(entry,5,7,'door');entry.links.push({x:5,y:7,to:'world',spawn:[p.x,p.y+1],dir:'down'});
  // Don't let the first route use the outside doorway too.
  // Starting map node is on the bottom edge, so its first neighbor cannot be down.
  object(a,'shrine',p.x-1,p.y-3,{w:3,h:4,theme:d.theme,to:entry.id,doorX:p.x,doorY:p.y});
  for(let y=p.y-3;y<=p.y;y++)for(let x=p.x-1;x<=p.x+1;x++)put(a,x,y,'foundation');
  put(a,p.x,p.y+1,'path');object(a,'sign',p.x+3,p.y+2,{text:`${p.name}. Two rooms ask for light and balance. A tuning stone waits beyond. Your lantern works on braziers; push stones by walking into them.`});
 }
 // Rock terraces are coherent short ledges, never a frame around a camera view.
 for(let n=0;n<12;n++){const x=4+pick(50),y=5+pick(36),length=3+pick(5);for(let dx=0;dx<length;dx++){if(!reserved.has(key(x+dx,y))&&['grass','meadow'].includes(a.tiles[y]?.[x+dx]))put(a,x+dx,y,'cliff');}}
 // Canopies are 2×2 assemblies; their placement is clustered and avoids reserved routes.
 for(let y=3;y<44;y+=2)for(let x=3;x<56;x+=2){const density=config.mood==='forest'?.96:.84;
  if(r()>density||Math.sin(x*.21+phase)+Math.cos(y*.18-phase)<-1.05)continue;
  const cells=[[x,y],[x+1,y],[x,y+1],[x+1,y+1]];
  if(cells.every(([xx,yy])=>!reserved.has(key(xx,yy))&&['grass','meadow'].includes(a.tiles[yy][xx]))){object(a,'tree',x,y,{w:2,h:2,tint:config.mood==='autumn'?'gold':((x+y)%7===0?'teal':'green')});for(const [xx,yy]of cells)reserved.add(key(xx,yy));}
 }
 for(let n=0;n<95;n++){const x=3+pick(54),y=3+pick(42);if(!reserved.has(key(x,y))&&['grass','meadow'].includes(a.tiles[y][x]))object(a,n%5===0?'moth':'flowers',x,y,{solid:false});}
 for(const p of towns)object(a,'cat',p.x-3,p.y+3,{solid:false});
 w.start={x:towns[0].x,y:towns[0].y-1};w.home=towns[0];
 return w;
}

export function occupants(area,x,y){return area.objects.filter(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);}
export function baseWalkable(area,x,y){const t=area.tiles[y]?.[x];return !!t&&!['water','wall','cliff','foundation'].includes(t)&&!occupants(area,x,y).some(o=>o.solid!==false&&!['socket','inlay','rug','stone'].includes(o.type));}

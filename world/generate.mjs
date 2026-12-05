// Original world grammar: global terrain → connected routes → settlements →
// assemblies. Pixel detail never decides a route or a puzzle dependency.
import {hash,rng} from './seed.mjs?v=combat-5';
import {planWorld,WIDTH,HEIGHT} from './plan.mjs?v=combat-5';
import {buildRoutes} from './routes.mjs?v=combat-5';
import {seedBiomes,seedHabitats,finishBiomes,biomeAt,BIOMES} from './biomes.mjs?v=combat-5';
import {seedEncounters} from './encounters.mjs?v=combat-5';
export {hash,rng,WIDTH,HEIGHT};
export const VERSION='wayfarer-4', RW=10, RH=8;
export const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const PRESETS={
 lantern:{name:'Lantern Vale',seed:'lantern-valley',mood:'meadow',subtitle:'Little roads. Long afternoons.'},
 lab:{name:'The Far Fields',seed:'far-fields',mood:'autumn',subtitle:'Follow the roads beyond the familiar.'},
 rooms:{name:'Hearthwood',seed:'hearthwood',mood:'forest',subtitle:'A village light between the trees.'},
 dungeon:{name:'Rainbell Isles',seed:'rainbell-isles',mood:'coast',subtitle:'Three shrines beyond the tide.'},
 conservatory:{name:'The Fivefold Wilds',seed:'fivefold-wilds',mood:'garden',subtitle:'A world with room to grow.'}
};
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
  a.contract={entry:'A safe arrival. Read the inscription, see the route ahead, and learn what the shrine asks.',lamps:'Two unlit braziers flank a quiet space. Lighting both changes the barred exit.',stone:'A stone and matching socket form one visible relationship. Push the stone onto the socket to open the exit; reset is always available.',crossing:'A single switch extends a bridge across water. The destination remains visible from the near bank.',reward:'A shrine relic rewards the completed sequence. The return arch becomes a shortcut to the outdoor entrance.'}[job[i]];
  if(job[i]==='entry'){object(a,'sign',3,2,{text:'Your light wakes braziers. Stones answer sockets. A switch calls the bridge. Stand beside a thing and face it, then press Action.'});object(a,'urn',7,2);object(a,'banner',2,1);object(a,'banner',7,1);}
  if(job[i]==='lamps'){
   const y=r()<.5?2:5;object(a,'brazier',2,y);object(a,'brazier',7,y);object(a,'inlay',4,3);object(a,'inlay',5,3);a.required=a.objects.filter(o=>o.type==='brazier').map(o=>o.id);
   a.hint='Light both braziers. The lantern is already in your hand.';
  }
  if(job[i]==='stone'){
   const x=r()<.5?3:6,up=r()<.5,horizontal=r()<.5;const stone=object(a,'stone',horizontal?(up?6:3):x,horizontal?3:(up?5:2));object(a,'socket',horizontal?(up?4:5):x,horizontal?3:(up?3:4));a.stone={id:stone.id,x:stone.x,y:stone.y};a.hint='Push the stone onto its matching socket. R resets this room’s stone.';
   for(const xx of [2,7])object(a,'urn',xx,6);
  }
  if(job[i]==='crossing'){
   for(let y=2;y<=5;y++)for(let x=3;x<=6;x++)put(a,x,y,'water');
   const vertical=r()<.5;a.bridgeAxis=vertical?'vertical':'horizontal';a.bridgeCells=vertical?[[5,2],[5,3],[5,4],[5,5]]:[[3,4],[4,4],[5,4],[6,4]];object(a,'lever',vertical?4:2,vertical?6:4);object(a,'chest',vertical?4:5,3,{optional:true});a.hint='The switch extends a bridge to the chest. Walk around the gallery to continue.';
   // Crossing is optional relief after two required puzzles; the chest is reached by the bridge.
  }
  if(job[i]==='reward'){object(a,'seal',5,3,{seal:index});object(a,'return',3,5);object(a,'brazier',2,2,{always:true});object(a,'brazier',7,2,{always:true});a.hint='Take the shrine relic. The return arch leads straight outside.';}
  // Architecture varies around the protected central action and door aprons.
  // Corner piers change the enclosure without hiding a puzzle relationship.
  a.enclosure=Math.floor(r()*3);
  if(a.enclosure)for(const xx of [1,8])for(const yy of [1,6])put(a,xx,yy,'wall');
  if(a.enclosure===2)for(const xx of [1,8])for(const yy of [2,5])put(a,xx,yy,'wall');
  areas.push(a);
 }
 for(let i=0;i<4;i++){const dx=path[i+1][0]-path[i][0],dy=path[i+1][1]-path[i][1],d=Object.keys(DIRS).find(k=>DIRS[k][0]===dx&&DIRS[k][1]===dy);connect(areas[i],areas[i+1],d,['lamps','stone'].includes(areas[i].role));}
 const spine=areas.map(a=>a.id);
 // Optional alcoves attach only before the first gate or after both gates.
 // They cannot bypass a required puzzle, and their return is always unlocked.
 const branchCount=Math.floor(r()*3);
 for(let n=0;n<branchCount;n++){
  const options=[];for(const parent of [areas[0],areas[3]])for(const [dir,[dx,dy]]of Object.entries(DIRS)){
   const x=parent.mapX+dx,y=parent.mapY+dy;
   if(x<0||y<0||x>2||y>2||areas.some(a=>a.mapX===x&&a.mapY===y)||(parent.role==='entry'&&dir==='down'))continue;
   options.push({parent,dir,x,y});
  }
  if(!options.length)break;const {parent,dir,x,y}=options[Math.floor(r()*options.length)];
  const a=room(`d${index}-alcove-${n}`,theme,'alcove');a.dungeon=index;a.mapX=x;a.mapY=y;a.name=name+' · Wayside Cache';a.contract='A visible side branch offers a keepsake, then rejoins the main journey. It never skips a locked challenge.';a.hint='A small reward for taking the side passage. The doorway returns to the shrine route.';
  object(a,'chest',5,3,{optional:true});object(a,'brazier',2,2,{always:true});object(a,'brazier',7,2,{always:true});object(a,'rug',4,4,{w:3,h:1,solid:false});connect(parent,a,dir);areas.push(a);path.push([x,y]);
 }
 // Clear arrival aprons without disturbing puzzle assemblies.
 for(const a of areas)for(const l of a.links){const [dx,dy]=DIRS[l.dir];const x=l.x-dx,y=l.y-dy;put(a,x,y,'floor');a.objects=a.objects.filter(o=>o.x!==x||o.y!==y);}
 return {id:index,name,theme,areas,spine,layout:path};
}
function assembleWorld(seed,preset,attempt){
 seed=String(seed).slice(0,48);
 const plan=planWorld(seed,attempt),config={...(PRESETS[preset]||PRESETS.lantern),mood:plan.spec.mood},r=rng(seed+':assemblies'),pick=n=>Math.floor(r()*n);
 const w={version:VERSION,seed,preset,config,spec:plan.spec,w:WIDTH,h:HEIGHT,areas:{},landmarks:[],routes:[],dungeons:[]};
 const a={id:'world',name:config.name,w:WIDTH,h:HEIGHT,theme:'garden',role:'overworld',objects:[],links:[],tiles:plan.water.map(row=>row.map(wet=>wet?'water':'grass')),contract:'Geography sets the sites. A nearby shrine introduces the journey; remote shrines extend it. Settlements need dry yards, routes join real entrances, and optional paths offer alternate journeys.'};w.areas.world=a;
 const phase=plan.spec.phase;
 const townNames=shuffled(['Alderwick','Honeymead','Willow Quay','Fernhollow','Brindle','Mossmere'],r);
 const shrineNames=shuffled(['Ember Shrine','Tide Archive','Violet Vault'],r);
 const towns=plan.towns.map((p,i)=>({...p,id:`v${i}`,kind:'village',name:townNames[i],index:i}));
 const shrines=plan.shrines.map((p,i)=>({...p,id:`s${i}`,kind:'shrine',name:shrineNames[i],index:i,placement:i===0?'near-home':i===2?'frontier':'remote'}));
 for(const p of towns)p.nearbyShrine=[...shrines].sort((a,b)=>distance(a,p)-distance(b,p))[0].index;
 w.landmarks=[...towns,...shrines];seedBiomes(w);
 const reserved=new Set();
 function clear(cx,cy,rx,ry){for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)if(a.tiles[y]?.[x]!==undefined){put(a,x,y,'grass');reserved.add(key(x,y));}}
 for(const p of towns)clear(p.x,p.y,6,5);
 for(const p of shrines)clear(p.x,p.y-1,5,6);
 // A shrine stands on a grove-backed terrace, reached from the south. Roads
 // target its stair apron, never tunnel through its cliff or building.
 const anchor=p=>({x:p.x,y:p.y+(p.kind==='shrine'?5:1)});
 a.water=a.tiles.map(row=>row.map(t=>t==='water'));a.terraces=[];a.cliffParts={};
 for(const p of shrines){const x=p.x-5,y=p.y-5;
  for(let yy=y;yy<=p.y+4;yy++)for(let xx=x;xx<=x+10;xx++){put(a,xx,yy,'grass');a.water[yy][xx]=false;reserved.add(key(xx,yy));}
  const trees=[];for(let xx=x;xx<x+10;xx+=2)trees.push([xx,y]);for(const yy of [y+2,y+4,y+6])trees.push([x,yy],[x+9,yy]);
  for(const [xx,yy]of trees)object(a,'tree',xx,yy,{w:2,h:2,tint:'green',terrace:p.id});
  for(let xx=x;xx<=x+10;xx++){put(a,xx,p.y+2,'cliff');put(a,xx,p.y+3,'cliff');a.cliffParts[key(xx,p.y+2)]=xx===x?0x2e:xx===x+10?0x4e:0x2f;a.cliffParts[key(xx,p.y+3)]=xx===x?0x39:xx===x+10?0x3b:0x3a;}
  for(const yy of [p.y+2,p.y+3])put(a,p.x,yy,'stairs');put(a,p.x-1,p.y+2,'cliff');a.cliffParts[key(p.x-1,p.y+2)]=0x48;a.cliffParts[key(p.x+1,p.y+2)]=0x49;
  for(let yy=p.y+1;yy<=p.y+5;yy++)if(!['stairs'].includes(a.tiles[yy][p.x]))put(a,p.x,yy,'path');
  a.terraces.push({id:p.id,x,y,w:11,h:9,stairX:p.x,faceY:p.y+2,apron:anchor(p)});
 }
 // Clearings can leave one-cell water notches at the coastline. Resolve the
 // material mask before routing; never draw two opposing banks into one cell.
 let changed=true;while(changed){changed=false;const fill=[];for(let y=1;y<HEIGHT-1;y++)for(let x=1;x<WIDTH-1;x++)if(a.water[y][x]&&((!a.water[y-1][x]&&!a.water[y+1][x])||(!a.water[y][x-1]&&!a.water[y][x+1])))fill.push([x,y]);for(const [x,y]of fill){a.water[y][x]=false;put(a,x,y,'grass');changed=true;}}
 // Reserve complete assemblies before pathfinding, including future solid props.
 const blocked=new Set();
 for(const o of a.objects)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)blocked.add(key(x,y));
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  if(shrines.some(v=>Math.abs(x-v.x)<=5&&y>=v.y-5&&y<=v.y+3)||towns.some(v=>(Math.abs(x-v.x)<=6&&y>=v.y-5&&y<v.y)||(x===v.x&&y===v.y)||(x===v.x-1&&y===v.y+2)||(x===v.x+4&&y===v.y+3)||(x===v.x+5&&y===v.y+1)))blocked.add(key(x,y));
 }
 w.routes=buildRoutes(a,w.landmarks,anchor,blocked,rng(seed+':roads'));
 for(const route of w.routes)for(const [x,y]of route.points)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)reserved.add(key(x+dx,y+dy));
 for(const p of towns){
  // A plaza, two different roofs, a yard and a well form a settlement assembly.
  for(let y=p.y-1;y<=p.y+1;y++)for(let x=p.x-2;x<=p.x+2;x++)put(a,x,y,'paving');
  for(let house=0;house<2;house++){
   const stagger=house&&r()<.5;const x=p.x+(house?(stagger?2:0):-5),y=p.y-(stagger?3:5),areaId=`house-${p.index}-${house}`;
   const h=room(areaId,house?'bell':'stone','house');h.name=`${p.name} · ${house?'Mapmaker':'Wayside Inn'}`;h.contract=house?'A quiet interior with local route advice and a keepsake.':'A place to rest, hear about the nearby shrine, and return to familiar ground.';
   object(h,'bed',2,2,{w:1,h:2});object(h,'rug',4,2,{w:3,h:3,solid:false});object(h,'table',6,3);object(h,'keeper',5,2,{village:p.index,shrine:p.nearbyShrine,house});object(h,'chest',2,5,{optional:true});object(h,'urn',7,5);
   h.outside={x:x+1,y:y+3};put(h,5,7,'door');h.links.push({x:5,y:7,to:'world',spawn:[x+1,y+3],dir:'down'});w.areas[areaId]=h;
   object(a,'house',x,y,{w:3,h:3,roof:house?'blue':'red',label:house?'MAPS':'INN',to:areaId,doorX:x+1,doorY:y+2});
   for(let yy=y;yy<y+3;yy++)for(let xx=x;xx<x+3;xx++)put(a,xx,yy,'foundation');
   for(let yy=y+3;yy<=p.y;yy++)put(a,x+1,yy,'path');
  }
  object(a,'well',p.x+4,p.y+3);object(a,'keeper',p.x-1,p.y+2,{village:p.index,shrine:p.nearbyShrine});object(a,'sign',p.x+5,p.y+1,{text:`${p.name}. Follow the ochre roads to the three shrines. Your atlas marks the villages and shrine entrances.`});
  object(a,'bell',p.x,p.y,{home:p.index===0});
  for(let n=0;n<3;n++)object(a,'flowers',p.x+3+n,p.y-4,{solid:false});
 }
 const themes=shrines.map(p=>({forest:'root',wetland:'water',desert:'bell'}[p.biome]));
 for(const p of shrines){
  const d=makeDungeon(p.index,seed,themes[p.index],p.name);d.outside={x:p.x,y:p.y+1};w.dungeons.push(d);
  for(const room of d.areas)w.areas[room.id]=room;
  const entry=d.areas[0];put(entry,5,7,'door');entry.links.push({x:5,y:7,to:'world',spawn:[p.x,p.y+1],dir:'down'});
  // Don't let the first route use the outside doorway too.
  // Starting map node is on the bottom edge, so its first neighbor cannot be down.
  object(a,'shrine',p.x-1,p.y-3,{w:3,h:4,theme:d.theme,to:entry.id,doorX:p.x,doorY:p.y});
  for(let y=p.y-3;y<=p.y;y++)for(let x=p.x-1;x<=p.x+1;x++)put(a,x,y,'foundation');
  put(a,p.x,p.y+1,'path');object(a,'sign',p.x+3,p.y+1,{text:`${p.name}. Two rooms ask for light and balance. A shrine relic waits beyond. Your lantern works on braziers; push stones by walking into them.`});
 }
 // Fork signs refer to real destinations and sit on the shoulder of a junction.
 let signs=0;for(let yy=4;yy<HEIGHT-4&&signs<6;yy++)for(let xx=4;xx<WIDTH-4&&signs<6;xx++){
  if(a.tiles[yy][xx]!=='path'||Object.values(DIRS).filter(([dx,dy])=>['path','bridge','paving'].includes(a.tiles[yy+dy]?.[xx+dx])).length<3)continue;
  if(a.objects.some(o=>Math.abs(o.x-xx)+Math.abs(o.y-yy)<5))continue;
  for(const [dx,dy]of [[-1,-1],[1,-1],[-1,1],[1,1]]){const sx=xx+dx,sy=yy+dy;if(!['grass','meadow'].includes(a.tiles[sy]?.[sx]))continue;
   const near=[...w.landmarks].sort((l,r)=>distance(l,{x:xx,y:yy})-distance(r,{x:xx,y:yy})).slice(0,2),direction=p=>(p.y<yy-3?'north':p.y>yy+3?'south':'')+(p.x<xx-3?'west':p.x>xx+3?'east':'');
   object(a,'sign',sx,sy,{text:near.map(p=>p.name+' lies '+(direction(p)||'nearby')+'.').join(' ')+' Mark your destination on the atlas.',waypost:true});reserved.add(key(sx,sy));signs++;break;
  }
 }
 // Ground variation belongs to regions and edges, not independent tile noise.
 // The worn paths remain clear; gardens cluster near homes and woodland margins.
 const surface=rng(seed+':surface'),roadShoulder=new Set();
 for(const route of w.routes)for(const [px,py]of route.points)for(const [dx,dy]of [[0,0],...Object.values(DIRS)])roadShoulder.add(key(px+dx,py+dy));
 for(let n=0;n<plan.spec.fieldCount;n++){const cx=3+Math.floor(surface()*(WIDTH-6)),cy=3+Math.floor(surface()*(HEIGHT-6)),rx=2+Math.floor(surface()*3),ry=1+Math.floor(surface()*3),kind=n%4===0?'tallgrass':'lush';
  for(let yy=cy-ry;yy<=cy+ry;yy++)for(let xx=cx-rx;xx<=cx+rx;xx++)if(['grass','meadow'].includes(a.tiles[yy]?.[xx])&&!roadShoulder.has(key(xx,yy))&&((xx-cx)**2/(rx*rx)+(yy-cy)**2/(ry*ry)<1.2))put(a,xx,yy,kind);
 }
 for(const p of towns){for(let yy=p.y-4;yy<=p.y-2;yy++)for(let xx=p.x+3;xx<=p.x+5;xx++)if(['grass','meadow','lush'].includes(a.tiles[yy]?.[xx]))put(a,xx,yy,'tallgrass');}
 seedHabitats(w,reserved);
 // Canopies are 2×2 assemblies; their placement is clustered and avoids reserved routes.
 for(let y=3;y<HEIGHT-4;y+=2)for(let x=3+(Math.floor(y/2)%2);x<WIDTH-4;x+=2){const density=BIOMES[biomeAt(a,x,y)].density;
  if(r()>density||Math.sin(x*.21+phase)+Math.cos(y*.18-phase)<-1.05)continue;
  const cells=[[x,y],[x+1,y],[x,y+1],[x+1,y+1]];
  if(cells.every(([xx,yy])=>!reserved.has(key(xx,yy))&&['grass','meadow','lush','tallgrass'].includes(a.tiles[yy][xx]))){object(a,'tree',x,y,{w:2,h:2,tint:config.mood==='autumn'?'gold':((x+y)%7===0?'teal':'green')});for(const [xx,yy]of cells)reserved.add(key(xx,yy));}
 }
 for(const tree of a.objects.filter(o=>o.type==='tree'))for(let yy=tree.y;yy<tree.y+2;yy++)for(let xx=tree.x;xx<tree.x+2;xx++)if(['lush','tallgrass','meadow'].includes(a.tiles[yy]?.[xx]))put(a,xx,yy,'grass');
 // Clipping a field around buildings and trees can leave misleading lone tufts.
 const fieldsSeen=new Set();for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){const kind=a.tiles[y][x],k=key(x,y);if(!['lush','tallgrass'].includes(kind)||fieldsSeen.has(k))continue;const cells=[[x,y]];fieldsSeen.add(k);for(let i=0;i<cells.length;i++){const [xx,yy]=cells[i];for(const [dx,dy]of Object.values(DIRS)){const nx=xx+dx,ny=yy+dy,nk=key(nx,ny);if(a.tiles[ny]?.[nx]===kind&&!fieldsSeen.has(nk)){fieldsSeen.add(nk);cells.push([nx,ny]);}}}if(cells.length<(kind==='lush'?4:3))for(const [xx,yy]of cells)put(a,xx,yy,'grass');}
 for(let n=0;n<65;n++){const x=3+pick(WIDTH-6),y=3+pick(HEIGHT-6);if(!reserved.has(key(x,y))&&['grass','meadow','lush','tallgrass'].includes(a.tiles[y][x])){object(a,n%5===0?'moth':'flowers',x,y,{solid:false});reserved.add(key(x,y));}}
 for(const p of towns)object(a,'cat',p.x-3,p.y+3,{solid:false});
 w.start={x:towns[0].x,y:towns[0].y-1};w.home=towns[0];finishBiomes(w);
 return w;
}

// Validate relationships in the assembled collision world, not only by
// straight-line distance. A nearby objective across a river can be a long walk.
export function generate(seed='lantern-valley',preset='lantern'){
 for(let attempt=0;attempt<256;){
  const w=assembleWorld(seed,preset,attempt),a=w.areas.world;
  const blocked=a.tiles.map(row=>row.map(t=>['water','shallows','cliff','foundation','wall'].includes(t)));
  for(const o of a.objects)if(o.solid!==false)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)blocked[y][x]=true;
  const distances=a.tiles.map(row=>row.map(()=>-1)),q=[[w.start.x,w.start.y]];distances[w.start.y][w.start.x]=0;
  for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy]of Object.values(DIRS)){const xx=x+dx,yy=y+dy;if(blocked[yy]?.[xx]===false&&distances[yy][xx]<0){distances[yy][xx]=distances[y][x]+1;q.push([xx,yy]);}}}
  const shrine=w.landmarks.filter(p=>p.kind==='shrine'),walk=shrine.map(p=>distances[p.y+1][p.x]);
  const entries=a.objects.filter(o=>o.to).every(o=>distances[o.doorY+1][o.doorX]>=0);
  if(entries&&w.habitats.length===3&&walk[0]<=65&&walk[2]>=walk[0]+8){w.spec.shrineWalkDistances=walk;seedEncounters(w);return w;}
  attempt=w.spec.attempt+1;
 }
 throw Error('No world satisfied the playable placement relationships for this seed');
}

export function occupants(area,x,y){return area.objects.filter(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);}
export function baseWalkable(area,x,y){const t=area.tiles[y]?.[x];return !!t&&!['water','shallows','wall','cliff','foundation'].includes(t)&&!occupants(area,x,y).some(o=>o.solid!==false&&!['socket','inlay','rug','stone'].includes(o.type));}

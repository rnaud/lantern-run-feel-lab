// A compact mission graph is embedded before terrain or decoration is chosen.
import {rng,hash} from '../world/seed.mjs';
export const VERSION='region-1',W=40,H=32,DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const shuffle=(a,r)=>a.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
const neighbors=id=>[id%4? id-1:-1,id%4<3?id+1:-1,id>=4?id-4:-1,id<12?id+4:-1].filter(n=>n>=0);
const pair=(a,b)=>[a,b].sort((a,b)=>a-b).join('-');
function distances(edges,start){const d=Array(16).fill(-1),prev=Array(16).fill(-1),q=[start];d[start]=0;for(const n of q)for(const e of edges){const p=e.a===n?e.b:e.b===n?e.a:-1;if(p>=0&&d[p]<0){d[p]=d[n]+1;prev[p]=n;q.push(p);}}return {d,prev};}
export function generate(seed='lantern-valley'){
 seed=String(seed).trim().slice(0,48)||'lantern-valley';const r=rng(seed+':mission'),home=[0,3,12,15][Math.floor(r()*4)];
 let edges=[],survey,candidates=[];
 for(let attempt=0;attempt<128;attempt++){edges=[];const seen=new Set([home]);while(seen.size<16){const frontier=[...seen].flatMap(a=>neighbors(a).filter(b=>!seen.has(b)).map(b=>({a,b})));const e=frontier[Math.floor(r()*frontier.length)];edges.push({...e,kind:'trail'});seen.add(e.b);}survey=distances(edges,home);candidates=Array.from({length:16},(_,id)=>id).filter(id=>survey.d[id]-(Math.abs(id%4-home%4)+Math.abs(Math.floor(id/4)-Math.floor(home/4)))>=4);if(candidates.length)break;}
 if(!candidates.length)throw Error('No useful return loop found');
 const {d,prev}=survey,summit=candidates.sort((a,b)=>d[b]-d[a])[0],path=[];for(let n=summit;n>=0;n=prev[n])path.unshift(n);
 const ability=path[Math.max(1,Math.floor((path.length-1)/2))],gateTo=path[path.indexOf(ability)+1];edges.find(e=>pair(e.a,e.b)===pair(ability,gateTo)).kind='gap';
 const leaves=Array.from({length:16},(_,n)=>n).filter(n=>n!==home&&n!==summit&&n!==ability&&edges.filter(e=>e.a===n||e.b===n).length===1&&!path.includes(n));const secret=leaves.sort((a,b)=>d[b]-d[a])[0];
 if(secret!==undefined)edges.find(e=>e.a===secret||e.b===secret).kind='gap';
 const extras=shuffle(Array.from({length:16},(_,a)=>neighbors(a).filter(b=>b>a&&!edges.some(e=>pair(e.a,e.b)===pair(a,b))).map(b=>({a,b}))).flat(),r).sort((a,b)=>distances([...edges,a],home).d[summit]-distances([...edges,b],home).d[summit]||distances(edges,b.a).d[b.b]-distances(edges,a.a).d[a.b]);
 let chosen=[],best=d[summit];
 for(let i=0;i<extras.length;i++)for(let j=i+1;j<extras.length;j++)for(let k=j;k<extras.length;k++){const bundle=k===j?[extras[i],extras[j]]:[extras[i],extras[j],extras[k]],distance=distances([...edges,...bundle],home).d[summit];if(distance<best){best=distance;chosen=bundle;}}
 if(!chosen.length)throw Error('No shorter return route found');
 for(const e of chosen)edges.push({...e,kind:'shortcut'});
 const biomeOrder=shuffle(['forest','wetland','desert','coast'],r),anchors=shuffle([0,3,12,15],r),cells=Array.from({length:16},(_,id)=>({id,cx:id%4,cy:Math.floor(id/4),x:(id%4)*10+5,y:Math.floor(id/4)*8+5,biome:biomeOrder[anchors.map(n=>Math.hypot(id%4-n%4,Math.floor(id/4)-Math.floor(n/4))).indexOf(Math.min(...anchors.map(n=>Math.hypot(id%4-n%4,Math.floor(id/4)-Math.floor(n/4)))))],role:'passage'}));
 cells[home].role='village';cells[home].biome='meadow';cells[ability].role='feather';cells[ability].biome='forest';cells[summit].role='summit';if(secret!==undefined)cells[secret].role='secret';
 const free=shuffle(cells.filter(c=>c.role==='passage'),r);for(const [i,c]of free.entries())c.role=['clearing','crossing','overlook','garden','fork','rest'][i%6];
 const a={id:'world',role:'overworld',name:'The Folded Vale',w:W,h:H,theme:'garden',tiles:Array.from({length:H},()=>Array(W).fill('wall')),objects:[],links:[],biomes:Array.from({length:H},()=>Array(W).fill('forest')),regions:Array.from({length:H},()=>Array(W).fill(-1)),cliffParts:{},bridgeAxis:{}};
 const w={version:VERSION,seed,preset:'compact',w:W,h:H,areas:{world:a},cells,edges,homeCell:home,abilityCell:ability,summitCell:summit,secretCell:secret,path,dungeons:[],habitats:[],regions:[],landmarks:[],encounters:[],safeZones:[],spec:{phase:r()*6.28,name:'The Folded Vale'},start:{x:cells[home].x,y:cells[home].y},home:{x:cells[home].x,y:cells[home].y-1}};
 const put=(x,y,t)=>{if(x>0&&y>0&&x<W-1&&y<H-1)a.tiles[y][x]=t;};
 const obj=(type,x,y,props={})=>{const o={id:'o'+a.objects.length,type,x,y,w:1,h:1,...props};a.objects.push(o);return o;};
 for(const c of cells){const ox=c.cx*10,oy=c.cy*8;for(let y=oy;y<oy+8;y++)for(let x=ox;x<ox+10;x++)a.biomes[y][x]=c.biome;
  c.left=ox+1+Math.floor(r()*2);c.right=ox+8;c.top=oy+1;c.bottom=oy+6;c.name={village:'Hearthside',feather:'The Wind Garden',summit:'High Bell Shrine',secret:'The Hidden Orchard',clearing:'Arrow Glade',crossing:'Reed Crossing',overlook:'Stone Lookout',garden:'Fern Hollow',fork:'Three Ways',rest:'The Quiet Bank',passage:'Old Trail'}[c.role];
  // Contiguous tree/water masses define curved clearings, not masonry screen boxes.
  if(c.biome==='wetland'||c.biome==='coast')for(let y=oy;y<oy+8;y++)for(let x=ox;x<ox+10;x++)put(x,y,'water');
  for(let y=c.top;y<=c.bottom;y++)for(let x=c.left;x<=c.right;x++)if(!((x===c.left||x===c.right)&&(y===c.top||y===c.bottom)&&r()<.75))put(x,y,['desert','coast'].includes(c.biome)?'sand':r()<.35?'lush':'grass');
  for(let x=c.left;x<=c.right;x++)put(x,c.y,'grass');for(let y=c.top;y<=c.bottom;y++)put(c.x,y,'grass');
  if(c.role==='garden'&&!['desert','coast'].includes(c.biome))for(let y=c.top+1;y<c.bottom;y++)for(let x=c.left+1;x<c.right;x++)if(x!==c.x)put(x,y,'tallgrass');
 }
 // Shared edge contracts: both screens agree on the same two-cell opening.
 for(const e of edges){const p=cells[e.a],q=cells[e.b],horizontal=p.cy===q.cy,offset=horizontal?([p.role,q.role].some(role=>['village','summit'].includes(role))?5:3+Math.floor(r()*2)):4+Math.floor(r()*2),points=[];
  const line=(x1,y1,x2,y2)=>{const dx=Math.sign(x2-x1),dy=Math.sign(y2-y1);for(let x=x1,y=y1;;x+=dx,y+=dy){for(let k=0;k<2;k++){const xx=x+(dy?k:0),yy=y+(dx?k:0);if(!k||a.tiles[yy]?.[xx]!=='path')put(xx,yy,k?'grass':'path');points.push([xx,yy]);}if(x===x2&&y===y2)break;}};
  if(horizontal){const yy=p.cy*8+offset;line(p.x,p.y,p.x,yy);line(p.x,yy,q.x,yy);line(q.x,yy,q.x,q.y);e.cross={x:Math.max(p.cx,q.cx)*10,y:yy,axis:'x'};}
  else{const xx=p.cx*10+offset;line(p.x,p.y,xx,p.y);line(xx,p.y,xx,q.y);line(xx,q.y,q.x,q.y);e.cross={x:xx,y:Math.max(p.cy,q.cy)*8,axis:'y'};}
  e.points=points;e.id=pair(e.a,e.b);
  const {x,y,axis}=e.cross;if(e.kind!=='trail'){for(let k=0;k<2;k++)put(x+(axis==='y'?k:0),y+(axis==='x'?k:0),'pit');}
  else if([p.biome,q.biome].includes('wetland')){for(let k=0;k<2;k++){put(x+(axis==='y'?k:0),y+(axis==='x'?k:0),'bridge');a.bridgeAxis[(x+(axis==='y'?k:0))+','+(y+(axis==='x'?k:0))]=axis==='y'?'vertical':'horizontal';}e.kind='bridge';}
 }
 // Buildings occupy one side of a clearing; their approach remains separate from through-travel.
 for(const c of [cells[home],cells[summit]]){const x=c.cx*10+1,y=c.cy*8+1,isHome=c.id===home,id=isHome?'inn':'shrine';
  const o=obj(isHome?'house':'shrine',x,y,{w:3,h:isHome?3:4,to:id,doorX:x+1,doorY:y+(isHome?2:3),roof:'blue',theme:'root',label:'INN'});
  for(let yy=y;yy<y+o.h;yy++)for(let xx=x;xx<x+3;xx++)put(xx,yy,'foundation');for(let xx=x+1;xx<=c.x;xx++)put(xx,c.y,'paving');put(x+1,o.doorY+1,'paving');
  w.landmarks.push({id,kind:isHome?'village':'shrine',x:x+1,y:o.doorY,name:c.name});w.safeZones.push({x:x,y:y,w:4,h:6});
  const room={id,role:isHome?'house':'stone',name:isHome?'Hearthside Inn':'High Bell Shrine',theme:'root',w:10,h:8,tiles:Array.from({length:8},(_,yy)=>Array.from({length:10},(_,xx)=>!xx||xx===9||!yy||yy===7?'wall':'floor')),objects:[],links:[],outside:{x:x+1,y:o.doorY+1}};
  room.tiles[7][5]='door';room.links=[{x:5,y:7,dir:'down',to:'world',spawn:[x+1,o.doorY+1]}];
  if(isHome)room.objects=[{id:'bed',type:'bed',x:2,y:2,w:1,h:2},{id:'innkeeper',type:'keeper',x:7,y:2,w:1,h:1}];
  else {room.objects=[{id:'counterweight',type:'stone',x:4,y:4,w:1,h:1},{id:'socket',type:'socket',x:6,y:4,w:1,h:1,solid:false},{id:'relic',type:'seal',x:5,y:2,w:1,h:1,seal:0}];room.stone={id:'counterweight',x:4,y:4};}
  w.areas[id]=room;
 }
 // The shrine's landform has a complete face and two-tile stair connection.
 const peak=cells[summit];for(let x=peak.cx*10+1;x<=peak.cx*10+8;x++){const y=peak.cy*8+6;put(x,y,[peak.x,peak.x+1].includes(x)?'stairs':'cliff');a.cliffParts[x+','+y]=x===peak.cx*10+1?0x2e:x===peak.cx*10+8?0x4e:0x2f;}
 const feather=cells[ability];w.feather=obj('chest',feather.cx*10+2,feather.cy*8+2,{reward:'feather'});put(w.feather.x,w.feather.y,'grass');put(w.feather.x,w.feather.y+1,'grass');for(let x=w.feather.x;x<=feather.x;x++)put(x,w.feather.y+1,'grass');
 obj('sign',feather.x+2,feather.y-2,{text:'The Wind Garden holds a feather. Open its chest with A. C jumps a gap; keep a direction held.'});
 if(secret!==undefined){const c=cells[secret];w.secret=obj('chest',c.x-2,c.y-2,{reward:'heart'});put(w.secret.x,w.secret.y,'grass');put(w.secret.x,w.secret.y+1,'grass');}
 w.bell=obj('bell',cells[home].x+2,cells[home].y,{home:true});put(w.bell.x,w.bell.y,'paving');obj('keeper',cells[home].x+2,cells[home].y-2,{text:'Find the feather in the Wind Garden, jump to High Bell Shrine, then bring its relic to our bell. The atlas marks each place.'});
 // Encounters own an arena, a readable entry, a firing lane, cover and a bypass.
 for(const c of cells.filter(c=>['clearing','crossing','fork'].includes(c.role))){const x=c.cx*10+7,y=c.cy*8+2;put(x,y,'grass');put(x-1,y,'grass');put(x,y+1,'grass');const cover={x:c.cx*10+3,y:c.cy*8+2};put(cover.x,cover.y,'grass');obj('rock',cover.x,cover.y,{cover:true});
  w.encounters.push({id:'encounter-'+c.id,x,y,kind:c.role==='crossing'?'octorok':'moblin',seed:hash(seed+':enemy:'+c.id),arena:{x:c.cx*10+1,y:c.cy*8+1,w:8,h:6},role:c.role==='clearing'?'sentry':'patrol',entry:{x:c.x,y:c.y},cover,bypass:{x:c.x,y:c.y+1},intent:c.role==='clearing'?'Read the warning; use the rock or the lower lane to approach.':'Cross the clearing while the patrol pauses; the wide lower lane stays open.'});
 }
 const reserved=new Set(edges.flatMap(e=>e.points.map(([x,y])=>x+','+y)));
 for(const c of cells){const ox=c.cx*10,oy=c.cy*8;
  const roomFor=(x,y,size=1)=>{if(w.encounters.some(e=>Math.abs(e.x-x)<size+1&&Math.abs(e.y-y)<size+1))return false;for(let yy=y;yy<y+size;yy++)for(let xx=x;xx<x+size;xx++)if(reserved.has(xx+','+yy)||!['grass','lush','sand','tallgrass'].includes(a.tiles[yy]?.[xx])||a.objects.some(o=>xx>=o.x-1&&xx<o.x+o.w+1&&yy>=o.y-1&&yy<o.y+o.h+1))return false;return true;};
  let trees=0;for(const [x,y]of shuffle([[ox+2,oy+1],[ox+6,oy+1],[ox+2,oy+4],[ox+6,oy+4]],r)){if(roomFor(x,y,2)&&trees<(c.biome==='forest'?2:1)){obj('tree',x,y,{w:2,h:2,biome:c.biome});trees++;}}
  for(let y=oy+1;y<oy+7;y++)for(let x=ox+1;x<ox+9;x++)if(roomFor(x,y)&&!['desert','coast'].includes(c.biome)&&Math.hypot(x-(ox+2),y-(oy+4))<2.2)put(x,y,'tallgrass');
  if(c.role==='rest'&&roomFor(ox+2,oy+2))obj('well',ox+2,oy+2);
  if(c.role==='garden')for(const [x,y]of [[ox+2,oy+2],[ox+7,oy+2]])if(roomFor(x,y))obj('flowers',x,y,{solid:false});
 }
 // Reapply only owned route centerlines. Side-lane grass and later decoration
 // must never erase a road junction. Buildings, gaps and terrace stairs win.
 w.routes=edges.map(e=>({id:e.id,cells:e.points.filter((_,i)=>i%2===0)}));
 for(const route of w.routes)for(const [x,y]of route.cells)if(['grass','lush','sand','tallgrass'].includes(a.tiles[y]?.[x])&&!a.objects.some(o=>o.solid!==false&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h))put(x,y,'path');
 // Cuttable plants are real objects on passable ground. Structural boundaries
 // use trees/rocks, so clearing vegetation cannot bypass a progression gate.
 for(const c of cells.filter(c=>!['desert','coast'].includes(c.biome))){let count=0;
  for(const [dx,dy]of [[3,3],[7,4],[2,5],[7,2],[3,1],[6,1]]){const x=c.cx*10+dx,y=c.cy*8+dy;
   if(count===2)break;if(reserved.has(x+','+y)||x===c.x||y===c.y||!['grass','lush','tallgrass'].includes(a.tiles[y]?.[x]))continue;
   if(a.objects.some(o=>x>=o.x-1&&x<o.x+o.w+1&&y>=o.y-1&&y<o.y+o.h+1)||w.encounters.some(e=>Math.hypot(e.x-x,e.y-y)<2))continue;
   obj('bush',x,y,{id:'bush-'+x+','+y,cuttable:true});count++;
  }
 }
 // A road fragment must belong to a route and have a continuation or purpose.
 // Remove only unsupported single paving/path cells; never a bridge or gate.
 const road=t=>['path','paving','bridge','pit','stairs'].includes(t);
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(['path','paving'].includes(a.tiles[y][x])&&![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>road(a.tiles[y+dy][x+dx]))&&!a.objects.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)<=1))put(x,y,['desert','coast'].includes(a.biomes[y][x])?'sand':'grass');
 a.water=a.tiles.map(row=>row.map(t=>t==='water'));w.signature=edges.map(e=>e.id+':'+e.kind).sort().join('|');return w;
}

import {rng,hash} from './seed.mjs?v=combat-5';
export const BIOMES={
 meadow:{name:'Meadow',color:'#8dbb54',density:.36,description:'Open grass, village gardens and easy roads.'},
 forest:{name:'Mosswood',color:'#39754d',density:.96,description:'Close woodland, cuttable undergrowth and quiet clearings.'},
 wetland:{name:'Reedwater',color:'#559895',density:.42,description:'Reed beds and flooded gardens. Wading gear opens the shallows.'},
 desert:{name:'Sunworn Sands',color:'#d9b06d',density:.04,description:'Dunes, exposed rock and dry springs waiting for water.'},
 coast:{name:'Coastal strand',color:'#e4ce8d',density:.08,description:'Sandy margins where land meets deep water.'}
};
export const biomeAt=(a,x,y)=>a.biomes?.[Math.floor(y)]?.[Math.floor(x)]||'meadow';
export const regionAt=(a,x,y)=>a.regions?.[Math.floor(y)]?.[Math.floor(x)]??-1;
export const isRestored=(a,s,x,y)=>s.seals.includes(regionAt(a,x,y));
export function livingTile(a,s,x,y){
 const t=a.tiles[y]?.[x];if(s.cut?.includes(`${a.id}:${x},${y}`)&&t==='tallgrass')return 'grass';
 if(a.id!=='world')return t;
 if(t==='shallows'&&isRestored(a,s,x,y))return 'meadow';
 if(t==='drybed'&&isRestored(a,s,x,y))return 'spring';
 if(t==='glade'&&isRestored(a,s,x,y))return 'bloom';
 return t;
}
export function seedBiomes(w){
 const a=w.areas.world,r=rng(w.seed+':biomes'),shrines=w.landmarks.filter(p=>p.kind==='shrine'),ordered=[...shrines].sort((p,q)=>p.shore-q.shore||p.index-q.index);
 ordered[0].biome='wetland';ordered[1].biome='forest';ordered[2].biome='desert';
 w.regions=shrines.map(p=>({id:p.index,kind:p.biome,name:BIOMES[p.biome].name,x:p.x,y:p.y,shrine:p.id,restoration:{forest:'The glades bloom and the woodland waystone wakes.',wetland:'Floodwater recedes, opening the reed gardens. The waystone wakes.',desert:'The dry springs fill. Flowers return and the waystone wakes.'}[p.biome]}));
 const home=w.landmarks[0],phase=r()*Math.PI*2;
 a.biomes=[];a.regions=[];
 for(let y=0;y<a.h;y++){a.biomes[y]=[];a.regions[y]=[];for(let x=0;x<a.w;x++){
  const xx=x+Math.sin(y*.14+phase)*2,yy=y+Math.cos(x*.12-phase)*2;
  const nearest=w.regions.map(p=>({...p,d:Math.hypot(xx-p.x,yy-p.y)})).sort((p,q)=>p.d-q.d)[0];
  const homeDistance=Math.hypot(xx-home.x,yy-home.y)*.9;
  let kind=nearest.d<homeDistance+2?nearest.kind:'meadow';
  // A shore band follows the actual water mask; no tile-by-tile biome noise.
  if(nearest.d>8&&a.tiles[y][x]!=='water'&&[[3,0],[-3,0],[0,3],[0,-3]].some(([dx,dy])=>a.tiles[y+dy]?.[x+dx]==='water'))kind='coast';
  a.biomes[y][x]=kind;a.regions[y][x]=nearest.id;
 }}
 for(const p of w.landmarks)if(p.kind==='village')p.biome=biomeAt(a,p.x,p.y);
}
export function seedHabitats(w,reserved){
 const a=w.areas.world,ground=new Set(['grass','meadow','lush','tallgrass']),used=[],r=rng(w.seed+':habitats');w.habitats=[];
 const road=w.routes.flatMap(route=>route.points),distanceToRoad=(x,y)=>Math.min(...road.map(([xx,yy])=>Math.abs(x-xx)+Math.abs(y-yy)));
 const add=(type,x,y,extra={})=>{const o={id:`world:${type}:${a.objects.length}`,type,x,y,w:1,h:1,...extra};a.objects.push(o);return o;};
 for(const region of w.regions){
  const candidates=[];
  for(let y=4;y<a.h-7;y++)for(let x=4;x<a.w-7;x++){
   if(regionAt(a,x+1,y+1)!==region.id||biomeAt(a,x+1,y+1)!==region.kind)continue;
   let clear=true;for(let yy=y-1;yy<=y+3&&clear;yy++)for(let xx=x-1;xx<=x+3;xx++)if(!ground.has(a.tiles[yy][xx])||reserved.has(`${xx},${yy}`)||a.objects.some(o=>o.solid!==false&&xx>=o.x&&xx<o.x+o.w&&yy>=o.y&&yy<o.y+o.h)){clear=false;break;}
   if(clear)candidates.push({x,y,score:Math.abs(x-region.x)+Math.abs(y-region.y)+distanceToRoad(x,y)*2+r()*6});
  }
  candidates.sort((p,q)=>p.score-q.score);
  for(const p of candidates){if(used.some(q=>Math.abs(q.x-p.x)+Math.abs(q.y-p.y)<12))continue;
   const {x,y}=p,type={forest:'glade',wetland:'shallows',desert:'drybed'}[region.kind];
   for(let yy=y;yy<y+3;yy++)for(let xx=x;xx<x+3;xx++){a.tiles[yy][xx]=type;a.regions[yy][xx]=region.id;a.biomes[yy][xx]=region.kind;}
   a.tiles[y+1][x+1]=region.kind==='desert'?'sand':'grass';
   const chest=add('chest',x+1,y+1,{optional:true,reward:'homeward',charges:2,habitat:region.id});
   add('sign',x-1,y+2,{text:{forest:'A sleeping glade. The woodland shrine brings back its flowers. A homeward seed waits in the chest.',wetland:'Flooded garden. Reed sandals let you wade to the chest. Restoring the water shrine also drains this garden.',desert:'A dry spring. Restore the sand shrine to bring back its water. The chest holds homeward seeds.'}[region.kind]});
   // Reserve a walking ring and a connection to a road before planting trees.
   for(let yy=y-1;yy<=y+3;yy++)for(let xx=x-1;xx<=x+3;xx++)reserved.add(`${xx},${yy}`);
   const goal=new Set(road.map(p=>p.join(','))),q=[[x-1,y+1]],seen=new Set(q.map(p=>p.join(','))),prev=new Map();let end;
   for(let i=0;i<q.length;i++){const [xx,yy]=q[i],k=`${xx},${yy}`;if(goal.has(k)){end=k;break;}for(const [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){const nx=xx+dx,ny=yy+dy,nk=`${nx},${ny}`;if(seen.has(nk)||!['grass','meadow','lush','tallgrass','path','paving','bridge'].includes(a.tiles[ny]?.[nx])||a.objects.some(o=>o.solid!==false&&nx>=o.x&&nx<o.x+o.w&&ny>=o.y&&ny<o.y+o.h))continue;seen.add(nk);prev.set(nk,k);q.push([nx,ny]);}}
   while(end){reserved.add(end);end=prev.get(end);}
   w.habitats.push({region:region.id,kind:region.kind,x,y,w:3,h:3,chest:chest.id});used.push(p);break;
  }
 }
}
export function finishBiomes(w){
 const a=w.areas.world;
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(['grass','meadow','lush','tallgrass'].includes(a.tiles[y][x])&&['desert','coast'].includes(biomeAt(a,x,y)))a.tiles[y][x]='sand';
 for(const o of a.objects){o.biome=biomeAt(a,o.x,o.y);o.region=regionAt(a,o.x,o.y);if(o.type==='tree'&&!o.terrace&&['desert','coast'].includes(o.biome)){o.type='rock';o.w=1;o.h=1;}if(['cat','moth'].includes(o.type))o.wildlife=true;}
 for(const p of w.landmarks.filter(p=>p.kind==='shrine')){
  const village=w.landmarks.filter(v=>v.kind==='village').sort((a,b)=>(Math.abs(a.x-p.x)+Math.abs(a.y-p.y))-(Math.abs(b.x-p.x)+Math.abs(b.y-p.y)))[0];
  a.objects.push({id:`world:waystone:${p.index}`,type:'waystone',x:p.x+3,y:p.y+4,w:1,h:1,solid:false,shrine:p.index,destination:village.id,region:p.index});
 }
 for(const area of Object.values(w.areas))for(const o of area.objects)if(o.type==='chest'&&!o.reward)o.reward=area.role==='house'?(area.id.endsWith('-0')?'boots':'homeward'):area.role==='crossing'?'waders':'homeward';
 // Visible, harmless flowers return throughout restored regions, not just at a marker.
 a.blooms=a.tiles.flatMap((row,y)=>row.flatMap((t,x)=>['grass','meadow','lush','glade','drybed'].includes(t)&&hash(w.seed+':bloom:'+x+','+y)%29===0?[{x,y,region:regionAt(a,x,y)}]:[]));
}

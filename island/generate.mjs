import {installResidents} from './residents.mjs?v=world16-1';
import {buildDestinations,composeEncounters} from './destinations.mjs?v=world16-1';
import {installVault} from './vault.mjs?v=world16-1';
import {encounterKind,byId} from './monsters.mjs?v=world16-1';
import {REWARD_ITEMS} from './equipment.mjs?v=world16-1';
import {connectDrainage} from './drainage.mjs?v=world16-1';
import {rng,hash} from '../world/seed.mjs';
import {BIOMES,BANDS,INTERIORS,BARREN} from './biomes.mjs?v=world16-1';
export const VERSION='island-1',COLS=16,ROWS=16,W=COLS*10,H=ROWS*8,DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const shuffle=(a,r)=>a.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
const key=(x,y)=>x+','+y;
export function generate(seed='lantern-valley',{layout=2}={}){
 const legacy=layout===1,COLS=legacy?12:16,ROWS=legacy?8:16,W=COLS*10,H=ROWS*8,bandHeight=H/BANDS.length;
 seed=String(seed).trim().slice(0,48)||'lantern-valley';const r=rng(seed+':geography'),phase=r()*6.28;
 const a={id:'world',role:'overworld',name:'The Manyfold Isle',w:W,h:H,theme:'garden',tiles:Array.from({length:H},()=>Array(W).fill('grass')),biomes:Array.from({length:H},()=>Array(W).fill('prairie')),regions:Array.from({length:H},()=>Array(W).fill(0)),objects:[],links:[],cliffParts:{},bridgeAxis:{},native:{},currents:{},quicksand:[]};
 const w={version:VERSION,layoutVersion:legacy?1:2,seed,preset:'island',w:W,h:H,cols:COLS,rows:ROWS,areas:{world:a},cells:[],edges:[],routes:[],regions:[],dungeons:[],habitats:[],landmarks:[],encounters:[],safeZones:[],spec:{phase,name:'The Manyfold Isle'}};
 const put=(x,y,t)=>{if(x>=0&&y>=0&&x<W&&y<H)a.tiles[y][x]=t;};
 const obj=(type,x,y,props={})=>{const o={id:legacy?'isle-'+a.objects.length:`world:${type}:${x},${y}`,type,x,y,w:1,h:1,...props};a.objects.push(o);return o;};
 // Geological bands keep mountains north and sea south. Seeded widths and
 // within-band order alter region extents, neighbors and route distances.
 for(let band=0;band<4;band++){
  let names=BANDS[band].slice();for(const pair of [[0,1],[2,3],[4,5]])if(r()<.5)[names[pair[0]],names[pair[1]]]=[names[pair[1]],names[pair[0]]];
  const widths=Array(6).fill(1);for(let n=0;n<COLS-6;n++){const candidates=widths.map((v,i)=>v<(legacy?3:4)?i:-1).filter(i=>i>=0);widths[candidates[Math.floor(r()*candidates.length)]]++;}
  let left=0;for(let n=0;n<6;n++){const biome=names[n],reg={id:w.regions.length,biome,name:BIOMES[biome].name,x:left*10,y:band*bandHeight,w:widths[n]*10,h:bandHeight};left+=widths[n];reg.anchor={x:reg.x+5+Math.floor(r()*widths[n])*10,y:reg.y+5+(legacy?0:Math.floor(r()*(reg.h/8-1))*8)};w.regions.push(reg);
   for(let y=reg.y;y<reg.y+reg.h;y++)for(let x=reg.x;x<reg.x+reg.w;x++){a.biomes[y][x]=biome;a.regions[y][x]=reg.id;const f=BIOMES[biome].family,nx=(x-reg.x)/reg.w,ny=(y-reg.y)/reg.h,wave=Math.sin(x*.27+phase)+Math.cos(y*.33-phase);
    let t=BARREN.has(f)?'sand':'grass';
    if(['grassland','woodland','settlement','lowland','field','graveyard','maze','ruins','castle'].includes(f))t=wave>.25?'lush':'grass';
    if(f==='highland'){
     const lx=x-reg.x,ly=y-reg.y,ww=reg.w-2;t=lx<1||lx>ww||ly<2||ly>reg.h-4?'void':'sand';
     if(lx>=1&&lx<=ww&&ly>=2&&ly<=reg.h-4&&(lx===1||lx===ww||ly===2||ly>=reg.h-5)){
      t='cliff';a.cliffParts[key(x,y)]=ly===2?(lx===1?0x80:lx===ww?0x81:0x4d):ly===reg.h-5?(lx===1?0x2e:lx===ww?0x4e:0x2f):ly===reg.h-4?(lx===1?0x3e:lx===ww?0x3f:0x3a):lx===1?0x37:0x38;
     }
    }
    if(f==='foothill')t=wave>.25?'lush':'grass';
    if(f==='wasteland')t=wave>.6?'rocky':wave<-.7?'grass':'dirt';
    if(f==='highland'&&t==='sand'&&wave>.85)t='rocky';
    if(f==='swamp')t=wave>-1.4?'shallows':'grass';
    if(['lake','bay'].includes(f))t=((nx-.52)**2/.19+(ny-.53)**2/.17<1)?'water':'grass';
    if(f==='castle'){const edge=Math.min(x-reg.x,reg.x+reg.w-1-x,y-reg.y,reg.y+reg.h-1-y);t=edge>=1&&edge<=2?'water':'grass';}
    if(f==='beach')t=ny>.65+.05*Math.sin(x*.23+phase)?'water':'sand';
    if(f==='rapids')t=Math.abs(nx-.5-.10*Math.sin(y*.35+phase))<.18?'current':'grass';
    if(f==='waterfall')t=ny>.3&&ny<.74&&nx>.18&&nx<.85?'water':'grass';
    put(x,y,t);if(t==='current')a.currents[key(x,y)]=[0,.035];
   }
  }
 }
 // A continuous drainage line links the northern basin, rapids, lake and
 // southern inlet before roads are built. Roads crossing it become bridges.
 const drainage=['waterfall','rapids','lake','bay'].map((id,i)=>{const q=w.regions.find(r=>r.biome===id);return {x:q.x+q.w*.52,y:q.y+q.h/2};});
 a.drainage=[];
 for(let y=drainage[0].y;y<=drainage.at(-1).y;y++){
  const i=Math.min(2,Math.floor((y-drainage[0].y)/bandHeight)),p=drainage[i],q=drainage[i+1],t=(y-p.y)/(q.y-p.y),smooth=t*t*(3-2*t);let x=Math.round(p.x+(q.x-p.x)*smooth+Math.sin(y*.35+phase)*.7);
  // Keep the primary entrances and their dry arrival courts out of the channel.
  for(const reg of w.regions){const ax=Math.floor(reg.anchor.x/10)*10;if(y>=Math.floor(reg.anchor.y/8)*8&&y<=Math.floor(reg.anchor.y/8)*8+6&&x>=ax&&x<=ax+7)x=ax+9;}
  for(let dx=-1;dx<=1;dx++){const xx=Math.max(1,Math.min(W-2,x+dx)),flow=a.biomes[y][xx]==='rapids';put(xx,y,flow?'current':'water');a.drainage.push([xx,y]);if(flow)a.currents[key(xx,y)]=[0,.035];}
 }
 for(let cy=0;cy<ROWS;cy++)for(let cx=0;cx<COLS;cx++){const biome=a.biomes[cy*8+4][cx*10+5];w.cells.push({id:cy*COLS+cx,cx,cy,x:cx*10+5,y:cy*8+5,biome,name:BIOMES[biome].name,role:'explore'});}
 const region=id=>w.regions.find(q=>q.biome===id),cellAt=p=>Math.floor(p.y/8)*COLS+Math.floor(p.x/10);
 w.homeCell=cellAt(region('village').anchor);w.abilityCell=cellAt(region('forest').anchor);w.summitCell=cellAt(region('summit').anchor);w.path=[];
 // A seeded spanning tree plus local loops: every screen has a shared contract.
 const adjacent=id=>[id%COLS?id-1:-1,id%COLS<COLS-1?id+1:-1,id>=COLS?id-COLS:-1,id<COLS*(ROWS-1)?id+COLS:-1].filter(n=>n>=0);
 const seen=new Set([w.homeCell]);while(seen.size<w.cells.length){const front=[...seen].flatMap(i=>adjacent(i).filter(j=>!seen.has(j)).map(j=>({a:i,b:j}))),e=front[Math.floor(r()*front.length)];w.edges.push(e);seen.add(e.b);}
 for(const c of w.cells)for(const b of adjacent(c.id))if(b>c.id&&!w.edges.some(e=>e.a===c.id&&e.b===b||e.b===c.id&&e.a===b)&&r()<.28)w.edges.push({a:c.id,b});
 const reserved=new Set();
 for(const e of w.edges){const p=w.cells[e.a],q=w.cells[e.b],horizontal=p.cy===q.cy,offset=horizontal?4+Math.floor(r()*2):4+Math.floor(r()*2);e.id=[e.a,e.b].sort((a,b)=>a-b).join('-');e.kind='trail';e.points=[];
  const line=(x,y,xx,yy)=>{const dx=Math.sign(xx-x),dy=Math.sign(yy-y);for(;;x+=dx,y+=dy){e.points.push([x,y]);for(let k=0;k<2;k++){const tx=x+(dy?k:0),ty=y+(dx?k:0),old=a.tiles[ty][tx];reserved.add(key(tx,ty));if(['water','current','void'].includes(old)){put(tx,ty,'bridge');a.bridgeAxis[key(tx,ty)]=dy?'vertical':'horizontal';}else if(old==='shallows')put(tx,ty,'shallows');else if(old==='cliff')put(tx,ty,'stairs');else put(tx,ty,BARREN.has(BIOMES[a.biomes[ty][tx]].family)?'sand':'path');}if(x===xx&&y===yy)break;}};
  if(horizontal){const y=p.cy*8+offset;line(p.x,p.y,p.x,y);line(p.x,y,q.x,y);line(q.x,y,q.x,q.y);e.cross={x:Math.max(p.cx,q.cx)*10,y,axis:'x'};}
  else{const x=p.cx*10+offset;line(p.x,p.y,x,p.y);line(x,p.y,x,q.y);line(x,q.y,q.x,q.y);e.cross={x,y:Math.max(p.cy,q.cy)*8,axis:'y'};}
  w.routes.push({id:e.id,cells:e.points});
 }
 const clear=(x,y,ww,hh,t='grass')=>{for(let yy=y;yy<y+hh;yy++)for(let xx=x;xx<x+ww;xx++){put(xx,yy,t);reserved.add(key(xx,yy));}};
 const free=(x,y,ww=1,hh=1,halo=1)=>{for(let yy=y;yy<y+hh;yy++)for(let xx=x;xx<x+ww;xx++)if(xx<1||yy<1||xx>=W-1||yy>=H-1||reserved.has(key(xx,yy))||!['grass','lush','sand','dirt','rocky','tallgrass'].includes(a.tiles[yy][xx])||a.objects.some(o=>xx>=o.x-halo&&xx<o.x+o.w+halo&&yy>=o.y-halo&&yy<o.y+o.h+halo))return false;return true;};
 const native=(x,y,grid,ctx,props={})=>obj('assembly',x,y,{w:grid[0].length,h:grid.length,grid,context:ctx,...props});
 function interior(id,name,context,out,style='house'){
  const ir=rng(seed+':interior:'+id),side=ir()<.5?2:6,offset=ir()<.5?0:1;
  const room={id,name,role:style==='house'?'house':'stone',theme:'root',context,w:10,h:8,tiles:Array.from({length:8},(_,y)=>Array.from({length:10},(_,x)=>!x||x===9||!y||y===7?'wall':'floor')),objects:[],links:[],outside:out};room.tiles[7][5]='door';room.links=[{x:5,y:7,dir:'down',to:'world',spawn:[out.x,out.y]}];
  if(style==='water'||style==='lava')for(let y=2;y<5;y++)for(let x=side;x<side+2;x++)room.tiles[y][x]=style==='lava'?'lava':'water';
  if(style==='pit')for(let x=2;x<8;x++)if(x!==5)room.tiles[4][x]='pit';
  if(style==='pillars'||style==='cave')for(const x of [2+offset,7])for(const y of [2,4])room.tiles[y][x]='wall';
  w.areas[id]=room;return room;
 }
 function entrance(reg,id,name,context,style='house',appearance='house'){
  const c=w.cells[cellAt(reg.anchor)],x=c.cx*10+2,y=c.cy*8+1;
  clear(x-1,y-1,5,6,BARREN.has(BIOMES[reg.biome].family)?'sand':'grass');
  const door={x:x+1,y:y+3};for(let xx=x;xx<=c.x+1;xx++)put(xx,c.y,['swamp','waterfall'].includes(reg.biome)?'paving':BARREN.has(BIOMES[reg.biome].family)?'sand':'path');
  let o;if(appearance==='house')o=obj('house',x,y,{w:3,h:3,to:id,doorX:door.x,doorY:y+2,context:BIOMES[reg.biome].source,roof:'blue'});
  else o=native(x,y,appearance==='egg'?[[0x05,0x06,0x07],[0x63,0x64,0x65],[0x71,0x1c,0x7f],[0xa9,0xaa,0xbf]]:appearance==='tower'?[[0x72,0x74,0x74,0x73],[0x72,0x75,0xd6,0x73],[0x72,0x74,0x74,0x73],[0xb6,0x74,0x74,0xb7]]:appearance==='castle'?[[0x93,0x99,0x93],[0xb7,0xa4,0xb7],[0xa2,0xe3,0xa6]]:appearance==='cave'?[[0x3a,0x3a,0x3a],[0x39,0xe1,0x3b]]:[[0xad,0xe7,0xb1],[0xae,0xe3,0xb2]],appearance==='egg'?'ow-00-06':appearance==='tower'?'ow-00-0e':appearance==='castle'?'ow-00-69':appearance==='cave'?'ow-00-20':'ow-00-ac',{to:id,doorX:x+1,doorY:y+(['egg','tower'].includes(appearance)?3:appearance==='castle'?2:1)});
  for(let yy=y;yy<y+o.h;yy++)for(let xx=x;xx<x+o.w;xx++)put(xx,yy,'foundation');
  const out={x:o.doorX,y:o.doorY+1};clear(out.x,out.y,1,c.y-out.y+1,'path');w.landmarks.push({id,name,kind:appearance,x:out.x,y:out.y});w.safeZones.push({x:x-1,y:y-1,w:5,h:6});
  return interior(id,name,context,out,style);
 }
 const inn=entrance(region('village'),'inn','Hearthside Inn','in-10-a3');inn.objects=[{id:'bed',type:'bed',x:2,y:2,w:1,h:2},{id:'innkeeper',type:'keeper',x:7,y:2,w:1,h:1}];
 const shrine=entrance(region('summit'),'shrine','High Bell Shrine','in-05-d4','puzzle','egg');shrine.objects=[{id:'counterweight',type:'stone',x:4,y:4,w:1,h:1},{id:'socket',type:'socket',x:6,y:4,w:1,h:1,solid:false},{id:'relic',type:'seal',x:5,y:2,w:1,h:1,seal:0}];shrine.stone={id:'counterweight',x:4,y:4};for(let x=1;x<9;x++)shrine.tiles[5][x]='pit';
 for(const spec of INTERIORS){const room=entrance(region(spec.biome),spec.id,spec.name,spec.context,spec.style,spec.id==='eagle'?'tower':['cave','water-cave','turtle-room'].includes(spec.id)?'cave':'temple');room.objects.push({id:spec.id+'-reward',type:'chest',x:5,y:2,w:1,h:1,reward:spec.id==='angler'?'flippers':REWARD_ITEMS[spec.id]||'rupees'});w.dungeons.push({id:spec.id,name:spec.name,biome:spec.biome});}
 for(const [from,to]of [['cave','grotto'],['grotto','cave']]){w.areas[from].tiles[0][5]='door';w.areas[from].links.push({x:5,y:0,dir:'up',to,spawn:[5,1]});}
 const animal=entrance(region('animalVillage'),'animal-house','Village Guesthouse','in-10-dd');animal.objects=[{id:'animal-bed',type:'bed',x:2,y:2,w:1,h:2},{id:'animal-keeper',type:'keeper',x:7,y:2,w:1,h:1}];
 animal.objects.push({id:'ocarina-reward',type:'chest',x:5,y:2,w:1,h:1,reward:'ocarina'});
 const castle=entrance(region('castle'),'castle-hall','Castle Hall','in-02-52','pillars','castle');castle.objects=[{id:'castle-reward',type:'chest',x:5,y:2,w:1,h:1,reward:'bracelet2'}];
 const start=w.cells[w.homeCell];w.start={x:start.x,y:start.y};w.home={x:start.x+2,y:start.y-1};clear(start.x-1,start.y-1,5,3);w.bell=obj('bell',w.home.x,w.home.y,{home:true});
 const garden=w.cells[w.abilityCell];clear(garden.cx*10+1,garden.cy*8+1,7,5);w.feather=obj('chest',garden.cx*10+2,garden.cy*8+2,{reward:'feather'});garden.role='feather';
 obj('sign',start.x+2,start.y+1,{text:'The forest holds a feather; the waterfall temple holds flippers. Explore every region, take the high shrine relic, and bring it to this bell.'});
 // Native assemblies own all of their cells. No random quarters or free-floating
 // cliff strips: bounded terraces carry full corners and a stair opening.
 for(const reg of w.regions){const kit=BIOMES[reg.biome],ctx=kit.source;reg.features=[];
  const feature=(id,x,y,ww,hh)=>reg.features.push({id,x,y,w:ww,h:hh});
  if(kit.family==='foothill'){
   const x=reg.x+1,y=reg.y+reg.h-7,ww=Math.max(6,reg.w-2),hh=5;
   for(let xx=x;xx<x+ww;xx++)for(let yy=y;yy<y+hh;yy++)if(!reserved.has(key(xx,yy))&&['sand','grass','lush'].includes(a.tiles[yy][xx])&&(xx===x||xx===x+ww-1||yy===y||yy===y+hh-1)){const id=yy===y?(xx===x?0x80:xx===x+ww-1?0x81:0x4d):yy===y+hh-1?(xx===x?0x2e:xx===x+ww-1?0x4e:0x2f):xx===x?0x37:0x38;put(xx,yy,'cliff');a.cliffParts[key(xx,yy)]=id;}
   // Any route opening is a stair; corners are never repurposed for shore.
   for(let xx=x;xx<x+ww;xx++)for(const yy of [y,y+hh-1])if(reserved.has(key(xx,yy)))put(xx,yy,'stairs');feature('terrace',x,y,ww,hh);
  }
  if(reg.biome==='waterfall'){
   const x=reg.x+reg.w-3,y=reg.y+1,grid=[[0x80,0x4d,0x81],[0x37,0xe9,0x38],[0x2e,0xe9,0x4e]];
   for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){put(x+dx,y+dy,dx===1&&dy?'waterfall':'cliff');a.native[key(x+dx,y+dy)]={context:'ow-00-2b',id:grid[dy][dx]};}
   for(let dy=3;dy<5;dy++){const xx=x+1,yy=y+dy;if(reserved.has(key(xx,yy))){put(xx,yy,'bridge');a.bridgeAxis[key(xx,yy)]='horizontal';}else put(xx,yy,'water');}feature('waterfall',x,y,3,5);
  }
  if(reg.biome==='desert'){
   const x=reg.x+2,y=reg.y+2;
   if(free(x,y,4,4)){const q={x,y,w:4,h:4,cx:x+1.5,cy:y+1.5};a.quicksand.push(q);for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++){put(x+xx,y+yy,'quicksand');a.native[key(x+xx,y+yy)]={context:ctx,id:yy<2?(xx<2?0xcf:0xd0):(xx<2?0xd1:0xd2)};}feature('quicksand',x,y,4,4);}
  }
  if(reg.biome==='graveyard')for(let y=reg.y+2;y<reg.y+reg.h-2;y+=3)for(let x=reg.x+2;x<reg.x+reg.w-1;x+=3)if(free(x,y,1,2)){native(x,y,[[0xc5]],ctx,{type:'grave',text:'A quiet resting place. Leave space between the stones.'});put(x,y+1,'grass');}
  if(reg.biome==='wasteland')for(let y=reg.y+1;y<reg.y+reg.h-1;y+=3)for(let x=reg.x+1;x<reg.x+reg.w-2;x+=4)if(free(x,y,2,2))native(x,y,[[0xb6,0xb7],[0xcd,0xce]],ctx);
  if(reg.biome==='ruins')for(let x=reg.x+1;x<reg.x+reg.w-1;x+=3)for(const y of Array.from({length:Math.floor((reg.h-8)/4)},(_,i)=>reg.y+8+i*4))if(free(x,y))native(x,y,[[0x6f]],'ow-00-a1');
  if(reg.biome==='swamp')for(let y=reg.y+1;y<reg.y+reg.h-1;y++)for(let x=reg.x+1;x<reg.x+reg.w-1;x++)if(a.tiles[y][x]==='shallows'&&!reserved.has(key(x,y))&&Math.sin(x*.6)+Math.cos(y*.7)>1.1)a.native[key(x,y)]={context:ctx,id:(x+y)%3===0?0x30:0x51};
  if(kit.family==='settlement'){for(const houseY of (legacy?[reg.y+9]:[reg.y+9,reg.y+25]))for(let x=reg.x+1;x<reg.x+reg.w-3;x+=5){const y=houseY;if(free(x,y,3,4)){const id=legacy?'house-'+reg.id+'-'+x:`house-${reg.biome}-${Math.floor((y-reg.y)/8)}-${Math.floor((x-reg.x)/5)}`;obj('house',x,y,{w:3,h:3,context:ctx,roof:'blue',to:id,doorX:x+1,doorY:y+2});const room=interior(id,reg.name+' House','in-10-a3',{x:x+1,y:y+3});room.objects=[{id:id+'-bed',type:'bed',x:2,y:2,w:1,h:2}];for(let xx=x;xx<x+3;xx++)put(xx,y+3,'paving');}}}
  for(let y=reg.y+1;y<reg.y+reg.h-1;y+=2)for(let x=reg.x+1;x<reg.x+reg.w-2;x+=2){const wave=Math.sin(x*.3+phase)+Math.cos(y*.5-phase),density=kit.family==='woodland'?-1.2:kit.family==='grassland'?.9:1.3;
   if(!BARREN.has(kit.family)&&!['swamp','graveyard','ruins','maze'].includes(kit.family)&&wave>density&&free(x,y,2,2,kit.family==='woodland'?0:1))native(x,y,[[0x25,0x26],[0x27,0x28]],ctx,{type:'tree'});
   else if(kit.family==='beach'&&free(x,y,2,2)&&r()<.15)native(x,y,[[0xb6,0xb7],[0xcd,0xce]],'ow-00-f0');
   else if(kit.family==='desert'&&free(x,y)&&r()<.22)native(x,y,[[0x69]],ctx,{type:'cactus'});
   else if(kit.family==='highland'&&free(x,y)&&r()<.14)obj('rock',x,y);
  }
  if(['field','maze','woodland','lowland','grassland'].includes(kit.family))for(let y=reg.y+1;y<reg.y+reg.h-1;y++)for(let x=reg.x+1;x<reg.x+reg.w-1;x++)if(free(x,y)&&Math.sin(x*.47+phase)+Math.cos(y*.5)>1){if((x+y)%3===0)obj('bush',x,y,{cuttable:true,context:ctx});else put(x,y,'tallgrass');}
  if(['field','maze'].includes(kit.family))for(let y=reg.y+2;y<reg.y+reg.h-1;y+=3)for(let x=reg.x+2;x<reg.x+reg.w-1;x+=3)if(free(x,y)){put(x,y,'pit');feature('jump-pit',x,y,1,1);}
  if(reg.biome==='signMaze'){let n=0;for(const c of w.cells.filter(c=>c.biome===reg.biome)){obj('sign',c.x+2,c.y-1,{text:'Trail marker '+(++n)+'. The open lane continues to the next clearing. Jump the side holes to explore.'});put(c.x+2,c.y-1,'grass');}}
  // Reward alcove, always with a clear approach, rather than empty containers.
  const x=reg.x+reg.w-4,y=reg.y+reg.h-4;if(free(x,y,1,2)){obj('chest',x,y,{reward:'rupees',...(!legacy?{id:'treasure-'+reg.biome}:{})});put(x,y+1,'grass');}
 }
 // An arena must fit without erasing a route or cliff. Smaller regions use
 // the same complete four-quadrant basin with one tile per quadrant.
 const desert=region('desert');if(!a.quicksand.length){outer:for(let y=desert.y+1;y<desert.y+desert.h-2;y++)for(let x=desert.x+1;x<desert.x+desert.w-2;x++)if(free(x,y,2,2)){const q={x,y,w:2,h:2,cx:x+.5,cy:y+.5};a.quicksand.push(q);for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){put(x+dx,y+dy,'quicksand');a.native[key(x+dx,y+dy)]={context:'ow-00-ce',id:dy?(dx?0xd2:0xd1):(dx?0xd0:0xcf)};}break outer;}}
 for(const o of a.objects.filter(o=>o.type==='chest'))reserved.add(key(o.x,o.y+1));
 connectDrainage(w,reserved);
 // Do not place hostile villagers: combat uses only the byte-verified enemy sheets.
 for(const c of w.cells.filter(c=>!['village','animalVillage','summit'].includes(c.biome))){const x=c.cx*10+7,y=c.cy*8+6;if(free(x,y)&&r()<.65)w.encounters.push({id:'enemy-'+c.id,x,y,kind:encounterKind(c.biome,hash(seed+':species:'+c.id)),seed:hash(seed+':enemy:'+c.id),arena:{x:c.cx*10+1,y:c.cy*8+1,w:8,h:6},role:'patrol',intent:'A clear approach and room to dodge.'});}
 // Aquatic enemies own connected water, never dry path tiles or village lanes.
 for(const cell of w.cells.filter(c=>['lake','bay','rapids','waterfall'].includes(c.biome))){const candidates=[];for(let y=cell.cy*8+2;y<cell.cy*8+6;y++)for(let x=cell.cx*10+2;x<cell.cx*10+8;x++)if([a.tiles[y][x],a.tiles[y][x+1],a.tiles[y+1][x],a.tiles[y+1][x+1]].every(t=>['water','current'].includes(t)))candidates.push({x,y});if(candidates.length){const n=hash(seed+':water:'+cell.id),pos=candidates[n%candidates.length];w.encounters.push({id:'water-enemy-'+cell.id,...pos,kind:byId([0x99,0xcb,0xcc][n%3]),seed:n,arena:{x:cell.cx*10+1,y:cell.cy*8+1,w:8,h:6},role:'water'});}}
 for(const o of a.objects)if(o.type==='rock')o.breakable=true;
 for(const id of ['tail','bottle','key','catfish','turtle-room','grotto']){const room=w.areas[id];room.tiles[3][2]='floor';room.objects.push({id:id+'-practice',type:id==='turtle-room'?'ice':id==='grotto'?'brazier':id==='catfish'?'anchor':'rock',x:2,y:3,w:1,h:1,breakable:id==='tail',heavy:id==='key',solid:true});}
 w.areas.cave.objects.push({id:'sleeping-monument',type:'anchor',x:7,y:5,w:1,h:1,dormant:true});
 for(const id of ['tail','face','turtle-room','bottle','key','angler','catfish','eagle','color','grotto']){w.areas[id].tiles[3][7]='floor';w.encounters.push({id:'guard-'+id,area:id,x:7,y:3,kind:byId({tail:0x1a,face:0x1f,'turtle-room':0xa1,bottle:0x19,key:0x1e,angler:0x9c,catfish:0x21,eagle:0xbd,color:0xec,grotto:0x29}[id]),seed:hash(seed+id),arena:{x:1,y:1,w:8,h:6},role:'sentry'});}
 installVault(w);buildDestinations(w);composeEncounters(w);installResidents(w);a.water=a.tiles.map(row=>row.map(t=>['water','current'].includes(t)));w.signature=w.regions.map(g=>g.biome+':'+g.x+','+g.w).join('|')+';'+w.edges.map(e=>e.id).join(',');return w;
}

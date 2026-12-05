// Original color pixels, assembled for the generated world's existing footprints.
// Object IDs are context dependent: never choose randomly from the atlas.
import {tileAt,solved} from './game.mjs?v=quality-2';
import {shoreQuarters,grassQuarters} from './terrain.mjs?v=quality-2';
import {biomeAt,isRestored} from './biomes.mjs?v=quality-2';
const OUT='ow-00-a1',WATER='ow-00-81',BANK='ow-00-a1',HOUSE='in-10-a3';
const rooms={root:'in-01-36',water:'in-03-7a',bell:'in-05-d4'};
export const REFERENCE_ROLES=['tree','house','shrine','keeper','cat','moth','flowers','well','bell','sign','bed','rug','table','urn','banner','inlay','brazier','stone','socket','lever','chest','seal','return','rock','waystone'];
export async function loadReferenceArt(){
 const root=new URL('./reference/',import.meta.url);
 const loadImage=name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Could not load '+name));im.src=new URL(name+'?v=quality-2',root);});
 const [data,tiles,sprites,actions,actionImage,banks]=await Promise.all([fetch(new URL('atlas.json?v=quality-2',root)).then(r=>{if(!r.ok)throw Error('Could not load reference atlas');return r.json();}),loadImage('tiles.png'),loadImage('sprites.png'),fetch(new URL('actions.json?v=quality-2',root)).then(r=>r.json()),loadImage('actions.png'),loadImage('banks.png')]);
 function index(c,i,x,y,sx=0,sy=0,w=16,h=16){c.drawImage(tiles,i%32*16+sx,Math.floor(i/32)*16+sy,w,h,Math.round(x),Math.round(y),w,h);}
 function block(c,context,id,x,y,time=0,animated=false){const frames=animated&&data.animations[context]?.[id],i=frames?frames[Math.floor(time/160)%frames.length]:data.contexts[context].objects[id];index(c,i,x,y);}
 function actor(c,id,x,y,trim){const s=data.sprites[id],h=trim??s.h;c.drawImage(sprites,id%16*32,Math.floor(id/16)*32,s.w,h,Math.round(x+(16-s.w)/2),Math.round(y+16-h),s.w,h);}
 function assembly(c,context,grid,x,y){grid.forEach((row,dy)=>row.forEach((id,dx)=>block(c,context,id,x+dx*16,y+dy*16)));}
 const groundContext=(a,x,y,s)=>s&&['forest','wetland'].includes(biomeAt(a,x,y))&&isRestored(a,s,Math.floor(x),Math.floor(y))?OUT:({forest:'ow-00-40',wetland:'ow-00-40',desert:'ow-00-ce',coast:'ow-00-f0'}[biomeAt(a,x,y)]||OUT);
 const context=a=>a.role==='house'?HOUSE:rooms[a.theme]||rooms.root;
 function tile(c,a,s,world,x,y,time=0){
  const t=tileAt(world,s,x,y,a.id),xx=x*16,yy=y*16,out=a.id==='world',ctx=out?groundContext(a,x,y,s):context(a),at=(dx,dy)=>tileAt(world,s,x+dx,y+dy,a.id),draw=(id,k=ctx)=>block(c,k,id,xx,yy);
  if(t==='wall'){
   const left=x===0,right=x===a.w-1,top=y===0,bottom=y===a.h-1;
   draw(top?(left?0x25:right?0x26:0x21):bottom?(left?0x27:right?0x28:0x22):left?0x23:right?0x24:0xa7);return;
  }
  if(t==='door'){
   const link=a.links.find(l=>l.x===x&&l.y===y),closed=link?.locked&&!solved(a,s),dir=link?.dir||'down';
   // The original's two-cell door macros are cropped to our one-cell portal.
   // Crop the inner halves at native resolution; collision remains unchanged.
   const pair=closed?{up:[0x35,0x36],down:[0x37,0x38],left:[0x39,0x3a],right:[0x3b,0x3c]}[dir]:a.role==='house'?[0xc1,0xc2]:{up:[0x43,0x44],down:[0x8c,0x08],left:[0x09,0x0a],right:[0x0b,0x0c]}[dir];
   const vertical=dir==='left'||dir==='right';pair.forEach((id,n)=>index(c,data.contexts[ctx].objects[id],xx+(vertical?0:n*8),yy+(vertical?n*8:0),vertical?0:n?0:8,vertical?(n?0:8):0,vertical?16:8,vertical?8:16));return;
  }
  if(t==='sand'||t==='drybed'){const dunes=biomeAt(a,x,y)==='coast'||Math.sin(x*.28+world.spec.phase)+Math.cos(y*.31-world.spec.phase)>.65;draw(t==='drybed'?0x09:dunes?0x08:0x04,groundContext(a,x,y,s));return;}
  if(t==='shallows'||t==='spring'){draw(0x1b,rooms.water);return;}
  if(t==='glade'||t==='bloom'){draw(t==='bloom'?0x44:0x04,t==='bloom'?OUT:groundContext(a,x,y,s));return;}
  if(t==='water'){
   if(!out){draw(0x1b,rooms.water);return;}
   block(c,WATER,0x0e,xx,yy,time,true);return;
  }
  if(t==='bridge'){const vertical=out?a.bridgeAxis[x+','+y]==='vertical':a.bridgeAxis==='vertical';if(vertical){c.save();c.translate(xx+8,yy+8);c.rotate(Math.PI/2);block(c,out?'ow-00-04':ctx,out?0x7a:0x0f,-8,-8);c.restore();}else draw(out?0x7a:0x0f,out?'ow-00-04':ctx);return;}
  if(t==='stairs'){draw(0xe0,BANK);return;}
  if(t==='cliff'){draw(a.cliffParts[x+','+y],BANK);return;}
  if(!out){draw(0x0d);return;}
  if(t==='lush'){for(const part of grassQuarters(a,x,y)){const qx=part.q%2*8,qy=Math.floor(part.q/2)*8;index(c,data.contexts[ctx].objects[part.id],xx+qx,yy+qy,qx,qy,8,8);}return;}
  draw({path:0x0b,paving:0x0c,tallgrass:0x0a,meadow:0x04,grass:0x04,foundation:0x04}[t]??0x04,['path','paving','foundation'].includes(t)?OUT:ctx);
 }
 function object(c,o,a,s,time=0,reduced=false){
  const x=o.x*16,y=o.y*16,ctx=a.id==='world'?OUT:context(a),draw=(id,k=ctx)=>block(c,k,id,x,y),animate=reduced?0:time;
  switch(o.type){
   case 'tree':assembly(c,o.biome==='forest'&&!s.seals.includes(o.region)?'ow-00-40':OUT,[[0x25,0x26],[0x27,0x28]],x,y);break;
   case 'house':assembly(c,o.roof==='blue'?'ow-00-82':OUT,[[0x55,0x5a,0x56],[0x57,0x59,0x58],[0x5b,0xe2,0x5b]],x,y);break;
   case 'shrine':assembly(c,'ow-00-ac',[[0xb3,0xb3,0xb3],[0xb3,0xb3,0xb3],[0xad,0xe7,0xb1],[0xae,0xe3,0xb2]],x,y);break;
   case 'keeper':actor(c,[143,144,146][(o.village||0)%3],x,y);break;
   case 'cat':actor(c,21,x,y,16);break;
   case 'moth':actor(c,22,x,y);break;
   case 'flowers':block(c,OUT,0x44,x,y);break;
   case 'well':draw(0x61,OUT);break;
   case 'bell':draw(0xa7,rooms.root);actor(c,data.instruments[2],x,y-6);break;
   case 'sign':draw(a.id==='world'?0xd4:0xc0);break;
   case 'bed':assembly(c,HOUSE,[[0xc5],[0xc6]],x,y);break;
   case 'rug':assembly(c,HOUSE,Array.from({length:o.h},()=>Array(o.w).fill(0x0f)),x,y);break;
   case 'table':draw(0xc0,HOUSE);break;
   case 'urn':draw(0x20,a.id==='world'?rooms.root:ctx);break;
   case 'rock':draw(0x20,OUT);break;
   case 'waystone':draw(s.seals.includes(o.shrine)?0xac:0xab,rooms.root);break;
   case 'banner':draw(0xc7);break;
   case 'inlay':draw(0x0f);break;
   case 'brazier':draw(o.always||s.lit.includes(o.id)?0xac:0xab,rooms.root);break;
   case 'stone':draw(0xa7);break;
   case 'socket':draw(0xaa,rooms.root);break;
   case 'lever':draw(0xaa,rooms.root);break;
   case 'chest':draw(s.opened.includes(o.id)?0xa1:0xa0,a.role==='house'||a.id==='world'?rooms.root:ctx);break;
   case 'seal':if(!s.seals.includes(o.seal))actor(c,data.instruments[o.seal],x,y);break;
   case 'return':draw(0xcb);break;
   default:throw Error('Unmapped reference object: '+o.type);
  }
 }
 function hero(c,x,y,{facing='down',frame=0}={}){const frames=data.hero[facing].slice(0,2);actor(c,frames[frame%frames.length],x,y);}
 function action(c,name,x,y){const f=actions.sprites[name];if(!f)throw Error('Missing action sprite '+name);c.drawImage(actionImage,f.index%8*64,Math.floor(f.index/8)*64,64,64,Math.round(x)-24,Math.round(y)-24,64,64);}
 function shore(c,a,x,y){for(const {q,id}of shoreQuarters(a,x,y)){const dx=q%2*8,dy=Math.floor(q/2)*8;c.drawImage(banks,(id-0x0f)*16+dx,dy,8,8,x*16+dx,y*16+dy,8,8);}}
 return {tile,object,hero,action,shore,data,actions,block};
}

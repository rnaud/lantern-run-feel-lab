import {actor,tile,PALETTES} from '../shared/art.mjs';
const C=16;
export function draw(ctx,r,s,{time=0,lens=false,player=s.player,route=[],reduced=false}={}) {
  const t=reduced?0:time/1000,theme=r.role==='crossing'?'water':r.role==='sanctuary'?'garden':'stone',p=PALETTES[theme];
  ctx.save();ctx.scale(4,4);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle=p.ink;ctx.fillRect(0,0,208,176);
  const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  const label=(txt,x,y,color=p.light,size=5)=>{ctx.fillStyle=color;ctx.font=`${size}px system-ui`;ctx.textAlign='center';ctx.fillText(txt,x,y);};
  const prop=(type,x,y,opts={})=>actor(ctx,type,x*C+8,y*C+16,{scale:1,theme,...opts});
  for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++) {
    const kind=r.cells[y][x],name=kind==='floor'?'floor'+((x*17+y*7)%4):kind==='wall'?'wall'+((x*7+y*3)%3):'water'+Math.floor(t*3)%3;
    tile(ctx,name,x*C,y*C,C,theme,r.seed);
  }
  // Keep causal links and the striped exit legible over the shared tile art.
  if(r.seal){
    ctx.strokeStyle=s.open?p.foliage.dark:p.dark;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(r.seal.x*C+8,r.seal.y*C+8);ctx.lineTo(r.gate.x*C+8,r.seal.y*C+8);ctx.lineTo(r.gate.x*C+8,r.gate.y*C+8);ctx.stroke();
    prop('socket',r.seal.x,r.seal.y,{on:s.open});
  }
  tile(ctx,'door',r.exit.x*C,r.exit.y*C,C,theme,r.seed);
  box(r.exit.x*C+3,r.exit.y*C+3,10,13,p.ink);
  for(let i=2;i<14;i+=4)box(r.exit.x*C+i,r.exit.y*C,2,2,p.ink);
  label('EXIT',r.exit.x*C+8,r.exit.y*C+10,p.light,4);
  if(r.gate){tile(ctx,s.open?'door':'grate',r.gate.x*C,r.gate.y*C,C,theme,r.seed);}
  prop('hearth',r.relic.x,r.relic.y,{on:false});
  if(!s.relic)prop('amber',r.relic.x,r.relic.y-.25,{frame:Math.floor(t*4)});
  else box(r.relic.x*C+7,r.relic.y*C+8,2,2,p.mid);
  for(const d of r.decor)prop(d.kind==='lamp'?'lantern':'fern',d.x,d.y,{frame:Math.floor(t*3)});
  if(r.trap){const y=r.trap.y*C;
    if(s.phase===1){box(C,y+4,11*C,8,'#e8bd6455');for(let x=24;x<192;x+=8)box(x,y+7,2,2,'#e8bd64');}
    prop('eye',0,r.trap.y,{on:!!s.phase});prop('eye',12,r.trap.y,{on:!!s.phase});
  }
  if(s.block)prop('stone',s.block.x,s.block.y);
  if(lens){
    ctx.save();ctx.strokeStyle='#fff5b3';ctx.lineWidth=.5;ctx.setLineDash([1,1]);
    for(const a of r.apron)ctx.strokeRect(a.x*C+1,a.y*C+1,14,14);
    const focus=r.seal||r.relic;ctx.strokeRect(focus.x*C,focus.y*C,16,16);
    if(route.length){ctx.lineWidth=1;ctx.strokeStyle='#fff8d4';ctx.setLineDash([1,2]);ctx.beginPath();route.forEach((a,i)=>i?ctx.lineTo(a.x*C+8,a.y*C+8):ctx.moveTo(a.x*C+8,a.y*C+8));ctx.stroke();}ctx.restore();
  }
  const dx=s.player.x-player.x,dy=s.player.y-player.y,moving=Math.abs(dx)+Math.abs(dy)>.02;
  const facing=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
  prop('hero',player.x,player.y,{frame:moving?Math.floor(t*8):0,facing});
  if(s.won){box(30,70,148,32,'#102e27ee');label('A little change, left behind.',104,82,p.light,7);label('Return, or grow another room.',104,93,p.light,5);}
  ctx.restore();
}

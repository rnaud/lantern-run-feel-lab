import {same} from './room-grammar.mjs';
const C=60;
export function draw(ctx,r,s,{time=0,lens=false,player=s.player,route=[],reduced=false}={}) {
  const t=reduced?0:time/1000;
  ctx.clearRect(0,0,780,660);ctx.fillStyle='#173d35';ctx.fillRect(0,0,780,660);
  const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const circle=(x,y,size,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();};
  const line=(x,y,x2,y2,color,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
  const label=(txt,x,y,color='#f4e8bc',size=12)=>{ctx.fillStyle=color;ctx.font=`${size}px system-ui`;ctx.textAlign='center';ctx.fillText(txt,x,y);};
  const diamond=(x,y,size,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size*.7,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size*.7,y);ctx.fill();};
  for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++) {
    const tile=r.cells[y][x],px=x*C,py=y*C;
    if(tile==='floor'){
      box(px+1,py+1,58,58,(x+y)%3===0?'#d8d6b7':'#d0cfad');
      box(px+4,py+56,52,2,'#b9bba1');
      if((x*7+y*11)%9===0)line(px+8,py+7,px+13,py+12,'#b6b99d',1);
    } else if(tile==='wall'){
      box(px+2,py+10,56,48,'#102f2a');box(px+2,py+1,56,43,'#376052');
      box(px+5,py+3,50,4,'#527464');line(px+7,py+43,px+52,py+43,'#1c453a',3);
      if((x+y)%3===0){circle(px+15,py+14,6,'#51775c');circle(px+23,py+11,5,'#597f5c');}
    } else {
      box(px,py,60,60,'#26584f');
      const wave=Math.sin(t*1.2+x*.7+y)*3;
      for(let i=0;i<2;i++)line(px+12+i*9,py+20+i*22+wave,px+33+i*9,py+20+i*22+wave,'#578275',1.3);
    }
  }
  // A restrained in-world connection shares shape and color with its endpoints.
  if(r.seal){
    ctx.save();ctx.strokeStyle=s.open?'#548d75':'#a8aa8d';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(r.seal.x*C+30,r.seal.y*C+30);ctx.lineTo(r.gate.x*C+30,r.seal.y*C+30);ctx.lineTo(r.gate.x*C+30,r.gate.y*C+30);ctx.stroke();ctx.restore();
    const x=r.seal.x*C+30,y=r.seal.y*C+30;
    if(r.role==='push'){box(x-21,y-21,42,42,s.open?'#578e74':'#939c80');box(x-15,y-15,30,30,'#c8cba7');}
    else {circle(x,y,22,s.open?'#4d8b71':'#909b7a');circle(x,y,15,'#c4c99f');circle(x,y,6,s.open?'#f3dc83':'#6e8066');}
  }
  // Exit silhouette and stripes remain visible with or without color discrimination.
  const ex=r.exit.x*C+30,ey=r.exit.y*C+30;
  box(ex-24,ey-26,48,52,'#102f2a');
  for(const dx of [-24,17])box(ex+dx,ey-20,7,45,'#c4b481');
  box(ex-24,ey-27,48,8,'#c4b481');
  for(let i=-18;i<=18;i+=12)line(ex+i,ey-26,ex+i+5,ey-20,'#60745a',2);
  label('EXIT',ex,ey+4,'#c9cfac',10);
  if(r.gate){const x=r.gate.x*C+30,y=r.gate.y*C+30;
    if(!s.open){box(x-25,y-23,50,46,'#5b6c53');for(let i=-18;i<=18;i+=12)box(x+i,y-20,5,40,'#b8b27e');}
    else{box(x-26,y-23,6,46,'#718c63');box(x+20,y-23,6,46,'#718c63');}
  }
  // Relic focal point has its own quiet patch and recognizable empty after-state.
  const rx=r.relic.x*C+30,ry=r.relic.y*C+30;
  circle(rx,ry+8,26,'#babd9b');box(rx-15,ry+2,30,17,'#7b8f75');box(rx-17,ry-2,34,9,'#e6d8ac');
  if(!s.relic){circle(rx,ry-9,26,'#e4d6a4');diamond(rx,ry-14+Math.sin(t*2)*2,15,'#ac683b');diamond(rx-2,ry-17+Math.sin(t*2)*2,9,'#f7c869');}
  else circle(rx,ry,4,'#8d9a7a');
  for(const d of r.decor){const x=d.x*C+30,y=d.y*C+30;
    if(d.kind==='lamp'){box(x-6,y-2,12,19,'#7b7655');circle(x,y-9,10,'#9caa7b');circle(x,y-10,5+Math.sin(t*3+x)*.5,'#ded9a2');}
    else {box(x-9,y+7,18,13,'#947958');for(const dx of [-11,0,11]){ctx.save();ctx.translate(x,y);ctx.rotate(dx/16);ctx.fillStyle='#447451';ctx.beginPath();ctx.ellipse(0,-9,5,17,0,0,Math.PI*2);ctx.fill();ctx.restore();}}
  }
  if(r.trap){const y=r.trap.y*C+30;
    if(s.phase===1){box(C,y-17,11*C,34,'#d7aa5c55');for(let x=90;x<700;x+=22)diamond(x,y,4,'#ecc978');}
    for(const x of [30,750]){circle(x,y,21,'#88997e');circle(x,y,13,'#173d35');circle(x+(s.player.x*C>x?3:-3),y,6,s.phase?'#f8bd63':'#92b6a0');}
  }
  if(s.block){const x=s.block.x*C,y=s.block.y*C;
    box(x+8,y+15,44,42,'#65765d');box(x+8,y+6,44,42,'#a7a587');box(x+12,y+9,36,4,'#d1c49b');
    box(x+18,y+16,24,24,'#858e71');box(x+23,y+21,14,14,'#b9b58d');
  }
  if(lens){
    ctx.save();ctx.strokeStyle='#fff5b3';ctx.lineWidth=2;ctx.setLineDash([4,5]);
    for(const p of r.apron)ctx.strokeRect(p.x*C+5,p.y*C+5,50,50);
    const focus=r.seal||r.relic;ctx.beginPath();ctx.arc(focus.x*C+30,focus.y*C+30,28,0,7);ctx.stroke();ctx.restore();
    if(route.length){ctx.save();ctx.lineWidth=4;ctx.strokeStyle='#fff8d4a0';ctx.setLineDash([3,8]);ctx.beginPath();route.forEach((p,i)=>i?ctx.lineTo(p.x*C+30,p.y*C+30):ctx.moveTo(p.x*C+30,p.y*C+30));ctx.stroke();ctx.restore();}
  }
  const px=player.x*C+30,py=player.y*C+30;
  ctx.fillStyle='#294c3e55';ctx.beginPath();ctx.ellipse(px,py+16,16,6,0,0,7);ctx.fill();
  box(px-9,py+8,7,10,'#364b3a');box(px+3,py+8,7,10,'#364b3a');
  circle(px,py+1,14,'#ba4d35');box(px-11,py-2,22,17,'#cc6242');
  circle(px,py-13,11,'#f0c992');box(px-12,py-23,24,8,'#b95537');box(px-16,py-16,32,5,'#d8734a');
  circle(px-4,py-11,1.5,'#354438');circle(px+4,py-11,1.5,'#354438');
  if(s.won){ctx.fillStyle='#102e27dd';ctx.fillRect(170,265,440,115);label('A little change, left behind.',390,312,'#faf1d2',25);label('Try a return visit, or grow another room.',390,345,'#becfb8',14);}
}

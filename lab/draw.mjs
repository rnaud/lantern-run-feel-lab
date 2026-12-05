import {W,H,platforms,lights,buoys,docks,seals,arch,skillOn} from './core.mjs';
import {actor,field,platform as terrain,PALETTES} from '../shared/art.mjs';
const ink=PALETTES.garden.foliage.ink,cream='#fff1c9',gold='#e8bd64',mint='#b9dfcb',red='#de7763';
function round(c,x,y,w,h,r,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.lineCap='square';c.lineJoin='miter';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function text(c,s,x,y,size=14,color=cream,align='left'){c.fillStyle=color;c.font=`${size>=22?'600':'500'} ${size}px system-ui`;c.textAlign=align;c.fillText(s,x,y);}
function diamond(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();c.fill();}
function ring(c,x,y,r,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
function backdrop(c){c.fillStyle=ink;c.fillRect(0,0,W,H);c.fillStyle=PALETTES.garden.light;c.fillRect(780,75,48,48);for(let n=0;n<40;n++){c.fillStyle=PALETTES.garden.mid;c.fillRect((n*173+59)%960,(n*71+29)%270,2,2);}}
function archway(c,x,y,open){actor(c,'bell',x,y,{scale:4,on:open,theme:'bell'});}
function character(c,g){
 const p=g.p,animated=skillOn(g,'animation');
 // Plant boots in world space before applying body lean or squash. Cosmetic only.
 for(let n=0;n<2;n++){
  const phase=(p.phase+n*.5)%1,footX=animated&&p.feet[n]!==null?p.feet[n]:p.x+Math.sin(phase*Math.PI*2)*10;
  const footY=p.y+(p.grounded?-Math.max(0,Math.cos(phase*Math.PI*2))*7:-4);
  const y=animated&&p.feet[n]!==null?p.y:footY;
  line(c,[[p.x+(n?5:-5),p.y-13],[Math.round(footX),Math.round(y-3)]],'#303842',6);
  c.fillStyle='#303842';c.fillRect(Math.round(footX)-3,Math.round(y)-4,6,4);
 }
 c.save();c.translate(Math.round(p.x),Math.round(p.y));
 if(animated){c.rotate(p.vx/290*.09);if(p.land>0)c.scale(1.18,.82);else if(!p.grounded)c.scale(.9,1.12);}
 actor(c,'hero',0,0,{scale:3,facing:p.facing<0?'left':'right',on:true,feet:false});c.restore();
}
function platform(c,g){c.save();c.translate(-Math.round(g.camera.x),0);
 for(let n=0;n<12;n++){const x=n*310;c.fillStyle=PALETTES.garden.foliage.dark;c.fillRect(x,270,192,270);c.fillRect(x+48,222,96,48);}
 for(const s of platforms){terrain(c,s);for(let x=s.x+50;x<s.x+s.w-20;x+=144)actor(c,'fern',x,s.y,{scale:2});}
 for(const [n,l] of lights.entries())if(!g.collected[n])actor(c,'moth',l.x,l.y+14,{scale:2,frame:Math.floor(g.time*4)});
 for(const [n,x,y] of [[1,1200,380],[2,1950,410]])actor(c,'hearth',x,y,{scale:3,on:g.checkpoint>=n,frame:Math.floor(g.time*4)});
 archway(c,3100,420,g.collected.every(Boolean));character(c,g);
 text(c,'THE FLOATING GARDENS',120,170,13);text(c,'small steps · long horizons',120,193,13,mint);c.restore();
}
function combat(c,g){terrain(c,{x:70,y:410,w:820},'stone');
 for(let n=0;n<6;n++)actor(c,'fern',135+n*140,410,{scale:4,theme:'root'});
 const e=g.enemy,winding=e.phase>=.9&&e.phase<1.6,striking=e.phase>=1.6&&e.phase<1.86,recoil=skillOn(g,'combat')&&g.impact>0?Math.sin(g.impact*45)*8:0;
 if(winding||striking){c.fillStyle=striking?'rgba(222,119,99,.3)':'rgba(245,189,98,.12)';c.fillRect(e.x-155,399,310,11);line(c,[[e.x-155,410],[e.x+155,410]],striking?red:gold,3);}
 actor(c,'keeper',e.x+recoil,410,{scale:7,theme:'stone'});
 // Retain the raised / extended weapon silhouettes and exact attack telegraph.
 const arm=winding?[-43,-100]:striking?[-105,-43]:[-42,-40];
 line(c,[[e.x+recoil-21,345],[e.x+recoil+arm[0],410+arm[1]]],ink,9);
 actor(c,'stone',e.x+recoil+arm[0],422+arm[1],{scale:2,theme:winding?'bell':'stone'});
 character(c,g);if(g.guard)ring(c,g.p.x+g.p.facing*22,375,25,mint,5);
 if(g.attack){const t=g.attack.age,x=g.p.x+g.p.facing*(t<.14?12:58);line(c,[[g.p.x,380],[x,352+t*50]],cream,7);}
 if(skillOn(g,'combat')&&g.impact>0){c.save();c.translate(e.x-22,365);c.rotate(g.impact*10);for(let n=0;n<6;n++){c.rotate(Math.PI/3);line(c,[[13,0],[36,0]],cream,4);}c.restore();}
 text(c,winding?'A swing is coming':striking?'Step clear or guard':'An opening to strike',480,135,23,cream,'center');text(c,'Land eight hits · Hits taken are counted, not punished with a restart',480,165,14,mint,'center');
}
function board(c,water=false,time=0){
 field(c,'wall',65,65,830,420,{theme:water?'water':'garden'});
 field(c,water?'water':'floor',83,83,794,384,{theme:water?'water':'garden',frame:Math.floor(time*3)});
}
function vehicle(c,g){board(c,true,g.time);field(c,'hedge',330,235,300,75);const next=buoys[g.gate];
 for(let n=0;n<4;n++){const b=buoys[n],active=next&&b.x===next.x&&b.y===next.y;ring(c,b.x,b.y,42,active?gold:'#a1bba2',active?4:2);actor(c,'lily',b.x,b.y+12,{scale:2,theme:'water'});text(c,String(n+1),b.x,b.y-22,14,cream,'center');}
 const p=g.p,v=g.vehicle;c.save();c.translate(Math.round(p.x),Math.round(p.y));c.rotate(v.angle);actor(c,'skiff',0,24,{scale:3,theme:'water',on:v.boost>0});if(v.boost>0)line(c,[[-24,0],[-42,0]],gold,6);c.restore();
 if(skillOn(g,'vehicle')){round(c,355,490,250,8,4,ink);round(c,355,490,250*(v.drift/.85),8,4,v.drift>=.8?gold:mint);text(c,v.drift>=.8?'READY · release drift':'Hold drift through a turn',480,522,14,cream,'center');}
 else text(c,'Hold drift through a turn, then release to boost',480,518,14,cream,'center');
}
function command(c,g){board(c);for(let n=0;n<3;n++){const d=docks[n];ring(c,d.x,d.y,53,n===g.dock?gold:PALETTES.garden.dark,n===g.dock?4:2);actor(c,'socket',d.x,d.y+16,{scale:2,on:n===g.dock});text(c,String(n+1),d.x,d.y-29,18,ink,'center');}
 if(g.order){const o=g.order;actor(c,'sign',o.x,o.y,{scale:2});if(skillOn(g,'command')&&g.orderFlash>0)ring(c,o.x,o.y,18+(1-g.orderFlash/.45)*35,cream,2);}
 for(const u of g.units){const moving=u.target&&!u.arrived,dx=(u.target?.x??u.x)-u.x,dy=(u.target?.y??u.y)-u.y;
 actor(c,'hero',u.x,u.y+12,{scale:2,frame:moving?Math.floor(g.time*8):0,facing:Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down',on:true});
 if(u.flash>0)ring(c,u.x,u.y-4,19,cream,3);
 if(skillOn(g,'command')&&u.arrived)diamond(c,u.x,u.y-28,4,ink);
 }
 text(c,'Three docks. Five little carriers.',480,42,19,cream,'center');text(c,'Click a destination · orders remain active until replaced',480,520,14,cream,'center');
}
function garden(c,g){board(c);const guided=g.tuned;
 line(c,[[480,435],[480,300],[255,255],[255,130]],guided?'#e4e3a1':'#b2bf82',guided?30:19);line(c,[[480,300],[690,300],[780,155]],guided?'#c6ad83':'#b2bf82',guided?30:19);
 for(let n=0;n<12;n++){const x=120+(n*103)%720,y=205+(n*71)%180;if(Math.abs(x-480)<70)continue;actor(c,'fern',x,y+20,{scale:3});}
 seals.forEach((s,n)=>{
 actor(c,g.found[n]?'hearth':'socket',s.x,s.y+20,{scale:3,on:g.found[n]});
 if(!g.found[n]){if(n)diamond(c,s.x,s.y-10,11,gold);else{c.fillStyle=cream;c.fillRect(s.x-10,s.y-22,15,20);c.fillStyle=PALETTES.garden.dark;c.fillRect(s.x-3,s.y-25,12,17);}}
 if(guided){actor(c,n?'fern':'spring',s.x-44,s.y,{scale:2});line(c,[[s.x,s.y-24],[s.x,s.y-52]],ink,3);text(c,n?'DIAMOND GROVE':'CRESCENT WELL',s.x,s.y-60,12,ink,'center');}
 });
 archway(c,arch.x,arch.y,g.found.every(Boolean));const p=g.p,facing=Math.abs(p.vx)>Math.abs(p.vy)?p.vx<0?'left':'right':p.vy<0?'up':'down';
 actor(c,'hero',p.x,p.y+16,{scale:3,facing,frame:Math.hypot(p.vx,p.vy)>5?Math.floor(g.time*8):0,on:true});
 let note='Find both seals, then return to the arch.';if(guided){note=g.found.every(Boolean)?'Both seals answer. Return to the glowing arch.':g.found[0]?'The diamond grove is still waiting.':g.found[1]?'The crescent well is still waiting.':'Two paths, two seals. Choose either.';if(g.found.every(Boolean))ring(c,arch.x,arch.y,42,gold,3);}
 text(c,note,480,40,19,cream,'center');text(c,'Walk over a seal to collect it · either order works',480,521,14,cream,'center');
}
export function render(c,g){c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);backdrop(c);if(g.kind==='platform')platform(c,g);else if(g.kind==='combat')combat(c,g);else if(g.kind==='vehicle')vehicle(c,g);else if(g.kind==='command')command(c,g);else garden(c,g);
 for(const e of g.effects){const age=g.time-e.at;if(age<0||age>.45)continue;const x=e.x-(g.kind==='platform'?g.camera.x:0);c.save();c.globalAlpha=1-age/.45;ring(c,x,e.y,8+age*65,e.type==='hurt'?red:gold,3);c.restore();}
 if(g.won){round(c,280,205,400,105,20,'#14383eee');text(c,'A little journey, complete.',480,249,26,cream,'center');text(c,'Rate this run, then try the other version.',480,280,15,mint,'center');}}

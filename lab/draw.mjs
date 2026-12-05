import {W,H,platforms,lights,buoys,docks,seals,arch,skillOn,progress} from './core.mjs';
const ink='#193b42',cream='#fff1c9',gold='#f5bd62',mint='#87cbb3',red='#de7763';
function round(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function text(c,s,x,y,size=14,color=cream,align='left'){c.fillStyle=color;c.font=`${size>=22?'600':'500'} ${size}px system-ui`;c.textAlign=align;c.fillText(s,x,y);}
function diamond(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();c.fill();}
function ring(c,x,y,r,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
function backdrop(c){const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#17353e');gr.addColorStop(1,'#426569');c.fillStyle=gr;c.fillRect(0,0,W,H);circle(c,800,95,34,'#dfd4ab');for(let n=0;n<40;n++){const x=(n*173+59)%960,y=(n*71+29)%270;circle(c,x,y,n%3===0?1.5:.8,'#809b99');}}
function archway(c,x,y,open){round(c,x-25,y-70,50,70,24,open?gold:'#65918a');round(c,x-16,y-53,32,53,16,ink);diamond(c,x,y-62,6,open?cream:mint);}
function character(c,g,ground=true){const p=g.p,animated=skillOn(g,'animation');c.save();c.translate(p.x,p.y);let sx=1,sy=1;if(animated){if(p.land>0){sx=1.18;sy=.82;}else if(!p.grounded){sx=.9;sy=1.12;}c.rotate(p.vx/290*.09);}c.scale(sx,sy);
 c.fillStyle='rgba(9,30,36,.25)';c.beginPath();c.ellipse(0,3,18,5,0,0,Math.PI*2);c.fill();
 if(ground){for(let n=0;n<2;n++){const phase=(p.phase+n*.5)%1;let footX=Math.sin(phase*Math.PI*2)*10,footY=0;if(animated&&p.feet[n]!==null){footX=p.feet[n]-p.x;}else footY=p.grounded?-Math.max(0,Math.cos(phase*Math.PI*2))*7:-4;
 line(c,[[n?5:-5,-16],[footX*.55,-8],[footX,footY]],'#e4d3aa',4);}}
 round(c,-12,-37,24,23,7,'#eaa86b');circle(c,0,-42,11,'#f2dfb5');round(c,-13,-53,26,8,4,ink);circle(c,p.facing*5,-43,1.6,ink);
 line(c,[[-9,-30],[-19,-17],[-23,-22]],'#c9dbbd',4);c.fillStyle=gold;c.fillRect(-27,-24,9,11);c.restore();}
function platform(c,g){c.save();c.translate(-g.camera.x,0);for(let n=0;n<12;n++){const x=n*310;line(c,[[x-80,520],[x+130,210],[x+390,520]],'#34565c',60);}
 for(const s of platforms){round(c,s.x,s.y,s.w,44,10,'#526e62');round(c,s.x,s.y,s.w,8,4,'#a6c7a0');for(let x=s.x+25;x<s.x+s.w;x+=67){line(c,[[x,s.y+11],[x-5,s.y+30]],'#718a69',2);}}
 for(const [n,l] of lights.entries()){if(!g.collected[n]){ring(c,l.x,l.y,13,'#90b39e');diamond(c,l.x,l.y,7,gold);}}
 for(const [n,x,y] of [[1,1200,380],[2,1950,410]]){line(c,[[x,y],[x,y-56]],cream,2);c.fillStyle=g.checkpoint>=n?gold:mint;c.fillRect(x,y-56,23,16);}
 archway(c,3100,420,g.collected.every(Boolean));character(c,g);
 text(c,'THE FLOATING GARDENS',120,190,13,'#b2ccc1');text(c,'small steps · long horizons',120,213,13,'#87aaa4');c.restore();
}
function combat(c,g){round(c,70,410,820,45,14,'#557365');round(c,70,410,820,7,4,mint);for(let n=0;n<6;n++){const x=135+n*140;line(c,[[x,410],[x,260]],'#426568',9);circle(c,x,248,12,'#60817a');}
 const e=g.enemy,winding=e.phase>=.9&&e.phase<1.6,striking=e.phase>=1.6&&e.phase<1.86;const recoil=skillOn(g,'combat')&&g.impact>0?Math.sin(g.impact*45)*8:0;
 if(winding||striking){c.fillStyle=striking?'rgba(222,119,99,.3)':'rgba(245,189,98,.12)';c.fillRect(e.x-155,399,310,11);line(c,[[e.x-155,410],[e.x+155,410]],striking?red:gold,3);}
 c.save();c.translate(e.x+recoil,410);line(c,[[-18,0],[-12,-28],[12,-28],[18,0]],'#a1bdb3',7);round(c,-27,-84,54,58,13,winding?gold:'#91aaa0');circle(c,0,-92,22,'#d9d2af');round(c,-16,-97,32,6,3,ink);
 const arm=winding?[-43,-100]:striking?[-105,-43]:[-42,-40];line(c,[[-21,-65],arm],ink,9);circle(c,...arm,12,winding?gold:'#c8d3b8');c.restore();
 character(c,g);if(g.guard){ring(c,g.p.x+g.p.facing*22,375,25,mint,5);}if(g.attack){const t=g.attack.age;const x=g.p.x+g.p.facing*(t<.14?12:58);line(c,[[g.p.x,380],[x,352+t*50]],cream,7);}
 if(skillOn(g,'combat')&&g.impact>0){c.save();c.translate(e.x-22,365);c.rotate(g.impact*10);for(let n=0;n<6;n++){c.rotate(Math.PI/3);line(c,[[13,0],[36,0]],cream,4);}c.restore();}
 text(c,winding?'A swing is coming':striking?'Step clear or guard':'An opening to strike',480,135,23,cream,'center');text(c,'Land eight hits · Hits taken are counted, not punished with a restart',480,165,14,'#adc9bf','center');
}
function board(c){round(c,65,65,830,420,36,'#65877b');round(c,83,83,794,384,28,'#7e9d85');for(let n=0;n<45;n++){const x=100+(n*113)%750,y=98+(n*89)%350;circle(c,x,y,3,'#8ca88e');}}
function vehicle(c,g){board(c);round(c,330,235,300,75,23,'#36575b');for(let n=0;n<7;n++){circle(c,355+n*40,266,16,n%2?'#486c65':'#587e68');}const next=buoys[g.gate];
 for(let n=0;n<4;n++){const b=buoys[n],active=next&&b.x===next.x&&b.y===next.y;ring(c,b.x,b.y,42,active?gold:'#a1bba2',active?4:2);circle(c,b.x,b.y,9,active?cream:'#547d72');text(c,String(n+1),b.x,b.y+5,14,ink,'center');}
 const p=g.p,v=g.vehicle;c.save();c.translate(p.x,p.y);c.rotate(v.angle);c.fillStyle=v.boost>0?gold:cream;c.beginPath();c.moveTo(25,0);c.lineTo(-18,-13);c.lineTo(-10,0);c.lineTo(-18,13);c.closePath();c.fill();round(c,-8,-5,16,10,4,ink);if(v.boost>0){line(c,[[-18,0],[-42,0]],gold,6);}c.restore();
 if(skillOn(g,'vehicle')){round(c,355,490,250,8,4,'#193b42');round(c,355,490,250*(v.drift/.85),8,4,v.drift>=.8?gold:mint);text(c,v.drift>=.8?'READY · release drift':'Hold drift through a turn',480,522,14,cream,'center');}
 else text(c,'Hold drift through a turn, then release to boost',480,518,14,cream,'center');
}
function command(c,g){board(c);for(let n=0;n<3;n++){const d=docks[n];ring(c,d.x,d.y,53,n===g.dock?gold:'#a8bda3',n===g.dock?4:2);text(c,String(n+1),d.x,d.y+8,23,ink,'center');}
 if(g.order){const o=g.order;line(c,[[o.x,o.y],[o.x,o.y-36]],cream,2);c.fillStyle=gold;c.fillRect(o.x,o.y-36,18,12);if(skillOn(g,'command')&&g.orderFlash>0)ring(c,o.x,o.y,18+(1-g.orderFlash/.45)*35,cream,2);}
 for(const u of g.units){circle(c,u.x+2,u.y+7,13,'#567868');round(c,u.x-10,u.y-12,20,22,7,u.flash>0?cream:'#e7b075');circle(c,u.x,u.y-14,8,cream);circle(c,u.x+3,u.y-16,1.5,ink);if(skillOn(g,'command')&&u.arrived){circle(c,u.x,u.y-28,4,mint);}}
 text(c,'Three docks. Five little carriers.',480,42,19,cream,'center');text(c,'Click a destination · orders remain active until replaced',480,520,14,cream,'center');
}
function garden(c,g){board(c);const guided=g.tuned;
 line(c,[[480,435],[480,300],[255,255],[255,130]],guided?'#b9c3a0':'#93ac91',guided?30:19);line(c,[[480,300],[690,300],[780,155]],guided?'#c6ad83':'#93ac91',guided?30:19);
 for(let n=0;n<12;n++){let x=120+(n*103)%720,y=205+(n*71)%180;if(Math.abs(x-480)<70)continue;circle(c,x,y+12,20,'#62836e');circle(c,x,y,17,'#3c6b61');circle(c,x-6,y-5,10,'#4b7a68');}
 seals.forEach((s,n)=>{round(c,s.x-25,s.y-15,50,30,10,g.found[n]?'#49796b':'#c1c9a1');if(!g.found[n]){if(n)diamond(c,s.x,s.y-10,11,gold);else{circle(c,s.x,s.y-12,12,cream);circle(c,s.x+6,s.y-16,10,'#c1c9a1');}}
 if(guided){line(c,[[s.x,s.y-24],[s.x,s.y-52]],cream,3);text(c,n?'DIAMOND GROVE':'CRESCENT WELL',s.x,s.y-60,12,cream,'center');}});
 archway(c,arch.x,arch.y,g.found.every(Boolean));circle(c,g.p.x,g.p.y+3,12,'#456e63');circle(c,g.p.x,g.p.y-5,11,cream);round(c,g.p.x-9,g.p.y+1,18,15,5,'#e7ac72');
 let note='Find both seals, then return to the arch.';if(guided){note=g.found.every(Boolean)?'Both seals answer. Return to the glowing arch.':g.found[0]?'The diamond grove is still waiting.':g.found[1]?'The crescent well is still waiting.':'Two paths, two seals. Choose either.';
 if(g.found.every(Boolean)){ring(c,arch.x,arch.y,42,gold,3);}}
 text(c,note,480,40,19,cream,'center');text(c,'Walk over a seal to collect it · either order works',480,521,14,cream,'center');
}
export function render(c,g){c.clearRect(0,0,W,H);backdrop(c);if(g.kind==='platform')platform(c,g);else if(g.kind==='combat')combat(c,g);else if(g.kind==='vehicle')vehicle(c,g);else if(g.kind==='command')command(c,g);else garden(c,g);
 for(const e of g.effects){const age=g.time-e.at;if(age<0||age>.45)continue;const x=e.x-(g.kind==='platform'?g.camera.x:0);c.save();c.globalAlpha=1-age/.45;ring(c,x,e.y,8+age*65,e.type==='hurt'?red:gold,3);c.restore();}
 if(g.won){round(c,280,205,400,105,20,'#14383eee');text(c,'A little journey, complete.',480,249,26,cream,'center');text(c,'Rate this run, then try the other version.',480,280,15,'#b2cfc0','center');}}

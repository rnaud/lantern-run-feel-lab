// Position-only pickup collector: no future timers, invulnerability or hidden AI
// state. A repeatable difficulty signal, not a human playtest or proof of fun.
export function probe(api,seeds=8,ticks=7200){const results=[];for(let i=0;i<seeds;i++){
 const r=api.createRun('balance-'+i);let firstUpgrade=null;
 for(let t=0;t<ticks&&r.status!=='dead'&&r.status!=='won';t++){
  if(r.status==='upgrade'){firstUpgrade??=r.tick;const order=['bow','sword','vitality','boomerang','rod','magnet','ocarina','bracelet','boots'];api.choose(r,[...r.offers].sort((a,b)=>(order.indexOf(a)<0?99:order.indexOf(a))-(order.indexOf(b)<0?99:order.indexOf(b)))[0]);}
  const s=r.s,drops=s.pickups.filter(p=>p.age>=24).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y)),goal=drops[0]||{x:20+8*Math.cos(t/500),y:16+8*Math.sin(t/500)};
  let dx=goal.x-s.x,dy=goal.y-s.y,n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;
  for(const e of r.c.enemies){const x=s.x-e.x,y=s.y-e.y,d=Math.hypot(x,y);if(d>0&&d<2.8){dx+=x/d*(2.8-d)*1.8;dy+=y/d*(2.8-d)*1.8;}}
  if(s.x<3)dx+=3;if(s.x>36)dx-=3;if(s.y<3)dy+=3;if(s.y>28)dy-=3;
  api.step(r,{left:dx<-.2,right:dx>.2,up:dy<-.2,down:dy>.2});
 }
 results.push({seed:r.seed,seconds:Math.round(r.tick/60),level:r.level,kills:r.kills,health:r.s.health,status:r.status,firstUpgradeSeconds:firstUpgrade&&Math.round(firstUpgrade/60)});
 }return results;}

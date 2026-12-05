import {rng} from './seed.mjs?v=living-4';
export const WIDTH=80,HEIGHT=64;
export const PROFILES={
 riverlands:{name:'Riverlands',mood:'meadow',description:'A winding river divides open fields; bridges gather the roads.',trees:.62,fields:150},
 lakecountry:{name:'Lake country',mood:'garden',description:'Settlements face inland lakes, with roads wrapping their shores.',trees:.74,fields:170},
 woodlands:{name:'Deep woodland',mood:'forest',description:'Small clearings and long forest paths connect scattered settlements.',trees:.97,fields:95},
 straits:{name:'The straits',mood:'coast',description:'Channels separate several shores; narrow crossings become landmarks.',trees:.56,fields:120}
};
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
// Geographic decisions are independent of which demo entry point hosts them.
export function planWorld(seed,startAttempt=0){
 const r=rng(seed+':climate'),kind=Object.keys(PROFILES)[Math.floor(r()*4)],profile=PROFILES[kind];
 const spec={kind,...profile,axis:r()<.5?'horizontal':'vertical',phase:r()*Math.PI*2,townCount:2+Math.floor(r()*3),treeDensity:profile.trees*(.86+r()*.14),fieldCount:Math.round(profile.fields*(.8+r()*.4))};
 // Bounded deterministic candidate search. Failed packing changes the proposed
 // geography, never falls back to a fixed hand-positioned layout.
 for(let attempt=startAttempt;attempt<256;attempt++){
  const g=rng(seed+':geography:'+attempt),phase=spec.phase+g(),cx=38+g()*4,cy=30+g()*4,rx=36+g()*3,ry=28+g()*3;
  const coastStrength=.1+g()*.09,riverOffset=(g()-.5)*14,riverWidth=1.5+g()*.7,bend=1+g()*2;
  const lakes=Array.from({length:kind==='lakecountry'?2:kind==='woodlands'?1:0},()=>({x:24+g()*32,y:18+g()*28,rx:kind==='woodlands'?3+g()*3:5+g()*5,ry:kind==='woodlands'?3+g()*2:4+g()*4}));
  const water=Array.from({length:HEIGHT},(_,y)=>Array.from({length:WIDTH},(_,x)=>{
   const dx=(x-cx)/rx,dy=(y-cy)/ry;
   const angle=Math.atan2(dy,dx);const coast=dx*dx+dy*dy+coastStrength*Math.sin(angle*3+phase)+.07*Math.cos(angle*5-phase)+.035*Math.sin(x*.22+phase)>1||x<2||y<2||x>=WIDTH-2||y>=HEIGHT-2;
   const cross=spec.axis==='vertical'?x-cx:y-cy,along=spec.axis==='vertical'?y:x;
   const river=Math.abs(cross-riverOffset-Math.sin(along*.085+phase)*bend)<riverWidth;
   const secondary=Math.abs((spec.axis==='vertical'?y-cy:x-cx)-Math.sin(along*.04+phase)*1.5)<1.7;
   return coast||((kind==='riverlands'||kind==='straits')&&river)||(kind==='straits'&&secondary)||lakes.some(l=>((x-l.x)/l.rx)**2+((y-l.y)/l.ry)**2<1);
  }));
  // Terrain distance supports relative siting: homes need complete dry yards;
  // waterside preference is a score, never permission to build into a lake.
  const distance=water.map(row=>row.map(v=>v?0:999)),queue=[];
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++)if(water[y][x])queue.push([x,y]);
  for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy]of [[0,1],[0,-1],[1,0],[-1,0]]){const xx=x+dx,yy=y+dy;if(distance[yy]?.[xx]>distance[y][x]+1){distance[yy][xx]=distance[y][x]+1;queue.push([xx,yy]);}}}
  const candidates=[];
  for(let y=8;y<HEIGHT-8;y++)for(let x=8;x<WIDTH-8;x++){
   let dry=true;for(let yy=y-6;yy<=y+6&&dry;yy++)for(let xx=x-6;xx<=x+6;xx++)if(water[yy][xx]){dry=false;break;}
   if(dry)candidates.push({x,y,shore:distance[y][x],noise:g()});
  }
  const chosen=[];
  function select(score){let best,bestScore=-Infinity;for(const p of candidates){if(chosen.some(q=>Math.abs(q.x-p.x)<16&&Math.abs(q.y-p.y)<15))continue;const s=score(p);if(s>bestScore){best=p;bestScore=s;}}if(best)chosen.push({...best});return chosen.at(-1);}
  if(!candidates.length)continue;
  select(p=>p.noise*20-Math.abs(p.shore-9));const home=chosen[0];
  // Teaching destination is close to home; the last destination is a frontier.
  select(p=>dist(p,home)>36||dist(p,home)<18?-Infinity:-Math.abs(dist(p,home)-25)+p.noise*7);if(chosen.length!==2)continue;
  for(let i=1;i<spec.townCount;i++)select(p=>Math.min(...chosen.map(q=>dist(p,q)))*.7-Math.abs(p.shore-9)*.8+p.noise*9);
  if(chosen.length!==spec.townCount+1)continue;
  select(p=>Math.min(...chosen.map(q=>dist(p,q)))+p.noise*10);
  select(p=>dist(p,home)<dist(chosen[1],home)+14?-Infinity:dist(p,home)*.6+Math.min(...chosen.map(q=>dist(p,q)))*.6+p.noise*7);
  if(chosen.length!==spec.townCount+3)continue;
  const towns=[chosen[0],...chosen.slice(2,spec.townCount+1)],shrines=[chosen[1],...chosen.slice(spec.townCount+1)];
  return {spec:{...spec,attempt,phase,coastStrength,riverWidth,lakes},water,towns,shrines};
 }
 throw Error('Could not fit a world with clear, separated settlements for seed '+seed);
}

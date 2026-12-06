import {rng} from '../world/seed.mjs';
import {cameraFor,insideView} from '../island/view.mjs?v=survival-2';
import {finishEnemy} from '../island/weapons.mjs?v=survival-fx-1';

export const REFILL_TICKS=60*60;
export const SPECIALS={
 treasure:{name:'Rupee cache',short:'CACHE',color:'#ffe18a',detail:'+6 XP',icon:'rupees'},
 heart:{name:'Heart bloom',short:'HEAL',color:'#ffa5b5',detail:'Restore 2 hearts',icon:'heart'},
 vacuum:{name:'Rupee vortex',short:'PULL',color:'#92e6ff',detail:'Pull all rupees for 8s',icon:'boomerang'},
 frenzy:{name:'Wildfire spark',short:'RUSH',color:'#ffc075',detail:'Faster attacks for 12s',icon:'rod'},
 nova:{name:'Starburst',short:'NOVA',color:'#d6b4ff',detail:'Clear visible foes; 4 damage to champion',icon:'powder'},
};
// A separate seed stream keeps landmarks independent of wave/offer randomness.
export function plantSpecials(area,seed){
 const random=rng(seed+':landmarks'),angle=random()*Math.PI*2,first=angle+.3;
 const kinds=Object.keys(SPECIALS);for(let i=kinds.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]];}
 const sites=[{id:'cache-start',kind:'treasure',x:20+Math.round(Math.cos(first)*4),y:16+Math.round(Math.sin(first)*4)}];
 for(let i=0;i<5;i++){const a=angle+i*Math.PI*2/5+(random()-.5)*.22;sites.push({id:'grove-'+i,kind:kinds[i],x:20+Math.round(Math.cos(a)*(11+random()*3)),y:16+Math.round(Math.sin(a)*(8+random()*3))});}
 const paint=(x,y,t)=>{if(x>=3&&y>=3&&x<area.w-3&&y<area.h-3)area.tiles[y][x]=t;};
 // An open, two-tile-wide loop with a branch from the starting clearing.
 const trail=(a,b)=>{let x=a.x,y=a.y;while(x!==b.x||y!==b.y){paint(x,y,'path');paint(x+1,y,'path');paint(x,y+1,'path');if(x!==b.x&&(y===b.y||random()<.5))x+=Math.sign(b.x-x);else y+=Math.sign(b.y-y);}paint(x,y,'path');};
 for(let i=1;i<=5;i++)trail(sites[i],sites[i%5+1]);
 trail({x:20,y:16},sites[0]);const nearest=sites.slice(1).sort((a,b)=>Math.hypot(a.x-sites[0].x,a.y-sites[0].y)-Math.hypot(b.x-sites[0].x,b.y-sites[0].y))[0];trail(sites[0],nearest);
 for(const p of [...sites,{x:20,y:16}])for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){if(Math.abs(x)+Math.abs(y)<=2)paint(p.x+x,p.y+y,'path');else if(area.tiles[p.y+y][p.x+x]!=='path')paint(p.x+x,p.y+y,'grass');}
 return sites;
}
export function createSpecials(sites){return {sites:sites.map(p=>({...p,readyAt:0,uses:0})),frenzyUntil:0,vacuumUntil:0,collected:0,last:null};}
export function specialReady(run,p){return run.tick>=p.readyAt;}
export function specialBlock(run,p){if(p.kind==='heart'&&run.s.health>=run.s.maxHealth)return 'Saved until you need healing';if(p.kind==='nova'){const view=cameraFor(run.w.areas.world,run.s.x,run.s.y,run.w.view);if(!run.c.projectiles.length&&!run.c.enemies.some(e=>e.hp>0&&!e.hidden&&insideView(view,e.x,e.y)))return 'Bring enemies into view';}return '';}
export function collectSpecial(run,p){
 const {s,c,p:player,specials:f}=run;
 if(run.status!=='playing'||s.health<=0||s.dead||c.deathTimer||player.height>=5||!f.sites.includes(p)||!specialReady(run,p)||Math.hypot(p.x-s.x,p.y-s.y)>.8||specialBlock(run,p))return false;
 // Commit once before applying any reward; staying on a plinth cannot farm it.
 p.readyAt=run.tick+REFILL_TICKS;p.uses++;f.collected++;const def=SPECIALS[p.kind];let detail=def.detail;
 if(p.kind==='treasure'){s.xp+=6;s.rupees=Math.min(999,s.rupees+30);}
 if(p.kind==='heart'){const heal=Math.min(4,s.maxHealth-s.health);s.health+=heal;detail='Recovered '+heal/2+' hearts';c.grace=Math.max(c.grace,60);}
 if(p.kind==='vacuum'){f.vacuumUntil=run.tick+480;s.xp+=2;detail='All-map rupee pull · 8s + 2 XP';}
 if(p.kind==='frenzy'){f.frenzyUntil=run.tick+720;for(const id of Object.keys(run.timers))run.timers[id]=0;}
 if(p.kind==='nova'){
  const view=cameraFor(run.w.areas.world,s.x,s.y,run.w.view);let count=0;
  for(const e of c.enemies)if(e.hp>0&&!e.hidden&&insideView(view,e.x,e.y)){
   const damage=e.elite?Math.min(4,e.hp):e.hp;e.hp-=damage;c.events.push({kind:'hit',x:e.x,y:e.y,enemyId:e.id,damage,attack:'starburst'});
   if(e.hp<=0){finishEnemy(run.w,s,c,e);count++;}else{e.stun=Math.max(e.stun||0,30);e.iframe=6;}
  }
  c.projectiles=[];c.grace=Math.max(c.grace,60);detail=count+' foes cleared · shots cleared';
 }
 f.last={name:def.name,detail,until:run.tick+240};c.events.push({kind:'special',specialKind:p.kind,x:p.x,y:p.y,name:def.name,detail});return true;
}
// Called after movement and before attacks/contact. Pickup and weapon rewards
// feed the normal death/drop/XP pipelines; no separate kill or XP counters.
export function tickSpecials(run){
 const {specials:f,s,c}=run;if(!f||s.health<=0||s.dead||c.deathTimer)return;
 for(const p of f.sites)collectSpecial(run,p);
 if(f.vacuumUntil>run.tick)for(const q of s.pickups)if(q.kind==='rupee'&&q.area===s.area&&q.age>=24){const dx=s.x-q.x,dy=s.y-q.y,d=Math.hypot(dx,dy);if(d>.05){const speed=Math.min(.5,d);q.x+=dx/d*speed;q.y+=dy/d*speed;}}
}

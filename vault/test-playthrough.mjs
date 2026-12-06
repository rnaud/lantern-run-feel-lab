// An observation-driven controller, not a human-readability or difficulty test.
import assert from 'node:assert/strict';
import {generate} from '../island/generate.mjs';import {initial,interact} from '../island/model.mjs';
import {controller,advance} from '../island/physics.mjs';import {createCombat,tickCombat,startSword,clearCombat} from '../island/combat.mjs';
import {tickWeapons,useEquipment} from '../island/weapons.mjs';import {tickVault} from '../island/vault.mjs';import {pathTo} from '../island/route-tools.mjs';
export function play(seed='journey-proof'){
 const w=generate(seed),s=initial(w);s.area='vault-foyer';s.x=5;s.y=6;let p=controller(s),c=createCombat(w,s),ticks=0;const trace=[];
 function step(input={}){ticks++;if(c.hitstop){c.hitstop--;return;}const old=s.area,transition=!!p.transition;advance(w,s,p,input,c);if(old!==s.area){clearCombat(c,s.area);trace.push({event:'enter',area:s.area,tick:ticks,health:s.health});}if(!transition&&!p.transition){tickWeapons(w,s,p,c,input);tickCombat(w,s,c,{x:s.x,y:s.y,height:p.height});}tickVault(w,s,p,c);p.events=[];c.events=[];assert(!s.dead,'controller died in '+s.area+' at '+ticks);}
 function direction(x,y){const dx=x-s.x,dy=y-s.y;return Math.abs(dx)>.07?{[dx>0?'right':'left']:true}:Math.abs(dy)>.07?{[dy>0?'down':'up']:true}:{};}
 function move(x,y){for(let n=0;n<900;n++){if(Math.hypot(s.x-x,s.y-y)<.1)return;step(direction(x,y));}throw Error('stuck '+s.area+' '+s.x+','+s.y+' to '+x+','+y);}
 function travel(x,y){const route=pathTo(w,s,x,y);assert(route,'route '+s.area+' '+x+','+y);for(const at of route)move(at.x,at.y);}
 function exit(to){const a=w.areas[s.area],l=a.links.find(l=>l.to===to);assert(l);const [dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[l.dir];travel(l.x-dx,l.y-dy);const old=s.area;for(let n=0;n<140&&s.area===old;n++)step({[l.dir]:true});assert.equal(s.area,to);while(p.transition)step();}
 function fight(){const area=s.area;let nav=null;for(let n=0;n<12000;n++){
   const enemies=c.enemies.filter(e=>(e.area||'world')===area&&e.hp>0);if(!enemies.length){trace.push({event:'clear',area,tick:ticks,health:s.health});return;}const e=enemies.sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0],d=Math.hypot(e.x-s.x,e.y-s.y);let target={x:e.x,y:Math.min(5.8,e.y+1.15)},input={};
   if(e.kind==='spiked-beetle'&&!e.flipped){target={x:e.x,y:Math.min(5.8,e.y+1.6)};s.equipment.selected='shield';useEquipment(w,s,p,c);input.toolHeld=true;}
   else if(e.kind==='moblin-king'&&!(['recover','exposed'].includes(e.state)&&e.timer>16)){const v=e.aim||[0,1],origin=e.target||{x:s.x,y:s.y},candidates=[-1,1].map(sign=>({x:origin.x-v[1]*2.4*sign,y:origin.y+v[0]*2.4*sign})).filter(q=>q.x>=1.2&&q.x<=7.5&&q.y>=1.2&&q.y<=5.8);target=candidates[0]||{x:e.x<4.5?7:2,y:e.y>3?1.5:5.5};} 
   else if(e.kind==='ghoma'){target={x:Math.max(1.2,Math.min(7.8,e.x)),y:Math.min(5.7,e.y+2)};s.equipment.selected='hookshot';if(e.open&&Math.abs(s.x-e.x)<.3){if(s.facing!=='up')input.up=true;else useEquipment(w,s,p,c);}}
   if(e.kind!=='ghoma'&&d<1.45&&(e.kind!=='moblin-king'||['recover','exposed'].includes(e.state)&&e.timer>16)&&(e.kind!=='spiked-beetle'||e.flipped)){if(Math.abs(e.x-s.x)>.3)input[e.x>s.x?'right':'left']=true;else input[e.y>s.y?'down':'up']=true;if(s.facing===(Math.abs(e.x-s.x)>.3?e.x>s.x?'right':'left':e.y>s.y?'down':'up'))startSword(s,c);}
   else {if(nav&&Math.hypot(nav.x-s.x,nav.y-s.y)<.1)nav=null;if(!nav){const path=pathTo(w,s,Math.round(target.x),Math.round(target.y));nav=path?.[0];}if(nav&&e.kind!=='moblin-king')Object.assign(input,direction(nav.x,nav.y));else Object.assign(input,direction(target.x,target.y));}
   // Maintain shield facing while stationary below the charging beetle.
   if(e.kind==='spiked-beetle'&&!e.flipped&&Math.abs(s.x-e.x)<.3&&s.y>e.y)input=s.facing==='up'?{toolHeld:true}:{up:true,toolHeld:true};
   if(e.kind==='ghoma'&&Math.abs(s.x-e.x)<.3&&s.facing!=='up')input={up:true};step(input);
  }throw Error('fight timed out '+area+' '+JSON.stringify(c.enemies.filter(e=>e.area===area)));}
 function chest(id){const o=w.areas[s.area].objects.find(o=>o.id===id);travel(o.x,o.y+1);step({up:true});interact(w,s);for(let i=0;i<40;i++)step();interact(w,s);step();}
 exit('vault-lesson');travel(s.stones[s.area].x-1,4);for(let i=0;i<160&&!s.solved.includes('vault-lesson');i++)step({right:true});assert(s.solved.includes('vault-lesson'));exit('vault-hub');exit('vault-guard');fight();exit('vault-sentinel');fight();exit('vault-item');chest('vault-hookshot');exit('vault-practice');travel(w.vault.mirror<0?6:3,3);step(w.vault.mirror<0?{left:true}:{right:true});s.equipment.selected='hookshot';assert(useEquipment(w,s,p,c));for(let i=0;i<100;i++)step();assert(s.solved.includes('vault-crossing'));exit('vault-lock');fight();exit('vault-boss');fight();exit('vault-reward');chest('vault-heart');assert(s.solved.includes('vault-complete'));exit('vault-boss');exit('vault-lock');exit('vault-hub');exit('vault-lesson');exit('vault-foyer');return {seed,ticks,health:s.health,trace,complete:true};
}
if(process.argv[1]?.endsWith('test-playthrough.mjs'))console.log(JSON.stringify(play(process.argv[2]),null,2));

import {DIRS} from './physics.mjs?v=world16-1';
// Native inventory/action sprites, with independently drawn chains and effect particles.
export function drawWeapons(ctx,skin,s,p,c,camera,area){const g=c.gear;if(!g)return;ctx.save();ctx.beginPath();ctx.rect(0,0,camera.width??160,camera.height??128);ctx.clip();ctx.translate(-camera.x,-camera.y);
 const item=(id,x,y)=>skin.item(ctx,id,x*16,y*16);
 for(const key of s.dug||[]){const [area,xy]=key.split(':');if(area===s.area){const [x,y]=xy.split(',').map(Number);ctx.fillStyle='#726438';ctx.fillRect(x*16+4,y*16+10,8,3);}}
 for(const b of g.bombs){if(b.age<65||Math.floor(b.age/3)%2)item('bombs',b.x,b.y);}
 for(const q of g.shots){if(q.kind==='hookshot'){ctx.fillStyle='#e8dcb1';const n=Math.ceil(Math.hypot(s.x-q.x,s.y-q.y)*4);for(let i=1;i<n;i++)ctx.fillRect(Math.round((s.x+(q.x-s.x)*i/n)*16+7),Math.round((s.y+(q.y-s.y)*i/n)*16+7),2,2);item('hookshot',q.x,q.y);}
 else if(q.kind==='bow'||q.kind==='bombArrow'){skin.action(ctx,'arrow-'+q.facing,q.x*16,q.y*16);if(q.kind==='bombArrow')item('bombs',q.x,q.y-.2);}
 else if(q.kind==='beam')skin.action(ctx,'sword-'+q.facing+'-2',q.x*16,q.y*16);
 else if(q.kind==='rod'){ctx.fillStyle=q.age%4<2?'#ffed9a':'#ee7c45';ctx.fillRect(q.x*16+4,q.y*16+4,8,8);ctx.fillStyle='#fff4c3';ctx.fillRect(q.x*16+6,q.y*16+5,4,5);}
 else if(q.kind==='thrown')skin.object(ctx,{type:q.object?.type||'rock',x:q.x,y:q.y-Math.sin(q.age/24*Math.PI)*.6,w:1,h:1},area,s,0,true);
 else {ctx.save();ctx.translate(q.x*16+8,q.y*16+8);ctx.rotate(Math.floor(q.age/4)*Math.PI/2);skin.item(ctx,'boomerang',-8,-8);ctx.restore();}}
 if(g.dashCharge){item('boots',s.x,s.y-.75);ctx.fillStyle='#fff2b3';ctx.fillRect(s.x*16+3,s.y*16+15,10,1);}if(g.dash&&g.dash%4<2){ctx.fillStyle='#d9c887';ctx.fillRect(s.x*16+2,s.y*16+14,3,2);ctx.fillRect(s.x*16+11,s.y*16+15,3,2);}
 const [dx,dy]=DIRS[s.facing];if(g.guard)item('shield',s.x+dx*.45,s.y+dy*.4);if(g.spin)skin.action(ctx,'sword-'+s.facing+'-2',s.x*16,s.y*16);
 if(g.charge>=40){ctx.strokeStyle='#fff4b2';ctx.strokeRect(s.x*16+1,s.y*16-1,14,17);}
 if(g.lock&&!g.shots.some(q=>q.kind==='hookshot'))item(s.equipment.selected,s.x+dx*.45,s.y+dy*.4);
 for(const e of g.effects){const x=e.x*16+8,y=e.y*16+8;if(e.kind==='explosion'){for(let i=0;i<4;i++)skin.effect(ctx,{kind:'death',age:Math.min(43,e.age+16),life:24-e.age,x:e.x+Math.cos(i*Math.PI/2)*e.age/24,y:e.y+Math.sin(i*Math.PI/2)*e.age/24});}else{ctx.fillStyle=e.kind==='dig'?'#ad8e52':'#fff2b3';for(let i=0;i<6;i++){const a=i*Math.PI/3+e.age*.06,r=4+e.age*.35;ctx.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),2,2);}}}
 ctx.restore();}

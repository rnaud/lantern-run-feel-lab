import {createAtlas,blit,sprite,text} from '../dungeon/tiles.mjs';
import {tileAt} from './world.mjs';
export function makeRenderer(world){
 const atlases=world.rooms.map(r=>createAtlas(world.seed+':conservatory:'+r.id,r.theme));
 function room(c,s,id,time,{player=true,inspect=false,visual=s}={}){
  const r=world.rooms[id],a=atlases[id],p=a.p,frame=Math.floor(time/260);c.imageSmoothingEnabled=false;
  for(let y=0;y<11;y++)for(let x=0;x<16;x++){
   let t=tileAt(world,s,id,x,y);if(t.startsWith('water'))t='water'+Math.floor(time/350)%3;
   blit(c,a,t,x*16,y*16);
   if(t.startsWith('water')){c.fillStyle=p.waterDark;if(!tileAt(world,s,id,x,y-1).startsWith('water'))c.fillRect(x*16,y*16,16,2);if(!tileAt(world,s,id,x-1,y).startsWith('water'))c.fillRect(x*16,y*16,1,16);c.fillStyle=p.shine;if(!tileAt(world,s,id,x,y+1).startsWith('water'))c.fillRect(x*16,y*16+15,16,1);}
  }
  const objects=r.objects.filter(o=>o.type!=='stone'&&!(o.type==='amber'&&s.pigments.includes(o.pigment))).map(o=>({...o}));
  if(id===11)objects.push({type:'stone',...s.stone});
  if(player)objects.push({type:'hero',x:visual.x,y:visual.y,player:true});
  objects.sort((a,b)=>a.y-b.y);
  for(const o of objects){
   const key=`${id}:${o.x}:${o.y}`,on=o.type==='hero'||(o.type==='hearth'&&s.lit.includes(key))||(o.type==='socket'&&id===11&&s.socket)||(o.type==='chest'&&s.opened.includes(key))||(o.type==='bell'&&s.won)||(o.type==='eye'&&id===s.room&&s.y===5);
   const dx=o.type==='mossling'?((Math.floor(time/600)+o.x)%4<2?0:2):0,dy=o.type==='skiff'||o.type==='moth'?frame%2:0;
   sprite(c,o.type,Math.round(o.x*16)+dx,Math.round(o.y*16)+dy-(o.player?2:0),{palette:p,on,frame:o.player?(visual.moving?Math.floor(time/100):0):frame,facing:o.player?s.facing:'down'});
  }
  if(id===9&&s.room===9&&s.y===5){c.fillStyle='#e8bd64';for(let x=50;x<206;x+=8)c.fillRect(x,5*16+8,2,1);}
  if(inspect&&player){const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[s.facing],x=s.x+d[0],y=s.y+d[1];c.strokeStyle='#fff6bf';c.lineWidth=1;c.strokeRect(x*16+.5,y*16+.5,15,15);}
 }
 return {atlases,room,draw(c,s,time,opts={}){
  c.fillStyle='#20382e';c.fillRect(0,0,256,192);c.save();c.translate(0,16);room(c,s,s.room,time,opts);c.restore();
  text(c,world.rooms[s.room].name,5,5,'#eee0a6');text(c,`${s.pigments.length}/5`,236,5,'#e8bd64');
 }};
}

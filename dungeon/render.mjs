import {createAtlas,blit,sprite,text} from './tiles.mjs';
import {tileAt,doorPoint} from './world.mjs';
export function makeRenderer(world){
  const atlases=world.rooms.map(r=>createAtlas(world.seed+':'+r.salt,r.theme));
  function room(c,s,time,visual={x:s.x,y:s.y}){
    const r=world.rooms[s.room],a=atlases[s.room],p=a.p,frame=Math.floor(time/240);
    c.imageSmoothingEnabled=false;
    for(let y=0;y<8;y++)for(let x=0;x<10;x++){
      const tile=tileAt(world,s,x,y);let name=tile;
      if(tile==='floor')name='floor'+((x*17+y*7+r.salt)%4);
      if(tile==='wall')name='wall'+((x*7+y*3+r.salt)%3);
      if(tile==='water')name='water'+Math.floor(time/350)%3;
      if(s.room===0&&tile==='floor'&&x===4)name='path';
      blit(c,a,name,x*16,y*16);
      if(tile==='water'){
        c.fillStyle=p.waterDark;
        if(tileAt(world,s,x,y-1)!=='water')c.fillRect(x*16,y*16,16,2);
        if(tileAt(world,s,x-1,y)!=='water')c.fillRect(x*16,y*16,1,16);
        c.fillStyle=p.shine;if(tileAt(world,s,x,y+1)!=='water')c.fillRect(x*16,y*16+14,16,1);
      }
      if(tile==='door'){
        const dir=Object.keys(r.exits).find(d=>doorPoint[d].x===x&&doorPoint[d].y===y);
        if(r.exits[dir]===6&&!s.gate){c.fillStyle=p.ink;for(let i=2;i<15;i+=4)c.fillRect(x*16+i,y*16+1,2,14);c.fillStyle='#e8bd64';c.fillRect(x*16+6,y*16+6,5,5);c.fillStyle=p.ink;c.fillRect(x*16+8,y*16+7,1,2);}
      }
    }
    for(const o of r.decor)sprite(c,o.type,o.x*16,o.y*16,{palette:p});
    const objects=r.objects.filter(o=>o.type!=='stone'&&!(o.type==='moth'&&s.moths[o.index]));
    for(const o of objects){
      let on=false;
      if(o.type==='hearth')on=s.hearths[o.index];if(o.type==='chest')on=s.keyTaken;if(o.type==='socket')on=s.socket;if(o.type==='bell')on=s.won;
      if(o.type==='lantern'&&s.lantern){c.fillStyle=p.dark;c.fillRect(o.x*16+4,o.y*16+11,8,3);continue;}
      sprite(c,o.type,o.x*16,o.y*16+(o.type==='moth'?(frame%2):0),{frame,on,palette:p});
    }
    if(s.room===3)sprite(c,'stone',s.stone.x*16,s.stone.y*16,{palette:p});
    if(r.trap){
      for(const x of [0,9])sprite(c,'eye',x*16,r.trap.y*16,{palette:p,on:s.phase===1});
      if(s.phase){c.fillStyle='#e8bd64';for(let x=20;x<140;x+=8)c.fillRect(x,r.trap.y*16+7,3,1);}
    }
    // Small ambient creatures stay in their own edge niches and have no hidden collision.
    for(const [i,o]of r.mosslings.entries())sprite(c,'mossling',o.x*16+((Math.floor(time/600)+i)%4<2?0:2),o.y*16,{frame,palette:p});
    sprite(c,'hero',Math.round(visual.x*16),Math.round(visual.y*16)-2,{frame:visual.moving?Math.floor(time/100):0,facing:s.facing,on:s.lantern,palette:p});
    if(s.won){c.fillStyle=p.light;for(let i=0;i<12;i++){const x=(i*37+Math.floor(time/45))%160,y=(i*19+Math.floor(time/70))%128;c.fillRect(x,y,1,2);}}
  }
  const temp=()=>{const t=document.createElement('canvas');t.width=160;t.height=128;return t;};
  const previous=temp(),current=temp();
  function hud(c,s){
    c.fillStyle='#283a39';c.fillRect(0,0,160,16);c.fillStyle='#95a875';c.fillRect(0,15,160,1);
    for(let i=0;i<3;i++){c.fillStyle=i<s.hp?'#d98a68':'#5b7160';const x=4+i*9;c.fillRect(x,4,3,5);c.fillRect(x+4,4,3,5);c.fillRect(x+1,6,5,4);c.fillRect(x+2,10,3,1);}
    text(c,s.lantern?'LIT':'---',38,6,'#e8c77b');text(c,`${s.hearths.filter(Boolean).length}/2`,69,6,'#dce0ad');
    // Key silhouette, permanent gate state indicated by its acquired outline.
    c.fillStyle=s.key?'#e8c77b':s.gate?'#9db88a':'#536a58';c.fillRect(94,5,4,4);c.fillRect(97,7,7,2);c.fillRect(101,8,1,3);
    text(c,`${s.moths.filter(Boolean).length}/3`,119,6,'#dacbdc');
  }
  function map(c,s){
    c.fillStyle='#273e39';c.fillRect(7,20,146,118);c.fillStyle='#bbca95';c.fillRect(9,22,142,1);text(c,'THE RAINBELL SHRINE',43,27);
    for(const r of world.rooms){const x=43+r.map[0]*26,y=42+r.map[1]*23,seen=s.visited.includes(r.id);
      c.fillStyle=seen?'#809c75':'#425b4a';c.fillRect(x,y,21,18);c.fillStyle=seen?'#bdc997':'#425b4a';c.fillRect(x+2,y+2,17,14);
      if(seen){for(const dir of Object.keys(r.exits)){c.fillStyle='#809c75';if(dir==='right')c.fillRect(x+21,y+7,5,4);if(dir==='down')c.fillRect(x+8,y+18,4,5);}}
      if(r.id===s.room){c.fillStyle='#b25c4d';c.fillRect(x+8,y+6,5,6);}else if((r.id===7&&s.hearths[0])||(r.id===8&&s.hearths[1])){c.fillStyle='#ae714c';c.fillRect(x+9,y+5,3,7);}else if(r.id===6&&seen)text(c,'B',x+9,y+6,'#536347');
    }
    text(c,'YOU     HEARTHS '+s.hearths.filter(Boolean).length+'/2',38,116);text(c,'M OR ACTION TO RETURN',39,128,'#9eb68a');
  }
  return {atlases,draw(c,s,time,{visual,transition,mapOpen=false,reduced=false}={}){
    c.imageSmoothingEnabled=false;c.fillStyle='#273e39';c.fillRect(0,0,160,144);
    const clock=reduced?0:time;
    if(transition&&!reduced){
      room(previous.getContext('2d'),transition.from,clock);room(current.getContext('2d'),s,clock,visual);
      const progress=Math.min(1,(time-transition.start)/240),dirs={up:[0,128],down:[0,-128],left:[160,0],right:[-160,0]},[dx,dy]=dirs[transition.dir];
      const x=Math.round(dx*progress),y=Math.round(dy*progress);c.save();c.beginPath();c.rect(0,16,160,128);c.clip();c.drawImage(previous,x,16+y);c.drawImage(current,x-dx,16+y-dy);c.restore();
    }else{c.save();c.translate(0,16);room(c,s,clock,visual);c.restore();}
    hud(c,s);if(mapOpen)map(c,s);
  }};
}

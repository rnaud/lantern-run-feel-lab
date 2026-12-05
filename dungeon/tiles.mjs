import {material,colorsFor} from './materials.mjs';
import {PALETTES} from './palettes.mjs';
export {PALETTES} from './palettes.mjs';
export function createAtlas(seed,theme){
  const p=PALETTES[theme],canvas=document.createElement('canvas');canvas.width=16*16;canvas.height=16;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const names=[],add=(name,paint)=>{const index=names.length;names.push(name);c.save();c.translate(index*16,0);paint((x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);});c.restore();};
  const indexed=(name,family,variant=0,frame=0)=>add(name,f=>{const pixels=material(family,seed,variant,frame,theme),colors=colorsFor(family,p);for(let y=0;y<16;y++)for(let x=0;x<16;x++)f(x,y,1,1,colors[pixels[y*16+x]]);});
  for(let n=0;n<4;n++)indexed('floor'+n,'floor',n);
  for(let n=0;n<3;n++)indexed('wall'+n,'wall',n);
  indexed('hedge','hedge');
  add('pillar',f=>{f(0,0,16,16,p.floor);f(2,3,12,12,p.ink);f(3,2,10,12,p.dark);f(2,1,12,4,p.light);f(3,5,10,2,p.mid);f(4,7,2,5,p.light);f(8,7,3,5,p.mid);f(2,13,12,2,p.mid);});
  for(let n=0;n<3;n++)indexed('water'+n,'water',0,n);
  indexed('roots','roots');
  add('grate',f=>{const m=p.metal;f(0,0,16,16,p.floor);f(0,1,16,2,m.ink);for(let x=1;x<16;x+=4){f(x,3,2,12,m.dark);f(x,3,1,11,m.light);}f(0,13,16,2,m.ink);});
  add('door',f=>{f(0,0,16,16,p.ink);f(2,2,12,14,p.floor);f(0,0,2,16,p.mid);f(14,0,2,16,p.mid);for(let y=2;y<16;y+=4){f(0,y,2,1,p.light);f(14,y,2,1,p.light);}f(3,14,10,1,p.fleck);});
  add('path',f=>{f(0,0,16,16,p.floor);f(2,2,12,12,p.path.light);f(3,3,10,10,p.path.mid);f(3,12,10,1,p.path.dark);});
  return {canvas,names,p,index:Object.fromEntries(names.map((name,i)=>[name,i]))};
}
export function blit(c,atlas,name,x,y){c.drawImage(atlas.canvas,atlas.index[name]*16,0,16,16,x,y,16,16);}
const FONT={A:['010','101','111','101','101'],B:['110','101','110','101','110'],C:['011','100','100','100','011'],D:['110','101','101','101','110'],E:['111','100','110','100','111'],F:['111','100','110','100','100'],G:['011','100','101','101','011'],H:['101','101','111','101','101'],I:['111','010','010','010','111'],J:['001','001','001','101','010'],K:['101','101','110','101','101'],L:['100','100','100','100','111'],M:['101','111','111','101','101'],N:['101','111','111','111','101'],O:['010','101','101','101','010'],P:['110','101','110','100','100'],Q:['010','101','101','111','011'],R:['110','101','110','101','101'],S:['011','100','010','001','110'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],V:['101','101','101','101','010'],W:['101','101','111','111','101'],X:['101','101','010','101','101'],Y:['101','101','010','010','010'],Z:['111','001','010','100','111'],'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['110','001','010','100','111'],'3':['110','001','010','001','110'],'4':['101','101','111','001','001'],'5':['111','100','110','001','110'],'6':['011','100','110','101','010'],'7':['111','001','010','010','010'],'8':['010','101','010','101','010'],'9':['010','101','011','001','110'],'/':['001','001','010','100','100'],'.':['000','000','000','000','010'],':':['000','010','000','010','000'],'!':['010','010','010','000','010'],'-':['000','000','111','000','000'],'?':['110','001','010','000','010']};
export function text(c,str,x,y,color='#e6dfb5',scale=1){c.fillStyle=color;for(const ch of str.toUpperCase()){const glyph=FONT[ch];if(glyph)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(glyph[j][i]==='1')c.fillRect(x+i*scale,y+j*scale,scale,scale);x+=4*scale;}}
export function sprite(c,type,x,y,{frame=0,facing='down',on=false,palette=PALETTES.stone,feet=true}={}){
  x=Math.round(x);y=Math.round(y);const p=palette;
  const f=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y+dy,w,h);};
  const ink='#303842',cream='#ffe0a0',orange='#ed7940',red='#b84057',gold='#ffd05d';
  if(type==='hero'){
    if(feet){f(4,13,9,2,p.dark);f(4,11+(frame%2),3,3,ink);f(9,12-(frame%2),3,3,ink);}
    f(4,7,8,6,ink);f(5,7,6,5,red);f(facing==='left'?2:12,8,2,3,cream);
    f(4,2,8,7,ink);f(5,3,6,5,cream);f(3,2,10,3,red);f(4,0,8,4,orange);f(5,0,6,1,gold);
    if(facing!=='up'){f(facing==='left'?5:9,5,1,2,ink);if(facing==='down')f(6,5,1,2,ink);}else f(4,4,8,3,orange);
    if(on){f(11,9,4,5,ink);f(12,10,2,3,gold);f(12,11,1,1,'#fff1b0');}
  } else if(type==='amber'){
    f(6,2,4,2,ink);f(4,4,8,8,ink);f(3,6,10,4,ink);f(6,12,4,2,ink);
    f(6,3,4,10,orange);f(5,5,6,6,gold);f(6,4,2,5,cream);f(8,10,2,2,orange);
  } else if(type==='skiff'){
    f(1,4,9,8,ink);f(3,3,7,10,ink);f(10,5,3,6,ink);f(13,7,2,2,ink);
    f(3,4,6,8,p.wood.mid);f(9,6,3,4,gold);f(3,4,7,2,cream);f(3,10,7,2,gold);
    f(5,6,4,4,p.dark);f(6,6,2,3,orange);f(6,6,2,1,cream);
    if(on){f(0,6,3,4,orange);f(0,7,2,2,cream);}
  } else if(type==='stone'){
    f(1,4,14,11,p.ink);f(2,2,12,11,p.dark);f(2,2,12,2,p.light);f(3,4,10,8,p.mid);f(5,5,6,5,p.ink);f(6,6,4,3,p.light);f(4,13,9,1,p.mid);
  } else if(type==='socket'){
    f(2,2,12,12,p.ink);f(3,3,10,10,on?'#d0ba69':p.dark);f(5,5,6,6,p.floor);f(6,6,4,4,on?gold:p.mid);
  } else if(type==='lantern'){
    f(3,11,10,4,p.dark);f(4,10,8,2,p.light);f(5,3,6,8,ink);f(6,4,4,5,gold);f(7,1,2,2,ink);f(7,5,1,3,cream);
  } else if(type==='chest'){
    f(2,4,12,11,ink);f(3,3,10,11,p.wood.mid);f(3,3,10,2,gold);f(3,7,10,2,ink);f(7,6,2,5,gold);f(3,12,10,2,p.wood.light);if(on){f(3,3,10,5,ink);f(3,2,10,2,p.wood.mid);}
  } else if(type==='hearth'){
    f(2,10,12,5,p.ink);f(3,10,10,3,p.mid);f(5,7,6,4,p.dark);f(6,8,4,2,p.ink);
    if(on){f(5,4,6,6,orange);f(6,2+frame%2,4,7,gold);f(7,1,2,7,cream);f(6,8,3,2,cream);}
    else{f(6,6,5,2,p.ink);f(5,8,4,1,p.light);}
  } else if(type==='bell'){
    f(2,1,12,2,p.ink);f(2,1,2,14,p.wood.mid);f(12,1,2,14,p.wood.mid);f(7,2,2,2,ink);f(5,4,6,7,p.wood.dark);f(6,4,4,6,gold);f(4,10,8,2,gold);f(7,12,2,2,on?cream:ink);f(6,5,1,3,cream);
  } else if(type==='sign'){
    f(7,9,2,6,p.wood.ink);f(2,3,12,8,p.ink);f(3,4,10,6,p.wood.light);f(4,5,7,1,p.wood.ink);f(4,7,5,1,p.wood.ink);
  } else if(type==='keeper'){
    f(3,12,10,2,p.dark);f(4,5,8,8,'#397eaa');f(3,9,10,4,'#397eaa');f(4,3,8,5,ink);f(5,4,6,4,cream);f(3,2,10,3,'#d9ecb6');f(5,1,6,2,'#d9ecb6');f(6,5,1,1,ink);f(9,5,1,1,ink);f(12,6,1,8,p.wood.mid);
  } else if(type==='spring'){
    f(1,8,14,6,p.ink);f(2,9,12,3,p.mid);f(4,9,8,2,p.water);f(6,2,4,7,p.mid);f(5,2,6,2,p.light);f(7,4,2,7,p.shine);f(7,5+frame%2*2,1,2,'#e4e6be');
  } else if(type==='moth'){
    const d=frame%2?1:0;f(7,5,2,7,ink);f(3-d,5,4,4,cream);f(9,5,4+d,4,cream);f(4,9,3,2,'#ce87c9');f(9,9,3,2,'#ce87c9');f(7,4,2,2,gold);
  } else if(type==='fern'){
    f(7,5,2,9,p.foliage.ink);for(let j=0;j<3;j++){f(3+j,4+j*3,4,2,p.foliage.dark);f(9,3+j*3,4-j,2,p.foliage.dark);f(4+j,4+j*3,2,1,p.foliage.mid);}f(5,13,6,1,p.foliage.dark);
  } else if(type==='urn'){
    f(4,7,8,7,p.clay.ink);f(5,5,6,8,p.clay.mid);f(5,5,6,2,p.clay.light);f(6,8,1,3,p.clay.light);f(5,13,6,1,p.clay.dark);
  } else if(type==='lily'){
    f(3,7,10,5,p.foliage.dark);f(4,6,8,4,p.foliage.mid);f(7,4,3,4,'#f478b5');f(8,4,1,2,cream);f(5,8,3,1,p.foliage.light);
  } else if(type==='eye'){
    f(2,4,12,9,p.ink);f(3,3,10,9,p.mid);f(4,5,8,5,p.ink);f(5,6,6,3,on?'#e8bd64':'#d9ecb6');f(7,5,2,5,on?'#98484a':p.ink);f(4,3,8,1,p.light);
  } else if(type==='mossling'){
    f(4,12,8,2,p.dark);f(3,7,10,6,p.ink);f(4,5,8,7,p.foliage.mid);f(5,4,6,3,p.foliage.light);f(5,8,2,2,cream);f(9,8,2,2,cream);f(5,10,1,1,p.ink);f(10,10,1,1,p.ink);f(frame%2?4:10,13,2,1,p.ink);
  }
}

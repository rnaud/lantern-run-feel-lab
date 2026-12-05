// All demos consume Rainbell's original source art. No copied sprite sheets.
import {createAtlas,sprite,PALETTES} from '../dungeon/tiles.mjs';
export const ART_REVISION='rainbell-material-color-1';
export {PALETTES};
const atlases=new Map(),sprites=new Map();
function remember(cache,key,build){
  if(!cache.has(key)){if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(key,build());}
  return cache.get(key);
}
export function atlas(theme='garden',seed='shared-garden'){
  return remember(atlases,theme+':'+seed,()=>createAtlas(seed,theme));
}
export function tile(c,name,x,y,size=48,theme='garden',seed='shared-garden'){
  const a=atlas(theme,seed);c.imageSmoothingEnabled=false;
  c.drawImage(a.canvas,a.index[name]*16,0,16,16,Math.round(x),Math.round(y),size,size);
}
// Clip partial edge tiles instead of stretching them to fit a collider.
export function field(c,family,x,y,w,h,{size=48,theme='garden',seed='shared-garden',frame=0}={}){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(let j=0;j<h/size;j++)for(let i=0;i<w/size;i++){
    const name=family==='floor'?'floor'+((i*17+j*7)%4):family==='wall'?'wall'+((i*7+j*3)%3):family==='water'?'water'+frame%3:family;
    tile(c,name,x+i*size,y+j*size,size,theme,seed);
  }c.restore();
}
// x is the center, y the ground/contact line, matching the side-view controllers.
export function actor(c,type,x,y,{scale=3,theme='garden',frame=0,facing='down',on=false,feet=true}={}){
  const options={frame:Math.floor(frame)%2,facing,on,palette:PALETTES[theme],feet};
  const key=JSON.stringify([type,theme,options.frame,facing,on,feet]);
  const bitmap=remember(sprites,key,()=>{const b=document.createElement('canvas');b.width=b.height=16;sprite(b.getContext('2d'),type,0,0,options);return b;});
  c.imageSmoothingEnabled=false;c.drawImage(bitmap,Math.round(x-8*scale),Math.round(y-16*scale),16*scale,16*scale);
}
export function platform(c,s,theme='garden',depth=48){
  field(c,'wall',s.x,s.y,s.w,depth,{theme});
  // A thin, exact collision-top highlight keeps landings readable.
  c.fillStyle=PALETTES[theme].light;c.fillRect(s.x,s.y,s.w,3);
  c.fillStyle=PALETTES[theme].mid;c.fillRect(s.x,s.y+3,s.w,3);
}

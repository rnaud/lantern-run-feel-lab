import {paletteRows} from './palettes.mjs';
import {installControlGuards} from '../shared/controls.mjs';
import {createAtlas,blit,PALETTES} from './tiles.mjs';
const $=s=>document.querySelector(s);let atlas,seed,theme;
function draw(){
  seed=$('#seed').value.trim().slice(0,48)||'rain-01';theme=$('#theme').value;atlas=createAtlas(seed,theme);
  $('#material-palettes').replaceChildren(...paletteRows(PALETTES[theme]).map(([label,colors])=>{const row=document.createElement('div'),name=document.createElement('span');name.textContent=label;row.append(name,...colors.map(color=>{const i=document.createElement('i');i.style.background=color;i.title=color;return i;}));return row;}));
  const a=$('#atlas').getContext('2d');a.imageSmoothingEnabled=false;a.clearRect(0,0,256,16);a.drawImage(atlas.canvas,0,0);
  const p=$('#patch').getContext('2d');p.imageSmoothingEnabled=false;
  for(let y=0;y<6;y++)for(let x=0;x<10;x++){
    const tile=(x===0||x===9||y===0||y===5)?'wall'+(x+y)%3:y===2&&x>=6?'water'+x%3:(x===2&&y===2)||(x===7&&y===4)?'hedge':'floor'+(x+y)%4;
    blit(p,atlas,tile,x*16,y*16);
  }
  const g=$('#grid').getContext('2d');g.drawImage($('#patch'),0,0);g.fillStyle='#e9865b99';
  for(let x=8;x<160;x+=8)g.fillRect(x,0,1,96);for(let y=8;y<96;y+=8)g.fillRect(0,y,160,1);
  $('#caption').textContent=`Seed: ${seed} · ${theme} palette · 16 tiles / 64 small tile cells`;
}
$('#controls').onsubmit=e=>{e.preventDefault();draw();};$('#theme').onchange=draw;
$('#download').onclick=()=>{
  const output=document.createElement('canvas');output.width=256;output.height=80;const c=output.getContext('2d');
  Object.keys(PALETTES).forEach((p,i)=>c.drawImage(createAtlas(seed,p).canvas,0,i*16));
  output.toBlob(blob=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='rainbell-original-tiles.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
};draw();

installControlGuards();

import {loadReferenceArt} from '../world/reference-art.mjs?v=dense-1';
import {createRenderer} from '../world/art.mjs?v=dense-1';
import {focus} from './model.mjs?v=dense-1';
export async function loadSkin(){const native=await loadReferenceArt();return {...native,tile(c,a,s,w,x,y,t){
 if(a.id==='world'&&a.tiles[y][x]==='wall'){const context=a.biomes[y][x]==='forest'?'ow-00-40':'ow-00-a1';native.block(c,context,[[0x25,0x26],[0x27,0x28]][y%2][x%2],x*16,y*16);return;}
 if(a.tiles[y][x]==='pit'){native.block(c,'ow-00-a1',0xe8,x*16,y*16);return;}
 native.tile(c,a,s,w,x,y,t);
}};}
export function renderer(w,skin){const r=createRenderer(w,skin);return {
 draw(c,s,p,combat,time,reduced=false,lens=false){const target=focus(w,s),verb=target&&({chest:'OPEN',keeper:'TALK',sign:'READ',bed:'REST',bell:'RING',seal:'TAKE',stone:'PUSH'}[target.type]);return r.draw(c,s,time,{x:s.x,y:s.y,height:p.height,moving:p.moving,gait:Math.floor(p.distance/8)},{combat,reduced,lens,hudLeft:verb?'A: '+verb:s.abilities.includes('feather')?'C: JUMP':'Z: SWORD',hudRight:s.won?'HOME AGAIN':s.seals.length?'RELIC 1/1':'RELIC 0/1'});},
 atlas(c,s,lens=false){r.atlas(c,s);const sx=c.canvas.width/w.w,sy=c.canvas.height/w.h;c.font='bold 11px Arial';c.textAlign='center';
 for(const cell of w.cells){const known=s.seen.includes(cell.id);if(lens){c.strokeStyle='#fff6ce55';c.strokeRect(cell.cx*10*sx,cell.cy*8*sy,10*sx,8*sy);c.fillStyle='#1e392d';c.fillText(cell.role,(cell.cx*10+5)*sx,(cell.cy*8+1)*sy);}}
 for(const e of w.edges.filter(e=>['gap','shortcut'].includes(e.kind))){const p=e.cross;c.fillStyle=e.kind==='shortcut'?'#ffd675':'#ffb8ae';c.fillRect(p.x*sx-2,p.y*sy-2,6,6);}
 for(const [label,o]of [['FEATHER',w.feather],['HOME',w.home],['SHRINE',w.areas.shrine.outside]]){c.fillStyle='#20382c';c.fillRect(o.x*sx-26,o.y*sy-14,52,13);c.fillStyle='#fff4cf';c.fillText(label,o.x*sx,o.y*sy-4);}
 }};}

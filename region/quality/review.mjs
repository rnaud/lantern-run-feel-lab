import {generate} from '../generate.mjs?v=quality-2';
import {initial} from '../model.mjs?v=quality-2';
import {loadSkin,renderer} from '../art.mjs?v=quality-2';
import {createCombat} from '../combat.mjs?v=quality-2';
export const seeds=['lantern-valley','fern-fold','salt-garden','amber-crossing','moss-return','wren-hollow','quiet-reeds','little-frontier'];
const skin=await loadSkin(),$=id=>document.getElementById(id);
function atlas(seed,id){const w=generate(seed);renderer(w,skin).atlas($(id).getContext('2d'),initial(w));}
atlas('lantern-valley','after');
const ec=$('enemies').getContext('2d');ec.imageSmoothingEnabled=false;ec.scale(4,4);
for(const [row,kind]of ['octorok','moblin'].entries())for(const [d,dir]of ['down','up','left','right'].entries())for(let f=0;f<2;f++)skin.action(ec,`${kind}-${dir}-${f}`,(d*2+f)*16,row*16);
function show(seed){const w=generate(seed),s=initial(w),r=renderer(w,skin),combat=createCombat(w,s);r.atlas($('map').getContext('2d'),s);$('screens').replaceChildren(...w.cells.map(cell=>{const fig=document.createElement('figure'),cv=document.createElement('canvas'),label=document.createElement('figcaption');cv.width=160;cv.height=144;cv.style.width='320px';s.x=cell.cx*10+5;s.y=cell.cy*8+4;const c=cv.getContext('2d');r.draw(c,s,{height:0,moving:false},combat,0,true);label.textContent=`${cell.id+1}. ${cell.name} · ${cell.biome}`;fig.append(cv,label);return fig;}));window.reviewReady=seed;}
for(const seed of seeds){const option=document.createElement('option');option.textContent=seed;$('seed').append(option);}$('seed').onchange=()=>show($('seed').value);show(seeds[0]);window.review={show,seeds,skin};

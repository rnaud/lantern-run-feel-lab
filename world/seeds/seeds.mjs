import {generate} from '../generate.mjs?v=combat-5';
import {initial} from '../game.mjs?v=combat-5';
import {createRenderer} from '../art.mjs?v=combat-5';
import {loadReferenceArt} from '../reference-art.mjs?v=combat-5';
import {describeWorld} from '../metrics.mjs?v=combat-5';
const grid=document.querySelector('#worlds'),status=document.querySelector('#status');
const skin=await loadReferenceArt();
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
function card(seed,first=false){
 const w=generate(seed),s=initial(w),m=describeWorld(w),render=createRenderer(w,skin),article=node('article',undefined,'seed-card');article.dataset.seed=w.seed;
 article.append(node('p',w.spec.name,'eyebrow'),node('h2',w.seed),node('p',w.spec.description,'description'));
 const map=node('canvas',undefined,'map-view');map.width=480;map.height=384;map.setAttribute('aria-label','World map for '+w.seed);render.atlas(map.getContext('2d'),s);article.append(map);
 const views=node('div',undefined,'room-views');
 const habitat=w.habitats.find(h=>h.kind==='wetland'),previews=[];
 for(const [state,label]of [[s,'Home · '+w.home.name],[{...s,x:habitat.x+1,y:habitat.y+3},'Flooded garden · Reedwater']]){
  const figure=node('figure'),cv=node('canvas');cv.width=160;cv.height=128;const full=document.createElement('canvas');full.width=160;full.height=144;
  const draw=restored=>{render.draw(full.getContext('2d'),{...state,seals:restored?[0,1,2]:[]},0,null,{reduced:true});cv.getContext('2d').drawImage(full,0,0,160,128,0,0,160,128);};previews.push(draw);draw(false);figure.append(cv,node('figcaption',label));views.append(figure);
 }
 const toggle=node('button','Preview restored world','restore-preview');toggle.type='button';toggle.setAttribute('aria-pressed','false');toggle.onclick=()=>{const restored=toggle.getAttribute('aria-pressed')!=='true';toggle.setAttribute('aria-pressed',String(restored));toggle.textContent=restored?'Showing restored · Show before':'Preview restored world';render.atlas(map.getContext('2d'),{...s,seals:restored?[0,1,2]:[]});previews.forEach(draw=>draw(restored));views.lastElementChild.querySelector('figcaption').textContent=restored?'Drained garden · After restoration':'Flooded garden · Before restoration';};
 article.append(views,toggle);const stats=node('div',undefined,'stats');for(const text of [`${m.villages} villages`,`${m.landmasses} landmass${m.landmasses===1?'':'es'}`,`${m.waterPercent}% water`,`${m.sideRooms} side chambers`,`${m.alternateRoutes} alternate road${m.alternateRoutes===1?'':'s'}`])stats.append(node('span',text));article.append(stats);
 const link=node('a','Walk this world ↗','play-link');link.href='../legacy.html?seed='+encodeURIComponent(w.seed);article.append(link);if(first)grid.prepend(article);else grid.append(article);return {seed:w.seed,...m};
}
const seeds=['lantern-valley','moss-and-moon','willow-23','rainbell-isles','fern-harbor','amber-fields','far-fields','hearthwood'];
try{window.seedAtlas={records:seeds.map(s=>card(s)),ready:true};status.textContent='Eight seeds, generated here in your browser.';}catch(e){status.textContent='Could not generate this comparison: '+e.message;throw e;}
document.querySelector('#compare').onsubmit=e=>{e.preventDefault();const seed=document.querySelector('#seed').value.trim();if(!seed)return;try{const record=card(seed,true);window.seedAtlas.records.unshift(record);status.textContent='Generated '+seed+'. Your new world is first.';while(grid.children.length>12)grid.lastElementChild.remove();}catch(error){status.textContent='Could not fit this seed: '+error.message;}};

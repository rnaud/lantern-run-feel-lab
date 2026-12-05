import {generate} from '../generate.mjs?v=feel-3a';
import {initial} from '../game.mjs?v=feel-3a';
import {createRenderer} from '../art.mjs?v=feel-3a';
import {loadReferenceArt} from '../reference-art.mjs?v=feel-3a';
import {describeWorld} from '../metrics.mjs?v=feel-3a';
const grid=document.querySelector('#worlds'),status=document.querySelector('#status');
const skin=await loadReferenceArt();
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
function card(seed,first=false){
 const w=generate(seed),s=initial(w),m=describeWorld(w),render=createRenderer(w,skin),article=node('article',undefined,'seed-card');article.dataset.seed=w.seed;
 article.append(node('p',w.spec.name,'eyebrow'),node('h2',w.seed),node('p',w.spec.description,'description'));
 const map=node('canvas',undefined,'map-view');map.width=480;map.height=384;map.setAttribute('aria-label','World map for '+w.seed);render.atlas(map.getContext('2d'),s);article.append(map);
 const views=node('div',undefined,'room-views');
 const room=w.dungeons[0].areas.find(a=>a.role==='stone');
 for(const [state,label]of [[s,'Home · '+w.home.name],[{...s,area:room.id,x:5,y:6},'A chamber · '+room.name.split(' · ').at(-1)]]){
  const figure=node('figure'),cv=node('canvas');cv.width=160;cv.height=128;const full=document.createElement('canvas');full.width=160;full.height=144;render.draw(full.getContext('2d'),state,0,null,{reduced:true});cv.getContext('2d').drawImage(full,0,0,160,128,0,0,160,128);figure.append(cv,node('figcaption',label));views.append(figure);
 }
 article.append(views);const stats=node('div',undefined,'stats');for(const text of [`${m.villages} villages`,`${m.landmasses} landmass${m.landmasses===1?'':'es'}`,`${m.waterPercent}% water`,`${m.sideRooms} side chambers`,`${m.alternateRoutes} alternate road${m.alternateRoutes===1?'':'s'}`])stats.append(node('span',text));article.append(stats);
 const link=node('a','Walk this world ↗','play-link');link.href='../../?seed='+encodeURIComponent(w.seed);article.append(link);if(first)grid.prepend(article);else grid.append(article);return {seed:w.seed,...m};
}
const seeds=['lantern-valley','moss-and-moon','willow-23','rainbell-isles','fern-harbor','amber-fields','far-fields','hearthwood'];
try{window.seedAtlas={records:seeds.map(s=>card(s)),ready:true};status.textContent='Eight seeds, generated here in your browser.';}catch(e){status.textContent='Could not generate this comparison: '+e.message;throw e;}
document.querySelector('#compare').onsubmit=e=>{e.preventDefault();const seed=document.querySelector('#seed').value.trim();if(!seed)return;try{const record=card(seed,true);window.seedAtlas.records.unshift(record);status.textContent='Generated '+seed+'. Your new world is first.';while(grid.children.length>12)grid.lastElementChild.remove();}catch(error){status.textContent='Could not fit this seed: '+error.message;}};

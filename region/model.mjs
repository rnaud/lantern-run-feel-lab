import {VERSION} from './generate.mjs?v=quality-2';
import {objects,fits,DIRS,resetController} from './physics.mjs?v=quality-2';
export function initial(w){return {version:VERSION,seed:w.seed,area:'world',...w.start,facing:'down',health:6,maxHealth:6,abilities:[],opened:[],removed:[],seals:[],solved:[],cut:[],lit:[],levers:[],defeated:[],visited:['world'],seen:[],steps:0,won:false,carrying:null,wildlife:{},stones:{shrine:{x:4,y:4}},message:'Find the Wind Garden chest. Its feather opens the way to High Bell Shrine. Bring the relic home to the bell.'};}
export function focus(w,s){const [dx,dy]=DIRS[s.facing];return objects(w,s).filter(o=>['chest','keeper','sign','bed','bell','seal','stone','well'].includes(o.type)).map(o=>({...o,d:Math.hypot(o.x-s.x,o.y-s.y),dot:(o.x-s.x)*dx+(o.y-s.y)*dy})).filter(o=>o.d<1.65&&o.dot>.2).sort((a,b)=>a.d-b.d)[0];}
export function interact(w,s){const o=focus(w,s);if(!o){s.message='Face a chest, villager, sign, bed or bell and press A.';return '';}
 if(o.type==='chest'){if(s.opened.includes(o.id)){s.message='The chest is empty.';return '';}s.opened.push(o.id);if(o.reward==='feather'){s.abilities.push('feather');s.message='You found the feather! Hold a direction and press C / Jump to cross a one-tile gap. Broken paths on the atlas are shortcuts.';}else{s.maxHealth=8;s.health=8;s.message='A heart in the hidden orchard! You now have four hearts.';}return 'chest';}
 if(o.type==='seal'){if(!s.solved.includes('shrine')){s.message='Push the square stone onto its matching socket. R resets the stone.';return '';}s.seals.push(0);s.message='The high bell relic is yours. The broken paths offer a shorter way home. Ring the village bell.';return 'seal';}
 if(o.type==='bell'){if(!s.seals.length){s.message='The bell waits for the shrine relic.';return 'bell';}s.won=true;s.message='The valley rings again. You brought the relic home. Explore the orchard or try another seed.';return 'win';}
 if(o.type==='bed'||o.type==='well'||o.id==='innkeeper'){s.health=s.maxHealth;s.message='Rested and restored. The Wind Garden holds a feather; the high shrine holds a relic.';return 'rest';}
 s.message=o.text||'The old paths fold back on themselves. Look for a shorter way after finding the feather.';return 'talk';
}
export function resetStone(w,s,p){if(s.area!=='shrine')return;s.stones.shrine={x:4,y:4};s.x=5;s.y=6;resetController(p,s);s.message='The stone returns to its starting place.';}
export function validSave(w,s){if(!s||s.version!==VERSION||s.seed!==w.seed||!w.areas[s.area]||!Number.isFinite(s.x)||!Number.isFinite(s.y)||!DIRS[s.facing])return false;
 for(const k of ['abilities','opened','removed','seals','solved','cut','lit','levers','defeated','visited','seen'])if(!Array.isArray(s[k]))return false;
 if(![6,8].includes(s.maxHealth)||!Number.isInteger(s.health)||s.health<1||s.health>s.maxHealth||s.abilities.some(a=>a!=='feather')||s.defeated.some(id=>!w.encounters.some(e=>e.id===id)))return false;
 if(!s.stones?.shrine||![s.stones.shrine.x,s.stones.shrine.y].every(Number.isInteger)||s.stones.shrine.x<1||s.stones.shrine.x>8||s.stones.shrine.y<1||s.stones.shrine.y>6)return false;
 try{return fits(w,s,s.x,s.y);}catch{return false;}
}

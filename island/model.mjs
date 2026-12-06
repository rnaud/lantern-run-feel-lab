import {migrateLayout} from './save-layout.mjs?v=world16-1';
import {initResidents,talkResident,advanceConversation} from './residents.mjs?v=world16-1';
import {initVault} from './vault.mjs?v=world16-1';
import {initEquipment,giveEquipment,REWARD_ITEMS,EQUIPMENT_REWARDS,ITEMS} from './equipment.mjs?v=world16-1';
import {grantReward,acknowledgeReward} from './interactions.mjs?v=world16-1';
import {VERSION} from './generate.mjs?v=world16-1';
import {objects,fits,DIRS,resetController} from './physics.mjs?v=world16-1';
export function initial(w){const s={version:VERSION,layoutVersion:w.layoutVersion??2,seed:w.seed,area:'world',...w.start,facing:'down',dead:false,health:6,maxHealth:6,abilities:[],interactionVersion:1,equipmentVersion:1,rupees:0,pickups:[],reward:null,opened:[],removed:[],seals:[],solved:[],cut:[],lit:[],levers:[],defeated:[],visited:['world'],seen:[],steps:0,won:false,carrying:null,wildlife:{},stones:{shrine:{x:4,y:4}},message:'Find the Wind Garden chest. Its feather opens the way to High Bell Shrine. Bring the relic home to the bell.'};initEquipment(s);if(w.vault)initVault(w,s);initResidents(w,s);return s;}
export function focus(w,s){const [dx,dy]=DIRS[s.facing];return objects(w,s).filter(o=>['chest','keeper','npc','sign','bed','bell','seal','stone','well','grave'].includes(o.type)).map(o=>({...o,d:Math.hypot(o.x-s.x,o.y-s.y),dot:(o.x-s.x)*dx+(o.y-s.y)*dy})).filter(o=>o.d<1.65&&o.dot>.2&&(o.type!=='chest'||s.facing==='up'&&Math.abs(s.x-o.x)<.55&&s.y>o.y+.5)).sort((a,b)=>a.d-b.d)[0];}
export function interact(w,s){if(s.conversation)return advanceConversation(w,s);if(s.reward){acknowledgeReward(s);return '';}const o=focus(w,s);if(!o){s.message='Face a chest, villager, sign, bed or bell and press A.';return '';}
 if(o.type==='npc')return talkResident(w,s,o.residentId)?'talk':'';
 if(o.type==='chest'){if(s.opened.includes(o.id)){s.message=o.reward==='feather'?'You already collected this feather. C jumps across gaps.':'You already collected this treasure.';return '';}return grantReward(w,s,o)?'chest':'';}
 if(o.type==='seal'){if(!s.abilities.includes('feather')){s.message='The feather opens the shrine crossing.';return '';}if(!s.solved.includes('shrine')){s.message='Push the square stone onto its matching socket. R resets the stone.';return '';}return grantReward(w,s,o,'relic')?'seal':'';}
 if(o.type==='bell'){if(!s.seals.length){s.message='The bell waits for the shrine relic.';return 'bell';}s.won=true;s.message='The island rings again. You brought the relic home. Explore the other environments and caves, or try another seed.';return 'win';}
 if(o.type==='bed'||o.type==='well'||o.id==='innkeeper'){s.health=s.maxHealth;s.message='Rested and restored. The Wind Garden holds a feather; the high shrine holds a relic.';return 'rest';}
 s.message=o.text||'The old paths fold back on themselves. Look for a shorter way after finding the feather.';return 'talk';
}
export function resetStone(w,s,p){if(!w.areas[s.area]?.stone||s.reward)return;s.stones[s.area]={x:w.areas[s.area].stone.x,y:w.areas[s.area].stone.y};s.x=5;s.y=6;resetController(p,s);s.message='The stone returns to its starting place.';}
export function validSave(w,s){if(!s||s.version!==VERSION||s.seed!==w.seed||!w.areas[s.area]||!Number.isFinite(s.x)||!Number.isFinite(s.y)||!DIRS[s.facing])return false;
 for(const k of ['abilities','opened','removed','seals','solved','cut','lit','levers','defeated','visited','seen'])if(!Array.isArray(s[k]))return false;
 if(![6,8].includes(s.maxHealth)||!Number.isInteger(s.health*4)||s.health<0||s.health>s.maxHealth||s.abilities.some(a=>!['feather','flippers'].includes(a))||s.defeated.some(id=>!w.encounters.some(e=>e.id===id)))return false;
 if(!s.stones?.shrine||![s.stones.shrine.x,s.stones.shrine.y].every(Number.isInteger)||s.stones.shrine.x<1||s.stones.shrine.x>8||s.stones.shrine.y<1||s.stones.shrine.y>6)return false;
 if(w.vault&&(!s.stones?.['vault-lesson']||![s.stones['vault-lesson'].x,s.stones['vault-lesson'].y].every(Number.isInteger)||s.stones['vault-lesson'].x<1||s.stones['vault-lesson'].x>8||s.stones['vault-lesson'].y<1||s.stones['vault-lesson'].y>6))return false;
 if(s.rupees!==undefined&&(!Number.isInteger(s.rupees)||s.rupees<0||s.rupees>999))return false;
 if(s.pickups!==undefined&&(!Array.isArray(s.pickups)||s.pickups.some(p=>!['heart','rupee'].includes(p.kind)||!w.areas[p.area]||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isInteger(p.age))))return false;
 if(s.reward&&(!['feather','heart','relic','flippers','rupees',...EQUIPMENT_REWARDS].includes(s.reward.kind)||s.reward.area!==s.area||!Number.isFinite(s.reward.x)||!Number.isFinite(s.reward.y)||!Number.isInteger(s.reward.tick)||s.reward.tick<0||s.reward.tick>38))return false;
 try{return fits(w,s,s.x,s.y);}catch{return false;}
}

export function restoreSave(w,old){
 if(!old||old.version!==VERSION||old.seed!==w.seed)return null;old=migrateLayout(w,old);const s={...old,rupees:old.rupees??0,pickups:old.pickups??[],reward:old.reward??null};
 // Newly interactive plants may occupy an old standing spot. Preserve progress
 // and clear only the overlapping new bush, never reset the player's journey.
 if(!old.interactionVersion&&Array.isArray(s.removed)&&w.areas[s.area]){s.removed=[...s.removed];for(const o of w.areas[s.area].objects)if(o.type==='bush'&&Math.abs(s.x-o.x)<.9&&Math.abs(s.y-o.y)<.9&&!s.removed.includes(o.id))s.removed.push(o.id);}
 initEquipment(s);if(w.vault)initVault(w,s);s.dead=!!s.dead;
 if(!old.equipmentVersion){for(const a of Object.values(w.areas))for(const o of a.objects)if(s.opened?.includes(o.id)&&EQUIPMENT_REWARDS.includes(o.reward))giveEquipment(s,o.reward);
 // Preserve old saves standing where a newly added training prop now sits.
 for(const o of w.areas[s.area]?.objects||[])if(o.id.endsWith('-practice')&&Math.abs(s.x-o.x)<.9&&Math.abs(s.y-o.y)<.9&&!s.removed.includes(o.id))s.removed.push(o.id);}
 if(!old.equipmentVersion&&w.areas[s.area]?.objects.some(o=>['ocarina-reward','sleeping-monument'].includes(o.id)&&Math.abs(s.x-o.x)<.9&&Math.abs(s.y-o.y)<.9)){
  const a=w.areas[s.area],spots=[];for(let y=1;y<a.h-1;y++)for(let x=1;x<a.w-1;x++)if(fits(w,s,x,y))spots.push({x,y,d:Math.hypot(x-s.x,y-s.y)});spots.sort((a,b)=>a.d-b.d);if(spots[0]){s.x=spots[0].x;s.y=spots[0].y;}}
 if(w.areas[s.area]&&!fits(w,s,s.x,s.y)){const spots=[];for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=Math.round(s.x)+dx,y=Math.round(s.y)+dy;if(fits(w,s,x,y))spots.push({x,y,d:dx*dx+dy*dy});}spots.sort((a,b)=>a.d-b.d);if(spots[0]){s.x=spots[0].x;s.y=spots[0].y;}}
 initResidents(w,s);
 s.equipmentVersion=1;
 s.interactionVersion=1;return validSave(w,s)?s:null;
}

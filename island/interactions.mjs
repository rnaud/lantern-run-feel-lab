import {EQUIPMENT_REWARDS,giveEquipment,ITEMS} from './equipment.mjs?v=world16-1';
// Stateful rewards: grant once and persist the acknowledgment in the same save.
import {hash} from '../world/seed.mjs';
export const REWARD_READY=38,DEATH_TICKS=44;
export function grantReward(w,s,o,kind=o.reward){
 if(!['feather','heart','relic','flippers','rupees',...EQUIPMENT_REWARDS].includes(kind))throw Error('Missing reward for '+o.id);
 if(s.reward)return false;
 if(kind==='relic'){if(s.seals.includes(0))return false;s.seals.push(0);}
 else{if(s.opened.includes(o.id))return false;s.opened.push(o.id);}
 if(kind==='feather'&&!s.abilities.includes('feather'))s.abilities.push('feather');
 if(kind==='flippers'&&!s.abilities.includes('flippers'))s.abilities.push('flippers');
 if(kind==='rupees')s.rupees=Math.min(999,(s.rupees||0)+50);
 if(EQUIPMENT_REWARDS.includes(kind))giveEquipment(s,kind);
 if(kind==='heart'){s.maxHealth=8;s.health=8;}
 s.reward={source:o.id,kind,area:s.area,x:o.x,y:o.y,tick:0};
 s.message=kind==='flippers'?'Flippers! Walk into deep water to swim. Currents carry you downstream; steer back to shore. Press A to continue.':kind==='rupees'?'You found 50 rupees. Every chest holds a reward. Press A to continue.':kind==='feather'?'You found the feather! Hold a direction and press C to jump. Press A to continue.':kind==='heart'?'A heart container! Your health is restored and you now have four hearts. Press A to continue.':'The shrine relic is yours! Bring it home to the village bell. Press A to continue.';
 if(EQUIPMENT_REWARDS.includes(kind)&&kind!=='feather')s.message='Found '+(ITEMS[kind.replace(/2$/, '')]?.name||kind)+(kind.endsWith('2')?' level 2':'')+'. Open the pack with O to equip it. Press A to continue.';
 return true;
}
export function acknowledgeReward(s){if(!s.reward||s.reward.tick<REWARD_READY)return false;s.reward=null;return true;}
export function spawnDrop(w,s,source,x,y,reason,delay=0){
 s.pickups??=[];const id='drop:'+source;if(s.pickups.some(p=>p.id===id))return;
 if(s.mode==='survival'&&reason==='enemy'){s.pickups.push({id,area:s.area,x,y,kind:'rupee',value:s.powers?.shovel?2:1,age:-delay});return;}
 const roll=hash(w.seed+':drop:'+source);if(reason==='bush'?roll%8!==0:roll%2!==0)return;
 const kind=s.health<s.maxHealth?'heart':'rupee';s.pickups.push({id,area:s.area,x,y,kind,age:-delay});
}
export function tickPickups(s,c,player){
 s.pickups=(s.pickups||[]).filter(p=>{
  if(p.area!==s.area)return true;p.age++;
  if(p.age<24)return true;
  if(s.mode==='survival'){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<1.3+(s.powers?.magnet||0)*.65&&d>.05){p.x+=(s.x-p.x)/d*.13;p.y+=(s.y-p.y)/d*.13;}}
  if((player.height||0)<5&&Math.hypot(s.x-p.x,s.y-p.y)<.7){if(p.kind==='heart')s.health=Math.min(s.maxHealth,s.health+2);else {s.rupees=Math.min(999,(s.rupees||0)+5);if(s.mode==='survival')s.xp+=(p.value||1);}c.events.push({kind:'pickup',x:p.x,y:p.y,pickupId:p.id,pickupKind:p.kind,value:p.value||1});return false;}
  return s.mode==='survival'||p.age<480;
 });
}

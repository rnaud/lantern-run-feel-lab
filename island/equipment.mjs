export const ITEMS={
 sword:{name:'Sword',hint:'J/Z swings; hold then release for a spin.',home:'Starting equipment'},
 shield:{name:'Shield',hint:'Hold I/V to block attacks from the front.',home:'Starting equipment'},
 bombs:{name:'Bombs',hint:'Timed blast; breaks cracked rocks. Bow + a planted bomb makes a bomb arrow.',home:'Tail Cave'},
 bracelet:{name:'Power bracelet',hint:'Lift rocks and pots, then throw them.',home:'Bottle Grotto'},
 bow:{name:'Bow',hint:'Straight arrows consume ammunition.',home:'Face Shrine'},
 hookshot:{name:'Hookshot',hint:'Stuns enemies, retrieves drops and pulls you to wooden anchors.',home:'Catfish’s Maw'},
 rod:{name:'Magic rod',hint:'Fireballs burn bushes, light braziers and melt ice.',home:'Turtle Rock'},
 boots:{name:'Pegasus boots',hint:'Charge, then dash in the facing direction.',home:'Key Cavern'},
 ocarina:{name:'Ocarina',hint:'Choose a song: home, entrance, or awakening.',home:'Animal Village guesthouse'},
 feather:{name:'Roc’s feather',hint:'L/C jumps gaps and low attacks.',home:'Mysterious Woods'},
 shovel:{name:'Shovel',hint:'Dig soft ground once per tile for buried treasure.',home:'Mountain Cave'},
 powder:{name:'Magic powder',hint:'Short-range dust stuns enemies and lights braziers.',home:'Rock Grotto'},
 boomerang:{name:'Boomerang',hint:'Outbound and return flight; cuts bushes and retrieves drops.',home:'Water Cave'},
};
export const REWARD_ITEMS={tail:'bombs',bottle:'bracelet',key:'boots',catfish:'hookshot',face:'bow',eagle:'shield2','turtle-room':'rod',color:'sword2',grotto:'powder',cave:'shovel','water-cave':'boomerang','animal-house':'ocarina','castle-hall':'bracelet2'};
export const EQUIPMENT_REWARDS=[...Object.keys(ITEMS),'sword2','shield2','bracelet2'];
export function initEquipment(s){
 const old=s.equipment||{},owned=Array.isArray(old.owned)?[...new Set(old.owned.filter(id=>ITEMS[id]))]:['sword','shield'];
 for(const id of ['sword','shield',...(s.abilities?.includes('feather')?['feather']:[])])if(!owned.includes(id))owned.push(id);
 const ammo={},levels={};for(const [id,n]of Object.entries({bombs:10,bow:20,powder:20}))ammo[id]=Number.isInteger(old.ammo?.[id])?Math.max(0,Math.min(999,old.ammo[id])):n;
 for(const id of ['sword','shield','bracelet'])levels[id]=old.levels?.[id]===2?2:1;
 s.equipment={owned,selected:owned.includes(old.selected)?old.selected:'shield',ammo,levels,song:['home','entrance','awakening'].includes(old.song)?old.song:'home'};
 s.dug=Array.isArray(s.dug)?s.dug:[];return s.equipment;
}
export function giveEquipment(s,id){const e=initEquipment(s),base=id.endsWith('2')?id.slice(0,-1):id;if(!e.owned.includes(base))e.owned.push(base);if(id.endsWith('2'))e.levels[base]=2;if(base==='feather'&&!s.abilities.includes('feather'))s.abilities.push('feather');if(base in e.ammo)e.ammo[base]=Math.max(e.ammo[base],base==='bombs'?10:20);}
export function equip(s,id){const e=initEquipment(s);if(!e.owned.includes(id))return false;e.selected=id;return true;}
export function cycleEquipment(s,dir=1){const e=initEquipment(s);e.selected=e.owned[(e.owned.indexOf(e.selected)+dir+e.owned.length)%e.owned.length];}
export function refill(s){const e=initEquipment(s);if(s.area!=='inn'&&s.area!=='animal-house'){s.message='Buy supplies at either village inn.';return false;}if(s.rupees<20){s.message='Supplies cost 20 rupees.';return false;}s.rupees-=20;e.ammo={bombs:10,bow:30,powder:30};s.message='Bombs, arrows and powder replenished.';return true;}
export function weaponState(){return {shots:[],bombs:[],effects:[],cooldown:0,lock:0,guard:false,charge:0,spin:0,dash:0,dashCharge:0,hook:null,serial:0};}

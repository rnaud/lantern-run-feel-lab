import {plantSpecials,createSpecials,tickSpecials} from './specials.mjs?v=specials-1';
import {cameraFor,insideView} from '../island/view.mjs?v=survival-2';
import {byId,makeEnemy} from '../island/monsters.mjs?v=world16-1';
import {rng,hash} from '../world/seed.mjs';
import {initial} from '../island/model.mjs?v=world16-1';
import {controller,advance,fits,DIRS} from '../island/physics.mjs?v=world16-1';
import {createCombat,startSword,tickCombat} from '../island/combat.mjs?v=survival-fx-1';
import {giveEquipment} from '../island/equipment.mjs?v=world16-1';
import {useEquipment,tickWeapons} from '../island/weapons.mjs?v=survival-fx-1';
export const DURATION=60*300;
export const VIEW={width:320,height:256};
export const RULES={visibleTicks:45,warningTicks:36,volleySpacing:54,maxProjectiles:6,hurtGrace:100,moveScale:.85};
export const POWERS={
 sword:{name:'Whirling blade',desc:'An automatic sword swing. Each rank swings faster.',max:5},
 bow:{name:'Arrow volley',desc:'Fire toward the nearest threat. Each rank fires faster.',max:5},
 bombs:{name:'Bomb garden',desc:'Drop timed blasts. Your own blasts are safe in this mode.',max:5},
 boomerang:{name:'Returning crescent',desc:'Cuts on both flights and retrieves rupees.',max:5},
 rod:{name:'Ember rod',desc:'Launch a firebolt toward the nearest enemy. Each rank fires faster.',max:5},
 hookshot:{name:'Chain snare',desc:'Stun threats and retrieve distant rupees.',max:5},
 powder:{name:'Dust cloud',desc:'Stun nearby threats before they reach you.',max:5},
 bracelet:{name:'Power bracelet',desc:'Every damaging hit gains 0.35 damage per rank.',max:5},
 boots:{name:'Fleet boots',desc:'Move 8% faster per rank.',max:3},
 shield:{name:'Guardian shield',desc:'A shield blocks attacks from the direction you face.',max:1},
 feather:{name:'Roc’s feather',desc:'Unlock L/C jump to evade contact and low projectiles.',max:1},
 ocarina:{name:'Healing song',desc:'Heal half a heart every 20 seconds instead of 30; ranks shorten the wait.',max:3},
 shovel:{name:'Treasure seeker',desc:'Enemy rupees are worth twice the experience.',max:1},
 magnet:{name:'Rupee magnet',desc:'Pull rupees from farther away.',max:4},
 vitality:{name:'Heart vessel',desc:'Gain a heart of capacity and restore all health.',max:3},
};
const EARLY=[0x19,0x1c],MIDDLE=[9,11,0x0d,0x19,0x1a,0x1c,0xa1],LATE=[9,11,0x0d,0x14,0x19,0x1a,0x1c,0x1e,0x1f,0x21,0x29,0x55,0x57,0xbd,0xe3,0xa1,0xc6];
const OFFENSE=['sword','bow','bombs','boomerang','rod','hookshot','powder'];
export function arena(seed){const r=rng(seed+':arena'),W=40,H=32,a={id:'world',name:'Rupee meadow',w:W,h:H,theme:'garden',tiles:[],biomes:[],regions:[],objects:[],links:[],native:{},cliffParts:{},bridgeAxis:{},currents:{},quicksand:[]};
 const phase=r()*6.28;for(let y=0;y<H;y++){a.tiles[y]=[];a.biomes[y]=[];a.regions[y]=[];for(let x=0;x<W;x++){a.tiles[y][x]=x<2||y<2||x>=W-2||y>=H-2?'wall':Math.sin(x*.42+phase)+Math.cos(y*.39-phase)>.1?'lush':'grass';a.biomes[y][x]='prairie';a.regions[y][x]=0;}}
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(x===0||y===0||x===W-2||y===H-2)a.objects.push({id:`tree:${x},${y}`,type:'tree',x,y,w:2,h:2,context:'ow-00-a1',grid:[[0x25,0x26],[0x27,0x28]]});
 const specialSites=plantSpecials(a,seed);
 return {specialSites,version:'island-1',view:{...VIEW},combatRules:{...RULES},seed,w:W,h:H,cols:4,rows:4,areas:{world:a},start:{x:20,y:16},encounters:[],safeZones:[],landmarks:[],regions:[],cells:[]};}
export function createRun(seed='rupee-meadow'){const w=arena(seed),s=initial(w);s.mode='survival';s.health=s.maxHealth=12;s.wave=1;s.xp=0;s.powers={sword:1,bow:1,magnet:1};giveEquipment(s,'bow');s.equipment.selected='sword';const run={w,s,specials:createSpecials(w.specialSites),p:controller(s),c:createCombat(w,s),tick:0,level:1,threshold:4,kills:0,serial:0,spawnIn:180,pending:[],offers:null,status:'playing',timers:{},seed,rng:rng(seed+':waves'),eliteSpawned:false,eliteDead:false};return run;}
export function offer(run){const random=rng(run.seed+':level:'+run.level),pool=Object.keys(POWERS).filter(id=>(run.s.powers[id]||0)<POWERS[id].max),chosen=[];while(pool.length&&chosen.length<3)chosen.push(pool.splice(Math.floor(random()*pool.length),1)[0]);return chosen;}
export function choose(run,id){if(run.status!=='upgrade'||!run.offers?.includes(id))return false;const s=run.s;s.powers[id]=(s.powers[id]||0)+1;if(OFFENSE.includes(id)||['shield','feather'].includes(id))giveEquipment(s,id);if(id==='sword')s.equipment.levels.sword=s.powers.sword>=3?2:1;if(id==='vitality'){s.maxHealth+=2;s.health=s.maxHealth;}s.health=Math.min(s.maxHealth,s.health+2);run.offers=null;run.status='playing';run.c.grace=Math.max(run.c.grace,120);return true;}
function schedule(run,elite=false){if(run.c.enemies.length+run.pending.length>=(elite?29:28))return false;const {w,s,rng:r}=run,pool=s.wave<3?EARLY:s.wave<6?MIDDLE:LATE;for(let tries=0;tries<48;tries++){const angle=r()*Math.PI*2,dist=7+r()*3,x=Math.round(s.x+Math.cos(angle)*dist),y=Math.round(s.y+Math.sin(angle)*dist);if(Math.hypot(x-s.x,y-s.y)<5||!fits(w,s,x,y)||run.pending.some(e=>Math.hypot(e.x-x,e.y-y)<1))continue;const id='wave-'+(++run.serial);run.pending.push({id,x,y,age:0,elite,kind:elite?'moblin-king':byId(pool[Math.floor(r()*pool.length)]),seed:hash(run.seed+id)});return true;}return false;}
const facing=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
export function step(run,input={}){if(run.status!=='playing')return;const {w,s,p,c}=run;run.tick++;s.wave=Math.min(10,1+Math.floor(run.tick/1800));
 if(c.hitstop){c.hitstop--;return;}
 advance(w,s,p,input,{...c,sword:null});
 tickSpecials(run);const frenzy=run.specials.frenzyUntil>run.tick;if(frenzy)c.gear.cooldown=Math.max(0,c.gear.cooldown-1);
 const view=cameraFor(w.areas.world,s.x,s.y,w.view);
 for(const id of OFFENSE)run.timers[id]=Math.max(0,(run.timers[id]||0)-(frenzy?2:1));
 const targets=c.enemies.filter(e=>e.hp>0&&!e.hidden&&insideView(view,e.x,e.y)).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y)),target=targets[0];
 if(target&&!c.sword&&!p.jump&&!c.hurt){const savedFacing=s.facing;s.facing=facing(target.x-s.x,target.y-s.y);for(const id of OFFENSE){const rank=s.powers[id];if(!rank)continue;if(run.timers[id])continue;let fired=false;if(id==='sword'){if(Math.hypot(target.x-s.x,target.y-s.y)<2)fired=startSword(s,c);}else{Object.assign(s.equipment.ammo,{bow:999,bombs:999,powder:999});const before=c.gear.shots.length;fired=useEquipment(w,s,p,c,id);if(fired&&c.gear.shots.length>before){const shot=c.gear.shots.at(-1),dx=target.x-s.x,dy=target.y-s.y,n=Math.hypot(dx,dy)||1;shot.dx=dx/n;shot.dy=dy/n;shot.x=s.x+shot.dx*.6;shot.y=s.y+shot.dy*.6;}}if(fired)run.timers[id]=Math.max(18,({sword:38,bow:75,bombs:180,boomerang:130,rod:120,hookshot:140,powder:150}[id])*(1-(rank-1)*.12));}if(!c.sword)s.facing=savedFacing;}
 if(c.sword){c.sword.x=s.x;c.sword.y=s.y;}
 tickWeapons(w,s,p,c,{});c.gear.lock=0;if(s.powers.shield)c.gear.guard=true;
 tickCombat(w,s,c,{x:s.x,y:s.y,height:p.height});
 // The wide arena rarely forces wall crashes: every missed champion charge
 // also opens a grounded recovery that the automatic arsenal can punish.
 for(const e of c.enemies)if(e.elite&&e.kind==='moblin-king'){if(e.state==='miss'){e.state='recover';e.timer=e.exposed=96;}if(e.state==='recover'){e.height=0;e.zspeed=0;}}
 if(s.health>0&&!s.dead&&!c.deathTimer&&run.tick%Math.round(1800/(1+(s.powers.ocarina||0)*.5))===0)s.health=Math.min(s.maxHealth,s.health+1);
 for(const e of c.enemies)if(e.hp<=0){run.kills++;if(e.elite)run.eliteDead=true;}
 c.enemies=c.enemies.filter(e=>e.hp>0);s.defeated=[];
 if(s.dead){run.status='dead';return;}if(c.deathTimer)return;
 // Rupees count as experience only after the death effect and pickup animation.
 if(s.xp>=run.threshold){s.xp-=run.threshold;run.level++;run.threshold=4+run.level*2;run.offers=offer(run);if(run.offers.length){run.status='upgrade';return;}}
 if(run.tick>=DURATION&&run.eliteDead){run.status='won';return;}
 if(run.tick>=DURATION-1800&&!run.eliteSpawned){if(schedule(run,true))run.eliteSpawned=true;}
 if(--run.spawnIn<=0&&c.enemies.length+run.pending.length<29){const count=Math.min(3,1+Math.floor((s.wave-1)/4));for(let n=0;n<count;n++)schedule(run);run.spawnIn=Math.max(65,135-s.wave*6);}
 run.pending=run.pending.filter(e=>{if(++e.age<75)return true;if(Math.hypot(e.x-s.x,e.y-s.y)<3||!fits(w,s,e.x,e.y)){if(e.elite)run.eliteSpawned=false;return false;}c.enemies.push(makeEnemy({...e,area:'world',hp:e.elite?22:1+Math.floor((s.wave-1)/5),homeX:e.x,homeY:e.y,rng:e.seed,state:'pause',timer:55,facing:'down',cycle:0,gait:0,stun:0,recoil:null,arena:{x:1,y:1,w:38,h:30}}));return false;});
 // Keep offscreen accumulation bounded during long kiting loops.
 c.projectiles=c.projectiles.slice(-80);if(s.pickups.length>180)s.pickups.splice(0,s.pickups.length-180);
}

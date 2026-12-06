import {MONSTERS,monster,makeEnemy,byId} from '../island/monsters.mjs?v=monsters-1';
import {initial} from '../island/model.mjs?v=monsters-1';
import {ITEMS,giveEquipment} from '../island/equipment.mjs?v=monsters-1';
import {controller,advance,requestJump} from '../island/physics.mjs?v=monsters-1';
import {createCombat,startSword,tickCombat} from '../island/combat.mjs?v=monsters-1';
import {tickWeapons,useEquipment,finishEnemy} from '../island/weapons.mjs?v=monsters-1';
import {hash} from '../world/seed.mjs';
export function practice(kind='moblin'){const m=monster(kind)||MONSTERS[0],W=10,H=8;
 const a={id:'world',name:m.name+' · encounter study',w:W,h:H,theme:'garden',tiles:[],biomes:[],regions:[],objects:[],links:[],native:{},cliffParts:{},bridgeAxis:{},currents:{},quicksand:[]};
 for(let y=0;y<H;y++){a.tiles[y]=[];a.biomes[y]=[];a.regions[y]=[];for(let x=0;x<W;x++){a.tiles[y][x]=x===0||y===0||x===W-1||y===H-1?'wall':m.habitat.includes('desert')||m.habitat.includes('beach')?'sand':'grass';a.biomes[y][x]=m.habitat.includes('desert')?'desert':m.habitat.includes('beach')?'beach':'prairie';a.regions[y][x]=0;}}
 if(m.domain==='water')for(let y=1;y<7;y++)for(let x=4;x<9;x++)a.tiles[y][x]='water';
 if(m.behavior==='beetle')for(let y=2;y<6;y++)a.tiles[y][8]='pit';
 if(['boss','miniboss'].includes(m.category)||m.habitat.some(h=>['dungeon','color','cave','sideview','water','lava'].includes(h)))a.studyContext=m.habitat.includes('color')?'in-ff-01':m.key==='angler-fish'?'in-03-7a':'in-00-17';
 const w={version:'island-1',seed:'bestiary:'+m.key,w:W,h:H,cols:1,rows:1,areas:{world:a},start:{x:2,y:4},encounters:[],safeZones:[],landmarks:[],regions:[],cells:[],dungeons:[]};
 for(let i=0;i<(m.behavior==='three-kind'?3:1);i++)w.encounters.push({id:'study-'+i,kind:m.key,x:6,y:m.behavior==='three-kind'?2+i*2:3,seed:hash(m.key+i),arena:{x:1,y:1,w:8,h:6},area:'world'});
 const s=initial(w);s.mode='bestiary';s.health=s.maxHealth=16;s.abilities=['feather','flippers'];for(const id of Object.keys(ITEMS))giveEquipment(s,id);s.equipment.selected='bow';s.equipment.song='awakening';Object.assign(s.equipment.ammo,{bombs:99,bow:99,powder:99});
 const c=createCombat(w,s);c.grace=90;if(m.behavior==='shell')c.sockets=[{kind:m.key,x:7,y:5,color:m.id===0xe9?'#e97f70':m.id===0xea?'#8bb76a':'#75a5d4'}];
 return {w,s,c,p:controller(s),tick:0,kind:m.key,status:'playing'};
}
export function stepStudy(run,input={}){if(run.status!=='playing')return;const {w,s,p,c}=run;run.tick++;
 if(c.hitstop){c.hitstop--;return;}if(input.attack)startSword(s,c);if(input.tool)useEquipment(w,s,p,c);if(input.jump)requestJump(s,p);
 advance(w,s,p,input,c);if(p.attackBuffer){if(startSword(s,c))p.attackBuffer=0;else p.attackBuffer--;}if(c.suction){const v=c.suction;c.suction=null;advance(w,s,p,{left:v.dx<-.005,right:v.dx>.005,up:v.dy<-.005,down:v.dy>.005},c);}
 tickWeapons(w,s,p,c,input);tickCombat(w,s,c,{x:s.x,y:s.y,height:p.height});
 const group=c.enemies.filter(e=>e.kind==='three-of-a-kind'&&e.hp>0);if(group.length===3&&group.every(e=>e.symbolLock>0&&e.symbol===group[0].symbol))for(const e of group)finishEnemy(w,s,c,e);
 if(s.dead)run.status='dead';else if(c.enemies.every(e=>e.hp<=0)&&!c.effects.some(e=>e.kind==='death'))run.status='cleared';
}

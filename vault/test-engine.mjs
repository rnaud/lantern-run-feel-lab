import assert from 'node:assert/strict';
import {generate} from '../island/generate.mjs';
import {initial,interact,validSave,restoreSave,resetStone} from '../island/model.mjs';
import {controller,advance,walkable} from '../island/physics.mjs';
import {createCombat,tickCombat} from '../island/combat.mjs';
import {useEquipment,tickWeapons} from '../island/weapons.mjs';
import {giveEquipment} from '../island/equipment.mjs';
import {tickVault,gateOpen} from '../island/vault.mjs';
import {COMMON_PROFILES} from '../island/common-enemies.mjs';
import {monster,makeEnemy} from '../island/monsters.mjs';
function run(seed){const w=generate(seed),s=initial(w),p=controller(s),c=createCombat(w,s);return {w,s,p,c};}
function step(r,input={}){const {w,s,p,c}=r;advance(w,s,p,input,c);tickWeapons(w,s,p,c,input);tickCombat(w,s,c,{x:s.x,y:s.y,height:p.height});tickVault(w,s,p,c);}
let shapes=new Set();
for(let n=0;n<100;n++){
 const r=run('vault-'+n),{w,s,p,c}=r;assert.equal(w.destinations.length,24);assert.equal(w.vault.rooms.length,11);shapes.add(w.vault.mirror+':'+w.areas['vault-lesson'].stone.x);
 for(const edge of w.vault.edges){const a=w.areas[edge.from],b=w.areas[edge.to];assert(a.links.some(l=>l.to===b.id));assert(b.links.some(l=>l.to===a.id));if(edge.requires){const link=a.links.find(l=>l.to===b.id);assert(!walkable(w,{...s,area:a.id},link.x,link.y));}}
 s.area='vault-lesson';s.x=s.stones[s.area].x-1;s.y=4;s.facing='right';for(let t=0;t<180&&!s.solved.includes(s.area);t++)step(r,{right:true});assert(s.solved.includes('vault-lesson'),'actual push '+n);assert.equal(s.stones[s.area].x,6);assert(gateOpen(s,'vault-lesson'));
 // A wrong push is recoverable; a solved shutter remains latched.
 resetStone(w,s,p);assert.equal(s.stones[s.area].x,w.areas[s.area].stone.x);assert(s.solved.includes('vault-lesson'));
 s.area='vault-practice';s.x=w.vault.mirror<0?6:3;s.y=3;s.facing=w.vault.mirror<0?'left':'right';c.area=s.area;c.grace=999;
 assert(!s.solved.includes('vault-crossing'));giveEquipment(s,'hookshot');assert(useEquipment(w,s,p,c,'hookshot'));for(let t=0;t<90;t++)step(r);assert(s.solved.includes('vault-crossing'),'actual hook crossing '+n);assert(w.vault.mirror<0?s.x<2.2:s.x>6.8);
 // Item gate comes from collection, not simply owning a testing loadout.
 assert(!gateOpen(s,'vault-item'));s.area='vault-item';s.x=5;s.y=3;s.facing='up';interact(w,s);tickVault(w,s,p,c);assert(gateOpen(s,'vault-item'));s.reward=null;assert(validSave(w,s));const loaded=restoreSave(w,JSON.parse(JSON.stringify(s)));assert(loaded.solved.includes('vault-crossing'));const money=s.rupees;interact(w,s);assert.equal(s.rupees,money);
}
assert(shapes.size>=4,'mission arrangement and pushing stances vary');
// Every common species has an explicit source profile. Projectile commitments
// do not rotate to follow the player during warning or travel.
const r=run('enemy-lane'),{w,s,p,c}=r;s.area='vault-lock';s.x=5;s.y=5;c.area=s.area;c.enemies=[makeEnemy({id:'lane',kind:'moblin',area:s.area,x:5,y:2,arena:{x:1,y:1,w:8,h:6},seed:3})];const e=c.enemies[0];e.onScreen=true;e.state='pause';e.timer=1;step(r);assert.equal(e.state,'warning');const aim=e.facing;s.x=2;for(let t=0;t<22;t++)step(r);assert.equal(e.facing,aim);assert(c.projectiles.length);assert.equal(c.projectiles[0].facing,aim);assert.equal(Object.keys(COMMON_PROFILES).length,12);
console.log('PASS: 100 dungeon seeds; 11-room graph; negative gates; real stone/hook inputs; permanent shortcuts; reward/save/reload; 12 profiles and committed shooter aim');

import assert from 'node:assert/strict';
import {generate} from './generate.mjs';
import {initial,restoreSave,validSave} from './model.mjs';
import {fits} from './physics.mjs';
import {applyArrival} from './arrival.mjs';
for(let i=0;i<100;i++){
 const w=generate('arrival-'+i),old=initial(w);Object.assign(old,{area:'shrine',x:5,y:6,abilities:['feather','flippers'],rupees:70,health:2,seals:[0],swimming:true,carrying:{type:'urn'},reward:{source:'relic',kind:'relic',area:'shrine',x:5,y:2,tick:20}});old.villageLife.errand='thanked';
 const s=restoreSave(w,structuredClone(old));assert(s);const life=structuredClone(s.villageLife),equipment=structuredClone(s.equipment);
 assert.equal(applyArrival(w,s),'town');assert.equal(s.area,'world');assert.equal(w.areas.world.biomes[s.y][s.x],'village');assert(fits(w,s,s.x,s.y));assert(validSave(w,s));
 assert.deepEqual(s.villageLife,life);assert.deepEqual(s.equipment,equipment);assert.equal(s.rupees,70);assert.equal(s.health,2);assert.deepEqual(s.seals,[0]);assert.deepEqual(s.abilities,['feather','flippers']);assert.equal(s.reward.source,'relic');assert.equal(s.reward.tick,20);assert.equal(s.reward.area,'world');assert.equal(s.carrying,null);assert.equal(s.swimming,false);
 const resume=restoreSave(w,structuredClone(old)),before=structuredClone(resume);assert.equal(applyArrival(w,resume,{start:'resume'}),'resume');assert.deepEqual(resume,before);
 const survey=structuredClone(before);applyArrival(w,survey,{survey:true});assert.deepEqual(survey,before);
 const vault=initial(w);applyArrival(w,vault,{vault:true});assert.equal(vault.area,'world');applyArrival(w,vault,{vault:true,start:'entrance'});assert.equal(vault.area,w.vault.entry);assert(validSave(w,vault));
 const dead=initial(w);dead.health=0;dead.dead=true;applyArrival(w,dead);assert.equal(dead.dead,false);assert.equal(dead.health,dead.maxHealth);
}
console.log('PASS: 100 town arrivals; saved progress and pending reward retained; explicit resume/survey/vault entrance; safe defeat recovery');

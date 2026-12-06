import {pathTo} from './route-tools.mjs';
import assert from 'node:assert/strict';import {writeFileSync,readFileSync} from 'node:fs';
import {generate,VERSION} from './generate.mjs';import {BIOMES,INTERIORS} from './biomes.mjs';import {initial,validSave,interact} from './model.mjs';import {walkable,advance,controller,requestJump,resetController} from './physics.mjs';import {grantReward} from './interactions.mjs';
const signatures=new Set(),failures=[];let doors=0,chests=0,checked=0;
for(let n=0;n<100;n++){const seed=n?'biome-'+n:'lantern-valley',w=generate(seed),s=initial(w),a=w.areas.world;signatures.add(w.signature);assert.deepEqual([w.cols,w.rows,w.w,w.h],[16,16,160,128]);assert.equal(w.cells.length,256);assert.equal(w.regions.length,24);assert.deepEqual(new Set(w.regions.map(r=>r.biome)),new Set(Object.keys(BIOMES)));assert.equal(generate(seed).signature,w.signature);assert(validSave(w,s));
 const seen=new Set([s.x+','+s.y]),q=[[s.x,s.y]];for(const [x,y]of q)for(const [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){const xx=x+dx,yy=y+dy,k=xx+','+yy;if(!seen.has(k)&&walkable(w,s,xx,yy)){seen.add(k);q.push([xx,yy]);}}
 assert.equal(new Set(q.map(([x,y])=>a.biomes[y][x])).size,24,'every biome reachable '+seed);
 for(const c of w.cells)if(!seen.has(c.x+','+c.y))failures.push(seed+' screen center inaccessible '+c.id);
 assert.equal(w.areas.shrine.tiles[4][3],'floor','counterweight pushing stance stays clear');
 for(const o of a.objects){if(o.to){doors++;if(!seen.has(o.doorX+','+(o.doorY+1)))failures.push(seed+' inaccessible door '+o.to);}
 if(o.type==='chest'){chests++;if(!seen.has(o.x+','+(o.y+1)))failures.push(seed+' inaccessible chest '+o.id);assert(o.reward);}}
 const wet=t=>['water','current','bridge'].includes(t),river=[w.watershed.anchors[0]],wetSeen=new Set([river[0].x+','+river[0].y]);for(const {x,y}of river)for(const [dx,dy]of [[0,1],[0,-1],[1,0],[-1,0]]){const xx=x+dx,yy=y+dy,k=xx+','+yy;if(wet(a.tiles[yy]?.[xx])&&!wetSeen.has(k)){wetSeen.add(k);river.push({x:xx,y:yy});}}for(const p of w.watershed.anchors)assert(wetSeen.has(p.x+','+p.y),'continuous watershed '+seed);
 if(!a.quicksand.length)failures.push(seed+' no quicksand');
 for(const room of Object.values(w.areas))for(const o of room.objects)if(o.type==='chest'){assert(o.reward,'no empty chest');if(room.id!=='world')assert(pathTo(w,{...s,area:room.id,x:5,y:6,abilities:['feather','flippers']},o.x,o.y+1),'interior chest route '+seed+':'+room.id);}
 for(const spec of INTERIORS)assert(w.areas[spec.id]);checked++;
}
assert.equal(failures.length,0,failures.slice(0,30).join('\n'));assert.equal(signatures.size,100);
const w=generate('physics-proof'),s=initial(w),a=w.areas.world,p=controller(s);a.objects=[];for(let y=1;y<12;y++)for(let x=1;x<20;x++)a.tiles[y][x]='grass';s.x=5;s.y=5;resetController(p,s);
a.tiles[5][6]='water';assert(!walkable(w,s,6,5));s.abilities.push('flippers');assert(walkable(w,s,6,5));for(let i=0;i<22;i++)advance(w,s,p,{right:true},{});assert(s.x>6&&s.swimming,'enter water automatically');
s.x=8;s.y=5;a.tiles[5][8]='current';a.currents['8,5']=[0,.035];resetController(p,s);const y=s.y;for(let i=0;i<5;i++)advance(w,s,p,{},{});assert(s.y>y,'current carries resting swimmer');
s.x=10;s.y=5;a.tiles[5][10]='quicksand';a.quicksand=[{x:10,y:5,w:2,h:2,cx:10,cy:5}];resetController(p,s);p.safe={area:'world',x:4,y:4};advance(w,s,p,{},{});assert.equal(s.x,4,'quicksand returns to dry safe ground');
s.area='cave';s.x=5;s.y=1;resetController(p,s);p.doorCooldown=0;for(let i=0;i<50;i++)advance(w,s,p,{up:true},{});assert.equal(s.area,'grotto','upper cave stairs link the two elevations');
 const chest={id:'test-flippers',x:5,y:2,reward:'flippers'};s.abilities=[];assert(grantReward(w,s,chest));s.reward.tick=38;interact(w,s);assert(s.abilities.includes('flippers'));assert(!grantReward(w,s,chest));
writeFileSync(new URL('./test-results.json',import.meta.url),JSON.stringify({passed:true,version:VERSION,seeds:checked,distinctGeographies:signatures.size,biomes:24,screens:256,tiles:[160,128],reachableDoors:doors,rewardChests:chests,mechanics:['swimming gate','automatic water entry','currents','quicksand recovery','persistent equipment reward','cave shortcut','clear shrine pushing stance']},null,2)+'\n');console.log({seeds:checked,doors,chests});

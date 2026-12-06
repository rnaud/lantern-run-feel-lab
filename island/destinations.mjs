import {byId} from './monsters.mjs?v=world16-1';
import {hash} from '../world/seed.mjs';
export const DESTINATIONS={
 turtle:['Ember Mouth','turtle-room','Read the lava lanes; bring the rod back to frozen obstacles.'],
 westMountain:['Cloudbridge Lookout','cave','Follow the suspension bridges. The cave passage returns to the wasteland.'],
 summit:['The High Bell','shrine','Jump the shrine gap and move the counterweight. Bring its relic home.'],
 eastMountain:['The Wind Tower','eagle','Cross the high bridges to find a tool for distant targets.'],
 heights:['The Stair Garden',null,'Climb the terrace stairs; watch the hoppers and their landing pauses.'],
 waterfall:['The Falling Mirror','angler','Find the flippers, then revisit the deep pools and lake banks.'],
 forest:['The Wind Garden',null,'Cut the brush to reveal clear lanes. The garden chest holds the feather.'],
 swamp:['The Reed Sanctuary','bottle','Wade between reed beds. The grotto teaches lifting heavy obstacles.'],
 prairie:['The Clover Cairn',null,'Open ground offers room to sidestep a shooter and close during recovery.'],
 wasteland:['The Hollow Orchard','grotto','Avoid the diving crows. The grotto links back to the mountain cave.'],
 graveyard:['The Silent Steps','color','Read the rows of graves; the color chamber waits at the end of the walk.'],
 rapids:['The Ferryman’s Rest',null,'Follow the current, then steer to a dry bank before collecting the purse.'],
 village:['Hearthside Common','inn','Meet Ada at the inn, Nell by the herbs, and Iva and Pip on the common. Return the summit relic to the village bell.'],
 ukuku:['The Old Road','key','The broad grass road leads to the cavern and its boots. Revisit cracked rocks.'],
 field:['The Sunken Orchard',null,'Jump the side holes and cut the outer bushes. Keep the marked lane in sight.'],
 castle:['The Moat Gate','castle-hall','The bridge frames the entrance. Stronger bracelets unlock heavy stones.'],
 ruins:['The Watching Court','face','Paired statues point toward the shrine. Approach with room to dodge.'],
 lake:['The Stillwater Refuge','water-cave','Use the flippers to explore the shoreline detours; the cave offers a dry return.'],
 tailCoast:['Tideglass Approach','tail','Enter Tail Cave, then its northern doorway, for the full Tideglass Vault.'],
 signMaze:['The Lantern Trail',null,'Follow the connected signs. Jump the holes beside the trail to find the reward.'],
 beach:['The Shell Lookout',null,'Stay above the surf. Use the shield to move urchins and watch crabs move sideways.'],
 bay:['The Tidal Gate','catfish','Trace the bank to the entrance; the hookshot reaches anchors beyond gaps.'],
 animalVillage:['The Evening Green','animal-house','Meet Bera at the guesthouse and Tansy, Moss and Rue on the green. Claim the ocarina; revisit sleeping monuments.'],
 desert:['The Copper Oasis',null,'Circle the quicksand basin. Let the burrower emerge before attacking.']
};
export function buildDestinations(w){
 const a=w.areas.world;w.destinations=[];
 const pass=t=>['grass','lush','sand','dirt','rocky','path','paving','stairs','bridge','tallgrass','shallows'].includes(t);
 const occupied=(x,y)=>a.objects.some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
 for(const reg of w.regions){const [name,interior,hint]=DESTINATIONS[reg.biome];let point=interior?w.areas[interior].outside:null,treasure=null;
  if(reg.biome==='forest'){treasure=w.feather;point={x:treasure.x,y:treasure.y+1};}
  if(!point){
   // Choose a reward already composed with the region when possible.
   treasure=a.objects.find(o=>o.type==='chest'&&o.x>=reg.x&&o.x<reg.x+reg.w&&o.y>=reg.y&&o.y<reg.y+reg.h);
   if(!treasure){const candidates=[];for(let y=reg.y+2;y<reg.y+reg.h-2;y++)for(let x=reg.x+1;x<reg.x+reg.w-1;x++)if(pass(a.tiles[y][x])&&pass(a.tiles[y+1][x])&&!occupied(x,y)&&!occupied(x,y+1)&&!w.routes.some(r=>r.cells.some(([rx,ry])=>rx===x&&ry===y)))candidates.push({x,y,score:Math.abs(x-reg.anchor.x)+Math.abs(y-reg.anchor.y)});candidates.sort((p,q)=>p.score-q.score||p.y-q.y||p.x-q.x);if(candidates[0]){const {x,y}=candidates[0];treasure={id:'destination-reward-'+reg.biome,type:'chest',x,y,w:1,h:1,reward:'rupees'};a.objects.push(treasure);}}
   if(treasure)point={x:treasure.x,y:treasure.y+1};else point={...reg.anchor};
  }
  const d={id:'destination-'+reg.biome,name,biome:reg.biome,...point,interior,reward:treasure?.id||w.areas[interior]?.objects.find(o=>o.type==='chest')?.id||null,hint,feature:reg.features?.[0]?.id||interior||'lookout'};w.destinations.push(d);
  if(!interior)w.landmarks.push({...d,kind:'lookout'});
 }
 // Signs sit alongside road centers. They describe reachable next places; no
 // new path noise is scattered over terrain to impersonate a connection.
 for(const d of w.destinations){const cell=w.cells.find(c=>c.cx===Math.floor(d.x/10)&&c.cy===Math.floor(d.y/8));if(!cell)continue;
  const spots=[[cell.x-2,cell.y-1],[cell.x+2,cell.y-1],[cell.x-2,cell.y+1]];
  const at=spots.find(([x,y])=>!a.objects.some(o=>o.to&&x===o.doorX&&y>=o.doorY&&y<=o.doorY+2||o.type==='chest'&&x===o.x&&y===o.y+1)&&pass(a.tiles[y]?.[x])&&!occupied(x,y)&&pass(a.tiles[y+1]?.[x])&&!occupied(x,y+1));if(at)a.objects.push({id:'guide-'+d.biome,type:'sign',x:at[0],y:at[1],w:1,h:1,text:d.name+'. '+d.hint});
 }
}
export function composeEncounters(w){const a=w.areas.world;
 for(const e of w.encounters.filter(e=>!e.area&&e.role!=='water')){
  const cx=Math.floor(e.x/10),cy=Math.floor(e.y/8),cell=w.cells[cy*w.cols+cx],id=hash(w.seed+':composition:'+cell.id)%3;
  const c={id:'composition-'+cell.id,cell:cell.id,biome:cell.biome,kind:['crossing','flank','patrol'][id],entry:{x:cx*10+5,y:cy*8+5},members:[e.id],intent:id===0?'Read the crossing from the open approach; sidestep before closing.':id===1?'Use the existing cover to break the firing lane and approach from the side.':'Observe the patrol from the lane; leave a clear retreat toward the road.'};
  const pairSpecies={forest:0x19,ukuku:0x0b,prairie:0x09,heights:0x0d,tailCoast:0x0b};
  if(pairSpecies[cell.biome]&&hash(c.id+w.seed)%3===0){const candidates=[];for(let y=cy*8+2;y<cy*8+6;y++)for(let x=cx*10+2;x<cx*10+8;x++){
   const nearDoor=w.safeZones.some(z=>x>=z.x-1&&x<z.x+z.w+1&&y>=z.y-1&&y<z.y+z.h+1),nearEntry=Math.hypot(x-c.entry.x,y-c.entry.y)<2.4;
   const empty=[a.tiles[y]?.[x],a.tiles[y+1]?.[x],a.tiles[y]?.[x+1]].every(t=>['grass','lush','sand','dirt'].includes(t))&&!a.objects.some(o=>x>=o.x-1&&x<o.x+o.w+1&&y>=o.y-1&&y<o.y+o.h+1);
   if(empty&&!nearDoor&&!nearEntry&&Math.hypot(x-e.x,y-e.y)>2)candidates.push({x,y});
  }if(candidates.length){const at=candidates[hash(w.seed+c.id)%candidates.length],other={...e,...at,id:e.id+'-partner',kind:byId(pairSpecies[cell.biome]),seed:hash(e.id+':partner'),group:c.id,activationGrace:100,role:'patrol',intent:'A second angle with staggered attacks; the arrival and retreat lane stay clear.'};w.encounters.push(other);c.members.push(other.id);c.kind='paired-crossing';}}
  e.group=c.id;e.activationGrace=65;e.intent=c.intent;e.role=id===1&&['moblin','octorok'].includes(e.kind)?'sentry':e.role;
  // Bind the encounter to existing topology. Cover means actual solid trees,
  // rocks or cliffs, not a visual mark with no collision.
  c.cover=a.objects.filter(o=>['tree','rock','assembly'].includes(o.type)&&Math.abs(o.x-e.x)<3&&Math.abs(o.y-e.y)<3).map(o=>o.id);
  if(id===1&&!c.cover.length){c.kind='crossing';c.intent='A clear ranged crossing, with a broad lane for sidestepping.';e.intent=c.intent;}
  w.compositions??=[];w.compositions.push(c);
 }
}

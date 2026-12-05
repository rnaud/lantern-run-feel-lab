// Test support only. The game never executes these routes for the player.
import {advance,DIRS,doorPoint} from './world.mjs';
const key=s=>JSON.stringify([s.room,s.x,s.y,s.facing,s.hp,s.lantern,s.key,s.keyTaken,s.hearths,s.roots,s.socket,s.stone,s.gate,s.moths,s.phase,s.won]);
export function search(world,start,predicate,limit=16000){
  const nodes=[{s:start,parent:-1,a:null}],seen=new Set([key(start)]);
  for(let i=0;i<nodes.length&&i<limit;i++){
    const n=nodes[i];if(predicate(n.s)){const actions=[];for(let j=i;nodes[j].parent>=0;j=nodes[j].parent)actions.push(nodes[j].a);return {state:n.s,actions:actions.reverse(),visited:seen.size};}
    for(const a of [...Object.keys(DIRS),'act','wait']){const s=advance(world,n.s,a),k=key(s);if(s.room!==start.room||s.hp<n.s.hp||s.event==='rescue'||seen.has(k))continue;seen.add(k);nodes.push({s,parent:i,a});}
  }
  throw Error(`No safe local route from room ${start.room}; searched ${Math.min(nodes.length,limit)} states`);
}
export function travel(world,start,destination){
  const r=world.rooms[start.room],dir=Object.keys(r.exits).find(d=>r.exits[d]===destination);if(!dir)throw Error('Rooms are not adjacent');
  const p=doorPoint[dir],result=search(world,start,s=>s.x===p.x&&s.y===p.y),state=advance(world,result.state,dir);
  if(state.room!==destination)throw Error('Route blocked: '+state.message);
  return {state,actions:[...result.actions,dir]};
}
export function itinerary(world,start,order='west'){
  let state=start;const actions=[],milestones=[];
  const add=(name,result)=>{state=result.state;actions.push(...result.actions);milestones.push({name,at:actions.length,room:state.room});};
  const go=id=>add('Enter '+world.rooms[id].name,travel(world,state,id));
  const goal=(name,predicate)=>add(name,search(world,state,predicate));
  // Both key-first and lantern-first exploratory routes pass through the normal gates.
  if(order==='key'){go(3);goal('Socket opened',s=>s.socket);goal('Brass key',s=>s.keyTaken);go(0);}
  go(1);goal('Lantern acquired',s=>s.lantern);
  const west=()=>{go(4);goal('Roots cleared',s=>s.roots);goal('Gallery moth',s=>s.moths[1]);go(7);goal('Fern lit',s=>s.hearths[0]);go(4);go(2);goal('Spring moth',s=>s.moths[0]);go(0);go(1);};
  const east=()=>{go(5);go(8);goal('Tide lit',s=>s.hearths[1]);goal('Tide moth',s=>s.moths[2]);go(5);go(3);if(!state.socket)goal('Socket opened',s=>s.socket);if(!state.keyTaken)goal('Brass key',s=>s.keyTaken);go(0);go(1);};
  if(order==='east'){east();west();}else{west();east();}
  go(6);goal('Rain bell rung',s=>s.won);
  return {state,actions,milestones};
}

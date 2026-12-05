import {advance,canWalk,DIRS,DOORS} from './world.mjs';
// Test-only route finder. Normal walkable doors; it never pushes or edits state.
export function route(world,state,room,x,y){
 const queue=[{room:state.room,x:state.x,y:state.y,path:[]}],seen=new Set();
 while(queue.length){const node=queue.shift(),key=[node.room,node.x,node.y].join(':');if(seen.has(key))continue;seen.add(key);if(node.room===room&&node.x===x&&node.y===y)return node.path;
  for(const [action,[dx,dy]]of Object.entries(DIRS)){
   const [ex,ey]=DOORS[action],isExit=node.x===ex&&node.y===ey&&world.rooms[node.room].exits[action]!==undefined;
   if(!isExit&&!canWalk(world,state,node.room,node.x+dx,node.y+dy))continue;
   const next=advance(world,{...state,...node},action);if(next.room===node.room&&next.x===node.x&&next.y===node.y)continue;
   queue.push({room:next.room,x:next.x,y:next.y,path:[...node.path,action]});
  }
 }throw Error(`No walkable route to ${room}:${x}:${y}`);
}
export function tour(world,state){
 let s=structuredClone(state);const actions=[];
 const walk=(r,x,y)=>{for(const a of route(world,s,r,x,y)){s=advance(world,s,a);actions.push(a);}};
 for(let id=0;id<15;id++){walk(id,8,5);if(id>=10)walk(id,12,8);}
 walk(4,8,4);for(const a of ['up','act']){s=advance(world,s,a);actions.push(a);}return {actions,state:s};
}

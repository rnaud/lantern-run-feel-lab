/** Original, dependency-free room grammar. No upstream game code or layouts.
 * Coordinates are integer cells. Actions are discrete beats, not real-time combat.
 * Rendering may interpolate; this module is the authoritative simulation.
 */
export const VERSION = 'room-workshop-1.0';
export const ROLES = {
  relay: {name:'The listening room', verb:'Activate', purpose:'Notice a relationship between a floor seal and a closed arch.', rule:'Step on the round seal to open the arch. Collect the amber and leave.', change:'The seal stays lit and the arch stays open.', question:'Before moving, which two objects seem connected?'},
  push: {name:'A stone out of place', verb:'Rearrange', purpose:'Read the space needed to move a stone onto its matching socket.', rule:'Push the square stone onto the square socket. Collect the amber and leave.', change:'The socket latches; the arch stays open even if the stone moves again.', question:'Can you see where to stand to move the stone? Try a wrong push, then Undo.'},
  crossing: {name:'The watchful causeway', verb:'Observe', purpose:'Cross an exposed lane by recognizing a trap’s response to your position.', rule:'The eyes warn when you enter their row. On your next beat they fire. Step off that row.', change:'Amber remains collected on a return visit; the crossing still reacts.', question:'Can you predict the eyes before they fire? What space feels safe?'},
  sanctuary: {name:'A moment of quiet', verb:'Recover', purpose:'Offer a clear reward and breathing room between demanding spaces.', rule:'Collect the amber and leave. There is no concealed lock or combat test.', change:'The empty plinth records that you were here.', question:'Does the quiet feel intentional, or like something is missing?'}
};
export const DIRS = {up:[0,-1],right:[1,0],down:[0,1],left:[-1,0],wait:[0,0]};
const at = (a,b) => a?.x===b?.x && a?.y===b?.y;
export const same = at;
function rng(seed) {
  let n=2166136261; for(const c of String(seed)) n=Math.imul(n^c.charCodeAt(0),16777619);
  return () => {n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
export function generate(seed='moss-01', role='relay') {
  if(!Object.hasOwn(ROLES,role)) throw Error('Unknown room role');
  const rand=rng(seed+':'+role), w=13,h=11, cells=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'wall':'floor'));
  const r={version:VERSION,seed:String(seed),role,w,h,cells,entry:{x:6,y:9},exit:{x:6,y:0},relic:{x:6,y:2},gate:null,seal:null,block:null,trap:null,contract:ROLES[role],decor:[]};
  cells[0][6]='floor';cells[10][6]='floor';
  const side=rand()<.5?3:9, bend=rand()<.5?3:4;
  if(role==='relay') {
    r.gate={x:6,y:1};r.seal={x:side,y:3};
    // Paired masses frame a central passage; the side alcove remains accessible.
    for(const x of [3,4,8,9]) cells[5][x]='wall';
    cells[4][side===3?9:3]='wall';
  } else if(role==='push') {
    r.gate={x:6,y:1};r.seal={x:6,y:3};r.block={x:6,y:6};
    // Side buttresses mark the socket, leaving both the pushing stance and a recovery loop.
    for(const x of [4,8]) for(let y=3;y<=bend+1;y++) cells[y][x]='wall';
  } else if(role==='crossing') {
    const bridge=4+Math.floor(rand()*5);
    for(let y=4;y<=6;y++) for(let x=1;x<12;x++) cells[y][x]=x===bridge?'floor':'water';
    r.trap={y:5,minX:1,maxX:11};
    r.bridge=bridge;
  } else {
    for(const x of [3,9]) for(let y=4;y<=5;y++) cells[y][x]='water';
    r.relic={x:6,y:3};
  }
  // Variation is subordinate to the contract: only reserved edge niches receive decoration.
  for(const p of [{x:1,y:2},{x:11,y:2},{x:1,y:8},{x:11,y:8}]) r.decor.push({...p,kind:rand()<.5?'fern':'lamp'});
  const flipX=rand()<.5,flipY=rand()<.5;
  const point=p=>p&&({x:flipX?w-1-p.x:p.x,y:flipY?h-1-p.y:p.y});
  r.cells=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>cells[flipY?h-1-y:y][flipX?w-1-x:x]));
  for(const key of ['entry','exit','relic','gate','seal','block']) r[key]=point(r[key]);
  r.decor=r.decor.map(p=>({...p,...point(p)}));
  if(r.trap)r.trap.y=flipY?h-1-r.trap.y:r.trap.y;
  if(r.bridge!==undefined&&flipX)r.bridge=w-1-r.bridge;
  r.apron=[-1,0,1].flatMap(dx=>[0,flipY?1:-1].map(dy=>({x:r.entry.x+dx,y:r.entry.y+dy})));
  return r;
}
export function initial(room) {
  return {player:{...room.entry},block:room.block&&{...room.block},open:!room.gate,relic:false,phase:0,won:false,hits:0,steps:0,event:'arrival'};
}
export function walkable(r,p,s,ignoreBlock=false) {
  return r.cells[p.y]?.[p.x]==='floor' && (!at(p,r.gate)||s.open) && (ignoreBlock||!at(p,s.block));
}
export function step(r,old,action) {
  if(!Object.hasOwn(DIRS,action))throw Error('Unknown action');
  if(old.won)return old;
  const s={...old,player:{...old.player},block:old.block&&{...old.block},event:'step'};
  const [dx,dy]=DIRS[action], p={x:s.player.x+dx,y:s.player.y+dy};
  if(action!=='wait') {
    if(at(p,s.block)) {
      const target={x:p.x+dx,y:p.y+dy};
      if(!walkable(r,target,s,true)||at(target,r.exit))return old;
      s.block=target;s.event='push';
    } else if(!walkable(r,p,s))return old;
    s.player=p;
  }
  s.steps++;
  if(r.trap) {
    if(s.phase===1) {
      s.phase=0;s.event='fire';
      if(s.player.y===r.trap.y&&s.player.x>=r.trap.minX&&s.player.x<=r.trap.maxX) {
        s.hits++;s.player={...r.entry};s.event='hit';
      }
    } else if(s.player.y===r.trap.y) {s.phase=1;s.event='warning';}
  }
  if(!s.open && at(r.role==='push'?s.block:s.player,r.seal)) {s.open=true;s.event='opened';}
  if(!s.relic&&at(s.player,r.relic)){s.relic=true;s.event='collected';}
  if(s.relic&&s.open&&at(s.player,r.exit)){s.won=true;s.event='complete';}
  return s;
}
export function revisit(r,s) {return {...s,player:{...r.entry},phase:0,won:false,event:'return',steps:0,hits:0};}
function key(s){return `${s.player.x},${s.player.y}|${s.block?s.block.x+','+s.block.y:'-'}|${+s.open}${+s.relic}${s.phase}`;}
/** BFS on player + block + latched gate + reward + trap phase. Reject damaging transitions.
 * Returns a witness, not a proof that every reachable state is recoverable without Undo.
 */
export function solve(r,start=initial(r),limit=50000) {
  const nodes=[{s:start,parent:-1,action:null}], seen=new Set([key(start)]);
  for(let i=0;i<nodes.length&&i<limit;i++) {
    const node=nodes[i];
    if(node.s.won){const actions=[];for(let j=i;nodes[j].parent>=0;j=nodes[j].parent)actions.push(nodes[j].action);return {solved:true,actions:actions.reverse(),visited:seen.size};}
    for(const action of Object.keys(DIRS)) {
      const next=step(r,node.s,action), k=key(next);
      if(next===node.s||next.hits>node.s.hits||seen.has(k))continue;
      seen.add(k);nodes.push({s:next,parent:i,action});
    }
  }
  return {solved:false,actions:[],visited:seen.size,reason:nodes.length>=limit?'search limit':'no safe solution'};
}
export function validate(r) {
  const errors=[], s=initial(r);
  if(r.cells.length!==r.h||r.cells.some(row=>row.length!==r.w))return {ok:false,errors:['Invalid dimensions']};
  for(const name of ['entry','exit','relic','gate','seal','block']) {
    const p=r[name];if(p&&r.cells[p.y]?.[p.x]!=='floor')errors.push(`${name} is not on floor`);
  }
  if(r.apron.some(p=>!walkable(r,p,s)||at(p,r.relic)||at(p,r.seal)||(r.trap&&p.y===r.trap.y)))errors.push('Entry apron obstructed');
  if(r.decor.some(p=>r.cells[p.y]?.[p.x]!=='floor'||['entry','exit','relic','seal','gate','block'].some(k=>at(p,r[k]))))errors.push('Decoration conflicts with an affordance');
  if((r.role==='relay'||r.role==='push')&&(!r.gate||!r.seal))errors.push('Missing trigger or consequence');
  if(r.role==='push'&&!r.block)errors.push('Missing movable stone');
  const solution=errors.length?null:solve(r);
  if(solution&&!solution.solved)errors.push(solution.reason);
  return {ok:errors.length===0,errors,solution};
}

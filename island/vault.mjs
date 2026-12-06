import {hash,rng} from '../world/seed.mjs';
import {byId} from './monsters.mjs?v=journey-1';
// Mission graph precedes geometry. Gates record permanent facts, not proximity.
export const VAULT_VERSION=1;
export const VAULT_ROLES={
 foyer:['Tideglass Vestibule','A quiet entrance. Rest here before trying the stone lesson.'],
 lesson:['The Counterweight','Push the stone right onto its socket. The northern shutter stays open. R resets a misplaced stone.'],
 hub:['The Compass Hall','Follow the west branch to the shield lesson and keeper. The northern shutter is a return shortcut.'],
 guard:['The Shield Walk','Face the charging beetle with I/V to shield, then sword its exposed underside. Keep a retreat lane.'],
 sentinel:['The Gatekeeper','Bait the charge, step aside, and strike while the keeper recovers.'],
 item:['The Chain Well','The hookshot waits beyond the keeper. Equip it with O. Its chain reaches over pits to wooden anchors.'],
 practice:['The Broken Causeway','Stand on the left bank above the entrance, face right, and hook the far wooden anchor. The lower anchor brings you back.'],
 lock:['The Crossfire Gallery','Use the pillars as cover. Flank the shooter; wait for the skeleton to land. Clear both to open the eye chamber.'],
 boss:['The Tideglass Eye','The eye is armored when closed. Dodge its charge and use the hookshot while the eye is open.'],
 reward:['The Quiet Treasury','Claim the heart container. Your return shortcut leads back through the compass hall.'],
 rest:['The Lantern Alcove','A quiet optional detour: restore health and collect a travel purse.']
};
const pos={foyer:[0,2],lesson:[0,1],hub:[0,0],guard:[-1,0],sentinel:[-2,0],item:[-2,-1],practice:[-1,-1],lock:[0,-1],boss:[0,-2],reward:[0,-3],rest:[1,0]};
const rid=n=>'vault-'+n;
export function installVault(w){
 const r=rng(w.seed+':vault'),mirror=r()<.5?-1:1,offset=r()<.5?0:1,optionalAt=['hub','foyer','item'][Math.floor(r()*3)],out=w.areas.tail.outside;
 w.vault={version:VAULT_VERSION,name:'Tideglass Vault',entry:rid('foyer'),mirror,optionalAt,rooms:[],edges:[],outside:out};
 const positions={...pos,rest:optionalAt==='foyer'?[1,2]:optionalAt==='item'?[-2,-2]:[1,0]};for(const [role,[gx,gy]]of Object.entries(positions)){
  const [name,note]=VAULT_ROLES[role],id=rid(role),a={id,name,note,role:'vault',vaultRole:role,theme:'root',context:'in-00-17',w:10,h:8,tiles:Array.from({length:8},(_,y)=>Array.from({length:10},(_,x)=>x===0||x===9||y===0||y===7?'wall':'floor')),objects:[],links:[],outside:out};
  if(role==='hub'&&mirror<0)a.note='Follow the east branch to the shield lesson and keeper. The northern shutter is a return shortcut.';if(role==='practice'&&mirror<0)a.note='Stand on the right bank above the entrance, face left, and hook the far wooden anchor. The lower anchor brings you back.';w.areas[id]=a;w.vault.rooms.push({id,role,name,x:gx*mirror,y:gy});
 }
 const edge=(from,to,requires=null)=>{const p=w.vault.rooms.find(q=>q.role===from),q=w.vault.rooms.find(q=>q.role===to),dx=Math.sign(q.x-p.x),dy=Math.sign(q.y-p.y),dir=dx<0?'left':dx>0?'right':dy<0?'up':'down',op={left:'right',right:'left',up:'down',down:'up'},door={left:[0,4],right:[9,4],up:[5,0],down:[5,7]},spawn={left:[1,4],right:[8,4],up:[5,1],down:[5,6]};
  for(const [a,b,d]of [[p,q,dir],[q,p,op[dir]]]){const room=w.areas[a.id],[x,y]=door[d];room.tiles[y][x]='door';room.links.push({x,y,dir:d,to:b.id,spawn:spawn[op[d]],requires});if(requires)room.objects.push({id:`gate:${a.id}:${b.id}`,type:'gate',x,y,w:1,h:1,requires});}
  w.vault.edges.push({from:p.id,to:q.id,requires});
 };
 edge('foyer','lesson');edge('lesson','hub','vault-lesson');edge('hub','guard');edge('guard','sentinel','vault-guard');edge('sentinel','item','vault-sentinel');edge('item','practice','vault-item');edge('practice','lock');edge('lock','hub','vault-crossing');edge('lock','boss','vault-ready');edge('boss','reward','vault-boss');edge(optionalAt,'rest');
 // Reflect the mission graph and the causeway together; otherwise a mirrored
 // seed would spawn the player on the far bank and bypass the item lesson.
 const practice=w.areas[rid('practice')];practice.mirror=mirror;
 for(let y=1;y<7;y++)for(let x=4;x<=6;x++)practice.tiles[y][mirror<0?9-x:x]='pit';
 const reflect=x=>mirror<0?9-x:x;
 practice.objects.push({id:'vault-anchor-far',type:'anchor',x:reflect(8),y:3,w:1,h:1},{id:'vault-anchor-return',type:'anchor',x:reflect(2),y:5,w:1,h:1});
 const lesson=w.areas[rid('lesson')];lesson.stone={x:3+offset,y:4};lesson.objects.push({id:'vault-counterweight',type:'stone',...lesson.stone,w:1,h:1},{id:'vault-socket',type:'socket',x:6,y:4,w:1,h:1,solid:false});
 for(const id of ['foyer','rest'])w.areas[rid(id)].objects.push({id:'vault-rest-'+id,type:'bed',x:2,y:2,w:1,h:2});
 w.areas[rid('rest')].objects.push({id:'vault-purse',type:'chest',x:7,y:2,w:1,h:1,reward:'rupees'});
 w.areas[rid('item')].objects.push({id:'vault-hookshot',type:'chest',x:5,y:2,w:1,h:1,reward:'hookshot'});
 w.areas[rid('reward')].objects.push({id:'vault-heart',type:'chest',x:5,y:2,w:1,h:1,reward:'heart'});
 // Two connected lanes around cover. No enemy occupies an arrival tile.
 for(const y of offset?[3,4]:[2,3])for(const x of [3,6])w.areas[rid('lock')].tiles[y][x]='wall';
 for(const y of [2,3,5])w.areas[rid('guard')].tiles[y][7]='pit';
 function enemy(role,id,x,y,n=0){w.encounters.push({id:`vault-enemy-${role}-${n}`,area:rid(role),kind:byId(id),x,y,seed:hash(w.seed+role+n),arena:{x:1,y:1,w:8,h:6},group:rid(role),role:id===0x0b?'sentry':'guardian',activationGrace:75});}
 enemy('guard',0x2c,5,2);enemy('sentinel',0xe4,5,2);enemy('lock',0x0b,7,2);enemy('lock',0x1a,2,2,1);enemy('boss',0x5e,5,2);
 const foyer=w.areas[rid('foyer')];foyer.tiles[7][5]='door';foyer.links.push({x:5,y:7,dir:'down',to:'tail',spawn:[5,1]});w.areas.tail.tiles[0][5]='door';w.areas.tail.links.push({x:5,y:0,dir:'up',to:foyer.id,spawn:[5,6]});
 for(const room of w.vault.rooms){const a=w.areas[room.id];a.objects.push({id:room.id+'-plaque',type:'sign',x:1,y:1,w:1,h:1,text:a.note});}
 w.landmarks.push({id:'tideglass-vault',name:'Tideglass Vault',kind:'dungeon',...out});return w.vault;
}
export function initVault(w,s){s.vault??={version:VAULT_VERSION,checkpoint:'vault-foyer',hookStarted:false};s.stones['vault-lesson']??={...w.areas['vault-lesson']?.stone};}
export function gateOpen(s,requires){return !requires||s.solved.includes(requires);}
export function tickVault(w,s,p,c){if(!w.vault)return;initVault(w,s);
 const flag=(id,message)=>{if(s.solved.includes(id))return;s.solved.push(id);s.message=message;c.events.push({kind:'solve'});};
 if(s.opened.includes('vault-hookshot'))flag('vault-item','Hookshot acquired. Equip it and cross the broken causeway.');
 if(s.area==='vault-practice'){
  const far=w.vault.mirror<0?s.x<2.2:s.x>6.8;
  if(c.gear.shots.some(q=>q.kind==='hookshot'&&q.pull&&(w.vault.mirror<0?q.pull.x<3:q.pull.x>6)))s.vault.hookStarted=true;
  if(far&&s.vault.hookStarted&&!c.gear.shots.some(q=>q.pull))flag('vault-crossing','The chain catches. The compass-hall shortcut is now open.');
 }
 for(const role of ['guard','sentinel','lock','boss']){const id=rid(role),members=w.encounters.filter(e=>e.area===id);if(members.length&&members.every(e=>s.defeated.includes(e.id)))flag(id,role==='boss'?'The eye falls silent. The northern treasury is open.':'The shutter opens. You can return through this room safely.');}
 if(['vault-item','vault-crossing','vault-lock'].every(id=>s.solved.includes(id)))flag('vault-ready','The chain trial and gallery are complete. The eye chamber opens.');
 if(s.opened.includes('vault-heart'))flag('vault-complete','Tideglass Vault restored. Return through the compass shortcut, or explore another island destination.');
 if(['vault-foyer','vault-hub','vault-item'].includes(s.area)&&!p.transition)s.vault.checkpoint=s.area;
}
export function vaultObjective(s){return s.solved.includes('vault-complete')?'Tideglass Vault restored.':s.solved.includes('vault-boss')?'Claim the treasury heart.':s.solved.includes('vault-lock')?'Hook the open eye.':s.solved.includes('vault-crossing')?'Clear the crossfire gallery.':s.solved.includes('vault-item')?'Hook across the causeway.':s.solved.includes('vault-sentinel')?'Claim the hookshot.':s.solved.includes('vault-guard')?'Defeat the gatekeeper.':s.solved.includes('vault-lesson')?'Flip the beetle with your shield.':'Push the counterweight onto its socket.';}

import {tickSourceActor} from './source-actors.mjs?v=village-1';
import {tickSourceEnemy} from './source-enemies.mjs?v=village-1';
import {tickSourceBoss} from './source-bosses.mjs?v=village-1';
import {tickCommon} from './common-enemies.mjs?v=village-1';
import {tickSourceMotion} from './source-motion.mjs?v=village-1';
import {monster,byId,makeEnemy} from './monsters.mjs?v=village-1';
import {DIRS,tileAt} from './physics.mjs?v=village-1';
export const aim=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
const rand=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng/4294967296;};
const vector=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;return [dx/n,dy/n];};
function enter(e,state,t){e.state=state;e.timer=t;e.phaseAge=0;}
function lock(e,p){const a=e.arena;e.target={x:Math.max(a.x+.1,Math.min(a.x+a.w-1.1,p.x)),y:Math.max(a.y+.1,Math.min(a.y+a.h-1.1,p.y))};e.aim=vector(e,e.target);e.facing=aim(...e.aim);}
function shot(c,e,dx,dy,extra={}){if(c.projectiles.length>=80)return;c.projectiles.push({x:e.x+dx*.55,y:e.y+dy*.55,dx,dy,facing:aim(dx,dy),kind:'rock',life:100,speed:.095,owner:e.id,...extra});}
function volley(c,e,count=1,spread=.25,extra={}){const angle=Math.atan2(e.aim?.[1]??1,e.aim?.[0]??0);for(let i=0;i<count;i++){const a=angle+(i-(count-1)/2)*spread;shot(c,e,Math.cos(a),Math.sin(a),extra);}}
const TELEPORT=new Set(['wizard','teleporter']);
const BURROW=new Set(['burrow','burrow-slime','zombie','color-ghoul','zora','pincer','plant','lanmola']);
const JUMP=new Set(['hopper','gel','slime','water-hop','lava-hop','hopper-bomb']);
const DIVE=new Set(['bat','crow','winged','vire','eagle']);
const LUNGE=new Set(['duelist','snake','statue','spiked','grabber','hinox','boxer','moblin-king','turtle']);
const BOSS=new Set(['moldorm','facade','slime-eye','genie','slime-eel','gohma','master-stalfos','dodongo','hot-head','angler','rolling-bones','armos-knight','cue-ball','smasher','creeper','avalaunch','giant-electric','hardhit','nightmare']);
export function tickMonster(w,s,c,e,p,io){const source=tickSourceMotion(monster(e.kind).id,e,p,io);if(source)return source;if(tickSourceBoss(monster(e.kind).id,e,p,c,io))return true;if(tickSourceEnemy(monster(e.kind).id,e,p,c,io))return true;if(tickSourceActor(monster(e.kind).id,e,p,s,c,io))return true;if(tickCommon(w,s,c,e,p,io))return true;const m=monster(e.kind),b=m.behavior;if(b==='shooter')return false;
 e.age++;e.phaseAge++;e.gait++;e.timer--;e.iframe=Math.max(0,(e.iframe||0)-1);e.flipped=Math.max(0,(e.flipped||0)-1);e.exposed=Math.max(0,(e.exposed||0)-1);
 const distance=Math.hypot(e.x-p.x,e.y-p.y),v=vector(e,p),move=(dx,dy,speed)=>io.move(e,dx*speed,dy*speed),walk=(speed=.025)=>{e.facing=aim(...v);return move(...v,speed);},warn=(ticks=28)=>{lock(e,p);enter(e,'warning',ticks);},hit=()=>{if(!e.hidden&&e.height<6&&distance<(e.size||1)*.55+.25)io.damage(e);};
 e.height??=0;e.hidden=false;if(b==='creeper'&&!e.formationStarted){e.formationStarted=true;for(let i=0;i<3;i++)spawnChild(c,e,0x19,i);}if(e.carried){e.hidden=true;return true;}if(e.collapsed)e.collapsed--;
 if(b==='moldorm'&&!e.tail)e.tail={x:e.x,y:e.y+1};
 if(e.burn){e.burn--;if(!e.burn){e.hp=0;return 'burned';}if(c.tick%8===0)c.effects.push({kind:'hit',x:e.x,y:e.y,life:6});return true;}
 if(e.fairy){e.hp=0;return 'fairy';}
 if(e.flipped||e.exposed){e.state='exposed';if(e.flipped)return true;}
 if(e.fuse){if(--e.fuse===0){for(let i=0;i<8;i++)shot(c,e,Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4),{life:10,speed:.13,unblockable:true});e.hp=0;return 'exploded';}if(b==='bombite')move(...(e.aim||[-v[0],-v[1]]),.08);hit();return true;}
 if(e.state==='exposed'&&!e.exposed){enter(e,'pause',40);}
 if(b==='boo'){const f=DIRS[s.facing],seen=(e.x-p.x)*f[0]+(e.y-p.y)*f[1]>0;if(!seen){walk(.028);e.state='walk';}else e.state='frozen';hit();return true;}
 if(b==='ghost'||b==='mummy'||b==='electric'||b==='giant-electric'&&e.transformed){walk(b==='mummy'?.015:.024);hit();return true;}
 if(b==='mirror'){const last=e.lastPlayer||p,dx=p.x-last.x,dy=p.y-last.y;e.lastPlayer={x:p.x,y:p.y};move(-Math.max(-.08,Math.min(.08,dx)),Math.max(-.08,Math.min(.08,dy)),1);e.facing=aim(-dx,dy);hit();return true;}
 if(b==='perimeter'||b==='cue-ball'){const a=e.arena,t=e.age*.045*(m.id===0x16?-1:1),ww=a.w-2,hh=a.h-2,loop=2*(ww+hh),q=((t+(e.seed%40))%loop+loop)%loop;let x,y;if(q<ww){x=a.x+q;y=a.y;}else if(q<ww+hh){x=a.x+ww;y=a.y+q-ww;}else if(q<2*ww+hh){x=a.x+2*ww+hh-q;y=a.y+hh;}else{x=a.x;y=a.y+loop-q;}e.facing=aim(x-e.x,y-e.y);io.move(e,x-e.x,y-e.y);hit();return true;}
 if(b==='bounce'||b==='bubble'||b==='star'||b==='fish'||b==='crab'||b==='walker'||b==='worm'||b==='moldorm'){
  if(!e.aim||e.timer<=0){const a=rand(e)*Math.PI*2;e.aim=b==='fish'?(m.id===0xab?[0,rand(e)<.5?-1:1]:[rand(e)<.5?-1:1,0]):b==='walker'?[rand(e)<.5?-1:1,0]:[Math.cos(a),Math.sin(a)];e.timer=b==='star'?24:60+rand(e)*90;}
  const speed=b==='crab'?.05:b==='moldorm'?.05+(1-e.hp/e.maxHp)*.04:.027;
  if(!move(e.aim[0],e.aim[1]*(b==='crab'?.3:1),speed)){e.aim=e.aim.map(n=>-n);e.timer=20;}
  e.facing=aim(...e.aim);if(b==='moldorm')e.tail={x:e.x-e.aim[0]*1.05,y:e.y-e.aim[1]*1.05};if(m.id===0xac)e.height=Math.max(0,Math.sin(e.age/20)*10);hit();return true;
 }
 if(b==='evasive'){if(c.sword&&distance<2.3&&e.state!=='dodge'&&e.timer<20){e.aim=[-v[0],-v[1]];enter(e,'dodge',28);}if(e.state==='dodge'){move(...e.aim,.045);e.height=Math.sin(Math.PI*(28-e.timer)/28)*10;if(e.timer<=0){e.height=0;enter(e,'pause',45);}}else walk(.02);hit();return true;}
 if(b==='beetle'||b==='urchin'){if(b==='beetle')walk(.022);hit();return true;}
 if(b==='armored'||b==='pokey'||b==='shell'||b==='three-kind'||b==='bush'||b==='beetle-spawner'){
  if(b==='shell'&&e.rolled){e.state='shell';return true;}if(b==='three-kind'){if(!e.symbolLock)e.symbol=Math.floor(e.age/45)%3;else if(--e.symbolLock===0)e.symbol=null;return true;}
  if(b==='bush'&&!e.revealed&&distance>2){e.state='hidden';return true;}if(b==='beetle-spawner'&&e.age%180<80){e.hidden=true;return true;}walk(b==='pokey'?.013:.025);hit();return true;
 }
 if(b==='peahat'){const t=e.age%240;e.height=t<165?9:0;e.state=t<165?'flying':'grounded';if(t<165)walk(.03);hit();return true;}
 if(b==='suction'){e.facing=aim(...v);if(e.timer<=0)enter(e,e.state==='suck'?'pause':'suck',e.state==='suck'?60:90);if(e.state==='suck'&&distance<4&&distance>1){c.suction={dx:-v[0]*.025,dy:-v[1]*.025};}hit();return true;}
 if(b==='blooper'){if(e.timer<=0){lock(e,p);enter(e,'stroke',60);}if(e.aim&&e.timer>30)move(...e.aim,.045);hit();return true;}
 if(BURROW.has(b)){
  if(e.state==='pause'){e.hidden=true;if(e.timer<=0&&(b!=='plant'||distance>1.6))warn(35);}
  else if(e.state==='warning'){e.hidden=true;if(e.timer<=0)enter(e,'emerged',b==='pincer'?45:90);}
  else if(e.state==='emerged'){if(b==='zora'){if(e.timer===65)volley(c,e);}else if(b==='pincer')move(...e.aim,e.timer>23?.06:-.06);else if(b==='lanmola')move(...e.aim,.045);else if(b!=='plant')walk(.022);if(e.timer<=0){e.x=e.homeX;e.y=e.homeY;enter(e,'pause',90);}}
  hit();return true;
 }
 if(JUMP.has(b)){
  if(e.state==='pause'&&e.timer<=0)warn(b==='gel'?14:26);
  else if(e.state==='warning'&&e.timer<=0)enter(e,'jump',36);
  else if(e.state==='jump'){e.height=Math.sin(Math.PI*(36-e.timer)/36)*(b==='lava-hop'?24:14);move(...e.aim,b==='gel'?.025:.055);if(e.timer<=0){e.height=0;enter(e,'pause',b==='slime'?55:40);if(b==='hopper-bomb'){e.fuse=1;}}}
  hit();return true;
 }
 if(DIVE.has(b)){
  if(e.state==='pause'){e.height=8;if(e.timer<=0&&distance<6)warn(b==='eagle'?50:26);}
  else if(e.state==='warning'&&e.timer<=0){e.height=2;enter(e,'dive',b==='eagle'?70:48);if(b==='winged'||b==='eagle')volley(c,e,b==='eagle'?3:1,.35);}
  else if(e.state==='dive'){if(!move(...e.aim,b==='eagle'?.1:.065)||e.timer<=0){e.height=0;enter(e,'pause',70);}}
  hit();return true;
 }
 if(TELEPORT.has(b)){
  if(e.state==='pause'){e.hidden=e.timer>35;if(e.timer===35){const a=e.arena;e.target={x:a.x+1+rand(e)*(a.w-3),y:a.y+1+rand(e)*(a.h-3)};if(Math.hypot(e.target.x-p.x,e.target.y-p.y)>2&&io.canMove(e,e.target.x,e.target.y)){e.x=e.target.x;e.y=e.target.y;}lock(e,p);}if(e.timer<=0)warn(30);}
  else if(e.state==='warning'&&e.timer<=0){volley(c,e,b==='wizard'?3:1,.12);enter(e,'casting',50);}
  else if(e.state==='casting'&&e.timer<=0)enter(e,'pause',85);hit();return true;
 }
 if(LUNGE.has(b)){
  if(b==='turtle'&&!e.awake){e.state='sleeping';return true;}
  if(e.state==='pause'){if(b!=='statue'&&b!=='turtle'&&b!=='pincer')walk(.012);if(e.timer<=0&&distance<5)warn(b==='boxer'?40:32);}
  else if(e.state==='warning'&&e.timer<=0){if(b==='moblin-king')volley(c,e,3,.3,{kind:'arrow'});enter(e,'charge',60);}
  else if(e.state==='charge'){if(!move(...e.aim,b==='boxer'?.085:.075)||e.timer<=0){enter(e,'recover',55);e.exposed=b==='moblin-king'?55:0;}}
  else if(e.state==='recover'&&e.timer<=0)enter(e,'pause',45);
  hit();return true;
 }
 if(b==='trap'||b==='thwomp'||b==='tile'||b==='boulder'||b==='hopper-bomb'){
  if(e.state==='pause'&&e.timer<=0&&(b!=='trap'||Math.min(Math.abs(e.x-p.x),Math.abs(e.y-p.y))<.7))warn(36);
  else if(e.state==='warning'&&e.timer<=0)enter(e,'charge',48);
  else if(e.state==='charge'){if(b==='thwomp'||b==='boulder'){e.height=Math.max(0,24-e.phaseAge*2);if(e.phaseAge===12){e.x=e.target.x;e.y=e.target.y;}}else if(!move(...e.aim,.12))e.timer=0;if(e.timer<=0)enter(e,'return',80);}
  else if(e.state==='return'){const home={x:e.homeX,y:e.homeY};move(...vector(e,home),.025);if(e.timer<=0||Math.hypot(e.x-home.x,e.y-home.y)<.1){e.x=home.x;e.y=home.y;enter(e,'pause',65);}}
  hit();return true;
 }
 if(['turret','emitter','flower','flame','flail','bomber','monkey','bombite','timer-bomb'].includes(b)){
  if(b==='bombite'||b==='timer-bomb'){walk(.025);hit();return true;}
  if(e.state==='pause'&&e.timer<=0)warn(b==='flail'?45:32);
  else if(e.state==='warning'&&e.timer<=0){volley(c,e,b==='flame'?1:b==='bomber'?3:1,.25,{kind:b==='turret'?'beam':'rock',mirror:b==='turret',speed:b==='turret'?.19:.08,life:b==='flame'?22:100});enter(e,'recover',b==='flame'?90:65);}
  else if(e.state==='recover'&&e.timer<=0)enter(e,'pause',40);
  if(b==='flail'){const a=e.age*.08;e.orb={x:e.x+Math.cos(a)*1.4,y:e.y+Math.sin(a)*1.4};if(Math.hypot(e.orb.x-p.x,e.orb.y-p.y)<.65)io.damage(e.orb);}hit();return true;
 }
 if(b==='nightmare'){
  const phase=Math.min(5,Math.floor((e.maxHp-e.hp)/4));if(e.phase!==phase){e.phase=phase;e.aim=null;e.tail=null;e.orb=null;enter(e,'pause',70);e.open=false;}
  if(phase===2||phase===4){if(!e.aim)e.aim=v;e.aim=e.aim.map((n,i)=>n+(v[i]-n)*.025);const n=Math.hypot(...e.aim)||1;e.aim=e.aim.map(n0=>n0/n);if(!move(...e.aim,phase===4?.047:.035))e.aim=[-v[1],v[0]];e.facing=aim(...e.aim);e.tail={x:e.x-e.aim[0],y:e.y-e.aim[1]};hit();return true;}
  if(phase===5){const angle=e.age*.035;e.orb={x:e.x+Math.cos(angle)*2,y:e.y+Math.sin(angle)*2};e.open=e.age%240>=140;e.state=e.open?'recover':'guarded';if(Math.hypot(e.orb.x-p.x,e.orb.y-p.y)<.65)io.damage(e.orb);hit();return true;}
  if(e.state==='pause'&&e.timer<=0)warn(35);
  else if(e.state==='warning'&&e.timer<=0){enter(e,'attack',phase===0?36:50);if(phase===1)volley(c,e,1,0,{reflectable:true,speed:.075});if(phase===3)volley(c,e,3,.55,{speed:.09});}
  else if(e.state==='attack'){if(phase===0){e.height=Math.sin(Math.PI*(36-e.timer)/36)*14;move(...e.aim,.05);}if(phase===3)move(...e.aim,.04);if(e.timer<=0){e.height=0;enter(e,'recover',75);}}
  else if(e.state==='recover'&&e.timer<=0)enter(e,'pause',40);hit();return true;
 }
 if(b==='gohma'){
  if(e.state==='pause'&&e.timer<=0)warn(36);
  else if(e.state==='warning'&&e.timer<=0){e.aim=[Math.sign(e.target.x-e.x)||1,0];enter(e,'charge',48);}
  else if(e.state==='charge'){if(!move(...e.aim,.075)||e.timer<=0){enter(e,'recover',100);e.open=true;}}
  else if(e.state==='recover'){if(e.timer===65){lock(e,p);volley(c,e,1,0,{speed:.07});}if(e.timer<=0){e.open=false;enter(e,'pause',55);}}
  hit();return true;
 }
 if(BOSS.has(b)){
  if(e.state==='pause'&&e.timer<=0)warn(40);
  else if(e.state==='warning'&&e.timer<=0){enter(e,'attack',65);
   if(['genie','avalaunch','giant-electric','nightmare','hardhit'].includes(b))volley(c,e,b==='avalaunch'?5:3,.4,{reflectable:b==='nightmare'&&e.phase===1});
   if(['facade','smasher'].includes(b)){e.orb={x:e.target.x,y:e.target.y};e.orbWarning=35;}
   if(b==='rolling-bones')volley(c,e,5,.1,{speed:.07});
  }else if(e.state==='attack'){
   if(['angler','armos-knight'].includes(b))move(...e.aim,.06);
   if(b==='hot-head'){e.height=Math.sin(e.phaseAge/65*Math.PI)*18;if(e.phaseAge===30)volley(c,e,5,.55);}
   if(b==='creeper'&&e.phaseAge===1){for(let i=0;i<3;i++)spawnChild(c,e,0x19,i);}
   if(e.timer<=0){enter(e,'recover',80);e.open=true;}
  }else if(e.state==='recover'&&e.timer<=0){e.open=false;enter(e,'pause',50);}
  if(e.orbWarning){if(--e.orbWarning===0&&Math.hypot(e.orb.x-p.x,e.orb.y-p.y)<1)io.damage({...e.orb,unblockable:true});}
  if(b==='hardhit'&&e.age%240===0&&e.hp<e.maxHp)e.hp++;
  hit();return true;
 }
 throw Error('No behavior for '+e.kind+':'+b);
}
export function spawnChild(c,parent,id,index){if(c.enemies.length>=64)return;const key=parent.id+':child:'+index;if(c.enemies.some(e=>e.id===key))return;c.enemies.push(makeEnemy({...parent,id:key,root:parent.root||parent.id,kind:byId(id),x:parent.x+(index? .45:-.45),y:parent.y,hp:undefined,seed:parent.seed+index+1,onScreen:true,timer:35}));}
// Original health-group damage table plus state-specific openings from handlers.
// Timing, arena dimensions and multipart bosses are adapted to this demo.
export function monsterResponse(e,attack,damage,dir,s,contact=null){const m=monster(e.kind),b=m.behavior;
 if(e.hidden||e.invulnerable||e.iframe||e.burn)return {damage:0,block:true};
 const from=DIRS[dir]||[0,1],f=DIRS[e.facing]||[0,1],front=from[0]*f[0]+from[1]*f[1]<0;
 if(b==='peahat'&&e.height>0)return {damage:0,block:true};
 if(b==='electric'&&!e.transformed&&attack==='sword')return {damage:0,shock:true};
 if(['electric','giant-electric'].includes(b)&&attack==='powder'){e.transformed=true;return {damage:b==='giant-electric'?2:0,stun:45};}
 if(b==='armored'&&attack==='hookshot'){e.unmasked=true;return {damage:0,stun:70};}
 if((['armored','boxer','mirror'].includes(b)&&front&&!e.unmasked)||(b==='spiked'&&!e.flipped))return {damage:0,block:true};
 if(m.id===0x15&&attack==='powder'||[0x16,0x17].includes(m.id)&&attack==='boomerang')return {damage:0,fairy:true};
 if(b==='beetle'||b==='urchin')return {damage:0,stun:8,push:true};
 if(b==='mummy'&&attack==='rod')return {damage:0,transform:0x1a,stun:30};
 if((b==='slime'||b==='vire')&&attack==='sword'&&damage<=1&&!e.split)return {damage:0,split:b==='slime'?0x1c:0x19,stun:15};
 if(b==='bush'&&!e.revealed){e.revealed=true;return {damage:0,stun:20};}
 if(['bombite','timer-bomb'].includes(b)){e.fuse??=b==='timer-bomb'?90:45;e.aim=DIRS[dir];return {damage:0,stun:0,push:true};}
 if(b==='shell'){e.rolled=true;return {damage:0,stun:0};}
 if(b==='three-kind'){e.symbolLock=150;return {damage:0,stun:0};}
 if(['trap','turret','emitter','bubble','lava-hop','monkey','flame','thwomp','tile','boulder'].includes(b)){if(b==='thwomp'&&m.id===0xd9&&attack==='boots')return {damage:e.hp};return {damage:0,block:true};}
 if(['moblin-king','turtle'].includes(b)&&!['recover','exposed'].includes(e.state))return {damage:0,block:true};
 if(b==='genie'&&!e.bottleBroken){if(attack==='thrown'&&e.bottleHeld){e.bottleHeld=false;e.bottleHits=(e.bottleHits||0)+1;if(e.bottleHits>=3)e.bottleBroken=true;return {damage:0,stun:30};}if(attack==='sword'&&e.state==='recover'){e.pickable=true;return {damage:0,stun:90};}return {damage:0,block:true};}
 if(b==='smasher'){if(attack==='thrown'&&(e.ballHeld||e.ball?.playerOwned)){e.ballHeld=false;return {damage:2};}return {damage:0,block:true};}
 if(b==='slime-eye'&&!e.split){if(attack==='sword'){e.stretched=true;return {damage:0,stun:20};}if(attack==='boots'&&e.stretched)return {damage:0,split:0x5b,stun:30};return {damage:0,block:true};}
 if(b==='slime-eel'){if(attack==='hookshot'&&e.open){e.exposed=90;return {damage:0,stun:20};}if(!e.exposed)return {damage:0,block:true};}
 if(b==='master-stalfos'){if(attack==='sword'&&!e.collapsed){e.collapsed=120;return {damage:0,stun:45};}if(attack==='bombs'&&e.collapsed){e.collapsed=0;return {damage:4};}return {damage:0,block:true};}
 if(b==='facade')return attack==='bombs'&&e.open?{damage:4}:{damage:0,block:true};
 if(b==='dodongo')return {damage:0,block:true}; // It swallows live bombs; external blasts do not hurt it.
 if(b==='gohma'&&(!e.open||!['bow','hookshot'].includes(attack)))return {damage:0,block:true};
 if(b==='hot-head'&&attack!=='rod')return {damage:0,block:true};
 if(b==='armos-knight'&&!['spin','bow','bombs'].includes(attack))return {damage:0,block:true};
 if(b==='cue-ball'&&front)return {damage:0,block:true};
 if(b==='giant-electric'&&!e.transformed)return {damage:0,block:true};
 
 if(b==='nightmare'){if(e.phase===2&&e.tail&&Math.hypot(s.x-e.tail.x,s.y-e.tail.y)>1.8)return {damage:0,block:true};const allowed=[['powder'],['reflected'],['sword','spin'],['spin','boots'],['rod'],['bow','boomerang']][e.phase||0];return allowed.includes(attack)&&(e.phase!==5||e.open)?{damage:attack==='boomerang'?4:1}:{damage:0,block:true};}
 if(b==='moldorm'&&e.tail&&(contact?!contact.weak:Math.hypot(s.x-e.tail.x,s.y-e.tail.y)>1.8))return {damage:0,block:true};
 const index={sword:Math.max(0,Math.min(4,(s.equipment?.levels.sword||1)-1)),spin:Math.min(4,s.equipment?.levels.sword||1),boots:Math.min(4,s.equipment?.levels.sword||1),beam:1,bow:5,hookshot:6,bombs:7,boomerang:8,powder:9,rod:10,thrown:11,bombArrow:12,reflected:5}[attack];
 const n=m.response[index??0];if(n===255)return {damage:0,stun:90};if(n===254)return {damage:0,burn:60};if(n===253)return {damage:0,fairy:true};return {damage:n||0,block:!n};
}

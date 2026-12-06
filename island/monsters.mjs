import {NATIVE_MONSTERS} from './native-monsters.mjs?v=village-1';
// Each source entity is assigned explicitly. These are top-down encounter
// adaptations, not an emulation of the assembly handlers or dungeon scripts.
// format: IDs | behavior | habitat | counterplay
const rows=`
09|shooter|prairie,tailCoast|Sidestep the locked firing lane; shield the rock.
0b|shooter|forest,ukuku|Wait for the arrow, then close during recovery.
0d|hopper|heights,westMountain,eastMountain|Read the crouch, move away from the landing, strike on landing.
0e|burrow|desert,beach|Wait for the sand ripple to emerge before striking.
0f|statue|ruins|Approach to wake the statue; move aside before its charge.
10 11 12|ghost|graveyard|Keep space from the drifting ghost; strike when it crosses open ground.
14|duelist|castle,forest|Bait the sword lunge, then punish the recovery.
15|bounce|dungeon|Avoid contact or turn it into a healing pickup with powder.
16 17|perimeter|dungeon|Track its circuit; the boomerang clears the hazard.
18|hopper|dungeon|Use arrows, thrown pots, or the awakening song; ordinary sword blows fail.
19|bat|cave|Watch for the launch, then meet the low swoop with a sword.
1a|hopper|dungeon|Step away from the skeleton's jump and strike after landing.
1b|slime|dungeon|A weak hit splits it into two Gels. Clear both to finish the encounter.
1c|gel|dungeon|Small hops close the distance; don't let several surround you.
1e|evasive|dungeon|The skeleton hops away from a swing; use a projectile or close after its dodge.
1f|mummy|dungeon|Slow, durable pursuit. Fire burns away the wrapping into a skeleton.
20|beetle|dungeon|Sword hits shove it. Push it into a pit rather than trying to drain its health.
21|wizard|dungeon|It appears on the same tile, faces you, and fires one cardinal beam. Attack while it is fully formed.
23|grabber|dungeon|Avoid the lunge; repeated sword input breaks a grab. Defeat it to recover a swallowed shield.
24|armored|dungeon|Strike from behind, or pull away the iron mask with the hookshot.
27|trap|dungeon|Cross its lane to trigger it, sidestep, and pass during its slow return.
28 8f|mirror|dungeon|It mirrors your movement. Line up a shot from the side or rear.
29|worm|cave|Follow the winding movement and attack an exposed segment.
2a|turret|dungeon|The eye warns before a beam. Move off the lane; a mirror shield reflects it.
2c|spiked|dungeon|Face it with the shield to flip it, then strike the exposed underside.
45 f5|boulder|mountain|Read the falling shadow and leave the landing spot.
50|boo|dungeon|It stops while you face it and approaches while your back is turned.
51|flail|castle|Stay outside the rotating ball and approach after the throw.
55|bombite|dungeon|A struck Bombite bounces away and detonates. Make space before it explodes.
56|timer-bomb|dungeon|A hit starts the fuse. Leave the flashing blast radius.
57|teleporter|dungeon|It retreats from a close approach, then commits to a projectile lane.
59|moldorm|boss|Avoid the head; hit the flashing tail. It speeds up as health falls.
5a|facade|boss|Avoid the marked falling tiles; plant bombs near the exposed face.
5b|slime-eye|boss|Sword hits stretch the eye; dash through the split, then finish the two halves.
5c|genie|boss|Dodge the fireballs. Stun the bottle, lift and throw it three times; then attack the genie.
5d|slime-eel|boss|Hook the open mouth, then strike the exposed body before it withdraws.
5e|gohma|boss|Approach from below to provoke an attack. Dodge the lunge, then shoot or hook the open eye.
5f|master-stalfos|miniboss|Strike to collapse the skeleton, then bomb it while it is down.
60|dodongo|miniboss|Place a fresh bomb at its mouth. It must swallow three bombs; nearby explosions do not hurt it.
62|hot-head|boss|Use the rod while it is above the lava; avoid the splash lanes.
63|eagle|boss|Dodge diving passes and feather volleys; hit with arrows or hookshot on a low pass.
65|angler|boss|Swim around the charge, then strike the exposed face during recovery.
7a|crow|forest,wasteland|It leaves its perch when approached. Bait the straight dive.
7c 7e|flower|swamp|A rooted obstacle: use hookshot, rod or boomerang from a safe lane.
7f|turtle|miniboss|The awakening song wakes it. Dodge the head lunge and strike during recovery.
81|rolling-bones|miniboss|Jump over the rolling bar; close on its owner while it resets.
87|lanmola|miniboss|Watch the sand tell, dodge the erupting head, then strike the exposed body.
88|armos-knight|miniboss|Jump the landing shock, then use arrows or a spin attack to break armor.
89|hinox|miniboss|Stay out of grabbing range; punish the committed rush and dodge thrown bombs.
8e|cue-ball|miniboss|It patrols a loop around the center. Jump past and attack its rear.
90|three-kind|dungeon|Sword hits freeze its symbol. Match all three before the cycle resets.
91|suction|dungeon|Move across the suction cone, then attack from the side.
92|smasher|miniboss|Dodge the ball, lift it with the bracelet, and throw it back.
93|bomber|dungeon|Watch the landing marks of thrown bombs; close between throws.
99|water-hop|lake,bay|It skips across water. Attack as it lands near the bank.
9a|tile|dungeon|A tile shakes before it flies along a fixed line. Sidestep its flight.
9b|burrow-slime|dungeon|Wait for the ground ripple, then strike the emerged slime.
9c|star|dungeon|It changes direction sharply; fight from open space.
9e|emitter|dungeon|This invisible source controller belongs to a statue, not a creature. Dodge its firing lane.
9f|walker|sideview|Top-down adaptation: a short horizontal patrol, vulnerable to sword or a landing jump.
a0|peahat|prairie,ukuku|It is protected while flying. Attack during its grounded rest.
a1|snake|desert,wasteland|Watch the brief pause before a fast straight slither.
a2|plant|sideview|It retreats when you stand close. Strike during its emergence.
a9|blooper|water|Top-down adaptation: pulsed swimming pursuit with pauses between strokes.
aa ab ac|fish|water|Horizontal, vertical and leaping swimming lanes; avoid the committed crossing.
ae|winged|heights|A flying Octorok alternates a swoop with a rock volley.
b0|pincer|beach|Watch the hole shake, sidestep the extension, strike the exposed head.
b2|beetle-spawner|dungeon|A hole releases beetles on a timer. Keep clear or defeat the emerged beetle.
b9|electric|ukuku,forest|Sword contact shocks you. Powder removes the electrical defense.
ba|bomber|heights|A flying bomber marks a landing spot before dropping explosives.
bb|bush|tailCoast,forest|A moving bush reveals a crawler when cut. Read the movement before entering grass.
bc|creeper|miniboss|A formation of bats pauses, then dives. Clear the formation to expose its leader.
bd|vire|dungeon|Dodge the bat's dive; a weak hit divides it into two smaller bats.
be|boxer|miniboss|Its gloves block the front. Dodge the wind-up and strike from behind.
bf|zombie|graveyard|A soil tell precedes emergence; attack above ground.
c5|urchin|beach|Use the shield to push it out of a narrow passage.
c6|crab|beach|Fast sideways motion, slow forward motion. Approach along its slower axis.
cb|zora|lake,bay|The water ripple warns of a spit attack. Strike while the head is above water.
cc|fish|water|A committed swimming lane; strike from the bank or while swimming with equipment enabled in practice.
d7 d8 d9|thwomp|sideview|Top-down adaptation: bait the marked slam, sidestep, cross during the reset. The small Thwimp hops; the rammable variant yields to boots.
da|lava-hop|lava|Lava bubbles telegraph a leap. Avoid the arc; this is an invulnerable hazard.
db|bubble|dungeon|A large bouncing hazard. Time crossings instead of trying to cut through it.
e0|monkey|beach|A perched environmental hazard throws objects; dodge the marked landing spots.
e2|flame|dungeon|Wait for the flame burst to stop, then cross its lane.
e3|pokey|desert|Sword hits remove one segment at a time; keep room for the remaining body.
e4|moblin-king|miniboss|Dodge the arrows and locked charge. Attack while it recovers from hitting a wall.
e6|nightmare|boss|Six adapted phases: powder the slime, reflect magic, hit the tail, spin at the boar, use the rod on the worm, shoot the open eye.
e9 ea eb|shell|color|Strike to roll into a shell, lift it, then throw it into the matching colored socket.
ec ed ee|color-ghoul|color|Color-specific ambushes emerge from matching floor patches; strike above ground.
f2|hopper-bomb|hazard|An airborne bomb warns before falling. Leave the marked blast area.
f3|hopper|color|Dodge the landing and punish its recovery; successive jumps shorten the safe interval.
f4|avalaunch|miniboss|Avoid the bounce lanes of its boulders; strike between volleys.
f8|giant-electric|miniboss|Powder transforms the electrical shell. Dodge the volley and attack the exposed form.
f9|hardhit|boss|Repeated hits push its color toward red; it recovers if you leave it alone too long.
`.trim();
const specs=new Map();for(const row of rows.split('\n')){const [ids,behavior,habitat,hint]=row.split('|');for(const id of ids.split(' '))specs.set(parseInt(id,16),{behavior,habitat:habitat.split(','),hint});}
const BOSSES=new Set([0x59,0x5a,0x5b,0x5c,0x5d,0x5e,0x62,0x63,0x65,0xe6,0xf9]);
const MINIS=new Set([0x5f,0x60,0x7f,0x81,0x87,0x88,0x89,0x8e,0x92,0xbc,0xbe,0xe4,0xf4,0xf8]);
const HAZARDS=new Set([0x15,0x16,0x17,0x27,0x2a,0x45,0x9a,0x9e,0xd7,0xd8,0xd9,0xda,0xdb,0xe0,0xe2,0xf2,0xf5]);
const AQUATIC=new Set([0x65,0x99,0xa9,0xaa,0xab,0xac,0xcb,0xcc]);
const AIR=new Set([0x10,0x11,0x12,0x15,0x19,0x50,0x7a,0xa0,0xae,0xba,0xbd,0x63,0xbc]);
const names={0x51:'Ball and Chain Trooper',0x5e:'Gohma',0x8f:'Masked Mimic (hostile)',0x7f:'Turtle Rock guardian',0xf3:'Hopper',0xe6:'Nightmare'};
export const MONSTERS=NATIVE_MONSTERS.map(n=>{const spec=specs.get(n.id);if(!spec)throw Error('Unassigned enemy '+n.id);return {...n,...spec,name:names[n.id]||n.name,category:BOSSES.has(n.id)?'boss':MINIS.has(n.id)?'miniboss':HAZARDS.has(n.id)?'hazard':'enemy',domain:AQUATIC.has(n.id)?'water':AIR.has(n.id)?'air':'ground',hp:n.id===0xe6?24:n.id===0x5f?12:n.id===0x90?3:n.id===0xe3?4:n.hp,bounds:n.frames.length?{left:Math.min(...n.frames.map(f=>f.box[0]-40)),top:Math.min(...n.frames.map(f=>f.box[1]-40)),right:Math.max(...n.frames.map(f=>f.box[2]-40)),bottom:Math.max(...n.frames.map(f=>f.box[3]-40))}:{left:0,top:0,right:16,bottom:16},port:'adapted'};});
export const BY_KIND=Object.fromEntries(MONSTERS.map(m=>[m.key,m]));
export const BY_ID=Object.fromEntries(MONSTERS.map(m=>[m.id,m]));
export function monster(kind){return BY_KIND[kind]||null;}
export function makeEnemy(e){const m=monster(e.kind);if(!m)throw Error('Unknown monster '+e.kind);if(['boss','miniboss'].includes(m.category)){const a=e.arena,b=m.bounds;e={...e,x:Math.max(a.x-b.left/16,Math.min(a.x+a.w-b.right/16,e.x)),y:Math.max(a.y-b.top/16,Math.min(a.y+a.h-b.bottom/16,e.y))};}return {...e,homeX:e.x,homeY:e.y,rng:e.seed||1,hp:e.hp??m.hp,maxHp:e.hp??m.hp,state:'pause',timer:55,facing:'down',cycle:0,gait:0,stun:0,recoil:null,age:0,phase:0,phaseAge:0,heading:(e.seed||0)%4,contactDamage:m.contact/4,size:m.category==='boss'?1.6:m.category==='miniboss'?1.3:1};}
export const byId=id=>BY_ID[id].key;
// No counter-item requirement on the mandatory overworld route.
export const HABITAT_POOLS={prairie:[9,0x0d,0xa0],forest:[0xb,0x14,0x7a,0xbb],ukuku:[0xb,0xa0,0x0d],tailCoast:[9,0xbb],heights:[0x0d,0xae],westMountain:[0x0d,0x19],eastMountain:[0x0d,0xae],turtle:[0x0d,0x29],wasteland:[0x7a,0xa1],desert:[0x0e,0xa1,0xe3],beach:[0xc6,0x0e,0xb0],swamp:[9],lake:[9],bay:[9],rapids:[9],waterfall:[9],castle:[0x14,0x51],ruins:[0x0f],field:[0xbb],signMaze:[0xbb],graveyard:[0xbf,0x12]};
export function encounterKind(biome,seed){const ids=HABITAT_POOLS[biome]||[9];return byId(ids[(seed>>>0)%ids.length]);}

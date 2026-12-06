// Source-specific field / dungeon handlers. Native speed units are /256 tiles.
export const SOURCE_ENEMY_IDS=new Set([0x0f,0x10,0x11,0x12,0x18,0x1f,0x21,0x27,0x28,0x7a,0x8f,0x99,0x9c,0xb0,0xbb,0xc6,0xcb]);
const D=[[1,0],[-1,0],[0,-1],[0,1]],N=['right','left','up','down'];
const byte=e=>{e.rng=(Math.imul(e.rng,1664525)+1013904223)>>>0;return e.rng>>>24;};
const enter=(e,s,t)=>{e.state=s;e.timer=t;e.phaseAge=0;};
const direction=(e,p)=>Math.abs(p.x-e.x)>Math.abs(p.y-e.y)?p.x<e.x?1:0:p.y<e.y?2:3;
function vector(e,p,speed){const dx=p.x-e.x,dy=p.y-e.y,n=Math.hypot(dx,dy)||1;return [Math.round(dx/n*speed),Math.round(dy/n*speed)];}
function velocity(e,io){if(e.vx&&!io.canMove(e,e.x+e.vx/256,e.y))e.vx=-e.vx;if(e.vy&&!io.canMove(e,e.x,e.y+e.vy/256))e.vy=-e.vy;return io.move(e,(e.vx||0)/256,(e.vy||0)/256);}
function fire(e,c,dx,dy,speed=32/256){if(c.projectiles.length<80)c.projectiles.push({x:e.x+dx*.5,y:e.y+dy*.5,dx,dy,kind:'rock',facing:N[direction(e,{x:e.x+dx,y:e.y+dy})],life:120,speed,owner:e.id});}
function ghini(e,p,io,id){
 e.vx??=0;e.vy??=0;e.tx??=12;e.ty??=8;
 if(id===0x10&&!e.awake){e.hidden=true;if(Math.abs(e.x-p.x)<2&&Math.abs(e.y-p.y)<2){e.awake=true;enter(e,'emerge',48);}return;}
 if(e.state==='emerge'){e.hidden=(e.timer&2)!==0;if(e.timer<=0)enter(e,'drift',0);return;}
 e.state='drift';if(e.timer<=0){e.timer=(byte(e)&63)+32;e.tx=byte(e)&1?12:-12;}e.yTimer=(e.yTimer||0)-1;if(e.yTimer<=0){e.yTimer=(byte(e)&63)+32;e.ty=byte(e)&1?8:-8;}
 if(!(e.age&3)){e.vx+=Math.sign(e.tx-e.vx);e.vy+=Math.sign(e.ty-e.vy);}velocity(e,io);e.facing=e.vx<0?'left':'right';e.spriteVariant=(e.age>>4)&1;
}
function wizrobe(e,p,c){
 if(e.state==='pause'){e.hidden=true;if(e.timer<=0)enter(e,'appear',32);}
 else if(e.state==='appear'){e.hidden=!!(e.timer&2);e.spriteVariant=0;if(e.timer<=0)enter(e,'formed',24);}
 else if(e.state==='formed'){e.spriteVariant=0;if(e.timer<=0){e.heading=direction(e,p);enter(e,'cast',64);}}
 else if(e.state==='cast'){e.spriteVariant=e.heading+1;e.facing=N[e.heading];if(e.timer===40)fire(e,c,...D[e.heading]);if(e.timer<=1)enter(e,'fold',24);}
 else if(e.state==='fold'){e.spriteVariant=0;if(e.timer<=0)enter(e,'vanish',32);}
 else if(e.state==='vanish'){e.hidden=!!(e.timer&2);e.spriteVariant=0;if(e.timer<=0)enter(e,'pause',48);}
 e.invulnerable=e.state!=='cast';
}
function trap(e,p,io){
 if(e.state==='pause'&&e.timer<=0){const dx=p.x-e.x,dy=p.y-e.y;if(Math.abs(dx)<.5||Math.abs(dy)<.5){e.heading=Math.abs(dy)<.5?dx<0?1:0:dy<0?2:3;enter(e,'charge',e.heading<2?24:16);}}
 else if(e.state==='charge'){const [dx,dy]=D[e.heading];if(!io.move(e,dx*32/256,dy*32/256)||e.timer<=0)enter(e,'wait',32);}
 else if(e.state==='wait'&&e.timer<=0)enter(e,'return',0);
 else if(e.state==='return'){const dx=e.homeX-e.x,dy=e.homeY-e.y,n=Math.hypot(dx,dy);if(n<8/256){e.x=e.homeX;e.y=e.homeY;enter(e,'pause',32);}else io.move(e,dx/n*8/256,dy/n*8/256);}
}
function pols(e,p,io){
 if(e.state==='pause'&&e.timer<=0){e.zspeed=(byte(e)&7)+16;const r=byte(e)&7;[e.vx,e.vy]=r>=6?vector(e,p,10):[[8,8],[-8,8],[8,-8],[-8,-8],[0,8],[0,-8]][r];enter(e,'jump',0);}
 else if(e.state==='jump'){e.height+=e.zspeed/16;e.zspeed--;velocity(e,io);if(e.height<0){e.height=0;enter(e,'pause',(byte(e)&15)+24);}}
 e.spriteVariant=e.state==='jump'?0:1;
}
function armos(e,p,io){
 e.invulnerable=!e.awake||e.state==='warning';
 if(!e.awake){e.spriteVariant=0;if(Math.abs(e.x-p.x)<1&&Math.abs(e.y-p.y)<1){e.awake=true;enter(e,'warning',48);}return;}
 if(e.state==='warning'){e.spriteVariant=(e.age>>2)&1;if(e.timer<=0)enter(e,'walk',0);return;}
 if(e.timer<=0){e.timer=(byte(e)&63)+32;e.vx=byte(e)&1?8:-8;e.vy=byte(e)&1?8:-8;}velocity(e,io);e.spriteVariant=(e.age>>3)&1;
}
function crow(e,p,io){
 if(e.state==='pause'){e.height=0;if(Math.abs(e.x-p.x)<3&&Math.abs(e.y-p.y)<3)enter(e,'takeoff',34);}
 else if(e.state==='takeoff'){e.height=Math.min(16,e.height+.5);if(e.timer<=0)enter(e,'flight',48);}
 else if(e.state==='flight'){const [x,y]=vector(e,p,32);e.vx??=0;e.vy??=0;e.vx+=Math.sign(x-e.vx);e.vy+=Math.sign(y-e.vy);velocity(e,io);e.height=Math.max(0,e.height-.5);if(e.timer<=0)enter(e,'depart',64);}
 else if(e.state==='depart'){e.height=Math.min(16,e.height+.5);velocity(e,io);if(e.timer<=0){enter(e,'return',0);}}
 else if(e.state==='return'){const [x,y]=vector(e,{x:e.homeX,y:e.homeY},16);io.move(e,x/256,y/256);if(Math.hypot(e.x-e.homeX,e.y-e.homeY)<.2){e.x=e.homeX;e.y=e.homeY;enter(e,'pause',80);}}
 e.facing=(e.vx||0)<0?'left':'right';e.spriteVariant=((e.age>>3)&1)+(e.facing==='right'?2:0);
}
function pincer(e,p,io){
 if(e.state==='pause'){e.hidden=true;if(e.timer<=0&&Math.abs(e.x-p.x)<4&&Math.abs(e.y-p.y)<4){enter(e,'warning',48);}}
 else if(e.state==='warning'){e.hidden=false;e.spriteVariant=0;if(e.timer<=0){[e.vx,e.vy]=vector(e,p,24);enter(e,'extend',24);}}
 else if(e.state==='extend'){io.move(e,e.vx/256,e.vy/256);if(e.timer<=0)enter(e,'hold',32);}
 else if(e.state==='hold'&&e.timer<=0)enter(e,'return',0);
 else if(e.state==='return'){const [dx,dy]=vector(e,{x:e.homeX,y:e.homeY},16);io.move(e,dx/256,dy/256);if(Math.hypot(e.x-e.homeX,e.y-e.homeY)<.15){e.x=e.homeX;e.y=e.homeY;enter(e,'pause',32);}}
 e.tether={x:e.homeX,y:e.homeY};
}
function zora(e,p,c,io){
 if(e.state==='pause'){e.hidden=true;if(e.timer<=0){const a=e.arena;for(let n=0;n<16;n++){const x=a.x+(byte(e)%Math.max(1,Math.floor(a.w-1))),y=a.y+(byte(e)%Math.max(1,Math.floor(a.h-1)));if(io.canMove(e,x,y)){e.x=x;e.y=y;break;}}enter(e,'ripple',96);}}
 else if(e.state==='ripple'){e.spriteVariant=(e.timer&4)?2:1;e.invulnerable=true;if(e.timer<=0)enter(e,'emerged',96);}
 else if(e.state==='emerged'){e.invulnerable=false;e.spriteVariant=e.timer>24?3:4;if(e.timer===64){const [dx,dy]=vector(e,p,24);fire(e,c,dx/24,dy/24,24/256);}if(e.timer<=0)enter(e,'pause',(byte(e)&127)|64);}
}
export function tickSourceEnemy(id,e,p,c,io){if(!SOURCE_ENEMY_IDS.has(id))return false;e.age++;e.gait++;e.phaseAge++;e.timer--;e.height??=0;e.hidden=false;e.iframe=Math.max(0,(e.iframe||0)-1);
 if(e.burn){if(--e.burn===0)e.hp=0;return true;}if(e.fairy){e.hp=0;return true;}
 if([0x10,0x11,0x12].includes(id))ghini(e,p,io,id);
 else if(id===0x21)wizrobe(e,p,c);
 else if(id===0x27)trap(e,p,io);
 else if(id===0x18)pols(e,p,io);
 else if(id===0x0f)armos(e,p,io);
 else if(id===0x7a)crow(e,p,io);
 else if(id===0xb0)pincer(e,p,io);
 else if(id===0xcb)zora(e,p,c,io);
 else if(id===0x28||id===0x8f){const old=e.lastPlayer||p;const scale=id===0x8f?.75:1;e.vx=-Math.sign(p.x-old.x)*16*scale;e.vy=Math.sign(p.y-old.y)*16*scale;e.lastPlayer={x:p.x,y:p.y};io.move(e,e.vx/256,e.vy/256);e.facing=N[direction(e,{x:e.x+e.vx,y:e.y+e.vy})];}
 else if(id===0x1f){if(e.vx===undefined||!(byte(e)&63)){e.heading=byte(e)&3;[e.vx,e.vy]=D[e.heading].map(n=>n*8);}velocity(e,io);e.spriteVariant=(e.age>>4)&1;}
 else if(id===0xc6){if(e.timer<=0){e.timer=(byte(e)&63)+32;e.heading=byte(e)&3;[e.vx,e.vy]=D[e.heading].map(n=>n*(e.heading<2?16:5));}velocity(e,io);e.spriteVariant=(e.age>>3)&1;}
 else if(id===0x9c){e.vx??=16;e.vy??=16;velocity(e,io);e.spriteVariant=(e.age>>2)&3;}
 else if(id===0x99){if(e.state==='pause'&&e.timer<=0){e.tx=byte(e)&1?16:-16;e.ty=byte(e)&1?16:-16;enter(e,'accelerate',32);}else if(e.state==='accelerate'){e.vx=(e.vx||0)+Math.sign(e.tx-(e.vx||0));e.vy=(e.vy||0)+Math.sign(e.ty-(e.vy||0));if(e.timer<=0)enter(e,'brake',0);}else if(e.state==='brake'){e.vx-=Math.sign(e.vx);e.vy-=Math.sign(e.vy);if(!e.vx&&!e.vy)enter(e,'pause',16);}velocity(e,io);e.spriteVariant=e.state==='pause'?1:0;}
 else if(id===0xbb){if(e.state==='pause'&&e.timer<=0&&Math.abs(e.x-p.x)<3&&Math.abs(e.y-p.y)<3){e.heading=direction(e,p);enter(e,'scuttle',48);}else if(e.state==='scuttle'){io.move(e,D[e.heading][0]*8/256,D[e.heading][1]*8/256);if(e.timer<=0)enter(e,'pause',32);}e.spriteVariant=e.revealed?(e.age>>3)&1:0;}
 if(!e.hidden&&!e.invulnerable&&e.height<6&&Math.abs(p.x-e.x)<.65&&Math.abs(p.y-e.y)<.65)io.damage(e);
 return true;
}

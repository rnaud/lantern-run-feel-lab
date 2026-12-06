// Presentation state only. Uses its own counter/hash, never the world's RNG.
export const FX_LIMITS={bursts:48,particles:220,labels:28};
const color={gold:'#ffe18a',cyan:'#8cecff',pink:'#ed9bff',orange:'#ff994b',mint:'#9bf2ad'};
const noise=n=>((Math.imul(n^0x9e3779b9,1597334677)>>>0)%65536)/65536;
export function createSpectacle(){return {tick:0,serial:0,bursts:[],particles:[],labels:[],chain:0,bestChain:0,lastKill:-999,level:1,wave:1,banner:null,seen:new Set(),sounds:[],xpPulse:0};}
function burst(f,kind,x,y,size=48,life=30){f.bursts.push({id:++f.serial,kind,x,y,size,life,maxLife:life});}
function label(f,text,x,y,tint=color.gold,life=42,big=false){if(text.endsWith(' XP')){const previous=f.labels.findLast(q=>q.text.endsWith(' XP')&&q.maxLife-q.life<8);if(previous){previous.text='+'+(Number.parseInt(previous.text)+Number.parseInt(text))+' XP';previous.life=life;previous.x=x;previous.y=y;return;}}f.labels.push({id:++f.serial,text,x,y,tint,life,maxLife:life,big});}
function spray(f,x,y,tint,count=12,power=1){for(let i=0;i<count;i++){const n=++f.serial,a=noise(n)*Math.PI*2,s=(.3+noise(n+37)*1.6)*power;f.particles.push({x:x*16+8,y:y*16+8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.5,life:18+Math.floor(noise(n+12)*18),tint,size:i%4===0?2:1});}}
export function chooseSpectacle(f,run,id){burst(f,'level',run.s.x,run.s.y,112,60);spray(f,run.s.x,run.s.y,color.gold,32,1.5);label(f,'POWER UP',run.s.x,run.s.y-1.4,color.gold,70,true);f.banner={text:'POWER UP',sub:id.toUpperCase(),life:100,maxLife:100};f.sounds.push({kind:'level',rank:run.level});cap(f);}
function cap(f){for(const k of ['bursts','particles','labels'])if(f[k].length>FX_LIMITS[k])f[k].splice(0,f[k].length-FX_LIMITS[k]);if(f.sounds.length>16)f.sounds.splice(0,f.sounds.length-16);}
export function tickSpectacle(f,run,events=[]){
 f.tick++;f.xpPulse=Math.max(0,f.xpPulse-1);if(f.banner&&--f.banner.life<=0)f.banner=null;
 for(const k of ['bursts','labels'])f[k]=f[k].filter(q=>--q.life>0);
 f.particles=f.particles.filter(q=>{q.x+=q.vx;q.y+=q.vy;q.vx*=.94;q.vy=q.vy*.94+.025;return --q.life>0;});
 if(f.tick-f.lastKill>210)f.chain=0;
 for(const e of events){
  if(e.kind==='hit'&&e.damage>0){const tint=['rod','bombs'].includes(e.attack)?color.orange:['boomerang','hookshot'].includes(e.attack)?color.cyan:color.gold;burst(f,'hit',e.x,e.y,52,20);spray(f,e.x,e.y,tint,9);label(f,Number(e.damage.toFixed(1)).toString(),e.x,e.y-.5,tint,36);}
  if(e.kind==='defeat'&&Number.isFinite(e.x)){
   f.chain++;f.bestChain=Math.max(f.bestChain,f.chain);f.lastKill=f.tick;burst(f,'defeat',e.x,e.y,e.elite?100:64,e.elite?50:30);spray(f,e.x,e.y,e.elite?color.gold:color.cyan,e.elite?36:16,1.4);
   if([5,10,20,30,50].includes(f.chain)||f.chain>50&&f.chain%25===0){f.banner={text:f.chain+' CHAIN',sub:f.chain>=20?'UNSTOPPABLE':f.chain>=10?'ON A ROLL':'KEEP IT GOING',life:90,maxLife:90};f.sounds.push({kind:'chain',rank:f.chain});}
  }
  if(e.kind==='pickup'){f.xpPulse=18;burst(f,'pickup',run.s.x,run.s.y,38,24);spray(f,run.s.x,run.s.y,color.gold,7,.8);label(f,e.pickupKind==='heart'?'HEAL':'+'+(e.value||1)+' XP',run.s.x,run.s.y-.8,color.gold,36);f.sounds.push({kind:'pickup',rank:f.chain});}
  if(e.kind==='special'){const tint={heart:color.pink,vacuum:color.cyan,frenzy:color.orange,nova:color.pink,treasure:color.gold}[e.specialKind];burst(f,e.specialKind==='nova'?'blast':'level',e.x,e.y,e.specialKind==='nova'?150:90,48);spray(f,e.x,e.y,tint,36,1.8);label(f,e.name.toUpperCase(),e.x,e.y-1,tint,65,true);f.banner={text:e.name.toUpperCase(),sub:e.detail.toUpperCase(),life:120,maxLife:120};f.sounds.push({kind:e.specialKind==='nova'?'blast':'level'});}
  if(e.kind==='hurt'){burst(f,'hurt',run.s.x,run.s.y,40,18);f.sounds.push({kind:'hurt'});}
 }
 // New weapon effects are identified by object identity, so an explosion or
 // spell is celebrated once even if it lives for many simulation ticks.
 const live=new Set(run.c.gear.effects);
 for(const e of live)if(!f.seen.has(e)){
  if(e.kind==='explosion'){burst(f,'blast',e.x,e.y,100,36);spray(f,e.x,e.y,color.orange,28,2);f.sounds.push({kind:'blast'});}
  if(e.kind==='powder'){burst(f,'magic',e.x,e.y,70,36);spray(f,e.x,e.y,color.pink,16);}
  if(e.kind==='song'){burst(f,'level',e.x,e.y,100,48);}
 }
 f.seen=live;
 if(run.level>f.level){f.level=run.level;burst(f,'level',run.s.x,run.s.y,104,50);f.banner={text:'LEVEL '+run.level,sub:'CHOOSE YOUR NEXT POWER',life:90,maxLife:90};f.sounds.push({kind:'level',rank:run.level});}
 if(run.s.wave>f.wave){f.wave=run.s.wave;f.banner={text:'WAVE '+f.wave,sub:'KEEP THE RUPEES ROLLING',life:100,maxLife:100};}
 cap(f);
}

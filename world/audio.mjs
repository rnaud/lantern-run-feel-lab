// Short, bounded synthesized cues. Essential actions also have visible feedback.
export const SURFACES={grass:{frequency:1100,duration:.045,kind:'noise'},sand:{frequency:1900,duration:.07,kind:'noise'},water:{frequency:550,duration:.09,kind:'noise'},wood:{frequency:180,duration:.055,kind:'tone'},stone:{frequency:430,duration:.035,kind:'tone'}};
const active=new WeakMap();
export function playCue(context,event,surface='grass',variant=0){
 const count=active.get(context)||0;if(count>=12)return false;
 const action={swing:{frequency:2700,duration:.09,kind:'noise'},hit:{frequency:160,duration:.07,kind:'noise'},hurt:{frequency:110,duration:.16,kind:'tone'},defeat:{frequency:500,duration:.12,kind:'noise'},shoot:{frequency:360,duration:.06,kind:'tone'},cut:{frequency:1900,duration:.11,kind:'noise'},splash:{frequency:650,duration:.16,kind:'noise'},throw:{frequency:900,duration:.13,kind:'noise'},lift:{frequency:240,duration:.07,kind:'tone'},push:{frequency:130,duration:.08,kind:'tone'}}[event];
 const cue=event==='walk'?SURFACES[surface]||SURFACES.grass:action;
 if(cue){
  const gain=context.createGain(),filter=context.createBiquadFilter(),now=context.currentTime;let source;
  if(cue.kind==='noise'){source=context.createBufferSource();const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*cue.duration),context.sampleRate),data=buffer.getChannelData(0);let n=12345+variant*97;for(let i=0;i<data.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;data[i]=(n/4294967296)*2-1;}source.buffer=buffer;}
  else{source=context.createOscillator();source.type='triangle';source.frequency.setValueAtTime(cue.frequency*(1+(variant%3-1)*.04),now);source.frequency.exponentialRampToValueAtTime(cue.frequency*.6,now+cue.duration);}
  filter.type='lowpass';filter.frequency.value=cue.frequency;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(event==='walk'?.035:.065,now+.004);gain.gain.exponentialRampToValueAtTime(.001,now+cue.duration);
  source.connect(filter).connect(gain).connect(context.destination);active.set(context,count+1);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();active.set(context,Math.max(0,(active.get(context)||1)-1));};source.start(now);source.stop(now+cue.duration+.01);return true;
 }
 const notes={light:[523,659],solve:[523,659,784],seal:[392,523,659,784],win:[392,523,659,784,1047],bell:[659,523],enter:[262],chest:[660,880],pickup:[880,1320],talk:[330],reset:[196],rest:[392,523],warp:[784,659,523,392]}[event];if(!notes)return false;
 for(const [i,frequency]of notes.slice(0,12-count).entries()){const source=context.createOscillator(),gain=context.createGain(),t=context.currentTime+i*.075;source.type='sine';source.frequency.value=frequency;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.04,t+.008);gain.gain.exponentialRampToValueAtTime(.001,t+.19);source.connect(gain).connect(context.destination);active.set(context,(active.get(context)||0)+1);source.onended=()=>{source.disconnect();gain.disconnect();active.set(context,Math.max(0,(active.get(context)||1)-1));};source.start(t);source.stop(t+.2);}
 return true;
}

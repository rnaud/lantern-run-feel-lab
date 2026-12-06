// Short pentatonic rewards, with bounded voices and per-event spacing.
export function createRewardAudio(context){let voices=0,pickup=0,last=-9;const gates=new Map();
 function play(kind,rank=0){const now=context.currentTime,gap=kind==='pickup'?.055:.16;if(now-(gates.get(kind)??-9)<gap||voices>10)return false;gates.set(kind,now);
  if(kind==='pickup'){if(now-last>.7)pickup=0;last=now;pickup++;}
  const scale=[0,3,5,7,10,12,15,17],base=kind==='pickup'?659*Math.pow(2,scale[(pickup-1)%scale.length]/12):kind==='chain'?523:kind==='level'?659:kind==='blast'?90:130;
  const notes=['level','chain'].includes(kind)?[0,4,7,12]:[0];
  for(const [i,n]of notes.entries()){if(voices>=12)break;const osc=context.createOscillator(),gain=context.createGain(),t=now+i*.055,d=kind==='blast'?.18:.14;osc.type=['blast','hurt'].includes(kind)?'triangle':'sine';osc.frequency.setValueAtTime(base*Math.pow(2,n/12),t);if(['blast','hurt'].includes(kind))osc.frequency.exponentialRampToValueAtTime(40,t+d);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(kind==='pickup'?.045:.055,t+.004);gain.gain.exponentialRampToValueAtTime(.001,t+d);osc.connect(gain).connect(context.destination);voices++;osc.onended=()=>{voices--;osc.disconnect();gain.disconnect();};osc.start(t);osc.stop(t+d+.01);}
  return true;
 }
 return {play,get voices(){return voices;}};
}

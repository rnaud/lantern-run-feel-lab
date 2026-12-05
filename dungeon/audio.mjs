export function makeAudio(){
  let ctx=null,bus=null,enabled=false,next=0,note=0,voices=0;
  const melody=[72,76,79,83,79,76,74,71,69,72,76,79,76,72,71,67];
  function tone(midi,duration=.13,delay=0,type='square',level=.055){
    if(!ctx||!enabled||voices>=12)return;
    const at=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=440*2**((midi-69)/12);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    o.connect(g).connect(bus);o.start(at);o.stop(at+duration+.01);voices++;o.onended=()=>{voices--;o.disconnect();g.disconnect();};
  }
  return {
    async toggle(){if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=.5;bus.connect(ctx.destination);}enabled=!enabled;if(enabled){await ctx.resume();next=0;}else await ctx.suspend();return enabled;},
    cue(event){const cues={item:[72,76,79,84],key:[76,79,83,88],hearth:[60,67,72,79],socket:[55,67],burn:[64,69],moth:[81,88],heal:[72,76,79],win:[60,64,67,72,76,79,84],hurt:[52,40],warning:[84],push:[43],locked:[48,47]};if(cues[event])cues[event].forEach((n,i)=>tone(n,.18,i*.085,event==='hurt'?'sawtooth':'square'));},
    tick(time,active){if(!enabled||!active||ctx.state!=='running')return;if(time>=next){next=time+460;tone(melody[note%melody.length],.3,0,'triangle',.045);if(note%4===0)tone(melody[note%melody.length]-24,.45,0,'triangle',.045);note++;}},
    async pause(){if(ctx&&ctx.state==='running')await ctx.suspend();},
    async resume(){if(ctx&&enabled)await ctx.resume();},
    status:()=>({enabled,state:ctx?.state||'uninitialized',voices})
  };
}

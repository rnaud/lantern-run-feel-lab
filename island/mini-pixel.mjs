// The renderer asks for art as it encounters each asset. Keep one inference in
// flight so foreground requests can jump ahead of the island-wide terrain pass.
const cacheKey = 'wayfarer:mini-pixel-world-v3';
const words = value => String(value).replace(/[-_:]/g, ' ');
const names = {hero:'young adventurer', bush:'green bush', chest:'wooden treasure chest',
  sign:'wooden sign', seal:'golden crystal', socket:'stone pressure plate', anchor:'iron anchor',
  lush:'green grass', current:'flowing water', paving:'stone pavement', foundation:'stone floor',
  void:'dark stone', assembly:'stone ruins', keeper:'old villager', rupees:'green gem', keese:'bat', tektite:'jumping spider',
  tallgrass:'tall green grass', shallows:'shallow water', rocky:'rocky ground',
  boots:'leather boots', bombs:'round bomb', hookshot:'metal grappling hook'};

const view = facing => ({left:'side-view',right:'side-view',up:'back-view',down:'front-view'})[facing] || 'three-quarter-view';
const occupations = {ada:'baker',nell:'gardener',ivo:'caretaker with broom',pip:'young child',
  bera:'innkeeper',tansy:'herbalist',moss:'village guard',rue:'young child'};

export function miniPixelSkin(base) {
  const sprites = new Map(), queue = new Map(), empty = new Set(), bounds = new WeakMap();
  let seed, worker, active, failed, revision = 0, saved = {}, timer, floorTimer;
  function persist() {
    clearTimeout(timer); timer = null;
    try { localStorage.setItem(cacheKey, JSON.stringify({seed, art:saved})); } catch {}
  }
  function stop() {
    worker?.terminate();
    worker = active = null;
    queue.clear();
    clearTimeout(floorTimer); floorTimer = null;
    if (timer != null) persist();
    timer = null;
  }
  function paint(type, bytes) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 16;
    cv.getContext('2d').putImageData(new ImageData(bytes,16,16),0,0);
    sprites.set(type,cv);
  }
  function generate(next) {
    if (next === seed && !failed) return;
    stop(); seed = next; failed = false; sprites.clear(); empty.clear(); saved = {}; revision++;
    try {
      const cache = JSON.parse(localStorage.getItem(cacheKey));
      if (cache?.seed === seed) for (const [type,encoded] of Object.entries(cache.art)) {
        const raw = atob(encoded);
        if (raw.length !== 1024) continue;
        paint(type,Uint8ClampedArray.from(raw,c => c.charCodeAt(0)));
        saved[type] = encoded;
      }
    } catch {}
  }
  function fail() { stop(); failed = true; }
  function advance() {
    if (!queue.size || active || failed) return;
    try {
      if (!worker) {
        const job = new Worker(new URL('./mini-pixel-worker.mjs',import.meta.url),{type:'module'});
        worker = job;
        job.onerror = () => { if (job === worker) fail(); };
        job.onmessage = ({data}) => {
          if (job !== worker) return;
          if (data.error) { console.warn(data.error); fail(); return; }
          if (data.empty) {
            empty.add(data.type); active = null; advance(); return;
          }
          paint(data.type,data.pixels);
          saved[data.type] = btoa(String.fromCharCode(...data.pixels));
          timer ??= setTimeout(persist,1000);
          if (active.floor) floorTimer ??= setTimeout(() => {
            revision++; floorTimer = null;
          },1000);
          active = null; advance();
        };
      }
      active = Array.from(queue.values()).find(q => !q.floor) || queue.values().next().value;
      queue.delete(active.type);
      worker.postMessage({seed,...active});
    } catch { fail(); }
  }
  function get(type,prompt,floor=false,identity=type) {
    const sprite = sprites.get(type);
    if (!sprite && seed != null && !empty.has(type) && !failed && active?.type !== type && !queue.has(type)) {
      queue.set(type,{type,prompt,floor,identity});
      advance();
    }
    return sprite;
  }
  // Padded atlas frames carry positioning for weapons and multipart enemies.
  // Fit generated pixels to the occupied rectangle of each original frame.
  function extent(image,sx,sy,sw,sh) {
    let frames = bounds.get(image);
    if (!frames) bounds.set(image,frames=new Map());
    const key = [sx,sy,sw,sh].join(',');
    if (!frames.has(key)) {
      const cv = document.createElement('canvas'); cv.width=sw; cv.height=sh;
      const ctx=cv.getContext('2d');
      ctx.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
      const data=ctx.getImageData(0,0,sw,sh).data;
      let l=sw,r=-1,t=sh,b=-1;
      for(let y=0;y<sh;y++) for(let x=0;x<sw;x++) if(data[(y*sw+x)*4+3]){
        l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=Math.max(b,y);
      }
      frames.set(key,[l,t,r-l+1,b-t+1]);
    }
    return frames.get(key);
  }
  function framed(method,c,args,label,prompt=words(label),identity=label) {
    // Use the native pose selection, clipping, combat cues and part positions.
    // Only the atlas blits are substituted.
    const ctx = new Proxy(c,{get(target,key){
      if(key==='drawImage') return (image,sx,sy,sw,sh,x,y,w,h) => {
        const frame = [image.src?.split('/').pop(),sx,sy,sw,sh].join(',');
        const sprite = get(label+'/'+frame,prompt,false,identity);
        if (!sprite) return c.drawImage(image,sx,sy,sw,sh,x,y,w,h);
        const [l,t,width,height]=extent(image,sx,sy,sw,sh);
        if(width>0 && height>0)c.drawImage(sprite,x+l*w/sw,y+t*h/sh,width*w/sw,height*h/sh);
      };
      const value=target[key]; return typeof value==='function'?value.bind(target):value;
    },set(target,key,value){target[key]=value;return true;}});
    return base[method](ctx,...args);
  }
  function terrain(c,type,x,y,fallback,variant='',time=0) {
    const prompt=names[type]||words(type), sprite=get('tile/'+type+'/'+variant,'top-down '+prompt+' tile',true);
    if (!sprite) return fallback();
    // Opaque backing prevents cutout-model transparency from revealing the canvas.
    c.fillStyle=({water:'#347fa6',current:'#347fa6',sand:'#cfb578',grass:'#86a863',lush:'#69894e',pit:'#302e38',lava:'#bb503a'})[type]||'#80795e';
    c.fillRect(x,y,16,16); c.drawImage(sprite,x,y,16,16);
    if(type==='current'){c.fillStyle='#ceeaff';c.fillRect(x+6,y+Math.floor(time/150)%12,4,1);}
  }
  return {...base,generate,stop,get revision(){return revision;},
    get status(){return failed?'Generation unavailable. Using built-in sprites where needed.':active?'Generating island artwork…':'Island artwork ready for this view.';},
    tile(c,a,s,w,x,y,time){
      let type=a.tiles[y][x];
      if(type==='tallgrass'&&s.cut.includes(a.id+':'+x+','+y))type='grass';
      const pos=x+','+y;
      const variant=[a.biomes?.[y]?.[x]||a.role,a.native?.[pos]?.id??'',a.cliffParts?.[pos]??'',a.bridgeAxis?.[pos]||''].join('/');
      terrain(c,type,x*16,y*16,()=>base.tile(c,a,s,w,x,y,time),variant,time);
    },
    water(c,x,y,time){terrain(c,'water',x,y,()=>base.water(c,x,y,time));},
    shore(c,a,x,y){
      // Match adjacent water edges with a narrow bank, including corner tiles.
      if(!['grass','meadow','sand','lush','path','dirt','shallows','tallgrass','rocky'].includes(a.tiles[y][x]))return;
      for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])if(['water','current'].includes(a.tiles[y+dy]?.[x+dx])){
        c.fillStyle='#b6ac79'; c.fillRect(x*16+(dx===1?14:0),y*16+(dy===1?14:0),dx?2:16,dy?2:16);
      }
    },
    object(c,o,a,s,time,reduced){
      if(o.type==='seal'&&s.seals.includes(o.seal))return;
      const type=o.type==='village-prop'?o.kind:o.type;
      const state=type==='chest'?(s.opened.includes(o.id)?'open empty':'closed'):
        type==='lever'&&s.levers?.includes(a.id)?'pulled':
        type==='waystone'&&s.seals.includes(o.shrine)?'glowing':
        type==='bell'&&s.won?'ringing':o.heavy?'heavy':o.breakable?'cracked':o.always||s.lit.includes(o.id)?'lit':
        type==='socket'&&s.solved.includes(a.id)?'active':type==='assembly'?(o.to||'ruins'):'';
      const label=[type,state,o.grid?.join('|')||'',o.roof||''].join('/');
      const sprite=get('object/'+label,['three-quarter-view',type==='assembly'?'':state,o.roof,names[type]||words(type)].filter(Boolean).join(' '));
      if (!sprite)return base.object(c,o,a,s,time,reduced);
      c.drawImage(sprite,Math.round(o.x*16),Math.round(o.y*16),(o.w||1)*16,(o.h||1)*16);
    },
    hero(c,x,y,o){return framed('hero',c,[x,y,o],'hero/'+o.facing,view(o.facing)+' young adventurer with shield','hero');},
    resident(c,o,reduced){return framed('resident',c,[o,reduced],'resident/'+o.residentId+'/'+o.facing,view(o.facing)+' '+(occupations[o.residentId]||'villager'),'resident/'+o.residentId);},
    monster(c,e,...args){return framed('monster',c,[e,...args],e.kind,view(e.facing)+' '+(names[e.kind]||words(e.kind)+' monster'));},
    action(c,name,x,y){const [subject,facing]=name.split('-');
      const prompt=subject==='hero'?view(facing)+' young adventurer with shield attacking':names[subject]||words(subject);
      return framed('action',c,[name,x,y],name,prompt,subject);},
    item(c,id,x,y){return framed('item',c,[id,x,y],id,names[id]||id);},
    reward(c,id,x,y){return framed('reward',c,[id,x,y],id,names[id]||id);},
    pickup(c,o){return framed('pickup',c,[o],o.kind,names[o.kind]||o.kind);},
    effect(c,e){return framed('effect',c,[e],'effect/'+(e.enemyKind||'')+'/'+e.kind,e.enemyKind&&e.age<12?e.enemyKind:e.kind+' particles');}
  };
}

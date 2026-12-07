const cacheKey = 'wayfarer:mini-pixel-world-v3';
const words = value => String(value).replace(/[-_:]/g, ' ');
const names = {hero:'young adventurer', bush:'green bush', chest:'wooden treasure chest',
  sign:'wooden sign', seal:'golden crystal', socket:'stone pressure plate', anchor:'iron anchor',
  keeper:'old villager', rupees:'green gem', keese:'bat', tektite:'jumping spider',
  boots:'leather boots', bombs:'round bomb', hookshot:'metal grappling hook'};

// Opt in discrete objects. Tile assemblies and new surface decorations use native art.
const spriteObjects = new Set([
  'anchor','banner','bed','bell','brazier','bush','cactus','cat','chest','flowers',
  'gate','grave','house','ice','keeper','lever','moth','return','rock','seal','shrine',
  'sign','socket','stone','table','tree','urn','waystone','well'
]);
const view = facing => ({left:'side-view',right:'side-view',up:'back-view',down:'front-view'})[facing] || 'three-quarter-view';
const occupations = {ada:'baker',nell:'gardener',ivo:'caretaker with broom',pip:'young child',
  bera:'innkeeper',tansy:'herbalist',moss:'village guard',rue:'young child'};

export function miniPixelSkin(base) {
  const sprites = new Map(), queue = new Map(), empty = new Set(), bounds = new WeakMap();
  let seed, worker, active, failed, revision = 0, saved = {}, timer;
  function persist() {
    clearTimeout(timer); timer = null;
    try { localStorage.setItem(cacheKey, JSON.stringify({seed, art:saved})); } catch {}
  }
  function stop() {
    worker?.terminate();
    worker = active = null;
    queue.clear();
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
        if (type.startsWith('tile/') || type.startsWith('grass-')) continue;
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
          active = null; advance();
        };
      }
      active = queue.values().next().value;
      queue.delete(active.type);
      worker.postMessage({seed,...active});
    } catch { fail(); }
  }
  function get(type,prompt,identity=type) {
    const sprite = sprites.get(type);
    if (!sprite && seed != null && !empty.has(type) && !failed && active?.type !== type && !queue.has(type)) {
      queue.set(type,{type,prompt,identity});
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
        const sprite = get(label+'/'+frame,prompt,identity);
        if (!sprite) return c.drawImage(image,sx,sy,sw,sh,x,y,w,h);
        const [l,t,width,height]=extent(image,sx,sy,sw,sh);
        if(width>0 && height>0)c.drawImage(sprite,x+l*w/sw,y+t*h/sh,width*w/sw,height*h/sh);
      };
      const value=target[key]; return typeof value==='function'?value.bind(target):value;
    },set(target,key,value){target[key]=value;return true;}});
    return base[method](ctx,...args);
  }
  return {...base,generate,stop,get revision(){return revision;},
    get status(){return failed?'Generation unavailable. Using built-in sprites where needed.':active?'Generating island artwork…':'Island artwork ready for this view.';},
    object(c,o,a,s,time,reduced){
      const villageSprite=o.type==='village-prop' && ['bread','herbs'].includes(o.kind);
      if (!spriteObjects.has(o.type) && !villageSprite) return base.object(c,o,a,s,time,reduced);
      if(o.type==='seal'&&s.seals.includes(o.seal))return;
      const type=o.type==='village-prop'?o.kind:o.type;
      const state=type==='chest'?(s.opened.includes(o.id)?'open empty':'closed'):
        type==='lever'&&s.levers?.includes(a.id)?'pulled':
        type==='waystone'&&s.seals.includes(o.shrine)?'glowing':
        type==='bell'&&s.won?'ringing':o.heavy?'heavy':o.breakable?'cracked':o.always||s.lit.includes(o.id)?'lit':
        type==='socket'&&s.solved.includes(a.id)?'active':'';
      const label=[type,state,o.grid?.join('|')||'',o.roof||''].join('/');
      const sprite=get('object/'+label,['three-quarter-view',state,o.roof,names[type]||words(type)].filter(Boolean).join(' '));
      if (!sprite)return base.object(c,o,a,s,time,reduced);
      c.drawImage(sprite,Math.round(o.x*16),Math.round(o.y*16),(o.w||1)*16,(o.h||1)*16);
    },
    hero(c,x,y,o){return framed('hero',c,[x,y,o],'hero/'+o.facing,view(o.facing)+' young adventurer with shield','hero');},
    resident(c,o,reduced){return framed('resident',c,[o,reduced],'resident/'+o.residentId+'/'+o.facing,view(o.facing)+' '+(occupations[o.residentId]||'villager'),'resident/'+o.residentId);},
    monster(c,e,...args){return framed('monster',c,[e,...args],e.kind,view(e.facing)+' '+(names[e.kind]||words(e.kind)+' monster'));},
    action(c,name,x,y){const [subject,facing]=name.split('-');
      if(subject==='grass')return base.action(c,name,x,y);
      const prompt=subject==='hero'?view(facing)+' young adventurer with shield attacking':names[subject]||words(subject);
      return framed('action',c,[name,x,y],name,prompt,subject);},
    item(c,id,x,y){return framed('item',c,[id,x,y],id,names[id]||id);},
    reward(c,id,x,y){return framed('reward',c,[id,x,y],id,names[id]||id);},
    pickup(c,o){return framed('pickup',c,[o],o.kind,names[o.kind]||o.kind);},
    effect(c,e){return framed('effect',c,[e],'effect/'+(e.enemyKind||'')+'/'+e.kind,e.enemyKind&&e.age<12?e.enemyKind:e.kind+' particles');}
  };
}

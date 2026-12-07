export function miniPixelSkin(base) {
  const sprites = new Map();
  let seed, worker, status = '';
  function paint(type, bytes) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 16;
    canvas.getContext('2d').putImageData(new ImageData(bytes,16,16),0,0);
    sprites.set(type, canvas);
  }
  function stop() { worker?.terminate(); worker = null; }
  function generate(next) {
    if (seed === next && (worker || sprites.size === 3)) return;
    stop(); sprites.clear(); seed = next;
    const key = 'wayfarer:mini-pixel-m-p1-v1';
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      if (cached?.seed === seed && ['bush','sign','chest'].every(k => cached.art[k]?.length === 1024)) {
        for (const k of ['bush','sign','chest']) paint(k, Uint8ClampedArray.from(cached.art[k]));
        status = 'Seed artwork ready.'; return;
      }
    } catch {}
    status = 'Generating seed artwork…';
    const art = {};
    function failed() { stop(); status = 'Generation unavailable. Using built-in sprites where needed.'; }
    try {
      const job = new Worker(new URL('./mini-pixel-worker.mjs',import.meta.url), {type:'module'});
      worker = job;
      job.onmessage = ({data}) => {
        if (worker !== job) return;
        if (data.error) { console.warn(data.error); failed(); return; }
        if (data.done) {
          try { localStorage.setItem(key,JSON.stringify({seed,art})); } catch {}
          stop(); status = 'Seed artwork ready.'; return;
        }
        paint(data.type,data.pixels); art[data.type] = Array.from(data.pixels);
      };
      job.onerror = () => { if (worker === job) failed(); };
      job.postMessage(seed);
    } catch { failed(); }
  }
  return {...base, generate, stop, get status(){return status;},
    object(c,o,a,s,time,reduced) {
      const sprite = sprites.get(o.type);
      if (sprite && (o.w ?? 1) === 1 && (o.h ?? 1) === 1 && !(o.type === 'chest' && s.opened.includes(o.id))) {
        c.drawImage(sprite,Math.round(o.x*16),Math.round(o.y*16)); return;
      }
      base.object(c,o,a,s,time,reduced);
    }};
}

// AnticPan M-P1 ONNX model and sampler settings, distributed under MIT.
// https://huggingface.co/AnticPan/mini-pixel-art
import {rng} from '../world/seed.mjs';

const root = 'https://huggingface.co/AnticPan/mini-pixel-art/resolve/main/';
const runtime = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
async function resource(path) {
  const response = await fetch(root + path);
  if (!response.ok) throw Error('Could not load ' + path);
  return response;
}
async function loadModel() {
  const [ort, vocab, palette, config, model] = await Promise.all([
    import(runtime + 'ort.wasm.min.mjs'),
    resource('vocab.json').then(r => r.json()),
    resource('palette.bin').then(r => r.arrayBuffer()).then(b => new Uint8Array(b)),
    resource('m-p1/config.json').then(r => r.json()),
    resource('m-p1/model.onnx').then(r => r.arrayBuffer())
  ]);
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = runtime;
  const session = await ort.InferenceSession.create(model, {executionProviders: ['wasm']});
  const {steps = 16, cfg = 1.5, cfg_alpha = cfg, t_stop = 0.05} = config.sampler;
  return async function draw({seed, type, prompt, identity=type}) {
    const rand = rng(seed + '/mini-pixel/' + identity);
    const frameRand = rng(seed + '/frame/' + type);
    const z = new Float32Array(1024);
    for (let i = 0; i < z.length; i += 2) {
      const magnitude = Math.sqrt(-2 * Math.log(1 - rand())), angle = rand() * 2 * Math.PI;
      z[i] = magnitude * Math.cos(angle);
      z[i+1] = magnitude * Math.sin(angle);
      if (identity !== type) {
        // Correlate poses for one actor while preserving unit-variance noise.
        const r = Math.sqrt(-2 * Math.log(1-frameRand())), a = frameRand()*2*Math.PI;
        z[i] = Math.sqrt(0.96)*z[i] + 0.2*r*Math.cos(a);
        z[i+1] = Math.sqrt(0.96)*z[i+1] + 0.2*r*Math.sin(a);
      }
    }
    const ids = new BigInt64Array(24);
    (prompt.toLowerCase().match(/[a-z0-9]+(?:[-'][a-z0-9]+)*/g)||[]).slice(0,12).forEach((word, i) => { ids[i] = BigInt(vocab[word] ?? 1); });
    ids[12] = 2n;
    const cap_ids = new ort.Tensor('int64', ids, [2,12]);
    const paired = new Float32Array(2048);
    const time = step => step === steps ? 0 : 1 - step * (1 - t_stop) / Math.max(1, steps - 1);
    for (let step = 0; step < steps; step++) {
      paired.set(z); paired.set(z, z.length);
      const result = await session.run({cap_ids, z: new ort.Tensor('float32', paired, [2,4,16,16]),
        t: new ort.Tensor('float32', Float32Array.of(time(step), time(step)), [2])});
      const prediction = result[session.outputNames[0]], values = prediction.data;
      const ratio = time(step + 1) / time(step);
      for (let i = 0; i < z.length; i++) {
        const unconditional = values[i+1024];
        const guided = unconditional + (i < 768 ? cfg : cfg_alpha) * (values[i] - unconditional);
        z[i] = ratio * z[i] + (1-ratio) * guided;
      }
      prediction.dispose();
    }
    const pixels = new Uint8ClampedArray(1024);
    for (let i = 0; i < 256; i++) {
      if (z[768+i] < 0) continue;
      let best = 3, distance = Infinity;
      for (let j = 3; j < palette.length; j += 3) {
        const d = (palette[j]-(z[i]+1)*127.5)**2 + (palette[j+1]-(z[256+i]+1)*127.5)**2
          + (palette[j+2]-(z[512+i]+1)*127.5)**2;
        if (d < distance) { distance = d; best = j; }
      }
      pixels.set([palette[best], palette[best+1], palette[best+2], 255], i*4);
    }
    if (!pixels.some((value, index) => index % 4 === 3 && value)) { self.postMessage({type,empty:true}); return; }
    self.postMessage({type, pixels}, [pixels.buffer]);
  };
}
let model;
self.onmessage = async ({data}) => {
  try {
    model ??= loadModel();
    await (await model)(data);
  } catch (error) {
    self.postMessage({error:String(error)});
  }
};

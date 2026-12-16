// The brain: the image half of CLIP (ViT-B/32), run in the browser by onnxruntime-web, and the maths around it.
// A game's embeddings.js holds one text embedding per name, made by tools/embed.mjs with CLIP's text half.
// A guess is the name whose embedding is closest to the drawing's, nudged by the drawings the player taught it.
// The part above the page code is pure and also loads in node (the tests and tools/accuracy.mjs use it).

var BRAIN = {
  model: "models/clip-vit-b32-vision-bnb4.onnx", // from the root; see models/README.md
  wasm: "vendor/ort/ort-wasm-simd-threaded.wasm",
  // The Cache API store for the two big files, named by a hash of them (tests/offline.test.js says what to set,
  // and sw.js keeps the same name), so a new model or runtime is never mixed with an old one already on a device.
  cache: "draw-games-brain-95ba4aa0",
  size: 224,
  dims: 512,
  mean: [0.48145466, 0.4578275, 0.40821073],
  std: [0.26862954, 0.26130258, 0.27577711],
  ink: 235, // a pixel is ink if any channel is darker than this (the paper is white)
  margin: 0.08, // space around the drawing, as a share of its longer side
  // How much the drawings the player taught count: a boost of weight x (likeness - floor)², where likeness compares
  // two drawings with the average drawing taken away (engine/centre.js, blended with the player's own drawings,
  // the shipped one counting as prior drawings). Tuned with tools/accuracy.mjs --learn, --same and --others:
  // a drawing the player named comes first when shown again, and untaught characters lose nothing. A game whose
  // items look less alike can learn more from a lower floor: its GAME.memory replaces these (the Pokémon do).
  memory: { weight: 0.5, floor: 0.55, perItem: 5, prior: 8 },
};
if (typeof require !== "undefined" && typeof CENTRE === "undefined") var CENTRE = require("./centre.js");

// The square around the ink, with a margin, in canvas pixels; null if the canvas is blank.
// It may reach past the canvas: toInput treats that as white paper.
function inkBox(rgba, w, h, ink = BRAIN.ink) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      if (rgba[p + 3] > 0 && (rgba[p] < ink || rgba[p + 1] < ink || rgba[p + 2] < ink)) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const side = Math.max(x1 - x0 + 1, y1 - y0 + 1), s = side * (1 + 2 * BRAIN.margin);
  return { x: (x0 + x1 + 1) / 2 - s / 2, y: (y0 + y1 + 1) / 2 - s / 2, s };
}

// The model's input for the square box of an RGBA image: an area average down to size x size,
// over white paper, scaled and normalised as CLIP was trained, in channel-first order.
function toInput(rgba, w, h, box = { x: 0, y: 0, s: Math.max(w, h) }, size = BRAIN.size) {
  const out = new Float32Array(3 * size * size), step = box.s / size, plane = size * size;
  const sum = [0, 0, 0];
  for (let oy = 0; oy < size; oy++) {
    const sy0 = box.y + oy * step, sy1 = sy0 + step;
    for (let ox = 0; ox < size; ox++) {
      const sx0 = box.x + ox * step, sx1 = sx0 + step;
      sum[0] = sum[1] = sum[2] = 0;
      let area = 0;
      for (let y = Math.floor(sy0); y < sy1; y++) {
        const wy = Math.min(y + 1, sy1) - Math.max(y, sy0);
        if (wy <= 0) continue;
        for (let x = Math.floor(sx0); x < sx1; x++) {
          const wx = Math.min(x + 1, sx1) - Math.max(x, sx0);
          if (wx <= 0) continue;
          const wgt = wx * wy;
          area += wgt;
          if (x < 0 || y < 0 || x >= w || y >= h) { sum[0] += 255 * wgt; sum[1] += 255 * wgt; sum[2] += 255 * wgt; continue; }
          const p = (y * w + x) * 4, a = rgba[p + 3] / 255;
          for (let c = 0; c < 3; c++) sum[c] += (rgba[p + c] * a + 255 * (1 - a)) * wgt;
        }
      }
      const i = oy * size + ox;
      for (let c = 0; c < 3; c++) out[c * plane + i] = (sum[c] / area / 255 - BRAIN.mean[c]) / BRAIN.std[c];
    }
  }
  return out;
}

function normalise(v) {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += v[i] * v[i];
  n = Math.sqrt(n) || 1;
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i] / n;
  return out;
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

// An embedding as base64 of signed bytes, and back. Only its direction matters, so no scale is kept.
function encodeVector(v) {
  let max = 0;
  for (const x of v) max = Math.max(max, Math.abs(x));
  const bytes = new Uint8Array(v.length);
  for (let i = 0; i < v.length; i++) bytes[i] = Math.round(v[i] / (max || 1) * 127) & 255;
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function decodeVectors(b64, dims = BRAIN.dims) {
  const bin = atob(b64), rows = [];
  for (let r = 0; r * dims < bin.length; r++) {
    const v = new Float32Array(dims);
    for (let i = 0; i < dims; i++) v[i] = (bin.charCodeAt(r * dims + i) << 24) >> 24;
    rows.push(normalise(v));
  }
  return rows;
}

// The average drawing: the shipped centre, blended with the player's own drawings as they add up.
function centreOf(memory) {
  const { prior } = BRAIN.memory, c = decodeVectors(CENTRE.data)[0].map(x => x * CENTRE.length * prior);
  for (const m of memory) for (let j = 0; j < c.length; j++) c[j] += m.v[j];
  return c.map(x => x / (prior + memory.length));
}

// Item indexes, best guess first. text: one embedding per item. memory: [{ i: item index, v: embedding }],
// the drawings the player confirmed or taught; an item whose own drawings look like this one moves up.
// skip: indexes the player already said no to.
function rank(image, text, memory = [], skip = []) {
  const best = new Map();
  if (memory.length) {
    const mid = centreOf(memory), away = v => normalise(v.map((x, j) => x - mid[j])), me = away(image);
    for (const m of memory) best.set(m.i, Math.max(best.get(m.i) ?? -1, dot(me, away(m.v))));
  }
  const { weight, floor } = BRAIN.memory;
  const score = text.map((t, i) => dot(image, t) + weight * Math.max(0, (best.get(i) ?? -1) - floor) ** 2);
  return score.map((s, i) => i).filter(i => !skip.includes(i)).sort((a, b) => score[b] - score[a]);
}

// Add a taught drawing to the memory (a list of { i, e: encoded }), keeping the newest few for each item.
function remember(memory, i, image) {
  const mine = memory.filter(m => m.i === i);
  const drop = mine.length >= BRAIN.memory.perItem ? mine[0] : null;
  return [...memory.filter(m => m !== drop), { i, e: encodeVector(image) }];
}

if (typeof module !== "undefined") module.exports = { BRAIN, inkBox, toInput, normalise, dot, encodeVector, decodeVectors, centreOf, rank, remember };
else {
  // A file from the brain's cache, or from the network (then kept), reporting progress as it arrives.
  async function fetchKept(url, onBytes) {
    let cache = null;
    try { cache = await caches.open(BRAIN.cache); } catch (e) { /* no Cache API (e.g. a private window) */ }
    const hit = cache && await cache.match(url);
    const res = hit || await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    // A compressed response's length counts compressed bytes (GitHub Pages gzips the model): then keep the estimate.
    const total = res.headers.get("content-encoding") ? 0 : +res.headers.get("content-length") || 0;
    const reader = res.body.getReader(), parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      got += value.length;
      onBytes(got, total);
    }
    const buf = new Uint8Array(got);
    let at = 0;
    for (const p of parts) { buf.set(p, at); at += p.length; }
    if (cache && !hit) {
      try { await cache.put(url, new Response(buf, { headers: { "content-length": String(got) } })); } catch (e) { /* storage full: works, but not offline */ }
    }
    return buf;
  }

  // The runtime needs WebAssembly with SIMD (Safari 16.4, Chrome 91): a tiny module that uses it, checked before
  // downloading 73 MB that could not run.
  const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
  const canRun = () => { try { return typeof WebAssembly === "object" && WebAssembly.validate(SIMD); } catch (e) { return false; } };

  // Loads the model (once per page). onProgress(share from 0 to 1). Resolves to { embed(rgba, w, h) }:
  // the drawing's normalised embedding, or null for a blank canvas. Rejects with an error named "Unsupported"
  // on a device that cannot run it, and with another error when it could not load (then a later call tries again).
  function loadBrain(root, onProgress = () => {}) {
    if (loadBrain.done) return loadBrain.done;
    if (!canRun()) return Promise.reject(Object.assign(new Error("no WebAssembly SIMD"), { name: "Unsupported" }));
    const urls = [BRAIN.wasm, BRAIN.model].map(u => new URL(root + u, location.href).href);
    const got = [0, 0], want = [14.9e6, 58.3e6]; // sizes until the headers say
    const report = k => (n, total) => { got[k] = n; if (total) want[k] = total; onProgress(Math.min(1, (got[0] + got[1]) / (want[0] + want[1]))); };
    loadBrain.done = (async () => {
      const [wasm, model] = await Promise.all(urls.map((u, k) => fetchKept(u, report(k))));
      ort.env.wasm.numThreads = 1; // GitHub Pages can't send the headers that threads need
      ort.env.wasm.wasmPaths = new URL(root + "vendor/ort/", location.href).href;
      ort.env.wasm.wasmBinary = wasm;
      const session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
      const run = async input => {
        const out = await session.run({ pixel_values: new ort.Tensor("float32", input, [1, 3, BRAIN.size, BRAIN.size]) });
        return normalise(out.image_embeds.data);
      };
      await run(new Float32Array(3 * BRAIN.size * BRAIN.size)); // the first run is the slow one
      return {
        async embed(rgba, w, h) {
          const box = inkBox(rgba, w, h);
          return box ? run(toInput(rgba, w, h, box)) : null;
        },
      };
    })();
    // Let a later call try again, from the network: whatever was kept may be what failed (a portal's page, say).
    loadBrain.done.catch(async () => {
      loadBrain.done = null;
      try { const cache = await caches.open(BRAIN.cache); await Promise.all(urls.map(u => cache.delete(u))); } catch (e) { /* no Cache API */ }
    });
    return loadBrain.done;
  }
  window.loadBrain = loadBrain;
}

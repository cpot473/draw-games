// Writes engine/centre.js: the average embedding of the test drawings of every game, the "any drawing on paper"
// direction that engine/brain.js takes away before comparing two drawings. Without it, two drawings in one style
// look alike whatever they show, and what the brain learnt pushes up the wrong characters.
//   cd tools && node centre.mjs        (after testset.py; then node accuracy.mjs <game> --learn [--others])
import * as ort from "onnxruntime-web";
import sharp from "sharp";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const repo = path.join(import.meta.dirname, "..");
const { BRAIN, inkBox, toInput, normalise, encodeVector } = require("../engine/brain.js");

ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(fs.readFileSync(path.join(repo, BRAIN.model)), { executionProviders: ["wasm"] });
const root = path.join(import.meta.dirname, "testset"), sum = new Float64Array(BRAIN.dims);
let n = 0;
for (const game of fs.readdirSync(root)) {
  for (const f of fs.readdirSync(path.join(root, game)).filter(f => f.endsWith(".png"))) {
    const { data, info } = await sharp(path.join(root, game, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const input = toInput(data, info.width, info.height, inkBox(data, info.width, info.height));
    const out = await session.run({ pixel_values: new ort.Tensor("float32", input, [1, 3, BRAIN.size, BRAIN.size]) });
    normalise(out.image_embeds.data).forEach((x, j) => { sum[j] += x; });
    n++;
  }
}
const mean = Float32Array.from(sum, x => x / n), length = Math.hypot(...mean);
fs.writeFileSync(path.join(repo, "engine", "centre.js"), `// Made by tools/centre.mjs from ${n} test drawings: the average drawing's embedding, as a direction and a length. Don't edit.
var CENTRE = { length: ${length.toFixed(4)}, data: "${encodeVector(mean)}" };
if (typeof module !== "undefined") module.exports = CENTRE;
`);
console.log(`engine/centre.js: from ${n} drawings, length ${length.toFixed(4)}`);

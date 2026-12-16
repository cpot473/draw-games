// How often the shipped brain names a drawing: the model in models/, the runtime in vendor/ort (onnxruntime-web,
// the same version, run in node), engine/brain.js's cropping, scaling and ranking, and the game's embeddings.js.
//   cd tools && node accuracy.mjs pokemon            first guess and top three over tools/testset/<game>/
//   node accuracy.mjs pokemon --learn                 teaches the even-numbered drawings, then tests the odd ones
//   node accuracy.mjs pokemon --same                  teaches each drawing alone, then shows it again: must be 100%
//   node accuracy.mjs pokemon --learn --others        teaches half the characters, tests the others, both ways round
//                                                     (no false boosts: compare with --weight 0)
//   node accuracy.mjs pokemon --learn --weight 2 --floor 0.8   tries other memory settings
// Test drawings are named <Name>_<k>.png; testset.py makes them on the Mac Studio's image model. They are not committed.
// Fails (exit 1) below 60% first guess or 85% in the top three.
import * as ort from "onnxruntime-web";
import sharp from "sharp";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const repo = path.join(import.meta.dirname, "..");
const brain = require("../engine/brain.js");
const { BRAIN, inkBox, toInput, normalise, decodeVectors, rank, remember } = brain;

const args = process.argv.slice(2), game = args.find(a => !a.startsWith("--") && isNaN(a)) || "pokemon";
const flag = name => { const k = args.indexOf(`--${name}`); return k < 0 ? null : args[k + 1]; };
const GAME = require(`../games/${game}/data.js`);
Object.assign(BRAIN.memory, GAME.memory); // the game's own learning settings, as the game uses them
if (flag("weight")) BRAIN.memory.weight = +flag("weight");
if (flag("floor")) BRAIN.memory.floor = +flag("floor");
const learn = args.includes("--learn"), others = args.includes("--others"), same = args.includes("--same");

const text = decodeVectors(require(`../games/${game}/embeddings.js`).data);
const names = GAME.items.map(i => i.name);
const dir = path.join(import.meta.dirname, "testset", game);
const files = fs.readdirSync(dir).filter(f => f.endsWith(".png")).sort();
if (!files.length) throw new Error(`no drawings in ${dir}: run testset.py`);

ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(fs.readFileSync(path.join(repo, BRAIN.model)), { executionProviders: ["wasm"] });

async function embed(file) {
  const { data, info } = await sharp(path.join(dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const box = inkBox(data, info.width, info.height);
  const out = await session.run({ pixel_values: new ort.Tensor("float32", toInput(data, info.width, info.height, box), [1, 3, BRAIN.size, BRAIN.size]) });
  return normalise(out.image_embeds.data);
}

const drawings = [];
for (const f of files) {
  const name = f.replace(/_\d+\.png$/, ""), i = names.indexOf(name);
  if (i < 0) throw new Error(`${f}: no item called ${name}`);
  drawings.push({ f, i, k: +f.match(/_(\d+)\.png$/)[1], v: await embed(f) });
}

// Each pass teaches some drawings (as the game does: through remember, so encoded) and tests others.
const teach = list => {
  let memory = [];
  for (const d of list) memory = remember(memory, d.i, d.v);
  return memory.map(m => ({ i: m.i, v: decodeVectors(m.e)[0] }));
};
const byName = [...new Set(drawings.map(d => d.i))].sort((a, b) => names[a].localeCompare(names[b]));
const firstHalf = new Set(byName.slice(0, byName.length / 2));
const passes = same ? drawings.map(d => [teach([d]), [d]])
  : others ? [true, false].map(h => [teach(drawings.filter(d => firstHalf.has(d.i) === h)), drawings.filter(d => firstHalf.has(d.i) !== h)])
  : learn ? [[teach(drawings.filter(d => d.k % 2 === 0)), drawings.filter(d => d.k % 2 === 1)]]
  : [[[], drawings]];

let top1 = 0, top3 = 0, tested = 0;
for (const [mem, list] of passes) {
  for (const d of list) {
    const order = rank(d.v, text, mem), at = order.indexOf(d.i);
    tested++;
    if (at === 0) top1++;
    if (at < 3) top3++;
    if (args.includes("--list")) console.log(`${d.f.padEnd(20)} ${at + 1}  ${order.slice(0, 3).map(i => names[i]).join(", ")}`);
  }
}
const pc = n => `${n}/${tested} (${Math.round(n / tested * 100)}%)`;
const mode = same ? "each drawing taught, then shown again" : others ? "half the characters taught, the others tested" : learn ? "even drawings taught, odd ones tested" : "";
console.log(`${game}${mode ? `, ${mode} (weight ${BRAIN.memory.weight}, floor ${BRAIN.memory.floor})` : ""}: first guess ${pc(top1)}, top three ${pc(top3)}`);
process.exit(same ? (top1 === tested ? 0 : 1) : top1 / tested >= 0.6 && top3 / tested >= 0.85 ? 0 : 1);

// Writes games/<game>/embeddings.js: one CLIP text embedding per item, the average over the game's prompts
// ({} is the item's name, {look} what it looks like), as base64 signed bytes (engine/brain.js decodeVectors
// reads it). Run after changing a game's names, looks or prompts:
//   cd tools && npm install && NODE_USE_ENV_PROXY=1 node embed.mjs pokemon
// The first run downloads CLIP's text half (254 MB) from Hugging Face into tools/.cache.
import { AutoTokenizer, CLIPTextModelWithProjection, env } from "@huggingface/transformers";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const repo = path.join(import.meta.dirname, "..");
const { normalise, encodeVector } = require("../engine/brain.js");
const MODEL = "Xenova/clip-vit-base-patch32"; // the same weights as models/, so text and image meet in one space

export const namesHash = items => createHash("sha256").update(items.map(i => i.name).join("\n")).digest("hex").slice(0, 16);

async function main(game) {
  const GAME = require(`../games/${game}/data.js`);
  env.cacheDir = path.join(import.meta.dirname, ".cache");
  const tok = await AutoTokenizer.from_pretrained(MODEL);
  const text = await CLIPTextModelWithProjection.from_pretrained(MODEL, { dtype: "fp32" });
  let data = "";
  for (const item of GAME.items) {
    const words = GAME.prompts.map(p => p.replace("{}", item.say || item.name).replace("{look}", item.look));
    const { text_embeds } = await text(tok(words, { padding: true, truncation: true }));
    const d = text_embeds.dims[1], sum = new Float32Array(d);
    for (let k = 0; k < words.length; k++) normalise(text_embeds.data.slice(k * d, (k + 1) * d)).forEach((x, j) => { sum[j] += x; });
    data += atob(encodeVector(normalise(sum)));
  }
  const out = `// Made by tools/embed.mjs from data.js: one CLIP text embedding per item, in item order. Don't edit.
var EMBEDDINGS = { names: "${namesHash(GAME.items)}", data: "${btoa(data)}" };
if (typeof module !== "undefined") module.exports = EMBEDDINGS;
`;
  fs.writeFileSync(path.join(repo, "games", game, "embeddings.js"), out);
  console.log(`games/${game}/embeddings.js: ${GAME.items.length} items, ${out.length} bytes`);
}

if (import.meta.main) await main(process.argv[2] || "pokemon");

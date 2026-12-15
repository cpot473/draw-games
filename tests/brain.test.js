// The game's data, the brain's maths, the paper's fill and the round's bookkeeping. How well the brain
// actually guesses is measured by tools/accuracy.mjs (it needs the model's runtime, so it is not run here).
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { GAMES } = require("../games/index.js");
const { BRAIN, inkBox, toInput, normalise, dot, encodeVector, decodeVectors, rank, remember } = require("../engine/brain.js");
const CENTRE = require("../engine/centre.js");
const { floodFill } = require("../engine/paper.js");
const { createMatcher } = require("../engine/match.js");
const { readSave, isQuota, record, choices } = require("../engine/game.js");

const unit = (k, dims = BRAIN.dims) => normalise(Float32Array.from({ length: dims }, (_, j) => Math.sin(j * (k + 1) + k)));
// A w x h white RGBA image with a filled rectangle of the given colour.
function image(w, h, rect, rgb = [0, 0, 0]) {
  const px = new Uint8ClampedArray(w * h * 4).fill(255);
  if (rect) for (let y = rect.y; y < rect.y + rect.h; y++) for (let x = rect.x; x < rect.x + rect.w; x++) px.set(rgb, (y * w + x) * 4);
  return px;
}

for (const g of GAMES) {
  const GAME = require(`../games/${g}/data.js`), EMB = require(`../games/${g}/embeddings.js`);
  test(`${g}: one embedding per item, made from these names (else run tools/embed.mjs ${g})`, () => {
    const hash = crypto.createHash("sha256").update(GAME.items.map(i => i.name).join("\n")).digest("hex").slice(0, 16);
    assert.equal(EMB.names, hash);
    const rows = decodeVectors(EMB.data);
    assert.equal(rows.length, GAME.items.length);
    for (const r of rows) assert.ok(Math.abs(dot(r, r) - 1) < 1e-5);
  });
  test(`${g}: names are unique and the game has what the engine reads`, () => {
    const names = GAME.items.map(i => i.name);
    assert.equal(new Set(names).size, names.length);
    for (const k of ["id", "title", "name", "icon", "noun", "dex"]) assert.equal(typeof GAME[k], "string", k);
    assert.ok(GAME.prompts.length && GAME.prompts.every(p => p.includes("{}")));
  });
}

test("Pokémon: all 151 of Gen 1, each with Gen 1 types", () => {
  const GAME = require("../games/pokemon/data.js");
  assert.equal(GAME.items.length, 151);
  assert.deepEqual([GAME.items[0].name, GAME.items[24].name, GAME.items[150].name], ["Bulbasaur", "Pikachu", "Mew"]);
  for (const p of GAME.items) assert.ok(p.types.every(t => GAME.types.includes(t)), p.name);
  assert.equal(GAME.items.find(p => p.name === "Nidoran♀").say, "Nidoran girl");
});

test("the centre is a direction and a length", () => {
  const c = decodeVectors(CENTRE.data);
  assert.equal(c.length, 1);
  assert.ok(CENTRE.length > 0.5 && CENTRE.length < 1, "run tools/centre.mjs");
});

test("inkBox: null on blank paper; a square with a margin around the ink", () => {
  assert.equal(inkBox(image(50, 40), 50, 40), null);
  const b = inkBox(image(100, 100, { x: 10, y: 20, w: 40, h: 20 }), 100, 100);
  const s = 40 * (1 + 2 * BRAIN.margin);
  assert.deepEqual(b, { x: 30 - s / 2, y: 30 - s / 2, s });
  // light marks are not ink, so a faint smudge does not count as a drawing
  assert.equal(inkBox(image(20, 20, { x: 2, y: 2, w: 3, h: 3 }, [245, 245, 245]), 20, 20), null);
});

test("toInput: channel-first, normalised as CLIP was trained; outside the image is white paper", () => {
  const size = 8, white = toInput(image(16, 16), 16, 16, { x: 0, y: 0, s: 16 }, size);
  assert.equal(white.length, 3 * size * size);
  for (let c = 0; c < 3; c++) assert.ok(Math.abs(white[c * size * size] - (1 - BRAIN.mean[c]) / BRAIN.std[c]) < 1e-5);
  const black = image(16, 16, { x: 0, y: 0, w: 16, h: 16 });
  const half = toInput(black, 16, 16, { x: -16, y: 0, s: 32 }, size); // left half of the box is off the image
  assert.ok(Math.abs(half[0] - white[0]) < 1e-5, "off the image is white");
  assert.ok(Math.abs(half[size - 1] - (0 - BRAIN.mean[0]) / BRAIN.std[0]) < 1e-5, "on it is black");
  // an area average: a box of 2x2 pixels, half black, comes out mid grey
  const split = image(2, 2, { x: 0, y: 0, w: 1, h: 2 });
  assert.ok(Math.abs(toInput(split, 2, 2, { x: 0, y: 0, s: 2 }, 1)[0] - (0.5 - BRAIN.mean[0]) / BRAIN.std[0]) < 1e-5);
});

test("an embedding survives encoding as signed bytes, up to rounding", () => {
  const v = unit(3), back = decodeVectors(encodeVector(v))[0];
  assert.ok(dot(v, back) > 0.9999);
  assert.equal(encodeVector(v).length, Math.ceil(BRAIN.dims / 3) * 4);
});

test("rank: nearest text first, minus the ones said no to; a taught drawing lifts its own item only", () => {
  const text = [unit(0), unit(1), unit(2)];
  const img = normalise(text[1].map((x, j) => x + 0.97 * text[2][j])); // close between 1 and 2, as real guesses are
  assert.deepEqual(rank(img, text), [1, 2, 0]);
  assert.deepEqual(rank(img, text, [], [1]), [2, 0]);
  // the player taught item 2 with a drawing much like this one: item 2 moves up; a far drawing taught as 0 does nothing
  const lifted = rank(img, text, [{ i: 2, v: img }, { i: 0, v: normalise(img.map((x, j) => -x + 0.1 * text[0][j])) }]);
  assert.deepEqual(lifted.slice(0, 2), [2, 1]);
});

test("remember keeps the newest few drawings of each item", () => {
  let mem = [];
  for (let k = 0; k < BRAIN.memory.perItem + 2; k++) mem = remember(mem, 7, unit(k));
  mem = remember(mem, 3, unit(9));
  assert.equal(mem.filter(m => m.i === 7).length, BRAIN.memory.perItem);
  assert.equal(mem.filter(m => m.i === 3).length, 1);
  assert.equal(mem[0].e, encodeVector(unit(2)), "the two oldest went");
});

test("floodFill: fills the enclosed area up to the lines, and nothing when it is already that colour", () => {
  // a 10x10 white image with a black ring at x=2..7, y=2..7
  const w = 10, px = image(w, w);
  for (let k = 2; k <= 7; k++) for (const [x, y] of [[k, 2], [k, 7], [2, k], [7, k]]) px.set([0, 0, 0], (y * w + x) * 4);
  assert.equal(floodFill(px, w, w, 4, 4, [255, 0, 0]), 16); // the 4x4 inside
  assert.deepEqual([...px.slice((4 * w + 4) * 4, (4 * w + 4) * 4 + 3)], [255, 0, 0]);
  assert.deepEqual([...px.slice(0, 3)], [255, 255, 255], "outside the ring is untouched");
  assert.equal(floodFill(px, w, w, 4, 4, [255, 0, 0]), 0);
  assert.equal(floodFill(px, w, w, 0, 0, [0, 0, 255]), 100 - 36);
  assert.equal(floodFill(px, w, w, -1, 3, [0, 0, 255]), 0);
});

test("the save: unreadable saves start empty; what was learnt with another model is dropped; a star once won stays", () => {
  for (const bad of [null, "", "nope", "7", '{"dex":3,"mem":{}}']) assert.deepEqual(readSave(bad, "b1"), { dex: {}, mem: [], brain: "b1" }, String(bad));
  const saved = JSON.stringify({ dex: { 4: { t: "x", s: 1 } }, mem: [{ i: 3, e: "AAAA" }], brain: "b1" });
  assert.deepEqual(readSave(saved, "b1").mem, [{ i: 3, e: "AAAA" }]);
  assert.deepEqual(readSave(saved, "b2"), { dex: { 4: { t: "x", s: 1 } }, mem: [], brain: "b2" });
  assert.ok(isQuota({ name: "QuotaExceededError" }) && isQuota({ code: 22 }) && !isQuota({ name: "SecurityError", code: 18 }));
  const pika = { num: 25, name: "Pikachu" };
  let s = record(readSave(null, "b1"), pika, "a.jpg", true);
  assert.deepEqual(s.dex[25], { t: "a.jpg", s: 1 });
  s = record(s, pika, "b.jpg", false);
  assert.deepEqual(s.dex[25], { t: "b.jpg", s: 1 });
  assert.deepEqual(record(readSave(null, "b1"), pika, "c.jpg", false).dex[25], { t: "c.jpg", s: 0 });
  assert.equal(s.brain, "b1");
});

test("who was it: the brain's next guesses, or names that start with what was typed", () => {
  const items = require("../games/pokemon/data.js").items;
  assert.deepEqual(choices(items, "", [24, 25, 0, 1, 2, 3, 4]).map(i => i.name), ["Pikachu", "Raichu", "Bulbasaur", "Ivysaur", "Venusaur", "Charmander"]);
  assert.deepEqual(choices(items, "char", []).map(i => i.name), ["Charmander", "Charmeleon", "Charizard"]);
  assert.deepEqual(choices(items, "Mr. M", []).map(i => i.name), ["Mr. Mime"]);
  assert.deepEqual(choices(items, "nidoran g", []).map(i => i.name), ["Nidoran♀"]);
  assert.deepEqual(choices(items, "zzz", []), []);
});

test("Enter in the who-was-it box takes a whole name, or one only it starts with; nothing else", () => {
  const items = require("../games/pokemon/data.js").items, { match } = createMatcher(items);
  const pick = t => (match(t, true) || {}).name || null;
  assert.equal(pick("mew"), "Mew");
  assert.equal(pick("pidgeot"), "Pidgeot");
  assert.equal(pick("gyar"), "Gyarados");
  assert.equal(pick(""), null);
  assert.equal(pick("pi"), null);
  assert.equal(pick("nidoran"), null);
  assert.equal(pick("nidoran girl"), "Nidoran♀");
});

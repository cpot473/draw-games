// The offline layer and the launcher: the root sw.js must cache exactly the files the app needs, and its VERSION
// must change whenever any of them does. Also checks that every relative URL in the app points at a file.
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { GAMES } = require("../games/index.js");
const { ROOT } = require("../engine/game.js");
const { BRAIN } = require("../engine/brain.js");
const { drawnCount, tileHTML } = require("../launcher.js");

const repo = path.join(__dirname, "..");
// Served but fetched by engine/brain.js into the brain's own cache, not by the service worker.
const BIG = [BRAIN.model, BRAIN.wasm];

// Every file the app serves, as the URL sw.js uses: all files in the repo except dotfiles, tests/, tools/,
// Markdown, the service worker itself and the brain's big files.
function appFiles(dir = "") {
  return fs.readdirSync(path.join(repo, dir), { withFileTypes: true }).flatMap(e => {
    const rel = dir + e.name;
    if (e.name.startsWith(".") || ["tests", "tools"].includes(rel) || e.name === "sw.js" || e.name.endsWith(".md") || BIG.includes(rel)) return [];
    if (e.isDirectory()) return appFiles(rel + "/");
    return [e.name === "index.html" ? dir || "./" : rel];
  });
}
const fileOf = url => path.join(repo, url.endsWith("/") ? url + "index.html" : url);

function readSW() {
  const ctx = vm.createContext({ self: { addEventListener() {} } });
  const sw = vm.runInContext(fs.readFileSync(path.join(repo, "sw.js"), "utf8") + "\n;({ VERSION, BRAIN_CACHE, FILES })", ctx);
  return { VERSION: sw.VERSION, BRAIN_CACHE: sw.BRAIN_CACHE, FILES: Array.from(sw.FILES) };
}

test("sw.js caches exactly the files the app needs", () => {
  const { FILES } = readSW();
  const need = appFiles();
  assert.deepEqual(FILES.filter(f => !need.includes(f)), [], "in FILES but not an app file");
  assert.deepEqual(need.filter(f => !FILES.includes(f)), [], "app files missing from FILES in sw.js");
  assert.equal(new Set(FILES).size, FILES.length, "FILES has duplicates");
});

test("sw.js VERSION carries the hash of the cached files' contents", () => {
  const { VERSION, FILES } = readSW();
  const h = crypto.createHash("sha256");
  for (const f of [...FILES].sort()) h.update(f + "\0").update(fs.readFileSync(fileOf(f))).update("\0");
  const hash = h.digest("hex").slice(0, 8);
  assert.equal(VERSION, `draw-games-${hash}`, `The cached files changed: set VERSION in sw.js to "draw-games-${hash}"`);
});

test("the brain's cache is named by a hash of its files, in engine/brain.js and sw.js", () => {
  const h = crypto.createHash("sha256");
  for (const f of BIG) h.update(fs.readFileSync(path.join(repo, f)));
  const name = `draw-games-brain-${h.digest("hex").slice(0, 8)}`;
  assert.equal(BRAIN.cache, name, `The brain's files changed: set BRAIN.cache in engine/brain.js and BRAIN_CACHE in sw.js to "${name}"`);
  assert.equal(readSW().BRAIN_CACHE, name, `set BRAIN_CACHE in sw.js to "${name}"`);
});

test("every relative URL in the pages and the manifest points at a file", () => {
  const pages = appFiles().filter(f => f.endsWith("/"));
  assert.equal(pages.length, 1 + GAMES.length);
  for (const page of pages) {
    const html = fs.readFileSync(fileOf(page), "utf8");
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(r => !/^([a-z]+:|\/\/|#)/.test(r));
    assert.ok(refs.length > 0, page);
    for (const r of refs) assert.ok(fs.existsSync(fileOf(path.posix.join(page, r))), `${page}: ${r}`);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(repo, "manifest.webmanifest"), "utf8"));
  for (const r of [manifest.start_url, manifest.scope, ...manifest.icons.map(i => i.src)]) assert.ok(fs.existsSync(fileOf(r)), r);
});

test("games/index.js lists every game folder; each has its files and its own save key", () => {
  const dirs = fs.readdirSync(path.join(repo, "games"), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
  assert.deepEqual([...GAMES].sort(), dirs.sort());
  for (const g of GAMES) for (const f of ["index.html", "data.js", "embeddings.js", "theme.css"]) assert.ok(fs.existsSync(path.join(repo, "games", g, f)), `${g}/${f}`);
  const ids = GAMES.map(g => require(`../games/${g}/data.js`).id);
  assert.equal(new Set(ids).size, ids.length, `duplicate save keys: ${ids}`);
});

test("from a game page, the engine's ROOT is the launcher, next to sw.js", () => {
  for (const g of GAMES) assert.equal(path.join(repo, "games", g, ROOT), repo + path.sep);
});

test("a launcher tile shows how many the player has drawn, and copes with no or bad saves", () => {
  assert.equal(drawnCount('{"dex":{"1":{"t":"x","s":1},"25":{"t":"y","s":0}},"mem":[]}'), 2);
  for (const bad of [null, "", "nonsense", "{}", '{"dex":7}', "null"]) assert.equal(drawnCount(bad), 0, String(bad));
  const game = { name: "Things", icon: "T", items: [{}, {}, {}, {}] };
  const html = tileHTML("abc", game, '{"dex":{"2":{}}}');
  assert.match(html, /href="games\/abc\/"/);
  assert.match(html, /Things/);
  assert.match(html, /1 \/ 4/);
  assert.match(html, /width:25%/);
  assert.match(tileHTML("abc", game, null), /0 \/ 4/);
  assert.match(tileHTML("abc", null, null), /href="games\/abc\/".*abc/);
});

// The whole game in Chromium: serves the repo, opens the Pokémon game, waits for the brain, draws with the mouse,
// puts a test drawing on the paper, guesses, answers, checks the Pokédex and the launcher; then goes offline,
// reloads and plays again from the caches.
//   cd tools && node browser.mjs [--headed]    (in the Terminal panel: Chromium can't start in Claude's sandbox)
//   node browser.mjs --url https://cpot473.github.io/draw-games/    the same against the published site
// Needs tools/testset/pokemon/Charmander_2.png and Gyarados_3.png (testset.py). Exit 1 on the first failure.
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const repo = path.join(import.meta.dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png",
  ".wasm": "application/wasm", ".onnx": "application/octet-stream", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  let file = path.join(repo, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(repo)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "content-length": fs.statSync(file).size });
  fs.createReadStream(file).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const url = process.argv.indexOf("--url");
const base = url > 0 ? process.argv[url + 1].replace(/\/?$/, "/") : `http://127.0.0.1:${server.address().port}/`;

const results = [];
const check = (name, ok, detail = "") => {
  results.push(`${ok ? "PASS" : "FAIL"} ${name}${detail ? `: ${detail}` : ""}`);
  console.log(results.at(-1));
  if (!ok) throw new Error(name);
};

console.log(`serving ${base}; launching Chromium`);
const browser = await chromium.launch({ headless: !process.argv.includes("--headed") });
console.log("Chromium is up");
const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", e => errors.push(e.message));

const ready = async () => {
  const t0 = Date.now();
  await page.waitForSelector("#brain.ready", { state: "attached", timeout: 180000 });
  return Date.now() - t0;
};
const paste = file => page.evaluate(async src => {
  const img = new Image(); img.src = src; await img.decode();
  document.getElementById("paper").getContext("2d").drawImage(img, 100, 100, 600, 600);
}, `data:image/png;base64,${fs.readFileSync(path.join(import.meta.dirname, "testset", "pokemon", file)).toString("base64")}`); // not served: it must work offline
const guess = async () => {
  const t0 = Date.now();
  await page.getByRole("button", { name: /Guess/ }).click();
  await page.waitForSelector("#yes", { timeout: 30000 });
  return { name: await page.locator("#talk .q b").innerText(), ms: Date.now() - t0 };
};

try {
  await page.goto(`${base}games/pokemon/`);
  check("the brain loads from the network", true, `${await ready()} ms`);
  check("the service worker controls the page", await page.evaluate(async () => { await navigator.serviceWorker.ready; return true; }));

  // draw a closed shape with the mouse, then fill it: the paper takes strokes and fills
  const box = await page.locator("#paper").boundingBox(), at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
  await page.mouse.move(...at(0.3, 0.3)); await page.mouse.down();
  for (const [x, y] of [[0.7, 0.3], [0.7, 0.7], [0.3, 0.7], [0.3, 0.3]]) await page.mouse.move(...at(x, y), { steps: 8 });
  await page.mouse.up();
  await page.getByRole("radio", { name: "yellow" }).click();
  await page.getByRole("button", { name: "Fill" }).click();
  await page.mouse.click(...at(0.5, 0.5));
  const centre = await page.evaluate(() => [...document.getElementById("paper").getContext("2d").getImageData(400, 400, 1, 1).data]);
  check("strokes and the fill bucket draw", centre[0] > 240 && centre[1] > 200 && centre[2] < 100, `centre ${centre}`);
  const blankGuess = await guess();
  check("a drawing gets a guess", !!blankGuess.name, `${blankGuess.name} in ${blankGuess.ms} ms`);

  // a real test drawing: the first guess, a yes, a star in the Pokédex
  await page.getByRole("button", { name: /Keep drawing|No/ }).first().click();
  await page.getByRole("button", { name: "Clear" }).click();
  await paste("Charmander_2.png");
  const g = await guess();
  check("Charmander is the first guess", g.name === "Charmander", `${g.name} in ${g.ms} ms`);
  await page.locator("#yes").click();
  check("a yes gives a star", (await page.locator("#stars").innerText()) === "1");
  await page.locator("#dex-open").click();
  check("the Pokédex shows the drawing", await page.locator('.card.drawn img[alt*="Charmander"]').count() === 1);
  await page.locator("#dex-close").click();

  // a drawing it gets wrong (Gyarados is its 14th guess): three noes, the player names it, and the brain learns it
  await page.getByRole("button", { name: /Draw another/ }).click();
  await paste("Gyarados_3.png");
  const wrong = await guess();
  check("a drawing it does not know", wrong.name !== "Gyarados", wrong.name);
  for (let k = 0; k < 3; k++) await page.locator("#no").click();
  await page.locator("#who").press("Enter"); // empty: nothing happens
  check("Enter with nothing typed names nobody", (await page.locator("#drawn").innerText()) === "1");
  await page.locator("#who").fill("gyarados");
  await page.locator("#who").press("Enter");
  check("naming it adds it to the Pokédex", (await page.locator("#drawn").innerText()) === "2");
  await page.getByRole("button", { name: /Keep drawing/ }).click();
  const again = await guess();
  check("the brain learnt it", again.name === "Gyarados", again.name);

  await page.goto(base);
  await page.waitForSelector(".tile .score");
  check("the launcher shows the progress", (await page.locator(".tile .score").first().innerText()).includes("2 / 151"));

  // offline: everything from the caches
  await context.setOffline(true);
  await page.goto(`${base}games/pokemon/`);
  check("offline, the brain loads from its cache", true, `${await ready()} ms`);
  await paste("Charmander_2.png");
  const off = await guess();
  check("offline, it still guesses", off.name === "Charmander", `${off.name} in ${off.ms} ms`);
  check("no page errors", errors.length === 0, errors.join("; "));
} catch (e) {
  if (!results.at(-1)?.startsWith("FAIL")) console.log(`FAIL ${e.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}

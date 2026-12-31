# Guess My Drawing!

Children draw something, and the game guesses what it is, out loud. It has the 151 Pokémon of Generation 1,
76 Bluey characters, 84 Peppa Pig characters, 75 Paw Patrol characters, 53 from Gabby's Dollhouse, 19 Sprunki,
91 Mr. Men and Little Miss characters, 88 Minecraft mobs and 100 Minecraft blocks, 125 animals, 68 fruit and vegetables,
46 mythical creatures, the flags of 196 countries, 77 famous landmarks and 69 musical instruments; more games come later, each a list of names. Play it at https://cpot473.github.io/draw-games/.

The guessing runs on the device: the image half of CLIP (`models/`) in onnxruntime-web (`vendor/ort/`), compared with
one text embedding per item (`games/<game>/embeddings.js`): its name and, outside Pokémon, what it looks like,
since a name such as Honey or Coco does not say "a beagle" or "a pink poodle", nor "Wales" a red dragon. No drawing leaves the device, and after the first visit
(about 73 MB, kept by the browser) it works offline. When the player names a drawing it got wrong, it keeps that
drawing's embedding and does better at that player's drawings.

## Layout

Like guess-games: no build step, classic scripts, a launcher with one tile per game.

- `index.html`, `launcher.js`: the launcher. `games/index.js` lists the games.
- `games/<game>/`: `index.html`, `data.js` (the `GAME`: names, looks, prompts, save key), `embeddings.js` (made by `tools/embed.mjs`), `theme.css`.
- `engine/`: `brain.js` (the model, cropping and scaling, ranking, learning), `centre.js` (made by `tools/centre.mjs`),
  `paper.js` (the drawing surface), `game.js` (a round, the voice, the Pokédex), `match.js` and `fullscreen.js` (from guess-games), `draw.css`.
- `sw.js`: offline. The app's files go in a cache named by their hash; the model and the runtime go in a cache of their own that outlives app updates.
- `tools/`: dev-time scripts with their own `package.json`. Nothing in it is served to players.

## Checks

- `node --test tests/`: data, embeddings, the offline file list and its `VERSION`, and the pure parts of the engine. No dependencies.
  When a cached file changes, it fails with the `VERSION` to set in `sw.js`; when the model or the runtime changes, with the brain cache's new name too.
- `cd tools && npm install`, then:
  - `uv run --no-project --with mcp python testset.py <game> ...` makes 96 test drawings of a game on the Mac Studio's image model (not committed).
  - `node accuracy.mjs <game>` needs at least 60% right first time and 85% in the top three. `--same` must name every taught drawing,
    `--learn` teaches half the drawings and tests the rest, and `--learn --others` checks that teaching one character does not
    push up others (compare with `--weight 0`). A game's `memory` in its `data.js` replaces the engine's learning settings.
    Bluey, Peppa Pig, Paw Patrol, Gabby's Dollhouse, Sprunki, the Mr. Men and Minecraft have no test drawings (they would copy the characters), so their accuracy is the children's own drawings.
  - `node browser.mjs` plays the game in Chromium, online and then offline; `--url https://cpot473.github.io/draw-games/` plays the published site. Run it from a terminal of your own: Claude's sandbox can't start Chromium.
- To add a franchise: a folder in `games/`, a line in `games/index.js`, then `NODE_USE_ENV_PROXY=1 node tools/embed.mjs <game>` and the checks above.

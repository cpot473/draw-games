# draw-games

A static GitHub Pages app (public, served from `main`): children draw a character and an in-browser CLIP model guesses it. README.md has the layout and the checks.

- No build step and no runtime dependencies: classic scripts, each with a pure part above `if (typeof module !== "undefined")` that the node tests load. Keep it that way.
- Shared globals between scripts are `var` or `function`, never `const`: `brain.js` and `game.js` redeclare them for node, and a `var` beside a global `const` is a SyntaxError in the browser.
- After changing any cached file, run `node --test tests/` and set `VERSION` in `sw.js` to the value it names. After changing the model or the runtime's `.wasm`, it names a new brain cache too (`BRAIN.cache` in `engine/brain.js` and `BRAIN_CACHE` in `sw.js`): set that first, then `VERSION`.
- After changing a game's names, looks or prompts, run `tools/embed.mjs <game>`. After changing the model or the cropping, rerun `tools/centre.mjs`, then `tools/accuracy.mjs` in each mode its header lists.
- Character names and short descriptions only: no artwork from the franchises in the repo, and the test drawings stay out of it (`tools/testset/` is ignored).
- Decisions and plans are GitHub issues on cpot473/draw-games, not files here; ideas not yet planned are in IDEAS.md.

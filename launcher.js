// The launcher: one tile per game in games/index.js, with how many characters the player has drawn.
// The part above the page code is pure and also loads in node for the tests.

// How many characters a saved game ({"dex":{...}} under GAME.id) has drawn; 0 if none or unreadable.
function drawnCount(saved) {
  try {
    const s = JSON.parse(saved);
    return s && s.dex && typeof s.dex === "object" ? Object.keys(s.dex).length : 0;
  } catch (e) { return 0; }
}

// One tile. game is the game's GAME, or null if its data.js could not be loaded (then no score).
function tileHTML(dir, game, saved) {
  if (!game) return `<a class="tile" href="games/${dir}/"><span class="name">${dir}</span></a>`;
  const total = game.items.length, n = Math.min(drawnCount(saved), total);
  return `<a class="tile" href="games/${dir}/"><span class="icon">${game.icon}</span><span class="name">${game.name}</span>
    <span class="score">🎨 ${n} / ${total}</span>
    <span class="bar"><span style="width:${n / total * 100}%"></span></span></a>`;
}

if (typeof module !== "undefined") module.exports = { drawnCount, tileHTML };
else {
  // Each data.js is a classic script that declares `const GAME`, so two cannot share one page:
  // run each in its own function scope instead. The service worker has them cached.
  const games = Promise.all(GAMES.map(dir => fetch(`games/${dir}/data.js`)
    .then(r => r.ok ? r.text() : Promise.reject(r.status))
    .then(js => new Function(`${js}\nreturn GAME;`)())
    .catch(() => null)));
  const saved = game => { try { return game && localStorage.getItem(game.id); } catch (e) { return null; } };
  // pageshow also fires when the browser's Back button restores this page, so the scores stay current.
  addEventListener("pageshow", () => games.then(list => {
    document.getElementById("games").innerHTML = list.map((g, i) => tileHTML(GAMES[i], g, saved(g))).join("")
      + `<div class="tile soon"><span class="icon">🖍️</span><span class="name">More coming soon</span></div>`;
  }));

  // Offline support for the launcher and every game, and keep saved drawings from being evicted.
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
}

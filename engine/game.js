// "Draw it, I'll guess it" engine. A game page loads its data.js (GAME) and embeddings.js (EMBEDDINGS),
// then match.js, ort, centre.js, brain.js and paper.js, then this file.
// The player draws one of GAME.items; the brain guesses up to three times, out loud; then the player says who it was.
// Each drawing the player confirms or names goes in the Pokédex (with a star if the brain guessed it),
// and the brain keeps its embedding, so it gets better at this player's drawings.
// The part above startGame is pure and also loads in node for the tests.

if (typeof require !== "undefined") var { normalize, createMatcher } = require("./match.js");
const ROOT = "../../"; // from a game page (games/<name>/) to the launcher and the service worker
const TRIES = 3;

const LINES = {
  first: ["Is it… {}?", "I think it's… {}!", "Ooh! Is it {}?"],
  again: ["Hmm… is it {}?", "Then is it {}?", "Maybe… {}?"],
  right: ["Yay! I knew it was {}!", "Woohoo! It's {}!", "Yes! {}! I got it!"],
  giveUp: "I give up! Who did you draw?",
  learnt: "Ooh, {}! I'll remember that next time.",
  blank: "Draw something first, then tap Guess!",
  idea: ["How about… {}?", "Try drawing {}!", "Can you draw {}?"],
};

const pick = list => list[Math.floor(Math.random() * list.length)];
const fill = (line, name) => line.replace("{}", name);

// The saved game: { dex: { <item num>: { t: thumbnail, s: 1 if the brain guessed it } }, mem: [{ i, e }], brain }.
// mem holds embeddings from one model: brain names it (BRAIN.cache), and a save from another model loses its mem.
function readSave(text, brain) {
  try {
    const s = JSON.parse(text);
    if (s && typeof s === "object") {
      return { dex: s.dex && typeof s.dex === "object" ? s.dex : {}, mem: Array.isArray(s.mem) && s.brain === brain ? s.mem : [], brain };
    }
  } catch (e) { /* none or unreadable */ }
  return { dex: {}, mem: [], brain };
}

// Whether a failed localStorage write was for want of space (worth forgetting old drawings for) rather than blocked storage.
const isQuota = e => !!e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014);

// The save after the player confirms item i (stars: whether the brain guessed it). A star once won stays.
function record(save, item, thumb, guessed) {
  const old = save.dex[item.num];
  return { ...save, dex: { ...save.dex, [item.num]: { t: thumb, s: guessed || (old && old.s) ? 1 : 0 } } };
}

// Names to offer when the player types who it was: by prefix (letters only), or the brain's next guesses if empty.
function choices(items, typed, ranked, max = 8) {
  const t = normalize(typed);
  if (!t) return ranked.slice(0, 6).map(i => items[i]);
  return items.filter(it => [it.name, ...(it.aliases || [])].some(n => normalize(n).startsWith(t))).slice(0, max);
}

function chipsHTML(game, item) {
  return (game.chips ? game.chips(item) : []).map(c => `<span class="chip" style="--c:${c.color}">${c.text}</span>`).join("");
}

// One Pokédex card: the player's drawing if there is one, else a question mark.
function cardHTML(game, item, entry) {
  const [c1, c2] = game.colors ? game.colors(item) : [];
  return `<div class="card${entry ? " drawn" : ""}" style="${c1 ? `--c1:${c1};--c2:${c2}` : ""}">
    <div class="tag">${game.tag ? game.tag(item) : ""}${entry && entry.s ? ` <span title="I guessed it">⭐</span>` : ""}</div>
    ${entry ? `<img src="${entry.t}" alt="Your drawing of ${item.name}">` : `<div class="unknown">?</div>`}
    <div class="name">${item.name}</div></div>`;
}

function startGame(game) {
  Object.assign(BRAIN.memory, game.memory); // the game's own learning settings, if it has them
  const items = game.items, total = items.length, matcher = createMatcher(items);
  const text = decodeVectors(EMBEDDINGS.data);
  const $ = id => document.getElementById(id);

  document.body.insertAdjacentHTML("afterbegin", `
    <header>
      <a id="home" href="${ROOT}" aria-label="Back">🏠<span class="label">&nbsp;Back</span></a>
      <h1>${game.title}</h1>
      <div class="score">🎨 <span id="drawn">0</span> / ${total} &nbsp;⭐ <span id="stars">0</span>
        <button id="dex-open" class="pill" aria-label="${game.dex}">📖<span class="label">&nbsp;${game.dex}</span></button> <button id="mute" class="pill"></button></div>
      <div class="bar"><div id="bar-fill"></div></div>
    </header>
    <main id="play">
      <div id="stage">
        <div id="sheet"><canvas id="paper" aria-label="Drawing paper"></canvas>
          <div id="brain" role="status"><span id="brain-text">🧠 Getting my brain ready…</span><div class="bar"><div id="brain-fill"></div></div></div>
        </div>
        <div id="side"><div id="kit">
          <div id="colors" role="radiogroup" aria-label="Colours">${PAPER.colors.map((c, k) =>
            `<button class="swatch" role="radio" data-c="${c.hex}" style="--c:${c.hex}" aria-label="${c.name}" aria-checked="${k === 0}"></button>`).join("")}</div>
          <div id="tools">
            <button data-t="crayon" class="tool on" aria-label="Crayon">🖍️</button>
            <button data-t="fill" class="tool" aria-label="Fill">🪣</button>
            <button data-t="eraser" class="tool" aria-label="Eraser">🧽</button>
            <button id="size" class="tool" aria-label="Crayon size"><span class="dot"></span></button>
            <button id="undo" class="tool" aria-label="Undo">↩️</button>
            <button id="clear" class="tool" aria-label="Clear">🗑️</button>
          </div>
        </div>
        <div id="talk" aria-live="polite"></div></div>
      </div>
    </main>
    <section id="dex" hidden>
      <div class="dex-head"><button id="dex-close" class="pill">✏️ Back to drawing</button>
        <button id="dex-reset" class="pill">New ${game.dex}</button></div>
      <div id="cards"></div>
    </section>`);

  // ---- saved state ----
  let save = (() => { try { return readSave(localStorage.getItem(game.id), BRAIN.cache); } catch (e) { return readSave(null, BRAIN.cache); } })();
  save.mem = save.mem.filter(m => items[m.i]);
  let memory = save.mem.map(m => ({ i: m.i, v: decodeVectors(m.e)[0] }));
  const store = () => {
    for (;;) {
      try { localStorage.setItem(game.id, JSON.stringify(save)); return; } catch (e) {
        if (!isQuota(e) || !save.mem.length) return; // blocked, or full even without the memory: keep playing unsaved
        save = { ...save, mem: save.mem.slice(Math.ceil(save.mem.length / 4)) }; // forget the oldest quarter
        memory = memory.slice(memory.length - save.mem.length);
      }
    }
  };
  const showScore = () => {
    const dex = Object.values(save.dex);
    $("drawn").textContent = dex.length;
    $("stars").textContent = dex.filter(d => d.s).length;
    $("bar-fill").style.width = `${dex.length / total * 100}%`;
  };

  // ---- voice ----
  let muted = (() => { try { return localStorage.getItem("draw-games-muted") === "1"; } catch (e) { return false; } })();
  const voice = () => {
    const vs = speechSynthesis.getVoices();
    return vs.find(v => v.lang === "en-GB" && /female|kate|serena|emma|libby|sonia/i.test(v.name))
      || vs.find(v => v.lang === "en-GB") || vs.find(v => v.lang.startsWith("en"));
  };
  const say = line => {
    if (muted || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line.replace(/…/g, ", "));
    u.voice = voice() || null; u.lang = "en-GB"; u.rate = 0.95; u.pitch = 1.15;
    speechSynthesis.speak(u);
  };
  const showMute = () => { $("mute").textContent = muted ? "🔇" : "🔊"; $("mute").setAttribute("aria-label", muted ? "Sound off" : "Sound on"); };
  $("mute").addEventListener("click", () => {
    muted = !muted;
    try { localStorage.setItem("draw-games-muted", muted ? "1" : "0"); } catch (e) {}
    if (muted && "speechSynthesis" in window) speechSynthesis.cancel();
    showMute();
  });
  const spoken = item => item.say || item.name;

  // ---- the talk box under the paper: what the brain says, and the buttons to answer ----
  const talk = (html, line) => {
    $("talk").innerHTML = html;
    if (line) say(line);
    if (!$("play").hidden) $("talk").scrollIntoView({ block: "nearest", behavior: "smooth" }); // on a phone it is below the paper
  };
  const idle = note => talk(`${note ? `<p class="note">${note}</p>` : ""}
    <div class="row"><button id="guess" class="big" ${brain ? "" : "disabled"}>🤔 Guess!</button>
    <button id="idea" class="pill">💡 Idea</button></div>`);

  // ---- the paper ----
  let round = null; // { image, ranked, tries, skip } while the brain is guessing this drawing
  const paper = createPaper($("paper"), () => {
    $("undo").disabled = !paper.canUndo();
    if (round) { round = null; idle(); } // drawing again: the old guesses are off
  });
  $("undo").disabled = true;
  $("colors").addEventListener("click", e => {
    const b = e.target.closest(".swatch"); if (!b) return;
    paper.color = b.dataset.c;
    if (paper.tool === "crayon" || paper.tool === "eraser") paper.tool = "crayon";
    for (const s of $("colors").children) s.setAttribute("aria-checked", s === b);
    showTools();
  });
  const sizes = Object.values(PAPER.sizes);
  const showTools = () => {
    for (const t of document.querySelectorAll("[data-t]")) t.classList.toggle("on", t.dataset.t === paper.tool);
    $("size").querySelector(".dot").style.cssText = `--d:${8 + sizes.indexOf(paper.size) * 8}px;--c:${paper.color}`;
  };
  $("tools").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.t) paper.tool = b.dataset.t;
    else if (b.id === "size") { paper.size = sizes[(sizes.indexOf(paper.size) + 1) % sizes.length]; if (paper.tool === "eraser") paper.tool = "crayon"; }
    else if (b.id === "undo") paper.undo();
    else if (b.id === "clear") { paper.clear(); round = null; idle(); }
    showTools();
  });

  // ---- the brain ----
  let brain = null;
  const wake = () => {
    $("brain").className = "";
    $("brain-text").textContent = "🧠 Getting my brain ready…";
    loadBrain(ROOT, share => {
      $("brain-fill").style.width = `${Math.round(share * 100)}%`;
      $("brain-text").textContent = share < 1 ? `🧠 Getting my brain ready… ${Math.round(share * 100)}%` : "🧠 Waking up…";
    }).then(b => {
      brain = b;
      $("brain").className = "ready";
      if (!round) idle();
    }, e => {
      $("brain").className = e && e.name === "Unsupported" ? "unsupported" : "failed";
      $("brain-text").textContent = e && e.name === "Unsupported"
        ? "😢 This device is too old for my brain, so I can't guess here. You can still draw!"
        : "😴 My brain didn't load. Tap here to try again (it needs the internet the first time).";
    });
  };
  $("brain").addEventListener("click", () => { if ($("brain").className === "failed") wake(); });

  // ---- a round ----
  const ask = () => {
    if (!round) return;
    const i = round.ranked[0], item = items[i], first = round.tries === 0;
    talk(`<p class="q">${first ? "Is it…" : "Hmm… is it…"} <b>${item.name}</b>?</p>
      <p class="chips">${game.tag ? `<span class="num">${game.tag(item)}</span>` : ""} ${chipsHTML(game, item)}</p>
      <div class="row"><button id="yes" class="big yes">👍 Yes!</button><button id="no" class="big no">👎 No</button></div>`,
      fill(pick(first ? LINES.first : LINES.again), spoken(item)));
  };
  const keep = (i, guessed) => {
    const box = inkBox(paper.pixels(), PAPER.size, PAPER.size);
    save = record(save, items[i], paper.thumbnail(box || undefined), guessed);
    save = { ...save, mem: remember(save.mem, i, round.image) };
    memory = save.mem.map(m => ({ i: m.i, v: decodeVectors(m.e)[0] }));
    store();
    showScore();
    round.done = true;
  };
  const done = (html, line) => talk(`${html}<div class="row"><button id="again" class="big">✏️ Draw another</button>
    <button id="more" class="pill">🖍️ Keep drawing</button></div>`, line);
  const cheer = () => {
    const box = $("sheet");
    for (let k = 0; k < 14; k++) {
      const s = document.createElement("span");
      s.className = "confetti";
      s.textContent = pick(["⭐", "🎉", "✨", "🌟"]);
      s.style.cssText = `--x:${Math.random() * 100}%;--r:${Math.random() * 720 - 360}deg;--d:${0.8 + Math.random() * 0.8}s`;
      box.appendChild(s);
      setTimeout(() => s.remove(), 1700);
    }
  };
  // The player says who it was: into the Pokédex without a star, and the brain learns it.
  const named = i => {
    const item = items[i];
    keep(i, false);
    done(`<p class="q">Ooh, <b>${item.name}</b>! I'll remember that next time.</p>`, fill(LINES.learnt, spoken(item)));
  };
  const pickWho = () => {
    talk(`<p class="q">I give up! Who did you draw?</p>
      <input id="who" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
        enterkeyhint="done" placeholder="Type the name…">
      <div id="picks" class="picks"></div>
      <div class="row"><button id="skip" class="pill">🤷 Never mind</button></div>`, LINES.giveUp);
    const show = () => {
      $("picks").innerHTML = choices(items, $("who").value, round.ranked).map(it =>
        `<button class="pick" data-i="${items.indexOf(it)}">${it.name}</button>`).join("") || `<span class="note">No ${game.noun} starts like that.</span>`;
    };
    $("who").addEventListener("input", show);
    $("who").addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      const it = matcher.match($("who").value, true); // a whole name or one that only it starts with; else wait
      if (it) named(items.indexOf(it));
    });
    show();
  };

  $("talk").addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "guess") {
      if (!brain) return;
      const started = Date.now();
      // Spoken straight from the tap: iOS speaks later lines (the guess, after a timer) only once a tap has spoken.
      talk(`<p class="q thinking">🤔 Hmm, let me think<span>.</span><span>.</span><span>.</span></p>`, "Hmm, let me think!");
      round = null;
      let image;
      try { image = await brain.embed(paper.pixels(), PAPER.size, PAPER.size); } catch (err) { idle("😵 Oops, I got muddled. Tap Guess again!"); return; }
      if (!image) { idle(LINES.blank); say(LINES.blank); return; }
      const mine = round = { image, ranked: rank(image, text, memory), tries: 0 };
      // a moment to think is half the fun; drawing or clearing meanwhile ends this round, and then it says nothing
      setTimeout(() => { if (round === mine) ask(); }, Math.max(0, 900 - (Date.now() - started)));
    } else if (b.id === "idea") {
      const left = items.filter(it => !save.dex[it.num]), it = pick(left.length ? left : items);
      idle(`💡 ${fill(pick(LINES.idea), `<b>${it.name}</b>`)}`);
      say(fill(pick(LINES.idea), spoken(it)));
    } else if (b.id === "yes") {
      const item = items[round.ranked[0]];
      keep(round.ranked[0], true);
      cheer();
      done(`<p class="q">🎉 Yay! It's <b>${item.name}</b>!</p><p class="note">${item.name} is in your ${game.dex} with a ⭐</p>`,
        fill(pick(LINES.right), spoken(item)));
    } else if (b.id === "no") {
      round.ranked = round.ranked.slice(1);
      round.tries++;
      if (round.tries < TRIES) ask(); else pickWho();
    } else if (b.classList.contains("pick")) {
      named(+b.dataset.i);
    } else if (b.id === "skip" || b.id === "more") {
      round = null; idle();
    } else if (b.id === "again") {
      round = null; paper.clear(); idle();
    }
  });

  // ---- the Pokédex ----
  const openDex = open => {
    $("dex").hidden = !open;
    $("play").hidden = open;
    if (open) $("cards").innerHTML = items.map(it => cardHTML(game, it, save.dex[it.num])).join("");
    scrollTo(0, 0);
  };
  $("dex-open").addEventListener("click", () => openDex(true));
  $("dex-close").addEventListener("click", () => openDex(false));
  $("dex-reset").addEventListener("click", () => {
    if (!Object.keys(save.dex).length || !confirm(`Start a new ${game.dex}? Your drawings will be cleared. (I'll still remember how you draw.)`)) return;
    save = { ...save, dex: {} };
    store(); showScore(); openDex(true);
  });

  showMute();
  showTools();
  showScore();
  idle();
  wake();
}

if (typeof module !== "undefined") module.exports = { ROOT, TRIES, LINES, readSave, isQuota, record, choices, cardHTML };
else {
  startGame(GAME);
  // Offline support: the one service worker at the root caches the launcher and every game.
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(ROOT + "sw.js", { scope: ROOT });
  // Ask the browser not to evict the Pokédex and the brain under storage pressure.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
}

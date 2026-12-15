// The paper: a square canvas of fixed size that a finger, a mouse or a pen draws on, with crayons, a fill bucket,
// an eraser, undo and clear. The part above the page code is pure and also loads in node for the tests.

var PAPER = {
  size: 800, // pixels, whatever the size on screen: the brain sees 224, so more is wasted memory
  undo: 12, // steps kept (each is size x size x 4 bytes)
  tolerance: 64, // the fill spreads over pixels this close to the one tapped (any channel), so it covers soft edges
  sizes: { small: 10, medium: 22, large: 44 },
  colors: [
    { name: "black", hex: "#222222" }, { name: "grey", hex: "#9e9e9e" }, { name: "brown", hex: "#8d5524" },
    { name: "red", hex: "#e53935" }, { name: "orange", hex: "#fb8c00" }, { name: "yellow", hex: "#fdd835" },
    { name: "cream", hex: "#f3dfae" }, { name: "green", hex: "#43a047" }, { name: "light blue", hex: "#4fc3f7" },
    { name: "blue", hex: "#1e5bd8" }, { name: "purple", hex: "#8e44ad" }, { name: "pink", hex: "#f48fb1" },
  ],
};

function hexToRGB(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}

// Fills the area around (x, y) whose colour is within tolerance of that pixel's, on RGBA data, with rgb.
// Returns how many pixels changed (0 when the area already has that colour).
function floodFill(rgba, w, h, x, y, rgb, tolerance = PAPER.tolerance) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= w || y >= h) return 0;
  const p0 = (y * w + x) * 4, start = [rgba[p0], rgba[p0 + 1], rgba[p0 + 2]];
  if (start.every((c, k) => Math.abs(c - rgb[k]) <= 8)) return 0;
  const seen = new Uint8Array(w * h), stack = [x, y];
  const near = i => !seen[i] && Math.abs(rgba[i * 4] - start[0]) <= tolerance
    && Math.abs(rgba[i * 4 + 1] - start[1]) <= tolerance && Math.abs(rgba[i * 4 + 2] - start[2]) <= tolerance;
  let changed = 0;
  while (stack.length) {
    const sy = stack.pop(), sx = stack.pop();
    let lx = sx;
    while (lx > 0 && near(sy * w + lx - 1)) lx--;
    let up = false, down = false;
    for (let cx = lx; cx < w && near(sy * w + cx); cx++) {
      const i = sy * w + cx;
      seen[i] = 1;
      rgba[i * 4] = rgb[0]; rgba[i * 4 + 1] = rgb[1]; rgba[i * 4 + 2] = rgb[2]; rgba[i * 4 + 3] = 255;
      changed++;
      if (sy > 0) { const n = near(i - w); if (n && !up) stack.push(cx, sy - 1); up = n; }
      if (sy < h - 1) { const n = near(i + w); if (n && !down) stack.push(cx, sy + 1); down = n; }
    }
  }
  return changed;
}

if (typeof module !== "undefined") module.exports = { PAPER, hexToRGB, floodFill };
else {
  // Turns a canvas into paper. onChange() runs after each stroke, fill, undo or clear.
  window.createPaper = function createPaper(canvas, onChange = () => {}) {
    const S = PAPER.size, ctx = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = canvas.height = S;
    let color = PAPER.colors[0].hex, tool = "crayon", size = PAPER.sizes.medium, history = [], pointer = null, last = null;

    const snapshot = () => {
      history.push(ctx.getImageData(0, 0, S, S));
      if (history.length > PAPER.undo + 1) history.shift();
    };
    const blank = () => { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S); };
    blank();
    snapshot();

    const at = e => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * S, (e.clientY - r.top) / r.height * S];
    };
    const line = (a, b) => {
      ctx.strokeStyle = tool === "eraser" ? "#fff" : color;
      ctx.lineWidth = tool === "eraser" ? PAPER.sizes.large : size;
      ctx.lineCap = ctx.lineJoin = "round";
      if (a[0] === b[0] && a[1] === b[1]) { // a tap: browsers skip a line of no length, so draw the dot
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath(); ctx.arc(a[0], a[1], ctx.lineWidth / 2, 0, 2 * Math.PI); ctx.fill();
        return;
      }
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    };

    canvas.addEventListener("pointerdown", e => {
      if (pointer !== null) return; // one finger at a time: a resting palm does not draw
      e.preventDefault();
      const p = at(e);
      if (tool === "fill") {
        const img = ctx.getImageData(0, 0, S, S);
        if (floodFill(img.data, S, S, p[0], p[1], hexToRGB(color))) { ctx.putImageData(img, 0, 0); snapshot(); onChange(); }
        return;
      }
      pointer = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      last = p;
      line(p, p);
    });
    canvas.addEventListener("pointermove", e => {
      if (e.pointerId !== pointer) return;
      for (const ev of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) {
        const p = at(ev);
        line(last, p);
        last = p;
      }
    });
    const end = e => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      snapshot();
      onChange();
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);

    return {
      set color(hex) { color = hex; if (tool === "eraser") tool = "crayon"; },
      get color() { return color; },
      set tool(t) { tool = t; },
      get tool() { return tool; },
      set size(px) { size = px; },
      get size() { return size; },
      canUndo: () => history.length > 1,
      undo() { if (history.length > 1) { history.pop(); ctx.putImageData(history[history.length - 1], 0, 0); onChange(); } },
      clear() { blank(); snapshot(); onChange(); },
      pixels: () => ctx.getImageData(0, 0, S, S).data,
      // A small JPEG of the square box (in paper pixels; the whole paper if none), for the Pokédex.
      thumbnail(box = { x: 0, y: 0, s: S }, px = 112) {
        const c = document.createElement("canvas");
        c.width = c.height = px;
        const t = c.getContext("2d");
        t.fillStyle = "#fff"; t.fillRect(0, 0, px, px);
        t.drawImage(canvas, box.x, box.y, box.s, box.s, 0, 0, px, px);
        return c.toDataURL("image/jpeg", 0.75);
      },
    };
  };
}

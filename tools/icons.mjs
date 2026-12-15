// Draws icon-192.png and icon-512.png: a sheet of paper with a crayon squiggle, and a thought bubble with a question mark.
//   cd tools && node icons.mjs
import sharp from "sharp";
import path from "node:path";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffe66d"/><stop offset=".5" stop-color="#ff9ecd"/><stop offset="1" stop-color="#7fd8ff"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <rect x="70" y="150" width="270" height="290" rx="22" fill="#fff" stroke="#3b4cca" stroke-width="14" transform="rotate(-6 205 295)"/>
  <path d="M120 330 C 150 250, 200 250, 205 300 S 260 380, 290 290" fill="none" stroke="#e53935" stroke-width="22" stroke-linecap="round"/>
  <circle cx="160" cy="390" r="26" fill="#fdd835" stroke="#fb8c00" stroke-width="8"/>
  <circle cx="330" cy="215" r="14" fill="#fff" stroke="#3b4cca" stroke-width="8"/>
  <circle cx="360" cy="180" r="20" fill="#fff" stroke="#3b4cca" stroke-width="8"/>
  <ellipse cx="400" cy="110" rx="82" ry="70" fill="#fff" stroke="#3b4cca" stroke-width="12"/>
  <path d="M372 92 C 372 58, 430 58, 430 92 C 430 116, 400 116, 400 140" fill="none" stroke="#3b4cca" stroke-width="18" stroke-linecap="round"/>
  <circle cx="400" cy="168" r="11" fill="#3b4cca"/>
</svg>`;
for (const px of [192, 512]) {
  await sharp(Buffer.from(svg)).resize(px, px).png().toFile(path.join(import.meta.dirname, "..", `icon-${px}.png`));
}
console.log("icon-192.png, icon-512.png");

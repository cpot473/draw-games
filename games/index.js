// The games on the launcher, in tile order: one folder per game under games/, holding index.html,
// data.js (defines GAME: id = its localStorage key, title, name, icon, items, prompts), embeddings.js
// (made by tools/embed.mjs) and theme.css. To add a game, add its folder and one line here, then run the tests.
const GAMES = [
  "pokemon",
  "bluey",
  "peppa",
  "pawpatrol",
  "gabby",
  "sprunki",
  "mrmen",
  "minecraftmobs",
  "minecraftblocks",
  "animals",
  "fruitveg",
  "mythical",
  "flags",
  "landmarks",
  "instruments",
];

if (typeof module !== "undefined") module.exports = { GAMES };

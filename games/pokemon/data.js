// Generation 1 Pokémon (Pokédex #1-151) for the drawing game, with their Gen 1 types
// (Gen 1 had no Fairy, Steel or Dark: Clefairy and Magnemite are single-typed).
// Format per line: Name|type,type  (line order = Pokédex number)
// After changing a name, run tools/embed.mjs pokemon: tests/brain.test.js fails until the embeddings match.
const RAW = `
Bulbasaur|grass,poison
Ivysaur|grass,poison
Venusaur|grass,poison
Charmander|fire
Charmeleon|fire
Charizard|fire,flying
Squirtle|water
Wartortle|water
Blastoise|water
Caterpie|bug
Metapod|bug
Butterfree|bug,flying
Weedle|bug,poison
Kakuna|bug,poison
Beedrill|bug,poison
Pidgey|normal,flying
Pidgeotto|normal,flying
Pidgeot|normal,flying
Rattata|normal
Raticate|normal
Spearow|normal,flying
Fearow|normal,flying
Ekans|poison
Arbok|poison
Pikachu|electric
Raichu|electric
Sandshrew|ground
Sandslash|ground
Nidoran♀|poison
Nidorina|poison
Nidoqueen|poison,ground
Nidoran♂|poison
Nidorino|poison
Nidoking|poison,ground
Clefairy|normal
Clefable|normal
Vulpix|fire
Ninetales|fire
Jigglypuff|normal
Wigglytuff|normal
Zubat|poison,flying
Golbat|poison,flying
Oddish|grass,poison
Gloom|grass,poison
Vileplume|grass,poison
Paras|bug,grass
Parasect|bug,grass
Venonat|bug,poison
Venomoth|bug,poison
Diglett|ground
Dugtrio|ground
Meowth|normal
Persian|normal
Psyduck|water
Golduck|water
Mankey|fighting
Primeape|fighting
Growlithe|fire
Arcanine|fire
Poliwag|water
Poliwhirl|water
Poliwrath|water,fighting
Abra|psychic
Kadabra|psychic
Alakazam|psychic
Machop|fighting
Machoke|fighting
Machamp|fighting
Bellsprout|grass,poison
Weepinbell|grass,poison
Victreebel|grass,poison
Tentacool|water,poison
Tentacruel|water,poison
Geodude|rock,ground
Graveler|rock,ground
Golem|rock,ground
Ponyta|fire
Rapidash|fire
Slowpoke|water,psychic
Slowbro|water,psychic
Magnemite|electric
Magneton|electric
Farfetch'd|normal,flying
Doduo|normal,flying
Dodrio|normal,flying
Seel|water
Dewgong|water,ice
Grimer|poison
Muk|poison
Shellder|water
Cloyster|water,ice
Gastly|ghost,poison
Haunter|ghost,poison
Gengar|ghost,poison
Onix|rock,ground
Drowzee|psychic
Hypno|psychic
Krabby|water
Kingler|water
Voltorb|electric
Electrode|electric
Exeggcute|grass,psychic
Exeggutor|grass,psychic
Cubone|ground
Marowak|ground
Hitmonlee|fighting
Hitmonchan|fighting
Lickitung|normal
Koffing|poison
Weezing|poison
Rhyhorn|ground,rock
Rhydon|ground,rock
Chansey|normal
Tangela|grass
Kangaskhan|normal
Horsea|water
Seadra|water
Goldeen|water
Seaking|water
Staryu|water
Starmie|water,psychic
Mr. Mime|psychic
Scyther|bug,flying
Jynx|ice,psychic
Electabuzz|electric
Magmar|fire
Pinsir|bug
Tauros|normal
Magikarp|water
Gyarados|water,flying
Lapras|water,ice
Ditto|normal
Eevee|normal
Vaporeon|water
Jolteon|electric
Flareon|fire
Porygon|normal
Omanyte|rock,water
Omastar|rock,water
Kabuto|rock,water
Kabutops|rock,water
Aerodactyl|rock,flying
Snorlax|normal
Articuno|ice,flying
Zapdos|electric,flying
Moltres|fire,flying
Dratini|dragon
Dragonair|dragon
Dragonite|dragon,flying
Mewtwo|psychic
Mew|psychic
`;

const TYPES = ["normal","fire","water","electric","grass","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon"];

// ♀ and ♂ are hard to type and to say: these names are also accepted when typed, and spoken instead.
const ALIASES = { "Nidoran♀": ["Nidoran f", "Nidoran girl"], "Nidoran♂": ["Nidoran m", "Nidoran boy"] };
const SAY = { "Nidoran♀": "Nidoran girl", "Nidoran♂": "Nidoran boy" };

const POKEMON = RAW.trim().split("\n").map((line, i) => {
  const [name, types] = line.split("|");
  return { num: i + 1, name, types: types.split(","), aliases: ALIASES[name], say: SAY[name] };
});

const GAME = {
  id: "draw-pokemon-gen1", // localStorage key for the Pokédex and what the brain learnt
  title: "Draw a Pokémon!",
  name: "Pokémon", // the launcher's tile
  icon: "⚡",
  noun: "Pokémon",
  dex: "Pokédex", // where the player's drawings go
  types: TYPES,
  items: POKEMON,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name
  prompts: ["a child's drawing of {}, a Pokémon.", "a drawing of the Pokémon {}.", "{}"],
  tag: p => "#" + String(p.num).padStart(3, "0"),
  chips: p => p.types.map(t => ({ text: t, color: `var(--${t})` })),
  colors: p => [`var(--${p.types[0]})`, `var(--${p.types[p.types.length - 1]})`],
  // Pokémon look less alike than most games' items, so a taught drawing can lift its own from further away
  // (tools/accuracy.mjs pokemon --learn: 47/48 against 40/48 with the default; --others loses nothing either way).
  memory: { weight: 0.3, floor: 0.3 },
};

if (typeof module !== "undefined") module.exports = GAME;

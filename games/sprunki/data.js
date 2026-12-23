// Sprunki characters for the drawing game: the 20 of the original fan-made Incredibox mod, except Black, the one who
// switches it to its scary Horror Mode. Looks are the happy ones, from before the switch. Line order = card order, and
// saved drawings are stored by position, so add new characters at the end.
// Format per line: Name|group|sound|look|alias,alias
// group: beats, effects, melodies or vocals (the kind of sound each one adds to the music). look is what CLIP reads
// besides the name, which tells it nothing (Brud, Clukr). Fan wikis disagree about some colours (Fun Bot, the
// computer), so a look only states what they agree on. Aliases are what a child might type instead.
// After changing a name or a look, run tools/embed.mjs sprunki: tests/brain.test.js fails until the embeddings match.
const RAW = `
Oren|beats|kick drum|a happy orange creature with two antennae and headphones|
Raddy|beats|snare drum|a grumpy red creature with five spiky horns on its head|
Clukr|beats|cymbals|a silver grey creature with a shiny round cymbal and an antenna on its head|
Fun Bot|beats|drum loop|a robot with a visor and antennae|Funbot
Vineria|beats|maracas|a green creature with a curly horn and hair made of leafy vines and flowers|
Gray|effects|bass|a grey cat with pointy ears|Grey
Brud|effects|percussion|a brown creature with a metal bucket on its head and silly eyes|
Garnold|effects|metal sounds|a golden creature in a gold suit with a dark visor|
Owakcx|effects|bright sounds|a lime green creature with spiky hair and big wide eyes|
Sky|effects|music box|a light blue bear with round ears|
Mr. Sun|melodies|piano|a smiling yellow sun with orange rays|Mister Sun,Sun
Durple|melodies|trumpet|a purple dragon with two long horns|
Mr. Tree|melodies|organ|a smiling tree with green leaves and a brown trunk|Mister Tree,Tree
Simon|melodies|8-bit synth|a yellow alien with horns and antennae|
Tunner|melodies|whistling|a tan sheriff in a brown cowboy hat|
Mr. Fun Computer|vocals|robot voice|a computer on a wooden desk wearing a rainbow propeller hat|Mister Fun Computer,Fun Computer,Computer
Wenda|vocals|singing|a white cat with long pointy ears and eyelashes|
Pinki|vocals|singing|a pink bunny rabbit with long ears and a bow|Pinky
Jevin|vocals|choir|a blue creature in a dark blue hooded robe|
`;

const CHARACTERS = RAW.trim().split("\n").map((line, i) => {
  const [name, group, sound, look, aliases] = line.split("|");
  return { num: i + 1, name, group, sound, look, aliases: aliases ? aliases.split(",") : undefined };
});

const GAME = {
  id: "draw-sprunki", // localStorage key for the Album and what the brain learnt
  title: "Draw the Sprunkis!",
  name: "Sprunki", // the launcher's tile
  icon: "🎧",
  noun: "character",
  dex: "Album", // where the player's drawings go
  items: CHARACTERS,
  // CLIP's text half reads these (tools/embed.mjs); {} is the name, {look} what the character looks like
  prompts: ["a child's drawing of {}, {look}.", "a drawing of {look}, called {}.", "{} from Sprunki"],
  chips: c => [{ text: c.group, color: `var(--${c.group})` }, { text: `🎵 ${c.sound}`, color: "var(--accent)" }],
  colors: c => [`var(--${c.group})`, "#fff"],
};

if (typeof module !== "undefined") module.exports = GAME;
